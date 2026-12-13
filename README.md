# teleagent-pc-action

> Cloudflare Workers 版 TeleAgent 云电脑保活：Cron 每分钟巡检、按 1~4 分钟随机间隔发心跳/换票，关机自动拉起。原 `teleagent-dashboard` 的保活核心移植。

## ⚠️ 免责声明

**本项目仅作技术交流与学习分享之用。**

- 本仓库不提供任何官方服务，与 TeleAgent / 天翼云等平台官方无任何关联；登录与保活逻辑均为社区逆向分析实现，非官方接口。
- 仓库作者仅分享技术实现思路，**不对任何使用者部署、运行、修改本项目所产生的后果承担责任**。
- 使用本项目可能涉及：账号被风控/封禁、IP 被限制、云电脑被回收、凭证泄露、服务条款违约等风险。**是否使用、如何使用，完全由使用者自行判断，使用者需自行承担由此产生的一切后果与责任。**
- 请在使用前自行评估合规性与风险，并遵守相关平台的服务条款与当地法律法规。若不同意上述条款，请勿使用本项目。

## 原项目说明

把 `teleagent-dashboard` 的**保活 / 心跳 / 自愈**核心搬到 Cloudflare Workers。Cron 每分钟巡检一次，到随机排期点才发一轮请求，云端常驻，不依赖本地电脑是否开机。随机间隔 + 浏览器指纹头伪装用于规避平台固定频率审计。保留一个只读状态页 + 少量手动端点。

## 与本机版的区别

| 能力 | 本机 dashboard | 本 Workers 版 |
|------|----------------|---------------|
| 保活 / 官方心跳 / 换票 | ✅ | ✅ |
| 关机自动拉起 `instance/start` | ✅（阻塞等待 90s 复验） | ✅（下轮 list 复验，规避单轮时限） |
| 凭证 | 网页登录，密码 AES 加密落盘 | Secret 注入 JWT；失效时用账号密码 Secret 自动重登 |
| 运行状态 | 内存 + 本地日志 | KV 快照 + 事件日志 |
| 状态页 | 完整面板（积分/电源/配置） | 只读状态页 + 重启/暂停/立即保活/签到 |
| 每日积分 | ✅ | ✅（每日自动签到领积分 + 余额展示） |
| sysmon 本机监控 | ✅ | ❌（Workers 无本机概念） |

## 部署步骤

### 1. 创建 KV namespace（必做）

每个部署者都要建**自己的** KV namespace，不能用仓库里预填的 ID。

```bash
npx wrangler kv namespace create STATE
```

把命令输出的 `id` 填进 `wrangler.toml` 里 `[[kv_namespaces]]` 的 `id` 字段。

> ⚠️ 仓库里的 `id` 是占位符 `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`，**不替换直接部署会失败**；即使部署成功，读写也会落到错误/别人的命名空间，导致状态、JWT、日志错乱。务必替换成你自己刚创建的那个 32 位 ID。

### 2. 配置 Secrets

凭证按「两者结合」策略：平时用注入的 JWT；JWT 失效/临期时，如果配了账号密码就自动重登。

```bash
# 方案 A（最简）：直接注入现成 JWT
# 从本机 dashboard 登录后，取 data/jwt.txt 的内容
npx wrangler secret put TA_JWT

# 方案 B（推荐，可自动续期）：注入账号密码，JWT 失效时自动重登
npx wrangler secret put TA_ACCOUNT     # 手机号
npx wrangler secret put TA_PASSWORD    # 密码

# 面板保护：访问状态页需要的密码（不设则面板公开，不建议）
npx wrangler secret put PANEL_PASSWORD
```

> 建议同时配 A 和 B：JWT 平时零成本保活，到期自动重登接力。
> 所有凭证只存 Worker Secret，不进代码、不进 KV 明文配置。

### 3. 按需开启手动端点（可选）

默认只有状态页和 `/api/status`、`/api/health` 是公开的（受 PANEL_PASSWORD 保护）。手动操作默认关闭，需要就在 `wrangler.toml` 的 `[vars]` 加：

```toml
ALLOW_MANUAL_TICK = "1"   # 开放 /api/tick 立即保活、/api/checkin 立即签到、/api/points 刷新积分、/api/open 查实例
ALLOW_POWER = "1"         # 开放 /api/power 重启/取消排队/重置
```

