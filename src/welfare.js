// 福利社每日签到（每日登录积分）—— Workers 版
// 移植自本机 dashboard 的 lib/api.js + lib/scheduler.js（claimViaApi）。
//
// 与保活用的是两套基址，务必区分：
//   保活  MGR_BASE  = https://agent.teleai.com.cn/teleagent-manager/v1
//   签到  SAPI_BASE = https://agent.teleai.com.cn/superCowork/sapi
//
// 流程（幂等）：
//   1) checkDayTask 查今日任务态 → action_status === 'completed' 视为已签
//   2) 未签则调 checkTask?type=daily_login 领取
//   3) 领取后再查一次任务态复核（服务端可能返回非成功码但实际已签）
//   4) userCenter 取积分余额 / 套餐名

import { browserHeaders } from './keepalive.js';

const SAPI_DEFAULT = 'https://agent.teleai.com.cn/superCowork/sapi';

// GET JSON；鉴权靠 Cookie: operationToken=<jwt>
async function sapi(env, jwt, path) {
  const base = String(env.SAPI_BASE || SAPI_DEFAULT).replace(/\/+$/, '');
  const res = await fetch(base + path, {
    method: 'GET',
    headers: browserHeaders(jwt, env, false), // GET 不带 Content-Type
    signal: AbortSignal.timeout(20000),
  });
  if (res.status === 401) throw new Error('AUTH_EXPIRED');
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  let j;
  try { j = await res.json(); } catch { throw new Error('响应非 JSON'); }
  return j;
}

// 每日任务列表（原始返回）
export async function fetchDayTask(env, jwt) {
  return sapi(env, jwt, '/user/portal/companyStore/v3/checkDayTask?theme=light');
}

// 领取每日登录积分
export async function claimDailyLogin(env, jwt) {
  return sapi(env, jwt, '/user/portal/companyStore/checkTask?type=daily_login');
}

// 用户中心：积分余额与套餐
export async function fetchUserCenter(env, jwt) {
  return sapi(env, jwt, '/user/portal/companyStore/userCenter');
}

// 从 activity_data 里找出「每日登录」那条任务（jump_url 含 checkTask）
function findDailyActivity(dt) {
  const list = (dt && dt.data && dt.data.activity_data) || [];
  if (!Array.isArray(list)) return null;
  return list.find((a) => String((a && a.jump_url) || '').includes('checkTask')) || null;
}

function pointsOf(uc) {
  const d = (uc && uc.data) || {};
  return {
    balance: d.current_points_balance ?? null,
    plan: d.plan_display_name || null,
  };
}

// 只读：查积分余额 / 套餐
export async function refreshPoints(env, jwt) {
  const uc = await fetchUserCenter(env, jwt);
  return { ok: true, ...pointsOf(uc) };
}

// 执行一次签到。返回 { status: 'claimed' | 'already_claimed', balance, plan, detail }
// 失败抛错（由调用方记录事件日志并安排重试）。
export async function claimDaily(env, jwt) {
  // 1. 先查状态：已签直接返回，避免无谓的领取请求
  let act = null;
  try {
    act = findDailyActivity(await fetchDayTask(env, jwt));
  } catch (e) {
    if (e.message === 'AUTH_EXPIRED') throw e;
    // 查状态失败不阻断，继续尝试领取
  }
  if (act && act.action_status === 'completed') {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: 'already_claimed', ...pointsOf(uc), detail: null };
  }

  // 2. 领取
  const r = await claimDailyLogin(env, jwt);
  const ok = r && (r.code === 200 || r.code === 0);
  if (ok) {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: 'claimed', ...pointsOf(uc), detail: r.data || null };
  }

  // 3. 复核：服务端可能返回非成功码但实际已签（幂等）
  const act2 = findDailyActivity(await fetchDayTask(env, jwt).catch(() => null));
  if (act2 && act2.action_status === 'completed') {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: 'already_claimed', ...pointsOf(uc), detail: null };
  }

  throw new Error('领取接口返回非成功（' + JSON.stringify(r).slice(0, 160) + '）');
}
