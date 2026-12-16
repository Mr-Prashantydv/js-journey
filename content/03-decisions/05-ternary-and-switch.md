---
id: ternary-and-switch
title: The Ternary Operator & switch
subtitle: Two handy shortcuts for making choices
minutes: 20
---

`if` / `else` can handle any decision — but sometimes it's more code than the job needs. Choosing between *"1 message"* and *"2 messages"* shouldn't take six lines. And checking a value against ten exact options with ten `else if`s gets tiring to read. JavaScript has two tools made for exactly these situations: the **ternary operator** for quick either/or values, and **`switch`** for matching one value against many options. Pros use both every day.

:::goals
- Write a quick either/or choice with `condition ? valueA : valueB`
- Use the ternary inside template literals
- Recognize when a ternary makes code harder to read
- Use `switch` with `case`, `break` and `default` — and group cases together
- Choose between a ternary, `switch` and `if` / `else`
:::

## A shortcut for either/or

Here's a pattern you wrote a lot in the last lessons — setting a variable to one of two values:

```js run
const age = 20;
let ticketType;

if (age >= 18) {
  ticketType = "adult";
} else {
  ticketType = "child";
}

console.log(ticketType); // adult
```

Six lines for a simple choice! The **ternary operator** does the same thing in one:

```js run
const age = 20;
const ticketType = age >= 18 ? "adult" : "child";
console.log(ticketType); // adult
```

| Part | What it means |
| --- | --- |
| `age >= 18` | The condition — any yes-or-no question (truthy/falsy works too). |
| `?` | "If so, the answer is…" |
| `"adult"` | The value you get when the condition is truthy. |
| `:` | "…otherwise, the answer is…" |
| `"child"` | The value you get when the condition is falsy. |

A handy way to read it aloud: **"Is the age 18 or more? Then `"adult"`, otherwise `"child"`."**

It's called **ternary** ("made of three") because it's the only operator in JavaScript that takes three parts. You'll also hear it called the *conditional operator*.

Notice another bonus: because the value is decided in one go, `ticketType` can now be a `const`.

:::info Why can a ternary go where an if can't?
Remember from [How Code Runs](lesson:how-code-runs) that an **expression** produces a value, while a **statement** is an instruction. `if` is a statement — it *does* things, but it doesn't produce a value. The ternary is an **expression** — it *is* a value. That's why you can put a ternary on the right side of `=`, inside `console.log(...)`, or inside a template literal, and you can't do that with an `if`.
:::

## Ternaries inside template literals

This is where ternaries really shine. Because they produce a value, they fit right inside `${ }`:

```js run
const unreadCount = 1;
console.log(`You have ${unreadCount} new ${unreadCount === 1 ? "message" : "messages"}.`);
// You have 1 new message.

const isOnline = false;
console.log(`Maya is ${isOnline ? "online 🟢" : "offline ⚪"}`);
// Maya is offline ⚪
```

The condition can use truthy and falsy values too:

```js run
const nickname = "";
const greeting = nickname ? `Hi, ${nickname}!` : "Hi there!";
console.log(greeting); // Hi there!
```

:::realworld
Look closely at almost any app and you'll find ternaries deciding what text to show:
- **Instagram:** the button says `isFollowing ? "Following" : "Follow"`.
- **Spotify:** the big button shows `isPlaying ? "Pause" : "Play"`.
- **Online shops:** `stock > 0 ? "In stock" : "Sold out"`.

In popular tools like React, ternaries are *the* standard way to switch between two pieces of user interface.
:::

:::try
In the first example, change `unreadCount` to `0`, then to `5`. Does the sentence stay correct English every time?
:::

:::quiz
What does this print?

```js
const items = 0;
console.log(`${items} ${items === 1 ? "item" : "items"}`);
```

- [ ] 0 item
- [x] 0 items
- [ ] items
---
`items === 1` is `0 === 1`, which is `false`, so the ternary picks the value after the `:` — `"items"`. The whole template becomes `"0 items"`, which is correct English.
:::

