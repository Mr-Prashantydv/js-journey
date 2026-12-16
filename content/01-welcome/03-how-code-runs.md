---
id: how-code-runs
title: How Code Runs
subtitle: Statements, order, semicolons and comments
minutes: 15
---

A program is a list of instructions — but in what **order** does the computer follow them? And how do programmers keep their code tidy and leave notes for each other? In this lesson you'll learn how JavaScript reads your code, which turns a confusing wall of symbols into something you can read like a story.

:::goals
- Understand what a statement is and how JavaScript runs statements from top to bottom
- Use semicolons the way professional developers do
- Use spaces, blank lines and indentation to make code easy to read
- Write comments to explain your code and to switch lines off
- Tell the difference between an expression and a statement
:::

## Statements: one instruction at a time

Each complete instruction in a program is called a **statement**. A statement is the code version of a sentence: it says one complete thing.

```js
console.log("Hello!");
```

That's one statement. It tells the computer to do **one** thing: print *Hello!*.

A program is made of many statements, usually written **one per line**. Here's a program with four statements:

```js run
console.log("1. Preheat the oven"); // 1. Preheat the oven
console.log("2. Mix the batter"); // 2. Mix the batter
console.log("3. Bake for 30 minutes"); // 3. Bake for 30 minutes
console.log("4. Enjoy your cake! 🎂"); // 4. Enjoy your cake! 🎂
```

:::analogy
A program works like a **recipe card**. Each statement is one numbered step. You don't do step 3 before step 1, and you don't do all the steps at once — you do them **one at a time, in order**. The computer follows your program the same way.
:::

## Top to bottom, one after another

JavaScript runs your statements **from top to bottom**. It finishes one statement completely before it starts the next one. Here's what happens, step by step, when the cake program above runs:

| Step | Statement that runs | What the console shows after this step |
| --- | --- | --- |
| 1 | `console.log("1. Preheat the oven");` | 1. Preheat the oven |
| 2 | `console.log("2. Mix the batter");` | …plus 2. Mix the batter |
| 3 | `console.log("3. Bake for 30 minutes");` | …plus 3. Bake for 30 minutes |
| 4 | `console.log("4. Enjoy your cake! 🎂");` | …plus 4. Enjoy your cake! 🎂 |

The computer doesn't know anything about cakes. If you swap two lines, it happily prints them in the swapped order:

```js run
console.log("Put on your shoes"); // Put on your shoes
console.log("Put on your socks"); // Put on your socks
```

That's a silly order for getting dressed — but the computer just does what you wrote, in the order you wrote it. **Order matters**, and it's your job to get it right.

### What if a statement fails?

If one statement has a problem, JavaScript shows an error and **stops right there**. The statements above it have already run; the statements below it never run:

```js run error
console.log("Line 1 runs"); // Line 1 runs
console.lg("Line 2 has a typo"); // ❌ TypeError — the program stops here
console.log("Line 3 never runs");
```

Remember this — when something goes wrong, the output tells you how far your program got before it stopped. (There's one exception: a *grammar* mistake, like a missing quote, stops the program before even line 1 runs. You'll see why in the next lesson.)

:::quiz
What appears in the console when this code runs?

```js
console.log("Start");
consol.log("Middle");
console.log("End");
```

- [ ] Start, Middle and End
- [ ] Start and End, plus an error about line 2
- [x] Start, then an error about line 2
- [ ] Only an error — nothing else
---
Statements run in order. Line 1 prints *Start*. Line 2 has a typo (`consol` instead of `console`), so JavaScript shows an error and stops — line 3 never gets a chance to run.
:::

Later in the course you'll learn ways to **skip** statements (with conditions) or **repeat** them (with loops). But even then, JavaScript still reads your code from top to bottom.

## Semicolons

The semicolon `;` marks **the end of a statement**, like a full stop marks the end of a sentence.

When two statements share one line, the semicolon is what separates them:

```js run
console.log("Hi!"); console.log("Bye!");
// Hi!
// Bye!
```

That works, but it's harder to read. Programmers almost always put **one statement per line**.

### Can I leave semicolons out?

Try this — it has no semicolons at all, and it still works:

```js run
console.log("No semicolon here") // No semicolon here
console.log("Or here") // Or here
```

