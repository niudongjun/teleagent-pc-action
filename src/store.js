// KV 状态层：Workers 无常驻内存，所有状态落在 KV。
// - state:snapshot  保活状态快照（单次执行间传递）
// - state:jwt       当前生效的 operationToken（登录后写入，优先于 Secret 注入的静态 JWT）
// - state:events    最近 N 条事件日志（环形，供状态页展示）

const KEY_SNAP = 'state:snapshot';
const KEY_JWT = 'state:jwt';
const KEY_EVENTS = 'state:events';
const MAX_EVENTS = 100;

export async function readSnapshot(env) {
  try {
    const raw = await env.STATE.get(KEY_SNAP, 'text');
    return raw ? JSON.parse(raw) : defaultSnapshot();
  } catch {
    return defaultSnapshot();
  }
}

export async function writeSnapshot(env, snap) {
  snap.updated_at = new Date().toISOString();
  await env.STATE.put(KEY_SNAP, JSON.stringify(snap));
}

export function defaultSnapshot() {
  return {
    enabled: true,
    state: 'init',
    instance_id: null,
    instance_status: null,
    instance_status_text: null,
    cycles: 0,
    healed: 0,
    heartbeats: 0,
    last_ticket_at: null,
    last_error: null,
    last_run_at: null,
    jwt_source: null,
    jwt_expires_at: null,
    next_due_at: null,        // 下次应执行保活的时间戳(ms)，由随机间隔调度写入
    last_interval_sec: null,  // 上一轮随机得到的间隔秒数
    auth_fail_count: 0,       // 自动登录连续失败次数（用于指数退避）
    next_auth_retry_at: null, // 下次允许自动登录的时间戳(ms)，退避期内不再尝试
    // —— 每日签到（福利社每日登录积分）——
    points_balance: null,      // 积分余额
    points_plan: null,         // 套餐名
    points_updated_at: null,   // 余额刷新时间
    last_claim_date: null,     // 最近一次成功签到的自然日（北京时间 YYYY-MM-DD）
    last_claim_at: null,       // 最近一次成功签到时间（ISO）
    last_claim_status: null,   // claimed / already_claimed / failed
    last_claim_error: null,    // 最近一次签到失败原因
    claim_attempt_date: null,  // 失败计数所属自然日（跨天自动清零）
    claim_fail_count: 0,       // 当日签到连续失败次数
    next_claim_at: null,       // 下次应签到的时间戳(ms)
    updated_at: null,
  };
}

// JWT 读取优先级：KV 动态写入（自动重登产生）> Secret 注入的静态 JWT
export async function readJwt(env) {
  const dynamic = await env.STATE.get(KEY_JWT, 'text').catch(() => null);
  if (dynamic && dynamic.trim()) return { jwt: dynamic.trim(), source: 'kv-auto' };
  const secret = typeof env.TA_JWT === 'string' ? env.TA_JWT.trim() : '';
  if (secret) return { jwt: secret, source: 'secret' };
  return { jwt: '', source: 'none' };
}

export async function writeJwt(env, jwt) {
  await env.STATE.put(KEY_JWT, jwt.trim());
}

export async function clearJwt(env) {
  await env.STATE.delete(KEY_JWT);
}

export function jwtExpiry(jwt) {
  try {
    const part = jwt.split('.')[1];
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json);
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export async function appendEvent(env, level, tag, message) {
  try {
    const raw = await env.STATE.get(KEY_EVENTS, 'text');
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      ts: new Date().toISOString(),
      level,
      tag,
      message: String(message).slice(0, 300),
    });
    if (list.length > MAX_EVENTS) list.length = MAX_EVENTS;
    await env.STATE.put(KEY_EVENTS, JSON.stringify(list));
  } catch (e) {
    // 日志写入失败不影响保活主流程，但要在 Workers 日志里留下原因
    console.error('[store] appendEvent failed', e);
  }
}

export async function probeStore(env) {
  const probe = { bound: !!env.STATE, snapshot_key: KEY_SNAP, events_key: KEY_EVENTS };
  if (!env.STATE) return probe;
  try {
    const raw = await env.STATE.get(KEY_EVENTS, 'text');
    probe.events_raw_len = raw ? raw.length : 0;
    const arr = raw ? JSON.parse(raw) : [];
    probe.events_count = Array.isArray(arr) ? arr.length : null;
    probe.events_latest_ts = Array.isArray(arr) && arr[0] ? arr[0].ts : null;
  } catch (e) {
    probe.events_error = String(e.message);
  }
  try {
    const raw = await env.STATE.get(KEY_SNAP, 'text');
    probe.snapshot_raw_len = raw ? raw.length : 0;
  } catch (e) {
    probe.snapshot_error = String(e.message);
  }
  return probe;
}

export async function readEvents(env) {
  try {
    const raw = await env.STATE.get(KEY_EVENTS, 'text');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
