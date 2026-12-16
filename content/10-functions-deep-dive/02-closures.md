---
id: closures
title: Closures
subtitle: Functions that remember where they were born
minutes: 25
---

A "Like" button that remembers its own count. A game that tracks your score without a single global variable. A **Pay now** button that refuses to charge you twice, no matter how fast you double-click. All of these are powered by **closures** — one of JavaScript's most powerful ideas, and one of the most popular interview topics. Closures have a reputation for being mysterious, but they're built entirely from two things you already know: **scope** and **functions as values**. Let's put those together.

:::goals
- Explain what a closure is, in plain words
- Build function factories like `makeCounter`
- Use closures to keep variables private
- Understand (and fix) the classic loop bug with `var`
- Recognize real uses: `once`, memoization, timers and event handlers
:::

## Two things you already know

**Fact 1:** an inner function can see the variables of the functions around it — the [scope chain](lesson:scope).

**Fact 2:** functions are values. You've *passed* functions into other functions as callbacks. You can also **return** a function from a function.

Now let's combine them:

```js run
function createGreeter() {
  const greeting = "Hello";

  function greet(name) {
    return `${greeting}, ${name}!`;
  }

  return greet; // return the function itself — no ()
}

const sayHello = createGreeter();
console.log(sayHello("Maya")); // Hello, Maya!
console.log(sayHello("Leo")); // Hello, Leo!
```

Look closely, because something strange just happened. `createGreeter()` ran, returned `greet`, and **finished**. In the scope lesson you learned that a function's local variables are thrown away when it finishes. So `greeting` should be gone…

…yet `sayHello` uses `greeting` perfectly, long after `createGreeter` ended. How?

## What is a closure?

When a function is created, it keeps a **link to the scope it was created in** — every variable it could see at that spot. Wherever the function goes afterwards, it carries that link with it. And as long as the function exists, those variables **stay alive**.

A function together with the variables it remembers from its birthplace is called a **closure**.

:::analogy
When a function is born, it packs a **backpack** with every variable around it. Wherever the function travels — returned from its parent, stored in a variable, passed along as a callback — it carries the backpack and can open it any time.

One important detail (where the analogy needs a tweak): the backpack doesn't hold *photocopies* of the variables. It holds the **real variables**. If one of them changes, the function sees the new value. You'll see why that matters later in this lesson.
:::

So in the greeter example: `greet` was born inside `createGreeter`, so its backpack contains `greeting`. When `sayHello("Maya")` runs, JavaScript doesn't find `greeting` in `greet`'s own scope, so it looks outward — into the backpack — and finds `"Hello"`.

Closures follow where a function was **written**, never where it's called. This is the **lexical scope** rule you met in the scope lesson:

```js run
const city = "Paris";

function showCity() {
  console.log(city);
}

function travel() {
  const city = "Tokyo";
  showCity(); // called from inside travel…
}

travel(); // Paris
```

`showCity` was born at the top level, next to `city = "Paris"`. Calling it from inside `travel` doesn't change its backpack — it has no idea `travel`'s `"Tokyo"` exists.

:::quiz
What does this print?

```js
function makeMessage() {
  const text = "Inside";
  return () => text;
}

const text = "Outside";
const getText = makeMessage();
console.log(getText());
```

- [ ] `Outside`
- [x] `Inside`
- [ ] `undefined`
- [ ] A `ReferenceError`, because `makeMessage` has already finished
---
The arrow function was born inside `makeMessage`, so its closure holds *that* `text`: `"Inside"`. The outer `text` doesn't matter — closures look where the function was written. And there's no error: the closure keeps `makeMessage`'s variable alive even though the function finished.
:::

## The counter factory

Here's the most famous closure example. Let's walk through it slowly:

```js run
function makeCounter() {
  let count = 0;

  return function () {
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
```

What happens, step by step:

1. `makeCounter()` is called. A fresh scope is created, containing `count = 0`.
2. Inside it, an anonymous function is created. Its backpack links to that scope — to `count`.
3. `makeCounter` returns the function and finishes. Normally its scope would be thrown away, but the returned function still links to it, so `count` **stays alive**.
4. `counter()` runs. It doesn't have its own `count`, so it looks in its backpack, finds `count` (`0`), adds 1, and returns `1`.
5. The next call finds the **same** `count`, now `1`, and makes it `2`. And so on.

