---
id: default-params
title: Default Parameters & Good Function Habits
subtitle: Sensible fallbacks, and the habits that make functions a joy to use
minutes: 20
---

Writing a function that works is step one. Writing a function that's still easy to use, read and fix six months later — by you or a teammate — is what makes a professional. In this lesson you'll learn **default parameters**, a neat fix for missing arguments, plus the everyday habits that experienced developers use to keep their functions clean, safe and trustworthy.

:::goals
- Give parameters default values
- Check inputs and handle bad values gracefully
- Write small functions that do one job, with clear names
- Tell pure functions from functions with side effects
- Document functions with JSDoc comments
:::

## Default parameter values

Remember this bug from [Parameters & arguments](lesson:parameters-arguments)?

```js run
function greet(name) {
  return `Hello, ${name}!`;
}

console.log(greet()); // Hello, undefined!
```

You could fix it with an `if` check, but JavaScript has a much neater tool: give the parameter a **default value** right in the parentheses.

```js run
function greet(name = "friend") {
  return `Hello, ${name}!`;
}

console.log(greet("Maya")); // Hello, Maya!
console.log(greet()); // Hello, friend!
```

`name = "friend"` means: *"if no value arrives for `name`, use `"friend"`."*

:::analogy
Ordering at a coffee shop: *"A latte, please."* You didn't say a size, so the barista makes a **medium** — that's the shop's default. If you say *"a large latte"*, you get large. Default parameters are the function's "medium unless you say otherwise".
:::

Several parameters can have defaults, and they work the same in arrow functions:

```js run
function orderCoffee(size = "medium", milk = "regular") {
  return `One ${size} coffee with ${milk} milk`;
}

console.log(orderCoffee()); // One medium coffee with regular milk
console.log(orderCoffee("large")); // One large coffee with regular milk
console.log(orderCoffee("small", "oat")); // One small coffee with oat milk

const welcome = (name = "guest") => `Welcome, ${name}!`;
console.log(welcome()); // Welcome, guest!
```

:::realworld
Defaults are everywhere in real code: `search(query, page = 1)` starts on the first page of results, `formatPrice(amount, currency = "USD")` assumes dollars, and a video player's `setVolume(level = 50)` starts at half volume. They make functions **easy to call** for the common case, while still allowing every option.
:::

:::quiz
What does this print?

```js
function makeTea(sugar = 1) {
  return `Tea with ${sugar} sugar`;
}

console.log(makeTea(3));
console.log(makeTea());
```

- [ ] `Tea with 1 sugar` twice
- [x] `Tea with 3 sugar`, then `Tea with 1 sugar`
- [ ] `Tea with 3 sugar`, then `Tea with undefined sugar`
- [ ] `Tea with 4 sugar`, then `Tea with 1 sugar`
---
When an argument is passed (`3`), the default is ignored. When it's missing, the default (`1`) is used instead. The default never gets *added* to the argument — it's only a fallback.
:::

## The fine print: when defaults kick in

A default is used **only when the parameter would be `undefined`** — because the argument is missing, or because someone passed `undefined` on purpose. Any other value, even `0`, `""`, `false` or `null`, is respected:

```js run
function setVolume(level = 50) {
  return `Volume: ${level}`;
}

console.log(setVolume()); // Volume: 50
console.log(setVolume(undefined)); // Volume: 50
console.log(setVolume(0)); // Volume: 0
console.log(setVolume(null)); // Volume: null
```

That's exactly what you want: `0` is a perfectly valid volume (mute!).

:::tip Defaults beat the old || trick
In older code you'll see `level = level || 50;`. Remember [truthy & falsy](lesson:truthy-falsy)? `0` is falsy, so that line would turn a deliberate `0` into `50` — a bug. Default parameters don't have this problem.
:::

A default can even use a parameter that comes **before** it:

```js run
function createBox(width, height = width) {
  return `${width} x ${height}`;
}

console.log(createBox(5)); // 5 x 5
console.log(createBox(5, 3)); // 5 x 3
```

