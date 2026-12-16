---
id: node-npm
title: Node.js & npm
subtitle: JavaScript outside the browser, plus millions of free packages
minutes: 25
---

Until now, all your JavaScript has run inside a browser. But the very same language also runs the servers behind Netflix, PayPal and LinkedIn, powers the tools that build almost every modern website, and even runs desktop apps like VS Code. The thing that makes this possible is **Node.js**. And Node comes with **npm**, which gives you instant access to millions of free, ready-made code packages written by developers around the world. This lesson is your doorway into the professional JavaScript world.

:::goals
- Explain what Node.js is and how it differs from the browser
- Run JavaScript files and the REPL with Node
- Create a `package.json`, install packages and understand `node_modules`
- Use npm scripts and `npx`
- Read version numbers (semantic versioning) and know CommonJS `require` from ES `import`
:::

## What is Node.js?

Browsers have a **JavaScript engine** built in — the part that reads and runs your code. Chrome's engine is called **V8**. In 2009, a developer named Ryan Dahl took V8 out of the browser and wrapped it in a program you can run on any computer. He called it **Node.js** (or just "Node").

So Node is **JavaScript without a browser**. The language is exactly the same — variables, functions, classes, promises, everything you've learned. What changes is the **environment**: what's available around your code.

| | In the browser | In Node.js |
| --- | --- | --- |
| Where it runs | Inside a web page | On your computer or a server, started from a terminal |
| Has | `document`, the DOM, `localStorage`, `alert` | Reading/writing files, creating web servers, running other programs |
| Doesn't have | Access to your files (for your safety!) | `document`, `window` — there's no page |
| The same in both | `console`, `setTimeout`, `Promise`, `fetch`, `JSON`, `Math`, classes, modules… | ← same |

:::analogy
Think of JavaScript as a **chef**. In a restaurant kitchen (the browser), the chef has a stove, plates and a dining room full of guests (the web page). In a food factory (Node), the same chef has industrial ovens, a warehouse and delivery trucks (files, servers, networks) — but no dining room.

Same chef, same cooking skills. Different kitchen, different equipment.
:::

Code can check which "kitchen" it's in by looking for the equipment. Try it — this course's editor has no web page, a bit like Node:

```js run
function whereAmI() {
  if (typeof document !== "undefined") {
    return "a web page (browser)";
  }
  if (typeof process !== "undefined") {
    return "Node.js";
  }
  return "somewhere without a page (like this editor's sandbox)";
}

console.log(`Running in: ${whereAmI()}`);
// Running in: somewhere without a page (like this editor's sandbox)
```

(`process` is an object that only exists in Node. It holds information about the running program.)

:::realworld
Node.js is everywhere:

- **Servers and APIs**: Netflix, PayPal, LinkedIn, Uber and NASA have all used Node for parts of their back ends.
- **Developer tools**: the tools that build, test and format modern websites — Vite, webpack, ESLint, Prettier, TypeScript — are Node programs.
- **Desktop apps**: VS Code, Slack, Discord and Figma's desktop app are built with Electron, which combines Node with a browser engine.
- **Scripts**: small programs that rename 1,000 files, resize images or send reports every morning.
:::

:::quiz
Which of these can a Node.js program do that JavaScript in a normal web page **cannot**?

- [ ] Use `setTimeout` and promises
- [x] Read and write files anywhere on your computer
- [ ] Use classes and modules
- [ ] Change the text of a `<h1>` element with `document.querySelector`
---
Node can access the file system — a web page can't, for safety (imagine any website reading your documents!). Timers, promises, classes and modules work in **both**. And `document` only exists in browsers, because Node has no page.
:::

## Installing Node and running files

To use Node, install it on your computer:

1. Go to [nodejs.org](https://nodejs.org/) and download the **LTS** version ("Long-Term Support" — the stable one most people use).
2. Run the installer and accept the defaults. npm is installed automatically with it.
3. Open a **terminal** (on Windows: "Terminal" or "PowerShell"; on Mac: "Terminal"; or the built-in terminal in VS Code) and check that it worked:

```bash
node --version
npm --version
```

Each command prints a version number, like `v24.11.0` (your numbers will be different — that's fine).

### Running a file

Create a file called `hello.js`:

```js
// 📄 hello.js
const name = "Maya";
console.log(`Hello from Node, ${name}!`);
```

Then, in the terminal, in the same folder, run:

```bash
node hello.js
```

```text
Hello from Node, Maya!
```

That's it — no web page needed. The output appears right in the terminal.

### Passing information to a program

When you run `node greet.js Maya`, Node puts the words of the command into an array called `process.argv` ("argument values"). The first two items are the path to Node and the path to your file; your own words come after:

```js run
// In Node, process.argv holds the words of the command. Let's simulate it:
const argv = ["/usr/local/bin/node", "/home/maya/greet.js", "Maya"];

const name = argv[2] ?? "stranger";
console.log(`Hello, ${name}!`); // Hello, Maya!
```

### The REPL: a JavaScript playground in your terminal

Type `node` on its own and press <kbd>Enter</kbd>. You get a `>` prompt where you can type JavaScript and see results immediately — just like the browser console:

```text
$ node
> 2 + 3
5
> "hello".toUpperCase()
'HELLO'
> .exit
```

This is called the **REPL**: **R**ead your code, **E**valuate it, **P**rint the result, **L**oop back for more. Type `.exit` (or press <kbd>Ctrl</kbd> + <kbd>C</kbd> twice) to leave.

## npm and package.json

Imagine you need to format dates nicely, or make confetti fall when a user finishes a level. You *could* write that code yourself — or use a **package**: a folder of reusable code that someone else wrote, tested and shared for free.

**npm** (originally short for "Node Package Manager") is two things:

1. The **registry**: a giant online library of packages — millions of them, free to use.
2. The **`npm` command**: a tool on your computer that downloads packages and keeps track of them.

Every Node project has a file called **`package.json`** in its main folder. It's the project's ID card: its name, its version, the packages it needs, and handy commands. Create one with:

```bash
npm init -y
```

(`-y` means "yes to all the default answers".) A real `package.json` looks like this:

```json
{
  "name": "my-shop",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest"
  },
  "dependencies": {
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "vite": "^7.1.0",
    "vitest": "^3.2.0"
  }
}
```

| Field | What it means |
| --- | --- |
| `name`, `version` | The project's name and its own version number |
| `type` | `"module"` means "use `import`/`export` in this project" (more on this below) |
| `scripts` | Named shortcuts for terminal commands |
| `dependencies` | Packages the app needs to **run** (e.g. a date library) |
| `devDependencies` | Packages only needed while **developing** (build tools, test tools) |

It's just JSON — so you can read it with the `JSON.parse` you already know:

```js run
const packageText = `{
  "name": "my-shop",
  "version": "1.0.0",
  "dependencies": { "date-fns": "^4.1.0", "canvas-confetti": "^1.9.3" }
}`;

const pkg = JSON.parse(packageText);
const dependencyNames = Object.keys(pkg.dependencies);

console.log(pkg.name); // my-shop
console.log(dependencyNames); // ["date-fns", "canvas-confetti"]
console.log(`${pkg.name} needs ${dependencyNames.length} packages`); // my-shop needs 2 packages
```

## Installing packages

To add a package to your project, run `npm install` (or the short form `npm i`) with its name:

```bash
npm install date-fns
```

Three things happen:

1. npm downloads the package (and any packages *it* depends on) into a folder called **`node_modules`**.
2. It adds `"date-fns": "^4.1.0"` to `dependencies` in your `package.json`.
3. It writes **`package-lock.json`**, which records the **exact** version of every package installed, so everyone on your team gets identical copies.

:::analogy
`package.json` is like a **recipe's ingredient list**: short, readable, easy to share. `node_modules` is the **pantry** full of the actual ingredients — huge, and it can always be refilled from the list. When you share a recipe, you send the list, not your whole pantry. Anyone can run `npm install` to "go shopping" and fill their own pantry.
:::

Now you can import it in your code by its name — no `./` path needed:

```js
// 📄 main.js
import { format } from "date-fns";

console.log(format(new Date(), "dd MMMM yyyy")); // e.g. 16 October 2026
```

A few more commands you'll use all the time:

| Command | What it does |
| --- | --- |
| `npm install vite --save-dev` (or `-D`) | Installs a tool only needed during development, into `devDependencies` |
| `npm install` | Installs **everything** listed in `package.json` — run this after downloading someone's project |
| `npm uninstall date-fns` | Removes a package |
| `npx prettier --write .` | Runs a package's command **without** installing it permanently first |
| `npm create vite@latest` | Starts a brand-new project from a template (uses `npx` behind the scenes) |

:::mistake Committing or editing node_modules
`node_modules` can contain **tens of thousands** of files, even for a small project. Never share it or save it in Git — add it to a `.gitignore` file instead (you'll learn about Git in the next lesson). And never edit files inside `node_modules` by hand: the next `npm install` will silently overwrite your changes. Share `package.json` and `package-lock.json` instead — they're all anyone needs to rebuild `node_modules`.
:::

Installing a package takes one command — which makes it tempting to install one for everything. But each package comes with a responsibility:

:::realworld
Packages make developers incredibly productive — but every package is code written by a stranger that now runs in your app. In 2016, a developer removed a tiny 11-line package called `left-pad` from npm. Thousands of projects depended on it (often without knowing), and their builds broke worldwide within hours, including tools used by big companies. Professionals pick packages carefully: Is it popular and maintained? Do I really need it, or is it three lines I could write myself?
:::

:::quiz
You download a project from GitHub. It has a `package.json` and a `package-lock.json`, but no `node_modules` folder. What should you run first?

- [ ] Nothing — the project is broken without `node_modules`
- [x] `npm install`
- [ ] `npm init -y`
- [ ] `node package.json`
---
`npm install` reads `package.json` (and the exact versions in `package-lock.json`) and downloads everything the project needs into a fresh `node_modules`. Projects are shared **without** `node_modules` on purpose. `npm init -y` would create a *new* package.json, which isn't what you want.
:::

## npm scripts

The `scripts` section of `package.json` gives names to commands, so you don't have to remember long ones. Everyone on the team runs the same thing:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "start": "node server.js",
    "test": "vitest"
  }
}
```

Run a script with `npm run` plus its name:

```bash
npm run dev     # starts the development server
npm run build   # builds the final version of the site
```

Two scripts are so common they have shortcuts without `run`: **`npm start`** and **`npm test`**.

Scripts can use any tool installed in the project's `node_modules`, even though those tools aren't installed on your computer globally. That's why `"dev": "vite"` works: npm finds `vite` inside `node_modules` for you.

:::tip Your first command in a new project
When you join a project, open `package.json` and read the `scripts` section first. It tells you how to start, build and test the app — usually `npm install`, then `npm run dev`, is all you need.
:::

## Semantic versioning

Packages change over time, so every version gets a number like `4.1.0`. Almost all packages follow a system called **semantic versioning** (**semver** for short), where each of the three numbers has a meaning:

```text
   4  .  1  .  0
   │     │     └── PATCH: bug fixes only — should be safe to update
   │     └──────── MINOR: new features, but old code still works
   └────────────── MAJOR: breaking changes — your code may need updates!
```

So going from `4.1.0` to `4.1.1` fixes bugs, `4.1.0` to `4.2.0` adds features, and `4.1.0` to `5.0.0` means "read the upgrade guide first".

In `package.json`, version numbers often have a symbol in front. It tells npm which **newer** versions are okay to install:

| Written as | Means | Example: allows… |
| --- | --- | --- |
| `^4.1.0` (caret) | Same **major** version, anything at least this new | `4.1.0`, `4.1.7`, `4.9.0` — but not `5.0.0` |
| `~4.1.0` (tilde) | Same **major and minor**, only newer patches | `4.1.0`, `4.1.7` — but not `4.2.0` |
| `4.1.0` | Exactly this version | only `4.1.0` |

The caret `^` is what `npm install` writes by default. When you update your packages (with `npm update`), you can get newer bug fixes and features, but never a new major version that might break your code — as long as the package's authors follow semver. Until you update, `package-lock.json` keeps everyone on the exact same versions. (One special case: for versions starting with `0.`, like `^0.4.2`, the caret is stricter and only allows `0.4.x`, because before `1.0.0` *any* change might break things.)

Comparing versions correctly is trickier than it looks. Versions are text — and text is compared letter by letter, like words in a dictionary:

```js run
console.log("1.10.0" > "1.9.0"); // false 😱 — "1" comes before "9", like in a dictionary
console.log(10 > 9); // true — that's why we compare the numbers, not the text

const [major, minor, patch] = "1.10.0".split(".").map(Number);
console.log(major, minor, patch); // 1 10 0
```

:::quiz
Your `package.json` says `"chart-kit": "^2.3.1"`. Which versions may npm install? (Select all that apply.)

- [x] `2.3.5`
- [x] `2.9.0`
- [ ] `3.0.0`
- [ ] `2.3.0`
---
`^2.3.1` allows anything with the same major version (`2`) that is **at least** `2.3.1`. So `2.3.5` and `2.9.0` are fine. `3.0.0` is a new major version (possibly breaking), and `2.3.0` is *older* than `2.3.1`.
:::

## CommonJS vs ES modules

When Node was created in 2009, JavaScript didn't have `import`/`export` yet. So Node invented its own module system, called **CommonJS**, using `require` and `module.exports`. You'll see it in older projects, tutorials and Stack Overflow answers — so you need to recognize both:

```js
// CommonJS (older Node style)
// 📄 math.js
function add(a, b) {
  return a + b;
}
module.exports = { add };

// 📄 main.js
const { add } = require("./math.js");
```

```js
// ES modules (modern standard — the same as in the browser)
// 📄 math.js
export function add(a, b) {
  return a + b;
}

// 📄 main.js
import { add } from "./math.js";
```

| | CommonJS | ES modules |
| --- | --- | --- |
| Import | `const x = require("…")` | `import x from "…"` |
| Export | `module.exports = …` | `export …` |
| Works in browsers | ❌ | ✅ |
| Turned on by | Default for `.js` files in Node (and always for `.cjs` files) | `"type": "module"` in `package.json`, or `.mjs` files |

**For new code, use ES modules** — they're the official standard and work everywhere. Add `"type": "module"` to your `package.json`. (Recent Node versions will also notice `import`/`export` in a `.js` file and run it as an ES module anyway, but setting `"type"` makes your choice clear to Node and to other developers.)

### Node's built-in modules

Node comes with built-in modules for things browsers can't do. Import them with the `node:` prefix. Here's a complete web server in a few lines:

```js
// 📄 server.js
import { createServer } from "node:http";

const server = createServer((request, response) => {
  response.writeHead(200, { "Content-Type": "text/plain" });
  response.end("Hello from my very own server!");
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
```

Run `node server.js`, open `http://localhost:3000` in your browser, and your server answers! Other useful built-ins include `node:fs` (files), `node:path` (file paths) and `node:os` (information about the computer).

:::quiz
Which line is **CommonJS**?

- [ ] `import express from "express";`
- [x] `const express = require("express");`
- [ ] `export default express;`
- [ ] `import("express")`
---
`require(...)` is the CommonJS way to load a module. The other three are ES module syntax: a static import, a default export, and a dynamic import.
:::

## Practice time

Package managers do a lot of work with version numbers and `package.json` files. Let's build some of those features ourselves!

:::exercise Parse a version
Write a function `parseVersion(version)` that turns a version string into an object with **numbers**: `{ major, minor, patch }`.

`node --version` prints versions with a `v` in front (like `"v24.1.0"`), so if the string starts with `"v"`, ignore it.

Examples:

```js
parseVersion("2.14.3"); // { major: 2, minor: 14, patch: 3 }
parseVersion("v24.1.0"); // { major: 24, minor: 1, patch: 0 }
```

```js starter
function parseVersion(version) {
  // your code here
}
```

```js solution
function parseVersion(version) {
  const clean = version.startsWith("v") ? version.slice(1) : version;
  const [major, minor, patch] = clean.split(".").map(Number);
  return { major, minor, patch };
}
```

```js tests
test("parseVersion('2.14.3') returns { major: 2, minor: 14, patch: 3 }", () => {
  expect(parseVersion("2.14.3")).toEqual({ major: 2, minor: 14, patch: 3 });
});
test("the parts are numbers, not strings", () => {
  const result = parseVersion("1.0.12");
  expect(typeof result.major).toBe("number");
  expect(result.patch).toBe(12);
});
test("parseVersion('v24.1.0') ignores the 'v'", () => {
  expect(parseVersion("v24.1.0")).toEqual({ major: 24, minor: 1, patch: 0 });
});
test("parseVersion('0.0.1') works", () => {
  expect(parseVersion("0.0.1")).toEqual({ major: 0, minor: 0, patch: 1 });
});
```

hint: `"2.14.3".split(".")` gives `["2", "14", "3"]`. Add `.map(Number)` to turn them into numbers.
hint: Use array destructuring: `const [major, minor, patch] = ...;` then `return { major, minor, patch };`.
hint: For the `v`: `version.startsWith("v") ? version.slice(1) : version`.
:::

:::exercise Does the caret allow it?
Write a function `satisfiesCaret(version, range)` that returns `true` if npm would allow `version` for a caret range like `"^1.4.2"`, and `false` otherwise.

The rule (assume the major version is 1 or more):

- The **major** numbers must be equal, **and**
- `version` must be the same as or newer than the range's version.

Examples:

```js
satisfiesCaret("1.9.0", "^1.4.2"); // true
satisfiesCaret("1.4.1", "^1.4.2"); // false — older
satisfiesCaret("2.0.0", "^1.4.2"); // false — new major version
```

```js starter
function satisfiesCaret(version, range) {
  // your code here
}
```

```js solution
function satisfiesCaret(version, range) {
  const [major, minor, patch] = version.split(".").map(Number);
  const [baseMajor, baseMinor, basePatch] = range.slice(1).split(".").map(Number);

  if (major !== baseMajor) {
    return false;
  }
  if (minor !== baseMinor) {
    return minor > baseMinor;
  }
  return patch >= basePatch;
}
```

```js tests
test("satisfiesCaret('1.4.2', '^1.4.2') is true (the same version)", () => {
  expect(satisfiesCaret("1.4.2", "^1.4.2")).toBe(true);
});
test("satisfiesCaret('1.9.0', '^1.4.2') is true (newer minor)", () => {
  expect(satisfiesCaret("1.9.0", "^1.4.2")).toBe(true);
});
test("satisfiesCaret('1.10.0', '^1.9.3') is true (compares numbers, not text!)", () => {
  expect(satisfiesCaret("1.10.0", "^1.9.3")).toBe(true);
});
test("satisfiesCaret('2.0.0', '^1.4.2') is false (new major)", () => {
  expect(satisfiesCaret("2.0.0", "^1.4.2")).toBe(false);
});
test("satisfiesCaret('1.4.1', '^1.4.2') is false (older patch)", () => {
  expect(satisfiesCaret("1.4.1", "^1.4.2")).toBe(false);
});
test("satisfiesCaret('1.3.9', '^1.4.2') is false (older minor)", () => {
  expect(satisfiesCaret("1.3.9", "^1.4.2")).toBe(false);
});
```

hint: Remove the `^` with `range.slice(1)`, then split both versions into numbers with `.split(".").map(Number)`.
hint: If the majors differ, return `false`. If the minors differ, the version is allowed only if its minor is bigger.
hint: If major and minor are both equal, compare the patches: `return patch >= basePatch;`
:::

:::exercise List the npm commands
Write a function `getCommands(packageText)` that takes the **text** of a `package.json` file and returns an array with the terminal command for each script, in order:

- the `start` script → `"npm start"`,
- the `test` script → `"npm test"`,
- any other script → `"npm run <name>"`.

If the text isn't valid JSON, or there's no `scripts` section, return an empty array `[]`.

Example:

```js
getCommands('{"scripts": {"dev": "vite", "test": "vitest"}}');
// ["npm run dev", "npm test"]
```

```js starter
function getCommands(packageText) {
  // your code here
}
```

```js solution
function getCommands(packageText) {
  try {
    const pkg = JSON.parse(packageText);
    const names = Object.keys(pkg.scripts ?? {});
    return names.map((name) => {
      if (name === "start" || name === "test") {
        return `npm ${name}`;
      }
      return `npm run ${name}`;
    });
  } catch {
    return [];
  }
}
```

```js tests
test("returns ['npm run dev', 'npm test'] for dev and test scripts", () => {
  expect(getCommands('{"scripts": {"dev": "vite", "test": "vitest"}}')).toEqual(["npm run dev", "npm test"]);
});
test("start and test use the short form", () => {
  expect(getCommands('{"scripts": {"start": "node server.js", "test": "vitest"}}')).toEqual(["npm start", "npm test"]);
});
test("keeps the order of the scripts", () => {
  const text = '{"scripts": {"build": "vite build", "lint": "eslint .", "start": "node app.js"}}';
  expect(getCommands(text)).toEqual(["npm run build", "npm run lint", "npm start"]);
});
test("returns [] when there is no scripts section", () => {
  expect(getCommands('{"name": "tiny-app"}')).toEqual([]);
});
test("returns [] for invalid JSON", () => {
  expect(getCommands("{not json")).toEqual([]);
});
```

hint: Parse with `JSON.parse` inside a `try` block, and `return [];` in the `catch`.
hint: `Object.keys(pkg.scripts ?? {})` gives the script names (or an empty array when there are no scripts).
hint: Use `map` to turn each name into a command, with a special case for `"start"` and `"test"`.
:::

## Recap

:::summary
- **Node.js** runs JavaScript outside the browser, using Chrome's V8 engine. Same language; different environment: files, servers and `process` instead of `document` and the DOM.
- Run a file with `node file.js`; type `node` alone for the **REPL**, an interactive playground (leave with `.exit`).
- **npm** is both an online registry of packages and the `npm` command that installs them. Every project has a `package.json` (create one with `npm init -y`).
- `npm install name` downloads a package into `node_modules`, records it in `package.json` and pins exact versions in `package-lock.json`; `-D` saves it as a dev dependency.
- Share `package.json` and `package-lock.json`, never `node_modules` — anyone can recreate it with `npm install`.
- Scripts in `package.json` run with `npm run name`; `npm start` and `npm test` are shortcuts. `npx` runs a package's command without installing it permanently.
- **Semantic versioning**: `MAJOR.MINOR.PATCH` = breaking changes . new features . bug fixes. `^4.1.0` allows `4.x.x` from `4.1.0` up; `~4.1.0` allows only `4.1.x`.
- Node supports CommonJS (`require`, `module.exports`) and ES modules (`import`, `export`); use ES modules for new code with `"type": "module"`.
:::

:::glossary
- **Node.js**: A program that runs JavaScript outside the browser, used for servers, tools and scripts.
- **Package**: A folder of reusable code, published so other developers can install and use it.
- **npm**: The package manager that comes with Node: an online registry of packages plus the `npm` command to install them.
- **Dependency**: A package your project needs, listed in `package.json`.
- **Semantic versioning**: A version-number system (`MAJOR.MINOR.PATCH`) where each number tells you what kind of change was made.
- **REPL**: An interactive prompt that Reads your code, Evaluates it, Prints the result and Loops back for more.
:::

Next up: [Your Developer Toolkit](lesson:dev-tools) — the editor, browser tools, Git and habits that professional developers use every day.
