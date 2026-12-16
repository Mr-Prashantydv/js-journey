/*
 * JS Journey — sandbox runtime
 * ------------------------------------------------------------------
 * This whole function is turned into text (JSJ_RUNTIME.toString()) and
 * injected into a Web Worker (console examples) or a sandboxed <iframe>
 * (web page examples). It must be fully self-contained: it may not use
 * anything defined outside its own body.
 *
 *   G     -> the global object of the sandbox (self / window)
 *   send  -> function(message) that delivers a message to the app
 *   opts  -> { storage, code, maxLogs, mode }
 */
function JSJ_RUNTIME(G, send, opts) {
  'use strict';
  opts = opts || {};

  var MAX_LOGS = opts.maxLogs || 500;
  var slice = Array.prototype.slice;
  var hasOwn = Object.prototype.hasOwnProperty;
  var toStr = Object.prototype.toString;
  var nativeSetTimeout = G.setTimeout.bind(G);
  var nativeClearTimeout = G.clearTimeout.bind(G);
  var nativeSetInterval = G.setInterval.bind(G);
  var nativeClearInterval = G.clearInterval.bind(G);
  var NativePromise = G.Promise;
  var nativeThen = NativePromise.prototype.then;
  var nativeEval = G.eval;
  var now = function () {
    return G.performance && G.performance.now ? G.performance.now() : Date.now();
  };

  /* ------------------------------------------------------------------
   * Ordered output. Messages are sent right away, except when a log
   * contains a Promise: we need one microtask to learn its state, so
   * later messages wait in a buffer to keep the original order.
   * ------------------------------------------------------------------ */
  var buffer = [];
  function safeSend(m) {
    try { send(m); } catch (e) {
      try { send(JSON.parse(JSON.stringify(m))); } catch (e2) { /* give up */ }
    }
  }
  function flush() {
    while (buffer.length && buffer[0].ready) {
      var entry = buffer.shift();
      if (entry.msg) safeSend(entry.msg);
    }
  }
  function out(msg) {
    if (!buffer.length) safeSend(msg);
    else buffer.push({ ready: true, msg: msg });
  }
  function outLater(promise) {
    var entry = { ready: false, msg: null };
    buffer.push(entry);
    nativeThen.call(promise, function (m) {
      entry.msg = m; entry.ready = true; flush();
    }, function () {
      entry.ready = true; flush();
    });
  }

  /* ------------------------------------------------------------------
   * inspect(): turns any value into readable text, like DevTools does.
   * ------------------------------------------------------------------ */
  function quoteStr(s) {
    var q = (s.indexOf('"') !== -1 && s.indexOf("'") === -1) ? "'" : '"';
    var body = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
    if (q === '"') body = body.replace(/"/g, '\\"');
    return q + body + q;
  }
  function isPromise(v) {
    if (!v || (typeof v !== 'object' && typeof v !== 'function')) return false;
    if (v instanceof NativePromise) return true;
    try { return toStr.call(v) === '[object Promise]'; } catch (e) { return false; }
  }
  function ctorName(o) {
    try {
      var p = Object.getPrototypeOf(o);
      if (p === null) return null;
      var c = p.constructor;
      return (typeof c === 'function' && c.name) ? c.name : '';
    } catch (e) { return ''; }
  }
  function fmtKey(k) {
    if (typeof k === 'symbol') return '[' + k.toString() + ']';
    return /^[A-Za-z_$][\w$]*$/.test(k) ? k : quoteStr(k);
  }
  function fmtFunction(f) {
    var src = '';
    try { src = Function.prototype.toString.call(f); } catch (e) { /* ignore */ }
    if (/^class[\s{]/.test(src)) {
      var ext = /^class\s*[\w$]*\s+extends\s+([\w$.]+)/.exec(src);
      return '[class ' + (f.name || '(anonymous)') + (ext ? ' extends ' + ext[1] : '') + ']';
    }
    return f.name ? '[Function: ' + f.name + ']' : '[Function (anonymous)]';
  }
  function fmtError(e) {
    var name = (e && e.name) || 'Error';
    var msg = e && e.message !== undefined ? String(e.message) : '';
    return msg ? name + ': ' + msg : name;
  }
  function shortNode(n) {
    try {
      if (n.nodeType === 1) {
        var s = n.tagName.toLowerCase();
        if (n.id) s += '#' + n.id;
        if (n.classList && n.classList.length) s += '.' + slice.call(n.classList).join('.');
        return s;
      }
      if (n.nodeType === 3) return quoteStr(n.textContent);
      if (n.nodeType === 9) return '#document';
      return n.nodeName;
    } catch (e) { return '[Node]'; }
  }
  function fmtNode(n) {
    try {
      if (n.nodeType === 1) {
        var html = n.outerHTML || '';
        if (html.length <= 90 && html.indexOf('\n') === -1) return html;
        var open = html.slice(0, html.indexOf('>') + 1);
        var tag = n.tagName.toLowerCase();
        return open + '…</' + tag + '>';
      }
      return shortNode(n);
    } catch (e) { return '[Node]'; }
  }
  function pad(depth) { return new Array(depth + 1).join('  '); }
  function wrap(open, items, close, depth, spaced) {
    if (!items.length) return open + close;
    var oneLine = items.join(', ');
    var multi = false;
    for (var i = 0; i < items.length; i++) if (items[i].indexOf('\n') !== -1) { multi = true; break; }
    if (!multi && oneLine.length + depth * 2 <= 72) {
      return spaced ? open + ' ' + oneLine + ' ' + close : open + oneLine + close;
    }
    // Many short items (like numbers): pack them into rows.
    var allShort = true;
    for (var j = 0; j < items.length; j++) if (items[j].length > 16 || items[j].indexOf('\n') !== -1) { allShort = false; break; }
    var ind = pad(depth + 1);
    if (allShort && items.length > 6) {
      var rows = [], row = '';
      for (var k = 0; k < items.length; k++) {
        var piece = items[k] + (k < items.length - 1 ? ',' : '');
        if (row && (row + ' ' + piece).length > 72) { rows.push(ind + row); row = piece; }
        else row = row ? row + ' ' + piece : piece;
      }
      if (row) rows.push(ind + row);
      return open + '\n' + rows.join('\n') + '\n' + pad(depth) + close;
    }
    return open + '\n' + items.map(function (s) { return ind + s; }).join(',\n') + '\n' + pad(depth) + close;
  }

  function inspect(v, depth, seen, ctx) {
    depth = depth || 0;
    seen = seen || [];
    ctx = ctx || {};
    var t = typeof v;
    if (v === null) return 'null';
    if (t === 'undefined') return 'undefined';
    if (t === 'string') return (depth === 0 && ctx.top) ? v : quoteStr(v);
    if (t === 'number') return (v === 0 && 1 / v < 0) ? '-0' : String(v);
    if (t === 'bigint') return String(v) + 'n';
    if (t === 'boolean') return String(v);
    if (t === 'symbol') return v.toString();
    if (t === 'function') return fmtFunction(v);

    if (seen.indexOf(v) !== -1) return '[Circular]';
    var tag;
    try { tag = toStr.call(v); } catch (e) { tag = '[object Object]'; }

    if (v === G) return (G.document ? 'Window' : 'Window (worker)') + ' {…}';
    if (tag === '[object Date]') return isNaN(v.getTime()) ? 'Invalid Date' : v.toString();
    if (tag === '[object RegExp]') return String(v);
    if (tag === '[object Error]' || (G.Error && v instanceof G.Error)) {
      return depth === 0 ? fmtError(v) : '[' + fmtError(v) + ']';
    }
    if (isPromise(v)) {
      var st = ctx.promises && ctx.promises.get(v);
      if (!st) return 'Promise {…}';
      if (st.s === 'pending') return 'Promise {<pending>}';
      return 'Promise {<' + st.s + '>: ' + inspect(st.v, depth + 1, seen.concat([v]), {}) + '}';
    }
    if (G.Node && v instanceof G.Node) return depth === 0 ? fmtNode(v) : shortNode(v);
    if ((G.NodeList && v instanceof G.NodeList) || (G.HTMLCollection && v instanceof G.HTMLCollection)) {
      var nodes = slice.call(v).map(shortNode);
      return (ctorName(v) || 'NodeList') + '(' + v.length + ') ' + wrap('[', nodes, ']', depth, false);
    }
    if (G.Event && v instanceof G.Event) {
      var desc = ['type: ' + quoteStr(v.type)];
      if (v.target) desc.push('target: ' + (v.target.nodeType ? shortNode(v.target) : String(v.target)));
      if (v.key !== undefined) desc.push('key: ' + quoteStr(String(v.key)));
      return (ctorName(v) || 'Event') + ' { ' + desc.join(', ') + ', … }';
    }
    if (depth > 5) return Array.isArray(v) ? '[Array]' : '[Object]';

    var nextSeen = seen.concat([v]);
    var items = [];

    if (Array.isArray(v)) {
      var len = v.length, max = Math.min(len, 100), holes = 0;
      for (var i = 0; i < max; i++) {
        if (!(i in v)) { holes++; continue; }
        if (holes) { items.push('<' + holes + ' empty item' + (holes > 1 ? 's' : '') + '>'); holes = 0; }
        items.push(inspect(v[i], depth + 1, nextSeen, ctx));
      }
      if (holes) items.push('<' + holes + ' empty item' + (holes > 1 ? 's' : '') + '>');
      if (len > 100) items.push('… ' + (len - 100) + ' more items');
      var an = ctorName(v);
      return (an && an !== 'Array' ? an + '(' + len + ') ' : '') + wrap('[', items, ']', depth, false);
    }
    if (tag === '[object Map]') {
      var mc = 0;
      v.forEach(function (val, key) {
        if (mc++ < 100) items.push(inspect(key, depth + 1, nextSeen, ctx) + ' => ' + inspect(val, depth + 1, nextSeen, ctx));
      });
      return 'Map(' + v.size + ') ' + wrap('{', items, '}', depth, true);
    }
    if (tag === '[object Set]') {
      var sc = 0;
      v.forEach(function (val) { if (sc++ < 100) items.push(inspect(val, depth + 1, nextSeen, ctx)); });
      return 'Set(' + v.size + ') ' + wrap('{', items, '}', depth, true);
    }
    if (tag === '[object WeakMap]') return 'WeakMap { <items unknown> }';
    if (tag === '[object WeakSet]') return 'WeakSet { <items unknown> }';
    if (tag === '[object Generator]') return 'Object [Generator] {}';
    if (G.ArrayBuffer && ArrayBuffer.isView && ArrayBuffer.isView(v) && typeof v.length === 'number') {
      var ta = slice.call(v, 0, 100).map(function (x) { return inspect(x, depth + 1, nextSeen, ctx); });
      return (ctorName(v) || 'TypedArray') + '(' + v.length + ') ' + wrap('[', ta, ']', depth, false);
    }

    var name = ctorName(v);
    var keys;
    try { keys = Object.keys(v); } catch (e) { keys = []; }
    try {
      Object.getOwnPropertySymbols(v).forEach(function (s) {
        var d = Object.getOwnPropertyDescriptor(v, s);
        if (d && d.enumerable) keys.push(s);
      });
    } catch (e) { /* ignore */ }
    var count = 0;
    for (var k = 0; k < keys.length; k++) {
      if (count++ >= 100) { items.push('…'); break; }
      var key = keys[k], d2;
      try { d2 = Object.getOwnPropertyDescriptor(v, key); } catch (e) { d2 = null; }
      var shown;
      if (d2 && (d2.get || d2.set) && !('value' in d2)) shown = d2.get && d2.set ? '[Getter/Setter]' : d2.get ? '[Getter]' : '[Setter]';
      else {
        try { shown = inspect(v[key], depth + 1, nextSeen, ctx); } catch (e) { shown = '[Error]'; }
      }
      items.push(fmtKey(key) + ': ' + shown);
    }
    var prefix = name === null ? '[Object: null prototype] ' : (name && name !== 'Object' ? name + ' ' : '');
    if (tag === '[object Arguments]') prefix = '[Arguments] ';
    if (tag === '[object Module]') prefix = '[Module] ';
    if (!items.length) return prefix + '{}';
    return prefix + wrap('{', items, '}', depth, true);
  }
  function show(v) {
    try {
      var s = inspect(v, 0, [], {});
      return s.length > 20000 ? s.slice(0, 20000) + '…' : s;
    } catch (e) { return '[value]'; }
  }
  function showTop(v, ctx) {
    try {
      var s = inspect(v, 0, [], ctx || { top: true });
      return s.length > 20000 ? s.slice(0, 20000) + '…' : s;
    } catch (e) { return '[value]'; }
  }

  /* ------------------------------------------------------------------
   * console
   * ------------------------------------------------------------------ */
  var logCount = 0, truncated = false, indent = 0;
  var plainLogs = [];
  var counters = {}, timersMap = {};

  function applyFormat(args) {
    if (typeof args[0] !== 'string' || args[0].indexOf('%') === -1 || args.length < 2) return args;
    var rest = args.slice(1);
    var str = args[0].replace(/%([sdifoOjc%])/g, function (m, k) {
      if (k === '%') return '%';
      if (!rest.length) return m;
      var v = rest.shift();
      switch (k) {
        case 's': return typeof v === 'string' ? v : show(v);
        case 'd': case 'i': return String(parseInt(v, 10));
        case 'f': return String(parseFloat(v));
        case 'c': return '';
        default: return show(v);
      }
    });
    return [str].concat(rest);
  }
  function toParts(args, promises) {
    return args.map(function (a) {
      if (typeof a === 'string') return { k: 's', v: a };
      return { k: 'v', v: showTop(a, { promises: promises }) };
    });
  }
  function canLog() {
    if (logCount >= MAX_LOGS) {
      if (!truncated) {
        truncated = true;
        out({ type: 'log', level: 'warn', indent: 0, parts: [{ k: 's', v: 'Output stopped: your code logged more than ' + MAX_LOGS + ' lines. (Is something repeating forever?)' }] });
      }
      return false;
    }
    logCount++;
    return true;
  }
  function emit(level, args) {
    if (!canLog()) return;
    args = applyFormat(args);
    plainLogs.push(args.map(function (a) { return typeof a === 'string' ? a : showTop(a); }).join(' '));
    var ind = indent;
    var proms = args.filter(isPromise);
    if (!proms.length) {
      out({ type: 'log', level: level, indent: ind, parts: toParts(args, null) });
      return;
    }
    var states = new Map();
    proms.forEach(function (p) {
      var st = { s: 'pending' };
      states.set(p, st);
      try {
        nativeThen.call(p, function (val) { st.s = 'fulfilled'; st.v = val; },
          function (err) { st.s = 'rejected'; st.v = err; });
      } catch (e) { /* ignore */ }
    });
    outLater(nativeThen.call(NativePromise.resolve(), function () {
      return { type: 'log', level: level, indent: ind, parts: toParts(args, states) };
    }));
  }
  function logger(level) { return function () { emit(level, slice.call(arguments)); }; }

  var con = {
    log: logger('log'),
    info: logger('info'),
    debug: logger('log'),
    warn: logger('warn'),
    error: logger('error'),
    trace: function () { emit('log', ['Trace:'].concat(slice.call(arguments))); },
    dir: function (v) { emit('log', [v]); },
    dirxml: function (v) { emit('log', [v]); },
    group: function () {
      if (arguments.length) emit('group', slice.call(arguments));
      indent++;
    },
    groupEnd: function () { if (indent > 0) indent--; },
    count: function (label) {
      label = label === undefined ? 'default' : String(label);
      counters[label] = (counters[label] || 0) + 1;
      emit('log', [label + ': ' + counters[label]]);
    },
    countReset: function (label) { counters[label === undefined ? 'default' : String(label)] = 0; },
    time: function (label) { timersMap[label === undefined ? 'default' : String(label)] = now(); },
    timeLog: function (label) {
      label = label === undefined ? 'default' : String(label);
      if (timersMap[label] == null) return emit('warn', ["Timer '" + label + "' does not exist"]);
      emit('log', [label + ': ' + (now() - timersMap[label]).toFixed(3) + ' ms'].concat(slice.call(arguments, 1)));
    },
    timeEnd: function (label) {
      label = label === undefined ? 'default' : String(label);
      if (timersMap[label] == null) return emit('warn', ["Timer '" + label + "' does not exist"]);
      var ms = now() - timersMap[label];
      delete timersMap[label];
      emit('log', [label + ': ' + ms.toFixed(3) + ' ms']);
    },
    assert: function (cond) {
      if (!cond) {
        var rest = slice.call(arguments, 1);
        emit('error', ['Assertion failed:'].concat(rest.length ? rest : ['console.assert']));
      }
    },
    clear: function () { out({ type: 'clear' }); },
    table: function (data, cols) {
      if (data === null || typeof data !== 'object') return emit('log', [data]);
      if (!canLog()) return;
      var columns = [], rows = [], hasValues = false;
      var src = data;
      if (toStr.call(data) === '[object Map]' || toStr.call(data) === '[object Set]') src = Array.from(data);
      Object.keys(src).forEach(function (rk) {
        var row = src[rk], cells = {};
        if (row !== null && typeof row === 'object') {
          Object.keys(row).forEach(function (c) {
            if (cols && cols.indexOf(c) === -1) return;
            if (columns.indexOf(c) === -1) columns.push(c);
            cells[c] = show(row[c]);
          });
        } else {
          hasValues = true;
          cells.__v = show(row);
        }
        rows.push({ key: rk, cells: cells });
      });
      if (hasValues) columns.push('__v');
      plainLogs.push(show(data));
      out({ type: 'table', indent: indent, columns: columns, rows: rows });
    }
  };
  con.groupCollapsed = con.group;
  try { G.console = con; } catch (e) {
    try { Object.defineProperty(G, 'console', { value: con, configurable: true, writable: true }); } catch (e2) { /* ignore */ }
  }

  /* ------------------------------------------------------------------
   * Errors
   * ------------------------------------------------------------------ */
  var lineOffset = 0;
  var lastSource = '';
  var STACK_RE = /(?:yourcode\.js|about:srcdoc):(\d+):(\d+)/;

  function findSyntaxLine(src, message) {
    if (!src || /end of input/i.test(message)) return src ? src.split('\n').length : null;
    var lines = src.split('\n');
    for (var i = 1; i <= lines.length; i++) {
      try { new Function(lines.slice(0, i).join('\n')); } catch (e) {
        if (e && e.message === message) return i;
      }
    }
    return null;
  }
  function describeError(e, fallbackLine, fallbackCol) {
    var info = { name: 'Error', message: '', line: null, col: null, inTests: false };
    if (e === null || e === undefined || (typeof e !== 'object' && typeof e !== 'function')) {
      info.name = 'Uncaught';
      info.message = show(e);
      return info;
    }
    info.name = e.name ? String(e.name) : (ctorName(e) || 'Error');
    try { info.message = e.message !== undefined ? String(e.message) : show(e); } catch (x) { info.message = '[error]'; }
    var m = STACK_RE.exec(String(e.stack || ''));
    if (m) { info.line = +m[1] - lineOffset; info.col = +m[2]; }
    else if (fallbackLine) { info.line = fallbackLine - lineOffset; info.col = fallbackCol || null; }
    else if (info.name === 'SyntaxError' && lastSource) {
      var l = findSyntaxLine(lastSource, info.message);
      if (l) info.line = l - lineOffset;
    }
    if (info.line !== null && info.line < 1) { info.line = null; info.inTests = true; }
    return info;
  }
  function report(e, where, line, col) {
    var info = describeError(e, line, col);
    plainLogs.push(info.name + ': ' + info.message);
    out({ type: 'error', name: info.name, message: info.message, line: info.line, col: info.col, where: where || (info.inTests ? 'tests' : '') });
  }

  /* ------------------------------------------------------------------
   * Timers + fetch are tracked so we know when the program is finished.
   * ------------------------------------------------------------------ */
  var pending = 0, syncDone = false, testsPending = false, idleSent = false;
  var timeoutIds = new Set(), intervalIds = new Set();
  function guarded(fn, args) {
    return function () {
      try {
        if (typeof fn === 'function') fn.apply(G, args);
        else nativeEval(String(fn));
      } catch (e) { report(e); }
    };
  }
  function checkIdle() {
    if (!syncDone || testsPending || idleSent || pending > 0) return;
    nativeSetTimeout(function () {
      nativeSetTimeout(function () {
        if (!syncDone || testsPending || idleSent || pending > 0) return;
        idleSent = true;
        out({ type: 'idle' });
      }, 15);
    }, 0);
  }
  function clearAny(id) {
    if (timeoutIds.delete(id)) { pending--; nativeClearTimeout(id); checkIdle(); return; }
    if (intervalIds.delete(id)) { pending--; nativeClearInterval(id); checkIdle(); return; }
    nativeClearTimeout(id);
  }
  G.setTimeout = function setTimeout(fn, ms) {
    var args = slice.call(arguments, 2);
    var run = guarded(fn, args);
    pending++;
    var id = nativeSetTimeout(function () {
      if (timeoutIds.delete(id)) pending--;
      run();
      checkIdle();
    }, ms);
    timeoutIds.add(id);
    return id;
  };
  G.setInterval = function setInterval(fn, ms) {
    var args = slice.call(arguments, 2);
    pending++;
    var id = nativeSetInterval(guarded(fn, args), ms);
    intervalIds.add(id);
    return id;
  };
  G.clearTimeout = function clearTimeout(id) { clearAny(id); };
  G.clearInterval = function clearInterval(id) { clearAny(id); };

  function track(p) {
    pending++;
    var done = function () { pending--; nativeSetTimeout(checkIdle, 0); };
    try { nativeThen.call(p, done, done); } catch (e) { done(); }
    return p;
  }
  if (typeof G.fetch === 'function') {
    var nativeFetch = G.fetch;
    G.fetch = function fetch() { return track(nativeFetch.apply(G, arguments)); };
  }
  if (G.Response && G.Response.prototype) {
    ['json', 'text', 'blob', 'arrayBuffer', 'formData'].forEach(function (name) {
      var orig = G.Response.prototype[name];
      if (typeof orig !== 'function') return;
      G.Response.prototype[name] = function () { return track(orig.apply(this, arguments)); };
    });
  }

  /* ------------------------------------------------------------------
   * localStorage / sessionStorage that work inside the sandbox.
   * localStorage changes are sent to the app so they survive re-runs.
   * ------------------------------------------------------------------ */
  function makeStorage(initial, persist) {
    var data = {};
    if (initial) for (var key in initial) if (hasOwn.call(initial, key)) data[key] = String(initial[key]);
    function save() { if (persist) out({ type: 'storage', data: data }); }
    var api = {
      getItem: function (k) { k = String(k); return hasOwn.call(data, k) ? data[k] : null; },
      setItem: function (k, v) { data[String(k)] = String(v); save(); },
      removeItem: function (k) { delete data[String(k)]; save(); },
      clear: function () { data = {}; save(); },
      key: function (i) { var ks = Object.keys(data); return i < ks.length ? ks[i] : null; }
    };
    if (typeof Proxy !== 'function') return api;
    return new Proxy(api, {
      get: function (t, p) {
        if (p === 'length') return Object.keys(data).length;
        if (hasOwn.call(api, p)) return api[p];
        if (typeof p === 'string' && hasOwn.call(data, p)) return data[p];
        if (p === Symbol.toStringTag) return 'Storage';
        return undefined;
      },
      set: function (t, p, v) { api.setItem(p, v); return true; },
      deleteProperty: function (t, p) { api.removeItem(p); return true; },
      has: function (t, p) { return hasOwn.call(data, p) || hasOwn.call(api, p); },
      ownKeys: function () { return Object.keys(data); },
      getOwnPropertyDescriptor: function (t, p) {
        if (hasOwn.call(data, p)) return { value: data[p], enumerable: true, configurable: true, writable: true };
        return undefined;
      }
    });
  }
  function defineGlobal(name, value) {
    try { Object.defineProperty(G, name, { value: value, configurable: true, writable: true }); }
    catch (e) { try { G[name] = value; } catch (e2) { /* ignore */ } }
  }
  defineGlobal('localStorage', makeStorage(opts.storage, true));
  defineGlobal('sessionStorage', makeStorage(null, false));

  if (!G.document) {
    // Console (worker) mode: friendly stand-ins for page-only features.
    defineGlobal('window', G);
    defineGlobal('alert', function (msg) { emit('info', ['🔔 alert: ' + (msg === undefined ? '' : String(msg))]); });
    defineGlobal('confirm', function (msg) { emit('info', ['❓ confirm: ' + String(msg) + '  → (auto-answered: true)']); return true; });
    defineGlobal('prompt', function (msg, def) {
      emit('warn', ['prompt("' + String(msg) + '") only works on a real web page. Using ' + (def === undefined ? 'null' : quoteStr(String(def))) + ' instead.']);
      return def === undefined ? null : String(def);
    });
  }

  /* ------------------------------------------------------------------
   * Mini test framework (Jest-style): test(name, fn) + expect(value)
   * ------------------------------------------------------------------ */
  var registered = [];
  function assertErr(msg) { var e = new Error(msg); e.__jsjAssert = true; return e; }
  function check(pass, negate, msg, negMsg) {
    if (negate ? pass : !pass) throw assertErr(negate ? negMsg : msg);
  }
  function deepEqual(a, b, depth) {
    depth = depth || 0;
    if (Object.is(a, b)) return true;
    if (depth > 50) return false;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    var ta = toStr.call(a), tb = toStr.call(b);
    if (ta !== tb) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i], depth + 1)) return false;
      return true;
    }
    if (ta === '[object Date]') return a.getTime() === b.getTime();
    if (ta === '[object RegExp]') return String(a) === String(b);
    if (ta === '[object Map]') {
      if (a.size !== b.size) return false;
      var okM = true;
      a.forEach(function (v, k) { if (!b.has(k) || !deepEqual(v, b.get(k), depth + 1)) okM = false; });
      return okM;
    }
    if (ta === '[object Set]') {
      if (a.size !== b.size) return false;
      var bArr = Array.from(b), okS = true;
      a.forEach(function (v) {
        if (b.has(v)) return;
        if (!bArr.some(function (x) { return deepEqual(v, x, depth + 1); })) okS = false;
      });
      return okS;
    }
    var ka = Object.keys(a).filter(function (k) { return a[k] !== undefined; });
    var kb = Object.keys(b).filter(function (k) { return b[k] !== undefined; });
    if (ka.length !== kb.length) return false;
    for (var j = 0; j < ka.length; j++) {
      if (!hasOwn.call(b, ka[j]) || !deepEqual(a[ka[j]], b[ka[j]], depth + 1)) return false;
    }
    return true;
  }
  function errMatches(err, expected) {
    if (expected === undefined) return true;
    var msg = err && err.message !== undefined ? String(err.message) : String(err);
    if (typeof expected === 'string') return msg.indexOf(expected) !== -1;
    if (expected instanceof RegExp) return expected.test(msg);
    if (typeof expected === 'function') return err instanceof expected;
    if (expected && typeof expected === 'object' && 'message' in expected) return msg === String(expected.message);
    return false;
  }
  function getPath(obj, path) {
    var parts = Array.isArray(path) ? path : String(path).split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined || !(Object(cur) && parts[i] in Object(cur))) return { found: false };
      cur = cur[parts[i]];
    }
    return { found: true, value: cur };
  }
  var MATCHER_NAMES = ['toBe', 'toEqual', 'toStrictEqual', 'toBeTruthy', 'toBeFalsy', 'toBeNull', 'toBeUndefined',
    'toBeDefined', 'toBeNaN', 'toBeGreaterThan', 'toBeGreaterThanOrEqual', 'toBeLessThan', 'toBeLessThanOrEqual',
    'toBeCloseTo', 'toContain', 'toContainEqual', 'toHaveLength', 'toMatch', 'toBeInstanceOf', 'toHaveProperty',
    'toBeTypeOf', 'toThrow'];

  function matchers(actual, negate) {
    var A = function () { return show(actual); };
    var m = {
      toBe: function (exp) {
        check(Object.is(actual, exp), negate, 'Expected: ' + show(exp) + '\nReceived: ' + A(), 'Expected the value NOT to be ' + show(exp));
      },
      toEqual: function (exp) {
        check(deepEqual(actual, exp), negate, 'Expected: ' + show(exp) + '\nReceived: ' + A(), 'Expected the value NOT to equal ' + show(exp));
      },
      toBeTruthy: function () { check(!!actual, negate, 'Expected a truthy value\nReceived: ' + A(), 'Expected a falsy value\nReceived: ' + A()); },
      toBeFalsy: function () { check(!actual, negate, 'Expected a falsy value\nReceived: ' + A(), 'Expected a truthy value\nReceived: ' + A()); },
      toBeNull: function () { check(actual === null, negate, 'Expected: null\nReceived: ' + A(), 'Expected the value NOT to be null'); },
      toBeUndefined: function () { check(actual === undefined, negate, 'Expected: undefined\nReceived: ' + A(), 'Expected the value NOT to be undefined'); },
      toBeDefined: function () { check(actual !== undefined, negate, 'Expected a defined value, but got undefined', 'Expected undefined\nReceived: ' + A()); },
      toBeNaN: function () { check(typeof actual === 'number' && isNaN(actual), negate, 'Expected: NaN\nReceived: ' + A(), 'Expected the value NOT to be NaN'); },
      toBeGreaterThan: function (n) { check(actual > n, negate, 'Expected a value greater than ' + show(n) + '\nReceived: ' + A(), 'Expected a value NOT greater than ' + show(n) + '\nReceived: ' + A()); },
      toBeGreaterThanOrEqual: function (n) { check(actual >= n, negate, 'Expected a value ≥ ' + show(n) + '\nReceived: ' + A(), 'Expected a value < ' + show(n) + '\nReceived: ' + A()); },
      toBeLessThan: function (n) { check(actual < n, negate, 'Expected a value less than ' + show(n) + '\nReceived: ' + A(), 'Expected a value NOT less than ' + show(n) + '\nReceived: ' + A()); },
      toBeLessThanOrEqual: function (n) { check(actual <= n, negate, 'Expected a value ≤ ' + show(n) + '\nReceived: ' + A(), 'Expected a value > ' + show(n) + '\nReceived: ' + A()); },
      toBeCloseTo: function (n, digits) {
        digits = digits === undefined ? 2 : digits;
        var ok = typeof actual === 'number' && Math.abs(actual - n) < Math.pow(10, -digits) / 2;
        check(ok, negate, 'Expected a number close to ' + show(n) + '\nReceived: ' + A(), 'Expected a number NOT close to ' + show(n));
      },
      toContain: function (item) {
        var ok = false;
        if (typeof actual === 'string') ok = actual.indexOf(String(item)) !== -1;
        else if (actual && typeof actual[Symbol.iterator] === 'function') ok = Array.from(actual).some(function (x) { return Object.is(x, item); });
        check(ok, negate, 'Expected ' + A() + '\nto contain ' + show(item), 'Expected ' + A() + '\nNOT to contain ' + show(item));
      },
      toContainEqual: function (item) {
        var ok = !!(actual && typeof actual[Symbol.iterator] === 'function') && Array.from(actual).some(function (x) { return deepEqual(x, item); });
        check(ok, negate, 'Expected ' + A() + '\nto contain an item equal to ' + show(item), 'Expected ' + A() + '\nNOT to contain ' + show(item));
      },
      toHaveLength: function (n) {
        var len = actual !== null && actual !== undefined ? actual.length : undefined;
        check(len === n, negate, 'Expected length: ' + n + '\nReceived length: ' + show(len) + '\nValue: ' + A(), 'Expected length NOT to be ' + n);
      },
      toMatch: function (re) {
        var ok = typeof actual === 'string' && (re instanceof RegExp ? re.test(actual) : actual.indexOf(String(re)) !== -1);
        check(ok, negate, 'Expected ' + A() + '\nto match ' + (re instanceof RegExp ? String(re) : show(re)), 'Expected ' + A() + '\nNOT to match ' + String(re));
      },
      toBeInstanceOf: function (C) {
        var ok = false;
        try { ok = actual instanceof C; } catch (e) { ok = false; }
        check(ok, negate, 'Expected an instance of ' + ((C && C.name) || 'the class') + '\nReceived: ' + A(), 'Expected NOT an instance of ' + ((C && C.name) || 'the class'));
      },
      toHaveProperty: function (path, value) {
        var r = getPath(actual, path);
        var ok = r.found && (arguments.length < 2 || deepEqual(r.value, value));
        var label = Array.isArray(path) ? path.join('.') : String(path);
        check(ok, negate,
          r.found ? 'Expected property "' + label + '" to be ' + show(value) + '\nReceived: ' + show(r.value) : 'Expected the object to have a property "' + label + '"\nReceived: ' + A(),
          'Expected the object NOT to have property "' + label + '"');
      },
      toBeTypeOf: function (type) {
        check(typeof actual === type, negate, 'Expected typeof to be "' + type + '"\nReceived: "' + (typeof actual) + '" (' + A() + ')', 'Expected typeof NOT to be "' + type + '"');
      },
      toThrow: function (expected) {
        if (typeof actual !== 'function') throw assertErr('toThrow() needs a function. Write it like: expect(() => yourCode()).toThrow()');
        var threw = false, err;
        try { actual(); } catch (e) { threw = true; err = e; }
        var ok = threw && errMatches(err, expected);
        var msg = !threw ? 'Expected the function to throw an error, but it did not.'
          : 'Expected an error matching ' + (expected instanceof RegExp ? String(expected) : typeof expected === 'function' ? expected.name : show(expected)) + '\nReceived: ' + fmtError(err);
        check(ok, negate, msg, 'Expected the function NOT to throw, but it threw: ' + (threw ? fmtError(err) : ''));
      }
    };
    m.toStrictEqual = m.toEqual;
    if (!negate) {
      m.not = matchers(actual, true);
      m.resolves = asyncMatchers(actual, 'resolves');
      m.rejects = asyncMatchers(actual, 'rejects');
    }
    return m;
  }
  function asyncMatchers(p, kind) {
    var api = {};
    MATCHER_NAMES.forEach(function (name) {
      api[name] = function () {
        var args = arguments;
        return nativeThen.call(NativePromise.resolve(p), function (v) {
          if (kind === 'rejects') throw assertErr('Expected the promise to reject, but it resolved with ' + show(v));
          return matchers(v, false)[name].apply(null, args);
        }, function (err) {
          if (kind === 'resolves') throw assertErr('Expected the promise to resolve, but it rejected with ' + fmtError(err));
          if (name === 'toThrow') {
            if (!errMatches(err, args[0])) throw assertErr('Expected a rejection matching ' + show(args[0]) + '\nReceived: ' + fmtError(err));
            return undefined;
          }
          return matchers(err, false)[name].apply(null, args);
        });
      };
    });
    return api;
  }
  function failMessage(e) {
    if (e && e.__jsjAssert) return { message: e.message, kind: 'assert' };
    var d = describeError(e);
    return { message: d.name + ': ' + d.message, kind: 'error', name: d.name, line: d.line };
  }
  function runTests() {
    testsPending = true;
    var results = [], i = 0;
    function next() {
      if (i >= registered.length) {
        testsPending = false;
        out({ type: 'tests', results: results });
        checkIdle();
        return;
      }
      var t = registered[i++], settled = false, timer = null;
      function pass() { if (settled) return; settled = true; if (timer) nativeClearTimeout(timer); results.push({ name: t.name, pass: true }); next(); }
      function fail(e) {
        if (settled) return; settled = true; if (timer) nativeClearTimeout(timer);
        var f = failMessage(e);
        results.push({ name: t.name, pass: false, message: f.message, kind: f.kind, errorName: f.name || null, line: f.line || null });
        next();
      }
      var r;
      try { r = t.fn(); } catch (e) { fail(e); return; }
      if (r && typeof r.then === 'function') {
        timer = nativeSetTimeout(function () { fail(assertErr('This test waited 5 seconds and gave up. Is a promise never finishing?')); }, 5000);
        nativeThen.call(NativePromise.resolve(r), pass, fail);
      } else pass();
    }
    next();
  }
  defineGlobal('test', function test(name, fn) { registered.push({ name: String(name), fn: fn }); });
  defineGlobal('it', G.test);
  defineGlobal('expect', function expect(actual) { return matchers(actual, false); });
  defineGlobal('$logs', plainLogs);
  defineGlobal('$code', String(opts.code || ''));
  defineGlobal('$wait', function (ms) { return new NativePromise(function (r) { nativeSetTimeout(r, ms || 0); }); });
  if (G.document) {
    var pick = function (x) { return typeof x === 'string' ? G.document.querySelector(x) : x; };
    defineGlobal('$click', function (x) {
      var el = pick(x);
      if (!el) throw assertErr('Could not find the element ' + show(x) + ' to click.');
      el.click();
      return el;
    });
    defineGlobal('$type', function (x, text) {
      var el = pick(x);
      if (!el) throw assertErr('Could not find the input ' + show(x) + '.');
      el.value = String(text);
      el.dispatchEvent(new G.Event('input', { bubbles: true }));
      el.dispatchEvent(new G.Event('change', { bubbles: true }));
      return el;
    });
    defineGlobal('$submit', function (x) {
      var el = pick(x);
      if (!el) throw assertErr('Could not find the form ' + show(x) + '.');
      if (typeof el.requestSubmit === 'function') el.requestSubmit();
      else el.dispatchEvent(new G.Event('submit', { bubbles: true, cancelable: true }));
      return el;
    });
  }

  /* ------------------------------------------------------------------
   * Loop guard used by web-page (iframe) examples: the app rewrites
   * loop conditions to call __jsjLoop(), which stops loops that run
   * longer than 3 seconds in one go.
   * ------------------------------------------------------------------ */
  var loopArmed = false, loopStart = 0;
  defineGlobal('__jsjLoop', function () {
    var t = Date.now();
    if (!loopArmed) {
      loopArmed = true; loopStart = t;
      nativeSetTimeout(function () { loopArmed = false; }, 0);
      return true;
    }
    if (t - loopStart > 3000) {
      throw new G.RangeError('Infinite loop stopped: a loop kept running for more than 3 seconds. Check that its condition eventually becomes false.');
    }
    return true;
  });

  /* ------------------------------------------------------------------
   * Public API
   * ------------------------------------------------------------------ */
  function isAwaitError(e) {
    return e && e.name === 'SyntaxError' && /await|reserved word/i.test(String(e.message));
  }
  function countNewlines(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) if (s.charCodeAt(i) === 10) n++;
    return n;
  }

  // Console mode: run user code (+ optional tests) with eval.
  function run(code, tests) {
    code = String(code || '');
    var hasTests = !!(tests && String(tests).trim());
    var prefix = hasTests ? String(tests) + '\n' : '';
    lineOffset = countNewlines(prefix);
    lastSource = prefix + code;
    var asyncResult = null, parseFailed = false;
    try {
      nativeEval(prefix + code + '\n//# sourceURL=yourcode.js');
    } catch (e) {
      if (isAwaitError(e) && /\bawait\b/.test(code)) {
        try {
          asyncResult = nativeEval('(async () => {' + prefix + code + '\n})()\n//# sourceURL=yourcode.js');
        } catch (e2) {
          parseFailed = e2 && e2.name === 'SyntaxError';
          report(e2);
        }
      } else {
        parseFailed = e && e.name === 'SyntaxError' && !STACK_RE.test(String(e.stack || ''));
        report(e);
      }
    }
    syncDone = true;
    out({ type: 'sync-done' });
    if (hasTests && parseFailed) {
      out({ type: 'tests', results: [], blocked: true });
      checkIdle();
      return;
    }
    var after = asyncResult
      ? nativeThen.call(asyncResult, null, function (err) { report(err); })
      : NativePromise.resolve();
    if (hasTests) {
      testsPending = true;
      nativeThen.call(after, function () { nativeSetTimeout(runTests, 0); });
    } else {
      nativeThen.call(after, function () { checkIdle(); });
    }
  }

  // Web-page mode: hook up the iframe page.
  function setupFrame() {
    G.addEventListener('error', function (ev) {
      if (!(ev instanceof G.ErrorEvent)) return; // ignore broken <img> etc.
      ev.preventDefault();
      if (ev.error) report(ev.error, '', ev.lineno, ev.colno);
      else {
        var msg = String(ev.message || 'Error').replace(/^Uncaught\s+/, '');
        var mm = /^(\w*Error):\s*([\s\S]*)$/.exec(msg);
        report({ name: mm ? mm[1] : 'Error', message: mm ? mm[2] : msg }, '', ev.lineno, ev.colno);
      }
    }, true);
    G.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (a && !ev.defaultPrevented) {
        var href = a.getAttribute('href') || '';
        if (href.charAt(0) !== '#' && href.indexOf('javascript:') !== 0) {
          ev.preventDefault();
          emit('info', ['🔗 Link clicked → ' + href + ' (links don\'t open inside the preview)']);
        }
      }
    });
    G.addEventListener('submit', function (ev) {
      if (!ev.defaultPrevented) {
        ev.preventDefault();
        emit('info', ['📨 The form was submitted. A real page would reload now — call event.preventDefault() to stop that.']);
      }
    });
    function sendHeight() {
      var d = G.document;
      if (!d || !d.documentElement) return;
      var h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0);
      out({ type: 'height', h: h });
    }
    G.addEventListener('load', function () {
      syncDone = true;
      out({ type: 'sync-done' });
      sendHeight();
      if (G.ResizeObserver && G.document.body) {
        try { new G.ResizeObserver(sendHeight).observe(G.document.body); } catch (e) { /* ignore */ }
      }
      checkIdle();
    });
  }
  function scheduleTests() {
    testsPending = true;
    var go = function () { nativeSetTimeout(runTests, 60); };
    if (G.document && G.document.readyState === 'complete') go();
    else G.addEventListener('load', go);
  }

  G.addEventListener && G.addEventListener('unhandledrejection', function (ev) {
    try { ev.preventDefault(); } catch (e) { /* ignore */ }
    report(ev.reason, 'promise');
  });
  if (!G.document && G.addEventListener) {
    G.addEventListener('error', function (ev) {
      try { ev.preventDefault(); } catch (e) { /* ignore */ }
      report(ev.error || { name: 'Error', message: ev.message });
    });
  }

  return {
    run: run,
    setupFrame: setupFrame,
    scheduleTests: scheduleTests,
    runTests: runTests,
    report: report,
    inspect: show
  };
}
