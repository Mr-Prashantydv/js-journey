---
id: debounce-throttle
title: "Performance Patterns: Debounce, Throttle & Memoize"
subtitle: Keep apps fast and smooth, no matter how fast users type, scroll or click
minutes: 25
---

Type "pizza" into a search box. That's 5 keystrokes. If the app sends a search request to its server after **every** keystroke — "p", "pi", "piz", "pizz", "pizza" — that's 5 requests, and 4 of them are wasted. Now multiply that by a million users. Or think of a scroll handler that runs 60 times per second while you scroll. In this lesson you'll learn three classic performance patterns that professional developers use every day — **debounce**, **throttle** and **memoize** — and you'll build each one yourself with closures and timers.

:::goals
- Understand why some events fire far too often (typing, scrolling, resizing, mouse moves)
- Build `debounce` — wait until the user stops, then run once
- Build `throttle` — run at most once per time window
- Build `memoize` — remember the results of slow functions
- Choose the right pattern for each situation
:::

## The problem: events that fire too often

Some browser events fire **a lot**. Try it — type a sentence in the box, then wiggle your mouse over the blue area:

```html run
<input id="search" placeholder="Type something..." />
<p>input events: <strong id="typed">0</strong></p>

<div id="area" style="height: 90px; background: #e3ecff; border-radius: 8px; display: grid; place-items: center;">
  Move your mouse here
</div>
<p>mousemove events: <strong id="moves">0</strong></p>

<script>
  let typed = 0;
  let moves = 0;

  document.querySelector("#search").addEventListener("input", () => {
    typed++;
    document.querySelector("#typed").textContent = typed;
  });

  document.querySelector("#area").addEventListener("mousemove", () => {
    moves++;
    document.querySelector("#moves").textContent = moves;
  });
</script>
```

A few seconds of mouse movement easily produces **hundreds** of events. `scroll` and `resize` behave the same way. That's fine when the handler is tiny, like adding 1 to a counter. But if each event triggers something **expensive** — a network request, a big calculation, re-drawing a large part of the page — the app gets slow and laggy, wastes battery and data, and can even hit the server's limits.

We need ways to **run our code less often** without the user noticing. That's exactly what debounce and throttle do.

## Debounce: wait until things calm down

**Debounce** means: *"Don't run the function yet. Wait until the calls have stopped for a little while — then run it once, with the latest values."*

:::analogy
Think of **elevator doors**. When someone walks in, the doors don't close immediately — they wait a few seconds. If another person walks in, the waiting starts **again from zero**. Only when nobody has entered for a few seconds do the doors finally close.

Each call to a debounced function is a person walking in: it resets the timer. The function only runs when the "doorway" has been quiet for the whole delay.
:::

Here is a complete `debounce`, built from a closure and a timer:

```js run
function debounce(fn, delay) {
  let timerId; // remembered between calls (closure!)

  return (...args) => {
    clearTimeout(timerId); // cancel the call we planned before
    timerId = setTimeout(() => fn(...args), delay); // plan a new one
  };
}

const search = debounce((text) => console.log(`Searching for "${text}"`), 300);

search("p");
search("pi");
search("piz");
search("pizza");
// (300 ms later, only once:)
// Searching for "pizza"
```

Line by line:

- `debounce` takes the real function `fn` and a `delay` in milliseconds, and **returns a new function** (the debounced version).
- `timerId` lives in the closure, so every call of the new function shares it.
- Each call **cancels** the previously planned call with `clearTimeout`, then **plans** a fresh one with `setTimeout`.
- `...args` (rest parameters) collects whatever arguments were passed, and `fn(...args)` (spread) passes them on — so the function receives the **latest** values.

Let's see the timeline when someone types with small pauses (`delay` = 300 ms):

| Time | What happens | Planned call |
| --- | --- | --- |
| 0 ms | `search("p")` | at 300 ms |
| 100 ms | `search("pi")` → cancels, re-plans | at 400 ms |
| 200 ms | `search("piz")` → cancels, re-plans | at 500 ms |
| 500 ms | nobody called for 300 ms → **runs `fn("piz")`** | — |

:::quiz
With `const save = debounce(saveDraft, 1000);`, a user types a letter every 200 ms for 5 seconds, then stops. About how many times does `saveDraft` run?

- [ ] About 25 times — once per letter
- [ ] 5 times — once per second
- [x] Once — about 1 second after the last letter
---
The user never pauses for a full 1000 ms while typing, so every keystroke cancels the planned save and plans a new one. Only after they stop does a full second pass quietly, and `saveDraft` runs **once**. That's the whole point of debouncing: one call per "burst".
:::

