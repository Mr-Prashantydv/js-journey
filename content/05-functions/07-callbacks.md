---
id: callbacks
title: Functions as Values & Callbacks
subtitle: Hand a function to another function, and let it decide when to call
minutes: 20
---

*"When the pizza is ready, call me."* *"When the user clicks **Buy**, run this."* *"For every song in the playlist, show its title."* Real apps are full of instructions like these. In JavaScript, they're written as **callbacks**: functions you hand to *other* functions, to be called at the right moment. Buttons, timers, list processing, almost every library you'll ever use — they all run on this one idea. And you already know everything you need to understand it.

:::goals
- Pass a function into another function as an argument
- Call that function (the callback) from inside
- Write callbacks as named functions, anonymous functions and arrows
- Avoid the classic `sayHi` vs `sayHi()` mistake
- Recognize callbacks in arrays, timers and events
:::

## Passing a function to a function

In the [arrow functions](lesson:arrow-functions) lesson you saw that functions are **values**: you can store them in variables. Anything that's a value can also be passed as an **argument**. Watch:

```js run
function sayHi() {
  console.log("Hi!");
}

function doTwice(action) {
  action();
  action();
}

doTwice(sayHi); // prints "Hi!" two times
```

Here's what's going on:

| Step | What happens |
| --- | --- |
| 1 | `doTwice(sayHi)` passes the **function** `sayHi` (no parentheses!) as the argument |
| 2 | Inside `doTwice`, the parameter `action` now holds that function |
| 3 | `action()` calls it → `sayHi` runs → prints `Hi!` |
| 4 | `action()` again → prints `Hi!` again |

A function that's passed into another function, so that function can call it, is called a **callback**. `sayHi` is the callback here.

:::analogy
You order a pizza and leave your **phone number**. You don't stand at the counter asking *"Is it ready yet?"* every minute — the shop **calls you back** when it's ready.

You handed over a *way to reach you* (the function). The shop decides *when* to use it (when to call it). That's literally where the name "callback" comes from.
:::

The receiving function decides **when** and **how often**; the callback decides **what** happens. Swap the callback, and the same `doTwice` does something completely different:

```js run
function cheer() {
  console.log("Go team! 📣");
}

function doTwice(action) {
  action();
  action();
}

doTwice(cheer); // prints "Go team! 📣" two times
```

## Callbacks with arguments

The function that receives a callback can also **pass arguments** to it, like any other call. Here, `repeat` tells the callback which round it's on:

```js run
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);
  }
}

function printLap(lapNumber) {
  console.log(`Lap ${lapNumber} done!`);
}

repeat(3, printLap); // Lap 1 done! / Lap 2 done! / Lap 3 done!
```

And a callback can **return** a value back to the function that called it. This `calculate` function doesn't know any math at all — the callback does the work:

```js run
function calculate(a, b, operation) {
  return operation(a, b);
}

function add(x, y) {
  return x + y;
}

function multiply(x, y) {
  return x * y;
}

console.log(calculate(6, 3, add)); // 9
console.log(calculate(6, 3, multiply)); // 18
```

Let's trace `calculate(6, 3, multiply)`:

| Inside `calculate` | Value |
| --- | --- |
| `a` | `6` |
| `b` | `3` |
| `operation` | the `multiply` function |
| `operation(a, b)` | `multiply(6, 3)` → `18` |
| `calculate` returns | `18` |

:::quiz
What does this print?

```js
function applyTwice(n, change) {
  return change(change(n));
}

function addTen(x) {
  return x + 10;
}

console.log(applyTwice(5, addTen));
```

- [ ] 15
- [x] 25
- [ ] 50
- [ ] NaN
---
Work from the inside out: `change(5)` is `addTen(5)`, which returns `15`. Then `change(15)` returns `25`. The callback runs twice, and each time its returned value is used.
:::

## Anonymous and arrow callbacks

Often a callback is only needed **once**. Instead of declaring it separately and giving it a name, you can write it right inside the call:

```js run
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);
  }
}

// An anonymous function, written directly in the call
repeat(2, function (n) {
  console.log(`Function expression, round ${n}`);
});

// The same idea as an arrow function — the most common style today
repeat(2, (n) => console.log(`Arrow, round ${n}`));
```