## When ternaries hurt

Ternaries are great for **simple** choices. But you can nest them (put a ternary inside a ternary), and that quickly becomes a puzzle:

```js run
const score = 75;
const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : "F";
console.log(grade); // C
```

It works — but could you check it at a glance? Compare it to the `if` / `else if` chain from the last lessons, where each rule sits on its own line. When there are more than two outcomes, the chain is easier to read, easier to change, and easier to debug.

:::mistake Using ternaries for everything
Two signs that a ternary is the wrong tool:

1. **It's nested.** One `?` per line is a good rule. If you need a second one, switch to `if` / `else if`.
2. **It runs actions instead of choosing a value.** This works, but it's confusing to read:

```js
// ❌ a ternary used to *do* things
isLoggedIn ? console.log("Welcome back!") : console.log("Please log in.");

// ✅ if / else is made for doing things
if (isLoggedIn) {
  console.log("Welcome back!");
} else {
  console.log("Please log in.");
}

// ✅ or let the ternary choose the *value*, then do one thing with it
console.log(isLoggedIn ? "Welcome back!" : "Please log in.");
```
:::

Rule of thumb: **use a ternary to pick between two values; use `if` to decide what to do.**

## switch: one value, many exact matches

Sometimes you have **one value** and many possible **exact** matches: a traffic light color, a menu choice, a day of the week, a key on the keyboard. You *could* write a long `else if` chain repeating `light === ...` every time. `switch` is built for this:

```js run
const light = "yellow";
let action;

switch (light) {
  case "green":
    action = "Go";
    break;
  case "yellow":
    action = "Slow down";
    break;
  case "red":
    action = "Stop";
    break;
  default:
    action = "The light is broken — be careful!";
}

console.log(action); // Slow down
```

| Part | What it means |
| --- | --- |
| `switch (light)` | "Look at this one value." |
| `case "green":` | "If the value is exactly `"green"`, start running code here." Note the colon `:` at the end. |
| `action = "Go";` | The code for that case. |
| `break;` | "Done — jump out of the whole `switch`." |
| `default:` | "If no case matched, run this." Like the final `else`. It's optional. |

:::analogy
Think of a vending machine. You type a code like **B2**, and the machine finds **the slot labelled B2** and drops that item. If you type a code that doesn't exist, it shows *"Invalid selection"* — that's the `default`.

`switch` works the same way: it takes one value, compares it with each `case` label from top to bottom, and starts running code at the first one that matches.
:::

`switch` compares using **strict equality** (`===`). So types must match:

:::warning Text vs numbers in switch
```js run
const choice = "2"; // text, e.g. typed into a form
let picked;

switch (choice) {
  case 1:
    picked = "one";
    break;
  case 2:
    picked = "two";
    break;
  default:
    picked = "no match";
}

console.log(picked); // no match ❌ ("2" is not === 2)
```

Fix: convert first with `switch (Number(choice))`, or write the cases as text: `case "2":`.
:::

## Don't forget break!

Here's the one rule of `switch` you must remember. When a case matches, JavaScript starts running code there and keeps going **down through the cases below** — without checking them — until it hits a `break` or the end of the `switch`. This is called **fall-through**:

```js run
const difficulty = "medium";

switch (difficulty) {
  case "easy":
    console.log("You get 3 lives");
  case "medium":
    console.log("You get 2 lives");
  case "hard":
    console.log("You get 1 life");
  default:
    console.log("Good luck!");
}
// You get 2 lives
// You get 1 life
// Good luck!
```

`"medium"` matched, so JavaScript ran the `"medium"` line… and then, with no `break` to stop it, it fell straight through the `"hard"` and `default` lines too. Add a `break;` at the end of each case and only `"You get 2 lives"` would print.

### Grouping cases on purpose

Fall-through is usually a bug, but it has one great use: giving **several cases the same code**. Stack the `case` lines on top of each other with nothing in between:

