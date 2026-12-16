---
id: scope
title: "Scope: Where Variables Live"
subtitle: Who can see which variable — and why that's a good thing
minutes: 18
---

You've already bumped into this: a parameter can't be used outside its function. That's not a bug — it's one of the most important rules in programming, called **scope**. Scope decides *where* each variable can be seen. It's the reason thousands of developers can work on the same app — like Facebook or Google Docs — without their variable names crashing into each other.

:::goals
- Explain what scope is and why it exists
- Tell global, function and block scope apart
- Understand how JavaScript looks outward for a variable (the scope chain)
- Recognize shadowing, and know why to avoid global variables
:::

## What is scope?

Let's start with an error you can probably predict:

```js run error
function makeSandwich() {
  const filling = "cheese";
  console.log(`Making a ${filling} sandwich`);
}

makeSandwich(); // Making a cheese sandwich
console.log(filling); // ❌ ReferenceError: filling is not defined
```

`filling` was created **inside** `makeSandwich`, so it only exists inside `makeSandwich`. Outside, JavaScript has never heard of it.

**Scope** is the area of your code where a variable exists and can be used. Every variable has one, decided by **where you declare it**.

:::analogy
Think of your program as a **house**, where each function is a **room with one-way mirror windows**.

- From inside a room, you can look out and see everything in the hallway and the garden.
- From outside, you **can't** see into the room.

Things you keep in a room (variables declared inside a function) are private to that room. Things in the hallway (variables declared outside every function) can be seen from every room.
:::

Why would a language hide variables on purpose? Two big reasons:

- **Privacy:** a function's working variables are its own business. Nobody outside can mess them up by accident.
- **No name clashes:** two functions can each have a variable called `total` without interfering with each other.

## Global scope and function scope

A variable declared **outside** all functions (and outside any `{ }` block — more on blocks soon) lives in the **global scope**. It can be seen everywhere — including inside functions:

```js run
const storeName = "Corner Shop"; // global

function printHeader() {
  console.log(`Welcome to ${storeName}`); // can see the global variable
}

printHeader(); // Welcome to Corner Shop
console.log(storeName); // Corner Shop
```

A variable declared **inside** a function lives in that function's scope. It's called a **local variable**. Parameters are local variables too.

Local variables are created fresh **every time the function is called**, and thrown away when it finishes:

```js run
function countVisit() {
  let visits = 0;
  visits = visits + 1;
  console.log(`Visits: ${visits}`);
}

countVisit(); // Visits: 1
countVisit(); // Visits: 1
countVisit(); // Visits: 1
```

Always `1`! Each call gets a brand-new `visits` that starts at `0`. If you want a value to survive between calls, it has to live *outside* the function. (There's also a clever trick for this called a *closure* — you'll learn it in [Closures](lesson:closures).)

And because each function has its own scope, different functions can reuse the same names safely:

```js run
function getCartTotal() {
  const total = 20 + 15;
  return total;
}

function getShippingTotal() {
  const total = 3 * 2;
  return total;
}

console.log(getCartTotal()); // 35
console.log(getShippingTotal()); // 6
```

Two variables called `total`, zero conflict. 🎉

:::realworld
Big apps like Spotify or Amazon contain **hundreds of thousands** of functions, written by different people over many years. Function scope is what lets each developer use everyday names like `total`, `count` and `result` inside their own functions without worrying about anyone else's code.
:::

:::quiz
What happens when this code runs?

```js
function setLevel() {
  const level = 5;
}

setLevel();
console.log(level);
```

- [ ] It prints `5`
- [ ] It prints `undefined`
- [x] A `ReferenceError`: `level` is not defined
- [ ] It prints `0`
---
`level` is a local variable of `setLevel`. It only exists while the function runs, and only inside it. On the last line we're outside the function, where `level` doesn't exist at all — so JavaScript throws a `ReferenceError`. (If you want the value outside, `return` it!)
:::

## Block scope: let and const stay inside { }

Functions aren't the only things with curly braces. `if` statements and loops have them too — and any pair of `{ }` wrapping lines of code (called a **block**) creates a **block scope**. Variables made with `let` and `const` inside a block only exist inside that block:

```js run
const temperature = 30;

if (temperature > 25) {
  const advice = "Wear sunscreen!";
  console.log(advice); // Wear sunscreen!
}

// advice doesn't exist out here
console.log(typeof advice); // undefined
```