Inline arrows make callbacks very short. Look how `calculate` can learn brand-new operations without being changed at all:

```js run
function calculate(a, b, operation) {
  return operation(a, b);
}

console.log(calculate(10, 4, (x, y) => x - y)); // 6
console.log(calculate(10, 4, (x, y) => x ** y)); // 10000
console.log(calculate(10, 4, (x, y) => (x > y ? x : y))); // 10
```

When you see an arrow inside a function call, read it as *"…and here's what to do"*.

:::tip Named or inline?
- **Inline arrow** — when the callback is short and used only once: `calculate(10, 4, (x, y) => x - y)`.
- **Named function** — when it's long, used in several places, or a good name makes the code clearer: `repeat(3, printLap)`.
:::

## The classic mistake: action vs action()

This is the callback bug *everyone* writes at least once. Spot the difference from the first example:

```js run error
function sayHi() {
  console.log("Hi!");
}

function doTwice(action) {
  action();
  action();
}

doTwice(sayHi()); // ❌ prints "Hi!" once, then: TypeError: action is not a function
```

With parentheses, `sayHi()` **runs immediately** — before `doTwice` even starts. It prints `Hi!` and returns `undefined`. So what actually gets passed is `doTwice(undefined)`, and when `doTwice` tries `action()`, it's trying to call `undefined`.

:::mistake Calling the callback instead of passing it
- ❌ `doTwice(sayHi())` — runs `sayHi` now and passes its *result*.
- ✅ `doTwice(sayHi)` — passes the *function*, so `doTwice` can call it later.

But what if your callback needs its own arguments, like `greet("Maya")`? Wrap the call in an arrow function. The arrow is the callback; it calls `greet` with the right argument when it runs:

```js run
function greet(name) {
  console.log(`Hello, ${name}!`);
}

function doTwice(action) {
  action();
  action();
}

doTwice(() => greet("Maya")); // prints "Hello, Maya!" two times
```
:::

:::quiz
Which line runs `celebrate` three times?

```js
function celebrate() {
  console.log("🎉");
}

function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);
  }
}
```

- [ ] `repeat(3, celebrate());`
- [x] `repeat(3, celebrate);`
- [ ] `repeat(celebrate, 3);`
- [ ] `repeat(3, "celebrate");`
---
Pass the function itself, with no parentheses, in the position where `repeat` expects it (second). `celebrate()` would run once immediately and pass `undefined`; swapping the arguments puts the number where the function should be; and `"celebrate"` is only text, not a function.
:::

## Why callbacks? One function, many behaviors

Callbacks let you write the **general** part of a job once — usually a loop — and plug in the **specific** part later. Here's a function that counts characters in a text. *Which* characters? The callback decides:

```js run
function countMatching(text, test) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (test(text[i])) {
      count++;
    }
  }
  return count;
}

const isVowel = (char) => "aeiouAEIOU".includes(char);
const isDigit = (char) => "0123456789".includes(char);
const isSpace = (char) => char === " ";

const message = "Meet me at 10 at Gate 4";
console.log(countMatching(message, isVowel)); // 7
console.log(countMatching(message, isDigit)); // 3
console.log(countMatching(message, isSpace)); // 6
```

One loop, written once, answering three different questions. A callback like `isVowel`, which answers a yes/no question with `true` or `false`, is often called a **predicate**.

Here's another: a function that builds a new string by changing each character. The callback decides *how* each character changes:

```js run
function transformText(text, change) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    result = result + change(text[i]);
  }
  return result;
}

console.log(transformText("hello world", (char) => char.toUpperCase())); // HELLO WORLD
console.log(transformText("hello world", (char) => (char === " " ? "_" : char))); // hello_world
console.log(transformText("secret", () => "*")); // ******
```

Notice the last callback ignores its argument completely — every character becomes `*`, like a password field. 🔒

:::try
Write a new callback for `transformText` that turns every `"o"` into `"0"`, and call it with `"good morning"`. You don't need to touch `transformText` itself — that's the power of callbacks!
:::

## Callbacks are everywhere (a sneak peek)

Everything in this step is a **preview** of things you'll learn properly later. Don't worry about the details yet — only try to spot the callbacks!

