---
id: naming-and-var
title: Naming Things (and the Old var)
subtitle: Good names make code read like a story
minutes: 15
---

A famous programmer joke, credited to Phil Karlton, goes: *"There are only two hard things in Computer Science: cache invalidation and naming things."* (Don't worry about the first one!) The joke is funny because it's true. Names are how your code explains itself — and in this lesson you'll learn the rules JavaScript enforces, the habits professionals follow, and why you'll still see an old keyword called `var` out in the wild.

:::goals
- Know the rules every variable name must follow
- Name things the way professional developers do (camelCase and friends)
- Tell a good name from a bad one
- Understand what `var` is and why modern code avoids it
- Avoid creating accidental global variables
:::

## Why names matter

Here are two programs. They do **exactly** the same thing. Run them both:

```js run
const a = 3;
const b = 12;
const c = a * b;
console.log(c); // 36
```

```js run
const ticketCount = 3;
const pricePerTicket = 12;
const totalPrice = ticketCount * pricePerTicket;
console.log(totalPrice); // 36
```

JavaScript doesn't care which one you write. But imagine opening the first one six months from now. What is `a`? What does `c` mean? The second program **explains itself**: you can read it almost like a sentence.

:::analogy
Picture a kitchen where every jar is labelled **"stuff"**, **"thing 2"** or **"misc"**. You'd have to open and taste every jar to find the sugar. Now picture jars labelled **"brown sugar"**, **"sea salt"** and **"chili flakes"**. Same jars, same contents — but now anyone can cook in that kitchen. Variable names are the labels on your jars.
:::

Developers often say that code is **read far more often than it is written**. You write a line once, but you (and your teammates) will read it again and again while fixing bugs and adding features. Good names save all that reading time.

## The rules: what JavaScript allows

JavaScript has a few strict rules for names. Break one and you get an error:

1. Names can contain **letters**, **digits**, **underscores** `_` and **dollar signs** `$`.
2. A name **can't start with a digit**.
3. **No spaces, dashes or other symbols.** (A dash `-` means *minus* in JavaScript!)
4. Names are **case-sensitive**: `score`, `Score` and `SCORE` are three different names.
5. You can't use **reserved words** — words that already have a special meaning in JavaScript, such as `const`, `if`, `for`, `function`, `return`, `class`, `true`, `false`, `null` and `typeof`.

| Name | Allowed? | Why |
| --- | --- | --- |
| `score` | ✅ | Only letters |
| `player2` | ✅ | Digits are fine (just not first) |
| `_count` | ✅ | Underscore is allowed, even at the start |
| `$price` | ✅ | Dollar sign is allowed |
| `2ndPlace` | ❌ | Starts with a digit |
| `first name` | ❌ | Contains a space |
| `first-name` | ❌ | `-` means minus |
| `class` | ❌ | Reserved word |

Breaking these rules is a grammar mistake, so you get a **SyntaxError** and nothing runs:

```js run error
let first-name = "Maya"; // ❌ SyntaxError: Unexpected token '-'
```

And because names are case-sensitive, a wrong capital letter means JavaScript is looking for a completely different variable:

```js run error
const city = "Rome";
console.log(City); // ❌ ReferenceError: City is not defined
```

:::note
Letters from other alphabets (like `é`, `ñ` or `名`) are technically allowed in names. But most teams stick to plain English letters so everyone can type and read every name easily. This course does the same.
:::

:::quiz
Which of these are valid variable names? (Select all that apply.)

- [x] `userName`
- [ ] `user-name`
- [x] `_total`
- [ ] `3dModel`
---
`userName` (letters only) and `_total` (underscore, then letters) follow the rules. `user-name` contains a dash, which JavaScript reads as *minus*. `3dModel` starts with a digit, which isn't allowed.
:::

## The conventions: how professionals name things

The rules say what's *allowed*. **Conventions** are the habits that almost every JavaScript developer follows on top of the rules, so that everyone's code looks familiar.

### camelCase for almost everything

In **camelCase**, the first word is lowercase and every following word starts with a capital letter — like the humps on a camel 🐫:

```js run
const firstName = "Maya";
const cartTotal = 59;
let unreadMessageCount = 3;

console.log(firstName, cartTotal, unreadMessageCount); // Maya 59 3
```

Use camelCase for your variables. (You'll use it for functions too, later.)

### Names for yes/no values

Some variables only ever hold "yes" or "no" — in JavaScript, the values `true` or `false`. You'll meet these properly in a few lessons. Their names should read like a **yes/no question**: `isLoggedIn`, `hasPaid`, `canEdit`, `isDarkMode`. When you later read `isLoggedIn`, you instantly know what it holds.

### UPPER_SNAKE_CASE for fixed settings

For values that are **fixed settings for the whole program**, decided before it even runs, developers write the name in capitals with underscores between the words:

```js run
const MAX_PLAYERS = 4;
const TAX_RATE = 0.25;

const price = 40;
const priceWithTax = price + price * TAX_RATE;

console.log("Max players:", MAX_PLAYERS); // Max players: 4
console.log("Price with tax:", priceWithTax); // Price with tax: 50
```

Notice that `price` and `priceWithTax` are also `const`, but they're normal camelCase. **Not every `const` is UPPER_SNAKE_CASE** — only the "settings" kind of value that you might find at the top of a file, like a maximum, a limit or a rate.

| Style | Looks like | Used for in JavaScript |
| --- | --- | --- |
| camelCase | `cartTotal` | Variables (and later, functions) |
| UPPER_SNAKE_CASE | `MAX_PLAYERS` | Fixed configuration values |
| PascalCase | `ShoppingCart` | Classes (you'll meet them in Module 11) |
| snake_case | `cart_total` | Rare in JavaScript (common in Python) |
| kebab-case | `cart-total` | ❌ Not allowed as a JavaScript name (but common in CSS and web addresses) |

:::realworld
Big companies publish **style guides** that spell out these conventions, such as the Airbnb JavaScript Style Guide and the Google JavaScript Style Guide. Both recommend camelCase for variables. Many teams also use a tool called **ESLint** that automatically warns when a name doesn't follow the team's rules.
:::

## Good names vs bad names

A good name tells you **what the value is** without making you read the rest of the code. Compare:

| ❌ Unclear | ✅ Clear | Why it's better |
| --- | --- | --- |
| `d` | `daysUntilBirthday` | Says exactly what is being counted |
| `data` | `userProfile` | *Which* data? Now we know |
| `temp` | `temperatureCelsius` | Temporary? Temperature? Now it's obvious — with the unit, too |
| `x1`, `x2` | `homeScore`, `awayScore` | Says what each number means |
| `usrNm` | `userName` | No puzzling abbreviations |
| `theTotalPriceOfEverythingInTheCart` | `cartTotal` | Still clear, but much shorter |

A few habits that help:

- **Be specific.** `price` is OK, `ticketPrice` is better if there are several prices.
- **Include units** when they matter: `delaySeconds`, `weightKg`, `distanceMeters`.
- **Avoid abbreviations**, except very common ones everyone knows, like `id`, `url`, `max` and `min`.
- **Be consistent.** If you call it `user` in one place, don't call the same thing `customer` somewhere else.

:::quiz
You need a variable for the number of unread messages in a chat app. Which name is best?

- [ ] `n`
- [ ] `unread_msgs_NUM`
- [x] `unreadMessageCount`
- [ ] `theNumberOfMessagesThatHaveNotBeenReadYet`
---
`unreadMessageCount` is clear, follows camelCase, and isn't too long. `n` says nothing, `unread_msgs_NUM` mixes styles and abbreviations, and the last one is so long it's tiring to read.
:::

## The old way: var

Before 2015, JavaScript had only one way to create a variable: the keyword **`var`**.

```js run
var city = "Lisbon";
console.log(city); // Lisbon
```

In 2015, a big update to the language (called ES6) added `let` and `const`, and modern code uses them instead. But you'll still see `var` in older code, older tutorials and many answers online, so you need to recognize it — and know why to avoid it. `var` has three surprising behaviors:

### 1. You can create the same var twice

```js run
var score = 10;
// ...imagine 200 lines of code here...
var score = 0; // No error! The old score is silently replaced.
console.log(score); // 0
```

With `let`, creating `score` a second time is a SyntaxError — which is a **good thing**, because it catches the mistake right away instead of silently wiping out your value.

### 2. var ignores blocks

Curly braces `{ }` group lines of code into a **block**. (You'll use blocks all the time starting in Module 3, for example with `if`.) A variable made with `let` or `const` inside a block stays inside that block. A `var` leaks out:

```js run
{
  var leakyNote = "I escaped the block!";
}
console.log(leakyNote); // I escaped the block!
```

If you change `var` to `let` above and run it again, you get `ReferenceError: leakyNote is not defined` — the variable stays safely inside its block. That's what you want: variables that only exist where they're needed. (The full story is in [Scope](lesson:scope).)

### 3. var can be used before its line

```js run
console.log(prize); // undefined  (no error!)
var prize = "Gold medal";
```

You'd expect an error here — `prize` doesn't exist yet! Instead, JavaScript prints `undefined`, which is its way of saying "there's no value here yet". (You'll meet `undefined` properly in a few lessons.) With `let`, you'd get a clear error: `Cannot access 'prize' before initialization`. This strange behavior is called **hoisting** — you'll learn exactly how it works in [Hoisting](lesson:hoisting).

:::tip The modern rule
**Never use `var` in new code.** Use `const` by default, and `let` when the value needs to change. When you read old code with `var`, mentally translate it to `let`.
:::

:::quiz
What does this code print?

```js
var color = "red";
var color = "blue";
console.log(color);
```

- [ ] red
- [x] blue
- [ ] A SyntaxError
---
`var` lets you create the same variable twice without any complaint, so the second line silently replaces `"red"` with `"blue"`. With `let`, the second line would be a SyntaxError — which would have warned you about the mistake.
:::

## Accidental globals: forgetting the keyword

What happens if you forget `let` or `const` completely? Look closely at line 2:

```js run
let total = 0;
totl = 50; // Typo! No error...

console.log(total); // 0   ← the change went nowhere
console.log(totl); // 50  ← a brand-new variable was created by accident
```

When you assign a value to a name that was **never declared**, JavaScript (in its default, relaxed mode) doesn't complain. It quietly creates a brand-new **global variable** — a variable that can be seen and changed from anywhere in the program.

That's bad for two reasons:

- **Typos become silent bugs**, like `totl` above. You think you updated `total`, but you didn't, and there's no error to warn you.
- **Global variables can be changed by any code, anywhere.** In a big app, that makes bugs very hard to track down.

:::mistake Forgetting let or const
```js
score = 100; // ❌ creates an accidental global
```

```js
let score = 100; // ✅ declared properly
```

Always create a variable with `const` or `let` **before** you use it. Modern JavaScript code often runs in **strict mode** — a stricter setting of the language where `totl = 50` throws `ReferenceError: totl is not defined` instead of silently creating a variable. (JavaScript modules and classes, which you'll meet later, use strict mode automatically.)
:::

Professional teams also use tools like ESLint, which flag undeclared variables as soon as you type them — before the code ever runs.

## Practice time

Time to put your naming skills to work! Press **Run tests** to check each challenge.

:::exercise Rename the mystery variables
This code works, but the names `a`, `b` and `c` tell you nothing. Rename them:

- `a` → `ticketCount`
- `b` → `ticketPrice`
- `c` → `totalCost`

Make sure **every** place that uses an old name uses the new one, and that the program still prints `100`.

```js starter
const a = 4;
const b = 25;
const c = a * b;
console.log(c);
```

```js solution
const ticketCount = 4;
const ticketPrice = 25;
const totalCost = ticketCount * ticketPrice;
console.log(totalCost);
```

```js tests
test("ticketCount is 4 and ticketPrice is 25", () => {
  expect(ticketCount).toBe(4);
  expect(ticketPrice).toBe(25);
});
test("totalCost is 100", () => {
  expect(totalCost).toBe(100);
});
test("totalCost is calculated from the two other variables", () => {
  expect($code).toMatch(/totalCost\s*=\s*(ticketCount\s*\*\s*ticketPrice|ticketPrice\s*\*\s*ticketCount)/);
});
test("the old names a, b and c are gone", () => {
  expect($code).not.toMatch(/(const|let)\s+[abc]\b/);
});
test("still prints 100", () => {
  expect($logs).toContain("100");
});
```

hint: Change the name on each `const` line, and also everywhere the name is *used* (on the right side of `=` and inside `console.log`).
hint: The third line should become `const totalCost = ticketCount * ticketPrice;`
:::

:::exercise Modernize the code
This code from an old project uses `var`. Bring it up to date:

- Replace every `var` with `const` or `let`.
- Use `let` **only** for the variable that changes; use `const` for the others.

It should still print `Corner Cafe had 17 visitors`.

```js starter
var shopName = "Corner Cafe";
var openingHour = 8;
var visitors = 0;

visitors = visitors + 12;
visitors = visitors + 5;

console.log(shopName, "had", visitors, "visitors");
```

```js solution
const shopName = "Corner Cafe";
const openingHour = 8;
let visitors = 0;

visitors = visitors + 12;
visitors = visitors + 5;

console.log(shopName, "had", visitors, "visitors");
```

```js tests
test("doesn't use var anymore", () => {
  expect($code).not.toMatch(/\bvar\s/);
});
test("uses const for shopName and openingHour", () => {
  expect($code).toMatch(/const\s+shopName\s*=/);
  expect($code).toMatch(/const\s+openingHour\s*=/);
});
test("uses let for visitors (because it changes)", () => {
  expect($code).toMatch(/let\s+visitors\s*=/);
});
test("visitors ends up as 17", () => {
  expect(visitors).toBe(17);
});
test("prints: Corner Cafe had 17 visitors", () => {
  expect($logs).toContain("Corner Cafe had 17 visitors");
});
```

hint: Which variable gets a new value later in the code? That one needs `let`.
hint: `shopName` and `openingHour` never change, so they should be `const`.
hint: Only change the first three lines — the rest of the code can stay the same.
:::

:::exercise Game settings
Set up the variables for a video game, using the naming conventions from this lesson:

1. Create a fixed setting called `MAX_LEVEL` with the value `10`.
2. Create a `const` called `playerName` with the value `"Nova"`.
3. Create a `let` called `currentLevel` with the value `1`.
4. Level up once: add `1` to `currentLevel`.
5. Print `Nova is on level 2 of 10` using `console.log` with the three variables and commas.

```js starter
// 1. The maximum level (a fixed setting)

// 2. The player's name

// 3. The current level

// 4. Level up once

// 5. Print the message

```

```js solution
const MAX_LEVEL = 10;
const playerName = "Nova";
let currentLevel = 1;

currentLevel = currentLevel + 1;

console.log(playerName, "is on level", currentLevel, "of", MAX_LEVEL);
```

```js tests
test("MAX_LEVEL is a const holding 10", () => {
  expect(MAX_LEVEL).toBe(10);
  expect($code).toMatch(/const\s+MAX_LEVEL\s*=/);
});
test("playerName is a const holding \"Nova\"", () => {
  expect(playerName).toBe("Nova");
  expect($code).toMatch(/const\s+playerName\s*=/);
});
test("currentLevel is created with let and ends up as 2", () => {
  expect($code).toMatch(/let\s+currentLevel\s*=/);
  expect(currentLevel).toBe(2);
});
test("levels up by adding 1 to currentLevel (not by typing 2 directly)", () => {
  expect($code).toMatch(/currentLevel\s*=\s*currentLevel\s*\+\s*1|currentLevel\s*\+=\s*1|currentLevel\+\+/);
});
test("prints: Nova is on level 2 of 10", () => {
  expect($logs).toContain("Nova is on level 2 of 10");
});
```

hint: Fixed settings use UPPER_SNAKE_CASE: `const MAX_LEVEL = 10;`
hint: To level up, write `currentLevel = currentLevel + 1;` (no `let` the second time).
hint: `console.log(playerName, "is on level", currentLevel, "of", MAX_LEVEL);` — commas add the spaces for you.
:::

## Recap

Naming is a skill you'll use in every single line of code you ever write. You're now naming things like a pro — and you can spot old `var` code from a mile away. 🏷️

:::summary
- Variable names may contain letters, digits, `_` and `$`, but can't start with a digit, contain spaces or dashes, or be a reserved word like `const` or `if`.
- Names are case-sensitive: `score` and `Score` are two different variables.
- Use **camelCase** for variable names: `firstName`, `cartTotal`.
- Name yes/no (`true`/`false`) values like questions: `isLoggedIn`, `hasPaid`, `canEdit`.
- Use **UPPER_SNAKE_CASE** for fixed configuration values: `const MAX_PLAYERS = 4;`
- Good names are descriptive and specific: `daysUntilBirthday`, not `d`.
- `var` is the old way to create variables. Avoid it: it can be created twice without an error, it leaks out of blocks, and it can be used before its line (giving `undefined`). Use `const` and `let`.
- Assigning to a name that was never declared (`totl = 50;`) can silently create an accidental global variable. Always declare variables with `const` or `let`.
:::

:::glossary
- **Naming convention**: A naming habit most developers follow (like camelCase), even though JavaScript doesn't force it.
- **camelCase**: Writing multi-word names with the first word lowercase and each next word capitalized, like `cartTotal`.
- **UPPER_SNAKE_CASE**: Writing names in capital letters with underscores between words, like `MAX_PLAYERS`. Used for fixed settings.
- **Reserved word**: A word with a special meaning in JavaScript (like `const`, `if` or `class`) that can't be used as a name.
- **Block**: A group of statements wrapped in curly braces `{ }`.
- **Global variable**: A variable that can be seen and changed from anywhere in the program.
:::

Next up: [Data Types: The Kinds of Values](lesson:data-types) — why `5 + 5` is `10` but `"5" + "5"` is `"55"`.
