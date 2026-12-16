---
id: higher-order-functions
title: Higher-Order Functions
subtitle: Functions that take functions, make functions, and snap together
minutes: 22
---

You've been using higher-order functions for a while now: `map`, `filter`, `forEach`, `sort`, `setTimeout` — and the factories from the [closures](lesson:closures) lesson. In this lesson you'll pull back the curtain. You'll build your own `map` and `filter` to see exactly how they work, write functions that **manufacture** custom callbacks, and snap small functions together into **pipelines**. This "functions working with functions" style is at the heart of React, Redux, Express and many of the tools you'll use as a developer.

:::goals
- Define a higher-order function and spot them in code you already know
- Build your own `map` and `filter` to see exactly how they work inside
- Write factories that return ready-made callbacks
- Compose small functions into pipelines with `pipe` and `compose`
- Avoid the most common higher-order mistakes
:::

## What makes a function "higher-order"?

A **higher-order function** is a function that does at least one of these:

- **takes** a function as an argument, or
- **returns** a function.

That's the whole definition. It's possible because functions in JavaScript are values (they're *first-class*). Here are some you already know:

| Function | Takes a function? | Returns a function? |
| --- | --- | --- |
| `array.map(fn)` | ✅ | — |
| `array.filter(fn)` | ✅ | — |
| `array.toSorted(compareFn)` | ✅ | — |
| `setTimeout(fn, ms)` | ✅ | — |
| `makeCounter()` from the closures lesson | — | ✅ |
| `once(fn)` from the closures lesson | ✅ | ✅ |

A function like `Math.max(3, 7)`, which only works with ordinary values, is *not* higher-order.

:::analogy
A **power drill** is a higher-order tool. The drill does the general work — spinning, fast and steady. The **bit** you click into it decides the specific job: drilling wood, driving screws, sanding. You don't buy a new drill for every job; you swap the bit.

Higher-order functions are the drill (the general work, like looping). Callbacks are the bits (the specific job).
:::

Why bother? Because they remove repetitive code. Compare writing the loop yourself with describing only the part that changes:

```js run
const prices = [5, 12, 30, 8];

// Without a higher-order function: you write the whole loop
const withTaxLoop = [];
for (const price of prices) {
  withTaxLoop.push(price * 1.25);
}

// With one: you describe only what should happen to each price
const withTax = prices.map((price) => price * 1.25);

console.log(withTaxLoop); // [6.25, 15, 37.5, 10]
console.log(withTax); // [6.25, 15, 37.5, 10]
```

Hiding the repetitive *how* (looping, pushing) behind a simple name, so your code can focus on the *what*, is called **abstraction**.

## Build your own map

Built-in methods can feel like magic until you write one yourself. Here's a complete `map`, as a regular function that takes the array and a callback:

```js run
function myMap(array, transform) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    result.push(transform(array[i], i, array));
  }
  return result;
}

const tens = myMap([1, 2, 3], (n) => n * 10);
console.log(tens); // [10, 20, 30]

const labels = myMap(["tea", "cake"], (item, index) => `${index + 1}. ${item}`);
console.log(labels); // ["1. tea", "2. cake"]
```

That's really all `map` is: a loop that calls your callback for each item and collects what it **returns** into a new array. Here's the trace for `myMap([1, 2, 3], (n) => n * 10)`:

| `i` | `array[i]` | `transform(array[i])` returns | `result` after `push` |
| --- | --- | --- | --- |
| 0 | `1` | `10` | `[10]` |
| 1 | `2` | `20` | `[10, 20]` |
| 2 | `3` | `30` | `[10, 20, 30]` |

Notice that `myMap` calls the callback with **three** arguments: the item, its index and the whole array — exactly like the real `map`. That's why your callbacks can use the index when they need it (like the `labels` example), and ignore the extra arguments when they don't.

## Build your own filter (and see the pattern)

```js run
function myFilter(array, test) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    if (test(array[i], i, array)) {
      result.push(array[i]);
    }
  }
  return result;
}

const scores = [45, 82, 67, 91, 30];
console.log(myFilter(scores, (score) => score >= 60)); // [82, 67, 91]
console.log(myFilter(scores, (score, index) => index % 2 === 0)); // [45, 67, 30]
```

Put `myMap` and `myFilter` side by side and you'll see they have the **same skeleton**: make an empty result, loop, push, return. Only one line is different:

| | What it pushes |
| --- | --- |
| `myMap` | always pushes `transform(item)` — the callback's **return value** |
| `myFilter` | pushes the **original item**, but only if `test(item)` is truthy |

The higher-order function owns the boring part (looping and building the result). The callback owns the interesting part. The built-in versions work exactly like this, plus a few extra safety checks.

:::quiz
What does this print?

```js
function mystery(array, fn) {
  const result = [];
  for (const item of array) {
    if (!fn(item)) {
      result.push(item);
    }
  }
  return result;
}

console.log(mystery([1, 2, 3, 4, 5], (n) => n % 2 === 0));
```

- [ ] `[2, 4]`
- [x] `[1, 3, 5]`
- [ ] `[false, true, false, true, false]`
- [ ] `[1, 2, 3, 4, 5]`
---
It's the opposite of `filter` (sometimes called `reject`): thanks to the `!`, an item is kept only when the callback returns `false`. The even numbers return `true` and are left out, so `[1, 3, 5]` remains. The third option would be `map`'s result — but this function pushes the original items, not the callback's answers.
:::

## Functions that return functions: factories

In the closures lesson you built factories like `makeMultiplier`. They become really handy when they produce **callbacks** for higher-order functions:

```js run
const isAtLeast = (min) => (value) => value >= min;
const multiplyBy = (factor) => (value) => value * factor;

const ages = [12, 17, 18, 25, 40];
console.log(ages.filter(isAtLeast(18))); // [18, 25, 40]
console.log(ages.filter(isAtLeast(21))); // [25, 40]
console.log(ages.map(multiplyBy(12))); // [144, 204, 216, 300, 480]
```

The double arrow `(min) => (value) => value >= min` is a function that **returns a function**. Read it as *"give me a minimum, and I'll give you back a checker for it"*. Written the long way, it's:

```js
function isAtLeast(min) {
  return function (value) {
    return value >= min;
  };
}
```

Wait — in [Callbacks](lesson:callbacks) you learned to *pass* functions, not *call* them. So why is `ages.filter(isAtLeast(18))` correct? Because `isAtLeast(18)` **returns a function**. The call runs first, and its result — the checker — is what gets passed to `filter`. Calling is right whenever the call gives you back the function you need.

Here's a factory that real projects use all the time — a compare function maker for sorting objects:

```js run
const byNumber = (key) => (a, b) => a[key] - b[key];

const products = [
  { name: "Lamp", price: 40, rating: 4.5 },
  { name: "Desk", price: 150, rating: 4.8 },
  { name: "Chair", price: 85, rating: 4.1 },
];

const cheapestFirst = products.toSorted(byNumber("price"));
const lowestRatedFirst = products.toSorted(byNumber("rating"));

console.log(cheapestFirst.map((p) => p.name)); // ["Lamp", "Chair", "Desk"]
console.log(lowestRatedFirst.map((p) => p.name)); // ["Chair", "Lamp", "Desk"]
```

One small factory replaces a separate compare function for every property.

:::realworld
- **Express** (Node.js servers) uses factories for access checks: `app.get("/admin", requireRole("admin"), showDashboard)` — `requireRole("admin")` returns a callback that runs before the page is shown.
- **Lodash** helpers like `_.debounce(fn, 300)` take a function and return an improved version of it.
- **React** has "higher-order components": functions that take a component and return a new, enhanced component.
:::

:::quiz
What does this print?

```js
const add = (a) => (b) => a + b;

const addFive = add(5);
console.log(addFive(3));
console.log(add(1)(2));
```

- [x] `8`, then `3`
- [ ] `NaN`, then `3`
- [ ] `[Function (anonymous)]`, then `3`
- [ ] `8`, then `[Function (anonymous)]`
---
`add(5)` returns a function that remembers `a = 5`; calling it with `3` gives `8`. In `add(1)(2)`, the first call returns a function, which is immediately called with `2`, giving `3`. (This style of taking arguments one at a time is called *currying* — you'll meet it again in [Functional programming](lesson:functional-programming).)
:::

## Composing functions: pipe and compose

Small functions are great, but chaining them by nesting calls gets hard to read — you have to read from the inside out:

```js
const slug = addDashes(toLower(trim("  Hello World  ")));
```

A cleaner idea: build a **pipeline** — a single function that passes a value through a list of functions, one after another, like an assembly line.

```js run
const trim = (text) => text.trim();
const toLower = (text) => text.toLowerCase();
const addDashes = (text) => text.replaceAll(" ", "-");

const pipe = (...fns) => (value) => fns.reduce((current, fn) => fn(current), value);

const makeSlug = pipe(trim, toLower, addDashes);

console.log(makeSlug("  Hello World  ")); // hello-world
console.log(makeSlug("Learn JavaScript Fast")); // learn-javascript-fast
```

`pipe` is a higher-order function in **both** directions: it takes functions (gathered by the rest parameter `...fns`) and returns a new function. When you call that new function, `reduce` feeds the value through each function in order:

| Step | Function | Value going in | Value coming out |
| --- | --- | --- | --- |
| start | — | — | `"  Hello World  "` |
| 1 | `trim` | `"  Hello World  "` | `"Hello World"` |
| 2 | `toLower` | `"Hello World"` | `"hello world"` |
| 3 | `addDashes` | `"hello world"` | `"hello-world"` |

Combining functions so the output of one becomes the input of the next is called **function composition**.

There's also a mirror-image version, `compose`, which runs the functions from **right to left** — matching how nested calls read in math: `compose(f, g)(x)` is the same as `f(g(x))`. It uses `reduceRight`, which is `reduce` walking from the last item to the first:

```js run
const pipe = (...fns) => (value) => fns.reduce((current, fn) => fn(current), value);
const compose = (...fns) => (value) => fns.reduceRight((current, fn) => fn(current), value);

const double = (n) => n * 2;
const addOne = (n) => n + 1;

console.log(pipe(double, addOne)(5)); // 11
console.log(compose(double, addOne)(5)); // 12
```

`pipe(double, addOne)` doubles first (`10`), then adds one (`11`). `compose(double, addOne)` adds one first (`6`), then doubles (`12`). Same functions, different order — so order matters!

The two do the same job in opposite directions. Most people find `pipe` easier to read, because the functions are listed in the order they actually run.

:::realworld
Pipelines are everywhere: cleaning up form input (*trim → lowercase → validate*), processing data on a server, image filters applied one after another. The command line works the same way: `cat log.txt | grep error | sort` pipes text through three programs. Libraries like Lodash (`flow`) and RxJS (`pipe`) are built around this idea.
:::

:::quiz
What does this print?

```js
const pipe = (...fns) => (value) => fns.reduce((current, fn) => fn(current), value);

const calculate = pipe(
  (n) => n + 3,
  (n) => n * 10,
  (n) => n - 1
);

console.log(calculate(2));
```

- [ ] 13
- [x] 49
- [ ] 50
- [ ] 25
---
`pipe` runs left to right: `2 + 3 = 5`, then `5 * 10 = 50`, then `50 - 1 = 49`. (`13` is what you'd get running them right to left, like `compose` would.)
:::

## Common mistakes and good habits

Higher-order functions are powerful, but a few slips catch almost everyone. The first is one you met in [Callbacks](lesson:callbacks) — it looks a little different with array methods:

:::mistake Calling the callback instead of passing it
```js run error
const double = (n) => n * 2;

console.log([1, 2, 3].map(double())); // ❌ TypeError: number NaN is not a function
```

`double()` runs immediately (with `n` as `undefined`, giving `NaN`), and `map` receives `NaN` instead of a function. Pass the function itself: `.map(double)`. The only time you *call* something inside the parentheses is when that call **returns** a function, like `filter(isAtLeast(18))`.
:::

The second slip is the arrow-function trap from the [arrow functions](lesson:arrow-functions) lesson, and it bites hardest with `map`:

:::mistake Braces without return
```js run
const prices = [10, 20];

console.log(prices.map((p) => { p * 2; })); // [undefined, undefined]
console.log(prices.map((p) => p * 2)); // [20, 40]
```

With braces, the callback needs an explicit `return` — otherwise `map` collects `undefined` for every item.
:::

Here's a famous surprise that shows why it pays to know **which arguments** a higher-order function passes:

```js run
console.log(["1", "2", "3"].map(parseInt)); // [1, NaN, NaN]
console.log(["1", "2", "3"].map((text) => parseInt(text))); // [1, 2, 3]
```

`map` calls its callback with `(item, index, array)`. And `parseInt` happens to have an optional second parameter: the **number base** (10 for normal numbers, 2 for binary…). So the calls really are `parseInt("1", 0)`, `parseInt("2", 1)` and `parseInt("3", 2)`. Base 0 means "use the default" (→ `1`), base 1 doesn't exist (→ `NaN`), and `"3"` isn't a valid binary digit (→ `NaN`). Wrapping the call in an arrow lets **you** decide exactly which arguments get passed.

:::tip Name your callbacks
When callbacks grow beyond one line, give them names. Compare these:

```js
orders.filter((order) => order.status === "paid" && order.total > 0).map((order) => `#${order.id}: $${order.total}`);

orders.filter(isPaid).map(toInvoiceLine);
```

The second line reads almost like English — and `isPaid` and `toInvoiceLine` can be reused and tested on their own.
:::

## Practice time

Three challenges: rebuild a classic, write a factory, and build your own pipeline tool.

:::exercise Build myFilter
Write a function `myFilter(array, test)` that works like the built-in `filter` — **without using `.filter()`**:

- Call `test(item, index)` for each item.
- Return a **new** array with only the items for which `test` returned something truthy.
- Don't change the original array.

Example: `myFilter([5, 12, 8, 20], (n) => n > 10)` returns `[12, 20]`.

```js starter
function myFilter(array, test) {
  // your code here
}

console.log(myFilter([5, 12, 8, 20], (n) => n > 10)); // [12, 20]
```

```js solution
function myFilter(array, test) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    if (test(array[i], i)) {
      result.push(array[i]);
    }
  }
  return result;
}

console.log(myFilter([5, 12, 8, 20], (n) => n > 10)); // [12, 20]
```

```js tests
test("myFilter([5, 12, 8, 20], n => n > 10) returns [12, 20]", () => {
  expect(myFilter([5, 12, 8, 20], (n) => n > 10)).toEqual([12, 20]);
});
test("works with strings: keeps words longer than 3 letters", () => {
  expect(myFilter(["sun", "moon", "sky", "stars"], (word) => word.length > 3)).toEqual(["moon", "stars"]);
});
test("passes the index as the second argument", () => {
  expect(myFilter(["a", "b", "c", "d"], (item, index) => index % 2 === 0)).toEqual(["a", "c"]);
});
test("returns an empty array when nothing matches", () => {
  expect(myFilter([1, 2, 3], () => false)).toEqual([]);
});
test("doesn't change the original array", () => {
  const original = [1, 2, 3, 4];
  myFilter(original, (n) => n > 2);
  expect(original).toEqual([1, 2, 3, 4]);
});
test("doesn't use the built-in .filter()", () => {
  expect($code).not.toMatch(/\.filter\s*\(/);
});
```

hint: Start with an empty `result` array, loop over the input with a classic `for` loop, and `return result` at the end.
hint: Inside the loop, ask the callback: `if (test(array[i], i)) { ... }`
hint: When the callback says yes, push the **original** item: `result.push(array[i]);`
:::

:::exercise Range checker factory
Write a factory `makeRangeChecker(min, max)` that **returns a function**. The returned function takes a `value` and returns `true` if the value is between `min` and `max` (**including** both ends), otherwise `false`.

Example:

```js
const isTeen = makeRangeChecker(13, 19);
isTeen(15); // true
isTeen(20); // false

[5, 15, 25].filter(makeRangeChecker(10, 20)); // [15]
```

```js starter
function makeRangeChecker(min, max) {
  // your code here
}

const isTeen = makeRangeChecker(13, 19);
console.log(isTeen(15)); // true
```

```js solution
function makeRangeChecker(min, max) {
  return (value) => value >= min && value <= max;
}

const isTeen = makeRangeChecker(13, 19);
console.log(isTeen(15)); // true
```

```js tests
test("makeRangeChecker returns a function", () => {
  expect(typeof makeRangeChecker(1, 5)).toBe("function");
});
test("the checker returns true for values inside the range", () => {
  const isTeen = makeRangeChecker(13, 19);
  expect(isTeen(15)).toBe(true);
});
test("the checker returns false for values outside the range", () => {
  const isTeen = makeRangeChecker(13, 19);
  expect(isTeen(12)).toBe(false);
  expect(isTeen(20)).toBe(false);
});
test("both ends are included", () => {
  const isTeen = makeRangeChecker(13, 19);
  expect(isTeen(13)).toBe(true);
  expect(isTeen(19)).toBe(true);
});
test("works as a filter callback: [5, 15, 25] → [15]", () => {
  expect([5, 15, 25].filter(makeRangeChecker(10, 20))).toEqual([15]);
});
```

hint: The factory must `return` a function that takes one `value`.
hint: The checker's answer is a single comparison: `value >= min && value <= max`.
hint: `return (value) => value >= min && value <= max;`
:::

:::exercise Build pipe()
Write a function `pipe(...fns)` that takes **any number** of functions and returns a **new function**. When the new function is called with a value, it passes the value through each function from **left to right** and returns the final result. With no functions at all, it returns the value unchanged.

Examples:

```js
const addOne = (n) => n + 1;
const double = (n) => n * 2;

pipe(addOne, double)(3); // 8   → double(addOne(3))
pipe(double, addOne)(3); // 7   → addOne(double(3))
pipe()(5); // 5
```

You may use `reduce` or a loop — your choice.

```js starter
function pipe(...fns) {
  // your code here
}

const addOne = (n) => n + 1;
const double = (n) => n * 2;
console.log(pipe(addOne, double)(3)); // 8
```

```js solution
function pipe(...fns) {
  return (value) => fns.reduce((current, fn) => fn(current), value);
}

const addOne = (n) => n + 1;
const double = (n) => n * 2;
console.log(pipe(addOne, double)(3)); // 8
```

```js tests
test("pipe returns a function", () => {
  expect(typeof pipe((n) => n)).toBe("function");
});
test("pipe(addOne, double)(3) returns 8", () => {
  expect(pipe((n) => n + 1, (n) => n * 2)(3)).toBe(8);
});
test("runs left to right: pipe(double, addOne)(3) returns 7", () => {
  expect(pipe((n) => n * 2, (n) => n + 1)(3)).toBe(7);
});
test("works with three string functions", () => {
  const shout = pipe((s) => s.trim(), (s) => s.toUpperCase(), (s) => `${s}!`);
  expect(shout("  hello ")).toBe("HELLO!");
});
test("with no functions, returns the value unchanged: pipe()(5) returns 5", () => {
  expect(pipe()(5)).toBe(5);
});
```

hint: `pipe` must `return` a function that takes a `value`.
hint: Inside it, start with `let current = value;`, loop over `fns`, and do `current = fn(current);` for each one — then return `current`.
hint: Or, in one line with `reduce`: `return (value) => fns.reduce((current, fn) => fn(current), value);`
:::

## Recap

:::summary
- A **higher-order function** takes a function as an argument, returns a function, or both — like `map`, `filter`, `setTimeout` and `once`.
- Higher-order functions do the general work (looping, timing, collecting results); callbacks supply the specific behavior.
- `map` and `filter` are loops in disguise: they call your callback with `(item, index, array)` for each item and build a new array.
- Factories return ready-made callbacks: `const isAtLeast = (min) => (value) => value >= min;` then `ages.filter(isAtLeast(18))`.
- `pipe(f, g, h)(x)` runs `f`, then `g`, then `h` (left to right); `compose(f, g, h)(x)` runs right to left, like `f(g(h(x)))`.
- Pass functions, don't call them — unless the call *returns* the function you need, as with factories.
- Higher-order functions may pass extra arguments: `["1", "2"].map(parseInt)` gives `[1, NaN]`, so wrap it: `.map((s) => parseInt(s))`.
:::

:::glossary
- **Higher-order function**: A function that takes another function as an argument, returns a function, or both.
- **Abstraction**: Hiding repetitive "how" details behind a simple name, so code can focus on "what" it does.
- **Function composition**: Combining small functions so the output of one becomes the input of the next.
- **Pipeline**: A chain of functions that a value flows through in order, like an assembly line.
:::

Next up: [Recursion](lesson:recursion) — functions that call themselves, and the perfect tool for exploring folders inside folders inside folders.