## Debounce on a real page

Here's a search box that filters a list. Type quickly and watch the two counters — many keystrokes, very few searches:

```html run
<input id="search" placeholder="Search fruits..." />
<p><small>Keystrokes: <span id="keys">0</span> · Searches run: <span id="searches">0</span></small></p>
<ul id="results"></ul>

<script>
  const fruits = ["apple", "apricot", "banana", "blueberry", "cherry", "grape", "mango", "melon", "peach", "pear"];
  let keys = 0;
  let searches = 0;

  function debounce(fn, delay) {
    let timerId;
    return (...args) => {
      clearTimeout(timerId);
      timerId = setTimeout(() => fn(...args), delay);
    };
  }

  function runSearch(text) {
    searches++;
    document.querySelector("#searches").textContent = searches;
    const matches = fruits.filter((fruit) => fruit.includes(text.toLowerCase()));
    document.querySelector("#results").innerHTML = matches.map((fruit) => `<li>${fruit}</li>`).join("");
  }

  const debouncedSearch = debounce(runSearch, 400);

  document.querySelector("#search").addEventListener("input", (event) => {
    keys++;
    document.querySelector("#keys").textContent = keys;
    debouncedSearch(event.target.value);
  });
</script>
```

:::try
Change `400` to `1500` and type a word. The results now wait until you've stopped for 1.5 seconds — too long, it feels broken! Then try `50`. Choosing the delay is a balance: **200–500 ms** feels natural for search boxes.
:::

:::realworld
- **Search suggestions** (Google, Amazon, YouTube) wait for a short pause in your typing before asking the server.
- **Autosave** in apps like Google Docs and Notion saves a moment after you *stop* typing, not on every letter.
- **"Is this username taken?"** checks on sign-up forms are debounced so the server isn't flooded.
- **Window resizing**: re-calculating a complex layout once, after the user has finished dragging the window edge.
:::

:::mistake Creating the debounced function inside the handler
Each call to `debounce(...)` creates a **new** function with its **own** timer. If you call `debounce` inside the event handler, every keystroke gets a brand-new timer, and nothing is ever cancelled:

```js
// ❌ a new debounced function (and timer) on every keystroke — no debouncing at all
input.addEventListener("input", (event) => {
  debounce(runSearch, 400)(event.target.value);
});

// ✅ create it ONCE, then call it many times
const debouncedSearch = debounce(runSearch, 400);
input.addEventListener("input", (event) => {
  debouncedSearch(event.target.value);
});
```
:::

## Throttle: at most once every X milliseconds

Debounce waits for a pause. But some things should keep happening **while** the user is active — just not too often. For example, while you scroll, a "reading progress" bar should keep updating; it shouldn't wait until you stop.

**Throttle** means: *"Run the function now, then ignore all calls until the time window has passed. Then allow the next one."*

:::analogy
Think of a special ability in a video game with a **cooldown**. You press the button: fireball! 🔥 Now the ability is "cooling down" for 2 seconds. Smash the button as much as you like — nothing happens until the cooldown is over. Then the next press works again.
:::

```js run
function throttle(fn, interval) {
  let waiting = false; // are we in the cooldown?

  return (...args) => {
    if (waiting) return; // ignore calls during the cooldown
    fn(...args);
    waiting = true;
    setTimeout(() => {
      waiting = false; // cooldown over
    }, interval);
  };
}

const fireball = throttle((target) => console.log(`🔥 Fireball at ${target}!`), 1000);

fireball("goblin"); // 🔥 Fireball at goblin!
fireball("troll"); // ignored (cooling down)
fireball("dragon"); // ignored (cooling down)

setTimeout(() => fireball("dragon"), 1200); // 🔥 Fireball at dragon! (after the cooldown)
```

Move your mouse over the area below. The raw counter races ahead; the throttled one updates at most 4 times per second — still smooth to the eye, but with far less work:

```html run
<div id="area" style="height: 90px; background: #e3ffe9; border-radius: 8px; display: grid; place-items: center;">
  Move your mouse here
</div>
<p>Raw mousemove events: <strong id="raw">0</strong></p>
<p>Throttled updates (max 1 per 250 ms): <strong id="updates">0</strong></p>
<p id="position">Position: –</p>

<script>
  function throttle(fn, interval) {
    let waiting = false;
    return (...args) => {
      if (waiting) return;
      fn(...args);
      waiting = true;
      setTimeout(() => {
        waiting = false;
      }, interval);
    };
  }

  let raw = 0;
  let updates = 0;

  const showPosition = throttle((x, y) => {
    updates++;
    document.querySelector("#updates").textContent = updates;
    document.querySelector("#position").textContent = `Position: ${x}, ${y}`;
  }, 250);

  document.querySelector("#area").addEventListener("mousemove", (event) => {
    raw++;
    document.querySelector("#raw").textContent = raw;
    showPosition(event.offsetX, event.offsetY);
  });
</script>
```

