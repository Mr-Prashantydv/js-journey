---
id: functional-programming
title: Functional Programming
subtitle: Predictable code with pure functions and no surprises
minutes: 25
---

Imagine a calculator that sometimes says `2 + 2 = 5`, because somebody pressed a button in another room. Bugs like that — code quietly changing things somewhere else — are some of the hardest bugs to find. **Functional programming** is a style of writing code that avoids those surprises: small, predictable functions that take an input, return an output, and don't secretly change anything else. React, Redux and many modern tools are built on these ideas, and you already know most of the tools you need.

:::goals
- Tell pure functions from impure ones, and spot side effects
- Keep data immutable: update by copying, and lock objects with `Object.freeze`
- Write declarative code instead of step-by-step imperative code
- Use currying and `compose`/`pipe` to build big functions from small ones
- Explain why functional code is easier to test
:::

## What is functional programming?

**Functional programming** (often shortened to **FP**) is not a new feature of JavaScript. It's a **programming style** — a way of organizing the code you already know how to write. A style like this is sometimes called a *paradigm*. You've already seen another one: object-oriented programming, with classes and objects.

FP is built on three big ideas:

1. **Pure functions** — functions that always give the same output for the same input, and change nothing outside themselves.
2. **Immutability** — instead of changing data, you create new, updated copies.
3. **Functions as building blocks** — you combine small functions into bigger ones (with callbacks, `map`, `filter`, `reduce`, and helpers like `pipe`).

:::analogy
Think of a **juicer**. Put in 3 oranges, you get a glass of orange juice. Put in 3 oranges tomorrow, you get the same glass of juice. The juicer doesn't rearrange your kitchen, eat your apples, or change the oranges you didn't give it.

A pure function is a juicer: **same input → same output, no mess anywhere else.**
:::

JavaScript is a *multi-paradigm* language: you can mix classes, plain loops and functional style in one app. You don't have to go "all in". Most professional JavaScript today uses a healthy dose of FP, because it makes code easier to read, test and trust.

## Pure functions and side effects

A function is **pure** when both of these are true:

1. **Same inputs → same output**, every single time.
2. **No side effects**: it doesn't change anything outside itself.

A **side effect** is anything a function does *besides* returning a value: changing a global variable, changing an object or array that was passed in, logging to the console, updating the page, saving to `localStorage`, sending a network request.

Let's compare:

```js run
// ❌ Impure: it changes a variable outside itself
let cartTotal = 0;
function addToCart(price) {
  cartTotal += price;
  return cartTotal;
}
console.log(addToCart(10)); // 10
console.log(addToCart(10)); // 20  ← same input, different output!

// ✅ Pure: the result depends only on the inputs
function addPrice(total, price) {
  return total + price;
}
console.log(addPrice(0, 10)); // 10
console.log(addPrice(0, 10)); // 10  ← always the same
```

Functions that **read** something that can change (like the current time or a random number) are impure too, because the same call can give different results:

```js run
function greetingNow() {
  const hour = new Date().getHours(); // depends on the clock
  return hour < 12 ? "Good morning" : "Good afternoon";
}

// Pure version: pass the changing thing in as an argument
function greetingAt(hour) {
  return hour < 12 ? "Good morning" : "Good afternoon";
}
console.log(greetingAt(9)); // Good morning
console.log(greetingAt(15)); // Good afternoon
```

:::note Side effects aren't evil
An app with **zero** side effects would be useless — it couldn't show anything on screen or save anything! The functional approach is to keep your **logic** (calculations, decisions, data changes) in pure functions, and keep the side effects (DOM updates, `fetch`, `localStorage`) in a few clearly marked places at the edges of your app.
:::

:::quiz
Which of these functions are **pure**? (Select all that apply.)

- [x] `const double = (n) => n * 2;`
- [ ] `const rollDice = () => Math.floor(Math.random() * 6) + 1;`
- [ ] `const logName = (user) => console.log(user.name);`
- [x] `const fullName = (user) => user.first + " " + user.last;`
---
`double` and `fullName` only use their inputs and only return a value — pure. `rollDice` gives a different result each call (it depends on randomness), and `logName` has a side effect (printing to the console), so both are impure.
:::