(`typeof` is a safe way to ask about a name that doesn't exist here — it answers `"undefined"` instead of throwing an error.)

Loop counters declared with `let` belong to the loop:

```js run error
for (let i = 1; i <= 3; i++) {
  console.log(`Lap ${i}`);
}

console.log(i); // ❌ ReferenceError: i is not defined
```

Remember the old `var` from [Naming things](lesson:naming-and-var)? It **ignores** blocks — it only respects function walls. That's one more reason modern code avoids it:

```js run
if (true) {
  var oldStyle = "I escaped the block!";
  let modernStyle = "I stay inside";
}

console.log(oldStyle); // I escaped the block!
console.log(typeof modernStyle); // undefined
```

:::mistake Declaring a variable inside a block, then using it outside
This doesn't work, because each `result` only lives inside its own block:

```js
if (score >= 50) {
  let result = "pass";
} else {
  let result = "fail";
}
console.log(result); // ❌ ReferenceError
```

Fix: declare the variable **before** the block, and only *assign* it inside:

```js run
const score = 72;
let result;

if (score >= 50) {
  result = "pass";
} else {
  result = "fail";
}

console.log(result); // pass
```
:::

:::quiz
Which variables can be used on the line marked `← here`? (Select all that apply.)

```js
const a = 1;

function demo() {
  const b = 2;
  if (true) {
    const c = 3;
    var d = 4;
  }
  // ← here
}
```

- [x] `a`
- [x] `b`
- [ ] `c`
- [x] `d`
---
`a` is global, so it's visible everywhere. `b` belongs to `demo`, and we're still inside `demo`. `c` was made with `const` inside the `if` block, so it disappeared when the block ended. `d` was made with `var`, which ignores blocks and belongs to the whole function — so it's still visible (one of `var`'s confusing habits).
:::

## Looking outward: the scope chain

