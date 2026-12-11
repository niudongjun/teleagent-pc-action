// teleagent-keepalive — Cloudflare Workers 版
// 入口：scheduled(Cron 每分钟) 驱动保活；fetch 提供只读状态页与少量手动端点。
// 无长驻进程、无文件系统，状态全部落 KV。

import Login from './login.js';
import { runRound, resolveInstance, platformAction, serviceStatus, STATUS_TEXT } from './keepalive.js';
import {
  readSnapshot, writeSnapshot, defaultSnapshot,
  readJwt, writeJwt, clearJwt, jwtExpiry,
  appendEvent, readEvents, probeStore,
} from './store.js';

const logLine = (env, tag, msg) => {
  console.log(`[${tag}]`, msg);
  return appendEvent(env, 'info', tag, msg);
};

// ---------- 凭证获取：KV 动态 JWT 优先，失效时用账号密码自动重登 ----------
// skipBackoff=true 用于手动端点（用户主动排障时不被退避挡住）；Cron 自动路径传 false。
async function obtainJwt(env, snap, forceRelogin = false, skipBackoff = false) {
  let { jwt, source } = await readJwt(env);
  const exp = jwt ? jwtExpiry(jwt) : null;
  const nearExpiry = exp && (exp - Date.now() < 6 * 3600 * 1000); // 剩余不足 6h 视为临期

  if (jwt && !forceRelogin && !nearExpiry) {
    return { jwt, source, exp, needsSave: false };
  }

  // 需要（重）登录
  const account = env.TA_ACCOUNT || '';
  const password = env.TA_PASSWORD || '';
  if (!account || !password) {
    return { jwt: jwt || '', source, exp, needsSave: false, error: nearExpiry ? 'JWT 临期但未配置账号密码，无法自动续期' : '无有效 JWT 且未配置账号密码' };
  }

  // 指数退避：连续失败后按 1/2/4/8...30 分钟封顶间隔重试，避免无人值守时
  // 高频打登录接口触发平台风控（封 IP / 锁账号）。手动端点可跳过。
  const now = Date.now();
  if (!skipBackoff && snap.next_auth_retry_at && now < snap.next_auth_retry_at) {
    const waitSec = Math.ceil((snap.next_auth_retry_at - now) / 1000);
    return { jwt: jwt || '', source, exp, needsSave: false, error: `登录退避中（已连续失败 ${snap.auth_fail_count} 次），约 ${waitSec}s 后自动重试` };
  }

  const login = new Login(env, (m) => console.log('[Login]', m));
  try {
    const r = await login.loginByPassword(account, password);
    const newJwt = r.operationToken;
    await writeJwt(env, newJwt);
    const newExp = jwtExpiry(newJwt);
    snap.auth_fail_count = 0;            // 成功则重置退避
    snap.next_auth_retry_at = null;
    await logLine(env, 'Auth', `自动登录成功，JWT 已更新（来源 ${source || '无'} → auto，到期 ${newExp ? new Date(newExp).toISOString() : '未知'}）`);
    return { jwt: newJwt, source: 'auto', exp: newExp, needsSave: true, relogined: true };
  } catch (e) {
    snap.auth_fail_count = (snap.auth_fail_count || 0) + 1;
    const backoffMin = Math.min(30, Math.pow(2, snap.auth_fail_count - 1)); // 1,2,4,8,16,30,30...
    snap.next_auth_retry_at = now + backoffMin * 60 * 1000;
    for (const line of (login.diag || []).slice(-10)) await appendEvent(env, 'warn', 'LoginDiag', line);
    await logLine(env, 'Auth', `自动登录失败（第 ${snap.auth_fail_count} 次，${backoffMin} 分钟后重试）: ${String(e.message).slice(0, 120)}`);
    return { jwt: jwt || '', source, exp, needsSave: false, error: '自动登录失败: ' + e.message };
  }
}

