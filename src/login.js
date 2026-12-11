// 登录模块（Workers 版）：账号密码 → operationToken（JWT）
// 移植自原 lib/login.js，把 Node 专有 API 换成 Web 标准：
//   zlib.inflateSync  -> DecompressionStream('deflate')
//   crypto(ECB/GCM/RSA-OAEP/random) -> WebCrypto subtle + 纯 JS AES-ECB
//   Buffer -> Uint8Array
// 流程不变：RSA 公钥 -> 滑块(blockPuzzle) -> AES-128-GCM 密码 -> accountNameLogin -> 回跳拿 operationToken

import { aesEcbEncrypt, utf8 } from './aes-ecb.js';

const SUPER_CLIENT_ID = 'Z2veLLEHhZfq3hb5hWIwqJuPajIuasYi';
const SUPER_REDIRECT = 'https://agent.teleai.com.cn/superCowork/sapi/cowork/auth?source=4&state=https://agent.teleai.com.cn/teleagent';
const REFERER = 'https://www.teleai.com.cn/master-auth';

const concatAll = (arrays) => {
  const len = arrays.reduce((s, a) => s + a.length, 0);
  const o = new Uint8Array(len);
  let pos = 0;
  for (const a of arrays) { o.set(a, pos); pos += a.length; }
  return o;
};

export class Login {
  constructor(env, log = () => {}) {
    this.env = env;
    this.API = (env.LOGIN_API || 'https://www.teleai.com.cn/teleai-api').replace(/\/+$/, '');
    this.UA = env.UA || 'Mozilla/5.0';
    this.log = log;
    this.diag = [];
  }

  // 诊断行同时写 Workers 控制台和内存数组；失败时由入口同步进 KV 事件日志
  diagLog(msg) {
    const line = String(msg).slice(0, 280);
    this.diag.push(line);
    if (this.diag.length > 40) this.diag.shift();
    try { console.log('[Login]', line); } catch {}
  }

  async req(url, { method = 'POST', body, headers = {}, redirect } = {}) {
    const h = { 'User-Agent': this.UA, Origin: 'https://www.teleai.com.cn', Referer: REFERER, ...headers };
    if (body !== undefined) h['Content-Type'] = 'application/json';
    try {
      return await fetch(url, {
        method, headers: h,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: redirect || 'follow',
        signal: AbortSignal.timeout(20000),
      });
    } catch (e) {
      if (e.name === 'TimeoutError' || e.name === 'AbortError') throw new Error(`请求超时(20s): ${new URL(url).host}`);
      throw e;
    }
  }

  async postJson(p, body) {
    const res = await this.req(this.API + p, { body });
    const text = await res.text();
    try { return JSON.parse(text); } catch { throw new Error(`${p} 响应非 JSON（HTTP ${res.status}）`); }
  }

  // zlib 解压（DecompressionStream('deflate') 对应 zlib 格式，正好匹配 PNG IDAT）
  async inflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async decodePng(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    if (dv.getUint32(0) !== 0x89504e47) throw new Error('不是 PNG');
    let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0;
    const idat = [];
    while (off < buf.length) {
      const len = dv.getUint32(off);
      const type = String.fromCharCode(...buf.subarray(off + 4, off + 8));
      const data = buf.subarray(off + 8, off + 8 + len);
      if (type === 'IHDR') {
        width = dv.getUint32(off + 8); height = dv.getUint32(off + 12);
        bitDepth = buf[off + 16]; colorType = buf[off + 17];
        if (buf[off + 20] !== 0) throw new Error('不支持隔行 PNG');
      } else if (type === 'IDAT') idat.push(data);
      else if (type === 'IEND') break;
      off += 12 + len;
    }
    if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error('不支持的 PNG 格式');
    const ch = colorType === 6 ? 4 : 3;
    const raw = await this.inflate(concatAll(idat));
    const stride = width * ch;
    const out = new Uint8Array(height * stride);
    let pos = 0;
    for (let y = 0; y < height; y++) {
      const filter = raw[pos++];
      const cur = out.subarray(y * stride, (y + 1) * stride);
      const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : new Uint8Array(stride);
      for (let x = 0; x < stride; x++) {
        const a = x >= ch ? cur[x - ch] : 0;
        const b = prev[x];
        const c = x >= ch ? prev[x - ch] : 0;
        let v = raw[pos + x];
        if (filter === 1) v += a;
        else if (filter === 2) v += b;
        else if (filter === 3) v += (a + b) >> 1;
        else if (filter === 4) {
          const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          v += pa <= pb && pa <= pc ? a : (pb <= pc ? b : c);
        }
        cur[x] = v & 0xff;
      }
      pos += stride;
    }
    return { width, height, ch, data: out };
  }