Scopes can sit inside other scopes — a block inside a function, or even a function inside another function. (Yes, you can declare a function inside a function! It's then private to the outer function, like any local variable.)

When JavaScript meets a variable name, it searches for it in this order:

1. The **current** scope.
2. The scope **around** it.
3. The next one out… all the way to the **global** scope.
4. Not found anywhere? → `ReferenceError`.

The first match wins. This path is called the **scope chain**.

```js run
const country = "Japan"; // global

function planTrip() {
  const city = "Kyoto"; // planTrip's scope

  function planDay() {
    const activity = "visit temples"; // planDay's scope
    console.log(`In ${city}, ${country}: ${activity}`);
  }

  planDay();
}

planTrip(); // In Kyoto, Japan: visit temples
```

Here's how JavaScript finds each name used inside `planDay`:

| Name | In `planDay`? | In `planTrip`? | In global? |
| --- | --- | --- | --- |
| `activity` | ✅ found | — | — |
| `city` | ❌ | ✅ found | — |
| `country` | ❌ | ❌ | ✅ found |

The search only ever goes **outward**, never inward:

```text
┌─ global ─────────────────────────────┐
│  country                             │
│  ┌─ planTrip ──────────────────────┐ │
│  │  city                           │ │
│  │  ┌─ planDay ─────────────────┐  │ │
│  │  │  activity                 │  │ │
│  │  │  (can see city, country)  │  │ │
│  │  └───────────────────────────┘  │ │
│  │  (can see country, NOT activity)│ │
│  └─────────────────────────────────┘ │
│  (sees only country)                 │
└──────────────────────────────────────┘
```

:::deep Lexical scope
Notice that the scope chain follows where functions are **written** in your code, not where they happen to be called from. `planDay` can see `city` because it's *written inside* `planTrip`. This is called **lexical scope** ("lexical" means "about the written text"). It's the key that unlocks one of JavaScript's most powerful features, [closures](lesson:closures).
:::

:::quiz
What does this print?

```js
const greeting = "Hello";

function outer() {
  const name = "Kai";

  function inner() {
    const punctuation = "!";
    console.log(greeting + ", " + name + punctuation);
  }

  inner();
}

outer();
```

- [ ] `ReferenceError: name is not defined`
- [x] `Hello, Kai!`
- [ ] `Hello, undefined!`
- [ ] `ReferenceError: greeting is not defined`
---
`inner` finds `punctuation` in its own scope, then looks outward: `name` is found in `outer`, and `greeting` in the global scope. Inner scopes can always see the variables of the scopes around them.
:::

## Shadowing: same name, different variable

What if an inner scope declares a variable with the **same name** as an outer one? The inner one **shadows** (hides) the outer one — but only inside its own scope. The outer variable isn't changed at all:

```js run
const color = "blue";

function paintRoom() {
  const color = "green"; // a different variable that hides the global one
  console.log(`Inside: ${color}`); // Inside: green
}

paintRoom();
console.log(`Outside: ${color}`); // Outside: blue
```

The scope chain explains it: inside `paintRoom`, JavaScript finds `color` in the current scope first, so it stops searching and never reaches the global `color`.

:::mistake Shadowing by accident
A stray `let` can create a **new** local variable when you meant to update the outer one:

```js run
let score = 0;

function addPoints(points) {
  let score = points; // ❌ a new local variable — the outer score is untouched
  console.log(`Added ${score} points`);
}

addPoints(10); // Added 10 points
console.log(score); // 0
```

The function printed a happy message, but the real `score` never changed. Without `let`, the line would update the outer variable instead. Many teams turn on a code-checker rule that warns about shadowing, and use specific names (`bonusPoints`, `totalScore`) so it can't happen by accident.
:::

:::quiz
What does this print?

```js
let message = "outside";

if (true) {
  let message = "inside";
  console.log(message);
}

console.log(message);
```

- [x] `inside`, then `outside`
- [ ] `inside`, then `inside`
- [ ] `outside`, then `outside`
- [ ] An error: `message` has already been declared
---
The `if` block has its own scope, so `let message` inside it creates a **separate** variable that shadows the outer one. Inside the block we see `"inside"`; after the block ends, that inner variable is gone and the outer `"outside"` is visible again. No error, because the two variables live in different scopes.
:::

## Why global variables cause trouble

Global variables are tempting — every function can reach them! But that's exactly the problem:

- **Anyone can change them.** When a global has the wrong value, *any* function in the whole program could be the culprit.
- **Name clashes.** On a web page, every script — yours, the analytics tracker, the chat widget, the ads — shares one global scope. If two of them create a global called `user`, one overwrites the other.
- **Harder to reuse.** A function that secretly depends on a global only works in a program that has that exact global.

Here's how a global can cause a surprise:

```js run
let discount = 10;

function startFlashSale() {
  discount = 50; // changes the global, for everyone
}

function getPrice(price) {
  return price - (price * discount) / 100;
}

console.log(getPrice(100)); // 90
startFlashSale();
console.log(getPrice(100)); // 50
```

The same call, `getPrice(100)`, gave two different answers. Imagine finding that bug in a program with 500 functions! A safer design passes everything in as **parameters** and hands the result back with **return**:

```js run
function getPrice(price, discountPercent) {
  return price - (price * discountPercent) / 100;
}

console.log(getPrice(100, 10)); // 90
console.log(getPrice(100, 50)); // 50
```

Now everything `getPrice` needs comes in through the front door (parameters), and the result leaves through the back door (`return`). You can read the function and know exactly what affects it.

:::tip Rule of thumb
Keep every variable in the **smallest scope that works**. Global *constants* that never change are fine — like `const TAX_RATE = 0.2;` — because nobody can modify them.
:::

Global clashes were such a common problem on the early web that modern JavaScript added **modules**: every file gets its own scope, and you choose exactly what to share. You'll learn them in [Modules](lesson:modules).

## Practice time

Three scope puzzles. Read the starter code carefully — each one has a scope problem to fix.

:::exercise Get the total out
This code crashes with `ReferenceError: total is not defined`, because `total` only lives inside the function.

Fix it:

1. Make `calculateTotal` **return** the total.
2. Store the result of `calculateTotal(4, 5)` in a top-level `const` called `orderTotal`.
3. Print `orderTotal` (it should print `20`).

```js starter
function calculateTotal(price, quantity) {
  const total = price * quantity;
}

calculateTotal(4, 5);
console.log(total);
```

```js solution
function calculateTotal(price, quantity) {
  const total = price * quantity;
  return total;
}

const orderTotal = calculateTotal(4, 5);
console.log(orderTotal);
```

```js tests
test("calculateTotal(4, 5) returns 20", () => {
  expect(calculateTotal(4, 5)).toBe(20);
});
test("calculateTotal(3, 7) returns 21", () => {
  expect(calculateTotal(3, 7)).toBe(21);
});
test("orderTotal holds 20", () => {
  expect(orderTotal).toBe(20);
});
test("prints 20", () => {
  expect($logs).toContain("20");
});
```

hint: A local variable can't leave its function — but its **value** can, with `return total;`.
hint: Catch the returned value outside: `const orderTotal = calculateTotal(4, 5);`
hint: Then print the new variable: `console.log(orderTotal);`
:::

:::exercise Fix the score keeper
A game keeps the player's score in a variable called `score`. The function `addPoints(points)` is supposed to **add** points to that existing `score`, but right now it crashes.

Fix `addPoints` so the program prints `15`. Don't create a second variable called `score` — update the one that already exists.

```js starter
let score = 0;

function addPoints(points) {
  let score = score + points;
}

addPoints(10);
addPoints(5);
console.log(score);
```

```js solution
let score = 0;

function addPoints(points) {
  score = score + points;
}

addPoints(10);
addPoints(5);
console.log(score);
```

```js tests
test("after adding 10 and 5, score is 15", () => {
  expect(score).toBe(15);
});
test("prints 15", () => {
  expect($logs).toContain("15");
});
test("addPoints(5) adds 5 more to score", () => {
  const before = score;
  addPoints(5);
  expect(score).toBe(before + 5);
});
test("only one variable called score is declared", () => {
  const declarations = $code.match(/\b(let|const|var)\s+score\b/g) || [];
  expect(declarations.length).toBe(1);
});
```

hint: The `let` inside the function creates a **new** local `score` that shadows the outer one.
hint: The crash happens because the new local `score` is being used (`score + points`) before it has a value.
hint: Remove the word `let` inside the function: `score = score + points;`
:::

:::exercise Vowel counter
Write a function `countVowels(text)` that **returns** how many vowels (`a`, `e`, `i`, `o`, `u`, uppercase or lowercase) are in `text`.

Examples: `countVowels("hello")` returns `2`, `countVowels("JavaScript")` returns `3`.

The starter keeps the counter in a **global** variable, which breaks the second call. Delete that global line and keep the counter **inside** the function, so each call starts from zero.

```js starter
let vowelCount = 0;

function countVowels(text) {
  // your code here
}

console.log(countVowels("hello")); // should be 2
console.log(countVowels("hello")); // should be 2 again!
```

```js solution
function countVowels(text) {
  let vowelCount = 0;
  const lowerText = text.toLowerCase();
  for (let i = 0; i < lowerText.length; i++) {
    if ("aeiou".includes(lowerText[i])) {
      vowelCount++;
    }
  }
  return vowelCount;
}

console.log(countVowels("hello")); // should be 2
console.log(countVowels("hello")); // should be 2 again!
```

```js tests
test("countVowels('hello') returns 2", () => {
  expect(countVowels("hello")).toBe(2);
});
test("countVowels('JavaScript') returns 3", () => {
  expect(countVowels("JavaScript")).toBe(3);
});
test("counts uppercase vowels: countVowels('AEIOU') returns 5", () => {
  expect(countVowels("AEIOU")).toBe(5);
});
test("countVowels('rhythm') returns 0", () => {
  expect(countVowels("rhythm")).toBe(0);
});
test("gives the same answer when called again (the counter starts fresh)", () => {
  expect(countVowels("banana")).toBe(3);
  expect(countVowels("banana")).toBe(3);
});
test("no global vowelCount variable anymore", () => {
  expect(typeof vowelCount).toBe("undefined");
});
```

hint: Move `let vowelCount = 0;` to the first line **inside** the function.
hint: Loop over the text with `for (let i = 0; i < text.length; i++)`. To catch capitals too, check a lowercase copy: `text.toLowerCase()`.
hint: `"aeiou".includes(letter)` is `true` when `letter` is a vowel. Add 1 to the counter when it is, and `return vowelCount;` after the loop.
:::

## Recap

:::summary
- **Scope** is the part of your code where a variable exists and can be used. It's decided by where the variable is declared.
- Variables declared outside all functions and blocks are **global** and can be used everywhere.
- Variables and parameters declared inside a function are **local**: invisible outside, and created fresh on every call.
- `let` and `const` are **block-scoped**: declared inside `{ }` (an `if`, a loop), they only exist inside those braces. `var` ignores blocks.
- To find a name, JavaScript searches the current scope, then each scope around it, up to the global scope (the **scope chain**). It never looks inward.
- **Shadowing**: an inner variable with the same name as an outer one hides it inside that scope; the outer one is unchanged.
- Keep variables in the smallest scope possible. Pass data in with parameters and out with `return` instead of sharing global variables.
:::

:::glossary
- **Scope**: The region of code where a variable can be seen and used.
- **Global scope**: The outermost scope; variables declared there are visible everywhere.
- **Local variable**: A variable declared inside a function or block, visible only there.
- **Block scope**: The scope created by a pair of curly braces `{ }`, which `let` and `const` respect.
- **Scope chain**: The path JavaScript follows outward, scope by scope, when looking up a variable.
- **Shadowing**: When an inner variable has the same name as an outer one and hides it.
:::

Next up: [Default parameters & good function habits](lesson:default-params) — give parameters sensible fallback values, and learn the habits that make functions easy to read, test and trust.
