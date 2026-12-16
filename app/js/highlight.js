/*
 * JS Journey — tiny syntax highlighter for JavaScript, HTML, CSS, JSON, bash.
 * Returns HTML strings with <span class="tok-…"> wrappers.
 */
(function () {
  'use strict';

  var KEYWORDS = toSet('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return super switch this throw try typeof var void while with yield async await static get set from as');
  var LITERALS = toSet('true false null undefined NaN Infinity');
  var BUILTINS = toSet('console Math JSON Object Array String Number Boolean Promise Date Map Set WeakMap WeakSet WeakRef Symbol RegExp Error TypeError RangeError SyntaxError ReferenceError EvalError URIError AggregateError window document globalThis localStorage sessionStorage fetch setTimeout setInterval clearTimeout clearInterval parseInt parseFloat isNaN isFinite structuredClone Intl BigInt Proxy Reflect navigator alert prompt confirm requestAnimationFrame queueMicrotask Response FormData URL URLSearchParams Event CustomEvent HTMLElement Node NodeList AbortController performance crypto module require process');

  function toSet(s) { var o = Object.create(null); s.split(' ').forEach(function (w) { o[w] = true; }); return o; }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function wrap(cls, text) { return '<span class="tok-' + cls + '">' + esc(text) + '</span>'; }

  var REGEX_BEFORE = '(,=:[!&|?{};+-*%<>~^';
  var REGEX_WORDS = toSet('return typeof case do else in of new delete void throw yield await');

  function js(src) {
    var out = '', i = 0, n = src.length;
    var lastSig = '', lastWord = '';
    while (i < n) {
      var c = src[i];
      // whitespace
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') {
        var w = i; while (w < n && /\s/.test(src[w])) w++;
        out += src.slice(i, w); i = w; continue;
      }
      // comments
      if (c === '/' && src[i + 1] === '/') {
        var e = src.indexOf('\n', i); if (e === -1) e = n;
        out += wrap('com', src.slice(i, e)); i = e; continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        var e2 = src.indexOf('*/', i + 2); e2 = e2 === -1 ? n : e2 + 2;
        out += wrap('com', src.slice(i, e2)); i = e2; continue;
      }
      // strings
      if (c === '"' || c === "'") {
        var j = i + 1;
        while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
        j = Math.min(j + 1, n);
        out += wrap('str', src.slice(i, j)); i = j; lastSig = c; lastWord = ''; continue;
      }
      // template literal
      if (c === '`') {
        var res = template(src, i);
        out += res.html; i = res.end; lastSig = '`'; lastWord = ''; continue;
      }
      // numbers
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        var m = /^(0[xX][0-9a-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(\d[\d_]*)?\.?\d[\d_]*(e[+-]?\d+)?n?)/.exec(src.slice(i));
        var num = m ? m[0] : c;
        out += wrap('num', num); i += num.length; lastSig = '0'; lastWord = ''; continue;
      }
      // identifiers
      if (/[A-Za-z_$À-￿]/.test(c)) {
        var k = i + 1;
        while (k < n && /[\w$À-￿]/.test(src[k])) k++;
        var word = src.slice(i, k);
        var prevDot = lastSig === '.' && !lastWord;
        var after = k; while (after < n && (src[after] === ' ' || src[after] === '\t')) after++;
        var isCall = src[after] === '(';
        var cls;
        if (prevDot) cls = isCall ? 'fn' : 'prop';
        else if (KEYWORDS[word]) cls = 'kw';
        else if (LITERALS[word]) cls = 'lit';
        else if (BUILTINS[word]) cls = 'bi';
        else if (isCall) cls = 'fn';
        else if (/^[A-Z]/.test(word) && /[a-z]/.test(word)) cls = 'cls';
        else if (src[after] === ':' && src[after + 1] !== ':' && /[{,]\s*$/.test(src.slice(Math.max(0, i - 40), i))) cls = 'prop';
        else cls = '';
        out += cls ? wrap(cls, word) : esc(word);
        i = k; lastSig = 'a'; lastWord = word; continue;
      }
      // regex literal
      if (c === '/' && (lastWord ? REGEX_WORDS[lastWord] : (lastSig === '' || REGEX_BEFORE.indexOf(lastSig) !== -1))) {
        var r = i + 1, inClass = false, ok = false;
        while (r < n && src[r] !== '\n') {
          if (src[r] === '\\') { r += 2; continue; }
          if (inClass) { if (src[r] === ']') inClass = false; }
          else if (src[r] === '[') inClass = true;
          else if (src[r] === '/') { ok = true; break; }
          r++;
        }
        if (ok) {
          r++; while (r < n && /[a-z]/i.test(src[r])) r++;
          out += wrap('re', src.slice(i, r)); i = r; lastSig = '/'; lastWord = ''; continue;
        }
      }
      // operators & punctuation
      var op = /^(=>|===|!==|\*\*=?|\?\?=?|\?\.|&&=?|\|\|=?|\.\.\.|[=!<>]=?|[-+*/%&|^~]=?|\+\+|--|\?|:)/.exec(src.slice(i, i + 4));
      if (op && op[0] !== '.') {
        out += wrap('op', op[0]); i += op[0].length; lastSig = op[0].slice(-1); lastWord = ''; continue;
      }
      out += /[{}()[\];,.]/.test(c) ? wrap('punc', c) : esc(c);
      lastSig = c; lastWord = '';
      i++;
    }
    return out;
  }

  // Template literal starting at index i (a backtick). Returns {html, end}.
  function template(src, i) {
    var n = src.length, j = i + 1, html = '', chunk = '`';
    while (j < n) {
      var c = src[j];
      if (c === '\\') { chunk += src.slice(j, j + 2); j += 2; continue; }
      if (c === '`') { chunk += '`'; j++; break; }
      if (c === '$' && src[j + 1] === '{') {
        html += wrap('str', chunk); chunk = '';
        // find matching }
        var depth = 0, k = j + 1;
        while (k < n) {
          var d = src[k];
          if (d === '{') depth++;
          else if (d === '}') { depth--; if (depth === 0) break; }
          else if (d === '`') { k = template(src, k).end; continue; }
          else if (d === '"' || d === "'") { var q = k + 1; while (q < n && src[q] !== d && src[q] !== '\n') { if (src[q] === '\\') q++; q++; } k = q + 1; continue; }
          k++;
        }
        html += wrap('tpl', '${') + js(src.slice(j + 2, k)) + (k < n ? wrap('tpl', '}') : '');
        j = Math.min(k + 1, n);
        continue;
      }
      chunk += c; j++;
    }
    if (chunk) html += wrap('str', chunk);
    return { html: html, end: j };
  }

  function css(src) {
    var out = '', i = 0, n = src.length, inBlock = 0;
    while (i < n) {
      var c = src[i];
      if (c === '/' && src[i + 1] === '*') {
        var e = src.indexOf('*/', i + 2); e = e === -1 ? n : e + 2;
        out += wrap('com', src.slice(i, e)); i = e; continue;
      }
      if (c === '"' || c === "'") {
        var j = i + 1; while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; }
        out += wrap('str', src.slice(i, j + 1)); i = j + 1; continue;
      }
      if (c === '{') { inBlock++; out += wrap('punc', c); i++; continue; }
      if (c === '}') { inBlock = Math.max(0, inBlock - 1); out += wrap('punc', c); i++; continue; }
      if (inBlock) {
        var m = /^([-\w]+)(\s*:)/.exec(src.slice(i));
        if (m && /[{;\s]/.test(src[i - 1] || ' ')) { out += wrap('cssprop', m[1]) + esc(m[2]); i += m[0].length; continue; }
        var num = /^-?\d*\.?\d+(px|em|rem|%|vh|vw|s|ms|deg|fr)?/.exec(src.slice(i));
        if (num && !/[\w-]/.test(src[i - 1] || ' ')) { out += wrap('num', num[0]); i += num[0].length; continue; }
        var hex = /^#[0-9a-fA-F]{3,8}\b/.exec(src.slice(i));
        if (hex) { out += wrap('num', hex[0]); i += hex[0].length; continue; }
        out += esc(c); i++; continue;
      }
      var sel = /^[^{/"']+/.exec(src.slice(i));
      if (sel) { out += wrap('sel', sel[0]); i += sel[0].length; continue; }
      out += esc(c); i++;
    }
    return out;
  }

  function html(src) {
    var out = '', i = 0, n = src.length;
    while (i < n) {
      if (src.startsWith('<!--', i)) {
        var e = src.indexOf('-->', i + 4); e = e === -1 ? n : e + 3;
        out += wrap('com', src.slice(i, e)); i = e; continue;
      }
      if (src[i] === '<' && /[!a-zA-Z/]/.test(src[i + 1] || '')) {
        var end = findTagEnd(src, i);
        var tagSrc = src.slice(i, end);
        out += tag(tagSrc);
        i = end;
        var nameM = /^<\s*([a-zA-Z0-9-]+)/.exec(tagSrc);
        var name = nameM ? nameM[1].toLowerCase() : '';
        if ((name === 'script' || name === 'style') && !/\/>$/.test(tagSrc)) {
          var close = src.toLowerCase().indexOf('</' + name, i);
          if (close === -1) close = n;
          var inner = src.slice(i, close);
          out += name === 'script' ? js(inner) : css(inner);
          i = close;
        }
        continue;
      }
      var next = src.indexOf('<', i + 1);
      if (next === -1) next = n;
      out += esc(src.slice(i, next));
      i = next;
    }
    return out;
  }
  function findTagEnd(src, i) {
    var q = null;
    for (var j = i + 1; j < src.length; j++) {
      var c = src[j];
      if (q) { if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '>') return j + 1;
    }
    return src.length;
  }
  function tag(t) {
    if (/^<!/.test(t)) return wrap('doctype', t);
    var m = /^(<\/?)([a-zA-Z0-9-]*)([\s\S]*?)(\/?>)?$/.exec(t);
    if (!m) return esc(t);
    var attrs = m[3].replace(/([^\s=]+)(\s*=\s*)?("[^"]*"|'[^']*'|[^\s"'>]+)?/g, function (all, name, eq, val) {
      if (!eq) return wrap('attr', name);
      return wrap('attr', name) + esc(eq) + (val ? wrap('str', val) : '');
    });
    return wrap('punc', m[1]) + wrap('tag', m[2]) + attrs + (m[4] ? wrap('punc', m[4]) : '');
  }

  function json(src) { return js(src); }

  function bash(src) {
    return src.split('\n').map(function (line) {
      if (/^\s*#/.test(line)) return wrap('com', line);
      var m = /^(\s*)(\$\s+)?(\S+)(.*)$/.exec(line);
      if (!m) return esc(line);
      var rest = m[4].replace(/("[^"]*"|'[^']*')|(\s--?[\w-]+)/g, '\u0001$&\u0002');
      rest = esc(rest).replace(/\u0001([\s\S]*?)\u0002/g, function (a, inner) {
        return /^\s*-/.test(inner) ? '<span class="tok-attr">' + inner + '</span>' : '<span class="tok-str">' + inner + '</span>';
      });
      return esc(m[1]) + (m[2] ? wrap('com', m[2]) : '') + wrap('fn', m[3]) + rest;
    }).join('\n');
  }

  function highlight(code, lang) {
    code = String(code == null ? '' : code);
    try {
      switch (lang) {
        case 'js': case 'javascript': case 'json': return js(code);
        case 'html': return html(code);
        case 'css': return css(code);
        case 'bash': case 'sh': return bash(code);
        default: return esc(code);
      }
    } catch (e) { return esc(code); }
  }

  window.Highlight = { highlight: highlight, js: js, html: html, css: css, escape: esc };
})();