  solveOffset(origPng) {
    const { width, height, ch, data } = origPng;
    const isWhite = (x, y) => {
      const i = (y * width + x) * ch;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      return Math.min(r, g, b) > 225 && Math.max(r, g, b) - Math.min(r, g, b) < 18;
    };
    const seen = new Uint8Array(width * height);
    let best = null;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (seen[y * width + x] || !isWhite(x, y)) continue;
        const stack = [[x, y]];
        seen[y * width + x] = 1;
        let n = 0, minX = x;
        while (stack.length) {
          const [cx, cy] = stack.pop();
          n++;
          if (cx < minX) minX = cx;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
              if (seen[ny * width + nx] || !isWhite(nx, ny)) continue;
              seen[ny * width + nx] = 1;
              stack.push([nx, ny]);
            }
          }
        }
        if (n > 60 && (!best || n > best.n)) best = { n, x: minX };
      }
    }
    if (!best) throw new Error('滑块图未识别到缺口');
    return Math.max(0, best.x - 2);
  }

  aesEcbBase64(keyStr, plain) {
    const key = typeof keyStr === 'string' ? utf8(keyStr) : keyStr;
    return btoa(String.fromCharCode(...aesEcbEncrypt(key, utf8(plain))));
  }

  async solveCaptcha() {
    for (let i = 0; i < 6; i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, 2000));
      const r = await this.postJson('/upms/public/captcha/get', { captchaType: 'blockPuzzle' });
      const d = r && r.repData;
      if (!d || !d.originalImageBase64) throw new Error('验证码图获取失败');
      let x;
      try {
        x = this.solveOffset(await this.decodePng(fromBase64(d.originalImageBase64)));
      } catch (e) {
        this.log(`滑块识别失败(${i + 1}/6): ${e.message}，换图`);
        continue;
      }
      const pointJson = JSON.stringify({ x, y: 5 });
      const check = await this.postJson('/upms/public/captcha/check', {
        captchaType: 'blockPuzzle',
        pointJson: this.aesEcbBase64(d.secretKey, pointJson),
        token: d.token,
      });
      if (check && check.repCode === '0000') {
        this.log(`滑块通过(x=${x}, ${i + 1}次)`);
        return { captchaVerification: this.aesEcbBase64(d.secretKey, `${d.token}---${pointJson}`) };
      }
      this.log(`滑块校验未通过(${i + 1}/6)，重试`);
    }
    throw new Error('滑块连续 6 次未通过');
  }

  // WebCrypto AES-128-GCM，返回 {ciphertext, tag}（WebCrypto 默认把 tag 拼在末尾，这里拆开以匹配原协议）
  async aesGcm(keyBytes, ivBytes, plain, aad) {
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt']);
    const buf = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: ivBytes, additionalData: aad, tagLength: 128 },
      key, utf8(plain),
    );
    const all = new Uint8Array(buf);
    return { ct: all.slice(0, all.length - 16), tag: all.slice(all.length - 16) };
  }

  async loginByPassword(account, password) {
    if (!account || !password) throw new Error('账号或密码为空');
    account = String(account).trim().toLowerCase();

    const keyRes = await this.req(this.API_RSA(), { method: 'GET' }).then((r) => r.json());
    if (!keyRes || keyRes.code !== '10980001') throw new Error(`获取公钥失败: ${keyRes && keyRes.message}`);
    const { publicKey, keyId } = keyRes.data;
    const captcha = await this.solveCaptcha();

    const aesKey = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const timestamp = Date.now();
    const requestId = crypto.randomUUID();
    const aad = utf8(`loginName=${account}&keyId=${keyId}&timestamp=${timestamp}&requestId=${requestId}&clientId=${SUPER_CLIENT_ID}`);
    const { ct, tag } = await this.aesGcm(aesKey, iv, password, aad);

    const pub = await crypto.subtle.importKey(
      'spki', fromBase64(publicKey), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt'],
    );
    const keyIv = new Uint8Array(28);
    keyIv.set(aesKey, 0); keyIv.set(iv, 16);
    const encryptedKeyIv = new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, keyIv));

    const body = {
      loginName: account, keyId, timestamp, requestId,
      redirectUri: SUPER_REDIRECT,
      clientId: SUPER_CLIENT_ID,
      encryptedKeyIv: btoa(String.fromCharCode(...encryptedKeyIv)),
      ciphertext: btoa(String.fromCharCode(...ct)),
      tag: btoa(String.fromCharCode(...tag)),
      invitationCode: '', captchaCheckResult: captcha, publicKey,
    };

    const loginRes = await this.req(this.API_LOGIN(), { method: 'POST', body });
    const login = await loginRes.json().catch(() => null);
    if (!login || login.code !== '10980001') {
      const msg = (login && login.message) || '登录失败';
      const code = login && login.code;
      throw new Error(code ? `${msg}（code=${code}）` : msg);
    }
    this.log(`密码校验通过: ${account}`);
    const data = login.data || {};
    const redirect = data.redirectUri || body.redirectUri;
    if (!redirect.includes('agent.teleai.com.cn')) throw new Error('回跳地址不是 agent 域，通道可能已变更');

    const cbRes = await this.req(redirect, { method: 'GET', redirect: 'manual' });
    const jar = {};
    this.collectCookies(cbRes, jar, 'cb');
    const cbLoc = cbRes.headers.get('location');
    this.diagLog(`回跳首响: ${cbRes.status} location=${cbLoc || '(none)'} cookie=[${Object.keys(jar).join(',')}]`);
    if (jar.operationToken) {
      this.diagLog(`已换取 operationToken（回跳 cookie，len ${jar.operationToken.length}）`);
      this.log('已换取 operationToken');
      return { operationToken: jar.operationToken };
    }
    if (cbLoc) {
      const t = this.tokenFromUrl(new URL(cbLoc, redirect));
      if (t) { this.log('已换取 operationToken（回跳 URL）'); return { operationToken: t }; }
    }
    let cbHtml = '';
    try { cbHtml = await cbRes.text(); } catch {}
    const bodyTok = this.tokenFromText(cbHtml);
    if (bodyTok) { this.log('已换取 operationToken（回跳响应体）'); return { operationToken: bodyTok }; }
    if (cbRes.status >= 300 && cbRes.status < 400 && cbLoc) {
      return { operationToken: await this.followRedirectForToken(cbLoc, jar) };
    }
    throw new Error(`回跳未拿到 operationToken（状态 ${cbRes.status}，location=${cbLoc || 'none'}）`);
  }

  collectCookies(res, jar, tag = '') {
    let cookies = [];
    if (typeof res.headers.getSetCookie === 'function') {
      try { cookies = res.headers.getSetCookie(); } catch { cookies = []; }
    }
    // Workers 兼容兜底：getSetCookie 缺失/为空时，从合并的 set-cookie 头按「逗号+键名」拆分
    if (!cookies.length) {
      const raw = res.headers.get('set-cookie');
      if (raw) cookies = raw.split(/,(?=\s*[^;,=\s]+\s*=)/);
    }
    for (const c of cookies) {
      const nv = c.split(';')[0];
      const i = nv.indexOf('=');
      if (i > 0) {
        const k = nv.slice(0, i).trim();
        const v = nv.slice(i + 1);
        // 同一响应里服务端会连发多个同名 Set-Cookie，后面两个空值是清除指令。
        // 不能让空值覆盖前面已经拿到的有效 JWT（否则 token 被冲成空串，白跑整条跳转链）。
        if (v && (!jar[k] || v.length > jar[k].length)) {
          jar[k] = v;
          this.diagLog(`cookie${tag ? '[' + tag + ']' : ''}: ${k} (len ${v.length}) accepted`);
        } else if (!(k in jar)) {
          jar[k] = v;
          this.diagLog(`cookie${tag ? '[' + tag + ']' : ''}: ${k} (len 0) stored-empty`);
        } else {
          this.diagLog(`cookie${tag ? '[' + tag + ']' : ''}: ${k} (len 0) skipped, kept ${jar[k].length}`);
        }
      }
    }
  }

  // 从任意文本里找 JWT 形态的 operationToken（三段式）
  findTokenInText(text) {
    if (!text) return null;
    const m = text.match(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/);
    return m ? m[0] : null;
  }

  looksLikeToken(v) {
    return typeof v === 'string' && (v.startsWith('eyJ') || (v.match(/\./g) || []).length === 2);
  }

  tokenFromUrl(u) {
    const names = ['operationToken', 'token', 'accessToken', 'jwt'];
    for (const n of names) {
      const v = u.searchParams.get(n);
      if (this.looksLikeToken(v)) return v;
    }
    const hash = u.hash ? u.hash.slice(1) : '';
    if (hash) {
      const hp = new URLSearchParams(hash);
      for (const n of names) {
        const v = hp.get(n);
        if (this.looksLikeToken(v)) return v;
      }
    }
    return null;
  }

  tokenFromText(text) {
    if (!text) return null;
    const direct = this.findTokenInText(text);
    if (direct) return direct;
    const m = text.match(/["']operationToken["']\s*:\s*["']([^"']+)["']/)
      || text.match(/operationToken\s*[:=]\s*["']([^"']+)["']/)
      || text.match(/localStorage\.setItem\(\s*["']operationToken["']\s*,\s*["']([^"']+)["']\s*\)/);
    return m && this.looksLikeToken(m[1]) ? m[1] : null;
  }

  async followRedirectForToken(startUrl, jar) {
    let current = startUrl;
    for (let hop = 0; hop < 10 && current; hop++) {
      let u;
      try { u = new URL(current); } catch { throw new Error(`跳转地址非法: ${String(current).slice(0, 120)}`); }
      const cookieHeader = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
      // 与原版保持一致：跳转链只带 UA + Cookie，不带 Origin/Referer
      const headers = { 'User-Agent': this.UA };
      if (cookieHeader) headers.Cookie = cookieHeader;
      const res = await fetch(current, {
        method: 'GET',
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(20000),
      });
      const loc = res.headers.get('location');
      const locText = loc ? new URL(loc, current).toString().slice(0, 160) : '(none)';
      this.diagLog(`hop${hop + 1}: ${res.status} ${u.host}${u.pathname.slice(0, 60)} loc=${locText} cookie=[${Object.keys(jar).join(',')}]`);
      this.collectCookies(res, jar, `hop${hop + 1}`);
      if (jar.operationToken) { this.log(`已换取 operationToken（hop${hop + 1} cookie）`); return jar.operationToken; }
      if (loc) {
        const t = this.tokenFromUrl(new URL(loc, current));
        if (t) { this.log(`已换取 operationToken（hop${hop + 1} URL）`); return t; }
      }
      let html = '';
      try { html = await res.text(); } catch {}
      const bodyTok = this.tokenFromText(html);
      if (bodyTok) { this.log(`已换取 operationToken（hop${hop + 1} 响应体）`); return bodyTok; }
      this.diagLog(`hop${hop + 1} 响应体前200字: ${html.slice(0, 200).replace(/\s+/g, ' ')}`);
      const m = html.match(/window\.location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/) || html.match(/location\.replace\(\s*['"]([^'"]+)['"]\s*\)/);
      if (m) { current = new URL(m[1], current).toString(); continue; }
      if (res.status >= 300 && res.status < 400 && loc) { current = new URL(loc, current).toString(); continue; }
      this.diagLog(`hop${hop + 1} 终止：无 token、无 JS 跳转、无可跟随 Location`);
      break;
    }
    throw new Error('跳转链未拿到 operationToken（详见上方 hop 日志）');
  }

  API_RSA() { return this.API + '/upms/public/auth/getRsaPublicKey'; }
  API_LOGIN() { return this.API + '/upms/public/auth/accountNameLogin'; }
  log(msg) { try { console.log('[Login]', msg); } catch {} }
}

function fromBase64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export default Login;