### Lists of data — coming in the next module

```js run
const songs = ["Bohemian Rhapsody", "Imagine", "Hey Jude"];

songs.forEach((song) => {
  console.log(`🎵 ${song}`);
});
```

`songs` is an **array** — a list of values. `forEach` is a built-in function that belongs to the list: you hand it a callback, and it calls your callback once for **each** song. You'll meet arrays in the very next lesson, and you'll use callbacks with them constantly.

### Timers — coming in the Async module

```js run
console.log("Ordering pizza...");

setTimeout(() => {
  console.log("🍕 Pizza is here!");
}, 1000);

console.log("Watching TV while we wait");
```

`setTimeout(callback, milliseconds)` calls your callback **later** — here, after 1000 ms (1 second). Run it and look at the order: the program doesn't stop and wait, so *"Watching TV"* appears before the pizza. That's the pizza-shop phone call from the start of this lesson, for real! You'll explore timers in [Sync vs async](lesson:async-intro).

### Clicks — coming in the Browser module

```js
buyButton.addEventListener("click", () => {
  console.log("Added to cart!");
});
```

This needs a real web page, so it can't run here. It means: *"browser, whenever someone clicks this button, call my callback."* You'll build pages like this in [Events](lesson:events).

:::realworld
- **Every button on every website** runs a click callback.
- **Google Maps** gives the phone's GPS a callback: *"whenever the location changes, call this to move the blue dot."*
- **React** apps attach callbacks to buttons: `onClick={() => addToCart(item)}`.
- **Node.js** servers read files with callbacks: *"read `notes.txt`, and call me back with the contents when you're done."*
:::

:::quiz
In what order are the letters printed?

```js
console.log("A");
setTimeout(() => console.log("B"), 1000);
console.log("C");
```

- [ ] A, B, C
- [x] A, C, B
- [ ] B, A, C
- [ ] A, C — and B is never printed
---
`setTimeout` doesn't run its callback right away; it schedules it for one second later and lets the program continue. So `A` and `C` print immediately, and `B` appears a second later, when the timer calls the callback.
:::

## Practice time

Now you write functions that **receive** callbacks. The tests call your functions with their own callbacks, so make sure you call the callback you were given.

:::exercise Build repeat()
Write a function `repeat(times, action)` that calls the callback `action` exactly `times` times. Each time, pass it the **round number**, starting from `1`.

Example: the line at the bottom of the starter should print:

```text
Round 1
Round 2
Round 3
```

```js starter
function repeat(times, action) {
  // call action once for each round, passing the round number
}

repeat(3, (round) => console.log(`Round ${round}`));
```

```js solution
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i);
  }
}

repeat(3, (round) => console.log(`Round ${round}`));
```

```js tests
test("your code prints Round 1, Round 2, Round 3", () => {
  expect($logs).toEqual(["Round 1", "Round 2", "Round 3"]);
});
test("repeat(4, callback) calls the callback 4 times", () => {
  let calls = 0;
  repeat(4, () => {
    calls++;
  });
  expect(calls).toBe(4);
});
test("passes the round numbers 1, 2, 3 to the callback", () => {
  let seen = "";
  repeat(3, (n) => {
    seen = seen + n;
  });
  expect(seen).toBe("123");
});
test("repeat(0, callback) never calls the callback", () => {
  let calls = 0;
  repeat(0, () => {
    calls++;
  });
  expect(calls).toBe(0);
});
```

hint: You need a loop that runs `times` times: `for (let i = 1; i <= times; i++)`.
hint: Inside the loop, call the callback like any function, passing the counter: `action(i);`
:::

:::exercise Plug-in calculator
1. Write a function `calculate(a, b, operation)` that **returns** the result of calling `operation` with `a` and `b`.
2. Create an arrow function `subtract` that returns `x - y` for two numbers `x` and `y`.
3. Create an arrow function `power` that returns `x` to the power of `y` (use `**`).

Examples: `calculate(10, 4, subtract)` returns `6`, `calculate(2, 5, power)` returns `32`.

```js starter
function calculate(a, b, operation) {
  // your code here
}

// create subtract and power here


console.log(calculate(10, 4, subtract));
```

