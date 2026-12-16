#!/usr/bin/env python3
"""
JS Journey — content builder and checker
=========================================

Turns the lesson files in content/ (Markdown with a few extras) into
app/js/course-data.js, which the app loads.

Usage
-----
  python tools/build.py                  Build app/js/course-data.js
  python tools/build.py --lint           Only check lesson structure (fast)
  python tools/build.py --check          Structure check + run EVERY code example
                                         and exercise in a headless browser
  python tools/build.py --check 05 10    Same, but only modules whose folder
                                         name starts with "05" or "10"
  python tools/build.py --check 05 --verbose   Also list warnings in detail

The lesson format is documented in docs/CONTENT_GUIDE.md.
"""
import html
import json
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
OUT_FILE = os.path.join(ROOT, "app", "js", "course-data.js")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- reporting


class Report:
    def __init__(self):
        self.errors = []
        self.warnings = []
        self.file = ""

    def error(self, line, msg):
        self.errors.append("%s:%s: %s" % (self.file, line, msg))

    def warn(self, line, msg):
        self.warnings.append("%s:%s: %s" % (self.file, line, msg))


# ---------------------------------------------------------------- inline

INLINE_TAGS = r"(kbd|mark|br|sup|sub|small|u|s)"


def esc(s):
    return html.escape(s, quote=False)


def esc_attr(s):
    return html.escape(s, quote=True)


class Ctx:
    def __init__(self, report, lesson_id=""):
        self.r = report
        self.lesson_id = lesson_id
        self.links = []  # (line, target lesson id)
        self.line = 0