## Immutability: copy, don't change

**Immutable** means "can't be changed". In FP, instead of changing an array or object, you create a **new** one with the change applied. Why bother? Because objects are shared by reference (remember [Values vs References](lesson:values-vs-references)?). Changing one can break code somewhere else that uses the same object:

```js run
function addItem(cart, item) {
  cart.push(item); // ❌ changes the caller's array
  return cart;
}

const myCart = ["apple"];
const updatedCart = addItem(myCart, "bread");

console.log(updatedCart); // ["apple", "bread"]
console.log(myCart); // ["apple", "bread"]  ← surprise! the original changed too
```

The pure version uses spread to build a **new** array and leaves the original alone:

```js run
function addItem(cart, item) {
  return [...cart, item]; // ✅ new array
}

const myCart = ["apple"];
const updatedCart = addItem(myCart, "bread");

console.log(updatedCart); // ["apple", "bread"]
console.log(myCart); // ["apple"]  ← untouched
```

Here is a cheat sheet of "changing" versus "copying" ways to do common updates:

| Goal | ❌ Mutating | ✅ Immutable (returns a copy) |
| --- | --- | --- |
| Add an item | `list.push(x)` | `[...list, x]` |
| Remove an item | `list.splice(i, 1)` | `list.filter((item, index) => index !== i)` |
| Replace an item | `list[i] = x` | `list.with(i, x)` or `list.map(...)` |
| Sort | `list.sort(...)` | `list.toSorted(...)` |
| Change a property | `user.age = 31` | `{ ...user, age: 31 }` |
| Remove a property | `delete user.age` | `const { age, ...rest } = user` |

### Locking an object with Object.freeze

`Object.freeze(obj)` makes an object read-only: you can't add, change or remove its properties.

```js run
const settings = Object.freeze({ theme: "dark", fontSize: 16 });

settings.theme = "light"; // silently ignored
settings.language = "en"; // silently ignored

console.log(settings); // { theme: "dark", fontSize: 16 }
console.log(Object.isFrozen(settings)); // true
```

In **strict mode** (which classes and modules switch on automatically, or you can turn on with `"use strict";` at the top of a file), trying to change a frozen object throws an error instead of failing silently — which is much better, because you find the bug immediately:

```js run error
"use strict";
const settings = Object.freeze({ theme: "dark" });
settings.theme = "light"; // ❌ TypeError: Cannot assign to read only property 'theme'
```

:::mistake Thinking const or freeze locks everything
`const` only stops you from **re-assigning the variable**. The object inside can still change. And `Object.freeze` is **shallow**: it freezes the top level only, not objects nested inside.

```js run
const user = Object.freeze({ name: "Sam", address: { city: "Oslo" } });

user.name = "Alex"; // ignored — top level is frozen
user.address.city = "Rome"; // works! the inner object isn't frozen

console.log(user.name); // Sam
console.log(user.address.city); // Rome
```

Fix: when you need a fully locked object, freeze the nested objects too (a recursive "deep freeze" function can do that), or never change data in place at all and always create copies.
:::

:::realworld
- **React** only notices a change in your app's state if you give it a **new** array or object. Code like `setTodos([...todos, newTodo])` is everywhere in React apps; `todos.push(newTodo)` would leave the screen out of date.
- **Redux** (a popular state library) requires its "reducer" functions to be pure and never mutate state.
- Libraries like **Immer** let you write code that *looks* like mutation but quietly produces immutable copies.
:::

## Declarative vs imperative code

There are two ways to tell someone what you want:

- **Imperative**: describe **how**, step by step. "Make an empty list. Go through each item. If it's in stock, add its price to the list..."
- **Declarative**: describe **what** you want. "Give me the prices of the in-stock items."