| Call | `count` before | `count` after | Returns |
| --- | --- | --- | --- |
| `counter()` | 0 | 1 | 1 |
| `counter()` | 1 | 2 | 2 |
| `counter()` | 2 | 3 | 3 |

Remember the scope lesson, where a counter declared **inside** a function always reset to the same value? This is the fix: the variable lives in the outer function, which runs **once**, and the inner function — which runs many times — keeps updating it.

Now the best part. Each call to `makeCounter` creates a **brand-new, separate** `count`:

```js run
function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}

const likes = makeCounter();
const views = makeCounter();

likes();
likes();
views();

console.log(likes()); // 3
console.log(views()); // 2
```

```text
likes ──► backpack { count: 3 }
views ──► backpack { count: 2 }   ← a completely separate count
```

A function that creates and returns new functions (or objects) like this is called a **factory function**. Each "product" it makes gets its own private set of variables.

Parameters are remembered too, because they're local variables of the outer function:

```js run
function makeMultiplier(factor) {
  return (n) => n * factor;
}

const double = makeMultiplier(2);
const triple = makeMultiplier(3);

console.log(double(5)); // 10
console.log(triple(5)); // 15
```

:::quiz
What does this print?

```js
function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}

const a = makeCounter();
const b = makeCounter();
a();
a();
console.log(a(), b());
```

- [ ] `3 4`
- [ ] `1 1`
- [x] `3 1`
- [ ] `3 3`
---
`a` and `b` were made by two separate calls to `makeCounter`, so each has its **own** `count`. `a` has been called three times in total (→ `3`), while `b` is being called for the first time (→ `1`). They never share.
:::

## Private variables

Closures give you something plain objects can't: variables that **nobody outside can touch**. Here's a bank account built with a factory that returns an object full of methods:

```js run
function createBankAccount(initialBalance) {
  let balance = initialBalance; // private: only the methods below can reach it

  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) {
        return "Insufficient funds";
      }
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(100);
console.log(account.deposit(50)); // 150
console.log(account.withdraw(500)); // Insufficient funds
console.log(account.getBalance()); // 150
console.log(account.balance); // undefined
```

All three methods were born in the same call to `createBankAccount`, so they **share one backpack** containing the same `balance`. But `balance` isn't a property of the returned object — there's no way at all to reach it from outside. Nobody can write `account.balance = 1000000`. The only way to change the money is through `deposit` and `withdraw`, which enforce the rules.

Hiding data so it can only be changed through a controlled set of functions is called **encapsulation**. It's a core idea of good software design.

:::realworld
- For years, JavaScript libraries (like jQuery) used this exact pattern — often called the **module pattern** — to hide their internal variables from the rest of the page.
- In **React**, every event handler you write inside a component is a closure that remembers that component's data (its props and state) from the moment it was created.
- In the next module you'll learn private class fields (`#balance`) — a newer way to get privacy. Closures were the original way, and they're still everywhere.
:::

## A live link, not a copy

Here's the detail from the backpack analogy. A closure links to the **variable itself**, so it always sees the variable's *current* value:

```js run
let greeting = "Hello";
const sayIt = () => console.log(greeting);

greeting = "Hola";
sayIt(); // Hola
```

`sayIt` was created when `greeting` was `"Hello"`, but by the time it runs, the variable holds `"Hola"` — and that's what it prints.

This leads to the most famous closure bug of all. Predict the output before you run it:

```js run
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(`var: ${i}`), 100);
}
```

It prints `var: 4` three times! Here's why:

- `var` ignores blocks, so there's only **one** `i` for the whole loop.
- All three callbacks link to that same `i`.
- The timers fire 100 ms later, **after** the loop has finished — and by then, `i` is `4`.

Now change one word:

```js run
for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log(`let: ${i}`), 100);
}
```

This prints `let: 1`, `let: 2`, `let: 3`. A `for` loop with `let` creates a **fresh `i` for every lap**, so each callback's backpack links to its own `i`.