def inline(text, ctx):
    codes = []

    def code_repl(m):
        content = m.group(2)
        if len(content) > 1 and content.startswith(" ") and content.endswith(" ") and content.strip():
            content = content[1:-1]
        codes.append(content)
        return "\x00%d\x00" % (len(codes) - 1)

    text = re.sub(r"(`+)(.+?)\1", code_repl, text)
    text = esc(text)
    # allow a few harmless inline HTML tags
    text = re.sub(r"&lt;(/?)" + INLINE_TAGS + r"\s*/?&gt;", r"<\1\2>", text)

    def link_repl(m):
        label, href = m.group(1), m.group(2)
        if href.startswith("lesson:"):
            target = href[len("lesson:"):]
            ctx.links.append((ctx.line, target))
            return '<a href="#/lesson/%s" class="lesson-link">%s</a>' % (esc_attr(target), label)
        if href.startswith("#"):
            return '<a href="%s">%s</a>' % (esc_attr(href), label)
        return '<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>' % (esc_attr(href), label)

    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link_repl, text)
    text = re.sub(r"\*\*(?=\S)(.+?)(?<=\S)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?=\S)(.+?)(?<=\S)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"(?<![\w])_(?=\S)(.+?)(?<=\S)_(?![\w])", r"<em>\1</em>", text)
    text = re.sub(r"~~(?=\S)(.+?)(?<=\S)~~", r"<del>\1</del>", text)

    def restore(m):
        return "<code>%s</code>" % esc(codes[int(m.group(1))])

    text = re.sub(r"\x00(\d+)\x00", restore, text)
    return text


# ---------------------------------------------------------------- blocks

FENCE_RE = re.compile(r"^(\s*)(`{3,}|~{3,})\s*([^\s`]*)\s*(.*?)\s*$")
DIR_OPEN_RE = re.compile(r"^:::\s*([A-Za-z][\w-]*)\s*(.*?)\s*$")
DIR_CLOSE_RE = re.compile(r"^:::\s*$")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
HR_RE = re.compile(r"^\s*(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$")
LIST_RE = re.compile(r"^(\s*)([-*+]|\d{1,3}[.)])\s+(.*)$")
TABLE_SEP_RE = re.compile(r"^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$")
OPTION_RE = re.compile(r"^\s*[-*]\s+\[( |x|X)\]\s+(.*)$")
HINT_RE = re.compile(r"^\s*hint:\s*(.*)$", re.I)


def lead(s):
    return len(s) - len(s.lstrip(" "))


def is_fence_close(line, fence):
    s = line.strip()
    return len(s) >= len(fence) and set(s) == {fence[0]}


def starts_block(line):
    s = line.strip()
    return bool(
        FENCE_RE.match(line) or DIR_OPEN_RE.match(s) or DIR_CLOSE_RE.match(s)
        or HEADING_RE.match(line) or s.startswith(">") or LIST_RE.match(line)
        or HR_RE.match(line) or s.startswith("|")
    )


def parse_blocks(lines, base, ctx):
    """Parse a list of lines into block nodes. `base` = line number of lines[0]."""
    nodes = []
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue
        # fenced code
        m = FENCE_RE.match(line)
        if m:
            indent, fence, lang, info = m.groups()
            j, body, closed = i + 1, [], False
            while j < n:
                if is_fence_close(lines[j], fence):
                    closed = True
                    break
                l2 = lines[j]
                cut = min(len(indent), lead(l2))
                body.append(l2[cut:])
                j += 1
            if not closed:
                ctx.r.error(base + i, "Code block (```) is never closed.")
            nodes.append({"type": "fence", "lang": lang.lower(), "flags": info.split(),
                          "code": "\n".join(body), "line": base + i})
            i = j + 1
            continue
        # directive
        m = DIR_OPEN_RE.match(s)
        if m:
            name, arg = m.groups()
            depth, j, in_fence = 1, i + 1, None
            while j < n:
                lj = lines[j]
                if in_fence:
                    if is_fence_close(lj, in_fence):
                        in_fence = None
                    j += 1
                    continue
                fm = FENCE_RE.match(lj)
                if fm:
                    in_fence = fm.group(2)
                    j += 1
                    continue
                sj = lj.strip()
                if DIR_CLOSE_RE.match(sj):
                    depth -= 1
                    if depth == 0:
                        break
                elif DIR_OPEN_RE.match(sj):
                    depth += 1
                j += 1
            if depth != 0:
                ctx.r.error(base + i, "':::%s' is never closed with a ':::' line." % name)
            nodes.append({"type": "directive", "name": name.lower(), "arg": arg,
                          "lines": lines[i + 1:j], "base": base + i + 1, "line": base + i})
            i = j + 1
            continue
        if DIR_CLOSE_RE.match(s):
            ctx.r.error(base + i, "Stray ':::' line (nothing to close).")
            i += 1
            continue
        m = HEADING_RE.match(line)
        if m:
            nodes.append({"type": "heading", "level": len(m.group(1)), "text": m.group(2), "line": base + i})
            i += 1
            continue
        if HR_RE.match(line):
            nodes.append({"type": "hr", "line": base + i})
            i += 1
            continue
        # table
        if s.startswith("|") and i + 1 < n and TABLE_SEP_RE.match(lines[i + 1]):
            rows = []
            j = i
            while j < n and lines[j].strip().startswith("|"):
                rows.append(lines[j].strip())
                j += 1
            nodes.append({"type": "table", "rows": rows, "line": base + i})
            i = j
            continue
        # blockquote
        if s.startswith(">"):
            inner = []
            j = i
            while j < n and lines[j].strip().startswith(">"):
                inner.append(re.sub(r"^\s*>\s?", "", lines[j]))
                j += 1
            nodes.append({"type": "quote", "children": parse_blocks(inner, base + i, ctx), "line": base + i})
            i = j
            continue
        # list
        m = LIST_RE.match(line)
        if m:
            node, i = parse_list(lines, i, base, ctx)
            nodes.append(node)
            continue
        # paragraph
        para = [s]
        j = i + 1
        while j < n and lines[j].strip() and not starts_block(lines[j]):
            para.append(lines[j].strip())
            j += 1
        nodes.append({"type": "para", "text": "\n".join(para), "line": base + i})
        i = j
    return nodes


def parse_list(lines, i, base, ctx):
    n = len(lines)
    m = LIST_RE.match(lines[i])
    indent = len(m.group(1))
    ordered = m.group(2)[0].isdigit()
    start = int(m.group(2)[:-1]) if ordered else 1
    items = []
    first_line = base + i
    while i < n:
        m = LIST_RE.match(lines[i])
        if not m or len(m.group(1)) != indent or m.group(2)[0].isdigit() != ordered:
            break
        content_indent = m.start(3)
        item_lines = [m.group(3)]
        item_base = base + i
        j = i + 1
        in_fence = None
        while j < n:
            l = lines[j]
            if in_fence:
                cut = min(content_indent, lead(l))
                item_lines.append(l[cut:])
                if is_fence_close(l, in_fence):
                    in_fence = None
                j += 1
                continue
            if not l.strip():
                k = j + 1
                while k < n and not lines[k].strip():
                    k += 1
                if k < n and lead(lines[k]) > indent and not (LIST_RE.match(lines[k]) and lead(lines[k]) == indent):
                    item_lines.append("")
                    j += 1
                    continue
                break
            ld = lead(l)
            if ld > indent:
                cut = min(ld, content_indent)
                item_lines.append(l[cut:])
                fm = FENCE_RE.match(l)
                if fm:
                    in_fence = fm.group(2)
                j += 1
                continue
            if not starts_block(l):
                item_lines.append(l.strip())  # lazy continuation
                j += 1
                continue
            break
        items.append(parse_blocks(item_lines, item_base, ctx))
        i = j
        k = i
        while k < n and not lines[k].strip():
            k += 1
        m2 = LIST_RE.match(lines[k]) if k < n else None
        if m2 and len(m2.group(1)) == indent and m2.group(2)[0].isdigit() == ordered:
            i = k
        else:
            break
    return {"type": "list", "ordered": ordered, "start": start, "items": items, "line": first_line}, i


def split_row(row):
    row = row.strip()
    if row.startswith("|"):
        row = row[1:]
    if row.endswith("|") and not row.endswith("\\|"):
        row = row[:-1]
    cells, cur, in_code = [], "", False
    k = 0
    while k < len(row):
        c = row[k]
        if c == "`":
            in_code = not in_code
        if c == "\\" and k + 1 < len(row) and row[k + 1] == "|":
            cur += "|"
            k += 2
            continue
        if c == "|" and not in_code:
            cells.append(cur.strip())
            cur = ""
        else:
            cur += c
        k += 1
    cells.append(cur.strip())
    return cells


def render_nodes_html(nodes, ctx):
    """Render plain markdown nodes (no fences/directives) to HTML."""
    out = []
    for nd in nodes:
        ctx.line = nd.get("line", ctx.line)
        t = nd["type"]
        if t == "para":
            out.append("<p>%s</p>" % inline(nd["text"], ctx).replace("\n", " "))
        elif t == "heading":
            lvl = nd["level"]
            if lvl <= 2:
                ctx.r.warn(nd["line"], "Use '##' only for steps at the top level of a lesson; rendered as a sub-heading.")
                lvl = 3
            out.append("<h%d>%s</h%d>" % (lvl, inline(nd["text"], ctx), lvl))
        elif t == "hr":
            out.append("<hr>")
        elif t == "quote":
            out.append("<blockquote>%s</blockquote>" % render_blocks_flat(nd["children"], ctx))
        elif t == "list":
            tag = "ol" if nd["ordered"] else "ul"
            attrs = ' start="%d"' % nd["start"] if nd["ordered"] and nd["start"] != 1 else ""
            items = []
            for item in nd["items"]:
                if len(item) == 1 and item[0]["type"] == "para":
                    ctx.line = item[0].get("line", ctx.line)
                    items.append("<li>%s</li>" % inline(item[0]["text"], ctx).replace("\n", " "))
                else:
                    items.append("<li>%s</li>" % render_blocks_flat(item, ctx))
            out.append("<%s%s>%s</%s>" % (tag, attrs, "".join(items), tag))
        elif t == "table":
            rows = nd["rows"]
            header = split_row(rows[0])
            aligns = []
            for c in split_row(rows[1]):
                c = c.strip()
                aligns.append("center" if c.startswith(":") and c.endswith(":") else "right" if c.endswith(":") else "")
            body = [split_row(r) for r in rows[2:]]

            def cell(tag, txt, k):
                a = aligns[k] if k < len(aligns) and aligns[k] else ""
                st = ' style="text-align:%s"' % a if a else ""
                return "<%s%s>%s</%s>" % (tag, st, inline(txt, ctx), tag)
            thead = "<tr>%s</tr>" % "".join(cell("th", h, k) for k, h in enumerate(header))
            tbody = "".join("<tr>%s</tr>" % "".join(cell("td", c, k) for k, c in enumerate(r)) for r in body)
            out.append('<div class="table-wrap"><table><thead>%s</thead><tbody>%s</tbody></table></div>' % (thead, tbody))
        else:
            ctx.r.error(nd.get("line", 0), "This element can't be used here (%s)." % t)
    return "".join(out)


def render_blocks_flat(nodes, ctx):
    """Render nodes to HTML only — code fences become static code."""
    parts = []
    plain = []
    for nd in nodes:
        if nd["type"] == "fence":
            if plain:
                parts.append(render_nodes_html(plain, ctx))
                plain = []
            parts.append('<pre class="code-static" data-lang="%s"><code>%s</code></pre>' % (esc_attr(nd["lang"] or "text"), esc(nd["code"])))
        elif nd["type"] == "directive":
            ctx.r.error(nd["line"], "':::%s' can't be placed inside a list or quote." % nd["name"])
        else:
            plain.append(nd)
    if plain:
        parts.append(render_nodes_html(plain, ctx))
    return "".join(parts)


# ---------------------------------------------------------------- lesson blocks

CALLOUTS = {
    "tip": "Tip",
    "note": "Note",
    "info": "Good to know",
    "warning": "Watch out",
    "mistake": "Common mistake",
    "analogy": "Think of it like this",
    "realworld": "In the real world",
    "deep": "Deeper dive (optional)",
    "try": "Try it yourself",
}
LANGS = {"js": "js", "javascript": "js", "html": "html", "css": "css", "json": "json", "bash": "bash",
         "sh": "bash", "shell": "bash", "text": "text", "txt": "text", "plaintext": "text", "output": "output",
         "console": "output", "": "text"}
FLAGS = {"run", "error", "nocheck", "starter", "solution", "tests"}


def convert(nodes, ctx, lesson, state, allow_steps=False):
    """Convert parsed nodes into output blocks (list of dicts)."""
    blocks = []
    pending = []

    def flush():
        if pending:
            h = render_nodes_html(pending, ctx)
            if h:
                if blocks and blocks[-1]["t"] == "html":
                    blocks[-1]["html"] += h
                else:
                    blocks.append({"t": "html", "html": h})
            del pending[:]

    for nd in nodes:
        t = nd["type"]
        if t == "fence":
            flush()
            blocks.append(convert_fence(nd, ctx, lesson, state))
        elif t == "directive":
            flush()
            b = convert_directive(nd, ctx, lesson, state)
            if b:
                blocks.append(b)
        else:
            pending.append(nd)
    flush()
    return blocks


def convert_fence(nd, ctx, lesson, state):
    raw_lang = nd["lang"]
    if raw_lang not in LANGS:
        ctx.r.warn(nd["line"], "Unknown code language '%s' (use js, html, css, json, bash or text)." % raw_lang)
    lang = LANGS.get(raw_lang, "text")
    flags = set(f.lower() for f in nd["flags"])
    unknown = flags - FLAGS
    if unknown:
        ctx.r.error(nd["line"], "Unknown code block flag(s): %s" % ", ".join(sorted(unknown)))
    if flags & {"starter", "solution", "tests"}:
        ctx.r.error(nd["line"], "starter/solution/tests code blocks must be inside an :::exercise block.")
    run = "run" in flags
    if run and lang not in ("js", "html"):
        ctx.r.error(nd["line"], "Only js and html code blocks can be runnable.")
        run = False
    code = nd["code"].rstrip("\n")
    if not code.strip():
        ctx.r.error(nd["line"], "Empty code block.")
    b = {"t": "code", "lang": lang, "code": code}
    if run:
        b["run"] = True
        b["mode"] = "html" if lang == "html" else "js"
        b["line"] = nd["line"]
        if "error" in flags:
            b["expectError"] = True
        if "nocheck" in flags:
            b["nocheck"] = True
        state["runnable"] += 1
        if lang == "js" and re.search(r"\b(document|window\.addEventListener)\b\s*\.", code) and "nocheck" not in flags:
            ctx.r.warn(nd["line"], "This runnable js block uses `document`, which only exists in ```html run blocks.")
        if lang == "js" and re.search(r"\bprompt\s*\(", code):
            ctx.r.warn(nd["line"], "prompt() doesn't work in console examples; avoid it.")
    return b


def list_items_html(nd_lines, base, ctx):
    nodes = parse_blocks(nd_lines, base, ctx)
    items = []
    other = []
    for nd in nodes:
        if nd["type"] == "list":
            for item in nd["items"]:
                items.append(render_blocks_flat(item, ctx) if not (len(item) == 1 and item[0]["type"] == "para")
                             else inline(item[0]["text"], ctx).replace("\n", " "))
        else:
            other.append(nd)
    return items, other


def convert_directive(nd, ctx, lesson, state):
    name, arg, lines, base = nd["name"], nd["arg"], nd["lines"], nd["base"]
    ctx.line = nd["line"]
    if name in CALLOUTS:
        inner = convert(parse_blocks(lines, base, ctx), ctx, lesson, state)
        if not inner:
            ctx.r.error(nd["line"], "Empty :::%s block." % name)
        return {"t": "callout", "kind": name, "title": inline(arg, ctx) if arg else CALLOUTS[name], "blocks": inner}
    if name in ("goals", "summary"):
        items, other = list_items_html(lines, base, ctx)
        if not items:
            ctx.r.error(nd["line"], ":::%s must contain a bullet list." % name)
        if other:
            ctx.r.warn(nd["line"], "Only the bullet list inside :::%s is shown." % name)
        if name == "summary":
            state["summary"] += 1
        return {"t": name, "items": items, "title": inline(arg, ctx) if arg else None}
    if name == "glossary":
        nodes = parse_blocks(lines, base, ctx)
        terms = []
        for x in nodes:
            if x["type"] != "list":
                ctx.r.error(x.get("line", nd["line"]), "Glossary must be a bullet list like: - **Term**: meaning")
                continue
            for item in x["items"]:
                if not item or item[0]["type"] != "para":
                    continue
                txt = item[0]["text"].replace("\n", " ")
                m = re.match(r"^\*\*(.+?)\*\*\s*(?:[:—–-]\s*)?(.+)$", txt) or re.match(r"^([^:]{1,40}):\s+(.+)$", txt)
                if not m:
                    ctx.r.error(item[0]["line"], "Glossary item must look like: - **Term**: meaning")
                    continue
                term = m.group(1).strip()
                terms.append({"term": re.sub(r"`", "", term), "termHtml": inline(term, ctx), "html": inline(m.group(2).strip(), ctx)})
        state["glossary"] += len(terms)
        return {"t": "glossary", "items": terms}
    if name == "quiz":
        return convert_quiz(nd, ctx, lesson, state)
    if name == "exercise":
        return convert_exercise(nd, ctx, lesson, state)
    ctx.r.error(nd["line"], "Unknown block ':::%s'. Allowed: %s" % (
        name, ", ".join(sorted(list(CALLOUTS) + ["goals", "summary", "glossary", "quiz", "exercise"]))))
    return None


def outside_fence_indexes(lines):
    """Yield (index, line) for lines that are not inside a code fence."""
    in_fence = None
    for k, l in enumerate(lines):
        if in_fence:
            if is_fence_close(l, in_fence):
                in_fence = None
            continue
        fm = FENCE_RE.match(l)
        if fm:
            in_fence = fm.group(2)
            continue
        yield k, l


def convert_quiz(nd, ctx, lesson, state):
    lines, base = nd["lines"], nd["base"]
    first = last = None
    for k, l in outside_fence_indexes(lines):
        if OPTION_RE.match(l):
            if first is None:
                first = k
            elif last is not None and k > last + 1 and any(lines[x].strip() for x in range(last + 1, k)):
                break
            last = k
    if first is None:
        ctx.r.error(nd["line"], "Quiz has no answer options. Write them like: - [ ] wrong   /   - [x] right")
        return None
    q_lines = lines[:first]
    opts = []
    for k in range(first, last + 1):
        m = OPTION_RE.match(lines[k])
        if m:
            ctx.line = base + k
            opts.append({"html": inline(m.group(2).strip(), ctx), "correct": m.group(1).lower() == "x"})
    ex_lines = lines[last + 1:]
    while ex_lines and (not ex_lines[0].strip() or HR_RE.match(ex_lines[0])):
        ex_lines = ex_lines[1:]
    question = convert(parse_blocks(q_lines, base, ctx), ctx, lesson, state)
    explain = convert(parse_blocks(ex_lines, base + last + 1, ctx), ctx, lesson, state)
    for b in question + explain:
        if b["t"] == "code" and b.get("run"):
            ctx.r.error(nd["line"], "Don't put runnable code inside a quiz (it would give away the answer).")
    if not question:
        ctx.r.error(nd["line"], "Quiz has no question.")
    if len(opts) < 2:
        ctx.r.error(nd["line"], "Quiz needs at least 2 options.")
    ncorrect = sum(1 for o in opts if o["correct"])
    if ncorrect == 0:
        ctx.r.error(nd["line"], "Quiz has no correct option (mark it with [x]).")
    if not explain:
        ctx.r.warn(nd["line"], "Quiz has no explanation after the options.")
    state["quizzes"] += 1
    return {"t": "quiz", "id": "%s-q%d" % (lesson["id"], state["quizzes"]), "q": question,
            "options": opts, "explain": explain, "multi": ncorrect > 1, "line": nd["line"]}


def convert_exercise(nd, ctx, lesson, state):
    lines, base = nd["lines"], nd["base"]
    parts = {}
    hints = []
    prompt_lines = []
    skip_until = -1
    nodes_lines = list(lines)
    i = 0
    in_fence = None
    fence_start = None
    fence_kind = None
    fence_lang = None
    fence_body = []
    while i < len(nodes_lines):
        l = nodes_lines[i]
        if in_fence:
            if is_fence_close(l, in_fence):
                if fence_kind:
                    if fence_kind in parts:
                        ctx.r.error(base + fence_start, "Exercise has two '%s' code blocks." % fence_kind)
                    parts[fence_kind] = {"lang": fence_lang, "code": "\n".join(fence_body).rstrip("\n"), "line": base + fence_start}
                else:
                    prompt_lines.extend(nodes_lines[fence_start:i + 1])
                in_fence = None
            else:
                if fence_kind:
                    fence_body.append(l)
            i += 1
            continue
        fm = FENCE_RE.match(l)
        if fm:
            in_fence = fm.group(2)
            fence_start = i
            flags = set(x.lower() for x in fm.group(4).split())
            kinds = flags & {"starter", "solution", "tests"}
            fence_kind = next(iter(kinds)) if kinds else None
            fence_lang = LANGS.get(fm.group(3).lower(), fm.group(3).lower())
            fence_body = []
            i += 1
            continue
        hm = HINT_RE.match(l)
        if hm:
            ctx.line = base + i
            hints.append(inline(hm.group(1).strip(), ctx))
        else:
            prompt_lines.append(l)
        i += 1
    if in_fence:
        ctx.r.error(base + (fence_start or 0), "Code block inside exercise is never closed.")
    for need in ("starter", "solution", "tests"):
        if need not in parts:
            ctx.r.error(nd["line"], "Exercise is missing its ```js %s``` code block." % need)
    if not nd["arg"]:
        ctx.r.error(nd["line"], "Exercise needs a title, e.g. ':::exercise Make it shout'.")
    prompt = convert(parse_blocks(prompt_lines, base, ctx), ctx, lesson, state)
    if not prompt:
        ctx.r.error(nd["line"], "Exercise needs instructions (the text explaining what to do).")
    if not hints:
        ctx.r.warn(nd["line"], "Exercise has no 'hint:' lines — beginners love hints.")
    starter = parts.get("starter", {"lang": "js", "code": "", "line": nd["line"]})
    solution = parts.get("solution", {"lang": "js", "code": "", "line": nd["line"]})
    tests = parts.get("tests", {"lang": "js", "code": "", "line": nd["line"]})
    lang = starter["lang"] if starter["lang"] in ("js", "html") else "js"
    if solution["lang"] != lang:
        ctx.r.error(solution["line"], "Solution language (%s) must match the starter (%s)." % (solution["lang"], lang))
    if tests.get("lang") != "js":
        ctx.r.error(tests["line"], "Tests must be a ```js tests``` block.")
    for k, tl in enumerate(tests["code"].split("\n")):
        if re.match(r"^(const|let|var|function|class|async\s+function)\b", tl):
            ctx.r.error(tests["line"] + 1 + k, "Tests may only contain test(...) calls at the top level. "
                        "Put helper variables INSIDE each test() callback, so they never clash with the learner's names.")
    if "test(" not in tests["code"]:
        ctx.r.error(tests["line"], "Tests block has no test(...) calls.")
    state["exercises"] += 1
    return {"t": "exercise", "id": "%s-ex%d" % (lesson["id"], state["exercises"]),
            "title": inline(nd["arg"], ctx), "prompt": prompt, "starter": starter["code"],
            "solution": solution["code"], "tests": tests["code"], "hints": hints, "lang": lang,
            "line": nd["line"]}


# ---------------------------------------------------------------- lesson / module

def parse_frontmatter(text, r):
    meta = {}
    if not text.startswith("---"):
        r.error(1, "Lesson must start with a '---' front-matter block (id, title, subtitle, minutes).")
        return meta, text, 1
    lines = text.split("\n")
    end = None
    for k in range(1, len(lines)):
        if lines[k].strip() == "---":
            end = k
            break
    if end is None:
        r.error(1, "Front-matter block is never closed with '---'.")
        return meta, text, 1
    for k in range(1, end):
        l = lines[k]
        if not l.strip():
            continue
        m = re.match(r"^([A-Za-z_]+)\s*:\s*(.*)$", l)
        if not m:
            r.error(k + 1, "Front-matter line should look like 'key: value'.")
            continue
        v = m.group(2).strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1]
        meta[m.group(1)] = v
    return meta, "\n".join(lines[end + 1:]), end + 2