// ---------- 一轮保活（Cron 与手动共用）----------
// skipBackoff：手动触发（/api/tick）时传 true，排障不被登录退避挡住；Cron 传 false。
async function keepaliveTick(env, skipBackoff = false) {
  const snap = await readSnapshot(env);
  if (snap.enabled === false) {
    snap.state = 'off';
    snap.last_run_at = new Date().toISOString();
    await writeSnapshot(env, snap);
    return { skipped: true, reason: 'disabled' };
  }

  let cred = await obtainJwt(env, snap, false, skipBackoff);
  if (!cred.jwt) {
    Object.assign(snap, {
      state: 'no_cred', last_error: cred.error || '无凭证',
      jwt_source: 'none', last_run_at: new Date().toISOString(),
    });
    await writeSnapshot(env, snap);
    await appendEvent(env, 'warn', 'KeepAlive', cred.error || '无凭证');
    return { ok: false, error: cred.error };
  }

  snap.jwt_source = cred.source;
  snap.jwt_expires_at = cred.exp ? new Date(cred.exp).toISOString() : null;

  let result;
  try {
    result = await runRound(env, cred.jwt, snap);
  } catch (e) {
    Object.assign(snap, { state: 'error', last_error: String(e.message).slice(0, 200), last_run_at: new Date().toISOString() });
    await writeSnapshot(env, snap);
    await appendEvent(env, 'warn', 'KeepAlive', `本轮失败: ${e.message}`);
    return { ok: false, error: e.message };
  }

  Object.assign(snap, result.patch);
  snap.last_run_at = new Date().toISOString();
  await writeSnapshot(env, snap);

  // 会话失效 → 清掉当前 JWT，强制下轮重登
  if (result.needRelogin) {
    if (cred.source === 'kv-auto') await clearJwt(env);
    await logLine(env, 'KeepAlive', '检测到会话失效，已清除当前 JWT，下轮将自动重登');
  }

  if (result.patch.state === 'healing') {
    await logLine(env, 'KeepAlive', result.patch.last_error || '关机/排队，已下发开机指令');
  } else if (result.patch.state === 'online' && (snap.cycles === 1 || snap.cycles % 6 === 0)) {
    await logLine(env, 'KeepAlive', `保活正常（第 ${snap.cycles} 轮，实例${STATUS_TEXT[snap.instance_status] || snap.instance_status}）`);
  }

  return { ok: result.patch.state === 'online', state: result.patch.state, cycles: snap.cycles, healed: snap.healed };
}

// ---------- 随机间隔调度 ----------
// Cron 最小粒度 1 分钟，无法直接设随机 cron。做法：Cron 每分钟“巡检”，
// 但只有当前时间 >= next_due_at 才真正发一轮保活请求，随后排入下一次随机间隔。
// 默认 60~240 秒（1~4 分钟），可用 KEEPALIVE_MIN_SEC / KEEPALIVE_MAX_SEC 覆盖。
function clampInt(v, fallback, min, max) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

async function scheduleNext(env, snap) {
  const minSec = clampInt(env.KEEPALIVE_MIN_SEC, 60, 10, 3600);
  const maxSec = clampInt(env.KEEPALIVE_MAX_SEC, 240, minSec, 3600);
  const span = Math.max(0, maxSec - minSec);
  const sec = minSec + Math.floor(Math.random() * (span + 1));
  snap.last_interval_sec = sec;
  snap.next_due_at = Date.now() + sec * 1000;
  await writeSnapshot(env, snap);
  return sec;
}

// Cron 每轮调用：未到排期则跳过；到点则执行并重排下一次。
async function scheduledTick(env) {
  const snap = await readSnapshot(env);
  if (snap.enabled === false) {
    // 暂停态：仅刷新状态时间戳，不发请求、不重排（避免 keepaliveTick 再重复读写一次）
    snap.state = 'off';
    snap.last_run_at = new Date().toISOString();
    await writeSnapshot(env, snap);
    return { skipped: true, reason: 'disabled' };
  }
  const now = Date.now();
  if (snap.next_due_at && now < snap.next_due_at) {
    return { skipped: true, reason: 'not_due', wait_sec: Math.ceil((snap.next_due_at - now) / 1000) };
  }
  const result = await keepaliveTick(env);
  await scheduleNext(env, await readSnapshot(env));
  return result;
}