```js run
const day = "Saturday";
let dayType;

switch (day) {
  case "Saturday":
  case "Sunday":
    dayType = "weekend";
    break;
  case "Monday":
  case "Tuesday":
  case "Wednesday":
  case "Thursday":
  case "Friday":
    dayType = "weekday";
    break;
  default:
    dayType = "mystery";
}

console.log(`${day} is a ${dayType} day.`); // Saturday is a weekend day.
```

`"Saturday"` matches the first case, which has no code of its own, so it falls through to the `"Sunday"` case's code, `dayType = "weekend"`, and then `break` stops it. That's much shorter than `day === "Monday" || day === "Tuesday" || ...`.

The `default` at the very end doesn't need a `break`, because there's nothing below it to fall into.

:::quiz
What does this print?

```js
const size = "M";

switch (size) {
  case "S":
    console.log("Small");
  case "M":
    console.log("Medium");
  case "L":
    console.log("Large");
    break;
  default:
    console.log("Unknown size");
}
```

- [ ] Medium
- [x] Medium, then Large
- [ ] Medium, then Large, then Unknown size
- [ ] Small, then Medium, then Large
---
`"M"` matches the second case, so `"Medium"` prints. There's no `break` after it, so it falls through and prints `"Large"` too. Then it hits a `break` and leaves the `switch` — so `default` never runs. Nothing above the matching case (`"Small"`) runs either.
:::

## Choosing the right tool

You now have three ways to make decisions. Here's when to reach for each:

| Situation | Best tool | Example |
| --- | --- | --- |
| Pick one of **two values** | Ternary `? :` | `isMember ? 5 : 10` |
| **One value** compared with many **exact** options | `switch` | menu choice, day name, key pressed |
| **Ranges** (`>`, `<`), several variables, or complex conditions | `if` / `else if` | grades, prices by weight |
| Run some code **only sometimes** | `if` | show a warning |

:::mistake Using switch for ranges
`switch` only checks **exact matches** with `===`. It can't do `>` or `<`:

```js run
const score = 95;
let grade;

switch (score) {
  case score >= 90:
    grade = "A";
    break;
  default:
    grade = "no idea";
}

console.log(grade); // no idea ❌
```

`case score >= 90:` works out `95 >= 90` → `true`, and then asks: is `score === true`? `95` is not `true`, so the case never matches. For ranges, use `if` / `else if`.
:::

:::realworld
`switch` is common wherever a program reacts to **one of many named options**:
- **Games** check which key was pressed: `case "ArrowUp":`, `case "ArrowDown":` …
- **Chat bots and command-line tools** react to commands like `"help"`, `"start"` or `"stop"`.
- **Apps that load data from the internet** react to the server's status code: `case 200:` (OK), `case 404:` (Not Found), `case 500:` (Server Error).
:::

:::quiz
An app must turn a country code (`"US"`, `"FR"`, `"JP"`, `"IN"`, …) into the name of its currency. Which tool fits best?

- [ ] A nested ternary
- [x] `switch`
- [ ] A single `if` with no `else`
---
It's **one value** (the country code) compared with many **exact** options — exactly what `switch` is made for. A nested ternary would be unreadable with that many options, and a single `if` can only handle one case.
:::

## Practice time

Pick the right tool for each job!

:::exercise Item or items?
A shopping cart shows how many items it holds — and the sentence must be correct English.

1. Create a `const` called `label` using a **ternary**: `"item"` when `itemCount` is exactly `1`, otherwise `"items"`.
2. Print exactly: `You have 3 items in your cart.` (Use a template literal with `itemCount` and `label`.)

```js starter
const itemCount = 3;

// 1. Create label with a ternary

// 2. Print the sentence

```

```js solution
const itemCount = 3;

const label = itemCount === 1 ? "item" : "items";

console.log(`You have ${itemCount} ${label} in your cart.`);
```