> ⚠️ `/api/power` 的 `rebuild`（重置云电脑）需额外带 `{"action":"rebuild","confirm":"RESET"}` 二次确认。开启前务必设好 `PANEL_PASSWORD`。

### 4. 部署

```bash
npx wrangler deploy
```

部署后得到一个 `https://teleagent-keepalive.<你的账号>.workers.dev` 地址，打开即为状态页。

### 5. 立即验证（不用等下一次 Cron）

```bash
npx wrangler tail               # 一个终端看实时日志
npx wrangler trigger scheduled  # 另一个终端手动触发一轮（部分版本用下方 curl）
# 或：curl -X POST "https://<worker>/cdn-cgi/local/scheduled"（仅本地 dev）
```

平台配好凭证后，正常日志应出现「保活正常（第 1 轮…）」。

### 构建报错排查：package-lock.json 必须与 package.json 同步

Cloudflare Builds 检测到仓库里有 `package-lock.json` 时会执行 `npm ci`，而 `npm ci` 要求两者**完全同步**，否则直接失败：

```text
npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync.
npm error Invalid: lock file's esbuild@0.28.2 does not satisfy esbuild@0.25.12
```

只要改过 `package.json` 的依赖，就必须重新生成 lock 并一起提交：

```bash
npm install --package-lock-only   # 只更新 lock，不动 node_modules
npm ci --dry-run                  # 本地预检，能过再推
```

> 不想维护 lock，也可以把 `package-lock.json` 从仓库删除（并加进 `.gitignore`），Cloudflare 会改用 `npm install`。代价是依赖版本不再锁定，wrangler 升级可能引入非预期变化。

### 配置持久化（重要）

凡是走 `wrangler deploy` 或 GitHub Builds 自动部署，Worker 的绑定和 `[vars]` **以 `wrangler.toml` 为准**，在 Cloudflare 界面 Settings 里手动加的 KV 绑定、普通变量、Cron 触发器会被覆盖或删除。

- **KV 绑定**：必须把 `[[kv_namespaces]] binding = "STATE" id = "<你的 namespace ID>"` 写进 `wrangler.toml`。不要只在界面绑 `STATE`，下一次 wrangler 部署就会被清掉。
- **普通变量**：`MGR_BASE` / `SAPI_BASE` / `LOGIN_API` / `UA` / `STATUS_TEXT` / `KEEPALIVE_MIN_SEC` / `KEEPALIVE_MAX_SEC` / `CHECKIN_ENABLED` / `CHECKIN_WINDOW` 要改就改 `wrangler.toml`。
- **Secrets**：`TA_ACCOUNT` / `TA_PASSWORD` / `TA_JWT` / `PANEL_PASSWORD` 不写进 `wrangler.toml`，放界面 Secrets 或 `wrangler secret put`，不会被部署覆盖。
- **Dashboard Edit code**：只更新脚本内容，通常不会动绑定；但一旦走 GitHub/wrangler 部署，就会按 `wrangler.toml` 重置。不要混用两种配置方式。

## 本地开发

```bash
npx wrangler dev --local
# 打开 http://127.0.0.1:8787
# 触发 Cron：curl "http://127.0.0.1:8787/cdn-cgi/local/scheduled"
```

本地 dev 用独立 KV，和线上不互通；Secret 在本地通过 `.dev.vars` 提供（见下）。

`.dev.vars`（本地调试用，已 gitignore）：

```
TA_JWT=你的jwt
TA_ACCOUNT=手机号
TA_PASSWORD=密码
PANEL_PASSWORD=面板密码
```

## API 端点

| 方法 | 路径 | 说明 | 需额外开关 |
|------|------|------|-----------|
| GET | `/` | 状态页（每 15s 自动刷新） | — |
| GET | `/api/status` | JSON 状态 + 最近 40 条事件 | — |
| GET | `/api/health` | 健康检查（无鉴权） | — |
| POST | `/api/tick` | 立即跑一轮保活 | `ALLOW_MANUAL_TICK=1` |
| POST | `/api/checkin` | 立即签到（后台执行） | `ALLOW_MANUAL_TICK=1` |
| POST | `/api/points` | 只刷新积分余额 | `ALLOW_MANUAL_TICK=1` |
| POST | `/api/open` | 查实例信息与平台服务状态 | `ALLOW_MANUAL_TICK=1` |
| POST | `/api/power` | `{"action":"restart\|cancel\|rebuild"}` | `ALLOW_POWER=1` |
| POST | `/api/config` | `{"enabled":true/false}` 暂停/恢复保活 | — |