// ---------- Scheduled handler ----------
export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      scheduledTick(env).catch((e) => console.error('[Cron] 未捕获异常', e)),
    );
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 面板鉴权（Basic Auth，密码来自 Secret：PANEL_PASSWORD）
    const authOk = checkPanelAuth(request, env);
    const needAuth = !!env.PANEL_PASSWORD;

    if (path === '/' || path === '/index.html') {
      if (needAuth && !authOk) return unauthorized(env);
      return htmlResponse(renderPanel(env));
    }
    if (path === '/api/status') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      const snap = await readSnapshot(env);
      const events = await readEvents(env);
      return json({
        ok: true,
        service: 'teleagent-keepalive (workers)',
        time: new Date().toISOString(),
        keepalive: {
          state: snap.state, enabled: snap.enabled !== false,
          cycles: snap.cycles, healed: snap.healed, heartbeats: snap.heartbeats,
          instance_id: snap.instance_id,
          instance_status: snap.instance_status,
          instance_status_text: snap.instance_status_text,
          last_ticket_at: snap.last_ticket_at,
          last_run_at: snap.last_run_at,
          jwt_source: snap.jwt_source,
          jwt_expires_at: snap.jwt_expires_at,
          last_error: snap.last_error,
          next_due_at: snap.next_due_at,
          last_interval_sec: snap.last_interval_sec,
          interval_range: [clampInt(env.KEEPALIVE_MIN_SEC, 60, 10, 3600), clampInt(env.KEEPALIVE_MAX_SEC, 240, 10, 3600)],
          auth_fail_count: snap.auth_fail_count || 0,
          next_auth_retry_at: snap.next_auth_retry_at,
        },
        events: events.slice(0, 40),
        events_count: events.length,
        debug: await probeStore(env),
      });
    }
    if (path === '/api/health') {
      return json({ ok: true, service: 'teleagent-keepalive', ts: Date.now() });
    }
    if (path === '/api/debug') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      try {
        const probe = await probeStore(env);
        if (url.searchParams.get('write') === '1' && env.STATE) {
          const key = 'debug:probe';
          const ts = new Date().toISOString();
          await env.STATE.put(key, ts);
          const back = await env.STATE.get(key, 'text');
          probe.write_test = { ok: back === ts, wrote: ts, read_back: back };
        }
        return json({ ok: true, ...probe });
      } catch (e) {
        return json({ ok: false, error: 'debug_failed: ' + String(e.message).slice(0, 200) }, 500);
      }
    }
    if (path === '/api/tick' && request.method === 'POST') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: '手动触发未开启（设 ALLOW_MANUAL_TICK=1）' }, 403);
      // 登录/换票链路较慢，放后台执行，避免请求超时返回非 JSON 错误页
      ctx.waitUntil((async () => {
        await keepaliveTick(env, true); // 手动排障跳过登录退避
        await scheduleNext(env, await readSnapshot(env)); // 手动执行后同样重排，避免与 Cron 撞车
      })().catch((e) => console.error('[tick]', e)));
      return json({ ok: true, queued: true, note: '已后台触发，请稍后查看状态与日志' });
    }
    if (path === '/api/open' && request.method === 'POST') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: '未开启（设 ALLOW_MANUAL_TICK=1）' }, 403);
      try {
        const cred = await obtainJwt(env, await readSnapshot(env), false, true);
        if (!cred.jwt) throw new Error(cred.error || '无凭证');
        const snap = await readSnapshot(env);
        const ins = await resolveInstance(env, cred.jwt, snap.instance_id);
        const hb = await serviceStatus(env, cred.jwt).catch(() => null);
        return json({ ok: true, instance: ins, service_status: hb });
      } catch (e) {
        return json({ ok: false, error: e.message }, 500);
      }
    }
    if (path === '/api/power' && request.method === 'POST') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      if (env.ALLOW_POWER !== '1') return json({ error: '电源操作未开启（设 ALLOW_POWER=1）' }, 403);
      let body = {};
      try { body = await request.json(); } catch {}
      const action = String(body.action || '');
      if (!['restart', 'cancel', 'rebuild'].includes(action)) return json({ error: 'action 必须是 restart/cancel/rebuild' }, 400);
      if (action === 'rebuild' && body.confirm !== 'RESET') return json({ error: '重置需 confirm=RESET' }, 400);
      try {
        const cred = await obtainJwt(env, await readSnapshot(env), false, true);
        if (!cred.jwt) throw new Error(cred.error || '无凭证');
        const snap = await readSnapshot(env);
        const ins = await resolveInstance(env, cred.jwt, snap.instance_id);
        const r = await platformAction(env, cred.jwt, ins.id, action);
        await logLine(env, 'Power', `已下发 ${action}（实例 ${ins.id}）`);
        return json({ ok: true, via: `instance/${action}`, data: r.data || r });
      } catch (e) {
        return json({ ok: false, error: e.message }, 500);
      }
    }
    if (path === '/api/config' && request.method === 'POST') {
      if (needAuth && !authOk) return json({ error: 'unauthorized' }, 401);
      try {
        let body = {};
        try { body = await request.json(); } catch { return json({ ok: false, error: '请求体不是合法 JSON' }, 400); }
        if (typeof body.enabled !== 'boolean') return json({ ok: false, error: 'enabled 必须是 true 或 false' }, 400);
        const snap = await readSnapshot(env);
        snap.enabled = body.enabled;
        await writeSnapshot(env, snap);
        await logLine(env, 'Config', `保活开关设为 ${snap.enabled}`);
        return json({ ok: true, enabled: snap.enabled });
      } catch (e) {
        console.error('[config]', e);
        return json({ ok: false, error: 'config_failed: ' + String(e.message).slice(0, 200) }, 500);
      }
    }

    return json({ error: 'not_found' }, 404);
  },
};