When statements are on separate lines, JavaScript usually adds the missing semicolons for you, behind the scenes. This feature is called **automatic semicolon insertion**. So why bother writing them? Because in a few rare situations, JavaScript **guesses wrong** — and the resulting bugs are confusing.

:::deep When automatic semicolons go wrong
In most cases, JavaScript only adds a semicolon at the end of a line if the next line *can't* continue the statement. A line that starts with `(` *can* continue it, so JavaScript glues the two lines together:

```js run error
console.log("Hello")
(2 + 3)
```

JavaScript reads this as `console.log("Hello")(2 + 3)` — one long statement. It prints *Hello*, then tries to use the result of `console.log` as a command, and fails with `TypeError: console.log(...) is not a function`. A semicolon after the first line fixes it.
:::

Bugs like that are rare, but they're confusing when they happen. So professional developers pick a clear habit and stick to it.

:::tip The rule in this course
**End every statement with a semicolon.** It's clear, it avoids the rare surprises, and it's what most JavaScript style guides recommend. In professional projects, a tool called a **formatter** (like Prettier) often adds them automatically each time you save.
:::

## Spaces, blank lines and indentation

JavaScript ignores **extra** spaces, tabs and blank lines between the parts of your code. All of these statements work exactly the same:

```js run
console.log(10 + 5); // 15
console.log(10+5); // 15
console.log(   10   +   5   ); // 15



console.log("Blank lines above are ignored too."); // Blank lines above are ignored too.
```

All this empty space is called **whitespace**. If JavaScript doesn't care about it, why use it? Because **people** read code too — your teammates, and you, three weeks from now.

:::analogy
Whitespace in code is like paragraphs and spacing in a book. You could print a whole novel as one giant block of text with no line breaks. Every word would still be there — but nobody would want to read it.
:::

### Two places where spaces DO matter

1. **Inside quotes.** Every space inside a string is part of the text: `"Hi   there"` prints with three spaces.
2. **Inside names.** `con sole.log` is broken — `console` is one word, and a space splits it into two unknown words.

### Indentation

**Indentation** means adding spaces at the start of a line to show that it belongs "inside" something. For example, when a `console.log` has long values, you can spread it over several lines and indent the values to show they belong inside the parentheses:

```js run
console.log(
  "Indented lines are easy to spot,",
  "and they clearly belong inside the parentheses."
);
// Indented lines are easy to spot, and they clearly belong inside the parentheses.
```

JavaScript doesn't care about those spaces, but your eyes do. From Module 3 on, you'll indent code all the time to show which lines belong together. This course uses **2 spaces** for each level of indentation, which is the most common choice in JavaScript projects.

:::realworld
Teams agree on one formatting style so all their code looks the same, no matter who wrote it. Most professional JavaScript projects use an automatic formatter like **Prettier** that fixes spacing, indentation and semicolons every time a file is saved — so nobody has to argue about it.
:::

## Comments: notes for humans

A **comment** is text in your code that JavaScript completely **ignores**. Comments are notes for humans. There are two kinds:

- `//` starts a **single-line comment**. Everything after `//` on that line is ignored.
- `/*` and `*/` wrap a **multi-line comment**. Everything between them is ignored, even across many lines.

```js run
/*
  Shopping list
  Prints the things we need to buy this week.
*/

// Breakfast items
console.log("Milk"); // Milk
console.log("Bread"); // Bread
// console.log("Chocolate");
console.log("Eggs"); // Eggs
```

Look at what happened:

- The `/* ... */` block at the top is a description of the whole program. Ignored.
- `// Breakfast items` labels a section. Ignored.
- `// console.log("Chocolate");` was a real statement — but the `//` in front turned it into a comment, so it **didn't run**. No chocolate this week! 🍫

That last trick is called **commenting out** code. Developers use it all the time to switch a line off temporarily (for example, while hunting a bug) without deleting it. In most code editors, like VS Code, <kbd>Ctrl</kbd> + <kbd>/</kbd> (<kbd>Cmd</kbd> + <kbd>/</kbd> on Mac) comments or un-comments the current line.

### Writing good comments

A good comment explains **why**, or what something *means* — not what the code already says:

