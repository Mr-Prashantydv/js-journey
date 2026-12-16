---
id: modules
title: "Modules: import & export"
subtitle: Split your code into tidy, reusable files
minutes: 25
---

Real apps are big. The code behind Instagram, VS Code or Google Docs runs to hundreds of thousands of lines — sometimes millions. Imagine all of that in **one** file: impossible to find anything, and every variable name would clash with every other. **Modules** solve this. They let you split code into small files that each do one job, share exactly what they choose to share, and keep everything else private. Every modern JavaScript project is built this way.

:::goals
- Explain why real projects split code into modules
- Share code with named exports and default exports
- Import code, rename imports and use namespace imports
- Use modules in the browser with `<script type="module">`
- Load code on demand with dynamic `import()` and recognize how real projects are organized
:::

## Why split code into files?

Before modules existed, people split code into several files and loaded them with several `<script>` tags:

```html
<script src="utils.js"></script>
<script src="cart.js"></script>
<script src="app.js"></script>
```

This caused real headaches:

- **Everything was global.** All three files shared one big global scope. If `utils.js` and `cart.js` both had a variable called `total`, one would silently overwrite the other (or, with `let`/`const`, the second file would crash with "Identifier 'total' has already been declared").
- **Order mattered, invisibly.** If `app.js` used a function from `cart.js`, the tags had to be in exactly the right order — and nothing in the code said so.
- **No privacy.** Every helper in every file could be used (and broken) by every other file.

A **module** fixes all three. A module is **a file with its own private scope**. Nothing inside it is visible to other files *unless the module explicitly exports it*. And a file that needs something must explicitly *import* it, so you can always see where everything comes from.

:::analogy
Think of a **kitchen with labeled drawers**. Each drawer (module) holds one kind of thing: cutlery, spices, baking tools. You don't dump everything on one counter. When you're baking, you open the baking drawer and take out exactly what you need.

- `export` = putting a tool in the drawer's front tray, so others can take it.
- `import` = going to a specific drawer and taking a specific tool.
- Everything not in the front tray stays private inside the drawer.
:::

**A note about the examples in this lesson:** the code editors in this course run **one file at a time**, so they can't load other files. That's why most examples here are shown as normal code blocks, with the file name in a comment like `// 📄 math.js`. Where possible, we'll **simulate** the idea with runnable code — and in the next lessons you'll set up real tools on your own computer to run multi-file projects.

## Named exports and imports

To share something from a module, put `export` in front of it. These are called **named exports**, because each one is shared under its own name:

```js
// 📄 math.js
export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}

function roundTo2(value) {
  // NOT exported: private to this file
  return Math.round(value * 100) / 100;
}

export function circleArea(radius) {
  return roundTo2(PI * radius * radius);
}
```

To use them in another file, **import** them by name inside curly braces:

```js
// 📄 main.js
import { add, circleArea } from "./math.js";

console.log(add(2, 3)); // 5
console.log(circleArea(2)); // 12.57
console.log(roundTo2(1.234)); // ❌ ReferenceError: roundTo2 is not defined
```

| Part | What it means |
| --- | --- |
| `export` | "Other files may use this." |
| `import { add, circleArea }` | "From that module, give me these exact names." The names must **match** the exports (capitalization included). |
| `from "./math.js"` | Where the module is. `./` means "in the same folder"; `../` means "one folder up". In the browser, include the `.js` extension. |

You can also write all exports in one list at the bottom of the file — it does exactly the same thing:

```js
// 📄 math.js
const PI = 3.14159;
function add(a, b) {
  return a + b;
}

export { PI, add };
```

`import { add } from "./math.js"` looks a lot like the [destructuring](lesson:destructuring) you already know. Here's a runnable simulation, using an object to play the role of "everything `math.js` exports":

```js run
// Pretend this object is everything that math.js exports
const mathModule = {
  PI: 3.14159,
  add(a, b) {
    return a + b;
  },
};

// import { add, PI } from "./math.js"  works a lot like:
const { add, PI } = mathModule;

console.log(add(2, 3)); // 5
console.log(PI); // 3.14159
```

