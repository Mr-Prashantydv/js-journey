---
id: challenges-boss
title: Boss Level
subtitle: Build the tools that libraries are made of
minutes: 50
---

You've reached the **final boss**! 🏆 In this lesson you won't solve puzzles — you'll rebuild real tools that professional libraries like Lodash and Node.js give developers every day: your own `map`, `filter` and `reduce`, `curry`, a cancellable `debounce`, a `memoize` that handles any arguments, `deepClone`, an `EventEmitter` class, and a promise-based `retry`. These are favorite questions in senior interviews because each one combines several big ideas at once: closures, rest and spread, recursion, classes and async code. Ready? Let's fight.

:::goals
- Rebuild built-in array methods to understand exactly how they work
- Combine closures, rest parameters and `fn.length` to build `curry`
- Upgrade `debounce` and `memoize` into library-quality tools
- Copy nested data with a recursive `deepClone`
- Build an `EventEmitter` class and an async `retry` helper
:::

## Think like a library author

When you write a tool that other people will use, the **specification** (the exact description of how it must behave) is your contract. Library authors read it slowly and turn every sentence into a behavior to test:

1. **What goes in?** Which arguments, and which ones are optional?
2. **What comes out?** A value, a new function, a promise?
3. **What are the edge cases?** Empty arrays, missing arguments, errors, calls that happen at the same time.
4. **What must never happen?** Changing the caller's data, calling a function too often, losing an error.

:::analogy
Taking apart and rebuilding a bicycle is the best way to understand bicycles. Afterwards, a squeaky chain or a slipping gear never confuses you again — you know what's inside. Rebuilding `map`, `debounce` or `EventEmitter` does the same for JavaScript: after this lesson, these tools are no longer magic boxes.
:::

Before rebuilding a tool, study the original. For example, `map` passes **three** arguments to its callback — the item, its index, and the whole array:

```js run
["a", "b"].map((item, index, array) => {
  console.log(item, index, array);
  return item.toUpperCase();
});
// a 0 ["a", "b"]
// b 1 ["a", "b"]
```

And `reduce` has a special rule: without an initial value, it starts with the **first item** as the accumulator, and begins looping at the second item:

```js run
console.log([1, 2, 3].reduce((total, number) => total + number)); // 6
console.log([5].reduce((total, number) => total + number)); // 5
```

...which means an empty array with no initial value has nothing to start with, so it throws:

```js run error
[].reduce((total, number) => total + number); // ❌ TypeError: Reduce of empty array with no initial value
```

:::quiz
What does this return?

```js
[10, 20, 30].map((item, index) => item + index);
```

- [ ] `[10, 20, 30]`
- [x] `[10, 21, 32]`
- [ ] `[11, 21, 31]`
- [ ] `63`
---
`map` passes each item **and its index** to the callback: `10 + 0`, `20 + 1`, `30 + 2`. So the result is `[10, 21, 32]`. Your own `myMap` will need to pass the index too!
:::

:::realworld
- A **polyfill** is code that adds a missing built-in feature to older browsers — written much like your `myMap` below. Libraries like **core-js** ship polyfills for hundreds of features to millions of websites.
- **Lodash** — with its `debounce`, `throttle`, `memoize`, `curry` and `cloneDeep` — is one of the most downloaded JavaScript packages in the world.
- Node.js's built-in `EventEmitter` powers servers, streams and sockets.
:::

## Round 1: functions that take functions