```js
// ❌ Not helpful: repeats the code
console.log(60 * 60 * 24); // multiply 60 by 60 by 24

// ✅ Helpful: explains what the number means
console.log(60 * 60 * 24); // seconds in one day
```

:::mistake Forgetting to close a multi-line comment
If you open a comment with `/*` and forget the `*/`, JavaScript treats **everything after it** as part of the comment — and then complains that the comment never ends:

```js run error
/* This comment is never closed...
console.log("Will this run?");
```

Fix: add `*/` where the comment should end.
:::

:::quiz
What does this code print?

```js
console.log("One");
// console.log("Two");
console.log("Three"); // console.log("Four");
```

- [ ] One, Two, Three and Four
- [ ] One, Three and Four
- [x] One and Three
- [ ] Only One
---
Line 2 starts with `//`, so the whole line is a comment. On line 3, the real statement prints *Three*, and everything after `//` (including `console.log("Four");`) is a comment. So only *One* and *Three* are printed.
:::

## Expressions and statements

You've seen that `console.log(2 + 3)` prints `5`, not `2 + 3`. Let's put a name to what's happening.

An **expression** is any piece of code that **produces a value**. Here are some expressions and their values:

| Expression | Its value |
| --- | --- |
| `42` | `42` |
| `"Hello"` | `"Hello"` |
| `2 + 3` | `5` |
| `(10 - 4) * 2` | `12` |

A **statement** is a complete instruction that **does** something, like `console.log(2 + 3);`.

Statements often *contain* expressions. When JavaScript runs `console.log(2 + 3);`, it first works out the expression `2 + 3` to get the value `5` — programmers say it **evaluates** the expression — and then the statement prints that value.

:::analogy
An expression is like a **question with an answer**: "What's two plus three?" → five. A statement is like an **order**: "Say the answer out loud!" The order uses the answer to the question.
:::

Anywhere JavaScript expects a value, you can put an expression instead — even a big one:

```js run
console.log(2 + 3); // 5
console.log((2 + 3) * 10); // 50
console.log("Score:", 40 + 2); // Score: 42
console.log("Pages left:", 300 - 120); // Pages left: 180
```

That's also why typing `365 * 24` into the real browser console showed `8760`: the console evaluates any expression you type and shows you its value.

:::quiz
In the statement `console.log(6 * 7);`, which part is evaluated to `42` before anything is printed?

- [ ] `console`
- [x] `6 * 7`
- [ ] `log`
- [ ] `;`
---
`6 * 7` is an expression: it produces a value (`42`). JavaScript evaluates it first, then `console.log` prints the result.
:::

## Practice time

Let's put it all together. Press **Run tests** to check each challenge.

:::exercise Sandwich instructions
Oh no — the sandwich instructions got shuffled! Rearrange the four lines so the console prints the steps **in the right order**: 1, 2, 3, 4. Don't change the text, only the order of the lines.

```js starter
console.log("3. Add the cheese");
console.log("1. Take two slices of bread");
console.log("4. Close the sandwich");
console.log("2. Spread the butter");
```

```js solution
console.log("1. Take two slices of bread");
console.log("2. Spread the butter");
console.log("3. Add the cheese");
console.log("4. Close the sandwich");
```

```js tests
test("prints step 1 first", () => {
  expect($logs[0]).toBe("1. Take two slices of bread");
});
test("prints all four steps in order 1, 2, 3, 4", () => {
  expect($logs).toEqual([
    "1. Take two slices of bread",
    "2. Spread the butter",
    "3. Add the cheese",
    "4. Close the sandwich",
  ]);
});
```

hint: JavaScript runs statements from top to bottom, so the line you want printed first must be at the top.
hint: You can cut and paste whole lines: select a line, press <kbd>Ctrl</kbd> + <kbd>X</kbd>, click where it should go, and press <kbd>Ctrl</kbd> + <kbd>V</kbd>.
:::

:::exercise Switch off the debug message
This game prints a debug message that players shouldn't see. Fix it:

1. Turn the `DEBUG` line into a comment, so it no longer runs. **Don't delete it** — the developers still want it there for later.
2. Add a comment at the very top of the code that describes what the program does (any description is fine).