```text
var:  callback 1 ─┐
      callback 2 ─┼──► one shared i  (already 4 when the timers fire)
      callback 3 ─┘

let:  callback 1 ───► i = 1
      callback 2 ───► i = 2
      callback 3 ───► i = 3
```

(Yet another reason to never use `var`. This bug was so common that it's one of the reasons `let` was added to the language.)

:::quiz
What does this print?

```js
const callbacks = [];

for (var n = 0; n < 3; n++) {
  callbacks.push(() => n);
}

console.log(callbacks[0]());
```

- [ ] `0`
- [ ] `2`
- [x] `3`
- [ ] `undefined`
---
With `var`, all three arrow functions share **one** `n`. They're only called after the loop ends — when `n` has reached `3` (the value that made `n < 3` false). So even the *first* callback returns `3`. Change `var` to `let` and each callback gets its own `n`, so `callbacks[0]()` would return `0`.
:::

## Closures in the real world

Closures aren't only a puzzle topic — you'll use them constantly. Here are some classic tools built with them.

### once: allow something to happen only one time

```js run
function once(fn) {
  let hasRun = false;
  let result;

  return (...args) => {
    if (!hasRun) {
      hasRun = true;
      result = fn(...args);
    }
    return result;
  };
}

const payOnce = once((amount) => {
  console.log(`💳 Charging $${amount}`);
  return "paid";
});

console.log(payOnce(30)); // 💳 Charging $30 — then: paid
console.log(payOnce(30)); // paid (no second charge!)
```

`hasRun` and `result` live in the closure, so they survive between calls. Online shops use this idea so an impatient double-click on **Pay** doesn't charge your card twice.

### Memoization: remember answers you've already worked out

```js run
function memoize(fn) {
  const cache = new Map();

  return (n) => {
    if (cache.has(n)) {
      console.log(`(from cache: ${n})`);
      return cache.get(n);
    }
    const result = fn(n);
    cache.set(n, result);
    return result;
  };
}

const slowSquare = (n) => n * n; // imagine this takes a whole second…

const fastSquare = memoize(slowSquare);
console.log(fastSquare(12)); // 144
console.log(fastSquare(12)); // (from cache: 12) — then: 144
```

The `cache` Map is private to the closure and survives between calls. Apps use this trick to avoid repeating slow work — like recalculating a route on a map, or downloading the same data twice.

### Timers and event handlers

Every callback you hand to a timer or a button is a closure that remembers its surroundings:

```js run
function remindLater(task, delayMs) {
  setTimeout(() => {
    console.log(`⏰ Reminder: ${task}`);
  }, delayMs);
}

remindLater("Stretch", 200);
remindLater("Drink water", 100);
console.log("Reminders set!");
```

`remindLater` finishes immediately, but each timer callback still remembers its own `task` when it fires later. On a web page (you'll build these in the Browser module), each button's click handler remembers its own data the same way:

```js
function setupLikeButton(button) {
  let likes = 0; // each button gets its own private count

  button.addEventListener("click", () => {
    likes++;
    button.textContent = `❤️ ${likes}`;
  });
}
```

:::mistake Creating the variable in the wrong function
The variable you want to *remember* must live in the **outer** function. Put it inside the returned function and it's recreated on every call:

```js run
function makeCounter() {
  return () => {
    let count = 0; // ❌ created fresh on every call
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter()); // 1
console.log(counter()); // 1
```

Fix: move `let count = 0;` up one level, into `makeCounter`, so it's created once and remembered.
:::

Keeping variables alive is a closure's superpower — but it does have a cost, which is worth knowing about for later:

:::deep Closures and memory
Because a closure keeps its variables alive, those variables can't be cleaned out of memory while the function still exists. Usually that's exactly what you want. But a closure attached to something that lives forever — like an interval that's never cleared — can accidentally keep large data in memory. That's called a **memory leak**. Once nothing refers to the function anymore, JavaScript's garbage collector frees the backpack automatically. You'll learn more in [How JavaScript works under the hood](lesson:under-the-hood).
:::

## Practice time

Build three closure-powered tools. In each one, the variable that must be **remembered** belongs in the outer function.

:::exercise Discount maker
Write a factory function `makeDiscounter(percent)` that **returns a function**. The returned function takes a `price` and returns the price with `percent` percent taken off.

Example:

```js
const tenOff = makeDiscounter(10);
tenOff(200); // 180
tenOff(50); // 45

const halfOff = makeDiscounter(50);
halfOff(80); // 40
```

```js starter
function makeDiscounter(percent) {
  // return a function that takes a price
}

const tenOff = makeDiscounter(10);
console.log(tenOff(200)); // should be 180
```

```js solution
function makeDiscounter(percent) {
  return (price) => price - (price * percent) / 100;
}

const tenOff = makeDiscounter(10);
console.log(tenOff(200)); // should be 180
```

```js tests
test("makeDiscounter returns a function", () => {
  expect(typeof makeDiscounter(10)).toBe("function");
});
test("makeDiscounter(10) makes a function that turns 200 into 180", () => {
  expect(makeDiscounter(10)(200)).toBe(180);
});
test("makeDiscounter(50) makes a function that turns 80 into 40", () => {
  expect(makeDiscounter(50)(80)).toBe(40);
});
test("each discounter remembers its own percent", () => {
  const quarterOff = makeDiscounter(25);
  const noDiscount = makeDiscounter(0);
  expect(quarterOff(100)).toBe(75);
  expect(noDiscount(100)).toBe(100);
  expect(quarterOff(40)).toBe(30);
});
```

hint: `makeDiscounter` must `return` a function — an arrow is perfect: `return (price) => ...;`
hint: The inner function can use `percent` from its backpack, even after `makeDiscounter` has finished.
hint: `return (price) => price - (price * percent) / 100;`
:::

:::exercise Private score keeper
Write a factory `createScoreKeeper()` that returns an **object with three methods**, all sharing one private `score` that starts at `0`:

- `add(points)` adds `points` to the score and **returns the new score**.
- `reset()` sets the score back to `0`.
- `getScore()` returns the current score.

The score must be **private**: `keeper.score` should be `undefined`, and each keeper has its own score.

```js
const keeper = createScoreKeeper();
keeper.add(10); // 10
keeper.add(5); // 15
keeper.getScore(); // 15
keeper.reset();
keeper.getScore(); // 0
```

```js starter
function createScoreKeeper() {
  // your code here
}

const keeper = createScoreKeeper();
console.log(keeper.add(10)); // 10
```

```js solution
function createScoreKeeper() {
  let score = 0;

  return {
    add(points) {
      score += points;
      return score;
    },
    reset() {
      score = 0;
    },
    getScore() {
      return score;
    },
  };
}

const keeper = createScoreKeeper();
console.log(keeper.add(10)); // 10
```

```js tests
test("add() adds points and returns the new score", () => {
  const k = createScoreKeeper();
  expect(k.add(10)).toBe(10);
  expect(k.add(5)).toBe(15);
});
test("getScore() returns the current score", () => {
  const k = createScoreKeeper();
  k.add(7);
  k.add(3);
  expect(k.getScore()).toBe(10);
});
test("reset() sets the score back to 0", () => {
  const k = createScoreKeeper();
  k.add(40);
  k.reset();
  expect(k.getScore()).toBe(0);
});
test("each keeper has its own separate score", () => {
  const player1 = createScoreKeeper();
  const player2 = createScoreKeeper();
  player1.add(100);
  player2.add(1);
  expect(player1.getScore()).toBe(100);
  expect(player2.getScore()).toBe(1);
});
test("the score is private (keeper.score is undefined)", () => {
  const k = createScoreKeeper();
  k.add(5);
  expect(k.score).toBeUndefined();
});
```

hint: Start the function with `let score = 0;` — that's the private variable all three methods will share.
hint: Return an object with method shorthand: `return { add(points) { ... }, reset() { ... }, getScore() { ... } };`
hint: Inside `add`, update with `score += points;` and then `return score;`. Don't put `score` *in* the object, or it won't be private.
:::

:::exercise Free trial limit
A search app lets free users run only a few searches. Write `limitCalls(fn, maxCalls)` that returns a new function which:

- for the first `maxCalls` calls, calls `fn` with **all the same arguments** and returns its result;
- after that, does **not** call `fn` anymore, and returns the text `"Limit reached"` instead.

Example:

```js
const search = (term) => `Results for ${term}`;
const freeSearch = limitCalls(search, 2);

freeSearch("cats"); // "Results for cats"
freeSearch("dogs"); // "Results for dogs"
freeSearch("birds"); // "Limit reached"
```

```js starter
function limitCalls(fn, maxCalls) {
  // your code here
}

const search = (term) => `Results for ${term}`;
const freeSearch = limitCalls(search, 2);
console.log(freeSearch("cats"));
console.log(freeSearch("dogs"));
console.log(freeSearch("birds"));
```

```js solution
function limitCalls(fn, maxCalls) {
  let calls = 0;

  return (...args) => {
    if (calls >= maxCalls) {
      return "Limit reached";
    }
    calls++;
    return fn(...args);
  };
}

const search = (term) => `Results for ${term}`;
const freeSearch = limitCalls(search, 2);
console.log(freeSearch("cats"));
console.log(freeSearch("dogs"));
console.log(freeSearch("birds"));
```

```js tests
test("the first calls return fn's result", () => {
  const limited = limitCalls((term) => `Results for ${term}`, 2);
  expect(limited("cats")).toBe("Results for cats");
  expect(limited("dogs")).toBe("Results for dogs");
});
test("after maxCalls, it returns 'Limit reached'", () => {
  const limited = limitCalls(() => "ok", 2);
  limited();
  limited();
  expect(limited()).toBe("Limit reached");
  expect(limited()).toBe("Limit reached");
});
test("fn is never called more than maxCalls times", () => {
  let realCalls = 0;
  const limited = limitCalls(() => {
    realCalls++;
  }, 3);
  for (let i = 0; i < 10; i++) {
    limited();
  }
  expect(realCalls).toBe(3);
});
test("passes along all the arguments", () => {
  const limited = limitCalls((a, b) => a + b, 1);
  expect(limited(4, 6)).toBe(10);
});
test("each limited function has its own counter", () => {
  const first = limitCalls(() => "first", 1);
  const second = limitCalls(() => "second", 1);
  first();
  expect(second()).toBe("second");
  expect(first()).toBe("Limit reached");
});
```

hint: Keep a private counter in the outer function: `let calls = 0;`
hint: Return a function that collects any arguments with rest syntax, `(...args) => { ... }`, and passes them on with spread: `fn(...args)`.
hint: Inside, first check `if (calls >= maxCalls) { return "Limit reached"; }` — otherwise add 1 to `calls` and `return fn(...args);`
:::

## Recap

:::summary
- A **closure** is a function together with the variables from the place where it was created. It can use those variables even after that place has finished running.
- Closures follow where a function is *written* (lexical scope), never where it's called.
- A **factory function** creates and returns new functions; each call makes a fresh, separate set of variables: `const likes = makeCounter(); const views = makeCounter();`
- Variables kept in a closure are **private** — outside code can only reach them through the functions you return (encapsulation).
- A closure links to the variable itself, not a copy of its value, so it always sees the current value.
- Classic bug: callbacks created in a `for (var i ...)` loop all share one `i`. Use `for (let i ...)`, which creates a fresh `i` for each lap.
- The variable you want remembered must live in the **outer** function, not inside the returned one.
- Real uses: counters, private state, `once`, memoization caches, and timer or click callbacks that remember their data.
:::

:::glossary
- **Closure**: A function bundled together with the variables it can see from where it was created, which it keeps access to wherever it goes.
- **Lexical scope**: Scope decided by where code is written, not by where it is called.
- **Factory function**: A function that creates and returns new functions or objects.
- **Encapsulation**: Hiding data so it can only be read or changed through a controlled set of functions.
- **Memoization**: Saving the results of a function so that repeated calls with the same input can be answered instantly.
:::

Next up: [Higher-order functions](lesson:higher-order-functions) — build your own `map` and `filter`, create function factories, and snap small functions together into pipelines.
