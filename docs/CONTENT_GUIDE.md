# JS Journey — Lesson Writing Guide

JS Journey is an interactive course that takes a complete beginner from **zero to confident, professional-level JavaScript**. Every lesson is a Markdown file in `content/<module>/NN-slug.md`. The build tool (`tools/build.py`) turns these into the app's data, and the app renders them as step-by-step, interactive lessons with live code editors, quizzes and auto-graded coding challenges.

**Read this whole guide, then read the gold-standard sample lesson `content/02-variables-and-data/01-variables.md` before writing anything.** Match its quality, tone, structure and depth.

---

## 1. Who we are writing for

- A real person who has **never programmed before**. Smart, motivated, but every term is new to them. English may be their second language.
- They learn **only from this course**, in order. Never use a concept that hasn't been taught yet (see `docs/CURRICULUM.md` → "What the learner already knows"). If you *must* show something from the future, say so explicitly: *"(You'll learn exactly how this works in the Arrays module — for now, just notice that…)"*.
- The goal: after each lesson, the learner can explain **what** the thing is, **why** it exists, **how** to use it, and **where** it is used in real apps — and can actually write the code.

## 2. How the app shows a lesson

- The text before the first `##` heading is the lesson **intro** (shown at the top of step 1).
- Each `## Heading` starts a new **step**. The learner sees one step at a time and presses **Continue** to reveal the next. Quizzes inside a step must be answered before continuing — so put each quiz in the step whose idea it checks.
- Runnable code blocks become **live editors** with a Run button and a console underneath. Learners can edit them freely.
- Exercises become **coding challenges** with an editor, a "Run tests" button, test results with friendly messages, progressive hints and a "Show solution" button.
- `:::summary` items from every lesson are collected into the course **Cheat Sheet**; `:::glossary` terms go into the course **Glossary**. Write them so they make sense on their own, out of context.

## 3. File format reference

### 3.1 Front-matter (required)

```text
---
id: closures
title: Closures
subtitle: Functions that remember where they were born
minutes: 20
---
```

- `id` — use **exactly** the id given in `docs/CURRICULUM.md` (lowercase-with-dashes). Other lessons link to it.
- `title` — short (2–6 words). `subtitle` — one friendly line. `minutes` — honest estimate including exercises (10–30).

### 3.2 Normal Markdown

Paragraphs, `**bold**`, `*italic*`, `` `inline code` ``, bullet lists (`-`), numbered lists (`1.`), nested lists (indent 2 spaces), tables (`| a | b |` + `| --- | --- |`), `> quotes`, `### sub-headings` inside a step, and links:

- Link to another lesson: `[closures](lesson:closures)` — must use a real lesson id from the curriculum.
- External link: `[MDN](https://developer.mozilla.org/)` (only use well-known, stable sites: MDN, javascript.info, nodejs.org, etc.).
- Keyboard keys: `<kbd>Ctrl</kbd> + <kbd>Enter</kbd>`. (Allowed inline HTML: `kbd`, `mark`, `br`, `sup`, `sub`, `small`, `u`, `s`.)

Do **not** use `#` (h1). Use `##` only for steps, `###` for sub-headings inside a step.

### 3.3 Code blocks

| Fence | What the learner gets |
| --- | --- |
| ` ```js ` | Highlighted code, read-only (with a copy button). Use for syntax shapes, fragments, or code that can't run here. |
| ` ```js run ` | **Live editor + Run button + console.** The main teaching tool. Runs in a sandbox with no web page (no `document`). |
| ` ```html run ` | **Live editor + rendered web page preview + console.** HTML with `<script>` (and optional `<style>`). Use for anything touching the DOM. |
| ` ```js run error ` | Runnable, and the example is *supposed* to throw an error (e.g. demonstrating a mistake). |
| ` ```js run nocheck ` | Runnable, but skipped by the automatic checker (e.g. an intentional infinite loop, random network stuff). Use rarely. |
| ` ```html ` ` ```css ` ` ```json ` ` ```bash ` ` ```text ` | Static, highlighted (`text` = plain, for showing output or diagrams). |

Rules for runnable examples:

- **Every runnable example must run without errors** (unless marked `error`). The checker runs them all.
- Keep them small: usually 3–15 lines. One idea per example.
- Show the expected output in a comment at the end of the line: `console.log(total); // 36`. For multi-line output, put comments on each log line.
- Use meaningful, realistic names and data (`cartTotal`, `"Maya"`, `price`), never `foo`/`bar`/`x1`.
- An `html run` example is a small HTML snippet — no `<!DOCTYPE>`, `<head>` or `<body>` needed. Put `<script>` at the end. The preview already has a clean default style; add a short `<style>` only when styling matters. Keep under ~40 lines.