def parse_lesson(path, r, module_id):
    rel = os.path.relpath(path, ROOT).replace("\\", "/")
    r.file = rel
    with open(path, "r", encoding="utf-8") as f:
        text = f.read().replace("\r\n", "\n").replace("\r", "\n").replace("\t", "  ")
    meta, body, body_line = parse_frontmatter(text, r)
    for key in ("id", "title", "subtitle", "minutes"):
        if not meta.get(key):
            r.error(1, "Front-matter is missing '%s'." % key)
    lid = meta.get("id", os.path.splitext(os.path.basename(path))[0])
    if not re.match(r"^[a-z0-9]+(-[a-z0-9]+)*$", lid):
        r.error(1, "Lesson id '%s' must be lowercase-words-with-dashes." % lid)
    try:
        minutes = int(meta.get("minutes", "10"))
    except ValueError:
        r.error(1, "minutes must be a whole number.")
        minutes = 10
    lesson = {"id": lid, "title": meta.get("title", lid), "subtitle": meta.get("subtitle", ""),
              "minutes": minutes, "file": rel, "module": module_id}
    ctx = Ctx(r, lid)
    state = {"quizzes": 0, "exercises": 0, "runnable": 0, "summary": 0, "glossary": 0}
    nodes = parse_blocks(body.split("\n"), body_line, ctx)
    intro_nodes, steps = [], []
    current = None
    for nd in nodes:
        if nd["type"] == "heading" and nd["level"] == 2:
            current = {"title": nd["text"], "line": nd["line"], "nodes": []}
            steps.append(current)
        elif nd["type"] == "heading" and nd["level"] == 1:
            r.warn(nd["line"], "Don't use '#' headings; the lesson title comes from front-matter.")
        elif current is None:
            intro_nodes.append(nd)
        else:
            current["nodes"].append(nd)
    lesson["intro"] = convert(intro_nodes, ctx, lesson, state)
    lesson["steps"] = []
    for st in steps:
        ctx.line = st["line"]
        blocks = convert(st["nodes"], ctx, lesson, state)
        if not blocks:
            r.error(st["line"], "Step '%s' is empty." % st["title"])
        lesson["steps"].append({"title": inline(st["title"], ctx), "plain": re.sub(r"[`*_]", "", st["title"]), "blocks": blocks})
    if len(lesson["steps"]) < 2:
        r.error(1, "A lesson needs at least 2 steps (## headings).")
    if state["summary"] == 0:
        r.warn(1, "Lesson has no :::summary block (key takeaways).")
    if state["glossary"] == 0:
        r.warn(1, "Lesson has no :::glossary block (new words).")
    if state["runnable"] == 0 and state["exercises"] == 0:
        r.warn(1, "Lesson has no runnable code examples.")
    lesson["_links"] = ctx.links
    lesson["stats"] = {"quizzes": state["quizzes"], "exercises": state["exercises"], "runnable": state["runnable"]}
    return lesson


