---
id: under-the-hood
title: How JavaScript Works Under the Hood
subtitle: Engines, memory, garbage collection and leaks
minutes: 25
---

You've written a lot of JavaScript by now. But what actually happens when you press **Run**? How does text like `const total = price * 2` become something a computer chip can execute — and where in the computer does `total` live? And why do some web apps get slower and slower the longer you keep them open? In this lesson you'll peek inside the JavaScript engine. Knowing what happens under the hood helps you write faster code, avoid memory leaks, and understand errors like *"Maximum call stack size exceeded"*.

:::goals
- Describe how an engine like V8 turns your code into machine instructions
- Explain the call stack and the memory heap
- Understand garbage collection: reachability and mark-and-sweep
- Spot and fix common memory leaks (timers, listeners, growing arrays)
- Use `WeakMap`, `WeakSet` and `WeakRef`, and apply practical performance tips
:::

## The JavaScript engine

A computer's processor doesn't understand JavaScript. It only understands **machine code**: very simple instructions in binary, like "add these two numbers" or "copy this value there". The program that translates your JavaScript and runs it is called a **JavaScript engine**.

| Engine | Used in |
| --- | --- |
| **V8** | Chrome, Edge, Node.js, Deno |
| **SpiderMonkey** | Firefox |
| **JavaScriptCore** | Safari, Bun |

All engines follow the same official rules (the ECMAScript standard), so your code behaves the same everywhere. Inside, they work in similar stages. Here's the journey of your code through V8:

```text
  your code (text)
        │  1. parse
        ▼
  AST (a tree that describes your code)
        │  2. compile to bytecode
        ▼
  bytecode ──► the interpreter runs it right away
        │  3. this function runs a LOT ("hot")?
        ▼
  optimized machine code (made by the JIT compiler)
```

