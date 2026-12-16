---
id: reading-errors
title: Errors Are Your Friends
subtitle: Read error messages calmly and fix any bug
minutes: 18
---

Here's a secret that experienced developers know: **your code will break. A lot.** Not because you're bad at this — because that's what programming looks like, for everyone. The difference between a beginner and a pro isn't that the pro gets fewer errors. It's that the pro **reads the error message** and calmly follows the clues. By the end of this lesson, you'll do exactly that.

:::goals
- See error messages as helpful clues, not as failures
- Read the three parts of an error: type, message and line number
- Recognize the big three: `SyntaxError`, `ReferenceError` and `TypeError`
- Fix bugs with a simple, step-by-step debugging routine
:::

## Errors are normal

When JavaScript runs into something it doesn't understand, it **stops** and shows an **error message**. A mistake in code that makes it break or behave wrongly is called a **bug**, and finding and fixing bugs is called **debugging**.

Professional developers see error messages all day long. They write a few lines, run them, get an error, fix it, run again. That loop is completely normal — it's not a sign that something has gone badly wrong; it's just how code gets written.

And here's the good news: an error message isn't JavaScript being mean. It's JavaScript **telling you exactly what confused it and where**. That's incredibly useful! Imagine if your car told you, "The front left tire is low on air," instead of just making a strange noise.

:::info Why are they called "bugs"?
In 1947, engineers working with computer pioneer **Grace Hopper** found a real moth stuck inside the Harvard Mark II computer. They taped it into their logbook with the note "First actual case of bug being found." Engineers were already calling problems "bugs" before that, but this story made the word famous. 🐛
:::

## The anatomy of an error

Let's break something on purpose. Press **Run**:

```js run error
console.log("Loading your profile..."); // Loading your profile...
consol.log("Welcome back!"); // ❌ ReferenceError: consol is not defined
```

The first line runs fine. The second line has a typo, so JavaScript stops and reports an error. Every error message has three important parts:

| Part | In this example | What it tells you |
| --- | --- | --- |
| **Type** | `ReferenceError` | The *kind* of problem. Each type points to a different family of mistakes. |
| **Message** | `consol is not defined` | What exactly went wrong, in JavaScript's words. |
| **Line number** | line 2 | Where JavaScript **noticed** the problem. Start looking there. |

In this course, the console also shows a **plain-English explanation** under each error, like: *"JavaScript doesn't know anything called `consol`. Check the spelling (capital letters matter!)..."* Read it — it often tells you the fix directly.