def load_course(only=None):
    r = Report()
    modules = []
    if not os.path.isdir(CONTENT):
        r.errors.append("content/ folder not found")
        return {"modules": []}, r
    for folder in sorted(os.listdir(CONTENT)):
        mdir = os.path.join(CONTENT, folder)
        if not os.path.isdir(mdir) or folder.startswith(("_", ".")):
            continue
        mjson = os.path.join(mdir, "_module.json")
        r.file = os.path.relpath(mjson, ROOT).replace("\\", "/")
        meta = {}
        if os.path.isfile(mjson):
            try:
                with open(mjson, "r", encoding="utf-8") as f:
                    meta = json.load(f)
            except Exception as e:
                r.error(1, "Invalid JSON: %s" % e)
        else:
            r.error(1, "Missing _module.json")
        m = re.match(r"^(\d+)", folder)
        num = int(m.group(1)) if m else len(modules) + 1
        module = {"id": folder, "num": num, "title": meta.get("title", folder),
                  "description": meta.get("description", ""), "icon": meta.get("icon", "📘"),
                  "level": meta.get("level", "Beginner"), "lessons": []}
        selected = (not only) or any(folder.startswith(o) for o in only)
        files = sorted(fn for fn in os.listdir(mdir) if fn.endswith(".md") and not fn.startswith("_"))
        for fn in files:
            if not selected:
                # still record ids for link checking
                module["lessons"].append({"id": _peek_id(os.path.join(mdir, fn)), "_stub": True})
                continue
            module["lessons"].append(parse_lesson(os.path.join(mdir, fn), r, folder))
        module["_selected"] = selected
        modules.append(module)
    # cross-checks
    ids = {}
    for mod in modules:
        for les in mod["lessons"]:
            if les.get("_stub"):
                ids.setdefault(les["id"], les)
                continue
            if les["id"] in ids and not ids[les["id"]].get("_stub"):
                r.file = les["file"]
                r.error(1, "Duplicate lesson id '%s' (also in %s)." % (les["id"], ids[les["id"]].get("file")))
            ids[les["id"]] = les
    for mod in modules:
        for les in mod["lessons"]:
            if les.get("_stub"):
                continue
            r.file = les["file"]
            for line, target in les.pop("_links", []):
                if target not in ids:
                    r.warn(line, "Link to unknown lesson 'lesson:%s'." % target)
    return {"modules": modules}, r