```js run
const products = [
  { name: "Mug", price: 12, inStock: true },
  { name: "Lamp", price: 40, inStock: false },
  { name: "Plant", price: 18, inStock: true }
];

// Imperative: HOW to do it, step by step
const pricesA = [];
for (let i = 0; i < products.length; i++) {
  if (products[i].inStock) {
    pricesA.push(products[i].price);
  }
}

// Declarative: WHAT we want
const pricesB = products
  .filter((product) => product.inStock)
  .map((product) => product.price);

console.log(pricesA); // [12, 18]
console.log(pricesB); // [12, 18]
```

Both work. But the declarative version reads almost like English, has no counter variable to get wrong (no off-by-one bugs!), and doesn't mutate anything. `map`, `filter` and `reduce` are the workhorses of declarative JavaScript.

:::analogy
Getting a taxi to the airport. **Imperative**: "Turn left, drive 300 metres, turn right at the bakery, take the second exit..." **Declarative**: "To the airport, please." You state the goal and trust the driver (here: `filter` and `map`) with the details.
:::

:::quiz
Which version is **declarative**?

- [ ] `let sum = 0; for (const n of scores) { sum += n; }`
- [x] `const sum = scores.reduce((total, n) => total + n, 0);`
- [ ] `let sum = 0; let i = 0; while (i < scores.length) { sum += scores[i]; i++; }`
---
`reduce` describes **what** you want — "combine all scores into one total" — without managing a counter or a changing `sum` variable yourself. The two loop versions spell out **how** to walk through the array step by step, which is imperative.
:::

## Currying: one argument at a time

