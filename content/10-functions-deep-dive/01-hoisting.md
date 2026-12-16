---
id: hoisting
title: Hoisting & the Temporal Dead Zone
subtitle: Why some things work before their line — and others explode
minutes: 20
---

Here's a puzzle that has confused developers for years: you can call some functions on a line *above* where you wrote them. Try the same with a `let` variable and JavaScript throws an error. Try it with `var` and you get a mysterious `undefined`. The explanation is called **hoisting**. Once you see how JavaScript *prepares* your code before running it, these "weird" behaviors become completely predictable — and you'll be ready for one of the most popular JavaScript interview questions.

:::goals
- Explain hoisting: JavaScript sets up declarations before running any code
- Predict what function declarations, `var`, `let`/`const` and function expressions do before their line
- Understand the Temporal Dead Zone (TDZ) and its error message
- Follow simple rules that make hoisting a non-issue, and know what `"use strict"` does
:::

## A mystery in three parts

Run each of these. All three use something **before** the line that creates it:

```js run
greet("Ana"); // Hello, Ana!

function greet(name) {
  console.log(`Hello, ${name}!`);
}
```

The function was called before it was written — and it **works**.

```js run
console.log(level); // undefined

var level = 3;
```

No error… but the value is `undefined`, not `3`.

```js run error
console.log(score); // ❌ ReferenceError: Cannot access 'score' before initialization

let score = 10;
```

And this one **crashes**. Three kinds of declarations, three different behaviors. By the end of this lesson you'll be able to explain each one.

## How JavaScript really runs your code

JavaScript doesn't start running your code the instant it reads it. For every scope — the whole program, each function every time it's called, and even each `{ }` block — it works in **two passes**:

| Pass | What happens |
| --- | --- |
| 1. **Setup** (also called the *creation phase*) | JavaScript scans the scope for declarations and registers every name in memory. |
| 2. **Execution** | It runs the code line by line, top to bottom, assigning values as each line is reached. |

