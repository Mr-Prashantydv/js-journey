---
id: dev-tools
title: Your Developer Toolkit
subtitle: The tools professionals use every single day
minutes: 25
---

A carpenter isn't just someone who knows about wood — it's someone who knows their **tools**. The same is true for developers. Professionals spend their days in a code editor, the browser's DevTools, Git, and documentation. Learning these tools well will make you faster than learning any new syntax trick — and using them is a big part of what makes you "job-ready". This lesson is a guided tour of the toolkit you'll use for the rest of your career.

:::goals
- Set up VS Code with the most useful shortcuts and extensions
- Understand formatting (Prettier) and linting (ESLint) — and the difference
- Find your way around the browser DevTools panels
- Save and share your work with Git and GitHub
- Find answers efficiently: MDN, error searches, and AI assistants used wisely
:::

## VS Code: your code editor

You *could* write JavaScript in Notepad. But a proper **code editor** helps you at every keystroke. The most popular one by far is **Visual Studio Code** (VS Code) — free, made by Microsoft, and used by most web developers. Download it from [code.visualstudio.com](https://code.visualstudio.com/).

What a good editor gives you:

- **Syntax highlighting** — colors that make code easy to read.
- **IntelliSense** (smart autocomplete) — start typing `document.que…` and it suggests `querySelector`, with a short explanation.
- **Error squiggles** — red wavy lines under mistakes *before* you even run the code.
- **A built-in terminal** — run `node`, `npm` and `git` without leaving the editor.
- **Extensions** — add-ons for almost anything.

:::analogy
Think of your editor as a **workshop**. A bare table and a hammer let you build something. A real workshop — good lighting, every tool on the wall, measuring guides — lets you build better things, faster, with fewer mistakes. Spending an hour setting up your workshop pays off every day after.
:::

### Shortcuts worth learning first

| Action | Windows / Linux | Mac |
| --- | --- | --- |
| Open any file by name | <kbd>Ctrl</kbd> + <kbd>P</kbd> | <kbd>Cmd</kbd> + <kbd>P</kbd> |
| Command palette (search every command) | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> | <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> |
| Comment / uncomment line | <kbd>Ctrl</kbd> + <kbd>/</kbd> | <kbd>Cmd</kbd> + <kbd>/</kbd> |
| Move line up / down | <kbd>Alt</kbd> + <kbd>↑</kbd> / <kbd>↓</kbd> | <kbd>Option</kbd> + <kbd>↑</kbd> / <kbd>↓</kbd> |
| Select next match (edit many at once) | <kbd>Ctrl</kbd> + <kbd>D</kbd> | <kbd>Cmd</kbd> + <kbd>D</kbd> |
| Rename a variable everywhere | <kbd>F2</kbd> | <kbd>F2</kbd> |
| Go to where something is defined | <kbd>F12</kbd> | <kbd>F12</kbd> |
| Open the terminal | Menu **View → Terminal** | Menu **View → Terminal** |

(The terminal also has a shortcut on every system: <kbd>Ctrl</kbd> + <kbd>`` ` ``</kbd> — the backtick key, usually just below <kbd>Esc</kbd>.) Don't try to learn them all at once. Pick two this week, use them until they're automatic, then add two more.

### Extensions to install

- **Prettier** — formats your code automatically (next step).
- **ESLint** — finds bugs and bad patterns as you type (the step after).
- **Live Server** — opens your HTML page with a local web server and reloads it every time you save. (Remember: modules need a server!)
- **Error Lens** (optional) — shows error messages right next to the line, instead of only as squiggles.

## Formatting with Prettier

**Formatting** is how code *looks*: indentation, spaces, line breaks, quotes, semicolons. JavaScript doesn't care — both of these run identically:

```js
function total(items){let sum=0
  for(const item of items){sum+=item.price*item.quantity}
      return sum}
```

```js
function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

But humans care a lot! The second version is far easier to read and to spot mistakes in.

**Prettier** is a tool that formats your code automatically, following consistent rules. You don't format anything by hand anymore — you write code however it comes out, save, and Prettier tidies it up instantly. To set it up in VS Code:

1. Install the **Prettier** extension.
2. Open Settings (<kbd>Ctrl</kbd> + <kbd>,</kbd> / <kbd>Cmd</kbd> + <kbd>,</kbd>), search for **Format On Save**, and tick it.
3. Search for **Default Formatter** and choose Prettier.

A project can include a `.prettierrc` file, so everyone on the team gets exactly the same formatting:

```json
{
  "semi": true,
  "singleQuote": false,
  "printWidth": 100
}
```

You can also format a whole project from the terminal with `npx prettier --write .`

:::realworld
Before automatic formatters, teams spent real time arguing in code reviews about tabs vs spaces or where to put braces. Today, most professional JavaScript projects simply use Prettier: the debates are over, every file looks the same, and reviews focus on what the code *does*. Many companies even run Prettier automatically before every change is saved to Git.
:::

## Linting with ESLint

A **linter** reads your code *without running it* and warns you about likely bugs and bad patterns. Think of it as a spell-checker and grammar-checker for code. The standard JavaScript linter is **ESLint**.

Here's some code with problems that would run without any error:

```js
var discount = 10;
let unusedTotal = 0;

function getPrice(price) {
  if (price == "0") {
    return 0;
  }
  return price - discount;
  console.log("done");
}
```

And here's the kind of report ESLint gives you (and shows as squiggles in VS Code):

```text
  1:1   error  Unexpected var, use let or const instead          no-var
  2:5   error  'unusedTotal' is assigned a value but never used  no-unused-vars
  4:10  error  'getPrice' is defined but never used              no-unused-vars
  5:13  error  Expected '===' and instead saw '=='               eqeqeq
  9:3   error  Unreachable code                                  no-unreachable
```

Each line gives the **position** (line:column), the **problem**, and the **rule name** — search the rule name to learn why it matters. Set it up in a project with:

```bash
npm init @eslint/config@latest
npx eslint .
```

At its heart, a linter is a list of rules, each checking the code for one pattern. Here's a tiny linter with two rules, to see the idea:

```js run
const rules = [
  { test: (line) => /\bvar\s/.test(line), message: "Use let or const instead of var" },
  { test: (line) => /[^=!]==[^=]/.test(line), message: "Use === instead of ==" },
];

function lint(code) {
  code.split("\n").forEach((line, index) => {
    for (const rule of rules) {
      if (rule.test(line)) {
        console.log(`Line ${index + 1}: ${rule.message}`);
      }
    }
  });
}

lint(`var total = 0;
if (total == "0") {
  console.log("zero");
}`);
// Line 1: Use let or const instead of var
// Line 2: Use === instead of ==
```

(Real linters are much smarter: they understand the code's structure instead of matching text — but the idea is the same.)

| | Prettier (formatter) | ESLint (linter) |
| --- | --- | --- |
| Cares about | How code **looks** | Whether code is likely **wrong** |
| Example | Adds missing semicolons, fixes indentation | Unused variables, `==`, unreachable code |
| Changes code? | Yes, rewrites the layout | Mostly only warns (can auto-fix some rules) |

Most projects use **both**.

:::quiz
Which tool would warn you that you created a variable and never used it?

- [ ] Prettier
- [x] ESLint
- [ ] The Network panel
- [ ] Git
---
An unused variable is a possible **bug** (maybe you meant to use it!), which is a linter's job — ESLint's `no-unused-vars` rule. Prettier only changes how code *looks*, not whether it makes sense.
:::

## A tour of the browser DevTools

Every modern browser has developer tools built in. Open them with <kbd>F12</kbd> or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>I</kbd> (<kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd> on Mac), or right-click anything on a page and choose **Inspect**. These are the panels you'll use most (names from Chrome and Edge; Firefox's are very similar):

| Panel | What it's for |
| --- | --- |
| **Elements** | See the live HTML (the DOM) and CSS. Edit text, attributes and styles directly to try ideas. |
| **Console** | See logs and errors, and run JavaScript on the current page. |
| **Sources** | Read the page's code, set breakpoints and step through it (from the Debugging lesson). |
| **Network** | Every request the page makes: files, images, `fetch` calls — with status codes, timing and the exact data sent back. |
| **Application** | Stored data: `localStorage`, `sessionStorage`, cookies. View, edit and delete it. |
| **Performance** / **Lighthouse** | Find what makes a page slow; get a report on speed, accessibility and best practices. |

Some favorite tricks:

- The **device toolbar** (the phone/tablet icon) shows how your page looks on a phone.
- In the **Network** panel, the throttling menu can simulate a slow connection, so you can test your loading spinners.
- In the **Console**, `$0` means "the element I last selected in the Elements panel".

The previews in this course are real web pages, so DevTools works on them too:

```html run
<h2 id="title">Hello, DevTools!</h2>
<button id="btn">Click me</button>

<script>
  const button = document.querySelector("#btn");
  button.addEventListener("click", () => {
    document.querySelector("#title").textContent = "You clicked!";
    console.log("Button clicked at", new Date().toLocaleTimeString());
  });
</script>
```

:::try
Right-click the "Hello, DevTools!" heading in the preview and choose **Inspect**. The Elements panel opens with the `<h2>` highlighted. Now click the button and watch the heading's text change in the Elements panel (it flashes). Double-click the text in the Elements panel and type something new — the page updates instantly. (Nothing is saved: refresh, and it's gone.)
:::

:::quiz
Your app shows "Loading…" forever and the user list never appears. Which DevTools panel helps most to see whether the data request failed?

- [ ] Elements
- [x] Network
- [ ] Application
- [ ] Lighthouse
---
The **Network** panel lists every request with its status code (like `404` or `500`), how long it took, and the exact response. If the request failed or returned something unexpected, you'll see it there. The Console may show an error too, but Network shows the full picture.
:::

## Git: saving your progress

**Git** is a **version control system**: a tool that records snapshots of your project over time. Each snapshot is called a **commit**. With Git you can see exactly what changed and when, undo mistakes, and try risky ideas safely.

:::analogy
Git works like **save points in a video game**. Before the boss fight, you save. If things go terribly wrong, you load the save and try again — instead of starting the whole game over. Each commit is a save point with a short note about what you did.
:::

Install Git from [git-scm.com](https://git-scm.com/), then tell it who you are (once per computer):

```bash
git config --global user.name "Maya Lopez"
git config --global user.email "maya@example.com"
```

The everyday workflow looks like this:

```bash
git init                         # 1. start tracking this folder (once per project)
git status                       # 2. what changed since the last commit?
git add .                        # 3. choose the changes to include ("stage" them)
git commit -m "Add cart total"   # 4. save the snapshot with a message
git log --oneline                # see the list of commits
```

Step 3 might seem odd: why "add" before "commit"? Git has a **staging area** — like packing a box before shipping it. You put in exactly the changes that belong together (`git add`), then seal and label the box (`git commit`).

Here's a tiny simulation of what Git keeps: a list of snapshots, each with a message — so you can "travel back in time":

```js run
const history = [];

function commit(message, files) {
  history.push({ id: history.length + 1, message, files: [...files] });
}

commit("Create homepage", ["index.html"]);
commit("Add styles", ["index.html", "style.css"]);
commit("Add cart logic", ["index.html", "style.css", "cart.js"]);

for (const snapshot of history) {
  console.log(`#${snapshot.id} ${snapshot.message} — files: ${snapshot.files.length}`);
}
// #1 Create homepage — files: 1
// #2 Add styles — files: 2
// #3 Add cart logic — files: 3

console.log(history[1].files); // ["index.html", "style.css"]
```

(Real Git gives each commit a unique ID like `a1b2c3d` and stores the full content of every file, very efficiently.)

### Two more essentials

- A **`.gitignore`** file lists things Git should never save. For JavaScript projects, the first line is almost always `node_modules/`.
- **Branches** let you work on a new feature without touching the main version: `git switch -c dark-mode` creates a branch and moves you onto it. When the feature works, you merge it back.

:::tip Write good commit messages
A commit message should say **what** the change does, in a short, present-tense sentence: `Add dark mode toggle`, `Fix total when cart is empty`. Many teams also use a prefix like `feat:` (new feature) or `fix:` (bug fix): `fix: show 0 for an empty cart`. Messages like `stuff` or `asdf` are useless when you're searching history six months later.
:::

## GitHub: sharing and collaborating

Git works on your own computer. **GitHub** is a website that stores Git projects (called **repositories**, or "repos") online. It's where you back up your code, share it, and work with others. (GitLab and Bitbucket are popular alternatives.)

First create an empty repository on [github.com](https://github.com/), then connect your project to it:

```bash
git branch -M main         # name your main branch "main" (GitHub's default name)
git remote add origin https://github.com/maya/my-shop.git   # connect to GitHub (once)
git push -u origin main    # upload your commits
git pull                   # download commits others made
git clone https://github.com/someone/cool-project.git       # copy a project to your computer
```

| Command | Direction | Meaning |
| --- | --- | --- |
| `git commit` | stays on your computer | Save a snapshot locally |
| `git push` | your computer → GitHub | Upload your commits |
| `git pull` | GitHub → your computer | Download new commits |
| `git clone` | GitHub → your computer | Copy a whole project for the first time |

:::realworld
GitHub is the center of the software world: almost every open-source project you've heard of — React, VS Code, Node.js itself — lives there. Companies use it (or similar tools) for **pull requests**: you propose a change, teammates review it line by line and comment, and it's merged only when approved. For you, a GitHub profile full of projects is also your **portfolio** — many employers look at it. And with **GitHub Pages** you can publish a website for free, straight from a repository.
:::

:::quiz
You made a commit on your laptop. Why can't your teammate see it on GitHub yet?

- [ ] Commits only appear on GitHub after 24 hours
- [x] You haven't run `git push`, so the commit only exists on your computer
- [ ] Your teammate needs to run `git commit`
- [ ] You need to run `git init` again
---
`git commit` saves the snapshot **locally**. `git push` uploads your commits to GitHub. After that, your teammate can get them with `git pull`.
:::

## Finding answers

Nobody remembers everything. Professional developers look things up **constantly** — the skill is knowing *where* and *how*.

### MDN: the JavaScript reference

[MDN Web Docs](https://developer.mozilla.org/) is the most trusted reference for JavaScript, HTML and CSS. Search for something like "MDN array push" and each page has the same useful sections: **Syntax**, **Parameters**, **Return value**, **Examples**, and **Browser compatibility**. The "Return value" section alone prevents many bugs:

```js run
const cart = ["apple"];
const result = cart.push("bread");

console.log(result); // 2 — push returns the new LENGTH, not the array!
console.log(cart); // ["apple", "bread"]
```

For longer explanations, [javascript.info](https://javascript.info/) is an excellent free tutorial.

### Searching for errors

When you get an error you don't understand, search for it — but search **smart**:

- Copy the **general part** of the message and leave out your own names: search `Cannot read properties of undefined reading` rather than `cartTotal undefined line 42`.
- Add `javascript` (or the tool's name, like `react` or `npm`).
- On sites like Stack Overflow, check the **date** of the answer — JavaScript has changed a lot, and a 2012 answer may be outdated.

### Using AI assistants wisely

AI assistants (like ChatGPT, Claude or GitHub Copilot) can be fantastic learning partners: they explain error messages, describe concepts in different ways, and review your code. But use them like a smart friend, not like an oracle:

- ✅ **Try first yourself**, then ask. Struggling a little is how learning sticks.
- ✅ Ask it to **explain**, not just to give answers: "Why does this return `undefined`?"
- ✅ **Understand every line** before you use code it gives you — you're responsible for it.
- ✅ **Verify**: AI can sound confident and still be wrong, or suggest outdated code. Test it and check MDN.
- ❌ **Never paste secrets** — passwords, API keys, private company code — into an AI tool or any website.

:::mistake Copying code you don't understand
Pasting a solution from a website or an AI that "just works" feels like progress — until it breaks and you can't fix it, because you don't know how it works. If you use someone else's code, take two minutes to read it line by line. If there's a line you can't explain, look it up. That's how a copied solution turns into real knowledge.
:::

## Practice time

Let's build small versions of things your tools do for you every day.

:::exercise Make a search query
Write a function `buildSearchQuery(errorText)` that turns an error message into a good search query:

1. Remove every part in parentheses (including the space before it) — those usually contain your own names.
2. Trim extra spaces from the start and end.
3. Put `"javascript "` in front.

Examples:

```js
buildSearchQuery("TypeError: Cannot read properties of undefined (reading 'cartTotal')");
// "javascript TypeError: Cannot read properties of undefined"

buildSearchQuery("ReferenceError: total is not defined");
// "javascript ReferenceError: total is not defined"
```

```js starter
function buildSearchQuery(errorText) {
  // your code here
}
```

```js solution
function buildSearchQuery(errorText) {
  const general = errorText.replace(/\s*\(.*?\)/g, "").trim();
  return `javascript ${general}`;
}
```

```js tests
test("removes the part in parentheses", () => {
  expect(buildSearchQuery("TypeError: Cannot read properties of undefined (reading 'cartTotal')")).toBe(
    "javascript TypeError: Cannot read properties of undefined"
  );
});
test("keeps a message without parentheses as it is", () => {
  expect(buildSearchQuery("ReferenceError: total is not defined")).toBe("javascript ReferenceError: total is not defined");
});
test("trims spaces at the start and end", () => {
  expect(buildSearchQuery("   SyntaxError: Unexpected end of input  ")).toBe("javascript SyntaxError: Unexpected end of input");
});
test("removes several parts in parentheses", () => {
  expect(buildSearchQuery("Error (in cart.js) at line 5 (column 3)")).toBe("javascript Error at line 5");
});
```

hint: The regular expression `/\s*\(.*?\)/g` matches optional spaces, then `(`, then as little as possible, then `)` — everywhere in the text.
hint: `errorText.replace(/\s*\(.*?\)/g, "")` removes the parts; then call `.trim()`.
hint: Finish with a template literal: `` `javascript ${general}` ``.
:::

:::exercise Commit message helper
Many teams use commit messages like `"feat: add dark mode"`. Write a function `makeCommitMessage(type, summary)` that:

1. Throws an `Error` with the message `"Unknown commit type: <type>"` if `type` isn't one of: `"feat"`, `"fix"`, `"docs"`, `"refactor"`, `"test"`.
2. Trims `summary`. If it's empty after trimming, throws an `Error` with the message `"Summary can't be empty"`.
3. If the trimmed summary is longer than 50 characters, cuts it to the first 47 characters and adds `"..."`.
4. Returns `"<type>: <summary>"`.

Examples:

```js
makeCommitMessage("feat", "add dark mode"); // "feat: add dark mode"
makeCommitMessage("fix", "  fix empty cart total  "); // "fix: fix empty cart total"
makeCommitMessage("feature", "add login"); // throws Error: Unknown commit type: feature
```

```js starter
function makeCommitMessage(type, summary) {
  const allowedTypes = ["feat", "fix", "docs", "refactor", "test"];
  // your code here
}
```

```js solution
function makeCommitMessage(type, summary) {
  const allowedTypes = ["feat", "fix", "docs", "refactor", "test"];
  if (!allowedTypes.includes(type)) {
    throw new Error(`Unknown commit type: ${type}`);
  }
  let text = summary.trim();
  if (text === "") {
    throw new Error("Summary can't be empty");
  }
  if (text.length > 50) {
    text = text.slice(0, 47) + "...";
  }
  return `${type}: ${text}`;
}
```

```js tests
test("makeCommitMessage('feat', 'add dark mode') returns 'feat: add dark mode'", () => {
  expect(makeCommitMessage("feat", "add dark mode")).toBe("feat: add dark mode");
});
test("trims the summary", () => {
  expect(makeCommitMessage("fix", "  fix empty cart total  ")).toBe("fix: fix empty cart total");
});
test("throws 'Unknown commit type: feature' for an unknown type", () => {
  expect(() => makeCommitMessage("feature", "add login")).toThrow("Unknown commit type: feature");
});
test("throws \"Summary can't be empty\" for a blank summary", () => {
  expect(() => makeCommitMessage("docs", "   ")).toThrow("Summary can't be empty");
});
test("shortens summaries longer than 50 characters to 47 + '...'", () => {
  const long = "a".repeat(60);
  expect(makeCommitMessage("docs", long)).toBe(`docs: ${"a".repeat(47)}...`);
});
test("keeps a summary of exactly 50 characters", () => {
  const exact = "b".repeat(50);
  expect(makeCommitMessage("test", exact)).toBe(`test: ${exact}`);
});
```

hint: Check the type first with `allowedTypes.includes(type)` and `throw new Error(...)` if it's not there.
hint: Use `let text = summary.trim();` so you can change `text` later when it's too long.
hint: To shorten: `text = text.slice(0, 47) + "...";` — only when `text.length > 50`.
:::

:::exercise Write a mini linter
Write a function `lintCode(code)` that checks code (a string with several lines) and returns an **array** of warnings. Check each line, in order, against two rules:

1. If the line matches `/\bvar\s/`, add `"Line <n>: Use let or const instead of var"`.
2. If the line matches `/[^=!]==[^=]/` (a loose `==`), add `"Line <n>: Use === instead of =="`.

`<n>` is the line number, starting at **1**. If a line breaks both rules, add the `var` warning first. Clean code returns `[]`.

(About the patterns: `\b` means "the edge of a word" (here, the start of one), so `/\bvar\s/` finds the word `var` followed by a space. `[^=!]` means "any character **except** `=` or `!`", so `/[^=!]==[^=]/` finds `==` that isn't part of `===` or `!==`.)

Example:

```js
lintCode(`var total = 0;
if (total == 0) {
  total = 1;
}`);
// ["Line 1: Use let or const instead of var", "Line 2: Use === instead of =="]
```

```js starter
function lintCode(code) {
  const warnings = [];
  // your code here
  return warnings;
}
```

```js solution
function lintCode(code) {
  const warnings = [];
  const lines = code.split("\n");
  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    if (/\bvar\s/.test(line)) {
      warnings.push(`Line ${lineNumber}: Use let or const instead of var`);
    }
    if (/[^=!]==[^=]/.test(line)) {
      warnings.push(`Line ${lineNumber}: Use === instead of ==`);
    }
  });
  return warnings;
}
```

```js tests
test("finds var on line 1 and == on line 2", () => {
  const code = "var total = 0;\nif (total == 0) {\n  total = 1;\n}";
  expect(lintCode(code)).toEqual(["Line 1: Use let or const instead of var", "Line 2: Use === instead of =="]);
});
test("clean code returns an empty array", () => {
  expect(lintCode("const price = 5;\nif (price === 5) {\n  console.log(price);\n}")).toEqual([]);
});
test("=== and !== are not flagged", () => {
  expect(lintCode("if (a === b && c !== d) {}")).toEqual([]);
});
test("a line breaking both rules gets two warnings, var first", () => {
  expect(lintCode("var same = a == b;")).toEqual([
    "Line 1: Use let or const instead of var",
    "Line 1: Use === instead of ==",
  ]);
});
test("counts line numbers correctly further down", () => {
  expect(lintCode("let a = 1;\nlet b = 2;\nvar c = 3;")).toEqual(["Line 3: Use let or const instead of var"]);
});
```

hint: Split the code into lines with `code.split("\n")`, then loop with `forEach((line, index) => { … })`.
hint: Line numbers start at 1, so use `index + 1`.
hint: A regular expression has a `test` method: `/\bvar\s/.test(line)` is `true` when the line contains `var` followed by a space.
:::

## Recap

:::summary
- **VS Code** is the most popular free code editor: syntax highlighting, IntelliSense autocomplete, error squiggles, a built-in terminal and extensions. Learn a few shortcuts at a time (start with <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + <kbd>P</kbd> and <kbd>F2</kbd>).
- **Prettier** formats code automatically (how it looks); turn on Format On Save. **ESLint** finds likely bugs and bad patterns (whether it's wrong). Most projects use both.
- Browser **DevTools** panels: Elements (HTML/CSS), Console (logs, run code), Sources (breakpoints), Network (requests, status codes), Application (storage).
- **Git** records snapshots (commits) of your project: `git init`, `git status`, `git add .`, `git commit -m "message"`, `git log`. Put `node_modules/` in `.gitignore`.
- **GitHub** stores repositories online: `git push` uploads commits, `git pull` downloads them, `git clone` copies a project. It's also your public portfolio.
- Look things up on **MDN** (check "Return value"!), search errors using their general part plus "javascript", and check the date of answers.
- Use AI assistants to explain and review — but try first, understand every line, verify the answers, and never paste secrets.
:::

:::glossary
- **Code editor**: A program for writing code, with features like highlighting, autocomplete and error hints (e.g. VS Code).
- **Formatter**: A tool, like Prettier, that automatically rewrites code's layout so it looks clean and consistent.
- **Linter**: A tool, like ESLint, that reads code without running it and warns about likely bugs and bad patterns.
- **Version control**: A system, like Git, that records the history of changes to your files so you can review or undo them.
- **Commit**: A saved snapshot of a project in Git, with a message describing the change.
- **Repository**: A project folder tracked by Git, including its whole history; often stored online on GitHub.
:::

Next up: [Where to Go From Here](lesson:whats-next) — you know JavaScript now. Let's map out the exciting paths ahead.