function checkPanelAuth(request, env) {
  if (!env.PANEL_PASSWORD) return true;
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return false;
  try {
    const decoded = atob(h.slice(6));
    const idx = decoded.indexOf(':');
    const pass = idx >= 0 ? decoded.slice(idx + 1) : '';
    return timingSafeEqualStr(pass, env.PANEL_PASSWORD);
  } catch { return false; }
}

function timingSafeEqualStr(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function unauthorized(env) {
  return new Response('需要面板密码', {
    status: 401,
    headers: { 'WWW-Authenticate': `Basic realm="teleagent-keepalive", charset="UTF-8"`, 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

function json(obj, code = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function htmlResponse(body) {
  return new Response(body, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderPanel(env) {
  // 状态由前端拉 /api/status 渲染，页面本身保持静态
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TeleAgent 保活 · Workers</title>
<style>
:root{color-scheme:light dark}body{font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:860px;margin:32px auto;padding:0 16px;color:#222;background:#fff}
@media(prefers-color-scheme:dark){body{color:#e6e6e6;background:#161616}}
h1{font-size:20px}h2{font-size:15px;margin-top:28px}.card{border:1px solid #8884;border-radius:10px;padding:16px;margin:12px 0}
.kv{display:grid;grid-template-columns:140px 1fr;gap:6px 12px}.kv b{opacity:.7;font-weight:500}
.badge{display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px}.online{background:#2a7;color:#fff}.healing{background:#e90;color:#fff}.error,.no_cred,.auth_error{background:#d33;color:#fff}.off{background:#888;color:#fff}
table{width:100%;border-collapse:collapse;font-size:13px}td,th{text-align:left;padding:5px 8px;border-bottom:1px solid #8883}.lvl-warn{color:#e80}.lvl-info{opacity:.85}
button{font:inherit;padding:6px 14px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;cursor:pointer;margin:2px 4px 2px 0}
code{font-size:12px;word-break:break-all}.muted{opacity:.65}
</style></head><body>
<h1>TeleAgent 保活 · Cloudflare Workers</h1>
<p class="muted">Cron 每分钟巡检，按随机间隔（默认 1~4 分钟）发一轮保活：instance/list → 心跳 → 换票；关机自动下发开机。随机间隔可规避平台固定频率审计。状态每 15 秒刷新。</p>
<div class="card" id="status">加载中…</div>
<h2>操作</h2>
<div id="actions">
<button onclick="act('/api/tick','POST')">立即保活一轮</button>
<button onclick="act('/api/power','POST',{action:'restart'})">重启云电脑</button>
<button onclick="toggle()">暂停/恢复保活</button>
<button onclick="act('/api/debug?write=1','GET')">KV诊断</button>
</div>
<p class="muted" id="actionNote"></p>
<h2>最近事件</h2>
<div class="card"><table id="events"><thead><tr><th>时间</th><th>来源</th><th>内容</th></tr></thead><tbody></tbody></table></div>
<p class="muted" id="eventNote"></p>
<script>
const stateText=${JSON.stringify(STATUS_TEXT)};
async function jsonFetch(path,opt){const r=await fetch(path,opt);if(r.status===401){location.reload();throw new Error('需要登录')}const txt=await r.text();let d;try{d=JSON.parse(txt)}catch(e){throw new Error('响应非JSON(HTTP '+r.status+'): '+txt.slice(0,200))}if(!r.ok&&d&&!d.error)d.error='HTTP '+r.status;return d}
async function load(){try{const d=await jsonFetch('/api/status');const k=d.keepalive||{};
const badge='<span class="badge '+esc(k.state||'off')+'">'+esc(k.state||'-')+'</span>';
document.getElementById('status').innerHTML='<div class="kv">'+
 row('运行状态',badge)+row('实例 ID',esc(k.instance_id))+row('实例状态',esc(k.instance_status_text||k.instance_status||'-'))+
 row('保活轮数',esc(k.cycles))+row('心跳次数',esc(k.heartbeats))+row('自愈次数',esc(k.healed))+
 row('上次换票',k.last_ticket_at?new Date(k.last_ticket_at).toLocaleString():'-')+
 row('上次运行',k.last_run_at?new Date(k.last_run_at).toLocaleString():'-')+
 row('下次执行',k.next_due_at?new Date(k.next_due_at).toLocaleString():'-')+
 row('上次间隔',k.last_interval_sec?esc(k.last_interval_sec)+' 秒':'-')+
 row('间隔范围',esc((k.interval_range||[]).join('~'))+' 秒')+
 row('JWT 来源',esc(k.jwt_source))+row('JWT 到期',k.jwt_expires_at?new Date(k.jwt_expires_at).toLocaleString():'-')+
 (k.auth_fail_count?row('登录退避','连续失败 '+esc(k.auth_fail_count)+' 次，约 '+(k.next_auth_retry_at?Math.max(0,Math.ceil((k.next_auth_retry_at-Date.now())/1000)):0)+'s 后重试'):'')+
 row('上次错误',esc(k.last_error||'-'))+'</div>';
const tb=document.querySelector('#events tbody');tb.innerHTML='';
const evs=d.events||[];const dbg=d.debug||{};
evs.forEach(e=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+new Date(e.ts).toLocaleString()+'</td><td>'+esc(e.tag)+'</td><td class="lvl-'+esc(e.level)+'">'+esc(e.message)+'</td>';tb.appendChild(tr)});
document.getElementById('eventNote').textContent=evs.length?('共 '+evs.length+' 条'):('事件日志为空；KV '+(dbg.bound?'已绑定':'未绑定')+'，事件键长度 '+(dbg.events_raw_len||0)+(dbg.events_error?'，读取错误: '+dbg.events_error:''));
}catch(e){document.getElementById('status').textContent='加载失败: '+e.message}}
function row(k,v){return '<b>'+k+'</b><div>'+v+'</div>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function act(path,method,body){try{const opt={method,headers:{'Content-Type':'application/json','Accept':'application/json'},body:body?JSON.stringify(body):undefined};const d=await jsonFetch(path,opt);document.getElementById('actionNote').textContent=JSON.stringify(d).slice(0,400);load()}catch(e){document.getElementById('actionNote').textContent='失败: '+e.message;load()}}
async function toggle(){try{const d=await jsonFetch('/api/status');const current=!!(d.keepalive&&d.keepalive.enabled);await act('/api/config','POST',{enabled:!current})}catch(e){document.getElementById('actionNote').textContent='切换失败: '+e.message}}
load();setInterval(load,15000);
</script></body></html>`;
}