所有写操作（除 health）在设置 `PANEL_PASSWORD` 后都需 Basic Auth（用户名任意，密码填 `PANEL_PASSWORD`）。

## 机制说明

- **随机间隔调度**：`* * * * *` 每分钟巡检，但只有到 `next_due_at` 才真正发请求，间隔在 `KEEPALIVE_MIN_SEC`~`KEEPALIVE_MAX_SEC`（默认 60~240 秒）间随机。固定 60 秒的机械节奏最易被平台风控识别，随机化可显著降低特征。要 30 秒以下需 Durable Object alarm（复杂度高、成本上升），本方案不做。
- **请求头伪装**：保活请求每轮从 UA 池随机选 Chrome/Edge 指纹，补齐 `Accept`/`Accept-Language`/`Sec-Fetch-*`/`sec-ch-ua*` 等同源 fetch 头；鉴权头（`Cookie: operationToken`、`x-client-platform: web`）原样保留。
- **JWT 自动续期 + 失败退避**：`obtainJwt` 每次先看 KV 里的动态 JWT（自动重登产生），再看 Secret 注入的静态 JWT；剩余不足 6 小时且配了账号密码 → 调 `loginByPassword` 重登并写回 KV。登录用了 RSA-OAEP / AES-GCM / 滑块识别（纯 WebCrypto + 纯 JS AES-ECB，不依赖 Node 专有 API）。**连续登录失败按 1/2/4/8…30 分钟指数退避**，避免无人值守时高频打登录接口触发风控/锁号；手动点"立即保活"可跳过退避排障。
- **自愈**：`instance/list` 发现 status=3（关机）或 5（排队）→ 下发一次 `instance/start`，下一轮 list 复验。这样规避了 Workers 单轮 CPU 时限（原版的 90 秒阻塞轮询搬不过来）。
- **状态持久化**：`state:snapshot`（保活状态 + 签到状态）、`state:jwt`（动态 JWT）、`state:events`（最近 100 条事件）。KV 最终一致，状态页可能有几秒延迟，不影响保活。
- **每日签到**（福利社每日登录积分）：`src/welfare.js`，走 `SAPI_BASE`（`/superCowork/sapi`，**与保活的 `MGR_BASE` 不是同一套**）。流程幂等：`checkDayTask` 查今日任务态（`action_status=completed` 视为已签）→ 未签则 `checkTask?type=daily_login` 领取 → 再查一次复核 → `userCenter` 取余额。Cron 每分钟巡检但独立闸门：按**北京时间自然日**判断当天是否已签，且每天只在 `CHECKIN_WINDOW`（默认 `08:00-10:00`）内**随机挑一个时刻**执行，避免每天固定同一秒。失败按 20~60 分钟随机重试，每日最多 5 次；401 会清除 KV 里的 JWT 让下轮重登。签到失败不影响保活主流程。

## 文件结构

```
teleagent-worker/
├── wrangler.toml        # Worker 配置：Cron、KV binding、环境变量
├── src/
│   ├── index.js         # 入口：scheduled(Cron) + fetch(状态页/API) + 签到调度
│   ├── keepalive.js     # 保活单轮：list→心跳→换票→start 自愈
│   ├── welfare.js       # 每日签到：checkDayTask→checkTask→userCenter
│   ├── login.js         # 登录：RSA-OAEP + AES-GCM + 滑块（Web 版）
│   ├── aes-ecb.js       # 纯 JS AES-128-ECB（已对 Node 原生验证一致）
│   └── store.js         # KV 状态层
└── README.md
```

## 安全提示

- 账号密码、JWT 只放 Secret，绝不写进 `wrangler.toml` 的 `[vars]` 或提交到仓库。
- 暴露状态页前务必设 `PANEL_PASSWORD`；`/api/power` 更要谨慎开启。
- 登录模块是社区逆向实现（非官方），账号密码风险自行评估。

---

再次提醒：本项目仅供技术分享，使用即视为自行承担全部风险与后果，详见文首「免责声明」。