How console output looks in the app (so your `// comments` match):

| Code | Console shows |
| --- | --- |
| `console.log("Hi", 5)` | `Hi 5` |
| `console.log([1, 2, 3])` | `[1, 2, 3]` |
| `console.log(["a", "b"])` | `["a", "b"]` |
| `console.log({ name: "Sam", age: 30 })` | `{ name: "Sam", age: 30 }` |
| `console.log(null, undefined, true)` | `null undefined true` |
| `console.log(function greet() {})` | `[Function: greet]` |
| `console.log(new Map([["a", 1]]))` | `Map(1) { "a" => 1 }` |
| `console.log(new Set([1, 2]))` | `Set(2) { 1, 2 }` |
| `console.log(Promise.resolve(5))` | `Promise {<fulfilled>: 5}` |
| `console.log(new Error("Oops"))` | `Error: Oops` |
| A class instance `new Dog("Rex")` | `Dog { name: "Rex" }` |

Sandbox facts:

- `js run` code runs in a Web Worker: `console.*` (incl. `table`, `group`, `time`, `count`, `assert`), `setTimeout`, `setInterval`, `Promise`, `async/await` (top-level `await` works), `fetch` (internet needed), `localStorage` (simulated, persists between runs), `structuredClone`, `Intl`, `Date`, `Math` all work. **No `document`, no DOM.** `alert()` just logs a line; `prompt()` does not work — never use `prompt`.
- `html run` code runs in a sandboxed iframe page: everything above **plus** the DOM, events, forms, `alert`/`prompt`/`confirm`.
- Infinite loops are stopped automatically with a friendly message — you may mention this to reassure learners.
- Errors are shown with the line number and a plain-English explanation.

### 3.4 Callouts

```text
:::tip Optional custom title
Body — any Markdown, including code blocks (even runnable ones).
:::
```

| Kind | Default title | Use it for |
| --- | --- | --- |
| `analogy` | Think of it like this | A real-life comparison that makes the idea click. **At least one per lesson.** |
| `realworld` | In the real world | Where/how this is used in real apps and companies. **At least one per lesson.** |
| `mistake` | Common mistake | A trap beginners fall into + how to fix it. Show the wrong and right code. |
| `tip` | Tip | Best practices, shortcuts, pro habits. |
| `warning` | Watch out | Dangerous or surprising behavior. |
| `note` | Note | Side information. |
| `info` | Good to know | Extra context. |
| `try` | Try it yourself | A concrete experiment: "Change X to Y and run again — what happens?" |
| `deep` | Deeper dive (optional) | Collapsed by default. Under-the-hood details for the curious. |

Use 3–7 callouts per lesson. Don't stack several callouts back-to-back without text between them.

### 3.5 Goals, summary, glossary

```text
:::goals
- Understand what a closure is
- Use closures to create private variables
:::

:::summary
- A **closure** is a function that remembers the variables from where it was created.
- Each call of a "factory" function creates a fresh, separate set of variables.
:::

:::glossary
- **Closure**: A function bundled together with the variables it can see from where it was created.
- **Lexical scope**: Scope decided by where code is written, not where it is called.
:::
```

- `goals` — 3–5 bullets, right after the intro.
- `summary` — 4–8 bullets in the final "Recap" step. Each bullet must be a **standalone fact** (it appears in the Cheat Sheet without the lesson around it). Include tiny code where it helps.
- `glossary` — 2–6 genuinely new terms, defined in plain words a 12-year-old would understand. Don't repeat terms that earlier lessons defined.

### 3.6 Quizzes

````text
:::quiz
What does this print?

```js
let a = 5;
a = a + 1;
console.log(a);
```

- [ ] 5
- [x] 6
- [ ] a + 1
---
`a` starts at `5`; `a + 1` is worked out (`6`) and stored back into `a`.
:::
````

- Question first (any Markdown, code blocks allowed but **not runnable** ones), then options as `- [ ]` / `- [x]` lines, then an optional `---` line and the **explanation** (always write one — explain why the right answer is right and, when useful, why a tempting wrong answer is wrong).
- More than one `[x]` makes it a "select all that apply" question; say so in the question.
- 3–4 options. Wrong options should be **plausible mistakes**, not jokes. Vary the position of the correct answer. Never use "all/none of the above".
- 2–4 quizzes per lesson, spread across the steps (each right after the idea it tests). Prefer "What does this code print?", "Which line has the bug?", "Which should you use when…?" over trivia.