```js solution
function calculate(a, b, operation) {
  return operation(a, b);
}

const subtract = (x, y) => x - y;
const power = (x, y) => x ** y;

console.log(calculate(10, 4, subtract));
```

```js tests
test("calculate(10, 4, subtract) returns 6", () => {
  expect(calculate(10, 4, subtract)).toBe(6);
});
test("calculate(2, 5, power) returns 32", () => {
  expect(calculate(2, 5, power)).toBe(32);
});
test("calculate works with any callback: calculate(7, 3, (x, y) => x * y) returns 21", () => {
  expect(calculate(7, 3, (x, y) => x * y)).toBe(21);
});
test("subtract(9, 2) returns 7 and power(3, 2) returns 9", () => {
  expect(subtract(9, 2)).toBe(7);
  expect(power(3, 2)).toBe(9);
});
```

hint: `calculate` only needs one line: call the callback with `a` and `b`, and return what it gives back.
hint: `return operation(a, b);`
hint: `const subtract = (x, y) => x - y;` — and `power` looks the same, with `**` instead of `-`.
:::

:::exercise Find the first match
Write a function `findFirst(text, test)` that goes through `text` one character at a time and **returns the first character** for which the callback `test` returns `true`. If no character matches, return `null`.

Examples:

- `findFirst("hello world", (char) => "aeiou".includes(char))` returns `"e"`
- `findFirst("Room 237", (char) => "0123456789".includes(char))` returns `"2"`
- `findFirst("xyz", (char) => char === "a")` returns `null`

Stop looking as soon as you find a match!

```js starter
function findFirst(text, test) {
  // your code here
}

console.log(findFirst("hello world", (char) => "aeiou".includes(char)));
```

```js solution
function findFirst(text, test) {
  for (let i = 0; i < text.length; i++) {
    if (test(text[i])) {
      return text[i];
    }
  }
  return null;
}

console.log(findFirst("hello world", (char) => "aeiou".includes(char)));
```

```js tests
test("finds the first vowel in 'hello world': 'e'", () => {
  expect(findFirst("hello world", (char) => "aeiou".includes(char))).toBe("e");
});
test("finds the first digit in 'Room 237': '2'", () => {
  expect(findFirst("Room 237", (char) => "0123456789".includes(char))).toBe("2");
});
test("returns null when nothing matches", () => {
  expect(findFirst("xyz", (char) => char === "a")).toBeNull();
});
test("returns null for an empty string", () => {
  expect(findFirst("", () => true)).toBeNull();
});
test("stops as soon as it finds a match", () => {
  let checks = 0;
  findFirst("aaaa", (char) => {
    checks++;
    return char === "a";
  });
  expect(checks).toBe(1);
});
```

hint: Loop over the characters with `for (let i = 0; i < text.length; i++)`, and ask the callback about each one: `test(text[i])`.
hint: When the callback says `true`, `return text[i];` right away — `return` also stops the loop.
hint: After the loop, if nothing was returned, `return null;`
:::

## Recap

:::summary
- A **callback** is a function passed into another function as an argument, so that function can call it: `doTwice(sayHi)`.
- Pass the function itself (`sayHi`), not the result of calling it (`sayHi()`) — with `()`, it runs immediately and passes its return value.
- Inside the receiving function, call the callback like any function, with any arguments: `action(i)`, `operation(a, b)`.
- A callback can return a value that the receiving function uses: `return operation(a, b);`
- Short callbacks are usually written inline as arrows: `calculate(10, 4, (x, y) => x - y)`.
- To pass a callback that needs its own arguments, wrap it in an arrow: `doTwice(() => greet("Maya"))`.
- Callbacks separate the general work (looping, waiting, listening for clicks) from the specific action. Array methods like `forEach`, timers like `setTimeout(callback, ms)`, and click events all use them.
:::

:::glossary
- **Callback**: A function passed into another function as an argument, to be called by that function — right away or later.
- **Predicate**: A callback that answers a yes/no question by returning `true` or `false`, like `(char) => char === " "`.
- **Inline callback**: A callback written directly inside the function call, usually as an arrow function, instead of being declared separately.
:::

Next up: [Arrays: lists of things](lesson:arrays-intro) — store whole lists of values (songs, prices, users) in a single variable, and start using callbacks on them for real.
