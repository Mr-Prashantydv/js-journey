---
id: iterators-generators
title: Iterators & Generators
subtitle: Handing out values one at a time, on demand
minutes: 25
---

You have used `for...of` on arrays, strings, Maps and Sets many times. But have you ever wondered **how** `for...of` knows how to walk through all those different things? And what if you wanted a list that **never ends** — like an endless social media feed, where the next post is only created when you scroll down? In this lesson you'll discover the secret agreement behind `for...of`, and meet **generators**: functions that can pause in the middle and continue later.

:::goals
- Understand the iteration protocol: `Symbol.iterator`, `next()` and `{ value, done }`
- Make your own objects work with `for...of` and spread `...`
- Write generator functions with `function*` and `yield`
- Create endless sequences safely with a `take` helper
- Know where generators show up in real apps (ID generators, pagination)
:::

## How does for...of really work?

When you write `for (const color of colors)`, JavaScript doesn't magically know about arrays. Instead, it follows a simple agreement called the **iteration protocol**. A *protocol* is a set of rules that both sides agree to follow — like the rules for how a letter must be addressed so the post office can deliver it.

The agreement has two parts:

1. An **iterable** is any value that can *give you* an iterator. It does this through a special method stored under the key `Symbol.iterator`.
2. An **iterator** is an object with a `next()` method. Every call to `next()` hands you an object `{ value, done }`: the next value, and whether the iteration is finished.

:::analogy
Think of a **ticket dispenser** at a bakery. The dispenser (the **iterator**) has one button: `next()`. Each press gives you one ticket. When the roll runs out, pressing the button tells you "no more tickets" (`done: true`).

The bakery itself is the **iterable**: you can't take tickets from the bakery building, but the bakery can *give you* a dispenser. Arrays, strings, Maps and Sets are all "bakeries" — each one knows how to hand out a dispenser for its own items.
:::