### Debounce or throttle?

| | Debounce | Throttle |
| --- | --- | --- |
| When does it run? | Once, **after** the calls stop for `delay` ms | Right away, then at most once per `interval` while calls continue |
| Good for | Search boxes, autosave, form validation, "resize finished" | Scroll position, infinite scroll checks, mouse/touch tracking, game controls, preventing button spam |
| Question to ask | "Do I only care about the **final** value?" | "Do I need **regular updates** while it's happening?" |

:::quiz
An online shop loads more products when you scroll near the bottom of the page ("infinite scroll"). While the user scrolls, you need to check their position regularly. Which pattern fits best?

- [ ] Debounce — wait until they stop scrolling
- [x] Throttle — check at most every 200 ms or so while they scroll
- [ ] Neither — check on every single scroll event
---
With debounce, a user who scrolls continuously would never trigger the check until they stopped — they'd hit the bottom and see nothing loading. With throttle, the position is checked regularly (say 5 times a second) during scrolling, which is smooth enough and far cheaper than checking on every one of the dozens of scroll events per second.
:::

:::deep Libraries, this, and leading/trailing calls
Real projects often use battle-tested versions from libraries such as **Lodash** (`_.debounce`, `_.throttle`). They add options like *leading* (run on the first call) and *trailing* (also run once at the end of a burst), plus a `cancel()` method.

Our versions use arrow functions, so they don't pass along `this`. If you debounce an **object method** that uses `this`, return a regular `function` and call `fn.apply(this, args)` instead — keeping the `setTimeout` callback an arrow function, so it still sees that same `this`. (`apply` was covered in [this, call, apply & bind](lesson:this-call-apply-bind).)
:::

## Memoize: remember the answers

Debounce and throttle reduce **how often** a function runs. **Memoize** (yes, without the "r" — it comes from "memo", a note to yourself) makes repeated calls **cheap**: it remembers the result for each input, so asking again returns the saved answer instantly instead of calculating it again. A saved store of results like this is called a **cache**.

:::analogy
You work out `847 × 293` on paper. It takes a minute. You write the answer on a sticky note. When someone asks the same question again, you don't recalculate — you read the sticky note. Memoizing a function gives it a pad of sticky notes.
:::

```js run
function memoize(fn) {
  const cache = new Map(); // input → result

  return (input) => {
    if (cache.has(input)) {
      return cache.get(input); // already calculated: use the saved answer
    }
    const result = fn(input);
    cache.set(input, result);
    return result;
  };
}

let calls = 0;
function slowSquare(number) {
  calls++; // count how often the real work happens
  return number * number;
}

const fastSquare = memoize(slowSquare);

console.log(fastSquare(9)); // 81
console.log(fastSquare(9)); // 81 (from the cache)
console.log(fastSquare(9)); // 81 (from the cache)
console.log(`Real calculations: ${calls}`); // Real calculations: 1
```

The cache is a `Map` stored in the closure, so it survives between calls and is private to this memoized function.

Memoizing can turn a painfully slow function into an instant one. The classic example is a recursive Fibonacci function, which recalculates the same values over and over:

```js run
function memoize(fn) {
  const cache = new Map();
  return (input) => {
    if (!cache.has(input)) cache.set(input, fn(input));
    return cache.get(input);
  };
}

let slowRuns = 0;
function slowFib(n) {
  slowRuns++;
  return n < 2 ? n : slowFib(n - 1) + slowFib(n - 2);
}

let fastRuns = 0;
const fastFib = memoize((n) => {
  fastRuns++;
  return n < 2 ? n : fastFib(n - 1) + fastFib(n - 2);
});

console.log(slowFib(25), "computed with", slowRuns, "runs"); // 75025 computed with 242785 runs
console.log(fastFib(25), "computed with", fastRuns, "runs"); // 75025 computed with 26 runs
```

Same answer — but 26 runs instead of almost a quarter of a million! The memoized version calculates each `n` from 0 to 25 only once.

:::warning Only memoize pure functions
Memoizing assumes **the same input always gives the same output** — that is, a [pure function](lesson:functional-programming). If you memoize something like "get the current price of a stock", you'll keep getting the old, saved answer forever. Also remember that the cache keeps **growing**: memoizing a function called with millions of different inputs can eat a lot of memory. Real caches often have a size limit or an expiry time.
:::

