var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/aes-ecb.js
var SBOX = new Uint8Array([
  99,
  124,
  119,
  123,
  242,
  107,
  111,
  197,
  48,
  1,
  103,
  43,
  254,
  215,
  171,
  118,
  202,
  130,
  201,
  125,
  250,
  89,
  71,
  240,
  173,
  212,
  162,
  175,
  156,
  164,
  114,
  192,
  183,
  253,
  147,
  38,
  54,
  63,
  247,
  204,
  52,
  165,
  229,
  241,
  113,
  216,
  49,
  21,
  4,
  199,
  35,
  195,
  24,
  150,
  5,
  154,
  7,
  18,
  128,
  226,
  235,
  39,
  178,
  117,
  9,
  131,
  44,
  26,
  27,
  110,
  90,
  160,
  82,
  59,
  214,
  179,
  41,
  227,
  47,
  132,
  83,
  209,
  0,
  237,
  32,
  252,
  177,
  91,
  106,
  203,
  190,
  57,
  74,
  76,
  88,
  207,
  208,
  239,
  170,
  251,
  67,
  77,
  51,
  133,
  69,
  249,
  2,
  127,
  80,
  60,
  159,
  168,
  81,
  163,
  64,
  143,
  146,
  157,
  56,
  245,
  188,
  182,
  218,
  33,
  16,
  255,
  243,
  210,
  205,
  12,
  19,
  236,
  95,
  151,
  68,
  23,
  196,
  167,
  126,
  61,
  100,
  93,
  25,
  115,
  96,
  129,
  79,
  220,
  34,
  42,
  144,
  136,
  70,
  238,
  184,
  20,
  222,
  94,
  11,
  219,
  224,
  50,
  58,
  10,
  73,
  6,
  36,
  92,
  194,
  211,
  172,
  98,
  145,
  149,
  228,
  121,
  231,
  200,
  55,
  109,
  141,
  213,
  78,
  169,
  108,
  86,
  244,
  234,
  101,
  122,
  174,
  8,
  186,
  120,
  37,
  46,
  28,
  166,
  180,
  198,
  232,
  221,
  116,
  31,
  75,
  189,
  139,
  138,
  112,
  62,
  181,
  102,
  72,
  3,
  246,
  14,
  97,
  53,
  87,
  185,
  134,
  193,
  29,
  158,
  225,
  248,
  152,
  17,
  105,
  217,
  142,
  148,
  155,
  30,
  135,
  233,
  206,
  85,
  40,
  223,
  140,
  161,
  137,
  13,
  191,
  230,
  66,
  104,
  65,
  153,
  45,
  15,
  176,
  84,
  187,
  22
]);
var RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
var mul2 = /* @__PURE__ */ __name((x) => (x << 1 ^ (x & 128 ? 27 : 0)) & 255, "mul2");
function expandKey(key) {
  const w = new Uint8Array(176);
  w.set(key, 0);
  let generated = 16;
  let iteration = 1;
  const t = new Uint8Array(4);
  while (generated < 176) {
    for (let i = 0; i < 4; i++) t[i] = w[generated - 4 + i];
    if (generated % 16 === 0) {
      const tmp = t[0];
      t[0] = t[1];
      t[1] = t[2];
      t[2] = t[3];
      t[3] = tmp;
      for (let i = 0; i < 4; i++) t[i] = SBOX[t[i]];
      t[0] ^= RCON[iteration++];
    }
    for (let i = 0; i < 4; i++) {
      w[generated] = w[generated - 16] ^ t[i];
      generated++;
    }
  }
  return w;
}
__name(expandKey, "expandKey");
function addRoundKey(s, w, round) {
  const off = round * 16;
  for (let i = 0; i < 16; i++) s[i] ^= w[off + i];
}
__name(addRoundKey, "addRoundKey");
function subBytes(s) {
  for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]];
}
__name(subBytes, "subBytes");
function shiftRows(s) {
  let t;
  t = s[1];
  s[1] = s[5];
  s[5] = s[9];
  s[9] = s[13];
  s[13] = t;
  t = s[2];
  s[2] = s[10];
  s[10] = t;
  t = s[6];
  s[6] = s[14];
  s[14] = t;
  t = s[3];
  s[3] = s[15];
  s[15] = s[11];
  s[11] = s[7];
  s[7] = t;
}
__name(shiftRows, "shiftRows");
function mixColumns(s) {
  for (let c = 0; c < 4; c++) {
    const i = c * 4;
    const a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
    const m0 = mul2(a0), m1 = mul2(a1), m2 = mul2(a2), m3 = mul2(a3);
    s[i] = m0 ^ (m1 ^ a1) ^ a2 ^ a3;
    s[i + 1] = a0 ^ m1 ^ (m2 ^ a2) ^ a3;
    s[i + 2] = a0 ^ a1 ^ m2 ^ (m3 ^ a3);
    s[i + 3] = m0 ^ a0 ^ a1 ^ a2 ^ m3;
  }
}
__name(mixColumns, "mixColumns");
function encryptBlock(block, w) {
  const s = new Uint8Array(block);
  addRoundKey(s, w, 0);
  for (let round = 1; round < 10; round++) {
    subBytes(s);
    shiftRows(s);
    mixColumns(s);
    addRoundKey(s, w, round);
  }
  subBytes(s);
  shiftRows(s);
  addRoundKey(s, w, 10);
  return s;
}
__name(encryptBlock, "encryptBlock");
function aesEcbEncrypt(keyBytes, plainBytes) {
  const w = expandKey(keyBytes);
  const pad = 16 - plainBytes.length % 16;
  const padded = new Uint8Array(plainBytes.length + pad);
  padded.set(plainBytes, 0);
  padded.fill(pad, plainBytes.length);
  const out = new Uint8Array(padded.length);
  for (let i = 0; i < padded.length; i += 16) {
    out.set(encryptBlock(padded.subarray(i, i + 16), w), i);
  }
  return out;
}
__name(aesEcbEncrypt, "aesEcbEncrypt");
function utf8(str) {
  return new TextEncoder().encode(str);
}
__name(utf8, "utf8");

