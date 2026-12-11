var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/unenv/dist/runtime/_internal/utils.mjs
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return new Error(`[unenv] ${name} is not implemented yet!`);
}
__name(createNotImplementedError, "createNotImplementedError");
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = /* @__PURE__ */ __name(() => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  }, "fn");
  return Object.assign(fn, { __unenv__: true });
}
__name(notImplemented, "notImplemented");
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
__name(notImplementedClass, "notImplementedClass");

// node_modules/unenv/dist/runtime/node/internal/perf_hooks/performance.mjs
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  static {
    __name(this, "PerformanceEntry");
  }
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  static {
    __name(this, "PerformanceMark");
  }
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceMeasure");
  }
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  static {
    __name(this, "PerformanceResourceTiming");
  }
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  static {
    __name(this, "PerformanceObserverEntryList");
  }
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  static {
    __name(this, "Performance");
  }
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) {
      return _performanceNow();
    }
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e) => e.name !== markName) : this._entries.filter((e) => e.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e) => e.name !== measureName) : this._entries.filter((e) => e.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e) => e.entryType !== "resource" || e.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e) => e.name === name && (!type || e.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e) => e.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  static {
    __name(this, "PerformanceObserver");
  }
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();

// node_modules/@cloudflare/unenv-preset/dist/runtime/polyfill/performance.mjs
if (!("__unenv__" in performance)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) {
    if (key !== "constructor" && !(key in performance)) {
      const desc = Object.getOwnPropertyDescriptor(proto, key);
      if (desc) {
        Object.defineProperty(performance, key, desc);
      }
    }
  }
}
globalThis.performance = performance;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;

// node_modules/unenv/dist/runtime/node/console.mjs
import { Writable } from "node:stream";

// node_modules/unenv/dist/runtime/mock/noop.mjs
var noop_default = Object.assign(() => {
}, { __unenv__: true });

// node_modules/unenv/dist/runtime/node/console.mjs
var _console = globalThis.console;
var _ignoreErrors = true;
var _stderr = new Writable();
var _stdout = new Writable();
var log = _console?.log ?? noop_default;
var info = _console?.info ?? log;
var trace = _console?.trace ?? info;
var debug = _console?.debug ?? log;
var table = _console?.table ?? log;
var error = _console?.error ?? log;
var warn = _console?.warn ?? error;
var createTask = _console?.createTask ?? /* @__PURE__ */ notImplemented("console.createTask");
var clear = _console?.clear ?? noop_default;
var count = _console?.count ?? noop_default;
var countReset = _console?.countReset ?? noop_default;
var dir = _console?.dir ?? noop_default;
var dirxml = _console?.dirxml ?? noop_default;
var group = _console?.group ?? noop_default;
var groupEnd = _console?.groupEnd ?? noop_default;
var groupCollapsed = _console?.groupCollapsed ?? noop_default;
var profile = _console?.profile ?? noop_default;
var profileEnd = _console?.profileEnd ?? noop_default;
var time = _console?.time ?? noop_default;
var timeEnd = _console?.timeEnd ?? noop_default;
var timeLog = _console?.timeLog ?? noop_default;
var timeStamp = _console?.timeStamp ?? noop_default;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/console.mjs
var workerdConsole = globalThis["console"];
var {
  assert,
  clear: clear2,
  // @ts-expect-error undocumented public API
  context,
  count: count2,
  countReset: countReset2,
  // @ts-expect-error undocumented public API
  createTask: createTask2,
  debug: debug2,
  dir: dir2,
  dirxml: dirxml2,
  error: error2,
  group: group2,
  groupCollapsed: groupCollapsed2,
  groupEnd: groupEnd2,
  info: info2,
  log: log2,
  profile: profile2,
  profileEnd: profileEnd2,
  table: table2,
  time: time2,
  timeEnd: timeEnd2,
  timeLog: timeLog2,
  timeStamp: timeStamp2,
  trace: trace2,
  warn: warn2
} = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
var console_default = workerdConsole;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-console
globalThis.console = console_default;

