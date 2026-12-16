---
id: try-catch
title: try, catch & finally
subtitle: Keep your program running when things go wrong
minutes: 22
---

Real programs live in a messy world. Users type nonsense into forms. Wi-Fi drops in the middle of a download. A saved file gets corrupted. A server sends back broken data. Without a safety net, **one** error stops your whole program — buttons stop working and the rest of your code never runs. `try...catch` is that safety net: it lets your program notice a problem, deal with it calmly, and keep going.

:::goals
- Understand what happens when an error is **thrown**
- Use `try` and `catch` to handle errors gracefully
- Read an error's `name`, `message` and `stack`
- Use `finally` for clean-up code that must always run
- Avoid the classic mistake of silently "swallowing" errors
:::

## When things go wrong

In [Errors Are Your Friends](lesson:reading-errors) you learned to read errors caused by mistakes in **your** code, like a typo. But even perfect code can run into problems it can't control. Here, a saved profile has been damaged (notice the missing age value):

```js run error
const savedData = '{"name": "Maya", "age": }'; // broken JSON

console.log("Loading your profile...");
const profile = JSON.parse(savedData); // 💥 SyntaxError
console.log("Welcome back!"); // never runs
```

When JavaScript hits a problem it can't handle, it **throws** an error. Throwing means: *"Stop everything right here — something is wrong!"* The line that failed doesn't finish, and **none of the lines after it run**. An error that has been thrown is also called an **exception** (because it's an *exceptional* situation).

If nothing handles the exception, the program stops. On a real website, that could mean the "Buy" button silently stops working — and the user has no idea why.

:::analogy
Think of a **trapeze artist** at the circus. Most of the time, every catch works. But sometimes a hand slips. Without a safety net, one slip ends the show. With a net below, the artist falls, bounces, climbs back up — and the show goes on.

`try...catch` is the safety net for your code. It doesn't stop errors from happening — it makes sure they don't end the show.
:::

## try and catch

Here's the same code, now with a safety net:

```js run
const savedData = '{"name": "Maya", "age": }'; // broken JSON

console.log("Loading your profile...");

try {
  const profile = JSON.parse(savedData);
  console.log(`Welcome back, ${profile.name}!`);
} catch (error) {
  console.log("Sorry, your saved profile is damaged. Starting fresh.");
}

console.log("The app is still running ✅");
// Loading your profile...
// Sorry, your saved profile is damaged. Starting fresh.
// The app is still running ✅
```

The error still happened — but this time the program **caught** it and carried on. Let's read the parts:

| Part | What it means |
| --- | --- |
| `try { … }` | "Try to run this code. It might fail." |
| `catch (error) { … }` | "If anything inside `try` throws, jump here instead of crashing." |
| `error` | A variable holding information about what went wrong. You can name it anything (`error`, `err` and `e` are common). |

The flow works like this:

| What happens in `try` | Rest of `try` | `catch` block | Code after |
| --- | --- | --- | --- |
| No error | runs fully ✅ | **skipped** | runs ✅ |
| An error is thrown | **skipped** from that line on | runs ✅ | runs ✅ |

So as soon as an error happens inside `try`, JavaScript **jumps straight to `catch`** — the remaining lines in `try` are skipped.

:::try
Fix the JSON in the example by changing it to `'{"name": "Maya", "age": 28}'` and run it again. Now the `catch` block is skipped completely, and you get a welcome message instead.
:::

:::quiz
What does this code print?

```js
try {
  console.log("A");
  JSON.parse("oops");
  console.log("B");
} catch (error) {
  console.log("C");
}
console.log("D");
```

- [ ] A B C D
- [ ] A B D
- [x] A C D
- [ ] A, then the program crashes
---
`"A"` prints, then `JSON.parse("oops")` throws (it isn't valid JSON). JavaScript jumps straight to `catch`, so `"B"` is **skipped**. `catch` prints `"C"`, and then the program continues normally and prints `"D"`.
:::

## The error object

The `catch` block receives an **error object** packed with useful information:

```js run
try {
  const user = null;
  console.log(user.name);
} catch (error) {
  console.log(error.name); // TypeError
  console.log(error.message); // Cannot read properties of null (reading 'name')
  console.log(error instanceof TypeError); // true
}
```

| Property | What it holds |
| --- | --- |
| `error.name` | The **type** of error, like `"TypeError"` or `"SyntaxError"` |
| `error.message` | A human-readable description of what went wrong |
| `error.stack` | A "breadcrumb trail" showing which functions were running when it happened, with file names and line numbers |

(The exact wording of `message` can differ between browsers — Firefox, for example, says `can't access property "name", user is null`. Don't write code that depends on the exact text.)

A `stack` looks something like this:

```text
TypeError: Cannot read properties of null (reading 'name')
    at showProfile (app.js:12:20)
    at handleClick (app.js:25:5)
```

It tells you **what** went wrong and **where** — here, line 12 of `app.js`, inside `showProfile`, which was called from `handleClick`. You'll learn to read these like a pro in [Debugging Like a Pro](lesson:debugging).

### Error types are classes

Remember the error types from earlier — `SyntaxError`, `ReferenceError`, `TypeError`? They're all **classes**, and they all inherit from one parent class: `Error`. (Yes, the inheritance you learned in the previous module!) That means you can use `instanceof` to react differently to different problems:

```js run
function readUserName(json) {
  try {
    const data = JSON.parse(json);
    return data.user.name;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return "The data isn't valid JSON";
    }
    return `Something else went wrong: ${error.name}`;
  }
}

console.log(readUserName('{"user": {"name": "Leo"}}')); // Leo
console.log(readUserName("not json")); // The data isn't valid JSON
console.log(readUserName("{}")); // Something else went wrong: TypeError
```

In the last call, the JSON is valid (`{}`), but `data.user` is `undefined`, so reading `.name` from it throws a `TypeError`.

:::quiz
Inside `catch (error)`, which property gives you the **type** of error, like `"SyntaxError"`?

- [ ] `error.message`
- [x] `error.name`
- [ ] `error.type`
- [ ] `error.stack`
---
`error.name` holds the type (`"SyntaxError"`, `"TypeError"`, …). `error.message` is the human-readable description, and `error.stack` is the trail of function calls. There's no `error.type` property — it would be `undefined`.
:::

## finally: code that always runs

Sometimes you need code to run **no matter what** — whether things worked or failed. That's what `finally` is for:

```js run
function loadSettings(json) {
  console.log("⏳ Showing loading spinner");
  try {
    const settings = JSON.parse(json);
    console.log("Loaded theme:", settings.theme);
  } catch (error) {
    console.log("Could not load settings");
  } finally {
    console.log("✅ Hiding loading spinner");
  }
}

loadSettings('{"theme": "dark"}');
// ⏳ Showing loading spinner
// Loaded theme: dark
// ✅ Hiding loading spinner

loadSettings("broken");
// ⏳ Showing loading spinner
// Could not load settings
// ✅ Hiding loading spinner
```

Without `finally`, you'd have to write "hide the spinner" twice — once in `try` and once in `catch` — and it's easy to forget one. A spinner that never disappears is a very common bug in real apps!

`finally` even runs when the `try` block uses `return`:

```js run
function checkStock(count) {
  try {
    if (count > 0) {
      return "In stock";
    }
    return "Sold out";
  } finally {
    console.log("Stock check done");
  }
}

console.log(checkStock(3));
// Stock check done
// In stock
```

The function *wants* to return `"In stock"`, but first it runs `finally`. Only then does the value come back and get printed.

:::realworld
`finally` is used for **clean-up**: anything that must happen whether an operation succeeded or failed.

- Hiding a loading spinner after trying to load data (Instagram's feed, a Netflix page).
- Re-enabling a "Submit" button that was disabled while a form was being sent, so people can't double-click and order twice.
- Closing a file or a database connection on a server, so it doesn't stay open forever.
:::

You can also write `try...finally` **without** a `catch`. Then the clean-up still runs, but the error isn't handled — it continues on and crashes the program (or is caught by a `try...catch` further out).

:::quiz
What does this print?

```js
try {
  console.log("Saving...");
} catch (error) {
  console.log("Failed!");
} finally {
  console.log("Done");
}
```

- [ ] Saving... Failed! Done
- [x] Saving... Done
- [ ] Saving...
- [ ] Done
---
Nothing in `try` throws, so `catch` is skipped. `finally` **always** runs, so `"Done"` is printed after `"Saving..."`.
:::

## Rules of thumb for try/catch

### Variables inside try stay inside try

`try` and `catch` are **blocks** (`{ }`), so `let` and `const` declared inside them only exist there — just like in an `if` block:

```js run error
try {
  const config = JSON.parse('{"debug": true}');
} catch (error) {
  console.log("Bad config");
}

console.log(config.debug); // ❌ ReferenceError: config is not defined
```

Fix: declare the variable **before** the `try` with `let` (often with a safe default), and assign it inside:

```js run
let config = { debug: false }; // a safe default

try {
  config = JSON.parse('{"debug": true}');
} catch (error) {
  console.log("Bad config, using the default");
}

console.log(config.debug); // true
```

### You can skip the error variable

If you don't need the error object, you can leave out `(error)` completely. This is called **optional catch binding**:

```js run
function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

console.log(isValidJson('{"ok": true}')); // true
console.log(isValidJson("{ok: true}")); // false — keys need double quotes in JSON
```

### Keep try blocks small

Wrap only the line (or few lines) that might fail. If you put 50 lines inside one `try`, you won't know *which* line caused the problem, and you might accidentally catch bugs you didn't expect.

:::warning What try/catch can't catch
- **Syntax errors in your own code.** If you forget a bracket, the code can't even start running — so the `try` never runs either.
- **Code that runs later.** Code scheduled to run in the future (like after a timer) runs after the `try...catch` around it has already finished. You'll learn how to handle those errors in the Async module.
:::

## Don't swallow errors

Here is one of the most harmful habits in programming — an **empty `catch`**:

```js
try {
  saveOrder(order);
} catch (error) {
  // 🤐 nothing here
}
```

This is called **swallowing** an error. The order wasn't saved — but the user isn't told, and the developers never find out. The app *looks* fine while it quietly loses data. Bugs like this can hide for months.

When you catch an error, do at least one useful thing with it:

1. **Tell the user** in friendly words what happened and what they can do.
2. **Log the details** for developers with `console.error(...)`, which prints the message in red in the browser console.
3. **Use a sensible fallback** — but only when that's truly okay for your app.

```js run
function loadCart(savedText) {
  try {
    return JSON.parse(savedText);
  } catch (error) {
    console.error("Could not read the saved cart:", error.message);
    return []; // fallback: start with an empty cart
  }
}

const cart = loadCart("[{broken");
console.log(cart); // []
```

The app keeps working with an empty cart, *and* a developer looking at the console can see exactly what went wrong.

:::realworld
Big apps like Gmail, Spotify or Slack show you a friendly "Oops, something went wrong — please try again" message, while sending the real error details (name, message, stack) to an **error-monitoring service** such as Sentry. Developers get an alert with the exact line that failed, often before users even report it.
:::

:::quiz
A function reads saved game data from text. Which `catch` block is the best choice?

- [ ] `catch (error) { }` — so the game never shows an error
- [x] `catch (error) { console.error("Save file damaged:", error.message); return newGame(); }`
- [ ] `catch (error) { console.log("error"); }` and then continue with the broken data
- [ ] Don't use `try` at all — corrupted save files are rare
---
The second option logs useful details for developers **and** gives the player a sensible fallback (a new game). An empty catch hides the problem, a vague `"error"` log doesn't help anyone, and "rare" problems still happen to real users every day.
:::

## Practice time

Your turn! These are all real patterns used in apps every day.

:::exercise Safe JSON parsing
Write a function `safeParse(text)` that:

- returns the parsed value if `text` is valid JSON,
- returns `null` if it isn't — without crashing.

Examples:

```js
safeParse('{"name": "Maya"}'); // { name: "Maya" }
safeParse("[1, 2, 3]"); // [1, 2, 3]
safeParse("{oops}"); // null
```

```js starter
function safeParse(text) {
  // your code here
}
```

```js solution
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
```

```js tests
test("safeParse('{\"name\": \"Maya\"}') returns { name: 'Maya' }", () => {
  expect(safeParse('{"name": "Maya"}')).toEqual({ name: "Maya" });
});
test("safeParse('[1, 2, 3]') returns [1, 2, 3]", () => {
  expect(safeParse("[1, 2, 3]")).toEqual([1, 2, 3]);
});
test("safeParse('{oops}') returns null", () => {
  expect(safeParse("{oops}")).toBeNull();
});
test("safeParse('') returns null (empty text isn't valid JSON)", () => {
  expect(safeParse("")).toBeNull();
});
test("never throws, even for bad input", () => {
  expect(() => safeParse("{{{")).not.toThrow();
});
```

hint: Put `return JSON.parse(text);` inside a `try` block.
hint: In the `catch` block, `return null;`. You don't need the error variable, so `catch { … }` is fine.
:::

:::exercise Settings with defaults
Write a function `loadSettings(json)` that returns a settings object:

- The defaults are `{ theme: "light", fontSize: 16 }`.
- If `json` is valid, return the defaults **merged** with the parsed settings (parsed values win). For example, `'{"theme": "dark"}'` gives `{ theme: "dark", fontSize: 16 }`.
- If `json` is invalid, print `"Could not load settings, using defaults"` with `console.log` and return the defaults.

```js starter
function loadSettings(json) {
  const defaults = { theme: "light", fontSize: 16 };
  // your code here
}
```

```js solution
function loadSettings(json) {
  const defaults = { theme: "light", fontSize: 16 };
  try {
    const saved = JSON.parse(json);
    return { ...defaults, ...saved };
  } catch {
    console.log("Could not load settings, using defaults");
    return defaults;
  }
}
```

```js tests
test("loadSettings('{\"theme\": \"dark\"}') returns { theme: 'dark', fontSize: 16 }", () => {
  expect(loadSettings('{"theme": "dark"}')).toEqual({ theme: "dark", fontSize: 16 });
});
test("all saved values win over the defaults", () => {
  expect(loadSettings('{"theme": "dark", "fontSize": 20}')).toEqual({ theme: "dark", fontSize: 20 });
});
test("invalid JSON returns the defaults", () => {
  expect(loadSettings("{broken")).toEqual({ theme: "light", fontSize: 16 });
});
test("invalid JSON prints 'Could not load settings, using defaults'", () => {
  loadSettings("not json");
  expect($logs).toContain("Could not load settings, using defaults");
});
```

hint: Use spread to merge: `{ ...defaults, ...saved }` — later properties win.
hint: Put `JSON.parse` and the merge inside `try`; print the message and `return defaults;` inside `catch`.
:::

:::exercise Run it safely
Write a function `runSafely(task)` that takes a function `task` and calls it:

- If `task()` works, return `{ ok: true, value: <what task returned> }`.
- If `task()` throws, return `{ ok: false, error: <the error's message> }`.
- In **both** cases, print `"Task finished"` — use a `finally` block for this.

Examples:

```js
runSafely(() => 2 + 3); // { ok: true, value: 5 }   (and prints "Task finished")
runSafely(() => JSON.parse("{bad")); // { ok: false, error: "...the error message..." }
```

```js starter
function runSafely(task) {
  // your code here
}
```

```js solution
function runSafely(task) {
  try {
    const value = task();
    return { ok: true, value };
  } catch (error) {
    return { ok: false, error: error.message };
  } finally {
    console.log("Task finished");
  }
}
```

```js tests
test("runSafely(() => 2 + 3) returns { ok: true, value: 5 }", () => {
  expect(runSafely(() => 2 + 3)).toEqual({ ok: true, value: 5 });
});
test("a failing task returns { ok: false, error: <message> }", () => {
  let expectedMessage;
  try {
    JSON.parse("{bad");
  } catch (error) {
    expectedMessage = error.message;
  }
  expect(runSafely(() => JSON.parse("{bad"))).toEqual({ ok: false, error: expectedMessage });
});
test("prints 'Task finished' when the task works", () => {
  const before = $logs.length;
  runSafely(() => "hello");
  expect($logs.slice(before)).toContain("Task finished");
});
test("prints 'Task finished' when the task fails too", () => {
  const before = $logs.length;
  runSafely(() => null.length);
  expect($logs.slice(before)).toContain("Task finished");
});
test("uses a finally block", () => {
  expect($code).toMatch(/finally\s*\{/);
});
```

hint: Call the task inside `try`: `const value = task();` and then `return { ok: true, value };`.
hint: In `catch (error)`, return `{ ok: false, error: error.message }`.
hint: Add `finally { console.log("Task finished"); }` after the `catch` block — it runs even after a `return`.
:::

## Recap

:::summary
- When an error is **thrown** (an **exception**), JavaScript stops the current code immediately; if nothing catches it, the program crashes (in a browser, the script or event handler that was running stops).
- `try { … } catch (error) { … }` runs the `try` code; if anything in it throws, the rest of `try` is skipped and `catch` runs instead.
- The error object has `name` (the type, e.g. `"TypeError"`), `message` (what went wrong) and `stack` (where it happened).
- Built-in error types like `SyntaxError` and `TypeError` are classes that extend `Error`, so `error instanceof SyntaxError` works.
- `finally { … }` always runs — after success, after an error, even after a `return` — so use it for clean-up like hiding spinners.
- Variables declared with `let`/`const` inside `try` don't exist outside it; declare them before the `try` if you need them later.
- `catch { … }` (without `(error)`) is allowed when you don't need the error object.
- Never leave a `catch` empty: tell the user, log details with `console.error`, or use a sensible fallback.
:::

:::glossary
- **Exception**: An error that has been thrown while a program is running and interrupts the normal flow.
- **Throw**: To signal an error, which stops the current code and jumps to the nearest `catch`.
- **try...catch**: A statement that runs risky code in `try` and handles any thrown error in `catch`.
- **finally**: An optional block after `try`/`catch` that always runs, used for clean-up.
- **Stack trace**: The list of function calls (with file names and line numbers) that were running when an error happened.
- **Swallowing an error**: Catching an error and doing nothing with it, which hides the problem.
:::

Next up: [Throwing Your Own Errors](lesson:throwing-errors) — make your functions refuse bad input loudly and clearly.