```js tests
test("label is \"items\" for 3 items", () => {
  expect(label).toBe("items");
});
test("prints \"You have 3 items in your cart.\"", () => {
  expect($logs).toContain("You have 3 items in your cart.");
});
test("uses a ternary (? and :)", () => {
  expect($code).toMatch(/\?[^?]+:/);
});
test("says \"item\" for exactly 1 (we re-run your code with itemCount = 1)", () => {
  const code = $code.replace(/(let|const)\s+itemCount\s*=\s*[^;\n]*/, "$1 itemCount = 1");
  const lines = [];
  const result = new Function("console", code + "\nreturn label;")({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(result).toBe("item");
  expect(lines).toContain("You have 1 item in your cart.");
});
test("says \"items\" for 0 (we re-run your code with itemCount = 0)", () => {
  const code = $code.replace(/(let|const)\s+itemCount\s*=\s*[^;\n]*/, "$1 itemCount = 0");
  const result = new Function("console", code + "\nreturn label;")({ log() {} });
  expect(result).toBe("items");
});
```

hint: The shape is `condition ? valueIfTrue : valueIfFalse`.
hint: `const label = itemCount === 1 ? "item" : "items";`
hint: `` console.log(`You have ${itemCount} ${label} in your cart.`); ``
:::

:::exercise Vending machine
Program a vending machine. Use a **`switch`** on `buttonCode` to set `snack`:

| Code | Snack |
| --- | --- |
| `"A1"` | `"Chips"` |
| `"A2"` | `"Cookies"` |
| `"B1"` | `"Water"` |
| `"B2"` | `"Orange juice"` |
| anything else | `"Unknown code"` |

Then print exactly: `You got: Orange juice`

```js starter
const buttonCode = "B2";
let snack;

// 1. Set snack with a switch


// 2. Print "You got: ..."

```

```js solution
const buttonCode = "B2";
let snack;

switch (buttonCode) {
  case "A1":
    snack = "Chips";
    break;
  case "A2":
    snack = "Cookies";
    break;
  case "B1":
    snack = "Water";
    break;
  case "B2":
    snack = "Orange juice";
    break;
  default:
    snack = "Unknown code";
}

console.log(`You got: ${snack}`);
```

```js tests
test("B2 gives \"Orange juice\"", () => {
  expect(snack).toBe("Orange juice");
});
test("prints \"You got: Orange juice\"", () => {
  expect($logs).toContain("You got: Orange juice");
});
test("uses switch, case and break", () => {
  expect($code).toMatch(/switch\s*\(/);
  expect($code).toMatch(/case\s/);
  expect($code).toMatch(/break/);
});
test("A1 gives \"Chips\" (we re-run your code with buttonCode = \"A1\")", () => {
  const code = $code.replace(/(let|const)\s+buttonCode\s*=\s*[^;\n]*/, "$1 buttonCode = \"A1\"");
  const result = new Function("console", code + "\nreturn snack;")({ log() {} });
  expect(result).toBe("Chips");
});
test("A2 gives \"Cookies\" (we re-run your code with buttonCode = \"A2\")", () => {
  const code = $code.replace(/(let|const)\s+buttonCode\s*=\s*[^;\n]*/, "$1 buttonCode = \"A2\"");
  const result = new Function("console", code + "\nreturn snack;")({ log() {} });
  expect(result).toBe("Cookies");
});
test("an unknown code gives \"Unknown code\" (we re-run your code with buttonCode = \"Z9\")", () => {
  const code = $code.replace(/(let|const)\s+buttonCode\s*=\s*[^;\n]*/, "$1 buttonCode = \"Z9\"");
  const result = new Function("console", code + "\nreturn snack;")({ log() {} });
  expect(result).toBe("Unknown code");
});
```

hint: Start with `switch (buttonCode) {` and one `case "A1":` for each code.
hint: Every case needs a `break;` at the end — otherwise it falls through into the next snack!
hint: Use `default:` for `"Unknown code"`.
:::

:::exercise Days in a month
Use a `switch` with **grouped cases** to set `days` to the number of days in `month` (ignore leap years):

- `"February"` → `28`
- `"April"`, `"June"`, `"September"`, `"November"` → `30`
- `"January"`, `"March"`, `"May"`, `"July"`, `"August"`, `"October"`, `"December"` → `31`
- anything else → `0`