// node_modules/unenv/dist/runtime/node/internal/process/hrtime.mjs
var hrtime = /* @__PURE__ */ Object.assign(/* @__PURE__ */ __name(function hrtime2(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, "hrtime"), { bigint: /* @__PURE__ */ __name(function bigint() {
  return BigInt(Date.now() * 1e6);
}, "bigint") });

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
import { EventEmitter } from "node:events";

// node_modules/unenv/dist/runtime/node/internal/tty/read-stream.mjs
var ReadStream = class {
  static {
    __name(this, "ReadStream");
  }
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};

// node_modules/unenv/dist/runtime/node/internal/tty/write-stream.mjs
var WriteStream = class {
  static {
    __name(this, "WriteStream");
  }
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir3, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env2) {
    return 1;
  }
  hasColors(count3, env2) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) {
      str = new TextDecoder().decode(str);
    }
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};

// node_modules/unenv/dist/runtime/node/internal/process/node-version.mjs
var NODE_VERSION = "22.14.0";

// node_modules/unenv/dist/runtime/node/internal/process/process.mjs
var Process = class _Process extends EventEmitter {
  static {
    __name(this, "Process");
  }
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(_Process.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") {
        this[prop] = value.bind(this);
      }
    }
  }
  // --- event emitter ---
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  // --- stdio (lazy initializers) ---
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  // --- cwd ---
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  // --- dummy props and getters ---
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  // --- noop methods ---
  ref() {
  }
  unref() {
  }
  // --- unimplemented methods ---
  umask() {
    throw createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
    return void 0;
  }
  getActiveResourcesInfo() {
    throw createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw createNotImplementedError("process.kill");
  }
  abort() {
    throw createNotImplementedError("process.abort");
  }
  dlopen() {
    throw createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw createNotImplementedError("process.openStdin");
  }
  assert() {
    throw createNotImplementedError("process.assert");
  }
  binding() {
    throw createNotImplementedError("process.binding");
  }
  // --- attached interfaces ---
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: /* @__PURE__ */ __name(() => 0, "rss") });
  // --- undefined props ---
  mainModule = void 0;
  domain = void 0;
  // optional
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  // internals
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};

// node_modules/@cloudflare/unenv-preset/dist/runtime/node/process.mjs
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime,
  // `nextTick` is available from workerd process v1
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var {
  _channel,
  _debugEnd,
  _debugProcess,
  _disconnect,
  _events,
  _eventsCount,
  _exiting,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _handleQueue,
  _kill,
  _linkedBinding,
  _maxListeners,
  _pendingMessage,
  _preload_modules,
  _rawDebug,
  _send,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  arch,
  argv,
  argv0,
  assert: assert2,
  availableMemory,
  binding,
  channel,
  chdir,
  config,
  connected,
  constrainedMemory,
  cpuUsage,
  cwd,
  debugPort,
  disconnect,
  dlopen,
  domain,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exitCode,
  finalization,
  getActiveResourcesInfo,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getMaxListeners,
  getuid,
  hasUncaughtExceptionCaptureCallback,
  hrtime: hrtime3,
  initgroups,
  kill,
  listenerCount,
  listeners,
  loadEnvFile,
  mainModule,
  memoryUsage,
  moduleLoadList,
  nextTick,
  off,
  on,
  once,
  openStdin,
  permission,
  pid,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  reallyExit,
  ref,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  send,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setMaxListeners,
  setSourceMapsEnabled,
  setuid,
  setUncaughtExceptionCaptureCallback,
  sourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  throwDeprecation,
  title,
  traceDeprecation,
  umask,
  unref,
  uptime,
  version,
  versions
} = unenvProcess;
var _process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime3,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  // @ts-expect-error old API
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert2,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var process_default = _process;