:::mistake Putting a default before a required parameter
Arguments fill parameters **in order**, so a default at the front gets in the way:

```js
function createAccount(country = "US", username) {
  return `${username} (${country})`;
}

createAccount("sam_99"); // ❌ "sam_99" lands in country, username is undefined
```

Fix: put the required parameters first and the ones with defaults **last**: `function createAccount(username, country = "US")`.
:::

:::quiz
What does this print?

```js
function addTip(bill, percent = 15) {
  return bill + (bill * percent) / 100;
}

console.log(addTip(100, 0));
```

- [ ] 115
- [x] 100
- [ ] NaN
- [ ] 0
---
`0` was passed for `percent`, and `0` is not `undefined` — so the default `15` is **not** used. The tip is `100 * 0 / 100 = 0`, and the result is `100 + 0 = 100`.
:::

## Checking inputs

A function can receive *anything*: a typo, text typed into a form, or nothing at all. A well-behaved function **checks its inputs** before using them, so bad data doesn't turn into a confusing `NaN` three steps later.

Start with the obvious danger — dividing by zero:

```js run
function getAverage(total, count) {
  if (count === 0) {
    return 0; // nothing to average
  }
  return total / count;
}

console.log(getAverage(90, 3)); // 30
console.log(getAverage(0, 0)); // 0
```

Without the guard clause, `0 / 0` would give `NaN`.

Text from users needs checking too. Remember, input typed into a web page always arrives as a **string**:

```js run
function parseAge(input) {
  const age = Number(input);
  if (Number.isNaN(age) || age < 0 || age > 130) {
    return null; // "no valid age"
  }
  return age;
}

console.log(parseAge("42")); // 42
console.log(parseAge("forty")); // null
console.log(parseAge("-3")); // null
```

Returning `null` is a clear way to say "there's no valid answer". The code that calls `parseAge` can then check `if (age === null)` and show a friendly message like *"Please enter a real age"*.

You can also check the **type** of a value with `typeof`:

```js run
function formatUsername(name) {
  if (typeof name !== "string" || name === "") {
    return "Anonymous";
  }
  return `@${name.toLowerCase()}`;
}

console.log(formatUsername("MayaCodes")); // @mayacodes
console.log(formatUsername(42)); // Anonymous
console.log(formatUsername("")); // Anonymous
```

Returning a safe value (`0`, `null`, `"Anonymous"`) is a good start. Later, in [Throwing your own errors](lesson:throwing-errors), you'll learn a stronger tool: making a function **stop with an error** when it gets bad input.

## Small functions with clear names

Here's a function that does *everything* — calculating, discounting, adding shipping and printing:

```js run
function printOrderSummary(price, quantity, couponPercent) {
  const subtotal = price * quantity;
  let discount = 0;
  if (couponPercent > 0) {
    discount = (subtotal * couponPercent) / 100;
  }
  const total = subtotal - discount + 5;
  console.log(`Subtotal: $${subtotal}`); // Subtotal: $60
  console.log(`Total: $${total}`); // Total: $59
}

printOrderSummary(20, 3, 10);
```

It works, but you can't reuse the discount math anywhere else, you can't get the total **without** printing it, and what's that mysterious `5`? Here's the same logic as small functions, each with **one job**:

```js run
const SHIPPING_COST = 5;

function getSubtotal(price, quantity) {
  return price * quantity;
}

function getDiscount(amount, percent = 0) {
  return (amount * percent) / 100;
}

function getOrderTotal(price, quantity, couponPercent = 0) {
  const subtotal = getSubtotal(price, quantity);
  return subtotal - getDiscount(subtotal, couponPercent) + SHIPPING_COST;
}

console.log(getOrderTotal(20, 3, 10)); // 59
console.log(getOrderTotal(20, 3)); // 65
```

Each piece is short, easy to check on its own, and reusable. The `5` now has a name. And `getOrderTotal` reads almost like a sentence.