Then print exactly: `April has 30 days.`

Stack the cases that share an answer, so you only need one `break` per group.

```js starter
const month = "April";
let days;

// 1. Set days with a switch (group the cases!)


// 2. Print "... has ... days."

```

```js solution
const month = "April";
let days;

switch (month) {
  case "February":
    days = 28;
    break;
  case "April":
  case "June":
  case "September":
  case "November":
    days = 30;
    break;
  case "January":
  case "March":
  case "May":
  case "July":
  case "August":
  case "October":
  case "December":
    days = 31;
    break;
  default:
    days = 0;
}

console.log(`${month} has ${days} days.`);
```

```js tests
test("April has 30 days", () => {
  expect(days).toBe(30);
});
test("prints \"April has 30 days.\"", () => {
  expect($logs).toContain("April has 30 days.");
});
test("uses a switch", () => {
  expect($code).toMatch(/switch\s*\(/);
});
test("February has 28 days (we re-run your code with month = \"February\")", () => {
  const code = $code.replace(/(let|const)\s+month\s*=\s*[^;\n]*/, "$1 month = \"February\"");
  const result = new Function("console", code + "\nreturn days;")({ log() {} });
  expect(result).toBe(28);
});
test("July and December have 31 days (we re-run your code with each)", () => {
  const july = $code.replace(/(let|const)\s+month\s*=\s*[^;\n]*/, "$1 month = \"July\"");
  const december = $code.replace(/(let|const)\s+month\s*=\s*[^;\n]*/, "$1 month = \"December\"");
  expect(new Function("console", july + "\nreturn days;")({ log() {} })).toBe(31);
  expect(new Function("console", december + "\nreturn days;")({ log() {} })).toBe(31);
});
test("November has 30 days, and a made-up month gives 0 (we re-run your code with each)", () => {
  const november = $code.replace(/(let|const)\s+month\s*=\s*[^;\n]*/, "$1 month = \"November\"");
  const madeUp = $code.replace(/(let|const)\s+month\s*=\s*[^;\n]*/, "$1 month = \"Smarch\"");
  expect(new Function("console", november + "\nreturn days;")({ log() {} })).toBe(30);
  expect(new Function("console", madeUp + "\nreturn days;")({ log() {} })).toBe(0);
});
```

hint: Grouped cases look like `case "April":` then `case "June":` on the next line, with no code between them.
hint: After each group's code, add `break;`. The `default:` gives `days = 0`.
hint: `` console.log(`${month} has ${days} days.`); ``
:::

## Recap

:::summary
- The ternary `condition ? a : b` gives `a` when the condition is truthy and `b` when it's falsy: `const type = age >= 18 ? "adult" : "child";`
- A ternary is an expression (a value), so it fits inside template literals: `` `${n} ${n === 1 ? "item" : "items"}` ``
- Use one ternary to pick between two values; don't nest them, and don't use them to run actions — use `if` / `else` instead.
- `switch (value)` jumps to the `case` that matches the value exactly (using `===`); `default` runs when nothing matches.
- End each `case` with `break;` — otherwise the code **falls through** into the cases below.
- Stack `case` lines with no code between them to give several values the same code.
- Ternary for two values, `switch` for one value with many exact matches, `if` / `else if` for ranges and complex conditions.
:::

:::glossary
- **Ternary operator**: The `condition ? a : b` operator, which picks one of two values; the only JavaScript operator with three parts.
- **switch statement**: A statement that compares one value against a list of `case`s and runs the code of the one that matches.
- **case**: One possible match inside a `switch`, written `case value:`.
- **break**: A keyword that immediately jumps out of the current `switch` (or loop).
- **Fall-through**: When a `switch` keeps running into the next cases because a `break` is missing.
:::

Congratulations — you've finished **Making Decisions**! Your code can now compare, combine and choose. 🎉

Next up: [The for loop](lesson:for-loop) — make your code repeat work, so you never have to copy and paste a line ten times again.