In a real browser console, the same error looks like `Uncaught ReferenceError: consol is not defined`, with the file name and line number shown next to it. ("Uncaught" means no part of the program caught and handled the error — you'll learn how to catch errors yourself in Module 12.)

:::tip The line number is where JavaScript noticed the problem
Usually the bug is right on that line. But sometimes the real mistake is on the line **just before** it — for example, a quote or bracket that was opened earlier and never closed. If the reported line looks fine, check the one above.
:::

:::quiz
The console shows: `TypeError: console.lgo is not a function`. Which part is the error **type**?

- [x] `TypeError`
- [ ] `console.lgo`
- [ ] `is not a function`
---
The type always comes first, before the colon: `TypeError`. Everything after the colon (`console.lgo is not a function`) is the message.
:::

## SyntaxError: a grammar mistake

Every language has grammar rules. In English, "The cat sat on the mat" is fine, but "Cat the mat on sat the" isn't. JavaScript's grammar rules are called its **syntax**, and breaking them causes a **SyntaxError**.

Here's the important part: JavaScript reads your **whole program** before it runs any of it. If it finds a grammar mistake anywhere, it refuses to start — so **not a single line runs**, not even the correct lines above the mistake:

```js run error
console.log("This line is fine");
console.log("This one is missing its closing quote);
```

Notice that *This line is fine* was **not** printed, even though line 1 is perfect. That's the tell-tale sign of a SyntaxError: nothing happens at all, except the error.

:::analogy
Imagine handing a recipe card to a very strict chef. Before cooking anything, the chef reads the whole card. If one sentence is garbled, the chef hands it back and says, "I can't follow this — fix line 2." The chef won't even crack the first egg until every line makes sense.
:::

The most common causes of a SyntaxError at this stage:

| Mistake | Example | Typical message |
| --- | --- | --- |
| Missing closing quote | `console.log("Hi);` | `Invalid or unexpected token` |
| Mismatched quotes | `console.log("Hi');` | `Invalid or unexpected token` |
| Missing closing parenthesis | `console.log("Hi";` | `missing ) after argument list` |
| Missing comma between values | `console.log("Total:" 7);` | `missing ) after argument list` |
| Curly "smart" quotes | `console.log(“Hi”);` | `Invalid or unexpected token` |

Look at the missing-comma row: the message says a `)` is missing, but the real problem is a missing comma! JavaScript tells you what it **expected** at that spot, which isn't always what you **forgot**. So read the message, then look carefully at the whole line.

## ReferenceError: an unknown name

A **ReferenceError** means JavaScript came across a **name it doesn't know**. Unlike a SyntaxError, the grammar is fine, so the program starts running. It runs normally until it reaches the line with the unknown name, and stops there:

```js run error
console.log("Step 1 done"); // Step 1 done
Console.log("Step 2 done"); // ❌ ReferenceError: Console is not defined
```

At this stage, ReferenceErrors usually come from:

- **Typos in a name**: `consol.log`, `cnosole.log`
- **Wrong capital letters**: `Console.log` (JavaScript is case-sensitive!)
- **Forgetting the quotes around text**: `console.log(Hello);` Without quotes, JavaScript thinks `Hello` is the *name* of something, goes looking for it, and can't find it.

```js run error
console.log(Pizza); // ❌ ReferenceError: Pizza is not defined
```

The fix for that one is to add quotes, so it becomes text: `console.log("Pizza");`

When you see `... is not defined`, your first move is: **check the spelling and the capital letters of that exact name.**

## TypeError: the wrong kind of thing

A **TypeError** means you tried to do something with a value that **that kind of value can't do**. The most common one you'll see right now:

```js run error
console.log("Ready..."); // Ready...
console.lgo("Set..."); // ❌ TypeError: console.lgo is not a function
```

Why is this a TypeError and not a ReferenceError? Let's follow JavaScript's thinking:

1. `console` — "I know that one!" ✅
2. `.lgo` — "Let me look inside `console` for something called `lgo`... there's nothing there."
3. `( )` — "You want me to **run** that nothing as a command? I can't — it's not a function!" ❌

So JavaScript knew the name `console` (no ReferenceError), but the thing you tried to *run* wasn't a function. The same happens with `console.Log(...)` or `console.lag(...)`.

You'll meet more TypeErrors later in the course — for example, when you try to change a value that's locked. They always mean: *"this value can't do what you asked."*

### The big three at a glance

| Error type | What it means | Typical cause right now | Do lines above it run? |
| --- | --- | --- | --- |
| `SyntaxError` | The code breaks JavaScript's grammar rules | Missing or mismatched quote or bracket, missing comma | ❌ No — nothing runs |
| `ReferenceError` | JavaScript doesn't know a name | Typo, wrong capital letter, text without quotes | ✅ Yes, up to the broken line |
| `TypeError` | A value is used in a way it can't be | Running something that isn't a function, like `console.lgo()` | ✅ Yes, up to the broken line |

:::quiz
Which errors do these two lines cause? (Imagine running each line on its own.)

```js
Console.log("Hi");
console.Log("Hi");
```

- [ ] Both cause a SyntaxError
- [x] `Console.log` causes a ReferenceError; `console.Log` causes a TypeError
- [ ] `Console.log` causes a TypeError; `console.Log` causes a ReferenceError
- [ ] Both cause a ReferenceError
---
`Console` (capital C) is a name JavaScript doesn't know at all → **ReferenceError**. In `console.Log`, the name `console` is fine, but there's no `Log` inside it, and you can't run "nothing" as a function → **TypeError**. Neither one breaks the grammar, so it's not a SyntaxError.
:::

## A debugging routine that always works

When something breaks, don't panic and don't start changing things randomly. Follow these five steps:

1. **Read the error.** What's the type? What's the message? What does the plain-English explanation say?
2. **Go to the line** it mentions. (If that line looks fine, check the line above.)
3. **Check the usual suspects** on that line:
   - spelling and capital letters
   - quotes: is every string opened *and* closed with the same kind of quote?
   - brackets: does every `(` have a matching `)`?
   - commas between values
4. **Change one thing** — the thing you think is wrong.
5. **Run again.** Fixed? 🎉 A different error? That's progress — go back to step 1.

### Watch the routine in action

This program has **three** bugs. JavaScript stops at the first error it reaches, so you'll discover them one at a time:

```js run error
console.log("Shopping list:");
consol.log("Milk");
console.log(Bread);
console.Log("Eggs");
```

| Run | What the console shows | The fix |
| --- | --- | --- |
| 1 | *Shopping list:*, then `ReferenceError: consol is not defined` (line 2) | `consol` → `console` |
| 2 | Two lines, then `ReferenceError: Bread is not defined` (line 3) | `Bread` → `"Bread"` |
| 3 | Three lines, then `TypeError: console.Log is not a function` (line 4) | `Log` → `log` |
| 4 | All four lines ✅ | Done! |

:::try
Fix the program above yourself, following the routine: read the error, fix that one thing, run again. Count how many runs it takes you. (Press **Reset** if you want to start over.)
:::

:::mistake Changing lots of things at once
When you're frustrated, it's tempting to change five things and hope for the best. But then, if it works, you don't know which change fixed it — and if it breaks differently, you don't know which change caused that. **Change one thing, then run.** It feels slower, but it's much faster in the end.
:::

:::quiz
Your program prints two lines and then shows `ReferenceError: consle is not defined` on line 3. What's the best first move?

- [ ] Rewrite the whole program from scratch
- [x] Go to line 3 and fix the spelling of `consle`
- [ ] Add more semicolons everywhere
- [ ] Delete lines 1 and 2, since they ran before the error
---
The error tells you the type (`ReferenceError`), the problem (`consle` isn't a name JavaScript knows) and the place (line 3). Fixing that one spelling mistake is all it takes. Lines 1 and 2 are fine — they printed!
:::

## Bugs without error messages

Not every bug causes an error. Look at this:

```js run
console.log("Apples:", 2); // Apples: 2
console.log("Pears:", 3); // Pears: 3
console.log("Total fruit:", 2 * 3); // Total fruit: 6  ← wrong! Should be 5
```

The code is perfectly valid JavaScript, so there's no error. But it uses `*` (multiply) where it should use `+` (add). A bug like this, where the code runs but does the wrong thing, is called a **logic error**.

JavaScript can't catch logic errors for you, because it has no idea what you *meant* — only what you *wrote*. So make it a habit: after every run, **check that the output is what you expected**, not just that there's no red text.

:::quiz
This code runs without any error message. What kind of bug does it have?

```js
console.log("Minutes in 2 hours:", 2 + 60);
```

- [ ] A SyntaxError
- [ ] A ReferenceError
- [x] A logic error — it should be `2 * 60`
---
There's no error message, so it's not a SyntaxError or ReferenceError. The code is valid, but it adds when it should multiply: 2 hours is `2 * 60` = 120 minutes, not 62. That's a **logic error**.
:::

When you do get stuck on a bug — with or without an error message — you're never alone.

:::realworld
Debugging is a huge part of every developer's job. When you're stuck, a great trick is to **copy the error message and search for it online** — you'll almost always find someone who had the same problem. MDN (the most trusted JavaScript reference) even has a page explaining each error: [MDN JavaScript error reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors). And big apps use error-tracking tools that collect errors from users' browsers and show developers the same three things you just learned: the **type**, the **message** and the **line**.
:::

## Practice time

Now you're the bug hunter! 🔍 Each starter below contains bugs. Run the code, read the error, fix one thing at a time, and run again. When the output is right, press **Run tests**.

:::exercise Squash the bug
This code should print two lines:

```text
Hunting for bugs...
Bug squashed!
```

But it crashes. Read the error message and fix the bug.

```js starter
console.log("Hunting for bugs...");
consol.log("Bug squashed!");
```

```js solution
console.log("Hunting for bugs...");
console.log("Bug squashed!");
```

```js tests
test("prints: Hunting for bugs...", () => {
  expect($logs[0]).toBe("Hunting for bugs...");
});
test("prints: Bug squashed!", () => {
  expect($logs).toContain("Bug squashed!");
});
test("prints exactly the two lines, in order", () => {
  expect($logs).toEqual(["Hunting for bugs...", "Bug squashed!"]);
});
```

hint: Press **Run** first and read the error. Which name does JavaScript say is "not defined"?
hint: Compare `consol` with the correct spelling, `console`.
:::

:::exercise The bakery sign
The bakery's welcome sign has **three bugs**. Fix them one at a time (run after each fix!) until the console shows exactly:

```text
Welcome to Sunny Bakery!
Today's special: cinnamon rolls
Price per roll: 3
Price for 4 rolls: 12
Open until 6 pm
Goodbye
```

```js starter
console.log("Welcome to Sunny Bakery!");
Console.log("Today's special: cinnamon rolls");
console.log("Price per roll:", 3);
console.log("Price for 4 rolls:", 3 * 4);
console.lgo("Open until 6 pm");
console.log(Goodbye);
```

```js solution
console.log("Welcome to Sunny Bakery!");
console.log("Today's special: cinnamon rolls");
console.log("Price per roll:", 3);
console.log("Price for 4 rolls:", 3 * 4);
console.log("Open until 6 pm");
console.log("Goodbye");
```

```js tests
test("prints the special (line 2 is fixed)", () => {
  expect($logs).toContain("Today's special: cinnamon rolls");
});
test("prints the opening hours (line 5 is fixed)", () => {
  expect($logs).toContain("Open until 6 pm");
});
test("prints Goodbye (line 6 is fixed)", () => {
  expect($logs).toContain("Goodbye");
});
test("prints all six lines in the right order", () => {
  expect($logs).toEqual([
    "Welcome to Sunny Bakery!",
    "Today's special: cinnamon rolls",
    "Price per roll: 3",
    "Price for 4 rolls: 12",
    "Open until 6 pm",
    "Goodbye",
  ]);
});
```

hint: The first error is a `ReferenceError` about `Console`. Remember: JavaScript is case-sensitive.
hint: `console.lgo is not a function` means the command name after the dot is misspelled.
hint: `Goodbye is not defined` means JavaScript thinks `Goodbye` is a name. Text needs quotes!
:::

:::exercise The silent bug
This café receipt has **two** bugs:

- one that causes an **error** message, and
- one **silent** logic error: the code runs, but the total is wrong.

Fix both, so the console shows:

```text
Coffee: 4
Muffin: 3
Total: 7
```

Keep calculating the total with an expression (don't type `7` directly).

```js starter
console.log("Coffee:", 4);
console.Log("Muffin:", 3);
console.log("Total:", 4 * 3);
```

```js solution
console.log("Coffee:", 4);
console.log("Muffin:", 3);
console.log("Total:", 4 + 3);
```

```js tests
test("prints the muffin line (the error is fixed)", () => {
  expect($logs).toContain("Muffin: 3");
});
test("prints the correct total: Total: 7", () => {
  expect($logs).toContain("Total: 7");
});
test("calculates the total by adding 4 and 3", () => {
  expect($code).toMatch(/4\s*\+\s*3|3\s*\+\s*4/);
});
test("prints all three lines in order", () => {
  expect($logs).toEqual(["Coffee: 4", "Muffin: 3", "Total: 7"]);
});
```

hint: Fix the error first: `console.Log is not a function` — check the capital letters.
hint: Once it runs, read the output carefully. Is the total really what a coffee (4) plus a muffin (3) costs?
hint: To add, use `+`, not `*`.
:::

## Recap

You've just learned one of the most valuable skills in all of programming: staying calm and reading the clues. From now on, every error is a hint, not a failure. 🕵️

:::summary
- Errors are a normal part of programming. An error message tells you what went wrong and where.
- Every error has a **type** (like `ReferenceError`), a **message** (like `consol is not defined`) and a **line number** (where JavaScript noticed the problem — sometimes the real mistake is on the line before).
- **SyntaxError**: the code breaks JavaScript's grammar (missing quote, bracket or comma). Nothing runs at all.
- **ReferenceError**: JavaScript doesn't know a name (`consol`, `Console`, or text without quotes). Code runs until that line.
- **TypeError**: a value is used in a way it can't be, like running `console.lgo()`, which isn't a function.
- Debugging routine: read the error → go to the line → check spelling, capitals, quotes, brackets and commas → change **one** thing → run again.
- A **logic error** produces no error message — the code runs but gives the wrong result. Always check your output.
:::

:::glossary
- **Bug**: A mistake in code that makes it break or behave wrongly.
- **Debugging**: Finding and fixing bugs.
- **SyntaxError**: An error caused by code that breaks JavaScript's grammar rules, such as a missing quote or bracket.
- **ReferenceError**: An error that happens when code uses a name JavaScript doesn't know.
- **TypeError**: An error that happens when a value is used in a way that kind of value can't be used, like calling something that isn't a function.
- **Logic error**: A bug where the code runs without any error message but produces the wrong result.
:::

Next up: [Variables with let & const](lesson:variables) — give your values names so your programs can remember things.