:::analogy
A busy restaurant kitchen doesn't have one cook doing everything. There's a station for chopping, one for grilling, one for desserts. Each station does one job well, and the head chef **combines** their work into a meal. Small functions are your kitchen stations.
:::

💡 A handy test: **if you need the word "and" to describe what a function does, it probably wants to be two functions.**

Good names matter just as much. Some common patterns:

| ❌ Unclear | ✅ Clear | Pattern |
| --- | --- | --- |
| `doStuff(x)` | `calculateShipping(weight)` | Verb + what it works on |
| `check(e)` | `isValidEmail(email)` | Yes/no answers start with `is`, `has`, `can` |
| `data()` | `getUserProfile()` | `get…` / `calculate…` for functions that return a value |
| `handle(a, b)` | `addToCart(productId, quantity)` | Parameters named after what they hold |

## Pure functions and side effects

Developers sort functions into two broad groups.

A **pure function**:

1. Always gives the **same output for the same inputs**.
2. Doesn't change anything **outside** itself — it only returns a value.

A **side effect** is anything a function does *besides* returning a value: printing to the console, changing a variable outside the function, saving data, sending a message, changing a web page.

```js run
let totalSales = 0;

// Not pure: it changes a variable outside itself (a side effect)
function recordSale(amount) {
  totalSales = totalSales + amount;
}

// Pure: uses only its inputs, and only returns a result
function addToTotal(currentTotal, amount) {
  return currentTotal + amount;
}

recordSale(30);
console.log(totalSales); // 30
console.log(addToTotal(30, 20)); // 50
console.log(addToTotal(30, 20)); // 50
```

Call `addToTotal(30, 20)` a million times and you'll always get `50`, with nothing else in your program changing. That makes pure functions wonderfully **predictable** and easy to test.

:::analogy
A pure function is like a **calculator**: `2 + 2` always shows `4`, and pressing the buttons doesn't change anything in the world. A function with side effects is like a **vending machine**: you get your snack, but the machine's stock and cash box have changed too.
:::

Side effects aren't bad — an app that never shows, saves or sends anything would be useless! The habit is to keep most of your logic in **pure** functions, and do side effects in a few clear places. "Calculate in the middle, print at the edges."

:::quiz
Which of these functions are pure? (Select all that apply.)

- [x] `const double = (n) => n * 2;`
- [ ] `function logDouble(n) { console.log(n * 2); }`
- [ ] `function addVisit() { visits = visits + 1; }`
- [x] ``const fullName = (first, last) => `${first} ${last}`;``
---
`double` and `fullName` only use their inputs and return a result — pure. `logDouble` prints to the console (a side effect), and `addVisit` changes a variable outside itself (also a side effect).
:::

## Documenting functions with comments

When a function is used by other people (or by you, next month), it helps to describe **what it expects and what it returns**. The most popular format is called **JSDoc**:

```js run
/**
 * Calculates the price after a percentage discount.
 * @param {number} price - The original price.
 * @param {number} [percent=0] - The discount, from 0 to 100.
 * @returns {number} The price after the discount.
 */
function applyDiscount(price, percent = 0) {
  return price - (price * percent) / 100;
}

console.log(applyDiscount(200, 15)); // 170
```

| Piece | Meaning |
| --- | --- |
| `/** ... */` | A JSDoc comment (note the **two** stars at the start) |
| `@param {number} price - ...` | A parameter: its type in `{ }`, its name, and a description |
| `[percent=0]` | Square brackets mean "optional", and `=0` shows the default |
| `@returns {number} ...` | What type of value comes back, and what it means |

It's only a comment — JavaScript ignores it when running — but code editors like VS Code read it and show it as a pop-up hint whenever you use the function. Tools such as TypeScript can even use it to catch mistakes. Popular libraries document every function this way, and the reference pages on [MDN](https://developer.mozilla.org/) follow the same idea, with *parameters* and *return value* sections for every built-in function.

:::tip Comment the "why", not the "what"
Good code already shows *what* it does. Comments are most valuable when they explain *why*:

```js
// ❌ Adds 5 to the total
total = total + 5;

// ✅ Flat delivery fee agreed with our courier
total = total + 5;
```
:::

## Practice time

Put the habits to work: defaults, input checks and small pure functions.

:::exercise Coffee order
Write a function `orderCoffee(size, sugar)` that **returns** a description of the order. Give `size` a default of `"medium"` and `sugar` a default of `0`.

Examples:

- `orderCoffee()` returns `"medium coffee with 0 sugar"`
- `orderCoffee("large")` returns `"large coffee with 0 sugar"`
- `orderCoffee("small", 2)` returns `"small coffee with 2 sugar"`

```js starter
function orderCoffee(size, sugar) {
  // your code here
}

console.log(orderCoffee());
```

```js solution
function orderCoffee(size = "medium", sugar = 0) {
  return `${size} coffee with ${sugar} sugar`;
}

console.log(orderCoffee());
```

```js tests
test("orderCoffee() returns 'medium coffee with 0 sugar'", () => {
  expect(orderCoffee()).toBe("medium coffee with 0 sugar");
});
test("orderCoffee('large') returns 'large coffee with 0 sugar'", () => {
  expect(orderCoffee("large")).toBe("large coffee with 0 sugar");
});
test("orderCoffee('small', 2) returns 'small coffee with 2 sugar'", () => {
  expect(orderCoffee("small", 2)).toBe("small coffee with 2 sugar");
});
test("uses default parameters in the parentheses", () => {
  expect($code).toMatch(/size\s*=\s*["']medium["']/);
  expect($code).toMatch(/sugar\s*=\s*0/);
});
```

hint: Defaults go right inside the parentheses: `function orderCoffee(size = "medium", sugar = 0)`.
hint: Then return a template literal that uses both parameters.
hint: `` return `${size} coffee with ${sugar} sugar`; ``
:::

:::exercise Safe average
Write a function `getAverage(total, count)` that returns `total / count` — but checks its inputs first:

1. If `total` **or** `count` is not a number (use `typeof`), return `null`.
2. If `count` is `0` or less, return `0`.
3. Otherwise, return `total / count`.

Examples: `getAverage(90, 3)` returns `30`, `getAverage(10, 0)` returns `0`, `getAverage("90", 3)` returns `null`.

```js starter
function getAverage(total, count) {
  // your code here
}

console.log(getAverage(90, 3));
```

```js solution
function getAverage(total, count) {
  if (typeof total !== "number" || typeof count !== "number") {
    return null;
  }
  if (count <= 0) {
    return 0;
  }
  return total / count;
}

console.log(getAverage(90, 3));
```

```js tests
test("getAverage(90, 3) returns 30", () => {
  expect(getAverage(90, 3)).toBe(30);
});
test("getAverage(10, 0) returns 0 instead of dividing by zero", () => {
  expect(getAverage(10, 0)).toBe(0);
});
test("getAverage(10, -2) returns 0", () => {
  expect(getAverage(10, -2)).toBe(0);
});
test("getAverage('90', 3) returns null (total isn't a number)", () => {
  expect(getAverage("90", 3)).toBeNull();
});
test("getAverage(90, '3') returns null (count isn't a number)", () => {
  expect(getAverage(90, "3")).toBeNull();
});
```

hint: Start with a guard clause: `if (typeof total !== "number" || typeof count !== "number") { return null; }`
hint: Next guard: `if (count <= 0) { return 0; }`
hint: If both guards pass, the last line is `return total / count;`
:::

:::exercise Order total from small pieces
Build an order calculator out of three small, **pure** functions (they return values and print nothing):

1. `getSubtotal(price, quantity)` returns `price * quantity`.
2. `applyDiscount(amount, percent)` returns the amount minus `percent` percent of it. `percent` defaults to `0`.
3. `getOrderTotal(price, quantity, discountPercent)` returns the final total. `discountPercent` defaults to `0`, and the function must **use the other two functions**.

Examples:

- `getSubtotal(15, 4)` returns `60`
- `applyDiscount(60, 25)` returns `45`, and `applyDiscount(60)` returns `60`
- `getOrderTotal(15, 4, 25)` returns `45`

```js starter
function getSubtotal(price, quantity) {
  // your code here
}

function applyDiscount(amount, percent) {
  // your code here
}

function getOrderTotal(price, quantity, discountPercent) {
  // your code here
}

console.log(getOrderTotal(15, 4, 25));
```

```js solution
function getSubtotal(price, quantity) {
  return price * quantity;
}

function applyDiscount(amount, percent = 0) {
  return amount - (amount * percent) / 100;
}

function getOrderTotal(price, quantity, discountPercent = 0) {
  const subtotal = getSubtotal(price, quantity);
  return applyDiscount(subtotal, discountPercent);
}

console.log(getOrderTotal(15, 4, 25));
```

```js tests
test("getSubtotal(15, 4) returns 60", () => {
  expect(getSubtotal(15, 4)).toBe(60);
});
test("applyDiscount(60, 25) returns 45", () => {
  expect(applyDiscount(60, 25)).toBe(45);
});
test("applyDiscount(60) returns 60 (percent defaults to 0)", () => {
  expect(applyDiscount(60)).toBe(60);
});
test("getOrderTotal(15, 4, 25) returns 45", () => {
  expect(getOrderTotal(15, 4, 25)).toBe(45);
});
test("getOrderTotal(10, 3) returns 30 (no discount by default)", () => {
  expect(getOrderTotal(10, 3)).toBe(30);
});
test("getOrderTotal uses getSubtotal and applyDiscount", () => {
  expect(String(getOrderTotal)).toMatch(/getSubtotal\(/);
  expect(String(getOrderTotal)).toMatch(/applyDiscount\(/);
});
test("the functions are pure: calling them prints nothing", () => {
  const before = $logs.length;
  getSubtotal(2, 3);
  applyDiscount(100, 10);
  getOrderTotal(2, 3, 10);
  expect($logs.length).toBe(before);
});
```

hint: `getSubtotal` is one line: `return price * quantity;`
hint: In `applyDiscount`, add the default in the parentheses (`percent = 0`) and return `amount - (amount * percent) / 100`.
hint: In `getOrderTotal`, first get the subtotal with `getSubtotal(price, quantity)`, then `return applyDiscount(subtotal, discountPercent);`
:::

## Recap

:::summary
- Default parameters give a fallback value: `function greet(name = "friend") { ... }` uses `"friend"` when no argument is passed.
- A default is only used when the argument is `undefined` — values like `0`, `""`, `false` and `null` are kept. Put parameters with defaults **last**.
- Check inputs at the start of a function (with `typeof`, `Number.isNaN`, comparisons) and return a safe value like `null` for bad input.
- A good function does **one** job and has a clear name: `calculateShipping`, `isValidEmail`, `getUserProfile`. If you need "and" to describe it, split it.
- A **pure function** always returns the same output for the same inputs and changes nothing outside itself.
- A **side effect** is anything a function does besides returning a value — printing, changing outside variables, saving or sending data. Keep side effects in a few clear places.
- JSDoc comments (`/** @param {number} price ... @returns {number} ... */`) document what a function expects and returns; code editors show them as hints.
:::

:::glossary
- **Default parameter**: A fallback value for a parameter, used when no argument (or `undefined`) is passed.
- **Input validation**: Checking that the values a function receives make sense before using them.
- **Pure function**: A function that always gives the same result for the same inputs and doesn't change anything outside itself.
- **Side effect**: Anything a function does besides returning a value, like printing, changing outside variables, or saving data.
- **JSDoc**: A standard comment format (`/** ... */` with tags like `@param` and `@returns`) for documenting functions.
:::

Next up: [Functions as values & callbacks](lesson:callbacks) — hand a function to another function and let it decide when to call it. It's the idea behind buttons, timers and every array method you're about to learn.