// src/login.js
var SUPER_CLIENT_ID = "Z2veLLEHhZfq3hb5hWIwqJuPajIuasYi";
var SUPER_REDIRECT = "https://agent.teleai.com.cn/superCowork/sapi/cowork/auth?source=4&state=https://agent.teleai.com.cn/teleagent";
var REFERER = "https://www.teleai.com.cn/master-auth";
var concatAll = /* @__PURE__ */ __name((arrays) => {
  const len = arrays.reduce((s, a) => s + a.length, 0);
  const o = new Uint8Array(len);
  let pos = 0;
  for (const a of arrays) {
    o.set(a, pos);
    pos += a.length;
  }
  return o;
}, "concatAll");
var Login = class {
  static {
    __name(this, "Login");
  }
  constructor(env, log = () => {
  }) {
    this.env = env;
    this.API = (env.LOGIN_API || "https://www.teleai.com.cn/teleai-api").replace(/\/+$/, "");
    this.UA = env.UA || "Mozilla/5.0";
    this.log = log;
    this.diag = [];
  }
  // 诊断行同时写 Workers 控制台和内存数组；失败时由入口同步进 KV 事件日志
  diagLog(msg) {
    const line = String(msg).slice(0, 280);
    this.diag.push(line);
    if (this.diag.length > 40) this.diag.shift();
    try {
      console.log("[Login]", line);
    } catch {
    }
  }
  async req(url, { method = "POST", body, headers: headers2 = {}, redirect } = {}) {
    const h = { "User-Agent": this.UA, Origin: "https://www.teleai.com.cn", Referer: REFERER, ...headers2 };
    if (body !== void 0) h["Content-Type"] = "application/json";
    try {
      return await fetch(url, {
        method,
        headers: h,
        body: body === void 0 ? void 0 : JSON.stringify(body),
        redirect: redirect || "follow",
        signal: AbortSignal.timeout(2e4)
      });
    } catch (e) {
      if (e.name === "TimeoutError" || e.name === "AbortError") throw new Error(`\u8BF7\u6C42\u8D85\u65F6(20s): ${new URL(url).host}`);
      throw e;
    }
  }
  async postJson(p, body) {
    const res = await this.req(this.API + p, { body });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`${p} \u54CD\u5E94\u975E JSON\uFF08HTTP ${res.status}\uFF09`);
    }
  }
  // zlib 解压（DecompressionStream('deflate') 对应 zlib 格式，正好匹配 PNG IDAT）
  async inflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async decodePng(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    if (dv.getUint32(0) !== 2303741511) throw new Error("\u4E0D\u662F PNG");
    let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0;
    const idat = [];
    while (off < buf.length) {
      const len = dv.getUint32(off);
      const type = String.fromCharCode(...buf.subarray(off + 4, off + 8));
      const data = buf.subarray(off + 8, off + 8 + len);
      if (type === "IHDR") {
        width = dv.getUint32(off + 8);
        height = dv.getUint32(off + 12);
        bitDepth = buf[off + 16];
        colorType = buf[off + 17];
        if (buf[off + 20] !== 0) throw new Error("\u4E0D\u652F\u6301\u9694\u884C PNG");
      } else if (type === "IDAT") idat.push(data);
      else if (type === "IEND") break;
      off += 12 + len;
    }
    if (bitDepth !== 8 || colorType !== 2 && colorType !== 6) throw new Error("\u4E0D\u652F\u6301\u7684 PNG \u683C\u5F0F");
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
        else if (filter === 3) v += a + b >> 1;
        else if (filter === 4) {
          const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }
        cur[x] = v & 255;
      }
      pos += stride;
    }
    return { width, height, ch, data: out };
  }
  solveOffset(origPng) {
    const { width, height, ch, data } = origPng;
    const isWhite = /* @__PURE__ */ __name((x, y) => {
      const i = (y * width + x) * ch;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      return Math.min(r, g, b) > 225 && Math.max(r, g, b) - Math.min(r, g, b) < 18;
    }, "isWhite");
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
    if (!best) throw new Error("\u6ED1\u5757\u56FE\u672A\u8BC6\u522B\u5230\u7F3A\u53E3");
    return Math.max(0, best.x - 2);
  }
  aesEcbBase64(keyStr, plain) {
    const key = typeof keyStr === "string" ? utf8(keyStr) : keyStr;
    return btoa(String.fromCharCode(...aesEcbEncrypt(key, utf8(plain))));
  }
  async solveCaptcha() {
    for (let i = 0; i < 6; i++) {
      if (i > 0) await new Promise((r2) => setTimeout(r2, 2e3));
      const r = await this.postJson("/upms/public/captcha/get", { captchaType: "blockPuzzle" });
      const d = r && r.repData;
      if (!d || !d.originalImageBase64) throw new Error("\u9A8C\u8BC1\u7801\u56FE\u83B7\u53D6\u5931\u8D25");
      let x;
      try {
        x = this.solveOffset(await this.decodePng(fromBase64(d.originalImageBase64)));
      } catch (e) {
        this.log(`\u6ED1\u5757\u8BC6\u522B\u5931\u8D25(${i + 1}/6): ${e.message}\uFF0C\u6362\u56FE`);
        continue;
      }
      const pointJson = JSON.stringify({ x, y: 5 });
      const check = await this.postJson("/upms/public/captcha/check", {
        captchaType: "blockPuzzle",
        pointJson: this.aesEcbBase64(d.secretKey, pointJson),
        token: d.token
      });
      if (check && check.repCode === "0000") {
        this.log(`\u6ED1\u5757\u901A\u8FC7(x=${x}, ${i + 1}\u6B21)`);
        return { captchaVerification: this.aesEcbBase64(d.secretKey, `${d.token}---${pointJson}`) };
      }
      this.log(`\u6ED1\u5757\u6821\u9A8C\u672A\u901A\u8FC7(${i + 1}/6)\uFF0C\u91CD\u8BD5`);
    }
    throw new Error("\u6ED1\u5757\u8FDE\u7EED 6 \u6B21\u672A\u901A\u8FC7");
  }
  // WebCrypto AES-128-GCM，返回 {ciphertext, tag}（WebCrypto 默认把 tag 拼在末尾，这里拆开以匹配原协议）
  async aesGcm(keyBytes, ivBytes, plain, aad) {
    const key = await crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt"]);
    const buf = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: ivBytes, additionalData: aad, tagLength: 128 },
      key,
      utf8(plain)
    );
    const all = new Uint8Array(buf);
    return { ct: all.slice(0, all.length - 16), tag: all.slice(all.length - 16) };
  }
  async loginByPassword(account, password) {
    if (!account || !password) throw new Error("\u8D26\u53F7\u6216\u5BC6\u7801\u4E3A\u7A7A");
    account = String(account).trim().toLowerCase();
    const keyRes = await this.req(this.API_RSA(), { method: "GET" }).then((r) => r.json());
    if (!keyRes || keyRes.code !== "10980001") throw new Error(`\u83B7\u53D6\u516C\u94A5\u5931\u8D25: ${keyRes && keyRes.message}`);
    const { publicKey, keyId } = keyRes.data;
    const captcha = await this.solveCaptcha();
    const aesKey = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const timestamp = Date.now();
    const requestId = crypto.randomUUID();
    const aad = utf8(`loginName=${account}&keyId=${keyId}&timestamp=${timestamp}&requestId=${requestId}&clientId=${SUPER_CLIENT_ID}`);
    const { ct, tag } = await this.aesGcm(aesKey, iv, password, aad);
    const pub = await crypto.subtle.importKey(
      "spki",
      fromBase64(publicKey),
      { name: "RSA-OAEP", hash: "SHA-256" },
      false,
      ["encrypt"]
    );
    const keyIv = new Uint8Array(28);
    keyIv.set(aesKey, 0);
    keyIv.set(iv, 16);
    const encryptedKeyIv = new Uint8Array(await crypto.subtle.encrypt({ name: "RSA-OAEP" }, pub, keyIv));
    const body = {
      loginName: account,
      keyId,
      timestamp,
      requestId,
      redirectUri: SUPER_REDIRECT,
      clientId: SUPER_CLIENT_ID,
      encryptedKeyIv: btoa(String.fromCharCode(...encryptedKeyIv)),
      ciphertext: btoa(String.fromCharCode(...ct)),
      tag: btoa(String.fromCharCode(...tag)),
      invitationCode: "",
      captchaCheckResult: captcha,
      publicKey
    };
    const loginRes = await this.req(this.API_LOGIN(), { method: "POST", body });
    const login = await loginRes.json().catch(() => null);
    if (!login || login.code !== "10980001") {
      const msg = login && login.message || "\u767B\u5F55\u5931\u8D25";
      const code = login && login.code;
      throw new Error(code ? `${msg}\uFF08code=${code}\uFF09` : msg);
    }
    this.log(`\u5BC6\u7801\u6821\u9A8C\u901A\u8FC7: ${account}`);
    const data = login.data || {};
    const redirect = data.redirectUri || body.redirectUri;
    if (!redirect.includes("agent.teleai.com.cn")) throw new Error("\u56DE\u8DF3\u5730\u5740\u4E0D\u662F agent \u57DF\uFF0C\u901A\u9053\u53EF\u80FD\u5DF2\u53D8\u66F4");
    const cbRes = await this.req(redirect, { method: "GET", redirect: "manual" });
    const jar = {};
    this.collectCookies(cbRes, jar, "cb");
    const cbLoc = cbRes.headers.get("location");
    this.diagLog(`\u56DE\u8DF3\u9996\u54CD: ${cbRes.status} location=${cbLoc || "(none)"} cookie=[${Object.keys(jar).join(",")}]`);
    if (jar.operationToken) {
      this.diagLog(`\u5DF2\u6362\u53D6 operationToken\uFF08\u56DE\u8DF3 cookie\uFF0Clen ${jar.operationToken.length}\uFF09`);
      this.log("\u5DF2\u6362\u53D6 operationToken");
      return { operationToken: jar.operationToken };
    }
    if (cbLoc) {
      const t = this.tokenFromUrl(new URL(cbLoc, redirect));
      if (t) {
        this.log("\u5DF2\u6362\u53D6 operationToken\uFF08\u56DE\u8DF3 URL\uFF09");
        return { operationToken: t };
      }
    }
    let cbHtml = "";
    try {
      cbHtml = await cbRes.text();
    } catch {
    }
    const bodyTok = this.tokenFromText(cbHtml);
    if (bodyTok) {
      this.log("\u5DF2\u6362\u53D6 operationToken\uFF08\u56DE\u8DF3\u54CD\u5E94\u4F53\uFF09");
      return { operationToken: bodyTok };
    }
    if (cbRes.status >= 300 && cbRes.status < 400 && cbLoc) {
      return { operationToken: await this.followRedirectForToken(cbLoc, jar) };
    }
    throw new Error(`\u56DE\u8DF3\u672A\u62FF\u5230 operationToken\uFF08\u72B6\u6001 ${cbRes.status}\uFF0Clocation=${cbLoc || "none"}\uFF09`);
  }
  collectCookies(res, jar, tag = "") {
    let cookies = [];
    if (typeof res.headers.getSetCookie === "function") {
      try {
        cookies = res.headers.getSetCookie();
      } catch {
        cookies = [];
      }
    }
    if (!cookies.length) {
      const raw = res.headers.get("set-cookie");
      if (raw) cookies = raw.split(/,(?=\s*[^;,=\s]+\s*=)/);
    }
    for (const c of cookies) {
      const nv = c.split(";")[0];
      const i = nv.indexOf("=");
      if (i > 0) {
        const k = nv.slice(0, i).trim();
        const v = nv.slice(i + 1);
        if (v && (!jar[k] || v.length > jar[k].length)) {
          jar[k] = v;
          this.diagLog(`cookie${tag ? "[" + tag + "]" : ""}: ${k} (len ${v.length}) accepted`);
        } else if (!(k in jar)) {
          jar[k] = v;
          this.diagLog(`cookie${tag ? "[" + tag + "]" : ""}: ${k} (len 0) stored-empty`);
        } else {
          this.diagLog(`cookie${tag ? "[" + tag + "]" : ""}: ${k} (len 0) skipped, kept ${jar[k].length}`);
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
    return typeof v === "string" && (v.startsWith("eyJ") || (v.match(/\./g) || []).length === 2);
  }
  tokenFromUrl(u) {
    const names = ["operationToken", "token", "accessToken", "jwt"];
    for (const n of names) {
      const v = u.searchParams.get(n);
      if (this.looksLikeToken(v)) return v;
    }
    const hash = u.hash ? u.hash.slice(1) : "";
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
    const m = text.match(/["']operationToken["']\s*:\s*["']([^"']+)["']/) || text.match(/operationToken\s*[:=]\s*["']([^"']+)["']/) || text.match(/localStorage\.setItem\(\s*["']operationToken["']\s*,\s*["']([^"']+)["']\s*\)/);
    return m && this.looksLikeToken(m[1]) ? m[1] : null;
  }
  async followRedirectForToken(startUrl, jar) {
    let current = startUrl;
    for (let hop = 0; hop < 10 && current; hop++) {
      let u;
      try {
        u = new URL(current);
      } catch {
        throw new Error(`\u8DF3\u8F6C\u5730\u5740\u975E\u6CD5: ${String(current).slice(0, 120)}`);
      }
      const cookieHeader = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
      const headers2 = { "User-Agent": this.UA };
      if (cookieHeader) headers2.Cookie = cookieHeader;
      const res = await fetch(current, {
        method: "GET",
        headers: headers2,
        redirect: "manual",
        signal: AbortSignal.timeout(2e4)
      });
      const loc = res.headers.get("location");
      const locText = loc ? new URL(loc, current).toString().slice(0, 160) : "(none)";
      this.diagLog(`hop${hop + 1}: ${res.status} ${u.host}${u.pathname.slice(0, 60)} loc=${locText} cookie=[${Object.keys(jar).join(",")}]`);
      this.collectCookies(res, jar, `hop${hop + 1}`);
      if (jar.operationToken) {
        this.log(`\u5DF2\u6362\u53D6 operationToken\uFF08hop${hop + 1} cookie\uFF09`);
        return jar.operationToken;
      }
      if (loc) {
        const t = this.tokenFromUrl(new URL(loc, current));
        if (t) {
          this.log(`\u5DF2\u6362\u53D6 operationToken\uFF08hop${hop + 1} URL\uFF09`);
          return t;
        }
      }
      let html = "";
      try {
        html = await res.text();
      } catch {
      }
      const bodyTok = this.tokenFromText(html);
      if (bodyTok) {
        this.log(`\u5DF2\u6362\u53D6 operationToken\uFF08hop${hop + 1} \u54CD\u5E94\u4F53\uFF09`);
        return bodyTok;
      }
      this.diagLog(`hop${hop + 1} \u54CD\u5E94\u4F53\u524D200\u5B57: ${html.slice(0, 200).replace(/\s+/g, " ")}`);
      const m = html.match(/window\.location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/) || html.match(/location\.replace\(\s*['"]([^'"]+)['"]\s*\)/);
      if (m) {
        current = new URL(m[1], current).toString();
        continue;
      }
      if (res.status >= 300 && res.status < 400 && loc) {
        current = new URL(loc, current).toString();
        continue;
      }
      this.diagLog(`hop${hop + 1} \u7EC8\u6B62\uFF1A\u65E0 token\u3001\u65E0 JS \u8DF3\u8F6C\u3001\u65E0\u53EF\u8DDF\u968F Location`);
      break;
    }
    throw new Error("\u8DF3\u8F6C\u94FE\u672A\u62FF\u5230 operationToken\uFF08\u8BE6\u89C1\u4E0A\u65B9 hop \u65E5\u5FD7\uFF09");
  }
  API_RSA() {
    return this.API + "/upms/public/auth/getRsaPublicKey";
  }
  API_LOGIN() {
    return this.API + "/upms/public/auth/accountNameLogin";
  }
  log(msg) {
    try {
      console.log("[Login]", msg);
    } catch {
    }
  }
};
function fromBase64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
__name(fromBase64, "fromBase64");
var login_default = Login;

// src/keepalive.js
var STATUS_RUNNING = /* @__PURE__ */ new Set([100, 4]);
var STATUS_TEXT = { 100: "\u8FD0\u884C\u4E2D", 4: "\u8FD0\u884C\u4E2D", 3: "\u5DF2\u5173\u673A", 5: "\u6392\u961F\u4E2D" };
var UA_POOL = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Edg/137.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 11.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36"
];
var LANG_POOL = ["zh-CN,zh;q=0.9", "zh-CN,zh;q=0.9,en;q=0.8", "zh-CN", "zh;q=0.9,en-US;q=0.8"];
var REFERERS = [
  "https://agent.teleai.com.cn/teleagent",
  "https://agent.teleai.com.cn/teleagent/",
  "https://agent.teleai.com.cn/teleagent/index"
];
var pick = /* @__PURE__ */ __name((arr) => arr[Math.floor(Math.random() * arr.length)], "pick");
function headers(jwt, env, hasBody = false) {
  const ua = env.UA && Math.random() < 0.25 ? env.UA : pick(UA_POOL);
  const major = (ua.match(/Chrome\/(\d+)/) || ua.match(/Edg\/(\d+)/) || [])[1] || "137";
  const brands = ua.includes("Edg/") ? `"Microsoft Edge";v="${major}", "Chromium";v="${major}", "Not?A_Brand";v="99"` : `"Chromium";v="${major}", "Google Chrome";v="${major}", "Not?A_Brand";v="99"`;
  const h = {
    "User-Agent": ua,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": pick(LANG_POOL),
    "Cache-Control": "no-cache",
    Cookie: `operationToken=${jwt}`,
    Origin: "https://agent.teleai.com.cn",
    Referer: pick(REFERERS),
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
    "sec-ch-ua": brands,
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "x-client-platform": "web"
  };
  if (hasBody) h["Content-Type"] = "application/json";
  return h;
}
__name(headers, "headers");
async function api(env, jwt, method, path, body) {
  const base = String(env.MGR_BASE || "https://agent.teleai.com.cn/teleagent-manager/v1").replace(/\/+$/, "");
  const data = body ? JSON.stringify(body) : null;
  const res = await fetch(base + path, {
    method,
    headers: headers(jwt, env, !!data),
    body: data || void 0,
    signal: AbortSignal.timeout(2e4)
  });
  if (res.status === 401) throw new Error("AUTH_EXPIRED");
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  let j;
  try {
    j = await res.json();
  } catch {
    throw new Error("\u54CD\u5E94\u975E JSON");
  }
  if (j.error && j.error.code !== 0) throw new Error(j.error.message || `code=${j.error.code}`);
  return j;
}
__name(api, "api");
async function resolveInstance(env, jwt, preferredId) {
  const j = await api(env, jwt, "GET", "/instance/list");
  const list = j.data || [];
  if (!list.length) throw new Error("\u8D26\u53F7\u540D\u4E0B\u6CA1\u6709\u5B9E\u4F8B");
  let ins = preferredId ? list.find((x) => x.id === preferredId) : list[0];
  if (!ins) ins = list[0];
  return ins;
}
__name(resolveInstance, "resolveInstance");
async function startInstance(env, jwt, id) {
  return api(env, jwt, "POST", "/instance/start", { id });
}
__name(startInstance, "startInstance");
async function sendHeartbeat(env, jwt, id) {
  const results = {};
  for (const ep of ["refresh", "heartbeat"]) {
    try {
      await api(env, jwt, "POST", `/instance/${ep}`, { id });
      results[ep] = "ok";
    } catch (e) {
      results[ep] = String(e.message).slice(0, 60);
    }
  }
  return results;
}
__name(sendHeartbeat, "sendHeartbeat");
async function connectTicket(env, jwt, id) {
  const c = await api(env, jwt, "POST", "/instance/connect", { id });
  if (!c.data || !c.data.connectURL) throw new Error("connect \u672A\u8FD4\u56DE connectURL");
  return c.data.connectURL;
}
__name(connectTicket, "connectTicket");
async function platformAction(env, jwt, id, action) {
  const allow = ["restart", "cancel", "rebuild"];
  if (!allow.includes(action)) throw new Error("\u4E0D\u652F\u6301\u7684\u52A8\u4F5C: " + action);
  return api(env, jwt, "POST", `/instance/${action}`, { id });
}
__name(platformAction, "platformAction");
async function serviceStatus(env, jwt) {
  const r = await api(env, jwt, "GET", "/service/status");
  return r && r.data || r || null;
}
__name(serviceStatus, "serviceStatus");
async function runRound(env, jwt, snap) {
  const patch = {};
  let ins;
  try {
    ins = await resolveInstance(env, jwt, snap.instance_id);
  } catch (e) {
    if (e.message === "AUTH_EXPIRED") return { patch: { state: "auth_error", last_error: "\u4F1A\u8BDD\u5931\u6548" }, needRelogin: true };
    throw e;
  }
  patch.instance_id = ins.id;
  patch.instance_status = ins.status;
  patch.instance_status_text = STATUS_TEXT[ins.status] || String(ins.status);
  patch.instance_info = {
    name: ins.name || ins.instanceName || null,
    spec: ins.specName || ins.spec || null,
    expire: ins.expireTime || ins.endTime || null
  };
  const status = ins.status;
  if (!STATUS_RUNNING.has(status)) {
    patch.state = "healing";
    try {
      await startInstance(env, jwt, ins.id);
      patch.healed = (snap.healed || 0) + 1;
      patch.last_error = `\u5B9E\u4F8B${STATUS_TEXT[status] || status}\uFF0C\u5DF2\u4E0B\u53D1\u5F00\u673A\u6307\u4EE4\uFF0C\u5F85\u4E0B\u8F6E\u590D\u9A8C`;
    } catch (e) {
      if (e.message === "AUTH_EXPIRED") return { patch, needRelogin: true };
      patch.last_error = "\u5F00\u673A\u6307\u4EE4\u5931\u8D25: " + e.message;
    }
    return { patch };
  }
  let hb = {};
  try {
    hb = await sendHeartbeat(env, jwt, ins.id);
  } catch {
  }
  patch.heartbeats = (snap.heartbeats || 0) + Object.values(hb).filter((v) => v === "ok").length;
  let url = null;
  let lastErr = "";
  for (let i = 0; i < 2; i++) {
    try {
      url = await connectTicket(env, jwt, ins.id);
      break;
    } catch (e) {
      if (e.message === "AUTH_EXPIRED") return { patch, needRelogin: true };
      lastErr = e.message;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (!url) {
    patch.state = "error";
    patch.last_error = "\u6362\u7968\u5931\u8D25: " + lastErr;
    return { patch };
  }
  patch.state = "online";
  patch.cycles = (snap.cycles || 0) + 1;
  patch.last_ticket_at = Date.now();
  patch.last_error = null;
  patch.connect_url_at = (/* @__PURE__ */ new Date()).toISOString();
  return { patch, url };
}
__name(runRound, "runRound");

// src/welfare.js
var SAPI_DEFAULT = "https://agent.teleai.com.cn/superCowork/sapi";
async function sapi(env, jwt, path) {
  const base = String(env.SAPI_BASE || SAPI_DEFAULT).replace(/\/+$/, "");
  const res = await fetch(base + path, {
    method: "GET",
    headers: headers(jwt, env, false),
    // GET 不带 Content-Type
    signal: AbortSignal.timeout(2e4)
  });
  if (res.status === 401) throw new Error("AUTH_EXPIRED");
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  let j;
  try {
    j = await res.json();
  } catch {
    throw new Error("\u54CD\u5E94\u975E JSON");
  }
  return j;
}
__name(sapi, "sapi");
async function fetchDayTask(env, jwt) {
  return sapi(env, jwt, "/user/portal/companyStore/v3/checkDayTask?theme=light");
}
__name(fetchDayTask, "fetchDayTask");
async function claimDailyLogin(env, jwt) {
  return sapi(env, jwt, "/user/portal/companyStore/checkTask?type=daily_login");
}
__name(claimDailyLogin, "claimDailyLogin");
async function fetchUserCenter(env, jwt) {
  return sapi(env, jwt, "/user/portal/companyStore/userCenter");
}
__name(fetchUserCenter, "fetchUserCenter");
function findDailyActivity(dt) {
  const list = dt && dt.data && dt.data.activity_data || [];
  if (!Array.isArray(list)) return null;
  return list.find((a) => String(a && a.jump_url || "").includes("checkTask")) || null;
}
__name(findDailyActivity, "findDailyActivity");
function pointsOf(uc) {
  const d = uc && uc.data || {};
  return {
    balance: d.current_points_balance ?? null,
    plan: d.plan_display_name || null
  };
}
__name(pointsOf, "pointsOf");
async function refreshPoints(env, jwt) {
  const uc = await fetchUserCenter(env, jwt);
  return { ok: true, ...pointsOf(uc) };
}
__name(refreshPoints, "refreshPoints");
async function claimDaily(env, jwt) {
  let act = null;
  try {
    act = findDailyActivity(await fetchDayTask(env, jwt));
  } catch (e) {
    if (e.message === "AUTH_EXPIRED") throw e;
  }
  if (act && act.action_status === "completed") {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: "already_claimed", ...pointsOf(uc), detail: null };
  }
  const r = await claimDailyLogin(env, jwt);
  const ok = r && (r.code === 200 || r.code === 0);
  if (ok) {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: "claimed", ...pointsOf(uc), detail: r.data || null };
  }
  const act2 = findDailyActivity(await fetchDayTask(env, jwt).catch(() => null));
  if (act2 && act2.action_status === "completed") {
    const uc = await fetchUserCenter(env, jwt).catch(() => null);
    return { status: "already_claimed", ...pointsOf(uc), detail: null };
  }
  throw new Error("\u9886\u53D6\u63A5\u53E3\u8FD4\u56DE\u975E\u6210\u529F\uFF08" + JSON.stringify(r).slice(0, 160) + "\uFF09");
}
__name(claimDaily, "claimDaily");

// src/store.js
var KEY_SNAP = "state:snapshot";
var KEY_JWT = "state:jwt";
var KEY_EVENTS = "state:events";
var MAX_EVENTS = 100;
async function readSnapshot(env) {
  try {
    const raw = await env.STATE.get(KEY_SNAP, "text");
    return raw ? JSON.parse(raw) : defaultSnapshot();
  } catch {
    return defaultSnapshot();
  }
}
__name(readSnapshot, "readSnapshot");
async function writeSnapshot(env, snap) {
  snap.updated_at = (/* @__PURE__ */ new Date()).toISOString();
  await env.STATE.put(KEY_SNAP, JSON.stringify(snap));
}
__name(writeSnapshot, "writeSnapshot");
function defaultSnapshot() {
  return {
    enabled: true,
    state: "init",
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
    next_due_at: null,
    // 下次应执行保活的时间戳(ms)，由随机间隔调度写入
    last_interval_sec: null,
    // 上一轮随机得到的间隔秒数
    auth_fail_count: 0,
    // 自动登录连续失败次数（用于指数退避）
    next_auth_retry_at: null,
    // 下次允许自动登录的时间戳(ms)，退避期内不再尝试
    // —— 每日签到（福利社每日登录积分）——
    points_balance: null,
    // 积分余额
    points_plan: null,
    // 套餐名
    points_updated_at: null,
    // 余额刷新时间
    last_claim_date: null,
    // 最近一次成功签到的自然日（北京时间 YYYY-MM-DD）
    last_claim_at: null,
    // 最近一次成功签到时间（ISO）
    last_claim_status: null,
    // claimed / already_claimed / failed
    last_claim_error: null,
    // 最近一次签到失败原因
    claim_attempt_date: null,
    // 失败计数所属自然日（跨天自动清零）
    claim_fail_count: 0,
    // 当日签到连续失败次数
    next_claim_at: null,
    // 下次应签到的时间戳(ms)
    updated_at: null
  };
}
__name(defaultSnapshot, "defaultSnapshot");
async function readJwt(env) {
  const dynamic = await env.STATE.get(KEY_JWT, "text").catch(() => null);
  if (dynamic && dynamic.trim()) return { jwt: dynamic.trim(), source: "kv-auto" };
  const secret = typeof env.TA_JWT === "string" ? env.TA_JWT.trim() : "";
  if (secret) return { jwt: secret, source: "secret" };
  return { jwt: "", source: "none" };
}
__name(readJwt, "readJwt");
async function writeJwt(env, jwt) {
  await env.STATE.put(KEY_JWT, jwt.trim());
}
__name(writeJwt, "writeJwt");
async function clearJwt(env) {
  await env.STATE.delete(KEY_JWT);
}
__name(clearJwt, "clearJwt");
function jwtExpiry(jwt) {
  try {
    const part = jwt.split(".")[1];
    const json2 = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json2);
    return payload.exp ? payload.exp * 1e3 : null;
  } catch {
    return null;
  }
}
__name(jwtExpiry, "jwtExpiry");
async function appendEvent(env, level, tag, message) {
  try {
    const raw = await env.STATE.get(KEY_EVENTS, "text");
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      ts: (/* @__PURE__ */ new Date()).toISOString(),
      level,
      tag,
      message: String(message).slice(0, 300)
    });
    if (list.length > MAX_EVENTS) list.length = MAX_EVENTS;
    await env.STATE.put(KEY_EVENTS, JSON.stringify(list));
  } catch (e) {
    console.error("[store] appendEvent failed", e);
  }
}
__name(appendEvent, "appendEvent");
async function probeStore(env) {
  const probe = { bound: !!env.STATE, snapshot_key: KEY_SNAP, events_key: KEY_EVENTS };
  if (!env.STATE) return probe;
  try {
    const raw = await env.STATE.get(KEY_EVENTS, "text");
    probe.events_raw_len = raw ? raw.length : 0;
    const arr = raw ? JSON.parse(raw) : [];
    probe.events_count = Array.isArray(arr) ? arr.length : null;
    probe.events_latest_ts = Array.isArray(arr) && arr[0] ? arr[0].ts : null;
  } catch (e) {
    probe.events_error = String(e.message);
  }
  try {
    const raw = await env.STATE.get(KEY_SNAP, "text");
    probe.snapshot_raw_len = raw ? raw.length : 0;
  } catch (e) {
    probe.snapshot_error = String(e.message);
  }
  return probe;
}
__name(probeStore, "probeStore");
async function readEvents(env) {
  try {
    const raw = await env.STATE.get(KEY_EVENTS, "text");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
__name(readEvents, "readEvents");

// src/index.js
var logLine = /* @__PURE__ */ __name((env, tag, msg) => {
  console.log(`[${tag}]`, msg);
  return appendEvent(env, "info", tag, msg);
}, "logLine");
async function obtainJwt(env, snap, forceRelogin = false, skipBackoff = false) {
  let { jwt, source } = await readJwt(env);
  const exp = jwt ? jwtExpiry(jwt) : null;
  const nearExpiry = exp && exp - Date.now() < 6 * 3600 * 1e3;
  if (jwt && !forceRelogin && !nearExpiry) {
    return { jwt, source, exp, needsSave: false };
  }
  const account = env.TA_ACCOUNT || "";
  const password = env.TA_PASSWORD || "";
  if (!account || !password) {
    return { jwt: jwt || "", source, exp, needsSave: false, error: nearExpiry ? "JWT \u4E34\u671F\u4F46\u672A\u914D\u7F6E\u8D26\u53F7\u5BC6\u7801\uFF0C\u65E0\u6CD5\u81EA\u52A8\u7EED\u671F" : "\u65E0\u6709\u6548 JWT \u4E14\u672A\u914D\u7F6E\u8D26\u53F7\u5BC6\u7801" };
  }
  const now = Date.now();
  if (!skipBackoff && snap.next_auth_retry_at && now < snap.next_auth_retry_at) {
    const waitSec = Math.ceil((snap.next_auth_retry_at - now) / 1e3);
    return { jwt: jwt || "", source, exp, needsSave: false, error: `\u767B\u5F55\u9000\u907F\u4E2D\uFF08\u5DF2\u8FDE\u7EED\u5931\u8D25 ${snap.auth_fail_count} \u6B21\uFF09\uFF0C\u7EA6 ${waitSec}s \u540E\u81EA\u52A8\u91CD\u8BD5` };
  }
  const login = new login_default(env, (m) => console.log("[Login]", m));
  try {
    const r = await login.loginByPassword(account, password);
    const newJwt = r.operationToken;
    await writeJwt(env, newJwt);
    const newExp = jwtExpiry(newJwt);
    snap.auth_fail_count = 0;
    snap.next_auth_retry_at = null;
    await logLine(env, "Auth", `\u81EA\u52A8\u767B\u5F55\u6210\u529F\uFF0CJWT \u5DF2\u66F4\u65B0\uFF08\u6765\u6E90 ${source || "\u65E0"} \u2192 auto\uFF0C\u5230\u671F ${newExp ? new Date(newExp).toISOString() : "\u672A\u77E5"}\uFF09`);
    return { jwt: newJwt, source: "auto", exp: newExp, needsSave: true, relogined: true };
  } catch (e) {
    snap.auth_fail_count = (snap.auth_fail_count || 0) + 1;
    const backoffMin = Math.min(30, Math.pow(2, snap.auth_fail_count - 1));
    snap.next_auth_retry_at = now + backoffMin * 60 * 1e3;
    for (const line of (login.diag || []).slice(-10)) await appendEvent(env, "warn", "LoginDiag", line);
    await logLine(env, "Auth", `\u81EA\u52A8\u767B\u5F55\u5931\u8D25\uFF08\u7B2C ${snap.auth_fail_count} \u6B21\uFF0C${backoffMin} \u5206\u949F\u540E\u91CD\u8BD5\uFF09: ${String(e.message).slice(0, 120)}`);
    return { jwt: jwt || "", source, exp, needsSave: false, error: "\u81EA\u52A8\u767B\u5F55\u5931\u8D25: " + e.message };
  }
}
__name(obtainJwt, "obtainJwt");
async function keepaliveTick(env, skipBackoff = false) {
  const snap = await readSnapshot(env);
  if (snap.enabled === false) {
    snap.state = "off";
    snap.last_run_at = (/* @__PURE__ */ new Date()).toISOString();
    await writeSnapshot(env, snap);
    return { skipped: true, reason: "disabled" };
  }
  let cred = await obtainJwt(env, snap, false, skipBackoff);
  if (!cred.jwt) {
    Object.assign(snap, {
      state: "no_cred",
      last_error: cred.error || "\u65E0\u51ED\u8BC1",
      jwt_source: "none",
      last_run_at: (/* @__PURE__ */ new Date()).toISOString()
    });
    await writeSnapshot(env, snap);
    await appendEvent(env, "warn", "KeepAlive", cred.error || "\u65E0\u51ED\u8BC1");
    return { ok: false, error: cred.error };
  }
  snap.jwt_source = cred.source;
  snap.jwt_expires_at = cred.exp ? new Date(cred.exp).toISOString() : null;
  let result;
  try {
    result = await runRound(env, cred.jwt, snap);
  } catch (e) {
    Object.assign(snap, { state: "error", last_error: String(e.message).slice(0, 200), last_run_at: (/* @__PURE__ */ new Date()).toISOString() });
    await writeSnapshot(env, snap);
    await appendEvent(env, "warn", "KeepAlive", `\u672C\u8F6E\u5931\u8D25: ${e.message}`);
    return { ok: false, error: e.message };
  }
  Object.assign(snap, result.patch);
  snap.last_run_at = (/* @__PURE__ */ new Date()).toISOString();
  await writeSnapshot(env, snap);
  if (result.needRelogin) {
    if (cred.source === "kv-auto") await clearJwt(env);
    await logLine(env, "KeepAlive", "\u68C0\u6D4B\u5230\u4F1A\u8BDD\u5931\u6548\uFF0C\u5DF2\u6E05\u9664\u5F53\u524D JWT\uFF0C\u4E0B\u8F6E\u5C06\u81EA\u52A8\u91CD\u767B");
  }
  if (result.patch.state === "healing") {
    await logLine(env, "KeepAlive", result.patch.last_error || "\u5173\u673A/\u6392\u961F\uFF0C\u5DF2\u4E0B\u53D1\u5F00\u673A\u6307\u4EE4");
  } else if (result.patch.state === "online" && (snap.cycles === 1 || snap.cycles % 6 === 0)) {
    await logLine(env, "KeepAlive", `\u4FDD\u6D3B\u6B63\u5E38\uFF08\u7B2C ${snap.cycles} \u8F6E\uFF0C\u5B9E\u4F8B${STATUS_TEXT[snap.instance_status] || snap.instance_status}\uFF09`);
  }
  return { ok: result.patch.state === "online", state: result.patch.state, cycles: snap.cycles, healed: snap.healed };
}
__name(keepaliveTick, "keepaliveTick");
function clampInt(v, fallback, min, max) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}
__name(clampInt, "clampInt");
async function scheduleNext(env, snap) {
  const minSec = clampInt(env.KEEPALIVE_MIN_SEC, 60, 10, 3600);
  const maxSec = clampInt(env.KEEPALIVE_MAX_SEC, 240, minSec, 3600);
  const span = Math.max(0, maxSec - minSec);
  const sec = minSec + Math.floor(Math.random() * (span + 1));
  snap.last_interval_sec = sec;
  snap.next_due_at = Date.now() + sec * 1e3;
  await writeSnapshot(env, snap);
  return sec;
}
__name(scheduleNext, "scheduleNext");
async function scheduledTick(env) {
  const snap = await readSnapshot(env);
  let result;
  if (snap.enabled === false) {
    snap.state = "off";
    snap.last_run_at = (/* @__PURE__ */ new Date()).toISOString();
    await writeSnapshot(env, snap);
    result = { skipped: true, reason: "disabled" };
  } else if (snap.next_due_at && Date.now() < snap.next_due_at) {
    result = { skipped: true, reason: "not_due", wait_sec: Math.ceil((snap.next_due_at - Date.now()) / 1e3) };
  } else {
    result = await keepaliveTick(env);
    await scheduleNext(env, await readSnapshot(env));
  }
  let checkin;
  try {
    checkin = await checkinTick(env, { manual: false });
  } catch (e) {
    console.error("[Checkin] \u672A\u6355\u83B7\u5F02\u5E38", e);
    checkin = { ok: false, error: String(e.message).slice(0, 160) };
  }
  return { keepalive: result, checkin };
}
__name(scheduledTick, "scheduledTick");
var TZ_OFFSET_MS = 8 * 3600 * 1e3;
var MAX_CLAIM_RETRY = 5;
var pad2 = /* @__PURE__ */ __name((n) => String(n).padStart(2, "0"), "pad2");
function todayStr(ts = Date.now()) {
  const d = new Date(ts + TZ_OFFSET_MS);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}
__name(todayStr, "todayStr");
function parseWindow(str) {
  const m = String(str || "08:00-10:00").match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
  if (!m) return [480, 600];
  const start = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  const end = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return [480, 600];
  return [start, end];
}
__name(parseWindow, "parseWindow");
function computeNextClaimAt(env, now = Date.now()) {
  const [start, end] = parseWindow(env.CHECKIN_WINDOW);
  const d = new Date(now + TZ_OFFSET_MS);
  const dayStartUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - TZ_OFFSET_MS;
  const offsetMin = start + Math.floor(Math.random() * (end - start));
  let at = dayStartUtc + offsetMin * 6e4;
  if (at <= now) at += 24 * 3600 * 1e3;
  return at;
}
__name(computeNextClaimAt, "computeNextClaimAt");
async function checkinTick(env, { manual = false } = {}) {
  const enabled = env.CHECKIN_ENABLED !== "0";
  if (!enabled && !manual) return { skipped: true, reason: "disabled" };
  const snap = await readSnapshot(env);
  const now = Date.now();
  const today = todayStr(now);
  if (snap.claim_attempt_date !== today) {
    snap.claim_attempt_date = today;
    snap.claim_fail_count = 0;
  }
  if (!manual) {
    if (snap.last_claim_date === today) return { skipped: true, reason: "already_claimed_today" };
    if (snap.next_claim_at && now < snap.next_claim_at) {
      return { skipped: true, reason: "not_due", wait_sec: Math.ceil((snap.next_claim_at - now) / 1e3) };
    }
    if ((snap.claim_fail_count || 0) >= MAX_CLAIM_RETRY) {
      return { skipped: true, reason: "retry_exhausted" };
    }
  }
  const cred = await obtainJwt(env, snap, false, manual);
  if (!cred.jwt) {
    snap.last_claim_status = "failed";
    snap.last_claim_error = cred.error || "\u65E0\u51ED\u8BC1";
    snap.claim_fail_count = (snap.claim_fail_count || 0) + 1;
    snap.next_claim_at = now + (20 + Math.floor(Math.random() * 41)) * 6e4;
    await writeSnapshot(env, snap);
    if (manual) return { ok: false, error: snap.last_claim_error };
    return { ok: false, error: snap.last_claim_error, retry_in_min: Math.round((snap.next_claim_at - now) / 6e4) };
  }
  try {
    const r = await claimDaily(env, cred.jwt);
    Object.assign(snap, {
      last_claim_date: today,
      last_claim_at: new Date(now).toISOString(),
      last_claim_status: r.status,
      last_claim_error: null,
      claim_fail_count: 0,
      points_balance: r.balance ?? snap.points_balance ?? null,
      points_plan: r.plan ?? snap.points_plan ?? null,
      points_updated_at: new Date(now).toISOString(),
      next_claim_at: computeNextClaimAt(env, now)
    });
    await writeSnapshot(env, snap);
    await logLine(env, "Checkin", `${r.status === "claimed" ? "\u7B7E\u5230\u6210\u529F" : "\u4ECA\u65E5\u5DF2\u7B7E\u8FC7"}${r.balance != null ? "\uFF0C\u79EF\u5206\u4F59\u989D " + r.balance : ""}${r.plan ? "\uFF08" + r.plan + "\uFF09" : ""}`);
    return { ok: true, ...r, next_claim_at: snap.next_claim_at };
  } catch (e) {
    snap.last_claim_status = "failed";
    snap.last_claim_error = String(e.message).slice(0, 200);
    snap.claim_fail_count = (snap.claim_fail_count || 0) + 1;
    snap.next_claim_at = now + (20 + Math.floor(Math.random() * 41)) * 6e4;
    if (e.message === "AUTH_EXPIRED") {
      await clearJwt(env).catch(() => {
      });
      snap.last_claim_error = "\u4F1A\u8BDD\u5931\u6548(401)\uFF0C\u5DF2\u6E05\u9664 JWT\uFF0C\u4E0B\u8F6E\u81EA\u52A8\u91CD\u767B";
    }
    await writeSnapshot(env, snap);
    await appendEvent(env, "warn", "Checkin", `\u7B7E\u5230\u5931\u8D25\uFF08\u7B2C ${snap.claim_fail_count} \u6B21\uFF09: ${snap.last_claim_error}`);
    return { ok: false, error: snap.last_claim_error, retry_in_min: Math.round((snap.next_claim_at - now) / 6e4) };
  }
}
__name(checkinTick, "checkinTick");
async function pointsRefresh(env) {
  const snap = await readSnapshot(env);
  const cred = await obtainJwt(env, snap, false, true);
  if (!cred.jwt) throw new Error(cred.error || "\u65E0\u51ED\u8BC1");
  const p = await refreshPoints(env, cred.jwt);
  snap.points_balance = p.balance;
  snap.points_plan = p.plan;
  snap.points_updated_at = (/* @__PURE__ */ new Date()).toISOString();
  await writeSnapshot(env, snap);
  return p;
}
__name(pointsRefresh, "pointsRefresh");
var index_default = {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(
      scheduledTick(env).catch((e) => console.error("[Cron] \u672A\u6355\u83B7\u5F02\u5E38", e))
    );
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const authOk = checkPanelAuth(request, env);
    const needAuth = !!env.PANEL_PASSWORD;
    if (path === "/" || path === "/index.html") {
      if (needAuth && !authOk) return unauthorized(env);
      return htmlResponse(renderPanel(env));
    }
    if (path === "/api/status") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      const snap = await readSnapshot(env);
      const events = await readEvents(env);
      return json({
        ok: true,
        service: "teleagent-keepalive (workers)",
        time: (/* @__PURE__ */ new Date()).toISOString(),
        keepalive: {
          state: snap.state,
          enabled: snap.enabled !== false,
          cycles: snap.cycles,
          healed: snap.healed,
          heartbeats: snap.heartbeats,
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
          next_auth_retry_at: snap.next_auth_retry_at
        },
        checkin: {
          enabled: env.CHECKIN_ENABLED !== "0",
          window: env.CHECKIN_WINDOW || "08:00-10:00",
          today: todayStr(),
          points_balance: snap.points_balance ?? null,
          points_plan: snap.points_plan ?? null,
          points_updated_at: snap.points_updated_at,
          last_claim_date: snap.last_claim_date,
          last_claim_at: snap.last_claim_at,
          last_claim_status: snap.last_claim_status,
          last_claim_error: snap.last_claim_error,
          claim_fail_count: snap.claim_fail_count || 0,
          next_claim_at: snap.next_claim_at
        },
        events: events.slice(0, 40),
        events_count: events.length,
        debug: await probeStore(env)
      });
    }
    if (path === "/api/health") {
      return json({ ok: true, service: "teleagent-keepalive", ts: Date.now() });
    }
    if (path === "/api/debug") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      try {
        const probe = await probeStore(env);
        if (url.searchParams.get("write") === "1" && env.STATE) {
          const key = "debug:probe";
          const ts = (/* @__PURE__ */ new Date()).toISOString();
          await env.STATE.put(key, ts);
          const back = await env.STATE.get(key, "text");
          probe.write_test = { ok: back === ts, wrote: ts, read_back: back };
        }
        return json({ ok: true, ...probe });
      } catch (e) {
        return json({ ok: false, error: "debug_failed: " + String(e.message).slice(0, 200) }, 500);
      }
    }
    if (path === "/api/tick" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: "\u624B\u52A8\u89E6\u53D1\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      ctx.waitUntil((async () => {
        await keepaliveTick(env, true);
        await scheduleNext(env, await readSnapshot(env));
      })().catch((e) => console.error("[tick]", e)));
      return json({ ok: true, queued: true, note: "\u5DF2\u540E\u53F0\u89E6\u53D1\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B\u72B6\u6001\u4E0E\u65E5\u5FD7" });
    }
    if (path === "/api/checkin" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: "\u624B\u52A8\u7B7E\u5230\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      ctx.waitUntil(checkinTick(env, { manual: true }).catch((e) => console.error("[checkin]", e)));
      return json({ ok: true, queued: true, note: "\u5DF2\u540E\u53F0\u89E6\u53D1\u7B7E\u5230\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B\u72B6\u6001\u4E0E\u65E5\u5FD7" });
    }
    if (path === "/api/points" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: "\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      try {
        const p = await pointsRefresh(env);
        return json({ ok: true, ...p });
      } catch (e) {
        return json({ ok: false, error: String(e.message).slice(0, 200) }, 500);
      }
    }
    if (path === "/api/open" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env.ALLOW_MANUAL_TICK) return json({ error: "\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      try {
        const cred = await obtainJwt(env, await readSnapshot(env), false, true);
        if (!cred.jwt) throw new Error(cred.error || "\u65E0\u51ED\u8BC1");
        const snap = await readSnapshot(env);
        const ins = await resolveInstance(env, cred.jwt, snap.instance_id);
        const hb = await serviceStatus(env, cred.jwt).catch(() => null);
        return json({ ok: true, instance: ins, service_status: hb });
      } catch (e) {
        return json({ ok: false, error: e.message }, 500);
      }
    }
    if (path === "/api/power" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (env.ALLOW_POWER !== "1") return json({ error: "\u7535\u6E90\u64CD\u4F5C\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_POWER=1\uFF09" }, 403);
      let body = {};
      try {
        body = await request.json();
      } catch {
      }
      const action = String(body.action || "");
      if (!["restart", "cancel", "rebuild"].includes(action)) return json({ error: "action \u5FC5\u987B\u662F restart/cancel/rebuild" }, 400);
      if (action === "rebuild" && body.confirm !== "RESET") return json({ error: "\u91CD\u7F6E\u9700 confirm=RESET" }, 400);
      try {
        const cred = await obtainJwt(env, await readSnapshot(env), false, true);
        if (!cred.jwt) throw new Error(cred.error || "\u65E0\u51ED\u8BC1");
        const snap = await readSnapshot(env);
        const ins = await resolveInstance(env, cred.jwt, snap.instance_id);
        const r = await platformAction(env, cred.jwt, ins.id, action);
        await logLine(env, "Power", `\u5DF2\u4E0B\u53D1 ${action}\uFF08\u5B9E\u4F8B ${ins.id}\uFF09`);
        return json({ ok: true, via: `instance/${action}`, data: r.data || r });
      } catch (e) {
        return json({ ok: false, error: e.message }, 500);
      }
    }
    if (path === "/api/config" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      try {
        let body = {};
        try {
          body = await request.json();
        } catch {
          return json({ ok: false, error: "\u8BF7\u6C42\u4F53\u4E0D\u662F\u5408\u6CD5 JSON" }, 400);
        }
        if (typeof body.enabled !== "boolean") return json({ ok: false, error: "enabled \u5FC5\u987B\u662F true \u6216 false" }, 400);
        const snap = await readSnapshot(env);
        snap.enabled = body.enabled;
        await writeSnapshot(env, snap);
        await logLine(env, "Config", `\u4FDD\u6D3B\u5F00\u5173\u8BBE\u4E3A ${snap.enabled}`);
        return json({ ok: true, enabled: snap.enabled });
      } catch (e) {
        console.error("[config]", e);
        return json({ ok: false, error: "config_failed: " + String(e.message).slice(0, 200) }, 500);
      }
    }
    return json({ error: "not_found" }, 404);
  }
};
function checkPanelAuth(request, env) {
  if (!env.PANEL_PASSWORD) return true;
  const h = request.headers.get("authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  try {
    const decoded = atob(h.slice(6));
    const idx = decoded.indexOf(":");
    const pass = idx >= 0 ? decoded.slice(idx + 1) : "";
    return timingSafeEqualStr(pass, env.PANEL_PASSWORD);
  } catch {
    return false;
  }
}
__name(checkPanelAuth, "checkPanelAuth");
function timingSafeEqualStr(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqualStr, "timingSafeEqualStr");
function unauthorized(env) {
  return new Response("\u9700\u8981\u9762\u677F\u5BC6\u7801", {
    status: 401,
    headers: { "WWW-Authenticate": `Basic realm="teleagent-keepalive", charset="UTF-8"`, "Content-Type": "text/plain; charset=utf-8" }
  });
}
__name(unauthorized, "unauthorized");
function json(obj, code = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status: code,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
__name(json, "json");
function htmlResponse(body) {
  return new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
__name(htmlResponse, "htmlResponse");
function renderPanel(env) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TeleAgent \u4FDD\u6D3B \xB7 Workers</title>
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
<h1>TeleAgent \u4FDD\u6D3B \xB7 Cloudflare Workers</h1>
<p class="muted">Cron \u6BCF\u5206\u949F\u5DE1\u68C0\uFF0C\u6309\u968F\u673A\u95F4\u9694\uFF08\u9ED8\u8BA4 1~4 \u5206\u949F\uFF09\u53D1\u4E00\u8F6E\u4FDD\u6D3B\uFF1Ainstance/list \u2192 \u5FC3\u8DF3 \u2192 \u6362\u7968\uFF1B\u5173\u673A\u81EA\u52A8\u4E0B\u53D1\u5F00\u673A\u3002\u968F\u673A\u95F4\u9694\u53EF\u89C4\u907F\u5E73\u53F0\u56FA\u5B9A\u9891\u7387\u5BA1\u8BA1\u3002\u6BCF\u65E5\u5728\u65F6\u95F4\u7A97\u5185\u968F\u673A\u65F6\u523B\u81EA\u52A8\u7B7E\u5230\u9886\u79EF\u5206\u3002\u72B6\u6001\u6BCF 15 \u79D2\u5237\u65B0\u3002</p>
<div class="card" id="status">\u52A0\u8F7D\u4E2D\u2026</div>
<h2>\u64CD\u4F5C</h2>
<div id="actions">
<button onclick="act('/api/tick','POST')">\u7ACB\u5373\u4FDD\u6D3B\u4E00\u8F6E</button>
<button onclick="act('/api/checkin','POST')">\u7ACB\u5373\u7B7E\u5230</button>
<button onclick="act('/api/points','POST')">\u5237\u65B0\u79EF\u5206</button>
<button onclick="act('/api/power','POST',{action:'restart'})">\u91CD\u542F\u4E91\u7535\u8111</button>
<button onclick="toggle()">\u6682\u505C/\u6062\u590D\u4FDD\u6D3B</button>
<button onclick="act('/api/debug?write=1','GET')">KV\u8BCA\u65AD</button>
</div>
<p class="muted" id="actionNote"></p>
<h2>\u6700\u8FD1\u4E8B\u4EF6</h2>
<div class="card"><table id="events"><thead><tr><th>\u65F6\u95F4</th><th>\u6765\u6E90</th><th>\u5185\u5BB9</th></tr></thead><tbody></tbody></table></div>
<p class="muted" id="eventNote"></p>
<script>
const stateText=${JSON.stringify(STATUS_TEXT)};
async function jsonFetch(path,opt){const r=await fetch(path,opt);if(r.status===401){location.reload();throw new Error('\u9700\u8981\u767B\u5F55')}const txt=await r.text();let d;try{d=JSON.parse(txt)}catch(e){throw new Error('\u54CD\u5E94\u975EJSON(HTTP '+r.status+'): '+txt.slice(0,200))}if(!r.ok&&d&&!d.error)d.error='HTTP '+r.status;return d}
async function load(){try{const d=await jsonFetch('/api/status');const k=d.keepalive||{};const c=d.checkin||{};
const badge='<span class="badge '+esc(k.state||'off')+'">'+esc(k.state||'-')+'</span>';
document.getElementById('status').innerHTML='<div class="kv">'+
 row('\u8FD0\u884C\u72B6\u6001',badge)+row('\u5B9E\u4F8B ID',esc(k.instance_id))+row('\u5B9E\u4F8B\u72B6\u6001',esc(k.instance_status_text||k.instance_status||'-'))+
 row('\u4FDD\u6D3B\u8F6E\u6570',esc(k.cycles))+row('\u5FC3\u8DF3\u6B21\u6570',esc(k.heartbeats))+row('\u81EA\u6108\u6B21\u6570',esc(k.healed))+
 row('\u4E0A\u6B21\u6362\u7968',k.last_ticket_at?new Date(k.last_ticket_at).toLocaleString():'-')+
 row('\u4E0A\u6B21\u8FD0\u884C',k.last_run_at?new Date(k.last_run_at).toLocaleString():'-')+
 row('\u4E0B\u6B21\u6267\u884C',k.next_due_at?new Date(k.next_due_at).toLocaleString():'-')+
 row('\u4E0A\u6B21\u95F4\u9694',k.last_interval_sec?esc(k.last_interval_sec)+' \u79D2':'-')+
 row('\u95F4\u9694\u8303\u56F4',esc((k.interval_range||[]).join('~'))+' \u79D2')+
 row('JWT \u6765\u6E90',esc(k.jwt_source))+row('JWT \u5230\u671F',k.jwt_expires_at?new Date(k.jwt_expires_at).toLocaleString():'-')+
 (k.auth_fail_count?row('\u767B\u5F55\u9000\u907F','\u8FDE\u7EED\u5931\u8D25 '+esc(k.auth_fail_count)+' \u6B21\uFF0C\u7EA6 '+(k.next_auth_retry_at?Math.max(0,Math.ceil((k.next_auth_retry_at-Date.now())/1000)):0)+'s \u540E\u91CD\u8BD5'):'')+
 row('\u4E0A\u6B21\u9519\u8BEF',esc(k.last_error||'-'))+'</div>'+
'<div class="kv" style="margin-top:12px">'+
 row('\u7B7E\u5230',c.enabled?((c.last_claim_date===c.today)?('\u4ECA\u65E5\u5DF2\u7B7E\uFF08'+esc(c.last_claim_status||'-')+'\uFF09'):'\u4ECA\u65E5\u672A\u7B7E'):'\u5DF2\u5173\u95ED')+
 row('\u79EF\u5206\u4F59\u989D',c.points_balance!=null?esc(c.points_balance)+(c.points_plan?'\uFF08'+esc(c.points_plan)+'\uFF09':''):'-')+
 row('\u4E0A\u6B21\u7B7E\u5230',c.last_claim_at?new Date(c.last_claim_at).toLocaleString():'-')+
 row('\u4E0B\u6B21\u7B7E\u5230',c.next_claim_at?new Date(c.next_claim_at).toLocaleString():'-')+
 row('\u7B7E\u5230\u65F6\u95F4\u7A97',esc(c.window||'-')+'\uFF08\u5317\u4EAC\u65F6\u95F4\uFF09')+
 (c.last_claim_error?row('\u7B7E\u5230\u9519\u8BEF',esc(c.last_claim_error)):'')+
'</div>';
const tb=document.querySelector('#events tbody');tb.innerHTML='';
const evs=d.events||[];const dbg=d.debug||{};
evs.forEach(e=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+new Date(e.ts).toLocaleString()+'</td><td>'+esc(e.tag)+'</td><td class="lvl-'+esc(e.level)+'">'+esc(e.message)+'</td>';tb.appendChild(tr)});
document.getElementById('eventNote').textContent=evs.length?('\u5171 '+evs.length+' \u6761'):('\u4E8B\u4EF6\u65E5\u5FD7\u4E3A\u7A7A\uFF1BKV '+(dbg.bound?'\u5DF2\u7ED1\u5B9A':'\u672A\u7ED1\u5B9A')+'\uFF0C\u4E8B\u4EF6\u952E\u957F\u5EA6 '+(dbg.events_raw_len||0)+(dbg.events_error?'\uFF0C\u8BFB\u53D6\u9519\u8BEF: '+dbg.events_error:''));
}catch(e){document.getElementById('status').textContent='\u52A0\u8F7D\u5931\u8D25: '+e.message}}
function row(k,v){return '<b>'+k+'</b><div>'+v+'</div>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function act(path,method,body){try{const opt={method,headers:{'Content-Type':'application/json','Accept':'application/json'},body:body?JSON.stringify(body):undefined};const d=await jsonFetch(path,opt);document.getElementById('actionNote').textContent=JSON.stringify(d).slice(0,400);load()}catch(e){document.getElementById('actionNote').textContent='\u5931\u8D25: '+e.message;load()}}
async function toggle(){try{const d=await jsonFetch('/api/status');const current=!!(d.keepalive&&d.keepalive.enabled);await act('/api/config','POST',{enabled:!current})}catch(e){document.getElementById('actionNote').textContent='\u5207\u6362\u5931\u8D25: '+e.message}}
load();setInterval(load,15000);
<\/script></body></html>`;
}
__name(renderPanel, "renderPanel");
export {
  index_default as default
};