**Currying** means turning a function that takes several arguments into a chain of functions that each take **one** argument. (It's named after the mathematician Haskell Curry — not the food!)

```js run
// Normal function: two arguments at once
const multiply = (a, b) => a * b;
console.log(multiply(3, 5)); // 15

// Curried function: one argument, then the next
const curriedMultiply = (a) => (b) => a * b;
console.log(curriedMultiply(3)(5)); // 15
```

`curriedMultiply(3)` returns a **new function** that remembers `a = 3` (a closure!) and waits for `b`. Why is that useful? Because you can "pre-fill" the first argument and create specialized functions:

```js run
const multiplyBy = (factor) => (number) => number * factor;

const double = multiplyBy(2);
const addVat = multiplyBy(1.2); // add 20% tax

console.log(double(8)); // 16
console.log(addVat(50)); // 60
console.log([1, 2, 3].map(double)); // [2, 4, 6]
```

Currying shines with array methods, because `filter` and `map` want a function that takes **one** item:

```js run
const users = [
  { name: "Ana", role: "admin" },
  { name: "Ben", role: "guest" },
  { name: "Chloe", role: "admin" }
];

const hasRole = (role) => (user) => user.role === role;

console.log(users.filter(hasRole("admin")).map((user) => user.name)); // ["Ana", "Chloe"]
console.log(users.filter(hasRole("guest")).length); // 1
```

`hasRole("admin")` reads almost like a sentence, and you never repeat the comparison code.

:::quiz
What does this print?

```js
const greet = (greeting) => (name) => `${greeting}, ${name}!`;
const sayHi = greet("Hi");
console.log(sayHi("Sam"));
```

- [ ] `Hi`
- [x] `Hi, Sam!`
- [ ] `[Function (anonymous)]`
- [ ] `undefined, Sam!`
---
`greet("Hi")` returns a new function that remembers `greeting = "Hi"`. Calling that function with `"Sam"` fills in `name`, so it returns `"Hi, Sam!"`. You'd only see `[Function ...]` if you logged `sayHi` itself without calling it.
:::

:::deep A curry helper
Writing `(a) => (b) => (c) => ...` by hand gets tiring. Libraries like Lodash and Ramda offer a `curry(fn)` helper that converts any normal function into a curried one automatically, using `fn.length` (the number of parameters a function declares). You'll build your own `curry` in the [Boss Level challenges](lesson:challenges-boss)!
:::

## Composing functions: pipe and compose

You met `compose` and `pipe` in [Higher-Order Functions](lesson:higher-order-functions). They are the heart of the "build big from small" idea: chain small pure functions into one bigger function.

- `pipe(f, g, h)` runs the functions **left to right**: first `f`, then `g`, then `h`.
- `compose(f, g, h)` runs them **right to left**: first `h`, then `g`, then `f` (like math: `f(g(h(x)))`).

Both are one line with `reduce`:

```js run
const pipe = (...fns) => (input) => fns.reduce((value, fn) => fn(value), input);
const compose = (...fns) => (input) => fns.reduceRight((value, fn) => fn(value), input);

const trim = (text) => text.trim();
const lowercase = (text) => text.toLowerCase();
const dashes = (text) => text.replaceAll(" ", "-");

const toSlug = pipe(trim, lowercase, dashes);
console.log(toSlug("  My First Blog Post ")); // my-first-blog-post

const toSlug2 = compose(dashes, lowercase, trim); // same steps, written backwards
console.log(toSlug2("  Hello World ")); // hello-world
```

Here's how `toSlug("  My First Blog Post ")` flows through `reduce`:

| Step | Function | `value` after this step |
| --- | --- | --- |
| start | — | `"  My First Blog Post "` |
| 1 | `trim` | `"My First Blog Post"` |
| 2 | `lowercase` | `"my first blog post"` |
| 3 | `dashes` | `"my-first-blog-post"` |

A **slug** is the readable part of a web address, like `/blog/my-first-blog-post`. Every blog platform has a function like this one.

:::try
Add a fourth function to the pipe, such as `const exclaim = (text) => text + "!";`, and run again. Then swap the order of `lowercase` and `trim` — does the result change? (For these two, it doesn't.) Now move `exclaim` to the **front** of the pipe: the trailing space in the input ends up before the `!` and becomes a dash — `my-first-blog-post-!`. Order often matters!
:::

## Why functional code is easier to test

Pure functions are a dream to test. A **test** is a small piece of code that calls a function and checks its answer. With a pure function you need no setup, no fake website, no "reset the global variables first" — just input and expected output:

```js run
function calculateTotal(items, taxRate) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(subtotal * (1 + taxRate) * 100) / 100;
}

// Quick checks: same input always gives the same answer
const cart = [
  { price: 10, quantity: 2 },
  { price: 5, quantity: 1 }
];
console.log(calculateTotal(cart, 0) === 25); // true
console.log(calculateTotal(cart, 0.2) === 30); // true
console.log(calculateTotal([], 0.2) === 0); // true
```

Compare this with a function that reads the cart from `localStorage`, adds tax from a global setting, and writes the total into the page. To test that one, you'd need to prepare storage, set the global, create the page element, run it, then read the page — and clean everything up afterwards.

That's exactly how the auto-graded exercises in this course work: they call your functions with inputs and check the outputs. Pure functions make that painless.

:::mistake Sneaky mutation inside map
`map` is for creating **new** values. Changing the original items inside the callback is a hidden side effect:

```js run
const players = [{ name: "Ana", score: 10 }];

// ❌ changes the original objects
const boosted = players.map((player) => {
  player.score += 5;
  return player;
});
console.log(players[0].score); // 15  ← the original changed!

// ✅ returns new objects, originals untouched
const team = [{ name: "Ben", score: 10 }];
const boostedTeam = team.map((player) => ({ ...player, score: player.score + 5 }));
console.log(team[0].score); // 10
console.log(boostedTeam[0].score); // 15
```
:::

:::quiz
You need to fix a bug in a function that calculates shipping prices. Which version will be **easiest to test**?

- [ ] One that reads the cart from `localStorage` and writes the price into the page
- [x] One that takes the cart and the country as arguments and returns the price
- [ ] One that reads the country from a global variable and returns the price
---
The second one is pure: give it a cart and a country, check the returned price. No storage, no page and no global variables to prepare. The other two depend on things outside the function, so every test has to set those up first (and might be affected by other code changing them).
:::

## Practice time

Let's write some functional code! Remember: **return new data, never change the inputs.**

:::exercise Fix the impure addTodo
The `addTodo(todos, text)` function below works, but it's **impure**: it changes the array that was passed in. Rewrite it so it returns a **new** array with a new todo `{ text, done: false }` added at the end, and leaves the original array untouched.

Example:
```js
const myTodos = [{ text: "Shop", done: true }];
const updated = addTodo(myTodos, "Cook");
// updated → [{ text: "Shop", done: true }, { text: "Cook", done: false }]
// myTodos → still [{ text: "Shop", done: true }]
```

```js starter
function addTodo(todos, text) {
  todos.push({ text, done: false }); // ❌ changes the original array
  return todos;
}
```

```js solution
function addTodo(todos, text) {
  return [...todos, { text, done: false }];
}
```

```js tests
test("returns the todos with the new one added at the end", () => {
  const myTodos = [{ text: "Shop", done: true }];
  expect(addTodo(myTodos, "Cook")).toEqual([
    { text: "Shop", done: true },
    { text: "Cook", done: false }
  ]);
});
test("does NOT change the original array", () => {
  const myTodos = [{ text: "Shop", done: true }];
  addTodo(myTodos, "Cook");
  expect(myTodos).toEqual([{ text: "Shop", done: true }]);
});
test("returns a brand-new array (not the same one)", () => {
  const myTodos = [];
  expect(addTodo(myTodos, "Read")).not.toBe(myTodos);
});
test("works with an empty list", () => {
  expect(addTodo([], "Read")).toEqual([{ text: "Read", done: false }]);
});
```

hint: Don't use `push` — it changes the array it's called on.
hint: Spread the old todos into a new array literal: `[...todos, newTodo]`.
hint: `return [...todos, { text, done: false }];`
:::

:::exercise Complete a todo, immutably
Write a pure function `completeTodo(todos, id)` that returns a **new** array in which the todo with the matching `id` has `done: true`. All other todos stay as they are.

Rules:
- Don't change the original array **or** the original todo objects.
- For the changed todo, create a **new** object (copy it with spread).
- Todos that don't change can be reused as they are.
- If no todo has that `id`, return a new array with the same todos.

Example:
```js
const todos = [
  { id: 1, text: "Shop", done: false },
  { id: 2, text: "Cook", done: false }
];
completeTodo(todos, 2);
// → [{ id: 1, text: "Shop", done: false }, { id: 2, text: "Cook", done: true }]
```

```js starter
function completeTodo(todos, id) {
  // your code here
}
```

```js solution
function completeTodo(todos, id) {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: true } : todo));
}
```

```js tests
test("marks the todo with the matching id as done", () => {
  const todos = [
    { id: 1, text: "Shop", done: false },
    { id: 2, text: "Cook", done: false }
  ];
  expect(completeTodo(todos, 2)).toEqual([
    { id: 1, text: "Shop", done: false },
    { id: 2, text: "Cook", done: true }
  ]);
});
test("does not change the original todo objects", () => {
  const todos = [{ id: 1, text: "Shop", done: false }];
  completeTodo(todos, 1);
  expect(todos[0].done).toBe(false);
});
test("returns a new array", () => {
  const todos = [{ id: 1, text: "Shop", done: false }];
  expect(completeTodo(todos, 1)).not.toBe(todos);
});
test("todos that didn't change are kept as the same objects", () => {
  const todos = [
    { id: 1, text: "Shop", done: false },
    { id: 2, text: "Cook", done: false }
  ];
  expect(completeTodo(todos, 2)[0]).toBe(todos[0]);
});
test("an unknown id changes nothing", () => {
  const todos = [{ id: 1, text: "Shop", done: false }];
  expect(completeTodo(todos, 99)).toEqual([{ id: 1, text: "Shop", done: false }]);
});
```

hint: `map` already returns a new array — and you return one item for every todo.
hint: Inside the callback, check `todo.id === id`. If it matches, return a copy with the change: `{ ...todo, done: true }`. Otherwise return `todo` unchanged.
hint: A ternary keeps it short: `todos.map((todo) => (todo.id === id ? { ...todo, done: true } : todo))`
:::

:::exercise Curry and pipe a price calculator
Build two small functional tools:

1. A **curried** function `applyDiscount(percent)` that returns a function taking a `price` and returning the price reduced by that percent. Example: `applyDiscount(10)(200)` → `180`.
2. A `pipe(...fns)` function that returns a new function. That new function passes its input through every function in `fns`, **left to right**. With no functions, it returns the input unchanged.

Example: `pipe(applyDiscount(50), (price) => price + 5)(100)` → `55` (half price, then add 5 shipping).

```js starter
function applyDiscount(percent) {
  // return a function that takes a price
}

function pipe(...fns) {
  // return a function that takes an input
}
```

```js solution
function applyDiscount(percent) {
  return (price) => price - (price * percent) / 100;
}

function pipe(...fns) {
  return (input) => fns.reduce((value, fn) => fn(value), input);
}
```

```js tests
test("applyDiscount(10)(200) returns 180", () => {
  expect(applyDiscount(10)(200)).toBe(180);
});
test("applyDiscount(25) returns a reusable function", () => {
  const quarterOff = applyDiscount(25);
  expect(quarterOff(40)).toBe(30);
  expect(quarterOff(100)).toBe(75);
});
test("pipe runs functions left to right: pipe(add1, double)(3) returns 8", () => {
  const add1 = (n) => n + 1;
  const double = (n) => n * 2;
  expect(pipe(add1, double)(3)).toBe(8);
  expect(pipe(double, add1)(3)).toBe(7);
});
test("pipe with no functions returns the input unchanged", () => {
  expect(pipe()(42)).toBe(42);
});
test("pipe(applyDiscount(50), addShipping)(100) returns 55", () => {
  const addShipping = (price) => price + 5;
  expect(pipe(applyDiscount(50), addShipping)(100)).toBe(55);
});
```

hint: A curried function returns another function: `return (price) => ...;` — the inner function can still see `percent` thanks to closures.
hint: 10% of 200 is `200 * 10 / 100`. Subtract that from the price.
hint: For `pipe`, return `(input) => fns.reduce((value, fn) => fn(value), input)`. Starting `reduce` with `input` also handles the "no functions" case.
:::

## Recap

:::summary
- **Functional programming** is a style built on pure functions, immutable data and combining small functions.
- A **pure function** always returns the same output for the same input and has **no side effects** (no changing outside variables, arguments, the page, storage, or the console).
- Keep logic pure and push side effects (DOM, `fetch`, `localStorage`) to the edges of your app.
- **Immutability**: update by copying — `[...list, item]`, `list.filter(...)`, `list.toSorted()`, `{ ...obj, key: value }` — instead of `push`, `splice`, `sort` or assignment.
- `Object.freeze(obj)` makes an object read-only, but only **shallowly** (nested objects can still change).
- **Declarative** code (`filter`, `map`, `reduce`) says *what* you want; **imperative** code (loops) says *how* to do it step by step.
- **Currying**: `const multiplyBy = (factor) => (n) => n * factor;` lets you pre-fill arguments to create specialized functions.
- `pipe(f, g)` runs functions left to right; `compose(f, g)` runs them right to left.
:::

:::glossary
- **Functional programming (FP)**: A style of programming built on pure functions, data that isn't changed in place, and combining small functions.
- **Pure function**: A function that always gives the same output for the same inputs and changes nothing outside itself.
- **Side effect**: Anything a function does besides returning a value, such as changing a variable outside it, printing, or saving data.
- **Immutable**: Not able to be changed. Immutable updates create a new copy instead of changing the original.
- **Declarative**: Code that describes *what* result you want rather than the step-by-step instructions to get it.
- **Currying**: Turning a function with several arguments into a chain of functions that each take one argument.
:::

Next up: [Design Patterns in JavaScript](lesson:design-patterns) — proven recipes, like modules, factories and event emitters, that professional developers reuse every day.