1. **Parsing.** The engine reads your text, checks the grammar, and builds an **AST** (*abstract syntax tree*) — a tree-shaped description of your program. Grammar mistakes (`SyntaxError`s) are found here, **before any code runs**.
2. **Bytecode.** The AST is turned into **bytecode**: compact, simple instructions. V8's interpreter (called *Ignition*) starts running the bytecode immediately, so your page starts fast.
3. **JIT compilation.** While the code runs, the engine watches which functions are used a lot. Those **hot** functions are compiled *just in time* (**JIT**) into highly optimized machine code (by V8's *TurboFan* compiler and other tiers). The optimizer makes guesses — "this function always receives numbers" — and if a guess turns out wrong, the engine throws the optimized version away and falls back to bytecode (**deoptimization**).

:::analogy
Think of an interpreter at an international meeting. At first, they translate sentence by sentence as people speak — slow-ish, but they can start immediately. If the same speech is given every single day, they eventually write out a polished translation once and read it out — much faster. That's the difference between the interpreter (bytecode) and the JIT compiler (optimized machine code).
:::

You can prove that parsing happens first. This code has a grammar mistake on line 2 — and even line 1 never runs:

```js run error
console.log("Does line 1 run?"); // never printed!
const total = 5 +;
```

:::quiz
Why doesn't the `console.log` on line 1 print anything in the example above?

- [ ] Because `console.log` is broken by the error on line 2
- [x] Because the engine parses the whole script first and finds the `SyntaxError` before running anything
- [ ] Because errors always undo everything that already printed
---
Parsing happens **before** execution. The engine can't build a valid AST for a script with a grammar mistake, so it refuses to run any of it. A *runtime* error (like a `TypeError` on line 2) is different: line 1 would already have run and printed.
:::

## The call stack and the memory heap

While your program runs, the engine uses two main areas of memory.

**The call stack** keeps track of **which function is running** right now, and where to go back to when it finishes. Each function call adds a *frame* (holding that call's local variables) on top of the stack; when the function returns, its frame is removed. Last in, first out — like a stack of plates.

**The heap** is a big, loosely organized storage area for **objects**: objects, arrays, functions, Maps, and so on. They can be any size and can live for a long time.

Here's a simplified but useful picture: small primitive values in local variables live in the stack frame, while objects live in the heap, and variables only hold a **reference** (an address) pointing to them. That's exactly why copying an object variable copies the *reference*, not the object (remember [Values vs References](lesson:values-vs-references)?). (Real engines store things in cleverer ways, but this model explains how JavaScript behaves.)

Let's watch the stack grow and shrink:

```js run
function formatPrice(amount) {
  console.log("  formatPrice is on top of the stack");
  return `$${amount.toFixed(2)}`;
}

function showTotal(prices) {
  console.log(" showTotal starts");
  const total = prices.reduce((sum, price) => sum + price, 0);
  const label = formatPrice(total);
  console.log(" showTotal is back on top");
  return label;
}

console.log("main code starts");
console.log(showTotal([4.5, 10]));
// main code starts
//  showTotal starts
//   formatPrice is on top of the stack
//  showTotal is back on top
// $14.50
```

| Moment | Call stack (top is listed first) |
| --- | --- |
| main code running | main |
| `showTotal` called | showTotal → main |
| `formatPrice` called | formatPrice → showTotal → main |
| `formatPrice` returns | showTotal → main |
| `showTotal` returns | main |

The stack has a size limit. A function that calls itself forever keeps adding frames until the stack is full, and the engine stops it with a `RangeError` — the famous **stack overflow** (yes, that's where the website's name comes from):

```js run error
function countDown(n) {
  return countDown(n - 1); // ❌ no base case — never stops
}
countDown(10); // RangeError: Maximum call stack size exceeded
```

## Garbage collection: automatic cleanup

Your program creates objects all the time — every `{}`, `[]`, string and function takes memory. Who cleans them up when they're no longer needed? In some languages (like C), the programmer must free memory by hand. In JavaScript, the engine does it for you with a **garbage collector** (**GC**).

But how does the engine know an object is no longer needed? The key idea is **reachability**:

- Some values are always reachable — the **roots**: global variables, and the local variables of functions currently on the call stack.
- Any object you can reach by following references from a root is **alive**.
- Anything that can't be reached anymore is **garbage**, and its memory can be reused.

```js run
let user = { name: "Maya" }; // reachable through the variable user
let admin = user; // a second reference to the same object

user = null; // still reachable through admin → stays alive
console.log(admin.name); // Maya

admin = null; // no references left → the object is now garbage
console.log(admin); // null
```

:::analogy
Think of **helium balloons**. A balloon stays as long as somebody holds its string — directly, or because it's tied to another balloon that someone holds. When nobody holds the string anymore, the balloon floats away. The garbage collector lets go of every balloon nobody is holding.
:::

The classic algorithm is called **mark-and-sweep**:

1. **Mark**: start at the roots and follow every reference, marking each object you reach as "alive".
2. **Sweep**: go through memory and free every object that wasn't marked.

A nice result: two objects that refer to **each other** but can't be reached from any root are still collected. Being connected to each other isn't enough — they must be connected to a root.

:::deep How modern garbage collectors stay fast
Engines observed that **most objects die young** (temporary arrays, strings, callbacks). So V8 splits the heap into a *young generation*, cleaned very often and very quickly, and an *old generation* for objects that survived a few cleanups, cleaned less often. Much of the work also happens in small slices or on background threads, so your page doesn't freeze. The exact moment an object gets collected is up to the engine — your code can't control or predict it.
:::

:::quiz
After this code runs, which object can the garbage collector free?

```js
let cart = { items: ["mug"] };
let backup = cart;
cart = { items: [] };
```

- [ ] The new object `{ items: [] }`
- [ ] The original object `{ items: ["mug"] }`
- [x] Neither — both are still reachable
---
`cart` now points to the new empty-cart object, but the original `{ items: ["mug"] }` is still reachable through `backup`. Both objects have a variable "holding their string", so neither can be collected. Only if you also set `backup = null` would the original become garbage.
:::

## Memory leaks: when garbage isn't garbage

A **memory leak** happens when your app keeps memory it doesn't need anymore — because something still references it, so the garbage collector isn't allowed to free it. Leaks are mostly a problem in **long-running apps** like Gmail, Slack or Figma, which people keep open for hours: memory use climbs and climbs, the app slows down, and eventually the tab crashes.

The most common causes:

| Cause | Why it leaks | Fix |
| --- | --- | --- |
| Forgotten `setInterval` | The timer keeps its callback — and everything the callback uses — alive forever | `clearInterval` when you're done |
| Event listeners never removed | A listener on `window` or `document` keeps its data (and old elements) alive | `removeEventListener`, or `{ once: true }` |
| Ever-growing arrays, Maps, caches | A global array that you only ever `push` into | Remove old items, or set a size limit |
| Removed elements still stored in variables | `el.remove()` takes it off the page, but your array still holds it | Remove the reference too |

Here's a leak you can **see**. Each click on "Start" creates another interval, but "Stop" only knows about the latest one. Click Start three times, then Stop (as often as you like) — the counter keeps going, and 2 intervals stay running:

```html run
<p>Count: <strong id="count">0</strong> · Intervals running: <strong id="running">0</strong></p>
<button id="start">Start</button>
<button id="stop">Stop</button>

<script>
  let count = 0;
  let running = 0;
  let timerId = null;

  document.querySelector("#start").addEventListener("click", () => {
    // ❌ Leak: a new interval every click, and the old timerId is overwritten
    timerId = setInterval(() => {
      count++;
      document.querySelector("#count").textContent = count;
    }, 500);
    running++;
    document.querySelector("#running").textContent = running;
  });

  document.querySelector("#stop").addEventListener("click", () => {
    if (timerId === null) return; // the older intervals can't be reached anymore
    clearInterval(timerId); // only stops the LAST interval
    timerId = null;
    running--;
    document.querySelector("#running").textContent = running;
  });
</script>
```

:::mistake Losing track of your timers
The bug above: every click overwrites `timerId`, so earlier intervals can never be cleared. Each one keeps running (and keeps its callback in memory) until the page closes.

```js
// ✅ Fix: don't start a second timer while one is running
startButton.addEventListener("click", () => {
  if (timerId !== null) return; // already running
  timerId = setInterval(tick, 500);
});

stopButton.addEventListener("click", () => {
  clearInterval(timerId);
  timerId = null; // allow starting again later
});
```
:::

Growing collections are the other classic. If you keep a history, keep only what you need:

```js run
const recentSearches = [];

function rememberSearch(text) {
  recentSearches.push(text);
  if (recentSearches.length > 3) {
    recentSearches.shift(); // drop the oldest — the array never grows past 3
  }
}

["shoes", "socks", "hats", "scarves", "gloves"].forEach(rememberSearch);
console.log(recentSearches); // ["hats", "scarves", "gloves"]
```

:::realworld
- Chrome DevTools has a **Memory** panel: take a *heap snapshot*, use the app for a while, take another, and compare what grew. That's how teams hunt leaks in big apps.
- **React** lets a component return a "cleanup" function from `useEffect`, which runs when the component disappears — it exists precisely so you can `clearInterval` and `removeEventListener` and avoid leaks.
:::

## WeakMap, WeakSet and WeakRef

Sometimes you want to attach extra information to objects you don't own — DOM elements, or user objects from another part of the app. A normal `Map` would work, but it has a hidden cost: a `Map` holds its keys **strongly**. As long as the Map exists, every key object stays reachable, even if the rest of the app has forgotten it. That's a leak.

A **WeakMap** holds its keys **weakly**: it does *not* keep them alive. When nothing else references a key object, the garbage collector can free it, and its entry quietly disappears from the WeakMap.

```js run
const visitCounts = new WeakMap(); // keys must be objects

function recordVisit(user) {
  visitCounts.set(user, (visitCounts.get(user) ?? 0) + 1);
}

let maya = { name: "Maya" };
recordVisit(maya);
recordVisit(maya);

console.log(visitCounts.get(maya)); // 2
console.log(visitCounts.has(maya)); // true
console.log(visitCounts); // WeakMap { <items unknown> }

maya = null; // the user object can now be collected — and its entry disappears with it
```

Because entries can vanish at any moment, a WeakMap has **no** `size`, can't be looped over, and has no `clear()`. You can only `set`, `get`, `has` and `delete` with a key you already have.

| | `Map` | `WeakMap` |
| --- | --- | --- |
| Key types | anything | objects only |
| Keeps keys alive? | yes (strong) | no (weak) |
| `size`, looping, `clear()` | ✅ | ❌ |
| Good for | general key → value data | extra data attached to objects, without leaks |

A **WeakSet** is the same idea for sets: it holds objects weakly and only has `add`, `has` and `delete`. It's great for "have I already seen this object?":

```js run
const alreadySent = new WeakSet();

function sendReceipt(order) {
  if (alreadySent.has(order)) {
    console.log(`Order ${order.id}: receipt already sent`);
    return;
  }
  alreadySent.add(order);
  console.log(`Order ${order.id}: receipt sent ✉️`);
}

const order = { id: 512 };
sendReceipt(order); // Order 512: receipt sent ✉️
sendReceipt(order); // Order 512: receipt already sent
```

Finally, a **WeakRef** holds a weak reference to a single object. `ref.deref()` gives you the object — or `undefined` if it has already been collected:

```js run
const bigReport = { rows: new Array(1000).fill("data") };
const reportRef = new WeakRef(bigReport);

const report = reportRef.deref(); // the object, or undefined if it was collected
if (report) {
  console.log(`Report still in memory: ${report.rows.length} rows`); // Report still in memory: 1000 rows
} else {
  console.log("Report was garbage collected — load it again");
}
```

:::warning Don't build logic on garbage collection timing
When (or whether) an object is collected is entirely up to the engine. `WeakRef` is for advanced things like caches of large objects that are nice to keep but cheap to re-create. Most apps never need it. `WeakMap` and `WeakSet`, on the other hand, are genuinely handy.
:::

:::quiz
You want to remember how many times each DOM element on a page was clicked. Elements can be removed from the page at any time. What's the best place to store the counts?

- [ ] A normal `Map` with the elements as keys
- [x] A `WeakMap` with the elements as keys
- [ ] An array of `{ element, count }` objects
---
A `WeakMap` lets you attach data to each element without keeping removed elements alive: once an element is gone from the page and nothing else references it, its entry can be garbage collected too. A `Map` or an array would hold on to every removed element forever — a memory leak.
:::

## Practical performance tips

Engines are incredibly fast, so most code doesn't need any special tuning. When something *is* slow, these habits help the most:

1. **Measure first, then optimize.** Guessing is usually wrong. Use `console.time()` / `console.timeEnd()`, `performance.now()`, or the DevTools **Performance** panel to find the real bottleneck.
2. **Choose the right data structure.** `set.has(x)` and `map.get(key)` stay fast no matter how big they get, while `array.includes(x)` and `array.find(...)` check items one by one:

```js run
const ids = Array.from({ length: 10000 }, (_, index) => index); // [0, 1, 2, ..., 9999]
const idSet = new Set(ids);

console.time("array.includes");
let foundA = 0;
for (let i = 0; i < 10000; i++) {
  if (ids.includes(i)) foundA++;
}
console.timeEnd("array.includes"); // array.includes: a few ms (times vary)

console.time("set.has");
let foundB = 0;
for (let i = 0; i < 10000; i++) {
  if (idSet.has(i)) foundB++;
}
console.timeEnd("set.has"); // set.has: well under 1 ms — many times faster
```

3. **Don't repeat work inside loops.** Look up DOM elements, compile regular expressions and calculate fixed values *once*, before the loop.
4. **Batch DOM updates.** Changing the page is far more expensive than changing variables. Build all the new content first, then insert it in one go, instead of touching the page on every loop step.
5. **Don't block the main thread.** A long-running loop freezes the whole page (see [The Event Loop](lesson:event-loop)). Split big jobs into chunks, or move them to a *Web Worker* — a separate background thread. (Fun fact: this course runs your console examples in a Web Worker!)
6. **Do less work.** Debounce and throttle busy events, memoize expensive pure functions, and load data only when it's needed.

:::deep Hidden classes: keep your objects' shape consistent
Engines like V8 speed up property access by giving objects with the same properties (added in the same order) a shared internal "shape" (also called a *hidden class*). Code that always sees objects of the same shape can be optimized heavily. So: create all properties up front (for example in the constructor), add them in the same order, and avoid `delete` on objects used in hot code — set the property to `null` instead. This only matters in very hot code, but it's a neat glimpse of how the JIT thinks.
:::

## Practice time

Let's put this knowledge to work and write code that never leaks.

:::exercise A ticker that can be stopped
Write `createTicker(onTick, interval)`:

1. It starts a timer that, every `interval` milliseconds, adds 1 to a private counter and calls `onTick(counter)` — so `onTick` receives `1`, then `2`, then `3`, and so on.
2. It returns an object with a `stop()` method that **clears the timer**, so `onTick` is never called again. Calling `stop()` more than once must be safe.

Example:
```js
const ticker = createTicker((n) => console.log(`Tick ${n}`), 1000);
// Tick 1, Tick 2, Tick 3...
ticker.stop(); // no more ticks
```

```js starter
function createTicker(onTick, interval) {
  let count = 0;
  // 1. start an interval that adds 1 to count and calls onTick(count)
  // 2. return an object with a stop() method that clears the interval
}
```

```js solution
function createTicker(onTick, interval) {
  let count = 0;
  const timerId = setInterval(() => {
    count++;
    onTick(count);
  }, interval);

  return {
    stop() {
      clearInterval(timerId);
    }
  };
}
```

```js tests
test("calls onTick with 1, 2, 3, ... on each interval", async () => {
  const ticks = [];
  const ticker = createTicker((n) => ticks.push(n), 20);
  await $wait(200);
  ticker.stop();
  expect(ticks.length).toBeGreaterThanOrEqual(3);
  expect(ticks.slice(0, 3)).toEqual([1, 2, 3]);
});
test("doesn't tick before the first interval has passed", () => {
  const ticks = [];
  const ticker = createTicker((n) => ticks.push(n), 50);
  expect(ticks).toEqual([]);
  ticker.stop();
});
test("stop() stops the ticks for good", async () => {
  const ticks = [];
  const ticker = createTicker((n) => ticks.push(n), 20);
  await $wait(120);
  ticker.stop();
  const ticksAtStop = ticks.length;
  await $wait(120);
  expect(ticksAtStop).toBeGreaterThan(0);
  expect(ticks.length).toBe(ticksAtStop);
});
test("calling stop() twice is safe", () => {
  const ticker = createTicker(() => {}, 20);
  ticker.stop();
  expect(() => ticker.stop()).not.toThrow();
});
test("two tickers are independent", async () => {
  const ticksA = [];
  const ticksB = [];
  const tickerA = createTicker((n) => ticksA.push(n), 20);
  const tickerB = createTicker((n) => ticksB.push(n), 20);
  tickerA.stop();
  await $wait(120);
  tickerB.stop();
  expect(ticksA).toEqual([]);
  expect(ticksB.length).toBeGreaterThan(0);
});
```

hint: Save the id returned by `setInterval(...)` in a variable: `const timerId = setInterval(() => { ... }, interval);`
hint: Inside the interval callback: `count++;` then `onTick(count);`
hint: Return `{ stop() { clearInterval(timerId); } }` — calling `clearInterval` twice with the same id is harmless.
:::

:::exercise Visit counts without leaks
Track how many times each user object visited a page — without keeping user objects alive forever and without adding properties to the users.

1. Create a `WeakMap` called `visits`.
2. Write `recordVisit(user)`: add 1 to this user's count (starting from 0) and **return** the new count.
3. Write `getVisits(user)`: return this user's count, or `0` if they never visited.

Example:
```js
const ana = { name: "Ana" };
recordVisit(ana); // 1
recordVisit(ana); // 2
getVisits(ana); // 2
getVisits({ name: "Ben" }); // 0
```

```js starter
// 1. Create a WeakMap called visits


function recordVisit(user) {
  // your code here
}

function getVisits(user) {
  // your code here
}
```

```js solution
const visits = new WeakMap();

function recordVisit(user) {
  const newCount = (visits.get(user) ?? 0) + 1;
  visits.set(user, newCount);
  return newCount;
}

function getVisits(user) {
  return visits.get(user) ?? 0;
}
```

```js tests
test("visits is a WeakMap", () => {
  expect(visits).toBeInstanceOf(WeakMap);
});
test("recordVisit returns the new count each time", () => {
  const ana = { name: "Ana" };
  expect(recordVisit(ana)).toBe(1);
  expect(recordVisit(ana)).toBe(2);
  expect(recordVisit(ana)).toBe(3);
});
test("getVisits returns the count for a user", () => {
  const ben = { name: "Ben" };
  recordVisit(ben);
  recordVisit(ben);
  expect(getVisits(ben)).toBe(2);
});
test("getVisits returns 0 for a user who never visited", () => {
  expect(getVisits({ name: "Chloe" })).toBe(0);
});
test("each user has a separate count, and the user objects aren't changed", () => {
  const dev = { name: "Dev" };
  const eva = { name: "Eva" };
  recordVisit(dev);
  expect(getVisits(eva)).toBe(0);
  expect(Object.keys(dev)).toEqual(["name"]);
});
```

hint: `const visits = new WeakMap();` — the user objects themselves are the keys.
hint: The current count is `visits.get(user) ?? 0` (a missing key gives `undefined`, and `?? 0` turns that into 0).
hint: In `recordVisit`, calculate the new count, `visits.set(user, newCount)`, then `return newCount;`
:::

:::exercise A cache with a size limit
An unlimited cache is a memory leak waiting to happen. Write `createLimitedCache(limit)`, which returns an object with three methods:

- `set(key, value)` — stores the value. If that makes the cache hold **more than `limit`** entries, remove the **oldest** entry (the one added first).
- `get(key)` — returns the stored value, or `undefined`.
- `size()` — returns how many entries are stored.

Updating a key that's already stored just changes its value (it doesn't remove anything).

Example:
```js
const cache = createLimitedCache(2);
cache.set("a", 1);
cache.set("b", 2);
cache.set("c", 3); // too many → the oldest ("a") is removed
cache.get("a"); // undefined
cache.size(); // 2
```

```js starter
function createLimitedCache(limit) {
  const store = new Map();
  // return an object with set, get and size methods
}
```

```js solution
function createLimitedCache(limit) {
  const store = new Map();

  return {
    set(key, value) {
      store.set(key, value);
      if (store.size > limit) {
        const oldestKey = store.keys().next().value;
        store.delete(oldestKey);
      }
    },
    get(key) {
      return store.get(key);
    },
    size() {
      return store.size;
    }
  };
}
```

```js tests
test("stores and returns values", () => {
  const cache = createLimitedCache(3);
  cache.set("theme", "dark");
  expect(cache.get("theme")).toBe("dark");
  expect(cache.get("missing")).toBeUndefined();
});
test("never holds more than limit entries", () => {
  const cache = createLimitedCache(2);
  cache.set("a", 1);
  cache.set("b", 2);
  cache.set("c", 3);
  cache.set("d", 4);
  expect(cache.size()).toBe(2);
});
test("removes the oldest entry first", () => {
  const cache = createLimitedCache(2);
  cache.set("a", 1);
  cache.set("b", 2);
  cache.set("c", 3);
  expect(cache.get("a")).toBeUndefined();
  expect(cache.get("b")).toBe(2);
  expect(cache.get("c")).toBe(3);
});
test("updating an existing key doesn't remove anything", () => {
  const cache = createLimitedCache(2);
  cache.set("a", 1);
  cache.set("b", 2);
  cache.set("a", 10);
  expect(cache.size()).toBe(2);
  expect(cache.get("a")).toBe(10);
  expect(cache.get("b")).toBe(2);
});
```

hint: A `Map` remembers the order in which keys were first added, so the oldest key is always the first one.
hint: `store.keys()` returns an iterator (remember [Iterators & Generators](lesson:iterators-generators)?) — `store.keys().next().value` is the first, oldest key.
hint: In `set`: first `store.set(key, value)`, then `if (store.size > limit)` delete the oldest key.
:::

## Recap

:::summary
- A **JavaScript engine** (V8 in Chrome/Node, SpiderMonkey in Firefox, JavaScriptCore in Safari) parses your code into an **AST**, runs it as **bytecode**, and **JIT-compiles** hot functions into optimized machine code.
- `SyntaxError`s are found while parsing, so a script with a grammar mistake doesn't run at all.
- The **call stack** tracks running functions (too deep → `RangeError: Maximum call stack size exceeded`); the **heap** stores objects, which variables reference.
- The **garbage collector** frees objects that are no longer **reachable** from the roots (globals and the current call stack), using **mark-and-sweep**.
- **Memory leaks** come from things that stay reachable by accident: uncleared `setInterval`s, listeners never removed, ever-growing arrays/caches, and stored references to removed elements.
- `WeakMap` / `WeakSet` hold object keys **weakly** (they don't keep them alive) — perfect for attaching data to objects; they have no `size` and can't be looped over.
- `new WeakRef(obj)` holds an object weakly; `ref.deref()` returns it or `undefined`.
- Performance: measure first, use `Set`/`Map` for lookups, batch DOM updates, and don't block the main thread.
:::

:::glossary
- **JavaScript engine**: The program inside a browser or Node.js that reads, translates and runs JavaScript code, such as V8.
- **JIT compilation**: "Just-in-time" compiling — turning frequently used code into fast machine code while the program is already running.
- **Call stack**: The engine's list of functions that are currently running; each call is added on top and removed when it returns.
- **Heap**: The large area of memory where objects, arrays and functions are stored.
- **Garbage collection**: Automatic cleanup that frees memory used by objects the program can no longer reach.
- **Memory leak**: Memory an app no longer needs but can't free, because something still references it.
:::

Next up: [Modules: import & export](lesson:modules) — split your code into neat, reusable files, just like real-world projects do.
