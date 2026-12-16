/*
 * JS Journey — code runner (app side)
 * ------------------------------------------------------------------
 * Runs learner code safely:
 *   - console examples run in a Web Worker, which we can terminate
 *     if it gets stuck in an infinite loop;
 *   - web-page examples run in a sandboxed <iframe> with a loop guard.
 * Results stream back as small message objects (log, error, tests…).
 */
(function () {
  'use strict';

  var SYNC_LIMIT = 4000;   // ms the synchronous part may take before we call it stuck
  var RUN_CAP = 20000;     // ms a console program may keep running (timers, fetch…)
  var STORAGE_KEY = 'jsj:sandboxStorage';

  function loadStorage() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveStorage(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data || {})); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ worker */
  var workerUrl = null;
  function workerBoot() {
    self.onmessage = function (e) {
      var d = e.data;
      if (d && d.type === 'run') {
        var rt = JSJ_RUNTIME(self, function (m) { self.postMessage(m); }, d.opts || {});
        rt.run(d.code, d.tests);
      }
    };
  }
  function getWorkerUrl() {
    if (!workerUrl) {
      var src = JSJ_RUNTIME.toString() + '\n;(' + workerBoot.toString() + ')();';
      workerUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    }
    return workerUrl;
  }

  function makeController() {
    var resolveFn;
    var finished = new Promise(function (r) { resolveFn = r; });
    return { finished: finished, resolve: resolveFn };
  }

  function runWorker(o) {
    var limits = o.limits || {};
    var syncLimit = limits.sync || SYNC_LIMIT;
    var cap = limits.cap || RUN_CAP;
    var ctl = makeController();
    var worker = null, done = false, syncTimer = null, capTimer = null;
    var emit = function (m) { try { if (o.onEvent) o.onEvent(m); } catch (e) { console.error(e); } };
    function finish(reason) {
      if (done) return;
      done = true;
      clearTimeout(syncTimer); clearTimeout(capTimer);
      try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
      if (reason === 'timeout') emit({ type: 'timeout', ms: syncLimit });
      if (reason === 'cap') emit({ type: 'cap', ms: cap });
      if (reason === 'stopped') emit({ type: 'stopped' });
      emit({ type: 'finished', reason: reason });
      ctl.resolve({ reason: reason });
    }
    try {
      worker = new Worker(getWorkerUrl());
    } catch (e) {
      emit({ type: 'error', name: 'Error', message: 'Could not start the code runner: ' + e.message });
      finish('error');
      return { stop: function () {}, finished: ctl.finished };
    }
    worker.onmessage = function (e) {
      var m = e.data;
      if (!m || done) return;
      if (m.type === 'storage') { saveStorage(m.data); return; }
      if (m.type === 'sync-done') {
        clearTimeout(syncTimer);
        capTimer = setTimeout(function () { finish('cap'); }, cap);
      }
      emit(m);
      if (m.type === 'idle') finish('done');
    };
    worker.onerror = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      emit({ type: 'error', name: 'Error', message: (e && e.message) || 'Unknown error' });
    };
    syncTimer = setTimeout(function () { finish('timeout'); }, syncLimit);
    worker.postMessage({ type: 'run', code: o.code || '', tests: o.tests || '', opts: { storage: loadStorage(), code: o.code || '' } });
    return { stop: function () { finish('stopped'); }, finished: ctl.finished };
  }

  /* ------------------------------------------------------------------ iframe */
  // Rewrites while(...) and for(;;) conditions to call __jsjLoop(), which
  // throws if a loop runs for too long. Inserts text only on the same line,
  // so error line numbers stay correct.
  function protectLoops(src) {
    var n = src.length, out = '', i = 0, lastSig = '', lastWord = '';
    var REGEX_WORDS = { 'return': 1, 'typeof': 1, 'case': 1, 'do': 1, 'else': 1, 'in': 1, 'of': 1, 'new': 1, 'delete': 1, 'void': 1, 'throw': 1, 'yield': 1, 'await': 1 };
    function isIdStart(c) { return /[A-Za-z_$]/.test(c); }
    function isId(c) { return /[\w$]/.test(c); }
    function skipString(j, q) {
      j++;
      while (j < n) {
        var c = src[j];
        if (c === '\\') { j += 2; continue; }
        if (c === q) return j + 1;
        if (c === '\n') return j + 1;
        j++;
      }
      return n;
    }
    function skipTemplate(j) {
      j++;
      while (j < n) {
        var c = src[j];
        if (c === '\\') { j += 2; continue; }
        if (c === '`') return j + 1;
        if (c === '$' && src[j + 1] === '{') { j = skipBalanced(j + 1); continue; }
        j++;
      }
      return n;
    }
    function skipBalanced(j) {
      var depth = 0;
      while (j < n) {
        var c = src[j];
        if (c === '"' || c === "'") { j = skipString(j, c); continue; }
        if (c === '`') { j = skipTemplate(j); continue; }
        if (c === '/' && src[j + 1] === '/') { var k = src.indexOf('\n', j); j = k === -1 ? n : k; continue; }
        if (c === '/' && src[j + 1] === '*') { var k2 = src.indexOf('*/', j + 2); j = k2 === -1 ? n : k2 + 2; continue; }
        if (c === '(' || c === '[' || c === '{') depth++;
        else if (c === ')' || c === ']' || c === '}') { depth--; if (depth === 0) return j + 1; }
        j++;
      }
      return n;
    }
    function skipRegex(j) {
      j++;
      var inClass = false;
      while (j < n) {
        var c = src[j];
        if (c === '\\') { j += 2; continue; }
        if (c === '\n') return j;
        if (inClass) { if (c === ']') inClass = false; }
        else if (c === '[') inClass = true;
        else if (c === '/') { j++; while (j < n && /[a-z]/i.test(src[j])) j++; return j; }
        j++;
      }
      return n;
    }
    function splitTop(s) {
      var parts = [], depth = 0, start = 0, j = 0, len = s.length;
      while (j < len) {
        var c = s[j];
        if (c === '"' || c === "'" || c === '`') {
          // reuse the scanner on the substring
          var sub = protectLoopsSkip(s, j, c);
          j = sub; continue;
        }
        if (c === '(' || c === '[' || c === '{') depth++;
        else if (c === ')' || c === ']' || c === '}') depth--;
        else if (c === ';' && depth === 0) { parts.push(s.slice(start, j)); start = j + 1; }
        j++;
      }
      parts.push(s.slice(start));
      return parts;
    }
    function protectLoopsSkip(s, j, q) {
      j++;
      while (j < s.length) {
        if (s[j] === '\\') { j += 2; continue; }
        if (s[j] === q) return j + 1;
        j++;
      }
      return s.length;
    }
    function regexAllowed() {
      if (lastWord) return !!REGEX_WORDS[lastWord];
      return lastSig === '' || '(,=:[!&|?{};+-*%<>~^'.indexOf(lastSig) !== -1;
    }
    while (i < n) {
      var c = src[i];
      if (c === '/' && src[i + 1] === '/') {
        var e1 = src.indexOf('\n', i); e1 = e1 === -1 ? n : e1;
        out += src.slice(i, e1); i = e1; continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        var e2 = src.indexOf('*/', i + 2); e2 = e2 === -1 ? n : e2 + 2;
        out += src.slice(i, e2); i = e2; continue;
      }
      if (c === '"' || c === "'") {
        var e3 = skipString(i, c); out += src.slice(i, e3); i = e3; lastSig = c; lastWord = ''; continue;
      }
      if (c === '`') {
        var e4 = skipTemplate(i); out += src.slice(i, e4); i = e4; lastSig = '`'; lastWord = ''; continue;
      }
      if (c === '/' && regexAllowed()) {
        var e5 = skipRegex(i); out += src.slice(i, e5); i = e5; lastSig = '/'; lastWord = ''; continue;
      }
      if (isIdStart(c)) {
        var j = i + 1;
        while (j < n && isId(src[j])) j++;
        var word = src.slice(i, j);
        if ((word === 'while' || word === 'for') && lastSig !== '.') {
          var k = j;
          while (k < n && /\s/.test(src[k])) k++;
          if (src[k] === '(') {
            var end = skipBalanced(k);
            var inner = src.slice(k + 1, end - 1);
            var replaced = null;
            if (word === 'while') replaced = '__jsjLoop() && (' + inner + ')';
            else {
              var parts = splitTop(inner);
              if (parts.length === 3) {
                replaced = parts[0] + ';' + (parts[1].trim() ? ' __jsjLoop() && (' + parts[1] + ')' : ' __jsjLoop()') + ';' + parts[2];
              }
            }
            if (replaced !== null) {
              out += word + src.slice(j, k) + '(' + replaced + ')';
              i = end; lastSig = ')'; lastWord = '';
              continue;
            }
          }
        }
        out += word; i = j; lastSig = word.charAt(word.length - 1); lastWord = word;
        continue;
      }
      out += c;
      if (!/\s/.test(c)) { lastSig = c; lastWord = ''; }
      i++;
    }
    return out;
  }

  function protectScripts(html) {
    return html.replace(/(<script\b([^>]*)>)([\s\S]*?)(<\/script\s*>)/gi, function (all, open, attrs, body, close) {
      if (/\bsrc\s*=/i.test(attrs)) return all;
      var type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs);
      if (type && !/^(text\/javascript|module|application\/javascript)$/i.test(type[1])) return all;
      try { return open + protectLoops(body) + close; } catch (e) { return all; }
    });
  }

  var BASE_CSS = 'html{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5;color:#1f2430;background:#fff}' +
    'body{margin:14px}button{font:inherit;padding:6px 14px;cursor:pointer;border-radius:8px;border:1px solid #c9ced8;background:#f4f5f8}' +
    'button:hover{background:#e9ecf2}input,select,textarea{font:inherit;padding:6px 9px;border-radius:8px;border:1px solid #c9ced8}' +
    'h1,h2,h3{line-height:1.2}';

  function injectEarly(doc, tag) {
    var res = [/<head\b[^>]*>/i, /<html\b[^>]*>/i, /<!doctype[^>]*>/i];
    for (var r = 0; r < res.length; r++) {
      var m = res[r].exec(doc);
      if (m) return doc.slice(0, m.index + m[0].length) + tag + doc.slice(m.index + m[0].length);
    }
    return '<!DOCTYPE html>' + tag + doc;
  }

  var frameSeq = 0;
  function runFrame(o) {
    var limits = o.limits || {};
    var ctl = makeController();
    var runId = 'r' + (++frameSeq) + '_' + Math.random().toString(36).slice(2, 8);
    var emit = function (m) { try { if (o.onEvent) o.onEvent(m); } catch (e) { console.error(e); } };
    var done = false, loadTimer = null;
    var code = o.code || '';
    var iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts allow-modals allow-forms');
    iframe.setAttribute('title', 'Result of your code');
    iframe.className = 'preview-frame';
    iframe.style.height = (limits.minHeight || 120) + 'px';

    var opts = { storage: loadStorage(), code: code, mode: 'frame' };
    var boot = JSJ_RUNTIME.toString() +
      '\n;(function(){var rt=JSJ_RUNTIME(window,function(m){m.__jsj=' + JSON.stringify(runId) +
      ';parent.postMessage(m,"*");},' + JSON.stringify(opts) + ');window.__jsjRT=rt;rt.setupFrame();})();';
    var tag = '<style>' + BASE_CSS + '</style><script src="data:text/javascript;charset=utf-8,' +
      encodeURIComponent(boot) + '"></' + 'script>';
    var doc = injectEarly(protectScripts(code), tag);
    if (o.tests && String(o.tests).trim()) {
      doc += '\n<script>' + o.tests + '\n;window.__jsjRT&&window.__jsjRT.scheduleTests();</' + 'script>';
    }

    function finish(reason) {
      if (done) return;
      done = true;
      clearTimeout(loadTimer);
      if (reason === 'stopped') {
        window.removeEventListener('message', onMsg);
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }
      emit({ type: 'finished', reason: reason });
      ctl.resolve({ reason: reason });
    }
    function onMsg(e) {
      if (e.source !== iframe.contentWindow) return;
      var m = e.data;
      if (!m || m.__jsj !== runId) return;
      if (m.type === 'storage') { saveStorage(m.data); return; }
      if (m.type === 'height') {
        var h = Math.max(limits.minHeight || 60, Math.min(m.h + 2, limits.maxHeight || 520));
        iframe.style.height = h + 'px';
        return;
      }
      if (m.type === 'sync-done') clearTimeout(loadTimer);
      emit(m);
      if (m.type === 'idle' && !done) { done = true; emit({ type: 'finished', reason: 'done' }); ctl.resolve({ reason: 'done' }); }
    }
    window.addEventListener('message', onMsg);
    if (o.preview) {
      o.preview.innerHTML = '';
      o.preview.appendChild(iframe);
    }
    iframe.srcdoc = doc;
    loadTimer = setTimeout(function () { emit({ type: 'timeout', ms: 10000 }); finish('timeout'); }, limits.load || 10000);
    return {
      stop: function () {
        window.removeEventListener('message', onMsg);
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        if (!done) finish('stopped');
      },
      finished: ctl.finished,
      iframe: iframe
    };
  }

  /* ------------------------------------------------------------------ errors */
  // Plain-English explanations for the most common error messages.
  var EXPLAIN = [
    [/^Infinite loop stopped/, function () { return 'A loop never ended, so we stopped it. Make sure the loop\'s condition eventually becomes false (for example, that your counter actually changes).'; }],
    [/^(\S+) is not defined$/, function (m) { return 'JavaScript doesn\'t know anything called `' + m[1] + '`. Check the spelling (capital letters matter!) and make sure you created it with let, const or function before using it.' + (/^(document|window|alert|prompt)$/.test(m[1]) ? ' (Page features like `document` only exist in web-page examples.)' : ''); }],
    [/Cannot access '(.+)' before initialization/, function (m) { return 'You used `' + m[1] + '` before the line that creates it. Move the let/const line above the place where you use it.'; }],
    [/Assignment to constant variable/, function () { return 'You tried to give a new value to a variable created with const. const means "this name always points to the same value". Use let if the value needs to change.'; }],
    [/Identifier '(.+)' has already been declared/, function (m) { return 'You created `' + m[1] + '` twice. Each let/const name can be declared only once in the same block. Remove the second let/const and just write ' + m[1] + ' = …'; }],
    [/Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '(.+)'\))?/, function (m) { return 'You tried to read ' + (m[2] ? '`.' + m[2] + '`' : 'a property') + ' from something that is ' + m[1] + ' — the thing before the dot has no value. console.log it to see what it really is.' + (m[1] === 'null' ? ' On web pages this usually means querySelector didn\'t find the element (check the selector).' : ''); }],
    [/Cannot set propert(?:y|ies) of (undefined|null)(?: \(setting '(.+)'\))?/, function (m) { return 'You tried to set ' + (m[2] ? '`.' + m[2] + '`' : 'a property') + ' on something that is ' + m[1] + '. The thing before the dot has no value.' + (m[1] === 'null' ? ' On web pages this usually means querySelector didn\'t find the element.' : ''); }],
    [/Class constructor (\S+) cannot be invoked without 'new'/, function (m) { return '`' + m[1] + '` is a class. Create objects from it with new ' + m[1] + '(…).'; }],
    [/(.+) is not a constructor/, function (m) { return '`' + m[1] + '` can\'t be used with new. Only classes and constructor functions can.'; }],
    [/(.+) is not a function/, function (m) { return 'You tried to call `' + m[1] + '` with ( ) as if it were a function, but it isn\'t one. Check the spelling and what kind of value it really is.'; }],
    [/(.+) is not iterable/, function (m) { return 'You tried to loop over or spread `' + m[1] + '`, but it isn\'t a list. for…of and … work with arrays, strings, Maps and Sets — not plain objects or numbers.'; }],
    [/Maximum call stack size exceeded/, function () { return 'A function kept calling itself forever (infinite recursion). Every recursive function needs a "base case" — a condition where it stops calling itself.'; }],
    [/Unexpected end of input/, function () { return 'JavaScript reached the end of your code while still waiting for something to be closed. Look for a missing } ) ] or a missing closing quote.'; }],
    [/missing \) after argument list/, function () { return 'Something is wrong inside a function call\'s ( ). Usually a missing comma between values, a missing closing ), or an unclosed quote.'; }],
    [/Unexpected token '(.+)'/, function (m) { return 'JavaScript found `' + m[1] + '` in a place it didn\'t expect. Check that line for a typo, a missing comma or operator, or an extra/missing bracket.'; }],
    [/Unexpected identifier/, function () { return 'A word appeared where JavaScript didn\'t expect one — usually there\'s a missing comma, operator, or quote just before it.'; }],
    [/Unexpected string/, function () { return 'A string appeared where JavaScript didn\'t expect it. Did you forget a + or a comma between two values?'; }],
    [/Unexpected number/, function () { return 'A number appeared where it doesn\'t belong. Names can\'t start with a digit, and you may be missing an operator or comma.'; }],
    [/Invalid or unexpected token/, function () { return 'There\'s a character JavaScript can\'t read — often a curly “smart quote” pasted from a document, or a string that was never closed.'; }],
    [/Unterminated template/, function () { return 'A template literal (a string in `backticks`) was never closed. Add the closing backtick.'; }],
    [/Unterminated string|unterminated string/, function () { return 'A string was never closed. Make sure every opening quote has a matching closing quote on the same line.'; }],
    [/Invalid left-hand side in assignment/, function () { return 'You used = (assign) on something that can\'t store a value. Did you mean === (compare)?'; }],
    [/await is only valid|Unexpected reserved word/, function () { return 'await can only be used inside an async function (or at the top level of a module). Add async before the function that uses it.'; }],
    [/Reduce of empty array with no initial value/, function () { return 'reduce() was called on an empty array with no starting value. Give it one as the second argument, e.g. arr.reduce(fn, 0).'; }],
    [/is not valid JSON|in JSON at position|Unexpected token .* JSON|Unexpected end of JSON/, function () { return 'The text given to JSON.parse isn\'t valid JSON. JSON needs "double quotes" around keys and strings, and no trailing commas.'; }],
    [/Converting circular structure to JSON/, function () { return 'This object refers to itself, so it can\'t be turned into JSON text.'; }],
    [/Must call super constructor/, function () { return 'In a class that extends another class, call super(…) at the start of the constructor, before using this.'; }],
    [/Private field '(.+)' must be declared/, function (m) { return 'Private fields like `' + m[1] + '` must be declared at the top of the class body before use.'; }],
    [/Invalid array length/, function () { return 'An array length must be a whole number from 0 upward.'; }],
    [/Failed to fetch|NetworkError|Load failed/i, function () { return 'The network request failed. Check your internet connection. (Some websites also refuse requests from other sites — that\'s called CORS.)'; }],
    [/Cannot convert undefined or null to object/, function () { return 'You passed undefined or null to something that needs an object (like Object.keys). Check the value first.'; }],
    [/Cannot mix BigInt and other types/, function () { return 'BigInt numbers (like 10n) can\'t be mixed with normal numbers in math. Convert one side first.'; }]
  ];
  function explain(name, message) {
    var msg = String(message || '');
    for (var i = 0; i < EXPLAIN.length; i++) {
      var m = EXPLAIN[i][0].exec(msg);
      if (m) return EXPLAIN[i][1](m);
    }
    if (name === 'SyntaxError') return 'JavaScript couldn\'t understand the way this code is written (a "grammar" mistake). Check brackets, quotes and commas near that line.';
    return '';
  }

  window.Runner = {
    run: function (o) { return o.mode === 'html' ? runFrame(o) : runWorker(o); },
    explain: explain,
    protectLoops: protectLoops,
    clearSandboxStorage: function () { saveStorage({}); },
    sandboxStorage: loadStorage
  };
})();