def _peek_id(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            for line in f.read().split("\n")[:12]:
                m = re.match(r"^id\s*:\s*(.+)$", line.strip())
                if m:
                    return m.group(1).strip().strip("\"'")
    except Exception:
        pass
    return os.path.splitext(os.path.basename(path))[0]


def public_course(course):
    mods = []
    for mod in course["modules"]:
        m = {k: v for k, v in mod.items() if not k.startswith("_")}
        m["lessons"] = [l for l in mod["lessons"] if not l.get("_stub")]
        mods.append(m)
    return {"version": int(time.time()), "modules": mods}


# ---------------------------------------------------------------- browser check

def collect_tasks(course):
    tasks = []
    for mod in course["modules"]:
        if not mod.get("_selected", True):
            continue
        for les in mod["lessons"]:
            if les.get("_stub"):
                continue

            def walk(blocks):
                for b in blocks:
                    if b["t"] == "code" and b.get("run") and not b.get("nocheck"):
                        tasks.append({"kind": "example", "file": les["file"], "line": b["line"], "mode": b["mode"],
                                      "code": b["code"], "expectError": bool(b.get("expectError"))})
                    elif b["t"] == "callout":
                        walk(b["blocks"])
                    elif b["t"] == "quiz":
                        walk(b["q"])
                        walk(b["explain"])
                    elif b["t"] == "exercise":
                        walk(b["prompt"])
                        for kind in ("solution", "starter"):
                            tasks.append({"kind": kind, "file": les["file"], "line": b["line"], "mode": b["lang"],
                                          "code": b[kind], "tests": b["tests"], "id": b["id"]})
            walk(les["intro"])
            for st in les["steps"]:
                walk(st["blocks"])
    return tasks


def run_browser_check(tasks):
    import headless
    total = len(tasks)
    print("Running %d code checks in a headless browser..." % total, flush=True)
    seen = {"n": 0}

    def progress(p):
        n = p.get("done", 0)
        if n - seen["n"] >= 25 or n == total:
            seen["n"] = n
            print("  ... %d / %d" % (n, total), flush=True)

    data = "window.CHECK_TASKS = %s;" % json.dumps(tasks, ensure_ascii=False)
    res = headless.run_page(ROOT, "tools/check.html", {"/__checkdata.js": data},
                            timeout=60 + total * 8, on_progress=progress)
    return res


def print_check_results(res, tasks):
    fails, warns = [], []
    for item in res.get("results", []):
        t = tasks[item["index"]]
        where = "%s:%s" % (t["file"], t["line"])
        label = {"example": "Code example", "solution": "Exercise SOLUTION", "starter": "Exercise starter"}[t["kind"]]
        for p in item.get("problems", []):
            msg = "%s  [%s] %s" % (where, label, p["msg"])
            (fails if p["level"] == "error" else warns).append(msg)
    return fails, warns


# ---------------------------------------------------------------- main

def main(argv):
    args = [a for a in argv if not a.startswith("-")]
    flags = set(a for a in argv if a.startswith("-"))
    if flags & {"-h", "--help"}:
        print(__doc__)
        return 0
    unknown = flags - {"--check", "--lint", "--verbose"}
    if unknown:
        print("Unknown option(s): %s\n%s" % (", ".join(sorted(unknown)), __doc__))
        return 2
    check = "--check" in flags
    lint = "--lint" in flags
    verbose = "--verbose" in flags
    only = args or None

    course, r = load_course(only)
    n_lessons = sum(1 for m in course["modules"] for l in m["lessons"] if not l.get("_stub"))
    print("Parsed %d lessons in %d modules." % (n_lessons, len(course["modules"])))

    if r.warnings:
        print("\n%d warning(s):" % len(r.warnings))
        for w in (r.warnings if verbose or len(r.warnings) <= 40 else r.warnings[:40]):
            print("  WARN  " + w)
        if not verbose and len(r.warnings) > 40:
            print("  ... (%d more, use --verbose)" % (len(r.warnings) - 40))
    if r.errors:
        print("\n%d error(s):" % len(r.errors))
        for e in r.errors:
            print("  ERROR " + e)

    if not check and not lint:
        if only:
            print("\n(Not writing course-data.js because a module filter was given. Run without arguments to build everything.)")
        else:
            data = public_course(course)
            js = "/* Generated by tools/build.py — do not edit by hand. Edit the files in content/ instead. */\n" \
                 "window.COURSE = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
            with open(OUT_FILE, "w", encoding="utf-8") as f:
                f.write(js)
            print("\nWrote %s (%.0f KB)." % (os.path.relpath(OUT_FILE, ROOT), len(js.encode("utf-8")) / 1024))

    if check:
        tasks = collect_tasks(course)
        if not tasks:
            print("No runnable code to check.")
        else:
            t0 = time.time()
            res = run_browser_check(tasks)
            fails, warns = print_check_results(res or {}, tasks)
            print("\nBrowser check finished in %.0fs: %d task(s), %d problem(s), %d warning(s)." % (
                time.time() - t0, len(tasks), len(fails), len(warns)))
            for w in warns:
                print("  WARN  " + w)
            for f in fails:
                print("  FAIL  " + f)
            if fails:
                r.errors.extend(fails)

    if r.errors:
        print("\nRESULT: %d problem(s) to fix." % len(r.errors))
        return 1
    print("\nRESULT: all good ✔")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    sys.exit(main(sys.argv[1:]))