### 3.7 Exercises (auto-graded coding challenges)

````text
:::exercise Make it shout
Write a function `shout(text)` that returns the text in UPPERCASE with `"!"` added to the end.

Example: `shout("hello")` → `"HELLO!"`

```js starter
function shout(text) {
  // your code here
}
```

```js solution
function shout(text) {
  return text.toUpperCase() + "!";
}
```

```js tests
test("shout('hello') returns 'HELLO!'", () => {
  expect(shout("hello")).toBe("HELLO!");
});
test("works with mixed case: shout('Hey You') returns 'HEY YOU!'", () => {
  expect(shout("Hey You")).toBe("HEY YOU!");
});
test("returns a value (doesn't just log it)", () => {
  expect(shout("a")).toBeDefined();
});
```

hint: Strings have a `.toUpperCase()` method.
hint: Use `+` to glue `"!"` onto the end, and don't forget `return`.
:::
````

Parts:

- **Title** after `:::exercise` (short, fun, action-y).
- **Instructions**: the text outside the code blocks. Be crystal clear: what to create (exact names!), what input → what output, with at least one concrete example. Numbered steps help for multi-part tasks.
- ` ```js starter ` — what the learner starts with. Provide the function signature / given variables and `// your code here` comments. It must **not** already pass the tests, and must not have syntax errors.
- ` ```js solution ` — a clean, idiomatic solution using **only concepts taught so far**. It must pass all tests (the checker verifies this).
- ` ```js tests ` — Jest-style tests (API below). 3–6 tests, including an edge case or two. **Test names are shown to the learner**, so write them as plain-English expectations, e.g. `"sum([1, 2, 3]) returns 6"`.
- `hint:` lines — 2–3 hints, from gentle nudge → almost the answer.
- For a **web page exercise**, make the starter and solution ` ```html starter ` / ` ```html solution ` (tests stay ` ```js tests `).

Place exercises in a `## Practice time` step near the end (1–3 exercises, easy → harder), or right after the step they practice. Every lesson with code should have **at least 2 exercises** (concept-only lessons like "What is JavaScript" or "What to learn next" may have 1).

#### Test API

How tests run: the test code is loaded **first**, then the learner's code runs in the **same scope**, then every `test()` runs. So tests can use the learner's top-level functions and variables (including `let`/`const`) by name.

- **Never declare variables, functions or classes at the top level of a tests block** (the checker rejects it) — they could clash with the learner's names. Put everything inside the `test()` callbacks.
- `test(name, fn)` — `fn` may be `async`.
- `expect(value)` matchers: `toBe`, `toEqual` (deep equality for arrays/objects), `toBeTruthy`, `toBeFalsy`, `toBeNull`, `toBeUndefined`, `toBeDefined`, `toBeNaN`, `toBeGreaterThan`, `toBeGreaterThanOrEqual`, `toBeLessThan`, `toBeLessThanOrEqual`, `toBeCloseTo(n, digits=2)`, `toContain` (array item or substring), `toContainEqual`, `toHaveLength`, `toMatch(regex|string)`, `toBeInstanceOf(Class)`, `toHaveProperty("a.b", value?)`, `toBeTypeOf("string")`, `toThrow(msg|regex|ErrorClass?)` (pass a function: `expect(() => fn()).toThrow()`). Every matcher works with `.not`, e.g. `expect(x).not.toBe(3)`.
- Promises: `await expect(promise).resolves.toBe(5)`, `await expect(promise).rejects.toThrow("bad")`.
- `$logs` — array of strings, one per `console.log/info/warn/error` call, with the arguments joined by a space and formatted like the console (see table above). E.g. `console.log("Total:", 5)` → `"Total: 5"`. Use `toEqual([...])` for exact output or `toContain("...")` for one line.
- `$code` — the learner's source code as a string. Use sparingly to check they used a technique: `expect($code).toMatch(/for\s*\(/)`. Name such tests clearly ("uses a for loop").
- `$wait(ms)` — returns a promise that resolves after `ms` milliseconds (for timer/async exercises): `await $wait(300); expect($logs).toContain("done");`
- Web page exercises only: `$click("#btn")`, `$type("#name", "Sam")` (sets value + fires input/change), `$submit("form")`, plus the normal `document.querySelector(...)`. Tests run after the page has loaded.
- If the learner hasn't defined something, the test simply fails with a friendly "X is not defined" message — that's fine.

Before functions are taught (modules 1–4) exercises can't ask for functions. Instead give variables in the starter and check results with variables and `$logs`:

```js tests
test("total is 60", () => {
  expect(total).toBe(60);
});
test("prints the total", () => {
  expect($logs).toContain("60");
});
```

## 4. The lesson recipe

```text
---  front-matter  ---
Hook: 2–4 sentences — why this matters, in real-life terms.
:::goals …
## Step: the problem / the big idea         ← analogy here
## Step: the basic syntax                   ← anatomy table or labelled example + runnable example + quiz
## Step: going further / variations         ← runnable examples, :::try, quiz
## Step: real-world usage & common mistakes ← :::realworld, :::mistake, quiz
## (more steps as needed)
## Practice time                            ← 2–3 exercises, easy → harder
## Recap                                    ← :::summary + :::glossary + "Next up: [..](lesson:..)" line
```

- 5–9 steps per lesson. One clear idea per step. A step is short: roughly 120–350 words of prose plus code.
- For every new concept, cover: **What** (plain words) → **Why** (the problem it solves) → **How** (minimal syntax + runnable example) → **Where** (real-world use) → **Pitfalls** (common mistakes) → **Check** (quiz/exercise).
- Build understanding gradually: simplest case first, then variations, then edge cases.
- When showing a tricky flow (loops, recursion, reduce, event loop), include a **step-by-step trace table** showing how values change.
- End with "Next up: [Lesson title](lesson:next-id) — one sentence teaser." (Last lesson of a module links to the first lesson of the next module.)

## 5. Writing style

- Friendly, encouraging, conversational. Talk to the learner as "you". Celebrate progress lightly ("Nice — you just wrote your first loop!").
- **Short sentences. Simple words.** Explain every technical term the first time (and add it to the glossary).
- Never say "simply", "just", "obviously", "easy", "trivial" about the material — it makes stuck learners feel bad.
- Concrete before abstract: show a tiny example, *then* name the concept.
- Use analogies from everyday life (kitchens, boxes, mail, shops, games, phones). Keep them accurate — say where the analogy breaks if it matters.
- Mention real products to show relevance (Netflix, Instagram, Google Maps, Spotify, Amazon, WhatsApp, games).
- Avoid walls of text: use lists, tables, bold key phrases and code.
- Emoji: occasional is fine (✅ ❌ 💡), don't overdo it.
- Be technically **correct**. Simplify, but never teach something false. If simplifying, add "(that's mostly true — the Deeper dive below has the full story)".

## 6. Code style (in all examples, starters and solutions)

- 2-space indentation, semicolons, **double quotes** for strings, template literals once taught.
- `const` by default, `let` when reassigned. **Never `var`** except when teaching `var` itself.
- camelCase names; descriptive. Functions are verbs (`calculateTotal`), booleans read like questions (`isActive`).
- Strict equality `===` / `!==` (after it's taught; before then avoid comparisons in examples).
- Prefer modern syntax once taught (arrow functions, destructuring, spread, `?.`, `??`).
- Only use features the learner has seen (check the curriculum).

## 7. Quality checklist (go through it for EVERY lesson)

- [ ] Front-matter id matches the curriculum; title/subtitle/minutes filled.
- [ ] Hook + `:::goals` + 5–9 steps + `## Practice time` + `## Recap` with `:::summary`, `:::glossary`, and a "Next up" link.
- [ ] At least one `:::analogy` and one `:::realworld`; at least one `:::mistake` when relevant.
- [ ] 4+ runnable examples, every one runs cleanly (or is marked `error`).
- [ ] 2–4 quizzes with explanations, placed right after the idea they test.
- [ ] 2–3 exercises with clear instructions + example, a starter that doesn't pass, a correct solution, 3–6 readable tests, 2–3 hints.
- [ ] Uses only concepts already taught; every new term explained.
- [ ] `python tools/build.py --check <module-number>` → **RESULT: all good ✔** (no errors; fix warnings where reasonable).

## 8. Checking your work

```bash
python tools/build.py --lint 05          # fast: structure/format errors for module 05 only
python tools/build.py --check 05         # structure + runs every example & exercise in a headless browser
python tools/build.py --check 05 10      # several modules
```

The checker reports `file:line` for every problem: runnable examples that throw, exercise solutions that fail their own tests, starters that already pass, quizzes without a correct answer, unknown lesson links, etc. Fix everything until it prints `RESULT: all good ✔`.

Do **not** run `python tools/build.py` without arguments and do not edit files outside your assigned module folders.
