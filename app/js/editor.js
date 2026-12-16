/*
 * JS Journey — lightweight code editor.
 * A transparent <textarea> on top of a syntax-highlighted <pre>.
 * Features: line numbers, auto-indent, bracket/quote pairing, Tab indent,
 * Ctrl+/ comments, Ctrl+Enter to run, undo-friendly edits, error-line marker.
 */
(function () {
  'use strict';

  var PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  var CLOSERS = { ')': 1, ']': 1, '}': 1 };
  var INDENT = '  ';

  function CodeEditor(container, options) {
    this.opts = options || {};
    this.lang = this.opts.lang || 'js';
    this.container = container;
    this.onRun = this.opts.onRun || null;
    this.onChange = this.opts.onChange || null;
    this._lineCount = 0;
    this._build();
    this.setValue(this.opts.value || '');
  }

  CodeEditor.prototype._build = function () {
    var root = document.createElement('div');
    root.className = 'editor';
    root.setAttribute('data-lang', this.lang);
    root.innerHTML =
      '<div class="ed-scroll">' +
        '<div class="ed-gutter" aria-hidden="true"></div>' +
        '<div class="ed-area">' +
          '<pre class="ed-hl" aria-hidden="true"><code></code></pre>' +
          '<textarea class="ed-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>' +
        '</div>' +
      '</div>';
    if (this.opts.maxHeight) root.style.setProperty('--ed-max', this.opts.maxHeight);
    this.root = root;
    this.scroller = root.querySelector('.ed-scroll');
    this.gutter = root.querySelector('.ed-gutter');
    this.area = root.querySelector('.ed-area');
    this.code = root.querySelector('code');
    this.ta = root.querySelector('textarea');
    this.ta.setAttribute('aria-label', this.opts.label || 'Code editor — press Ctrl+Enter to run, Escape then Tab to leave');
    if (this.opts.readOnly) this.ta.readOnly = true;
    this.container.appendChild(root);

    var self = this;
    this.ta.addEventListener('input', function () { self._refresh(); self._clearError(); if (self.onChange) self.onChange(self.getValue()); });
    this.ta.addEventListener('keydown', function (e) { self._onKey(e); });
    this.ta.addEventListener('keyup', function () { self._ensureCaretVisible(); });
    this.ta.addEventListener('click', function () { self._escaped = false; });
    this.ta.addEventListener('focus', function () { self._escaped = false; });
  };

  CodeEditor.prototype.getValue = function () { return this.ta.value; };
  CodeEditor.prototype.setValue = function (v) {
    this.ta.value = String(v == null ? '' : v);
    this._refresh();
    this._clearError();
  };
  CodeEditor.prototype.focus = function () { this.ta.focus(); };

  CodeEditor.prototype._refresh = function () {
    var v = this.ta.value;
    this.code.innerHTML = window.Highlight.highlight(v, this.lang) + '\n';
    var lines = v.split('\n').length;
    var min = this.opts.minLines || 1;
    if (lines !== this._lineCount) {
      this._lineCount = lines;
      var nums = [];
      for (var i = 1; i <= Math.max(lines, min); i++) nums.push(i <= lines ? String(i) : ' ');
      this.gutter.textContent = nums.join('\n');
      this._errLine = null;
    }
    if (min > 1) {
      this.code.parentNode.style.minHeight = 'calc(' + min + ' * var(--code-lh) * 1em + 28px)';
    }
  };

  CodeEditor.prototype._lineHeight = function () {
    var cs = getComputedStyle(this.ta);
    var lh = parseFloat(cs.lineHeight);
    if (isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.6;
    return lh;
  };

  CodeEditor.prototype._clearError = function () {
    if (this._errEl) { this._errEl.remove(); this._errEl = null; }
    var g = this.gutter.querySelector('.err');
    if (g) this.gutter.textContent = this.gutter.textContent; // reset markup
  };

  // Highlight a line (1-based) as the source of an error.
  CodeEditor.prototype.markError = function (line) {
    this._clearError();
    if (!line || line < 1 || line > this._lineCount) return;
    var lh = this._lineHeight();
    var el = document.createElement('div');
    el.className = 'ed-errline';
    el.style.top = (14 + (line - 1) * lh) + 'px';
    el.style.height = lh + 'px';
    this.area.appendChild(el);
    this._errEl = el;
    var parts = this.gutter.textContent.split('\n');
    this.gutter.innerHTML = parts.map(function (p, i) {
      return i === line - 1 ? '<span class="err">' + p + '</span>' : p;
    }).join('\n');
  };

  CodeEditor.prototype.flashLine = function (line) {
    if (!line) return;
    var lh = this._lineHeight();
    var el = document.createElement('div');
    el.className = 'ed-flash';
    el.style.top = (14 + (line - 1) * lh) + 'px';
    el.style.height = lh + 'px';
    this.area.appendChild(el);
    setTimeout(function () { el.remove(); }, 1500);
    // move caret to that line
    var v = this.ta.value, pos = 0;
    for (var i = 1; i < line; i++) { var nl = v.indexOf('\n', pos); if (nl === -1) break; pos = nl + 1; }
    this.ta.focus();
    this.ta.setSelectionRange(pos, pos);
    this.root.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  // ------------------------------------------------------------ editing helpers
  function insertText(ta, text) {
    var ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
    if (!ok) {
      var s = ta.selectionStart, e2 = ta.selectionEnd;
      ta.setRangeText(text, s, e2, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  function replaceRange(ta, start, end, text, selStart, selEnd) {
    ta.setSelectionRange(start, end);
    insertText(ta, text);
    if (selStart != null) ta.setSelectionRange(selStart, selEnd == null ? selStart : selEnd);
  }
  function lineStart(v, pos) { return v.lastIndexOf('\n', pos - 1) + 1; }
  function lineEnd(v, pos) { var i = v.indexOf('\n', pos); return i === -1 ? v.length : i; }

  CodeEditor.prototype._onKey = function (e) {
    var ta = this.ta;
    if (ta.readOnly) return;
    var v = ta.value, s = ta.selectionStart, end = ta.selectionEnd;
    var mod = e.ctrlKey || e.metaKey;

    if (mod && (e.key === 'Enter' || e.key === 's')) {
      e.preventDefault();
      if (this.onRun) this.onRun();
      return;
    }
    if (e.key === 'Escape') { this._escaped = true; return; }
    if (mod && (e.key === '/' || e.code === 'Slash')) {
      e.preventDefault();
      this._toggleComment();
      return;
    }
    if (e.key === 'Tab' && !mod && !e.altKey) {
      if (this._escaped) return; // let focus move on
      e.preventDefault();
      if (s !== end && v.slice(s, end).indexOf('\n') !== -1 || e.shiftKey) this._indentLines(e.shiftKey);
      else insertText(ta, INDENT);
      return;
    }
    if (e.key === 'Enter' && !mod && !e.shiftKey && !e.altKey && !e.isComposing) {
      e.preventDefault();
      var ls = lineStart(v, s);
      var indent = /^[ \t]*/.exec(v.slice(ls, s))[0];
      var before = v.slice(ls, s).replace(/\s+$/, '');
      var prev = before.slice(-1);
      var next = v.charAt(end);
      var opensBlock = prev === '{' || prev === '[' || prev === '(' || /<([a-zA-Z][\w-]*)(\s[^>]*)?>$/.test(before) && this.lang === 'html' && !/<(br|hr|img|input|meta|link)\b/i.test(before.slice(before.lastIndexOf('<')));
      if (opensBlock && (next === PAIRS[prev] || (this.lang === 'html' && v.slice(end, end + 2) === '</'))) {
        var inner = '\n' + indent + INDENT, outer = '\n' + indent;
        insertText(ta, inner + outer);
        var pos = s + inner.length;
        ta.setSelectionRange(pos, pos);
      } else if (opensBlock) {
        insertText(ta, '\n' + indent + INDENT);
      } else {
        insertText(ta, '\n' + indent);
      }
      this._ensureCaretVisible();
      return;
    }
    if (e.key === 'Backspace' && s === end && s > 0 && !mod) {
      var a = v.charAt(s - 1), b = v.charAt(s);
      if (PAIRS[a] && PAIRS[a] === b && (a !== b || true)) {
        e.preventDefault();
        replaceRange(ta, s - 1, s + 1, '', s - 1);
        return;
      }
      // delete a full indent unit when in leading whitespace
      var lsb = lineStart(v, s);
      var lead = v.slice(lsb, s);
      if (lead.length >= 2 && /^ +$/.test(lead) && lead.length % 2 === 0) {
        e.preventDefault();
        replaceRange(ta, s - 2, s, '', s - 2);
        return;
      }
      return;
    }
    if (e.key.length === 1 && !mod && !e.altKey) {
      var ch = e.key;
      var nextCh = v.charAt(end);
      // skip over an existing closer
      if ((CLOSERS[ch] || ch === '"' || ch === "'" || ch === '`') && s === end && nextCh === ch) {
        var isQuote = ch === '"' || ch === "'" || ch === '`';
        if (!isQuote || this._quoteBalancedBefore(v, s, ch)) {
          e.preventDefault();
          ta.setSelectionRange(s + 1, s + 1);
          return;
        }
      }
      if (PAIRS[ch]) {
        var isQ = ch === '"' || ch === "'" || ch === '`';
        if (s !== end) { // wrap the selection
          e.preventDefault();
          var sel = v.slice(s, end);
          replaceRange(ta, s, end, ch + sel + PAIRS[ch], s + 1, end + 1);
          return;
        }
        var prevCh = v.charAt(s - 1);
        if (isQ && /[\w$]/.test(prevCh)) return; // don't, it's
        if (this.lang === 'html' && isQ && !this._inScript(v, s)) {
          if (!/=$/.test(v.slice(0, s))) return;
        }
        if (nextCh === '' || /[\s)\]};,:]/.test(nextCh)) {
          e.preventDefault();
          insertText(ta, ch + PAIRS[ch]);
          ta.setSelectionRange(s + 1, s + 1);
          return;
        }
      }
      if (ch === '}' && s === end) {
        // auto-outdent a closing brace typed on an empty line
        var lsc = lineStart(v, s);
        var leadc = v.slice(lsc, s);
        if (/^ +$/.test(leadc) && leadc.length >= 2) {
          e.preventDefault();
          replaceRange(ta, s - 2, s, '}', s - 1);
          return;
        }
      }
    }
  };

  CodeEditor.prototype._quoteBalancedBefore = function (v, pos, q) {
    var ls = lineStart(v, pos);
    var count = 0;
    for (var i = ls; i < pos; i++) { if (v[i] === '\\') { i++; continue; } if (v[i] === q) count++; }
    return count % 2 === 1;
  };
  CodeEditor.prototype._inScript = function (v, pos) {
    var before = v.slice(0, pos).toLowerCase();
    return before.lastIndexOf('<script') > before.lastIndexOf('</script');
  };

  CodeEditor.prototype._indentLines = function (outdent) {
    var ta = this.ta, v = ta.value;
    var s = ta.selectionStart, e = ta.selectionEnd;
    var ls = lineStart(v, s);
    var le = lineEnd(v, e > s && v.charAt(e - 1) === '\n' ? e - 1 : e);
    var block = v.slice(ls, le);
    var lines = block.split('\n');
    var firstDelta = 0, total = 0;
    var changed = lines.map(function (line, i) {
      if (outdent) {
        var m = /^( {1,2}|\t)/.exec(line);
        var cut = m ? m[0].length : 0;
        if (i === 0) firstDelta = -cut;
        total -= cut;
        return line.slice(cut);
      }
      if (i === 0) firstDelta = INDENT.length;
      total += INDENT.length;
      return INDENT + line;
    }).join('\n');
    if (changed === block) return;
    var single = s === e;
    replaceRange(ta, ls, le, changed);
    if (single) ta.setSelectionRange(Math.max(ls, s + firstDelta), Math.max(ls, s + firstDelta));
    else ta.setSelectionRange(Math.max(ls, s + firstDelta), e + total);
  };

  CodeEditor.prototype._toggleComment = function () {
    var ta = this.ta, v = ta.value;
    var s = ta.selectionStart, e = ta.selectionEnd;
    var ls = lineStart(v, s);
    var le = lineEnd(v, e > s && v.charAt(e - 1) === '\n' ? e - 1 : e);
    var lines = v.slice(ls, le).split('\n');
    var useHtml = this.lang === 'html' && !this._inScript(v, s);
    var open = useHtml ? '<!-- ' : '// ';
    var close = useHtml ? ' -->' : '';
    var nonEmpty = lines.filter(function (l) { return l.trim(); });
    var allCommented = nonEmpty.length && nonEmpty.every(function (l) {
      return useHtml ? /^\s*<!--/.test(l) : /^\s*\/\//.test(l);
    });
    var minIndent = Math.min.apply(null, nonEmpty.map(function (l) { return /^\s*/.exec(l)[0].length; }).concat([1e9]));
    var out = lines.map(function (l) {
      if (!l.trim()) return l;
      if (allCommented) {
        return useHtml ? l.replace(/<!--\s?/, '').replace(/\s?-->/, '') : l.replace(/\/\/\s?/, '');
      }
      return l.slice(0, minIndent) + open + l.slice(minIndent) + close;
    }).join('\n');
    replaceRange(this.ta, ls, le, out, ls, ls + out.length);
  };

  CodeEditor.prototype._ensureCaretVisible = function () {
    var sc = this.scroller;
    if (sc.scrollHeight <= sc.clientHeight && sc.scrollWidth <= sc.clientWidth) return;
    var v = this.ta.value, pos = this.ta.selectionEnd;
    var line = v.slice(0, pos).split('\n').length;
    var col = pos - lineStart(v, pos);
    var lh = this._lineHeight();
    var top = 14 + (line - 1) * lh;
    if (top < sc.scrollTop) sc.scrollTop = top - 4;
    else if (top + lh > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + lh - sc.clientHeight + 8;
    var charW = this._charWidth || (this._charWidth = measureChar(this.ta));
    var left = 6 + col * charW + this.gutter.offsetWidth;
    if (left > sc.scrollLeft + sc.clientWidth - 30) sc.scrollLeft = left - sc.clientWidth + 60;
    else if (left - this.gutter.offsetWidth < sc.scrollLeft + 10) sc.scrollLeft = Math.max(0, left - this.gutter.offsetWidth - 40);
  };

  function measureChar(ta) {
    var span = document.createElement('span');
    var cs = getComputedStyle(ta);
    span.style.font = cs.font;
    span.style.position = 'absolute';
    span.style.visibility = 'hidden';
    span.style.whiteSpace = 'pre';
    span.textContent = 'MMMMMMMMMM';
    document.body.appendChild(span);
    var w = span.getBoundingClientRect().width / 10;
    span.remove();
    return w || 8.5;
  }

  window.CodeEditor = CodeEditor;
})();