The console should then show only the welcome line and the *Press start* line.

```js starter
console.log("Welcome to Space Quest!");
console.log("DEBUG: loading level 1");
console.log("Press start to play.");
```

```js solution
// Space Quest: shows the welcome screen messages
console.log("Welcome to Space Quest!");
// console.log("DEBUG: loading level 1");
console.log("Press start to play.");
```

```js tests
test("prints only the two player messages", () => {
  expect($logs).toEqual(["Welcome to Space Quest!", "Press start to play."]);
});
test("the DEBUG line is still in the code (commented out, not deleted)", () => {
  expect($code).toMatch(/DEBUG: loading level 1/);
});
test("has at least two comments (the description and the switched-off line)", () => {
  expect(($code.match(/\/\/|\/\*/g) || []).length).toBeGreaterThanOrEqual(2);
});
```

hint: Put `//` at the very start of a line to turn the whole line into a comment.
hint: For the description, add a new first line that starts with `//`, like `// Space Quest welcome screen`.
:::

:::exercise Time facts
Print these three lines. In each one, let JavaScript **calculate** the number with an expression instead of typing the answer:

```text
Minutes in a day: 1440
Seconds in an hour: 3600
Hours in a year: 8760
```

Use `24 * 60`, `60 * 60` and `365 * 24`. Print each label and its expression as two values separated by a comma, and end every statement with a semicolon.

```js starter
// Minutes in a day (24 hours times 60 minutes)

// Seconds in an hour (60 minutes times 60 seconds)

// Hours in a year (365 days times 24 hours)

```

```js solution
// Minutes in a day (24 hours times 60 minutes)
console.log("Minutes in a day:", 24 * 60);
// Seconds in an hour (60 minutes times 60 seconds)
console.log("Seconds in an hour:", 60 * 60);
// Hours in a year (365 days times 24 hours)
console.log("Hours in a year:", 365 * 24);
```

```js tests
test("prints the three time facts in order", () => {
  expect($logs).toEqual(["Minutes in a day: 1440", "Seconds in an hour: 3600", "Hours in a year: 8760"]);
});
test("calculates with expressions (24 * 60, 60 * 60, 365 * 24)", () => {
  expect($code).toMatch(/24\s*\*\s*60/);
  expect($code).toMatch(/60\s*\*\s*60/);
  expect($code).toMatch(/365\s*\*\s*24/);
});
test("ends the statements with semicolons", () => {
  expect(($code.match(/;/g) || []).length).toBeGreaterThanOrEqual(3);
});
```

hint: A label and an expression go in the same `console.log`, separated by a comma.
hint: The first line is `console.log("Minutes in a day:", 24 * 60);`
:::

## Recap

You now know how JavaScript reads your code — and how to make code readable for humans too. That's a big step toward writing real programs. 🙌

:::summary
- A **statement** is one complete instruction, like `console.log("Hi");`. Programs are lists of statements.
- JavaScript runs statements **from top to bottom**, one at a time. If a statement throws an error, the program stops there.
- End every statement with a **semicolon** `;`. JavaScript can often insert missing semicolons, but it sometimes guesses wrong.
- JavaScript ignores extra **whitespace** (spaces, tabs, blank lines), so use it to make code readable. Spaces inside quotes are kept.
- `// comment` hides the rest of a line from JavaScript; `/* comment */` can span many lines. Use comments to explain *why*, and to switch code off temporarily ("commenting out").
- An **expression** is code that produces a value (`2 + 3` → `5`). JavaScript evaluates expressions before using their values.
:::

:::glossary
- **Statement**: One complete instruction in a program, usually ending with a semicolon.
- **Whitespace**: Spaces, tabs and blank lines. JavaScript mostly ignores it, but it makes code readable for people.
- **Indentation**: Spaces at the start of a line that show the line belongs inside something else.
- **Comment**: A note in the code that JavaScript ignores, written after `//` or between `/*` and `*/`.
- **Expression**: A piece of code that produces a value, like `2 + 3` or `"Hello"`.
- **Evaluate**: To work out the value of an expression, like turning `2 + 3` into `5`.
:::

Next up: [Errors Are Your Friends](lesson:reading-errors) — how to read error messages calmly and fix any bug, step by step.