Because every name is registered in the setup pass, declarations *behave as if* they had been lifted to the top of their scope. That effect is called **hoisting**. (Your code isn't physically moved anywhere — JavaScript already knew the names before it started running.)

:::analogy
Think of a **theater before the show**. The stage manager walks through the hall with the cast list and prepares every seat *before* the curtain goes up:

- **Function declarations** — the actor is already sitting in the seat, in costume, ready to go. You can call on them right away.
- **`var`** — the seat has a name card, but it's **empty**. Ask for this actor early and you get… nobody (`undefined`).
- **`let` / `const`** — the seat is reserved with a **rope across it**: *"Do not use until the actor arrives."* Try to sit there early and security stops you (a `ReferenceError`).
:::

So the difference between our three mysteries is **what the setup pass puts into each name**:

| Declaration | What the setup pass does |
| --- | --- |
| `function greet() { ... }` | Creates `greet` **and** stores the whole function in it |
| `var level = 3;` | Creates `level` and sets it to `undefined` (the `= 3` happens later, in the execution pass) |
| `let score = 10;` / `const` | Creates `score` but leaves it **uninitialized** — locked until its line runs |

## Function declarations: fully hoisted

Because the setup pass stores the **entire** function, you can call a function declaration anywhere in its scope — even above the line where it's written:

```js run
printReport(1250);

function printReport(sales) {
  console.log(`Sales: ${formatMoney(sales)}`); // Sales: $1250.00
  console.log(`Bonus: ${formatMoney(getBonus(sales))}`); // Bonus: $125.00
}

function getBonus(sales) {
  return sales > 1000 ? sales * 0.1 : 0;
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}
```

This lets you write code in a **"newspaper" style**: the headline (what the program does) sits at the top, and the details (helper functions) come below. Many developers love this, because you can understand a file by reading its first few lines.

The same thing happens inside every function: each time a function is called, its own setup pass runs first, so helper functions declared inside it are ready from its first line.

:::realworld
Open a typical Node.js script or a React component file and you'll often see the main logic at the top and small helper function declarations at the bottom. That layout only works because function declarations are hoisted.
:::

## var: hoisted as undefined

`var` is hoisted too — but only the **declaration**, not the **assignment**. Here's the code from the mystery, and how JavaScript effectively treats it:

```js run
console.log(level); // undefined
var level = 3;
console.log(level); // 3
```

```js
var level;          // setup pass: name created, set to undefined
console.log(level); // undefined
level = 3;          // the assignment stays exactly where it was written
console.log(level); // 3
```

And remember: `var` ignores blocks and belongs to the **whole function**. So it gets hoisted to the top of the function, even when it's written inside an `if`:

```js run
function getShippingCost(country) {
  if (country === "US") {
    var cost = 5;
  }
  return cost;
}

console.log(getShippingCost("US")); // 5
console.log(getShippingCost("FR")); // undefined
```

For `"FR"`, the `if` never ran — yet there's no error! `cost` exists (hoisted to the top of the function as `undefined`), so the function quietly returns `undefined`.

:::mistake Trusting var's silent undefined
An error tells you *exactly* where the problem is. A silent `undefined` travels on through your program and shows up somewhere far away — like a checkout page displaying *"Shipping: $undefined"*.

Declare the same variable with `let`, and the bug can't hide anymore:

```js run error
function getShippingCost(country) {
  if (country === "US") {
    let cost = 5;
  }
  return cost; // ❌ ReferenceError: cost is not defined
}

console.log(getShippingCost("FR"));
```

Now the error points straight at the line that needs fixing. (You'll fix this function properly in the practice section.)
:::

:::quiz
What does this print?

```js
console.log(city);
var city = "Lima";
```

- [ ] `Lima`
- [x] `undefined`
- [ ] A `ReferenceError`
- [ ] `null`
---
The declaration `var city` is hoisted and set to `undefined` during the setup pass. The assignment `= "Lima"` stays on its own line, which hasn't run yet when `console.log` executes. So it prints `undefined` — no error, no `"Lima"`.
:::

## let and const: the Temporal Dead Zone

Here's a fact that surprises many people: **`let` and `const` are hoisted too.** The setup pass registers their names. But it doesn't give them a value — they stay **uninitialized** until JavaScript reaches their line.

The stretch of time between the start of the scope and the moment the declaration line runs is called the **Temporal Dead Zone** (TDZ). Touching the variable inside the TDZ throws an error:

```js run error
console.log(price); // ❌ ReferenceError: Cannot access 'price' before initialization
const price = 20;
```

How do we know the name really was hoisted? Look closely at the error messages:

| Code | Error message |
| --- | --- |
| `console.log(nothing);` (never declared anywhere) | `nothing is not defined` |
| `console.log(price); const price = 20;` | `Cannot access 'price' before initialization` |

In the second case, JavaScript clearly **knows** `price` exists (it says "before initialization") — it only refuses to let you use it *yet*. Here's an even stronger proof:

```js run error
const city = "Paris";

function showCity() {
  console.log(city); // ❌ ReferenceError — not "Paris"!
  const city = "Rome";
}

showCity();
```

If the inner `city` weren't hoisted, JavaScript would look outward through the scope chain and print `"Paris"`. Instead, the setup pass registered the inner `city` at the top of `showCity`, so it **shadows** the outer one — and it's still in its TDZ.

The word *temporal* means "about time". The TDZ is about **when** a line runs, not **where** it's written:

```js run
function showTax() {
  console.log(`Tax rate: ${taxRate}`);
}

const taxRate = 0.2;
showTax(); // Tax rate: 0.2
```

`showTax` is *written* above `taxRate`, but it's *called* after the `const taxRate` line has run — the TDZ is already over, so everything works.

```text
{
  // ┐ TDZ for "score": the name exists, but it's locked
  // │ console.log(score);  → ❌ ReferenceError
  // ┘
  let score = 10;      // ← TDZ ends here: score is initialized
  console.log(score);  // ✅ 10
}
```

:::info Why does the TDZ exist?
It's a **safety feature**. `var`'s silent `undefined` caused countless bugs, so when `let` and `const` were added to JavaScript in 2015, they were designed to fail loudly instead: use a variable too early, and you get a clear error on the exact line.
:::

:::quiz
What does this print?

```js
function report() {
  console.log(total);
}

let total = 0;
total = 42;
report();
```

- [ ] A `ReferenceError`, because `report` is written above `let total`
- [ ] `0`
- [x] `42`
- [ ] `undefined`
---
The TDZ is about **time**. By the moment `report()` is *called*, the `let total` line has already run and `total` has been updated to `42`. Where the function is *written* doesn't matter.
:::

## Function expressions and arrows follow their variable

A function expression or arrow function is stored in a **variable** — so it follows that variable's hoisting rules, not the function-declaration rules:

```js run error
console.log(double(4)); // ❌ ReferenceError: Cannot access 'double' before initialization

const double = (n) => n * 2;
```

With `var`, the variable exists early but holds `undefined` — and you can't call `undefined`:

```js run error
console.log(triple(4)); // ❌ TypeError: triple is not a function

var triple = function (n) {
  return n * 3;
};
```

Here's the whole picture in one table:

| Declaration | Hoisted? | Using it before its line gives… |
| --- | --- | --- |
| `function greet() {}` | Yes — with the whole function | ✅ the working function |
| `var x = 5;` | Yes — set to `undefined` | `undefined` (no error!) |
| `let x = 5;` / `const x = 5;` | Yes — but uninitialized (TDZ) | ❌ `ReferenceError: Cannot access 'x' before initialization` |
| `const fn = () => {};` | Like `const` | ❌ `ReferenceError` |
| `var fn = function () {};` | Like `var` | ❌ `TypeError: fn is not a function` |
| `class User {}` *(next module)* | Like `let` | ❌ `ReferenceError` |

:::quiz
A file **ends** with these four declarations. Which lines could you put at the very **top** of that file and run without any error? (Select all that apply.)

```js
function add(a, b) { return a + b; }
const multiply = (a, b) => a * b;
var subtract = function (a, b) { return a - b; };
var answer = 42;
```

- [x] `add(1, 2);`
- [ ] `multiply(1, 2);`
- [ ] `subtract(1, 2);`
- [x] `console.log(answer);`
---
`add` is a function declaration, so it's fully hoisted. `multiply` is in its TDZ (`ReferenceError`). `subtract` is a `var` holding `undefined` at that moment, and calling `undefined` is a `TypeError`. `console.log(answer)` doesn't throw — it prints `undefined` (not `42`!), because only the `var` declaration was hoisted.
:::

## Practical rules (and "use strict")

You don't need to think about hoisting all day. Follow these rules and it will almost never bite you:

1. **Use `const` and `let`, never `var`.** The TDZ turns "used too early" into a clear error instead of a silent `undefined`.
2. **Declare variables before you use them**, near the top of their block.
3. **Calling function declarations before their line is fine** — it's a common, readable style. Be consistent within a project.
4. **Arrow functions in `const` must be defined before they're called.** If you want a "helpers at the bottom" layout, use function declarations for those helpers.

Code-checking tools (*linters*, like ESLint) can enforce these rules automatically, with settings such as `no-var` and `no-use-before-define`.

### Strict mode

JavaScript has an opt-in, stricter mode that turns several silent mistakes into real errors. You switch it on by putting the string `"use strict";` at the very top of a file (or a function).

The most famous difference: assigning to a variable you never declared. Normally that silently creates an accidental global variable (you saw this in [Naming things](lesson:naming-and-var)). In strict mode, it's an error:

```js run error
"use strict";

function startGame() {
  playerName = "Ana"; // ❌ forgot let/const!
}

startGame(); // ReferenceError: playerName is not defined
```

Strict mode also changes what `this` means inside a plain function call — you'll see that in [this, call, apply & bind](lesson:this-call-apply-bind).

:::note You're probably already strict
JavaScript **modules** and **classes** are automatically in strict mode. So in a modern project (React, Vue, Node.js with modules), you're almost certainly using strict mode without ever typing `"use strict"`. This course's editor runs your code in the classic, non-strict mode unless you add the line yourself.
:::

So, why does all of this matter outside of this lesson?

:::realworld
"What does this code print?" puzzles about hoisting are **interview classics** — now you can answer them by asking two questions: *"What did the setup pass put in this name?"* and *"Has the declaration line run yet?"* In real projects, hoisting bugs mostly come from old code that uses `var`, which is one big reason teams replace it with `let` and `const`.
:::

## Practice time

Three hoisting puzzles. In each, read the starter carefully and predict what goes wrong before you fix it.

:::exercise Put the lines in order
The five lines of code in the starter are in the wrong order, so the program crashes with a TDZ error. **Reorder the lines (without changing them)** so the program prints:

```text
Welcome to Corner Café!
Latte: $4.50
```

```js starter
console.log(welcomeMessage);
console.log(`Latte: ${formatPrice(4.5)}`);
const shopName = "Corner Café";
const welcomeMessage = `Welcome to ${shopName}!`;
const formatPrice = (amount) => `$${amount.toFixed(2)}`;
```

```js solution
const shopName = "Corner Café";
const welcomeMessage = `Welcome to ${shopName}!`;
const formatPrice = (amount) => `$${amount.toFixed(2)}`;
console.log(welcomeMessage);
console.log(`Latte: ${formatPrice(4.5)}`);
```

```js tests
test("prints the welcome line and then the latte price", () => {
  expect($logs).toEqual(["Welcome to Corner Café!", "Latte: $4.50"]);
});
test("still uses const for every variable", () => {
  expect($code).toMatch(/const\s+shopName\s*=/);
  expect($code).toMatch(/const\s+welcomeMessage\s*=/);
  expect($code).toMatch(/const\s+formatPrice\s*=/);
  expect($code).not.toMatch(/\bvar\b/);
});
test("formatPrice works: formatPrice(3) returns '$3.00'", () => {
  expect(formatPrice(3)).toBe("$3.00");
});
```

hint: A `const` can't be used before its line has run. Which lines *use* other variables?
hint: `welcomeMessage` uses `shopName`, so `shopName` must come before it. Both `console.log` lines use variables, so they belong at the end.
hint: Order: `shopName`, `welcomeMessage`, `formatPrice`, then the two `console.log` lines.
:::

:::exercise Fix the silent var bug
This function should return `5` for `"US"` and `15` for every other country. Because of `var` hoisting, it silently returns `undefined` for other countries.

Rewrite it **without `var`**: declare `cost` with `let` at the top of the function, starting at `15`, and change it to `5` when the country is `"US"`.

```js starter
function getShippingCost(country) {
  if (country === "US") {
    var cost = 5;
  }
  return cost;
}

console.log(getShippingCost("US")); // 5
console.log(getShippingCost("FR")); // should be 15
```

```js solution
function getShippingCost(country) {
  let cost = 15;
  if (country === "US") {
    cost = 5;
  }
  return cost;
}

console.log(getShippingCost("US")); // 5
console.log(getShippingCost("FR")); // should be 15
```

```js tests
test("getShippingCost('US') returns 5", () => {
  expect(getShippingCost("US")).toBe(5);
});
test("getShippingCost('FR') returns 15", () => {
  expect(getShippingCost("FR")).toBe(15);
});
test("getShippingCost('JP') returns 15", () => {
  expect(getShippingCost("JP")).toBe(15);
});
test("doesn't use var anymore", () => {
  expect($code).not.toMatch(/\bvar\b/);
});
```

hint: Move the declaration out of the `if`, to the first line of the function: `let cost = 15;`
hint: Inside the `if`, only **assign** the new value — no keyword: `cost = 5;`
:::

:::exercise Helpers at the bottom
The first line prints an order description using two helper functions defined **below** it. Right now it crashes, because the helpers are arrow functions stored in `const`.

Keep the `console.log` line as the **first line of code**, and convert **both** helpers into **function declarations** so the program prints `2 x pizza = $24`.

- `getPrice(item)` returns `12` for `"pizza"` and `8` for anything else.
- `describeOrder(item, quantity)` returns text like `"2 x pizza = $24"`.

```js starter
console.log(describeOrder("pizza", 2));

const getPrice = (item) => (item === "pizza" ? 12 : 8);
const describeOrder = (item, quantity) => `${quantity} x ${item} = $${quantity * getPrice(item)}`;
```

```js solution
console.log(describeOrder("pizza", 2));

function getPrice(item) {
  return item === "pizza" ? 12 : 8;
}

function describeOrder(item, quantity) {
  return `${quantity} x ${item} = $${quantity * getPrice(item)}`;
}
```

```js tests
test("prints '2 x pizza = $24'", () => {
  expect($logs[0]).toBe("2 x pizza = $24");
});
test("describeOrder('salad', 3) returns '3 x salad = $24'", () => {
  expect(describeOrder("salad", 3)).toBe("3 x salad = $24");
});
test("getPrice('pizza') returns 12 and getPrice('soup') returns 8", () => {
  expect(getPrice("pizza")).toBe(12);
  expect(getPrice("soup")).toBe(8);
});
test("the console.log line is still the first line of code", () => {
  const lines = $code.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("//"));
  expect(lines[0]).toMatch(/^console\.log\(describeOrder/);
});
test("both helpers are function declarations", () => {
  expect($code).toMatch(/function\s+getPrice\s*\(/);
  expect($code).toMatch(/function\s+describeOrder\s*\(/);
});
```

hint: Function declarations are fully hoisted, so they can be called from lines above them.
hint: `const getPrice = (item) => ...` becomes `function getPrice(item) { return ...; }`
hint: Don't forget the `return` keyword — function declarations have no implicit return.
:::

## Recap

:::summary
- **Hoisting**: before running a scope, JavaScript registers all its declarations, so names exist before their line is reached. The code isn't actually moved.
- Function declarations are fully hoisted: you can call them above the line where they're written.
- `var` is hoisted and set to `undefined`, so using it early gives `undefined` instead of an error. Only the declaration is hoisted, not the assignment.
- `let` and `const` are hoisted but uninitialized: using them before their line throws `ReferenceError: Cannot access 'x' before initialization`. That period is the **Temporal Dead Zone** (TDZ).
- The TDZ is about time: a function may mention a `let`/`const` declared later, as long as it's *called* after that declaration has run.
- Function expressions and arrows follow the rules of their variable: `const` → `ReferenceError`; `var` → `TypeError: x is not a function`.
- `"use strict";` turns silent mistakes into errors (like assigning to an undeclared variable). Modules and classes are strict automatically.
:::

:::glossary
- **Hoisting**: JavaScript's behavior of registering declarations before running code, so names exist from the start of their scope.
- **Setup pass**: The quick pass JavaScript makes over a scope to register its declarations before running the code (also called the creation phase).
- **Initialization**: Giving a variable its very first value.
- **Temporal Dead Zone (TDZ)**: The time between the start of a scope and the moment the line declaring a `let` or `const` variable runs, during which using it throws an error.
- **Strict mode**: An opt-in, stricter version of JavaScript (switched on with `"use strict";`) that turns some silent mistakes into errors.
:::

Next up: [Closures](lesson:closures) — functions that remember the variables from where they were born, even after that place is gone. It's one of JavaScript's superpowers.
