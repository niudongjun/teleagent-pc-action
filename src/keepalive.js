// 保活核心（Workers 版）：单轮无状态执行，由 Cron 每分钟驱动。
// 一轮 = 解析凭据 → instance/list → [关机/排队则 instance/start] → refresh+heartbeat → connect 换票。
// 与原 lib/keepalive.js 的 ticketRound 等价，但去掉了 waitReady 的 90s 阻塞轮询：
//   关机拉起只下发一次 start，是否真的起来由下一轮 list 判断（ Workers 单轮有 CPU 时间预算）。

const STATUS_RUNNING = new Set([100, 4]);
const STATUS_TEXT = { 100: '运行中', 4: '运行中', 3: '已关机', 5: '排队中' };

// —— 请求头伪装 ——
// 平台风控会看 User-Agent / Accept-Language / sec-ch-* / Sec-Fetch-* 这组浏览器指纹。
// 固定一套头 + 固定频率最容易被判定为脚本。这里每轮从真实 UA 池随机取一套，
// 并补齐同源 fetch 常见的头，使请求看起来像 teleagent 控制台页面发出的 fetch。
const UA_POOL = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edg/137.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 11.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
];
const LANG_POOL = ['zh-CN,zh;q=0.9', 'zh-CN,zh;q=0.9,en;q=0.8', 'zh-CN', 'zh;q=0.9,en-US;q=0.8'];
const REFERERS = [
  'https://agent.teleai.com.cn/teleagent',
  'https://agent.teleai.com.cn/teleagent/',
  'https://agent.teleai.com.cn/teleagent/index',
];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function headers(jwt, env, hasBody = false) {
  const ua = env.UA && Math.random() < 0.25 ? env.UA : pick(UA_POOL); // 25% 用配置 UA，其余走随机池
  const major = (ua.match(/Chrome\/(\d+)/) || ua.match(/Edg\/(\d+)/) || [])[1] || '137';
  const brands = ua.includes('Edg/')
    ? `"Microsoft Edge";v="${major}", "Chromium";v="${major}", "Not?A_Brand";v="99"`
    : `"Chromium";v="${major}", "Google Chrome";v="${major}", "Not?A_Brand";v="99"`;
  const h = {
    'User-Agent': ua,
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': pick(LANG_POOL),
    'Cache-Control': 'no-cache',
    Cookie: `operationToken=${jwt}`,
    Origin: 'https://agent.teleai.com.cn',
    Referer: pick(REFERERS),
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
    'sec-ch-ua': brands,
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'x-client-platform': 'web',
  };
  // 真实浏览器的 GET 不带 Content-Type；仅在提交 JSON 体（POST）时携带
  if (hasBody) h['Content-Type'] = 'application/json';
  return h;
}

async function api(env, jwt, method, path, body) {
  const base = String(env.MGR_BASE || 'https://agent.teleai.com.cn/teleagent-manager/v1').replace(/\/+$/, '');
  const data = body ? JSON.stringify(body) : null;
  // 不手动设 Content-Length：它是 forbidden header，Workers fetch 会按 body 自动计算
  const res = await fetch(base + path, {
    method,
    headers: headers(jwt, env, !!data),
    body: data || undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (res.status === 401) throw new Error('AUTH_EXPIRED');
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  let j;
  try { j = await res.json(); } catch { throw new Error('响应非 JSON'); }
  if (j.error && j.error.code !== 0) throw new Error(j.error.message || `code=${j.error.code}`);
  return j;
}

export async function resolveInstance(env, jwt, preferredId) {
  const j = await api(env, jwt, 'GET', '/instance/list');
  const list = j.data || [];
  if (!list.length) throw new Error('账号名下没有实例');
  let ins = preferredId ? list.find((x) => x.id === preferredId) : list[0];
  if (!ins) ins = list[0];
  return ins;
}

export async function startInstance(env, jwt, id) {
  return api(env, jwt, 'POST', '/instance/start', { id });
}

export async function sendHeartbeat(env, jwt, id) {
  const results = {};
  for (const ep of ['refresh', 'heartbeat']) {
    try {
      await api(env, jwt, 'POST', `/instance/${ep}`, { id });
      results[ep] = 'ok';
    } catch (e) {
      results[ep] = String(e.message).slice(0, 60);
    }
  }
  return results;
}

export async function connectTicket(env, jwt, id) {
  const c = await api(env, jwt, 'POST', '/instance/connect', { id });
  if (!c.data || !c.data.connectURL) throw new Error('connect 未返回 connectURL');
  return c.data.connectURL;
}

export async function platformAction(env, jwt, id, action) {
  const allow = ['restart', 'cancel', 'rebuild'];
  if (!allow.includes(action)) throw new Error('不支持的动作: ' + action);
  return api(env, jwt, 'POST', `/instance/${action}`, { id });
}

export async function serviceStatus(env, jwt) {
  const r = await api(env, jwt, 'GET', '/service/status');
  return (r && r.data) || r || null;
}

// 单轮保活，返回 { snap 更新片段, url, needRelogin }
export async function runRound(env, jwt, snap) {
  const patch = {};
  let ins;
  try {
    ins = await resolveInstance(env, jwt, snap.instance_id);
  } catch (e) {
    if (e.message === 'AUTH_EXPIRED') return { patch: { state: 'auth_error', last_error: '会话失效' }, needRelogin: true };
    throw e;
  }

  patch.instance_id = ins.id;
  patch.instance_status = ins.status;
  patch.instance_status_text = STATUS_TEXT[ins.status] || String(ins.status);
  patch.instance_info = {
    name: ins.name || ins.instanceName || null,
    spec: ins.specName || ins.spec || null,
    expire: ins.expireTime || ins.endTime || null,
  };

  const status = ins.status;
  if (!STATUS_RUNNING.has(status)) {
    // 关机/排队 → 下发一次 start；下一轮 list 复验
    patch.state = 'healing';
    try {
      await startInstance(env, jwt, ins.id);
      patch.healed = (snap.healed || 0) + 1;
      patch.last_error = `实例${STATUS_TEXT[status] || status}，已下发开机指令，待下轮复验`;
    } catch (e) {
      if (e.message === 'AUTH_EXPIRED') return { patch, needRelogin: true };
      patch.last_error = '开机指令失败: ' + e.message;
    }
    return { patch };
  }

  // 运行中：先发官方活跃信号（失败不阻断换票）
  let hb = {};
  try { hb = await sendHeartbeat(env, jwt, ins.id); } catch {}
  patch.heartbeats = (snap.heartbeats || 0) + Object.values(hb).filter((v) => v === 'ok').length;

  // 换票（带一次重试）
  let url = null;
  let lastErr = '';
  for (let i = 0; i < 2; i++) {
    try {
      url = await connectTicket(env, jwt, ins.id);
      break;
    } catch (e) {
      if (e.message === 'AUTH_EXPIRED') return { patch, needRelogin: true };
      lastErr = e.message;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (!url) {
    patch.state = 'error';
    patch.last_error = '换票失败: ' + lastErr;
    return { patch };
  }

  patch.state = 'online';
  patch.cycles = (snap.cycles || 0) + 1;
  patch.last_ticket_at = Date.now();
  patch.last_error = null;
  patch.connect_url_at = new Date().toISOString();
  return { patch, url };
}

export { STATUS_TEXT, headers as browserHeaders };