:::realworld
- **React** has `useMemo` and `React.memo` to skip re-calculating values and re-drawing components when their inputs haven't changed.
- Apps **cache API responses**, so going back to a page you already visited shows the data instantly (libraries like TanStack Query do this).
- Expensive work like formatting thousands of dates, parsing big files, or calculating routes on a map is often memoized.
:::

:::quiz
Which function is a **good** candidate for `memoize`?

- [ ] `getCurrentTime()` — returns the current time as text
- [x] `calculateShippingZone(postcode)` — a slow lookup that always gives the same zone for the same postcode
- [ ] `rollDice()` — returns a random number from 1 to 6
- [ ] `addToCart(item)` — pushes the item into the cart array
---
`calculateShippingZone` is slow **and** pure (same postcode → same zone), so caching is safe and saves time. Memoizing `getCurrentTime` or `rollDice` would freeze them on their first answer, and `addToCart` has a side effect — a cached call would skip actually adding the item.
:::

## Practice time

Now build all three patterns yourself. The tests for `debounce` and `throttle` really wait for timers, so they take a moment to finish. ⏱️

:::exercise Build debounce
Write `debounce(fn, delay)`. It returns a new function that, when called:

1. Cancels any call that was planned before.
2. Plans a call to `fn` after `delay` milliseconds, passing along **all** the arguments it received.

So for a burst of calls, `fn` runs only **once** — `delay` ms after the last call, with the last call's arguments.

Example:
```js
const search = debounce((text) => console.log(text), 300);
search("p");
search("pizza");
// 300 ms later: pizza (only once)
```

```js starter
function debounce(fn, delay) {
  // your code here
}
```

```js solution
function debounce(fn, delay) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}
```

```js tests
test("doesn't call fn right away", () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 50);
  debounced("a");
  expect(calls).toEqual([]);
});
test("a burst of calls runs fn once, with the latest argument", async () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 50);
  debounced("p");
  debounced("pi");
  debounced("pizza");
  await $wait(200);
  expect(calls).toEqual(["pizza"]);
});
test("each new call restarts the waiting time", async () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 200);
  debounced("a");
  await $wait(100);
  debounced("b"); // restarts the 200 ms wait
  await $wait(100); // only 100 ms since the last call
  expect(calls).toEqual([]);
  await $wait(250);
  expect(calls).toEqual(["b"]);
});
test("two separate bursts run fn twice", async () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 50);
  debounced("first");
  await $wait(150);
  debounced("second");
  await $wait(150);
  expect(calls).toEqual(["first", "second"]);
});
test("passes along all arguments", async () => {
  const calls = [];
  const debounced = debounce((a, b) => calls.push(a + b), 30);
  debounced(2, 3);
  await $wait(120);
  expect(calls).toEqual([5]);
});
```

hint: You need one variable that survives between calls: `let timerId;` inside `debounce`, before you return the new function.
hint: Return `(...args) => { ... }`. Inside, first `clearTimeout(timerId);` then save a new timer.
hint: `timerId = setTimeout(() => fn(...args), delay);`
:::

:::exercise Build throttle
Write `throttle(fn, interval)`. It returns a new function that:

1. Calls `fn` **immediately** (with all its arguments) if it's not cooling down.
2. Then **ignores** every call for the next `interval` milliseconds. Ignored calls are dropped — they never run later.
3. After `interval` ms, the next call works again.

Example:
```js
const shoot = throttle(() => console.log("Pew!"), 1000);
shoot(); // Pew!
shoot(); // (ignored)
// ...1 second later...
shoot(); // Pew!
```

```js starter
function throttle(fn, interval) {
  // your code here
}
```

```js solution
function throttle(fn, interval) {
  let waiting = false;
  return (...args) => {
    if (waiting) return;
    fn(...args);
    waiting = true;
    setTimeout(() => {
      waiting = false;
    }, interval);
  };
}
```