// node_modules/wrangler/_virtual_unenv_global_polyfill-@cloudflare-unenv-preset-node-process
globalThis.process = process_default;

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
  const off2 = round * 16;
  for (let i = 0; i < 16; i++) s[i] ^= w[off2 + i];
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
  constructor(env2, log3 = () => {
  }) {
    this.env = env2;
    this.API = (env2.LOGIN_API || "https://www.teleai.com.cn/teleai-api").replace(/\/+$/, "");
    this.UA = env2.UA || "Mozilla/5.0";
    this.log = log3;
    this.diag = [];
  }
  diagLog(msg) {
    const line = String(msg).slice(0, 280);
    this.diag.push(line);
    if (this.diag.length > 40) this.diag.shift();
    try {
      console.log("[Login]", line);
    } catch {}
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
    let off2 = 8, width = 0, height = 0, bitDepth = 0, colorType = 0;
    const idat = [];
    while (off2 < buf.length) {
      const len = dv.getUint32(off2);
      const type = String.fromCharCode(...buf.subarray(off2 + 4, off2 + 8));
      const data = buf.subarray(off2 + 8, off2 + 8 + len);
      if (type === "IHDR") {
        width = dv.getUint32(off2 + 8);
        height = dv.getUint32(off2 + 12);
        bitDepth = buf[off2 + 16];
        colorType = buf[off2 + 17];
        if (buf[off2 + 20] !== 0) throw new Error("\u4E0D\u652F\u6301\u9694\u884C PNG");
      } else if (type === "IDAT") idat.push(data);
      else if (type === "IEND") break;
      off2 += 12 + len;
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
    } catch {}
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
      const headers = { "User-Agent": this.UA };
      if (cookieHeader) headers.Cookie = cookieHeader;
      const res = await fetch(current, {
        method: "GET",
        headers,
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
      } catch {}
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
function headers(jwt, env2) {
  return {
    "User-Agent": env2.UA || "Mozilla/5.0",
    "Content-Type": "application/json",
    Cookie: `operationToken=${jwt}`,
    "x-client-platform": "web",
    Referer: "https://agent.teleai.com.cn/teleagent"
  };
}
__name(headers, "headers");
async function api(env2, jwt, method, path, body) {
  const base = String(env2.MGR_BASE || "https://agent.teleai.com.cn/teleagent-manager/v1").replace(/\/+$/, "");
  const data = body ? JSON.stringify(body) : null;
  const res = await fetch(base + path, {
    method,
    headers: Object.assign(headers(jwt, env2), data ? { "Content-Length": String(new TextEncoder().encode(data).length) } : {}),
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
async function resolveInstance(env2, jwt, preferredId) {
  const j = await api(env2, jwt, "GET", "/instance/list");
  const list = j.data || [];
  if (!list.length) throw new Error("\u8D26\u53F7\u540D\u4E0B\u6CA1\u6709\u5B9E\u4F8B");
  let ins = preferredId ? list.find((x) => x.id === preferredId) : list[0];
  if (!ins) ins = list[0];
  return ins;
}
__name(resolveInstance, "resolveInstance");
async function startInstance(env2, jwt, id) {
  return api(env2, jwt, "POST", "/instance/start", { id });
}
__name(startInstance, "startInstance");
async function sendHeartbeat(env2, jwt, id) {
  const results = {};
  for (const ep of ["refresh", "heartbeat"]) {
    try {
      await api(env2, jwt, "POST", `/instance/${ep}`, { id });
      results[ep] = "ok";
    } catch (e) {
      results[ep] = String(e.message).slice(0, 60);
    }
  }
  return results;
}
__name(sendHeartbeat, "sendHeartbeat");
async function connectTicket(env2, jwt, id) {
  const c = await api(env2, jwt, "POST", "/instance/connect", { id });
  if (!c.data || !c.data.connectURL) throw new Error("connect \u672A\u8FD4\u56DE connectURL");
  return c.data.connectURL;
}
__name(connectTicket, "connectTicket");
async function platformAction(env2, jwt, id, action) {
  const allow = ["restart", "cancel", "rebuild"];
  if (!allow.includes(action)) throw new Error("\u4E0D\u652F\u6301\u7684\u52A8\u4F5C: " + action);
  return api(env2, jwt, "POST", `/instance/${action}`, { id });
}
__name(platformAction, "platformAction");
async function serviceStatus(env2, jwt) {
  const r = await api(env2, jwt, "GET", "/service/status");
  return r && r.data || r || null;
}
__name(serviceStatus, "serviceStatus");
async function runRound(env2, jwt, snap) {
  const patch = {};
  let ins;
  try {
    ins = await resolveInstance(env2, jwt, snap.instance_id);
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
      await startInstance(env2, jwt, ins.id);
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
    hb = await sendHeartbeat(env2, jwt, ins.id);
  } catch {
  }
  patch.heartbeats = (snap.heartbeats || 0) + Object.values(hb).filter((v) => v === "ok").length;
  let url = null;
  let lastErr = "";
  for (let i = 0; i < 2; i++) {
    try {
      url = await connectTicket(env2, jwt, ins.id);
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

// src/store.js
var KEY_SNAP = "state:snapshot";
var KEY_JWT = "state:jwt";
var KEY_EVENTS = "state:events";
var MAX_EVENTS = 100;
async function readSnapshot(env2) {
  try {
    const raw = await env2.STATE.get(KEY_SNAP, "text");
    return raw ? JSON.parse(raw) : defaultSnapshot();
  } catch {
    return defaultSnapshot();
  }
}
__name(readSnapshot, "readSnapshot");
async function writeSnapshot(env2, snap) {
  snap.updated_at = (/* @__PURE__ */ new Date()).toISOString();
  await env2.STATE.put(KEY_SNAP, JSON.stringify(snap));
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
    updated_at: null
  };
}
__name(defaultSnapshot, "defaultSnapshot");
async function readJwt(env2) {
  const dynamic = await env2.STATE.get(KEY_JWT, "text").catch(() => null);
  if (dynamic && dynamic.trim()) return { jwt: dynamic.trim(), source: "kv-auto" };
  const secret = typeof env2.TA_JWT === "string" ? env2.TA_JWT.trim() : "";
  if (secret) return { jwt: secret, source: "secret" };
  return { jwt: "", source: "none" };
}
__name(readJwt, "readJwt");
async function writeJwt(env2, jwt) {
  await env2.STATE.put(KEY_JWT, jwt.trim());
}
__name(writeJwt, "writeJwt");
async function clearJwt(env2) {
  await env2.STATE.delete(KEY_JWT);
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
async function appendEvent(env2, level, tag, message) {
  try {
    const raw = await env2.STATE.get(KEY_EVENTS, "text");
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      ts: (/* @__PURE__ */ new Date()).toISOString(),
      level,
      tag,
      message: String(message).slice(0, 300)
    });
    if (list.length > MAX_EVENTS) list.length = MAX_EVENTS;
    await env2.STATE.put(KEY_EVENTS, JSON.stringify(list));
  } catch (e) {
    console.error("[store] appendEvent failed", e);
  }
}
__name(appendEvent, "appendEvent");
async function probeStore(env2) {
  const probe = { bound: !!env2.STATE, snapshot_key: KEY_SNAP, events_key: KEY_EVENTS };
  if (!env2.STATE) return probe;
  try {
    const raw = await env2.STATE.get(KEY_EVENTS, "text");
    probe.events_raw_len = raw ? raw.length : 0;
    const arr = raw ? JSON.parse(raw) : [];
    probe.events_count = Array.isArray(arr) ? arr.length : null;
    probe.events_latest_ts = Array.isArray(arr) && arr[0] ? arr[0].ts : null;
  } catch (e) {
    probe.events_error = String(e.message);
  }
  try {
    const raw = await env2.STATE.get(KEY_SNAP, "text");
    probe.snapshot_raw_len = raw ? raw.length : 0;
  } catch (e) {
    probe.snapshot_error = String(e.message);
  }
  return probe;
}
__name(probeStore, "probeStore");
async function readEvents(env2) {
  try {
    const raw = await env2.STATE.get(KEY_EVENTS, "text");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
__name(readEvents, "readEvents");

// src/index.js
var logLine = /* @__PURE__ */ __name((env2, tag, msg) => {
  console.log(`[${tag}]`, msg);
  return appendEvent(env2, "info", tag, msg);
}, "logLine");
async function obtainJwt(env2, snap, forceRelogin = false) {
  let { jwt, source } = await readJwt(env2);
  const exp = jwt ? jwtExpiry(jwt) : null;
  const nearExpiry = exp && exp - Date.now() < 6 * 3600 * 1e3;
  if (jwt && !forceRelogin && !nearExpiry) {
    return { jwt, source, exp, needsSave: false };
  }
  const account = env2.TA_ACCOUNT || "";
  const password = env2.TA_PASSWORD || "";
  if (!account || !password) {
    return { jwt: jwt || "", source, exp, needsSave: false, error: nearExpiry ? "JWT \u4E34\u671F\u4F46\u672A\u914D\u7F6E\u8D26\u53F7\u5BC6\u7801\uFF0C\u65E0\u6CD5\u81EA\u52A8\u7EED\u671F" : "\u65E0\u6709\u6548 JWT \u4E14\u672A\u914D\u7F6E\u8D26\u53F7\u5BC6\u7801" };
  }
  const login = new login_default(env2, (m) => console.log("[Login]", m));
  try {
    const r = await login.loginByPassword(account, password);
    const newJwt = r.operationToken;
    await writeJwt(env2, newJwt);
    const newExp = jwtExpiry(newJwt);
    await logLine(env2, "Auth", `\u81EA\u52A8\u767B\u5F55\u6210\u529F\uFF0CJWT \u5DF2\u66F4\u65B0\uFF08\u6765\u6E90 ${source || "\u65E0"} \u2192 auto\uFF0C\u5230\u671F ${newExp ? new Date(newExp).toISOString() : "\u672A\u77E5"}\uFF09`);
    return { jwt: newJwt, source: "auto", exp: newExp, needsSave: true, relogined: true };
  } catch (e) {
    for (const line of (login.diag || []).slice(-20)) await appendEvent(env2, "warn", "LoginDiag", line);
    await logLine(env2, "Auth", `\u81EA\u52A8\u767B\u5F55\u5931\u8D25: ${String(e.message).slice(0, 160)}`);
    return { jwt: jwt || "", source, exp, needsSave: false, error: "\u81EA\u52A8\u767B\u5F55\u5931\u8D25: " + e.message };
  }
}
__name(obtainJwt, "obtainJwt");
async function keepaliveTick(env2) {
  const snap = await readSnapshot(env2);
  if (snap.enabled === false) {
    snap.state = "off";
    snap.last_run_at = (/* @__PURE__ */ new Date()).toISOString();
    await writeSnapshot(env2, snap);
    return { skipped: true, reason: "disabled" };
  }
  let cred = await obtainJwt(env2, snap, false);
  if (!cred.jwt) {
    Object.assign(snap, {
      state: "no_cred",
      last_error: cred.error || "\u65E0\u51ED\u8BC1",
      jwt_source: "none",
      last_run_at: (/* @__PURE__ */ new Date()).toISOString()
    });
    await writeSnapshot(env2, snap);
    await appendEvent(env2, "warn", "KeepAlive", cred.error || "\u65E0\u51ED\u8BC1");
    return { ok: false, error: cred.error };
  }
  snap.jwt_source = cred.source;
  snap.jwt_expires_at = cred.exp ? new Date(cred.exp).toISOString() : null;
  let result;
  try {
    result = await runRound(env2, cred.jwt, snap);
  } catch (e) {
    Object.assign(snap, { state: "error", last_error: String(e.message).slice(0, 200), last_run_at: (/* @__PURE__ */ new Date()).toISOString() });
    await writeSnapshot(env2, snap);
    await appendEvent(env2, "warn", "KeepAlive", `\u672C\u8F6E\u5931\u8D25: ${e.message}`);
    return { ok: false, error: e.message };
  }
  Object.assign(snap, result.patch);
  snap.last_run_at = (/* @__PURE__ */ new Date()).toISOString();
  await writeSnapshot(env2, snap);
  if (result.needRelogin) {
    if (cred.source === "kv-auto") await clearJwt(env2);
    await logLine(env2, "KeepAlive", "\u68C0\u6D4B\u5230\u4F1A\u8BDD\u5931\u6548\uFF0C\u5DF2\u6E05\u9664\u5F53\u524D JWT\uFF0C\u4E0B\u8F6E\u5C06\u81EA\u52A8\u91CD\u767B");
  }
  if (result.patch.state === "healing") {
    await logLine(env2, "KeepAlive", result.patch.last_error || "\u5173\u673A/\u6392\u961F\uFF0C\u5DF2\u4E0B\u53D1\u5F00\u673A\u6307\u4EE4");
  } else if (result.patch.state === "online" && (snap.cycles === 1 || snap.cycles % 6 === 0)) {
    await logLine(env2, "KeepAlive", `\u4FDD\u6D3B\u6B63\u5E38\uFF08\u7B2C ${snap.cycles} \u8F6E\uFF0C\u5B9E\u4F8B${STATUS_TEXT[snap.instance_status] || snap.instance_status}\uFF09`);
  }
  return { ok: result.patch.state === "online", state: result.patch.state, cycles: snap.cycles, healed: snap.healed };
}
__name(keepaliveTick, "keepaliveTick");
var index_default = {
  async scheduled(controller, env2, ctx) {
    ctx.waitUntil(
      keepaliveTick(env2).catch((e) => console.error("[Cron] \u672A\u6355\u83B7\u5F02\u5E38", e))
    );
  },
  async fetch(request, env2, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const authOk = checkPanelAuth(request, env2);
    const needAuth = !!env2.PANEL_PASSWORD;
    if (path === "/" || path === "/index.html") {
      if (needAuth && !authOk) return unauthorized(env2);
      return htmlResponse(renderPanel(env2));
    }
    if (path === "/api/status") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      const snap = await readSnapshot(env2);
      const events = await readEvents(env2);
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
          last_error: snap.last_error
        },
        events: events.slice(0, 40),
        events_count: events.length,
        debug: await probeStore(env2)
      });
    }
    if (path === "/api/health") {
      return json({ ok: true, service: "teleagent-keepalive", ts: Date.now() });
    }
    if (path === "/api/debug") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      try {
        const probe = await probeStore(env2);
        if (url.searchParams.get("write") === "1" && env2.STATE) {
          const key = "debug:probe";
          const ts = (/* @__PURE__ */ new Date()).toISOString();
          await env2.STATE.put(key, ts);
          const back = await env2.STATE.get(key, "text");
          probe.write_test = { ok: back === ts, wrote: ts, read_back: back };
        }
        return json({ ok: true, ...probe });
      } catch (e) {
        return json({ ok: false, error: "debug_failed: " + String(e.message).slice(0, 200) }, 500);
      }
    }
    if (path === "/api/tick" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env2.ALLOW_MANUAL_TICK) return json({ error: "\u624B\u52A8\u89E6\u53D1\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      ctx.waitUntil(keepaliveTick(env2).catch((e) => console.error("[tick]", e)));
      return json({ ok: true, queued: true, note: "\u5DF2\u540E\u53F0\u89E6\u53D1\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B\u72B6\u6001\u4E0E\u65E5\u5FD7" });
    }
    if (path === "/api/open" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (!env2.ALLOW_MANUAL_TICK) return json({ error: "\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_MANUAL_TICK=1\uFF09" }, 403);
      try {
        const cred = await obtainJwt(env2, await readSnapshot(env2), false);
        if (!cred.jwt) throw new Error(cred.error || "\u65E0\u51ED\u8BC1");
        const snap = await readSnapshot(env2);
        const ins = await resolveInstance(env2, cred.jwt, snap.instance_id);
        const hb = await serviceStatus(env2, cred.jwt).catch(() => null);
        return json({ ok: true, instance: ins, service_status: hb });
      } catch (e) {
        return json({ ok: false, error: e.message }, 500);
      }
    }
    if (path === "/api/power" && request.method === "POST") {
      if (needAuth && !authOk) return json({ error: "unauthorized" }, 401);
      if (env2.ALLOW_POWER !== "1") return json({ error: "\u7535\u6E90\u64CD\u4F5C\u672A\u5F00\u542F\uFF08\u8BBE ALLOW_POWER=1\uFF09" }, 403);
      let body = {};
      try {
        body = await request.json();
      } catch {
      }
      const action = String(body.action || "");
      if (!["restart", "cancel", "rebuild"].includes(action)) return json({ error: "action \u5FC5\u987B\u662F restart/cancel/rebuild" }, 400);
      if (action === "rebuild" && body.confirm !== "RESET") return json({ error: "\u91CD\u7F6E\u9700 confirm=RESET" }, 400);
      try {
        const cred = await obtainJwt(env2, await readSnapshot(env2), false);
        if (!cred.jwt) throw new Error(cred.error || "\u65E0\u51ED\u8BC1");
        const snap = await readSnapshot(env2);
        const ins = await resolveInstance(env2, cred.jwt, snap.instance_id);
        const r = await platformAction(env2, cred.jwt, ins.id, action);
        await logLine(env2, "Power", `\u5DF2\u4E0B\u53D1 ${action}\uFF08\u5B9E\u4F8B ${ins.id}\uFF09`);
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
        const snap = await readSnapshot(env2);
        snap.enabled = body.enabled;
        await writeSnapshot(env2, snap);
        await logLine(env2, "Config", `\u4FDD\u6D3B\u5F00\u5173\u8BBE\u4E3A ${snap.enabled}`);
        return json({ ok: true, enabled: snap.enabled });
      } catch (e) {
        console.error("[config]", e);
        return json({ ok: false, error: "config_failed: " + String(e.message).slice(0, 200) }, 500);
      }
    }
    return json({ error: "not_found" }, 404);
  }
};
function checkPanelAuth(request, env2) {
  if (!env2.PANEL_PASSWORD) return true;
  const h = request.headers.get("authorization") || "";
  if (!h.startsWith("Basic ")) return false;
  try {
    const decoded = atob(h.slice(6));
    const idx = decoded.indexOf(":");
    const pass = idx >= 0 ? decoded.slice(idx + 1) : "";
    return timingSafeEqualStr(pass, env2.PANEL_PASSWORD);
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
function unauthorized(env2) {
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
function renderPanel(env2) {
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
<p class="muted">Cron \u6BCF\u5206\u949F\u4E00\u8F6E\uFF1Ainstance/list \u2192 \u5FC3\u8DF3 \u2192 \u6362\u7968\uFF1B\u5173\u673A\u81EA\u52A8\u4E0B\u53D1\u5F00\u673A\u3002\u72B6\u6001\u6BCF 15 \u79D2\u5237\u65B0\u3002</p>
<div class="card" id="status">\u52A0\u8F7D\u4E2D\u2026</div>
<h2>\u64CD\u4F5C</h2>
<div id="actions">
<button onclick="act('/api/tick','POST')">\u7ACB\u5373\u4FDD\u6D3B\u4E00\u8F6E</button>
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
async function load(){try{const d=await jsonFetch('/api/status');const k=d.keepalive||{};
const badge='<span class="badge '+esc(k.state||'off')+'">'+esc(k.state||'-')+'</span>';
document.getElementById('status').innerHTML='<div class="kv">'+
 row('\u8FD0\u884C\u72B6\u6001',badge)+row('\u5B9E\u4F8B ID',esc(k.instance_id))+row('\u5B9E\u4F8B\u72B6\u6001',esc(k.instance_status_text||k.instance_status||'-'))+
 row('\u4FDD\u6D3B\u8F6E\u6570',esc(k.cycles))+row('\u5FC3\u8DF3\u6B21\u6570',esc(k.heartbeats))+row('\u81EA\u6108\u6B21\u6570',esc(k.healed))+
 row('\u4E0A\u6B21\u6362\u7968',k.last_ticket_at?new Date(k.last_ticket_at).toLocaleString():'-')+
 row('\u4E0A\u6B21\u8FD0\u884C',k.last_run_at?new Date(k.last_run_at).toLocaleString():'-')+
 row('JWT \u6765\u6E90',esc(k.jwt_source))+row('JWT \u5230\u671F',k.jwt_expires_at?new Date(k.jwt_expires_at).toLocaleString():'-')+
 row('\u4E0A\u6B21\u9519\u8BEF',esc(k.last_error||'-'))+'</div>';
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
//# sourceMappingURL=index.js.map