Two warm-up bosses. First, rebuild the three most important array methods **without using them**. Then build `curry`, which needs one new fact: every function has a `length` property telling you **how many parameters it declares** — its **arity**. (Counting stops at the first parameter with a default value, and a rest parameter doesn't count.)

```js run
const add3 = (a, b, c) => a + b + c;
console.log(add3.length); // 3

const greet = (name, greeting = "Hi") => `${greeting}, ${name}`;
console.log(greet.length); // 1 — parameters with defaults aren't counted
```

`curry` uses `fn.length` to know when it has collected **enough** arguments. Until then, it keeps returning a new function that remembers the arguments so far (closures!) and waits for more.

:::exercise Rebuild map, filter and reduce
Write three functions **without** using the built-in `.map()`, `.filter()` or `.reduce()` (loops are fine):

1. `myMap(array, callback)` — returns a new array with `callback(item, index, array)` for each item.
2. `myFilter(array, callback)` — returns a new array of the items for which `callback(item, index, array)` is truthy.
3. `myReduce(array, callback, initialValue)` — calls `callback(accumulator, item, index, array)` for each item and returns the final accumulator.
   - If `initialValue` is `undefined`, use the **first item** as the starting accumulator and begin at the second item.
   - If the array is empty and there's no `initialValue`, throw a `TypeError`.

None of them may change the original array.

Examples:
- `myMap([1, 2, 3], (n) => n * 2)` → `[2, 4, 6]`
- `myFilter([1, 2, 3, 4], (n) => n % 2 === 0)` → `[2, 4]`
- `myReduce([1, 2, 3], (sum, n) => sum + n, 0)` → `6`

```js starter
function myMap(array, callback) {
  // your code here
}

function myFilter(array, callback) {
  // your code here
}

function myReduce(array, callback, initialValue) {
  // your code here
}
```

```js solution
function myMap(array, callback) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    result.push(callback(array[i], i, array));
  }
  return result;
}

function myFilter(array, callback) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    if (callback(array[i], i, array)) {
      result.push(array[i]);
    }
  }
  return result;
}

function myReduce(array, callback, initialValue) {
  let accumulator = initialValue;
  let startIndex = 0;
  if (accumulator === undefined) {
    if (array.length === 0) {
      throw new TypeError("Reduce of empty array with no initial value");
    }
    accumulator = array[0];
    startIndex = 1;
  }
  for (let i = startIndex; i < array.length; i++) {
    accumulator = callback(accumulator, array[i], i, array);
  }
  return accumulator;
}
```

```js tests
test("myMap([1, 2, 3], double) returns [2, 4, 6] and keeps the original", () => {
  const numbers = [1, 2, 3];
  expect(myMap(numbers, (n) => n * 2)).toEqual([2, 4, 6]);
  expect(numbers).toEqual([1, 2, 3]);
  expect(myMap([], (n) => n * 2)).toEqual([]);
});
test("myMap passes the item, the index and the array", () => {
  const letters = ["a", "b"];
  expect(myMap(letters, (item, index, array) => `${item}${index}${array.length}`)).toEqual(["a02", "b12"]);
});
test("myFilter keeps the items where the callback is truthy", () => {
  expect(myFilter([1, 2, 3, 4], (n) => n % 2 === 0)).toEqual([2, 4]);
  expect(myFilter(["a", "b", "c"], (item, index) => index !== 1)).toEqual(["a", "c"]);
  expect(myFilter([], () => true)).toEqual([]);
});
test("myReduce with an initial value: sums and builds objects", () => {
  expect(myReduce([1, 2, 3], (sum, n) => sum + n, 0)).toBe(6);
  const counts = myReduce(["a", "b", "a"], (acc, letter) => ({ ...acc, [letter]: (acc[letter] ?? 0) + 1 }), {});
  expect(counts).toEqual({ a: 2, b: 1 });
  expect(myReduce([], (sum, n) => sum + n, 10)).toBe(10);
});
test("an initial value of 0 is used, not skipped", () => {
  expect(myReduce(["a", "b"], (count) => count + 1, 0)).toBe(2);
});
test("myReduce without an initial value starts with the first item", () => {
  const seen = [];
  const total = myReduce([1, 2, 3], (sum, n, index) => {
    seen.push(index);
    return sum + n;
  });
  expect(total).toBe(6);
  expect(seen).toEqual([1, 2]);
});
test("myReduce on an empty array without an initial value throws a TypeError", () => {
  expect(() => myReduce([], (sum, n) => sum + n)).toThrow(TypeError);
});
test("doesn't use the built-in map, filter or reduce", () => {
  expect($code).not.toMatch(/\.(map|filter|reduce)\s*\(/);
});
```

hint: All three follow the same shape: an index loop `for (let i = 0; i < array.length; i++)` that calls `callback(array[i], i, array)`.
hint: `myMap` pushes every callback result into a new array; `myFilter` pushes `array[i]` only when the callback result is truthy.
hint: For `myReduce`: `let accumulator = initialValue; let startIndex = 0;` — if `accumulator === undefined`, throw on an empty array, otherwise set `accumulator = array[0]` and `startIndex = 1`. Then loop from `startIndex`.
:::

:::exercise Build curry
Write `curry(fn)`. It returns a curried version of `fn` that collects arguments until it has **at least `fn.length`** of them, then calls `fn` with them and returns the result. Arguments can arrive one at a time, or several at once.

Example:
```js
const add3 = (a, b, c) => a + b + c;
const curriedAdd = curry(add3);
curriedAdd(1)(2)(3); // 6
curriedAdd(1, 2)(3); // 6
curriedAdd(1)(2, 3); // 6
curriedAdd(1, 2, 3); // 6
```

Each partial result must be **reusable**: `const addTen = curriedAdd(10);` can be used many times.

```js starter
function curry(fn) {
  // your code here
}
```

```js solution
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...moreArgs) => curried(...args, ...moreArgs);
  };
}
```

```js tests
test("one argument at a time: curried(1)(2)(3) returns 6", () => {
  const curriedAdd = curry((a, b, c) => a + b + c);
  expect(curriedAdd(1)(2)(3)).toBe(6);
});
test("several arguments at once also work", () => {
  const curriedAdd = curry((a, b, c) => a + b + c);
  expect(curriedAdd(1, 2)(3)).toBe(6);
  expect(curriedAdd(1)(2, 3)).toBe(6);
  expect(curriedAdd(1, 2, 3)).toBe(6);
});
test("partial results are reusable and independent", () => {
  const curriedAdd = curry((a, b, c) => a + b + c);
  const addTen = curriedAdd(10);
  expect(addTen(1)(1)).toBe(12);
  expect(addTen(5, 5)).toBe(20);
  expect(curriedAdd(0)(0)(1)).toBe(1);
});
test("doesn't call fn before it has enough arguments", () => {
  let calls = 0;
  const curriedJoin = curry((a, b) => {
    calls++;
    return `${a}-${b}`;
  });
  const withA = curriedJoin("a");
  expect(calls).toBe(0);
  expect(withA("b")).toBe("a-b");
  expect(calls).toBe(1);
});
test("works with real-world helpers like a discount calculator", () => {
  const discount = curry((percent, price) => price - (price * percent) / 100);
  const tenOff = discount(10);
  expect([100, 50].map((price) => tenOff(price))).toEqual([90, 45]);
});
```

hint: Return a **named** function expression that collects arguments: `return function curried(...args) { ... };` — the name lets it call itself.
hint: If `args.length >= fn.length`, you have enough: `return fn(...args);`
hint: Otherwise return a new function that waits for more and combines old and new arguments: `return (...moreArgs) => curried(...args, ...moreArgs);`
:::

## Round 2: closures with memory

You built a basic `debounce` and `memoize` in [Debounce, Throttle & Memoize](lesson:debounce-throttle). Now let's upgrade them to library quality.

A cancellable debounce needs one more trick: **functions are objects**, so you can attach properties — even methods — to them:

```js run
function sayHello() {
  return "Hello!";
}
sayHello.timesUsed = 0; // a property on a function
sayHello.reset = () => {
  sayHello.timesUsed = 0;
};

sayHello.timesUsed++;
console.log(sayHello.timesUsed); // 1
sayHello.reset();
console.log(sayHello.timesUsed); // 0
```

A `memoize` for **several** arguments needs a cache key that represents all of them. Be careful how you build it:

:::mistake Cache keys that collide
Joining the arguments into one string looks clever, but different arguments can produce the **same** key:

```js run
console.log([1, 23].join("")); // 123
console.log([12, 3].join("")); // 123  ← same key, different arguments!

console.log(JSON.stringify([1, 23])); // [1,23]
console.log(JSON.stringify([12, 3])); // [12,3]  ← different keys ✅
```

`JSON.stringify(args)` keeps the boundaries between arguments, so it's a much safer key for simple values like numbers and strings.
:::

:::exercise Debounce with cancel
Write `debounce(fn, delay)` like before — a burst of calls runs `fn` **once**, `delay` ms after the last call, with the last call's arguments — **plus** a `cancel()` method on the returned function:

- `debounced.cancel()` cancels the pending call, so `fn` does **not** run.
- After cancelling, the debounced function can be used again normally.
- Calling `cancel()` when nothing is pending is safe.

Example:
```js
const save = debounce((text) => console.log(`Saved: ${text}`), 500);
save("draft 1");
save("draft 2");
save.cancel(); // user clicked "Discard" → nothing is saved
```

```js starter
function debounce(fn, delay) {
  // your code here
}
```

```js solution
function debounce(fn, delay) {
  let timerId;
  const debounced = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => {
    clearTimeout(timerId);
  };
  return debounced;
}
```

```js tests
test("a burst of calls runs fn once, with the last arguments", async () => {
  const calls = [];
  const debounced = debounce((a, b) => calls.push(`${a}${b}`), 40);
  debounced("x", 1);
  debounced("y", 2);
  expect(calls).toEqual([]);
  await $wait(150);
  expect(calls).toEqual(["y2"]);
});
test("cancel() stops the pending call", async () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 40);
  debounced("draft");
  debounced.cancel();
  await $wait(150);
  expect(calls).toEqual([]);
});
test("works again after cancel()", async () => {
  const calls = [];
  const debounced = debounce((value) => calls.push(value), 40);
  debounced("first");
  debounced.cancel();
  debounced("second");
  await $wait(150);
  expect(calls).toEqual(["second"]);
});
test("cancel() with nothing pending is safe", () => {
  const debounced = debounce(() => {}, 40);
  expect(() => debounced.cancel()).not.toThrow();
});
```

hint: Start from your earlier debounce: a `timerId` in the closure, and a function that does `clearTimeout(timerId)` then sets a new `setTimeout`.
hint: Store that function in a variable (`const debounced = (...args) => { ... };`) instead of returning it right away.
hint: Attach the method, then return it: `debounced.cancel = () => { clearTimeout(timerId); }; return debounced;`
:::

:::exercise Memoize any number of arguments
Write `memoize(fn)` that works for functions with **any number of arguments** (numbers, strings, booleans). Calls with the same arguments in the same order return the cached result without calling `fn` again. Make sure `(1, 23)` and `(12, 3)` are cached **separately**, and that falsy results are cached too.

Example:
```js
const slowAdd = (a, b) => a + b;
const fastAdd = memoize(slowAdd);
fastAdd(2, 3); // 5 (calculated)
fastAdd(2, 3); // 5 (from the cache)
fastAdd(3, 2); // 5 (calculated: different order = different call)
```

```js starter
function memoize(fn) {
  // your code here
}
```

```js solution
function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args));
    }
    return cache.get(key);
  };
}
```

```js tests
test("returns correct results for several arguments", () => {
  const fastAdd = memoize((a, b) => a + b);
  expect(fastAdd(2, 3)).toBe(5);
  expect(fastAdd(10, -4)).toBe(6);
});
test("calls fn only once for the same arguments", () => {
  let calls = 0;
  const fastAdd = memoize((a, b) => {
    calls++;
    return a + b;
  });
  fastAdd(2, 3);
  fastAdd(2, 3);
  fastAdd(2, 3);
  expect(calls).toBe(1);
  fastAdd(3, 2);
  expect(calls).toBe(2);
});
test("(1, 23) and (12, 3) are cached separately", () => {
  const combine = memoize((a, b) => `${a}-${b}`);
  expect(combine(1, 23)).toBe("1-23");
  expect(combine(12, 3)).toBe("12-3");
});
test("works with zero or three arguments", () => {
  let calls = 0;
  const answer = memoize(() => {
    calls++;
    return 42;
  });
  expect(answer()).toBe(42);
  expect(answer()).toBe(42);
  expect(calls).toBe(1);
  const volume = memoize((width, height, depth) => width * height * depth);
  expect(volume(2, 3, 4)).toBe(24);
});
test("caches falsy results like 0 and false", () => {
  let calls = 0;
  const isEven = memoize((n) => {
    calls++;
    return n % 2 === 0;
  });
  expect(isEven(3)).toBe(false);
  expect(isEven(3)).toBe(false);
  expect(calls).toBe(1);
});
```

hint: Collect all arguments with a rest parameter: `return (...args) => { ... };`
hint: Build a safe key from all of them: `const key = JSON.stringify(args);` and use a `Map` as the cache.
hint: Check with `cache.has(key)` (not the cached value's truthiness). If missing, `cache.set(key, fn(...args));`. Then `return cache.get(key);`
:::

## Round 3: objects and events

The third round has two very different bosses: copying data of any depth, and building a reusable class.

**`deepClone`** is a recursion problem. A shallow copy (`{ ...obj }`) only copies the top level; nested objects are still **shared** (remember [Values vs References](lesson:values-vs-references)?). A deep clone must copy every level — and for each value, the question is the same: *is this a primitive (return it as it is), or something that contains other values (copy each of those, recursively)?*

:::quiz
What does the last line print?

```js
const original = { name: "Maya", address: { city: "Oslo" } };
const copy = { ...original };
copy.name = "Leo";
copy.address.city = "Rome";
console.log(original.name, original.address.city);
```

- [ ] `Leo Rome`
- [ ] `Maya Oslo`
- [x] `Maya Rome`
- [ ] `Leo Oslo`
---
Spread makes a **shallow** copy: `copy` gets its own `name`, so changing it doesn't affect `original`. But `address` is an object, and only its **reference** was copied — both objects share the same address object. Changing `copy.address.city` changes it for `original` too. A deep clone would copy the address object as well.
:::

**`EventEmitter`** is the observer pattern from [Design Patterns](lesson:design-patterns), packaged as a class like Node.js's. The tricky part is `once`: wrap the listener in a small function that first unsubscribes itself, then calls the real listener.

:::exercise Deep clone
Write `deepClone(value)` that returns a completely independent copy of `value`:

- Primitives (numbers, strings, booleans, `null`, `undefined`) are returned as they are.
- Arrays and plain objects are copied **at every level of nesting**, so changing the copy never affects the original.
- `Date` objects are copied as new `Date` objects with the same time.

Don't use `structuredClone` or `JSON` — build it yourself with recursion.

Example:
```js
const user = { name: "Ana", tags: ["admin"], address: { city: "Oslo" } };
const copy = deepClone(user);
copy.address.city = "Rome";
user.address.city; // still "Oslo"
```

```js starter
function deepClone(value) {
  // your code here
}
```

```js solution
function deepClone(value) {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepClone(item));
  }
  const copy = {};
  for (const [key, item] of Object.entries(value)) {
    copy[key] = deepClone(item);
  }
  return copy;
}
```

```js tests
test("the clone has the same content", () => {
  const user = { name: "Ana", tags: ["admin"], address: { city: "Oslo", zip: "0150" } };
  expect(deepClone(user)).toEqual(user);
});
test("nested objects and arrays are new copies, not shared", () => {
  const user = { name: "Ana", tags: ["admin"], address: { city: "Oslo" } };
  const copy = deepClone(user);
  expect(copy).not.toBe(user);
  expect(copy.address).not.toBe(user.address);
  expect(copy.tags).not.toBe(user.tags);
});
test("changing the clone never changes the original", () => {
  const user = { name: "Ana", tags: ["admin"], address: { city: "Oslo" } };
  const copy = deepClone(user);
  copy.address.city = "Rome";
  copy.tags.push("editor");
  expect(user.address.city).toBe("Oslo");
  expect(user.tags).toEqual(["admin"]);
});
test("primitives and null are returned as they are", () => {
  expect(deepClone(42)).toBe(42);
  expect(deepClone("hi")).toBe("hi");
  expect(deepClone(null)).toBeNull();
  expect(deepClone(undefined)).toBeUndefined();
});
test("arrays of objects and deep nesting work", () => {
  const data = [{ id: 1, items: [{ name: "Mug", sizes: [1, 2] }] }];
  const copy = deepClone(data);
  expect(copy).toEqual(data);
  expect(copy[0].items[0]).not.toBe(data[0].items[0]);
  expect(copy[0].items[0].sizes).not.toBe(data[0].items[0].sizes);
});
test("Date objects are copied as new Dates with the same time", () => {
  const event = { title: "Launch", when: new Date(2025, 0, 15) };
  const copy = deepClone(event);
  expect(copy.when).toBeInstanceOf(Date);
  expect(copy.when).not.toBe(event.when);
  expect(copy.when.getTime()).toBe(event.when.getTime());
});
test("doesn't use structuredClone or JSON", () => {
  expect($code).not.toMatch(/structuredClone|JSON\./);
});
```

hint: Base case: `if (value === null || typeof value !== "object") return value;` — primitives need no copying.
hint: Handle the special cases next: `value instanceof Date` → `new Date(value.getTime())`; `Array.isArray(value)` → `value.map((item) => deepClone(item))`.
hint: For a plain object, create `const copy = {};` and for each `[key, item]` of `Object.entries(value)`, set `copy[key] = deepClone(item);`
:::

:::exercise An EventEmitter class
Write a class `EventEmitter` with four methods:

- `on(eventName, listener)` — subscribes `listener` to the event.
- `off(eventName, listener)` — unsubscribes that exact listener.
- `once(eventName, listener)` — subscribes `listener` for **one** emit only; after it runs once, it's removed automatically.
- `emit(eventName, ...args)` — calls the event's listeners in the order they subscribed, passing **all** the arguments. Returns `true` if the event had at least one listener, otherwise `false`.

Each emitter instance has its own listeners.

Example:
```js
const shop = new EventEmitter();
shop.on("order", (item, price) => console.log(`${item}: $${price}`));
shop.once("order", () => console.log("🎉 First order!"));
shop.emit("order", "Mug", 12); // Mug: $12, then 🎉 First order!
shop.emit("order", "Lamp", 40); // Lamp: $40 (once-listener is gone)
```

```js starter
class EventEmitter {
  // your code here
}
```

```js solution
class EventEmitter {
  #listeners = new Map();

  on(eventName, listener) {
    if (!this.#listeners.has(eventName)) {
      this.#listeners.set(eventName, []);
    }
    this.#listeners.get(eventName).push(listener);
  }

  off(eventName, listener) {
    const list = this.#listeners.get(eventName) ?? [];
    this.#listeners.set(eventName, list.filter((fn) => fn !== listener));
  }

  once(eventName, listener) {
    const wrapper = (...args) => {
      this.off(eventName, wrapper);
      listener(...args);
    };
    this.on(eventName, wrapper);
  }

  emit(eventName, ...args) {
    const list = this.#listeners.get(eventName) ?? [];
    [...list].forEach((listener) => listener(...args));
    return list.length > 0;
  }
}
```

```js tests
test("on + emit passes all the arguments to the listener", () => {
  const shop = new EventEmitter();
  const received = [];
  shop.on("order", (item, price) => received.push(`${item}:${price}`));
  shop.emit("order", "Mug", 12);
  expect(received).toEqual(["Mug:12"]);
});
test("calls listeners in the order they subscribed", () => {
  const shop = new EventEmitter();
  const order = [];
  shop.on("sale", () => order.push(1));
  shop.on("sale", () => order.push(2));
  shop.emit("sale");
  expect(order).toEqual([1, 2]);
});
test("emit returns true if there were listeners, otherwise false", () => {
  const shop = new EventEmitter();
  shop.on("sale", () => {});
  expect(shop.emit("sale")).toBe(true);
  expect(shop.emit("refund")).toBe(false);
});
test("off removes only that listener", () => {
  const shop = new EventEmitter();
  const order = [];
  const logA = () => order.push("A");
  const logB = () => order.push("B");
  shop.on("sale", logA);
  shop.on("sale", logB);
  shop.off("sale", logA);
  shop.emit("sale");
  expect(order).toEqual(["B"]);
});
test("once listeners run only on the first emit", () => {
  const shop = new EventEmitter();
  const order = [];
  shop.once("open", (day) => order.push(day));
  shop.emit("open", "Mon");
  shop.emit("open", "Tue");
  expect(order).toEqual(["Mon"]);
});
test("two once listeners on the same event both run on the first emit", () => {
  const shop = new EventEmitter();
  const order = [];
  shop.once("open", () => order.push("first"));
  shop.once("open", () => order.push("second"));
  shop.emit("open");
  expect(order).toEqual(["first", "second"]);
  shop.emit("open");
  expect(order).toEqual(["first", "second"]);
});
test("each emitter has its own listeners", () => {
  const shopA = new EventEmitter();
  const shopB = new EventEmitter();
  const order = [];
  shopA.on("sale", () => order.push("A"));
  expect(shopB.emit("sale")).toBe(false);
  expect(order).toEqual([]);
});
```

hint: Store listeners per instance: a private field `#listeners = new Map();` where each key is an event name and each value is an array of listeners.
hint: For `once`, subscribe a **wrapper** function: `const wrapper = (...args) => { this.off(eventName, wrapper); listener(...args); };` (an arrow function keeps `this` pointing at the emitter).
hint: In `emit`, loop over a **copy** of the list (`[...list]`), because a once-wrapper removes itself while you're looping. Return `list.length > 0`.
:::

## Round 4: the final boss

Networks are unreliable: Wi-Fi drops, servers hiccup, phones switch towers. Real apps don't give up after one failed request — they **retry**. Your final boss is a `retry(task, attempts)` helper that keeps calling an async task until it succeeds or has made `attempts` tries **in total**.

There's one sneaky trap. Inside `try`, you must **`await`** the promise. If you just `return` it, the function hands the promise back without waiting for it, so its rejection is never thrown inside the `try` — the `catch` never sees the error, and the caller gets the rejection instead:

```js run
async function withoutAwait() {
  try {
    return Promise.reject(new Error("server down"));
  } catch (error) {
    return "caught it!";
  }
}

async function withAwait() {
  try {
    return await Promise.reject(new Error("server down"));
  } catch (error) {
    return "caught it!";
  }
}

withoutAwait()
  .then((result) => console.log("withoutAwait resolved:", result))
  .catch((error) => console.log("withoutAwait rejected:", error.message));
withAwait()
  .then((result) => console.log("withAwait resolved:", result))
  .catch((error) => console.log("withAwait rejected:", error.message));
// withAwait resolved: caught it!
// withoutAwait rejected: server down
```

:::tip Real retries wait between attempts
Production code usually **waits** before each new attempt, and waits longer each time (1 s, 2 s, 4 s...) — this is called **exponential backoff**. It gives a struggling server time to recover instead of hammering it. Cloud SDKs (like AWS's) and HTTP libraries retry this way automatically. Our version retries immediately to keep the boss fight focused.
:::

:::quiz
`fetchPrices` always fails. How many times does `retry(fetchPrices, 3)` call it before giving up?

- [ ] 1
- [ ] 2
- [x] 3
- [ ] 4
---
`attempts` is the **total** number of tries, so `fetchPrices` is called 3 times. After the third failure there are no attempts left, and `retry` rejects with the error from that last attempt.
:::

:::exercise The final boss: retry
Write `retry(task, attempts)`:

- `task` is a function that returns a promise (for example, a `fetch` call).
- Call `task()`. If its promise **fulfills**, resolve with its value — and don't call `task` again.
- If it **rejects**, try again — calling `task` at most `attempts` times **in total**.
- If every attempt fails, reject with the error from the **last** attempt.

Example:
```js
const data = await retry(() => fetch("/api/prices").then((r) => r.json()), 3);
```

```js starter
async function retry(task, attempts) {
  // your code here
}
```

```js solution
async function retry(task, attempts) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}
```

```js tests
test("resolves with the value when the first try succeeds", async () => {
  let calls = 0;
  const task = () => {
    calls++;
    return Promise.resolve("prices");
  };
  await expect(retry(task, 3)).resolves.toBe("prices");
  expect(calls).toBe(1);
});
test("retries until the task succeeds", async () => {
  let calls = 0;
  const flaky = () => {
    calls++;
    return calls < 3 ? Promise.reject(new Error(`fail ${calls}`)) : Promise.resolve("data");
  };
  await expect(retry(flaky, 5)).resolves.toBe("data");
  expect(calls).toBe(3);
});
test("rejects with the LAST error after all attempts fail", async () => {
  let calls = 0;
  const broken = () => {
    calls++;
    return Promise.reject(new Error(`fail ${calls}`));
  };
  await expect(retry(broken, 3)).rejects.toThrow("fail 3");
  expect(calls).toBe(3);
});
test("with attempts = 1 it only tries once", async () => {
  let calls = 0;
  const broken = () => {
    calls++;
    return Promise.reject(new Error("nope"));
  };
  await expect(retry(broken, 1)).rejects.toThrow("nope");
  expect(calls).toBe(1);
});
test("works with tasks that take time", async () => {
  let calls = 0;
  const slowFlaky = () =>
    new Promise((resolve, reject) => {
      calls++;
      const current = calls;
      setTimeout(() => (current === 1 ? reject(new Error("timeout")) : resolve("ok")), 20);
    });
  await expect(retry(slowFlaky, 3)).resolves.toBe("ok");
  expect(calls).toBe(2);
});
```

hint: Use a `for` loop that runs at most `attempts` times, and a variable `lastError` declared before it.
hint: Inside the loop: `try { return await task(); } catch (error) { lastError = error; }` — the `await` is essential, or the `catch` never sees the rejection.
hint: After the loop (every attempt failed), `throw lastError;` — inside an `async` function, throwing makes the returned promise reject.
:::

## Recap

You beat the final boss. 🏆 Every tool you just built is used in real production code — and now you know exactly how each one works inside.

:::summary
- Rebuilding a tool starts with its **specification**: inputs, outputs, edge cases, and what must never happen.
- `map`, `filter` and `reduce` pass `(item, index, array)` to the callback; `reduce` without an initial value starts with the first item and throws on an empty array.
- `fn.length` is the number of declared parameters before the first default or rest parameter — `curry` uses it to know when enough arguments have arrived.
- Functions are objects, so you can attach methods to them: `debounced.cancel = () => clearTimeout(timerId);`
- A memoize key for several arguments: `JSON.stringify(args)` — `args.join("")` can make different calls collide.
- A deep clone recurses: return primitives as they are, copy Dates with `new Date(date.getTime())`, and clone every array item and object value.
- In an `EventEmitter`, `once` subscribes a wrapper that removes itself; `emit` loops over a copy of the listener list.
- Inside `try`, write `return await promise` — without `await`, a rejection skips your `catch`.
:::

:::glossary
- **Specification**: The exact description of how a piece of code must behave — its inputs, outputs and special cases.
- **Polyfill**: Code that adds a missing built-in feature, so newer code can run in older browsers.
- **Arity**: The number of parameters a function expects; in JavaScript, `fn.length`.
- **Retry**: Automatically trying a failed operation again, usually a limited number of times.
- **Exponential backoff**: Waiting longer and longer between retries (for example 1 s, 2 s, 4 s) to give a struggling system time to recover.
:::

Next up: 🎉 **You've completed JS Journey!** Revisit [Where to Go From Here](lesson:whats-next) to choose your next adventure — frameworks, TypeScript, back-end development and more.