```js tests
test("calls fn immediately the first time", () => {
  const calls = [];
  const throttled = throttle((value) => calls.push(value), 200);
  throttled("first");
  expect(calls).toEqual(["first"]);
});
test("ignores calls during the interval", () => {
  const calls = [];
  const throttled = throttle((value) => calls.push(value), 200);
  throttled(1);
  throttled(2);
  throttled(3);
  expect(calls).toEqual([1]);
});
test("ignored calls never run later", async () => {
  const calls = [];
  const throttled = throttle((value) => calls.push(value), 50);
  throttled(1);
  throttled(2);
  await $wait(150);
  expect(calls).toEqual([1]);
});
test("works again after the interval has passed", async () => {
  const calls = [];
  const throttled = throttle((value) => calls.push(value), 50);
  throttled(1);
  throttled(2);
  await $wait(150);
  throttled(3);
  expect(calls).toEqual([1, 3]);
});
test("passes along all arguments", () => {
  const calls = [];
  const throttled = throttle((a, b) => calls.push(a * b), 100);
  throttled(4, 5);
  expect(calls).toEqual([20]);
});
```

hint: Keep a "cooling down" flag in the closure: `let waiting = false;`
hint: In the returned function: if `waiting` is `true`, `return` right away. Otherwise call `fn(...args)` and set `waiting = true`.
hint: Use `setTimeout(() => { waiting = false; }, interval);` to end the cooldown.
:::

:::exercise Build memoize
Write `memoize(fn)` for functions that take **one** argument. It returns a new function that:

- The first time it sees an argument, calls `fn(argument)`, saves the result, and returns it.
- Every later time it sees the **same** argument, returns the saved result **without** calling `fn` again.

Make sure results like `0`, `""` or `false` are cached too!

Example:
```js
const fastDouble = memoize((n) => n * 2);
fastDouble(5); // 10 (calculated)
fastDouble(5); // 10 (from the cache)
```

```js starter
function memoize(fn) {
  // your code here
}
```

```js solution
function memoize(fn) {
  const cache = new Map();
  return (input) => {
    if (cache.has(input)) {
      return cache.get(input);
    }
    const result = fn(input);
    cache.set(input, result);
    return result;
  };
}
```

```js tests
test("returns the same results as the original function", () => {
  const fastDouble = memoize((n) => n * 2);
  expect(fastDouble(5)).toBe(10);
  expect(fastDouble(21)).toBe(42);
});
test("calls the original function only once per argument", () => {
  let calls = 0;
  const fastDouble = memoize((n) => {
    calls++;
    return n * 2;
  });
  fastDouble(5);
  fastDouble(5);
  fastDouble(5);
  expect(calls).toBe(1);
  fastDouble(6);
  expect(calls).toBe(2);
});
test("caches falsy results like 0 too", () => {
  let calls = 0;
  const timesZero = memoize((n) => {
    calls++;
    return n * 0;
  });
  expect(timesZero(7)).toBe(0);
  expect(timesZero(7)).toBe(0);
  expect(calls).toBe(1);
});
test("works with string arguments", () => {
  const shout = memoize((text) => text.toUpperCase());
  expect(shout("hi")).toBe("HI");
  expect(shout("hi")).toBe("HI");
});
test("each memoized function has its own cache", () => {
  const double = memoize((n) => n * 2);
  const triple = memoize((n) => n * 3);
  expect(double(4)).toBe(8);
  expect(triple(4)).toBe(12);
});
```

hint: Create a `Map` inside `memoize` (before returning the new function) to be the cache.
hint: Check with `cache.has(input)`, not `if (cache.get(input))` — a saved `0` is falsy and would be recalculated.
hint: If it's not cached: `const result = fn(input); cache.set(input, result); return result;`
:::

## Recap

:::summary
- Events like `input`, `scroll`, `resize` and `mousemove` can fire dozens of times per second; expensive handlers make apps slow.
- **Debounce**: wait until calls stop for `delay` ms, then run once with the latest arguments — great for search boxes, autosave and validation.
- `debounce` = closure + `clearTimeout(timerId)` + `timerId = setTimeout(() => fn(...args), delay)`.
- **Throttle**: run immediately, then ignore calls until `interval` ms have passed — great for scroll, mouse tracking and game controls.
- Create the debounced/throttled function **once**, outside the event handler, then call it from the handler.
- **Memoize**: cache results in a `Map` so repeated calls with the same input skip the work; check with `cache.has()`.
- Only memoize **pure** functions, and remember that caches use memory as they grow.
:::

:::glossary
- **Debounce**: Delaying a function until calls have stopped for a set time, so a burst of calls runs it only once.
- **Throttle**: Limiting a function so it runs at most once in each time window, ignoring calls in between.
- **Memoize**: Making a function remember its results for each input, so repeated calls return the saved result.
- **Cache**: A store of saved results, kept so they don't have to be fetched or calculated again.
- **Cooldown**: A waiting period after an action during which the action can't happen again.
:::

Next up: [Symbols, Proxy & Reflect](lesson:symbols-proxy-reflect) — unique keys and "magic" objects that can intercept every property you read or write.