`Symbol.iterator` is a special built-in key. (Symbols are unique keys that can never clash with normal property names — you'll learn all about them in [Symbols, Proxy & Reflect](lesson:symbols-proxy-reflect). For now, think of `Symbol.iterator` as "the official name of the get-a-dispenser method".)

Let's do by hand exactly what `for...of` does behind the scenes:

```js run
const colors = ["red", "green", "blue"];

// Ask the array (the iterable) for an iterator
const iterator = colors[Symbol.iterator]();

console.log(iterator.next()); // { value: "red", done: false }
console.log(iterator.next()); // { value: "green", done: false }
console.log(iterator.next()); // { value: "blue", done: false }
console.log(iterator.next()); // { value: undefined, done: true }
```

That's the whole secret. `for...of` calls `[Symbol.iterator]()` once, then calls `next()` again and again, giving you each `value` until it sees `done: true`. Spread (`[...colors]`), `Array.from()`, array destructuring and `new Set(colors)` all use the exact same protocol.

:::quiz
What does the last line print?

```js
const letters = "hi";
const it = letters[Symbol.iterator]();
it.next();
it.next();
console.log(it.next());
```

- [ ] `{ value: "i", done: true }`
- [x] `{ value: undefined, done: true }`
- [ ] `{ value: "h", done: false }`
- [ ] An error, because strings aren't iterable
---
Strings are iterable: their iterator hands out one character at a time. The first two `next()` calls give `"h"` and `"i"`. The third call finds nothing left, so it returns `{ value: undefined, done: true }`. Notice the last real value (`"i"`) still came with `done: false` — `done` only becomes `true` when there is *nothing* left.
:::

## Making your own object iterable

Here is something surprising: plain objects are **not** iterable.

```js run error
const team = { leader: "Maya", designer: "Leo" };

for (const member of team) { // ❌ TypeError: team is not iterable
  console.log(member);
}
```

A plain object has no `[Symbol.iterator]` method, so `for...of` doesn't know what "the next item" would mean. (Should it give keys? Values? Both?) That's why you use `Object.keys()`, `Object.values()` or `Object.entries()` — those return arrays, and arrays *are* iterable.

But you can teach **your own** objects the protocol. Let's build a `countdown` object that counts down from a number:

```js run
const countdown = {
  from: 3,
  [Symbol.iterator]() {
    let current = this.from; // remembered by the closure below
    return {
      next() {
        if (current > 0) {
          const value = current;
          current--;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
};

for (const number of countdown) {
  console.log(number);
}
// 3
// 2
// 1
console.log([...countdown]); // [3, 2, 1]
```

How it works:

- `[Symbol.iterator]() { ... }` uses a **computed property name** (the square brackets you met in [Handy Modern Shortcuts](lesson:modern-shortcuts)) to create a method whose key is `Symbol.iterator`.
- Each time it's called, it returns a **fresh iterator** — a new object with its own `current` variable (a closure!). That's why we can loop over `countdown` twice and start from 3 both times.
- `next()` returns `{ value, done: false }` while there are numbers left, then `{ value: undefined, done: true }` forever after.

Here is how `current` changes as the loop runs:

| Call | `current` before | Returned | `current` after |
| --- | --- | --- | --- |
| `next()` #1 | 3 | `{ value: 3, done: false }` | 2 |
| `next()` #2 | 2 | `{ value: 2, done: false }` | 1 |
| `next()` #3 | 1 | `{ value: 1, done: false }` | 0 |
| `next()` #4 | 0 | `{ value: undefined, done: true }` | 0 |

:::mistake Forgetting to ever say done: true
If `next()` never returns `done: true`, `for...of` never stops — it's an infinite loop:

```js
next() {
  return { value: current--, done: false }; // ❌ never finishes
}
```

Fix: always have a condition that eventually returns `{ value: undefined, done: true }`. (If you do create an infinite loop here, don't panic — this app stops it automatically.)
:::

Built-in iterables you already know:

| Iterable | What each `value` is |
| --- | --- |
| Array | each item |
| String | each character |
| Map | each `[key, value]` pair |
| Set | each value |
| `NodeList` (from `querySelectorAll`) | each element |
| Plain object `{}` | ❌ not iterable — use `Object.entries(obj)` |

## Generators: functions that can pause

Writing iterators by hand works, but it's a lot of code for "count down from 3". JavaScript has a much shorter way: **generator functions**.

A generator function is written with a star: `function*`. Inside it, the keyword `yield` means "hand out this value, then **pause** right here until someone asks for the next one".

```js run
function* countdown(from) {
  for (let i = from; i > 0; i--) {
    yield i;
  }
}

for (const number of countdown(3)) {
  console.log(number);
}
// 3
// 2
// 1
console.log([...countdown(5)]); // [5, 4, 3, 2, 1]
```

Five lines instead of fifteen! The generator does all the protocol work for you: it creates the `next()` method and the `{ value, done }` objects automatically.

:::analogy
A generator is like watching a **TV series**. Normal functions are movies: once you press play, they run from start to finish in one go. A generator is a series: it plays until the end of an episode (`yield`) and then **waits**. When you ask for the next episode (`next()`), it continues *exactly* where it stopped — same characters, same story, same variables.
:::

The pausing is real. Watch the order of the messages:

```js run
function* makeSteps() {
  console.log("Starting...");
  yield "step 1";
  console.log("Resuming...");
  yield "step 2";
  console.log("Finishing.");
}

const steps = makeSteps(); // nothing inside runs yet!
console.log("Generator created");

console.log(steps.next());
console.log(steps.next());
console.log(steps.next());
// Generator created
// Starting...
// { value: "step 1", done: false }
// Resuming...
// { value: "step 2", done: false }
// Finishing.
// { value: undefined, done: true }
```

Step by step:

| Call | Code that runs | Pauses at | Returned |
| --- | --- | --- | --- |
| `makeSteps()` | nothing yet — you only get a **generator object** | the very start | the generator |
| `next()` #1 | logs "Starting..." | `yield "step 1"` | `{ value: "step 1", done: false }` |
| `next()` #2 | logs "Resuming..." | `yield "step 2"` | `{ value: "step 2", done: false }` |
| `next()` #3 | logs "Finishing." | end of function | `{ value: undefined, done: true }` |

:::quiz
What is the **first** thing this code prints?

```js
function* greetings() {
  console.log("A");
  yield "B";
}

const gen = greetings();
console.log("C");
console.log(gen.next().value);
```

- [ ] A
- [ ] B
- [x] C
---
Calling `greetings()` does **not** run the body — it only creates a paused generator. So `"C"` is printed first. Then `gen.next()` runs the body until the first `yield`: it prints `"A"`, and `.value` is `"B"`. Full output: C, A, B.
:::

## Generators are iterable

The object a generator function returns is **both** an iterator (it has `next()`) and an iterable (it has `[Symbol.iterator]`). That means it works everywhere iterables work:

```js run
function* weekend() {
  yield "Saturday";
  yield "Sunday";
}

console.log([...weekend()]); // ["Saturday", "Sunday"]
console.log(Array.from(weekend())); // ["Saturday", "Sunday"]

const [firstDay] = weekend();
console.log(firstDay); // Saturday
```

This gives you the easiest way to make **your own class** iterable: write the `[Symbol.iterator]` method as a generator by putting a `*` in front of it.

```js run
class Playlist {
  constructor(name) {
    this.name = name;
    this.songs = [];
  }

  add(song) {
    this.songs.push(song);
  }

  *[Symbol.iterator]() {
    for (const song of this.songs) {
      yield `🎵 ${song}`;
    }
  }
}

const roadTrip = new Playlist("Road trip");
roadTrip.add("Bohemian Rhapsody");
roadTrip.add("Africa");

for (const track of roadTrip) {
  console.log(track);
}
// 🎵 Bohemian Rhapsody
// 🎵 Africa
```

Now anyone using your `Playlist` can loop over it with `for...of`, spread it, or pass it to `Array.from` — without knowing how the songs are stored inside.

:::mistake A generator can only be used once
A generator object is like a dispenser roll: once it's empty, it stays empty.

```js run
function* trio() {
  yield 1;
  yield 2;
  yield 3;
}

const numbers = trio();
console.log([...numbers]); // [1, 2, 3]
console.log([...numbers]); // [] ← already used up!
```

Fix: call the generator function again to get a fresh generator: `[...trio()]`. (Your `Playlist` above doesn't have this problem, because `for...of` calls `[Symbol.iterator]()` each time, creating a new generator for each loop.)
:::

:::tip yield* hands over to another iterable
Inside a generator, `yield* something` yields every value of another iterable, one by one:

```js run
function* allStaff() {
  yield* ["Ana", "Ben"]; // an array
  yield* ["Chloe"];
  yield "Dev";
}
console.log([...allStaff()]); // ["Ana", "Ben", "Chloe", "Dev"]
```
:::

## Endless sequences and the take helper

Here's where generators really shine. Because a generator only computes a value **when asked**, it can describe a sequence that **never ends** — without freezing your program.

```js run
function* createIds() {
  let id = 1;
  while (true) { // looks scary, but it's safe!
    yield id;
    id++;
  }
}

const userIds = createIds();
console.log(userIds.next().value); // 1
console.log(userIds.next().value); // 2
console.log(userIds.next().value); // 3
```

`while (true)` would normally be an infinite loop. But `yield` **pauses** the generator after every number, so the loop only advances one step each time you call `next()`. This "only work out the next value when someone asks" behavior is called **lazy evaluation**.

:::analogy
An array is a **bucket of water**: all the water is already there, and the bucket has a size limit. A generator is a **tap**: the water is produced only when you open it, and it can keep flowing forever. You turn it off when you have enough.
:::

But careful: if you try to collect *all* values of an endless generator (`[...createIds()]`), JavaScript will try forever. You need a way to say "only give me the first few". Let's write a reusable `take` helper — itself a generator:

```js run
function* take(iterable, count) {
  if (count <= 0) return;
  let taken = 0;
  for (const item of iterable) {
    yield item;
    taken++;
    if (taken === count) return; // stop: we have enough
  }
}

function* fibonacci() {
  let current = 0;
  let next = 1;
  while (true) {
    yield current;
    [current, next] = [next, current + next];
  }
}

console.log([...take(fibonacci(), 8)]); // [0, 1, 1, 2, 3, 5, 8, 13]
console.log([...take(["a", "b", "c"], 2)]); // ["a", "b"]
```

`take` works with **any** iterable: arrays, strings, Sets, and endless generators. A `return` inside a generator finishes it: the next `next()` call returns `done: true`.

:::warning Leaving a loop early closes the generator
When a `for...of` loop over a generator ends early (because of `break` or `return`), JavaScript tells the generator "we're done" and it **finishes for good**. So after `take(userIds, 3)` has stopped, `userIds` is finished, and `userIds.next()` returns `{ value: undefined, done: true }`. If you want to keep using a generator, read from it with `next()` instead of a loop you exit early.
:::

:::quiz
Which line would make the program run forever (until the app stops it)?

```js
function* evens() {
  let n = 0;
  while (true) {
    yield n;
    n += 2;
  }
}
```

- [ ] `const gen = evens();`
- [ ] `console.log(evens().next().value);`
- [x] `console.log([...evens()]);`
- [ ] `console.log([...take(evens(), 1000)]);`
---
Spreading `[...evens()]` asks for **every** value, and an endless generator never says `done: true` — so it never finishes. Creating the generator runs nothing, `next()` asks for only one value, and `take(…, 1000)` stops after 1000 values.
:::

## Where generators are used in real apps

Most day-to-day code uses arrays, and that's fine. Generators are the right tool when values should be **produced on demand**, one at a time.

**1. ID generators.** Every order, message or user needs a unique ID. A generator remembers where it stopped, so each call gives a new one:

```js run
function* makeIdGenerator(prefix) {
  let count = 1;
  while (true) {
    yield `${prefix}-${String(count).padStart(4, "0")}`;
    count++;
  }
}

const orderIds = makeIdGenerator("order");
console.log(orderIds.next().value); // order-0001
console.log(orderIds.next().value); // order-0002
```

**2. Pagination.** Apps rarely show 10,000 results at once; they show page 1, then page 2 when you click "Next" or scroll. A generator can hand out one page at a time:

```js run
function* paginate(items, pageSize) {
  for (let start = 0; start < items.length; start += pageSize) {
    yield items.slice(start, start + pageSize);
  }
}

const products = ["Mug", "Lamp", "Desk", "Chair", "Rug"];
const pages = paginate(products, 2);

console.log(pages.next().value); // ["Mug", "Lamp"]
console.log(pages.next().value); // ["Desk", "Chair"]
console.log(pages.next().value); // ["Rug"]
console.log(pages.next().done); // true
```

:::realworld
- **Paginated APIs**: services like GitHub and Stripe split big result lists into pages. Their official JavaScript libraries let you loop over *all* results while they quietly fetch the next page only when you reach it — built on async iterators (see below).
- **Node.js** lets you read huge files piece by piece with `for await (const chunk of stream)`, so a 5 GB log file never has to fit in memory at once.
- **Infinite scroll** feeds (Instagram, TikTok, X) work on the same "give me the next batch when needed" idea.
- **Redux-Saga**, a popular library for React apps, uses generators to describe step-by-step async workflows.
:::

:::deep Async generators: for await...of
You can combine generators with `async`/`await`. An `async function*` can `await` inside and `yield` values that arrive over time. You loop over it with `for await...of`:

```js run
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function* loadPages(totalPages) {
  for (let page = 1; page <= totalPages; page++) {
    await delay(200); // pretend this is a fetch() call
    yield `Data for page ${page}`;
  }
}

for await (const pageData of loadPages(3)) {
  console.log(pageData);
}
// Data for page 1
// Data for page 2
// Data for page 3
```

Each page "arrives" 200 ms after the previous one, and your loop handles it as soon as it's ready.
:::

:::quiz
Which situation is the **best** fit for a generator?

- [ ] Storing the 7 days of the week
- [x] Handing out the next unique ticket number each time a customer joins a queue
- [ ] Adding up the prices in a shopping cart
---
A queue ticket number is produced **on demand**, one at a time, and must remember the last number given — exactly what a paused generator does. The days of the week are a small fixed list (an array is perfect), and adding prices is a job for `reduce` or a loop.
:::

## Practice time

Time to build your own iterables! Write your code, press **Run tests**, and use the hints if you get stuck.

:::exercise A range generator
Write a generator function `range(start, end, step)` that yields numbers from `start` up to — but **not including** — `end`, going up by `step` each time. If no `step` is given, use `1`.

Examples:
- `[...range(0, 5)]` → `[0, 1, 2, 3, 4]`
- `[...range(2, 10, 3)]` → `[2, 5, 8]`
- `[...range(4, 4)]` → `[]`

```js starter
function* range(start, end, step = 1) {
  // your code here
}
```

```js solution
function* range(start, end, step = 1) {
  for (let number = start; number < end; number += step) {
    yield number;
  }
}
```

```js tests
test("[...range(0, 5)] gives [0, 1, 2, 3, 4]", () => {
  expect([...range(0, 5)]).toEqual([0, 1, 2, 3, 4]);
});
test("[...range(2, 10, 3)] gives [2, 5, 8]", () => {
  expect([...range(2, 10, 3)]).toEqual([2, 5, 8]);
});
test("[...range(4, 4)] gives an empty array", () => {
  expect([...range(4, 4)]).toEqual([]);
});
test("next() hands out one number at a time", () => {
  const numbers = range(10, 12);
  expect(numbers.next()).toEqual({ value: 10, done: false });
  expect(numbers.next()).toEqual({ value: 11, done: false });
  expect(numbers.next().done).toBe(true);
});
test("uses yield", () => {
  expect($code).toMatch(/yield/);
});
```

hint: A normal `for` loop works great inside a generator: start at `start`, keep going while the number is less than `end`.
hint: Instead of `number++`, update with `number += step`.
hint: Inside the loop, `yield number;` hands out the current number and pauses.
:::

:::exercise Make a class iterable
The `Bookshelf` class below stores book titles. Make it **iterable**, so that `for...of` and spread work on it and give each title **in the order they were added**.

Example:
```js
const shelf = new Bookshelf();
shelf.addBook("Dune");
shelf.addBook("Emma");
console.log([...shelf]); // ["Dune", "Emma"]
```

```js starter
class Bookshelf {
  constructor() {
    this.books = [];
  }

  addBook(title) {
    this.books.push(title);
  }

  // add a generator method with the key [Symbol.iterator] here
}
```

```js solution
class Bookshelf {
  constructor() {
    this.books = [];
  }

  addBook(title) {
    this.books.push(title);
  }

  *[Symbol.iterator]() {
    for (const title of this.books) {
      yield title;
    }
  }
}
```

```js tests
test("spreading a shelf gives its titles in order", () => {
  const shelf = new Bookshelf();
  shelf.addBook("Dune");
  shelf.addBook("Emma");
  expect([...shelf]).toEqual(["Dune", "Emma"]);
});
test("for...of works on a shelf", () => {
  const shelf = new Bookshelf();
  shelf.addBook("Matilda");
  shelf.addBook("Holes");
  const seen = [];
  for (const title of shelf) {
    seen.push(title);
  }
  expect(seen).toEqual(["Matilda", "Holes"]);
});
test("an empty shelf gives an empty array", () => {
  expect([...new Bookshelf()]).toEqual([]);
});
test("can be looped over more than once", () => {
  const shelf = new Bookshelf();
  shelf.addBook("Dune");
  expect([...shelf]).toEqual(["Dune"]);
  expect([...shelf]).toEqual(["Dune"]);
});
```

hint: The method's name must be the special key `Symbol.iterator`. Use square brackets to use it as a method name: `[Symbol.iterator]() { ... }`.
hint: Put a `*` in front of the method name to make it a generator method: `*[Symbol.iterator]() { ... }`.
hint: Inside, loop over `this.books` with `for...of` and `yield` each title.
:::

:::exercise Write your own take
Write a generator function `take(iterable, count)` that yields **at most** the first `count` values of any iterable — including endless generators — and then stops. Stop **as soon as** you have `count` values: don't read even one extra value from the iterable (for an ID generator, that would waste an ID!).

Examples:
- `[...take([10, 20, 30, 40], 2)]` → `[10, 20]`
- `[...take("hello", 3)]` → `["h", "e", "l"]`
- `[...take([1, 2], 5)]` → `[1, 2]` (fewer values available — give what there is)
- `[...take([1, 2], 0)]` → `[]`

```js starter
function* take(iterable, count) {
  // your code here
}
```

```js solution
function* take(iterable, count) {
  if (count <= 0) return;
  let taken = 0;
  for (const item of iterable) {
    yield item;
    taken++;
    if (taken === count) return;
  }
}
```

```js tests
test("[...take([10, 20, 30, 40], 2)] gives [10, 20]", () => {
  expect([...take([10, 20, 30, 40], 2)]).toEqual([10, 20]);
});
test("works with strings: take('hello', 3) gives ['h', 'e', 'l']", () => {
  expect([...take("hello", 3)]).toEqual(["h", "e", "l"]);
});
test("gives all values if there are fewer than count", () => {
  expect([...take([1, 2], 5)]).toEqual([1, 2]);
});
test("take(…, 0) gives an empty array", () => {
  expect([...take([1, 2], 0)]).toEqual([]);
});
test("works with an endless generator", () => {
  function* forever() {
    let n = 1;
    while (true) {
      yield n;
      n++;
    }
  }
  expect([...take(forever(), 4)]).toEqual([1, 2, 3, 4]);
});
test("doesn't read more values from the source than it needs", () => {
  let pulled = 0;
  function* counter() {
    while (true) {
      pulled++;
      yield pulled;
    }
  }
  expect([...take(counter(), 3)]).toEqual([1, 2, 3]);
  expect(pulled).toBe(3);
});
```

hint: Use `for (const item of iterable)` to read values one by one, and `yield item` to pass each one on.
hint: Keep a counter of how many items you've yielded. Right **after** each `yield`, add 1 and check: as soon as it reaches `count`, `return` to finish the generator — checking at the top of the loop instead would read one value too many.
hint: Handle `count <= 0` at the very start with an early `return`, so you don't yield anything at all.
:::

## Recap

:::summary
- The **iteration protocol**: an iterable has a `[Symbol.iterator]()` method that returns an iterator; an iterator has `next()`, which returns `{ value, done }`.
- `for...of`, spread `[...x]`, `Array.from(x)`, array destructuring and `new Set(x)` all work with **any** iterable.
- Arrays, strings, Maps, Sets and NodeLists are iterable; plain objects are not (use `Object.entries(obj)`).
- A **generator function** `function* name() { ... }` returns a paused generator; each `next()` runs the code until the next `yield`.
- Make a class iterable with a generator method: `*[Symbol.iterator]() { for (const x of this.items) yield x; }`
- Generators are **lazy**, so `while (true) { yield n++; }` is safe — but never spread an endless generator; use a `take(iterable, count)` helper.
- A generator object can only be used once; call the generator function again for a fresh one.
:::

:::glossary
- **Iteration protocol**: The agreement that lets `for...of` work: an object provides an iterator, and the iterator's `next()` returns `{ value, done }`.
- **Iterable**: Any value that can give you an iterator through its `[Symbol.iterator]()` method, such as an array or a string.
- **Iterator**: An object with a `next()` method that hands out values one at a time.
- **Generator function**: A function written with `function*` that can pause at each `yield` and continue later from the same spot.
- **yield**: The keyword inside a generator that hands out a value and pauses the function.
- **Lazy evaluation**: Working out a value only at the moment it's needed, instead of all values up front.
:::

Next up: [Functional Programming](lesson:functional-programming) — a style of writing code with pure functions and no surprises, used by React and many modern tools.