It's a helpful way to picture it — but it's not identical. Real imports are **read-only** (you can't do `add = 5;` in `main.js`), and they're always connected to the original module rather than being copies.

:::quiz
`math.js` contains `export function add(a, b) { … }`. Which import works?

- [ ] `import add from "./math.js";`
- [ ] `import { Add } from "./math.js";`
- [x] `import { add } from "./math.js";`
- [ ] `import { add } from "math";`
---
Named exports are imported with curly braces and the **exact** name: `{ add }`. `{ Add }` fails because names are case-sensitive. Without braces you'd be asking for the *default* export (next step). And your own files need a path like `"./math.js"`, not a bare name.
:::

## Default exports

A module can also have **one** special export marked `default`. It's often used when a file is all about one main thing — one function, one class, one component:

```js
// 📄 formatPrice.js
export default function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
```

Import a default export **without** curly braces. Because there's only one default, you can give it **any name you like**:

```js
// 📄 main.js
import formatPrice from "./formatPrice.js";
import showMoney from "./formatPrice.js"; // same function, different local name

console.log(formatPrice(1999)); // $19.99
```

A module can have a default export **and** named exports at the same time. You'll often see this in React projects (especially older ones):

```js
import React, { useState, useEffect } from "react";
//     ↑ default     ↑ named exports
```

| | Named exports | Default export |
| --- | --- | --- |
| How many per file? | As many as you like | At most **one** |
| Export | `export function add() {}` | `export default function add() {}` |
| Import | `import { add } from "./math.js"` | `import add from "./math.js"` |
| Name when importing | Must match (or rename with `as`) | Any name you choose |

:::tip Many teams prefer named exports
With named exports, every file uses the **same** name for the same thing, so searching your project works and your editor can auto-complete imports. With defaults, one file might call it `formatPrice` and another `showMoney`. Defaults are still very common, especially for "one main thing per file" (like React components) — just know both styles.
:::

:::quiz
`Logo.js` ends with `export default function Logo() { … }`. Which import is correct?

- [ ] `import { Logo } from "./Logo.js";`
- [x] `import Logo from "./Logo.js";`
- [ ] `import default Logo from "./Logo.js";`
- [ ] `import * from "./Logo.js";`
---
Default exports are imported **without** curly braces: `import Logo from "./Logo.js";`. Curly braces ask for a *named* export called `Logo`, which doesn't exist here. The other two aren't valid syntax.
:::

## Renaming and namespace imports

### Renaming with as

What if two modules export the same name? Rename one when you import it with `as`:

```js
// 📄 main.js
import { format } from "./dates.js";
import { format as formatMoney } from "./money.js";

format(new Date()); // from dates.js
formatMoney(1999); // from money.js
```

You can rename on the export side too: `export { add as plus };`.

### Import everything as one object

`import * as name` collects **all** named exports into one object, called a **namespace**:

```js
// 📄 main.js
import * as math from "./math.js";

console.log(math.add(2, 3)); // 5
console.log(math.PI); // 3.14159
```

This is nice when you use many things from one module, and it makes it obvious where each one comes from (`math.add`). Our simulation shows both ideas:

```js run
const mathModule = {
  PI: 3.14159,
  add(a, b) {
    return a + b;
  },
};

// import { add as sum } from "./math.js"
const { add: sum } = mathModule;
console.log(sum(10, 5)); // 15

// import * as math from "./math.js"
const math = mathModule;
console.log(math.add(1, 2), math.PI); // 3 3.14159
```

### Re-exporting

Bigger projects often have an `index.js` file in a folder that gathers exports from several files, so others only need one import:

```js
// 📄 utils/index.js
export { formatPrice } from "./formatPrice.js";
export { formatDate } from "./formatDate.js";

// 📄 main.js
import { formatPrice, formatDate } from "./utils/index.js";
```

## Modules in the browser

To use `import` and `export` in a web page, load your main file with `type="module"`:

```html
<script type="module" src="main.js"></script>
```

The browser loads `main.js`, sees its `import` lines, loads those files too, and so on. You only need **one** script tag for the whole app. Module scripts behave a little differently from normal scripts:

| Module scripts… | Why it's good |
| --- | --- |
| Have their **own scope** — top-level variables are *not* global | No more name clashes between files |
| Always run in **strict mode** | Silent mistakes become clear errors |
| Are **deferred**: they run after the HTML has been read | `document.querySelector` finds your elements |
| Run only **once**, even if imported by ten files | Setup code doesn't repeat |

Here are two module scripts on one page. See how the second one can't see the first one's variable:

```html run
<p>Look at the console below 👇</p>

<script type="module">
  const secret = "I live in module 1";
  console.log(secret);
  window.sharedMessage = "Shared on purpose, through window";
</script>

<script type="module">
  console.log(typeof secret); // undefined — module 1's variables are private
  console.log(window.sharedMessage);
</script>
```

:::mistake Forgetting type="module"
Using `import` in a normal script tag fails immediately:

```html
<script src="main.js"></script>
<!-- ❌ SyntaxError: Cannot use import statement outside a module -->
```

Fix: `<script type="module" src="main.js"></script>`.
:::

There's one more surprise waiting for you when you try modules on your own computer for the first time:

:::warning Modules need a web server
If you double-click `index.html` to open it straight from your disk (the address starts with `file://`), the browser **blocks** module imports for security reasons. You need to serve your files from a small local web server. Easy options: the **Live Server** extension in VS Code, or a project tool like **Vite** (`npm create vite@latest`). You'll set these up in the next two lessons.
:::

:::quiz
Which statements about `<script type="module">` are true? (Select all that apply.)

- [x] Top-level variables in a module are not visible to other scripts
- [x] Module code runs in strict mode automatically
- [ ] A module runs again every time another file imports it
- [x] You can use `import` and `export` inside it
---
Modules have their own scope, are always strict, and are the only scripts where `import`/`export` work. A module runs only **once** — every file that imports it shares the same instance.
:::

## Dynamic import(): loading code on demand

Normal `import` statements go at the **top** of a file, and everything is loaded before your code starts. But some features are big and rarely used — a photo editor, a chart library, an emoji picker. Why make every visitor download them?

**Dynamic `import()`** loads a module **while the program is running**, only when you need it. It returns a **promise** (so you can `await` it) that gives you the module's exports as an object:

```js
// 📄 main.js
const button = document.querySelector("#show-chart");

button.addEventListener("click", async () => {
  const { drawChart } = await import("./chart.js"); // downloaded only now!
  drawChart(salesData);
});
```

Here's a runnable simulation, with a fake `import` that "downloads" a module after a short delay:

```js run
function fakeImport(path) {
  console.log(`Downloading ${path}...`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ drawChart: (data) => `📊 Chart of ${data.length} sales` });
    }, 300);
  });
}

async function onShowChartClick() {
  const { drawChart } = await fakeImport("./chart.js");
  console.log(drawChart([120, 90, 150]));
}

console.log("Page loaded fast — no chart code downloaded yet");
await onShowChartClick();
// Page loaded fast — no chart code downloaded yet
// Downloading ./chart.js...
// 📊 Chart of 3 sales
```

A module's **default** export arrives under the key `default`: `const module = await import("./confetti.js"); module.default();`.

:::realworld
Splitting an app so that pieces are loaded only when needed is called **code splitting**, and it's one of the main ways big sites stay fast. Online editors like Figma or Google Docs don't send you every tool at once. Frameworks use dynamic `import()` under the hood — for example, React's `lazy()` loads a page's code only when the user navigates to it, and build tools like Vite automatically turn each dynamic `import()` into a separate small file.
:::

## How real projects are organized

Here's what a small online-shop project might look like:

```text
my-shop/
├── index.html
├── package.json
└── src/
    ├── main.js              ← entry point: starts the app
    ├── api/
    │   └── products.js      ← talks to the server (fetch)
    ├── components/
    │   ├── cart.js          ← shows the cart on the page
    │   └── productCard.js   ← builds one product card
    └── utils/
        ├── formatPrice.js   ← small reusable helpers
        └── storage.js       ← localStorage helpers
```

Some principles you'll see in almost every project:

- **One job per file.** If you can't describe a file in one short sentence, it may be doing too much.
- **An entry point** (`main.js`) imports what it needs and starts the app.
- **Group by purpose**: code that talks to servers, code that builds the page, small helpers.
- **Packages** (code written by other people) are imported by name, without `./`: `import confetti from "canvas-confetti";`. To make that work you need **npm** and a build tool — that's the next lesson!

:::info Bundlers
Loading hundreds of small files one by one would make a site slow. So before publishing, tools called **bundlers** (like Vite, webpack or esbuild) follow all your `import`s and combine the files into a few optimized ones. You write tidy modules; your visitors download a compact bundle.
:::

### Before modules: the module pattern

Modules were added to JavaScript in 2015. Before that, developers used **closures** to get the same "private inside, shared outside" effect — the **module pattern** you met in [Design Patterns](lesson:design-patterns). It's a great way to *see* what a module does:

```js run
const counterModule = (() => {
  let count = 0; // private — like a variable that isn't exported

  function increment() {
    count++;
    return count;
  }

  function reset() {
    count = 0;
  }

  return { increment, reset }; // public — like the exports
})();

counterModule.increment();
console.log(counterModule.increment()); // 2
console.log(counterModule.count); // undefined — it's private!
```

## Practice time

Time to practice the ideas behind modules. These exercises run in a single file, so they focus on what modules *do*: hide details, share a public interface, and connect files with import statements.

:::exercise A cart module
Use the module pattern to build `cartModule`:

1. Inside, keep a **private** array of item names (it must not be reachable as `cartModule.items`).
2. Return (expose) three functions:
   - `addItem(name)` adds a name to the private array.
   - `getItems()` returns a **copy** of the array (so outside code can't change the real one).
   - `count()` returns how many items there are.

Example:

```js
cartModule.addItem("Apple");
cartModule.getItems(); // ["Apple"]
cartModule.count(); // 1
cartModule.items; // undefined
```

```js starter
const cartModule = (() => {
  // 1. a private array of items


  // 2. the three functions


  return {
    // 3. expose the three functions here
  };
})();
```

```js solution
const cartModule = (() => {
  const items = [];

  function addItem(name) {
    items.push(name);
  }

  function getItems() {
    return [...items];
  }

  function count() {
    return items.length;
  }

  return { addItem, getItems, count };
})();
```

```js tests
test("addItem adds an item and count() goes up by 1", () => {
  const before = cartModule.count();
  cartModule.addItem("Apple");
  expect(cartModule.count()).toBe(before + 1);
});
test("getItems() includes the added items", () => {
  cartModule.addItem("Bread");
  expect(cartModule.getItems()).toContain("Bread");
});
test("getItems() returns a copy: changing it doesn't change the cart", () => {
  const list = cartModule.getItems();
  list.push("Sneaky item");
  expect(cartModule.getItems()).not.toContain("Sneaky item");
});
test("the items array is private (cartModule.items is undefined)", () => {
  expect(cartModule.items).toBeUndefined();
});
```

hint: Inside the arrow function, create `const items = [];` — it's private because nothing outside can see it.
hint: `getItems()` can return a copy with spread: `return [...items];`
hint: At the end, `return { addItem, getItems, count };` (shorthand properties).
:::

:::exercise What kind of import is it?
Write a function `getImportKind(statement)` that looks at a line of code and returns:

- `"dynamic"` if it contains `import(` — check this **first**,
- `"namespace"` if it contains `* as`,
- `"named"` if it contains `{`,
- `"default"` otherwise.

Examples:

```js
getImportKind('import { add } from "./math.js";'); // "named"
getImportKind('import formatPrice from "./formatPrice.js";'); // "default"
getImportKind('import * as math from "./math.js";'); // "namespace"
getImportKind('const chart = await import("./chart.js");'); // "dynamic"
```

```js starter
function getImportKind(statement) {
  // your code here
}
```

```js solution
function getImportKind(statement) {
  if (statement.includes("import(")) {
    return "dynamic";
  }
  if (statement.includes("* as")) {
    return "namespace";
  }
  if (statement.includes("{")) {
    return "named";
  }
  return "default";
}
```

```js tests
test("a named import returns 'named'", () => {
  expect(getImportKind('import { add, PI } from "./math.js";')).toBe("named");
});
test("a default import returns 'default'", () => {
  expect(getImportKind('import formatPrice from "./formatPrice.js";')).toBe("default");
});
test("a namespace import returns 'namespace'", () => {
  expect(getImportKind('import * as math from "./math.js";')).toBe("namespace");
});
test("a dynamic import returns 'dynamic'", () => {
  expect(getImportKind('const chart = await import("./chart.js");')).toBe("dynamic");
});
test("a dynamic import with destructuring is still 'dynamic' (check it first!)", () => {
  expect(getImportKind('const { drawChart } = await import("./chart.js");')).toBe("dynamic");
});
```

hint: Strings have an `includes()` method: `statement.includes("* as")`.
hint: The order of your checks matters: `const { drawChart } = await import(...)` contains `{` too, so check for `import(` first.
:::

:::exercise Build an import statement
Code editors write import lines for you automatically. Let's build that feature! Write a function `buildImport(options)` that takes an object with:

- `from` — the module path (always given),
- `defaultName` — the name for the default import (optional),
- `names` — an array of named imports (optional, may be empty).

It returns the import statement as a string, exactly like these:

```js
buildImport({ names: ["add", "PI"], from: "./math.js" });
// 'import { add, PI } from "./math.js";'

buildImport({ defaultName: "formatPrice", from: "./formatPrice.js" });
// 'import formatPrice from "./formatPrice.js";'

buildImport({ defaultName: "React", names: ["useState"], from: "react" });
// 'import React, { useState } from "react";'
```

```js starter
function buildImport({ defaultName, names = [], from }) {
  // your code here
}
```

```js solution
function buildImport({ defaultName, names = [], from }) {
  const parts = [];
  if (defaultName) {
    parts.push(defaultName);
  }
  if (names.length > 0) {
    parts.push(`{ ${names.join(", ")} }`);
  }
  return `import ${parts.join(", ")} from "${from}";`;
}
```

```js tests
test("named imports: 'import { add, PI } from \"./math.js\";'", () => {
  expect(buildImport({ names: ["add", "PI"], from: "./math.js" })).toBe('import { add, PI } from "./math.js";');
});
test("one named import: 'import { add } from \"./math.js\";'", () => {
  expect(buildImport({ names: ["add"], from: "./math.js" })).toBe('import { add } from "./math.js";');
});
test("default import: 'import formatPrice from \"./formatPrice.js\";'", () => {
  expect(buildImport({ defaultName: "formatPrice", from: "./formatPrice.js" })).toBe('import formatPrice from "./formatPrice.js";');
});
test("default + named: 'import React, { useState } from \"react\";'", () => {
  expect(buildImport({ defaultName: "React", names: ["useState"], from: "react" })).toBe('import React, { useState } from "react";');
});
test("an empty names array is treated like no names", () => {
  expect(buildImport({ defaultName: "Logo", names: [], from: "./Logo.js" })).toBe('import Logo from "./Logo.js";');
});
```

hint: Collect the pieces in an array: the default name (if there is one), then the named part (if `names` isn't empty).
hint: The named part is built with `` `{ ${names.join(", ")} }` ``.
hint: Glue the pieces with `parts.join(", ")` and put them in a template literal: `` `import ${parts.join(", ")} from "${from}";` ``
:::

## Recap

:::summary
- A **module** is a file with its own private scope; nothing inside is visible to other files unless it's exported.
- Named exports: `export function add() {}` or `export { add, PI };` — import them with matching names in braces: `import { add, PI } from "./math.js";`.
- A module can have one **default export** (`export default …`), imported without braces under any name: `import formatPrice from "./formatPrice.js";`.
- Rename with `as` (`import { format as formatMoney } …`) and import everything as one object with `import * as math from "./math.js";`.
- In the browser, use `<script type="module" src="main.js">`; module scripts have their own scope, run in strict mode, are deferred, and run only once.
- Module imports don't work from `file://` pages — serve your files with a local web server (e.g. VS Code Live Server or Vite).
- Dynamic `import("./file.js")` returns a promise and loads code only when needed (code splitting).
- Real projects use one job per file, an entry point like `main.js`, and folders grouped by purpose; bundlers combine the files for production.
:::

:::glossary
- **Module**: A JavaScript file with its own scope that shares code through `export` and uses other code through `import`.
- **Named export**: A value exported under its own name, which must be imported using that same name (in braces).
- **Default export**: The single main value of a module, imported without braces under any name you choose.
- **Namespace import**: `import * as name from "…"`, which gathers all of a module's named exports into one object.
- **Dynamic import**: `import("…")`, which loads a module while the program runs and returns a promise.
- **Bundler**: A tool (like Vite or webpack) that combines many module files into a few optimized files for the browser.
:::

Next up: [Node.js & npm](lesson:node-npm) — run JavaScript outside the browser and tap into millions of free packages.
