---
id: map-filter
title: "Transforming Arrays: map & filter"
subtitle: Change every item, or keep only the ones you want
minutes: 25
---

A weather app converts every temperature from Celsius to Fahrenheit. An online shop shows only the products under $20. A music app lists only the songs that match what you typed in the search box. Each of these takes one list and produces **another list**. Two array methods, `map` and `filter`, do this job, and you'll find them in almost every JavaScript project in the world.

:::goals
- Transform every item of an array into a new array with `map`
- Keep only the items that pass a test with `filter`
- Chain `filter` and `map` together to do several steps at once
- Avoid the classic mistakes (missing `return`, `map` for side effects)
- Choose between `forEach`, `map`, `filter` and `find`
:::

## Two jobs you do all the time

In [Looping Over Arrays](lesson:array-looping) you built new arrays with a loop and `push`. Two patterns kept coming up:

1. **Change every item** (halve every price).
2. **Keep only some items** (names longer than 3 letters).

Those patterns are so common that arrays have a method for each one. Compare the loop version with the method version:

```js run
const prices = [10, 25, 40];

// The loop way
const halved = [];
for (const price of prices) {
  halved.push(price / 2);
}
console.log(halved); // [5, 12.5, 20]

// The method way: same result, one line each
const salePrices = prices.map((price) => price / 2);
const cheapPrices = prices.filter((price) => price < 30);

console.log(salePrices); // [5, 12.5, 20]
console.log(cheapPrices); // [10, 25]
```

Here's what each method did, as a picture:

```text
map     [10, 25, 40]  ── price / 2 ──▶  [5, 12.5, 20]    same length, new values
filter  [10, 25, 40]  ── price < 30 ─▶  [10, 25]         same values, fewer items
```

:::analogy
- **`map` is a machine on a conveyor belt.** Every item goes in, and a changed version comes out: raw cookies go in, baked cookies come out. Ten in, ten out.
- **`filter` is a ticket checker at a concert door.** Each person is checked: if they pass, they go through *unchanged*; if not, they're turned away. Ten arrive, maybe six get in.
:::

Both methods take a **callback** (like `forEach` and `find` did), and both return a **brand-new array**. The original is never changed.

## map: transform every item

```js
const newArray = array.map((item) => newValue);
```

| Part | What it means |
| --- | --- |
| `array.map(...)` | Run `map` on the original array. |
| `(item) => newValue` | Your callback. It receives one item and **returns** what that item should become. |
| `newArray` | A new array with the **same length**, holding everything your callback returned. |

Converting temperatures, where every Celsius value becomes a Fahrenheit value:

```js run
const celsius = [0, 20, 30, 100];
const fahrenheit = celsius.map((c) => c * 9 / 5 + 32);

console.log(fahrenheit); // [32, 68, 86, 212]
```

Changing text, where every name becomes uppercase:

```js run
const names = ["maya", "leo", "aisha"];
const shouting = names.map((name) => name.toUpperCase());

console.log(shouting); // ["MAYA", "LEO", "AISHA"]
console.log(names); // ["maya", "leo", "aisha"]
```

Step by step, `map` did this:

```text
"maya"   ──▶  name.toUpperCase()  ──▶  "MAYA"
"leo"    ──▶  name.toUpperCase()  ──▶  "LEO"
"aisha"  ──▶  name.toUpperCase()  ──▶  "AISHA"
```

Like `forEach`, the callback also receives the **index** as a second parameter, if you need it:

```js run
const runners = ["Kim", "Raj", "Zoe"];
const results = runners.map((runner, index) => `#${index + 1} ${runner}`);

console.log(results); // ["#1 Kim", "#2 Raj", "#3 Zoe"]
```

The new values don't have to be the same type as the old ones. Here, strings go in and numbers come out:

:::quiz
What does this code print?

```js
const words = ["hi", "hello", "hey"];
const lengths = words.map((word) => word.length);
console.log(lengths);
```

- [ ] `3`
- [x] `[2, 5, 3]`
- [ ] `["hi", "hello", "hey"]`
- [ ] `[10]`
---
`map` calls the callback on each word and collects what it returns: `"hi".length` is `2`, `"hello".length` is `5`, `"hey".length` is `3`. The result always has the **same number of items** as the original, which rules out `3` and `[10]`.
:::

## filter: keep only what passes the test

```js
const kept = array.filter((item) => trueOrFalse);
```

The callback is a **test**: return `true` to keep the item, `false` to drop it. The items that are kept stay **exactly as they were**.

```js run
const numbers = [1, 2, 3, 4, 5, 6];
const evens = numbers.filter((n) => n % 2 === 0);

console.log(evens); // [2, 4, 6]
```

```text
1 ──▶ 1 % 2 === 0?  false ──▶ ❌ dropped
2 ──▶ 2 % 2 === 0?  true  ──▶ ✅ kept
3 ──▶ 3 % 2 === 0?  false ──▶ ❌ dropped
4 ──▶ 4 % 2 === 0?  true  ──▶ ✅ kept
5 ──▶ 5 % 2 === 0?  false ──▶ ❌ dropped
6 ──▶ 6 % 2 === 0?  true  ──▶ ✅ kept
```

Unlike `find`, which stops at the first match, `filter` checks **every** item and keeps **all** the matches. If nothing passes, you get an empty array (never `undefined`):

```js run
const ages = [12, 15, 17];
const adults = ages.filter((age) => age >= 18);

console.log(adults); // []
console.log(adults.length); // 0
```

A very common use is **removing** things without changing the original, by keeping everything that is *not* the unwanted value:

```js run
const tags = ["js", "", "css", "", "html"];
const realTags = tags.filter((tag) => tag !== "");

console.log(realTags); // ["js", "css", "html"]
```

:::quiz
What does this code print?

```js
const words = ["sun", "moon", "star", "sky"];
const result = words.filter((word) => word.length > 3);
console.log(result);
```

- [ ] `["sun", "sky"]`
- [ ] `[false, true, true, false]`
- [x] `["moon", "star"]`
- [ ] `["moon"]`
---
`filter` keeps every word whose test returns `true`: `"moon"` and `"star"` have 4 letters. It returns the **items themselves**, not the true/false answers (that would be `map`), and it keeps **all** matches, not only the first one (that would be `find`).
:::

## Chaining map and filter

Because `filter` and `map` both return arrays, you can call another method directly on the result. This is called **chaining**:

```js run
const prices = [5, 18, 42, 9, 30];

const discounted = prices
  .filter((price) => price >= 10)
  .map((price) => price - 5);

console.log(discounted); // [13, 37, 25]
```

Read the chain from top to bottom, like a recipe: "take the prices, **keep** the ones of 10 or more, **then** take 5 off each". Here's the array at each stage:

| Stage | The array at this point |
| --- | --- |
| Start | `[5, 18, 42, 9, 30]` |
| After `.filter((price) => price >= 10)` | `[18, 42, 30]` |
| After `.map((price) => price - 5)` | `[13, 37, 25]` |

Putting each method on its own line, starting with the dot, makes long chains much easier to read.

Here's a real feature built with a chain: a search box that finds matching songs and adds a music note to each result.

```js run
const songs = ["Shape of You", "Someone Like You", "Bad Guy", "Blinding Lights"];
const query = "you";

const matches = songs
  .filter((song) => song.toLowerCase().includes(query))
  .map((song) => "🎵 " + song);

console.log(matches); // ["🎵 Shape of You", "🎵 Someone Like You"]
```

:::try
In the discount example, change `prices` to `[8, 12, 20]` and run it. Then **swap the order** so `.map(...)` comes before `.filter(...)` and run again. You'll get `[7, 15]` the first time and `[15]` the second. Why? (Hint: after taking 5 off first, `12` becomes `7`, which no longer passes `>= 10`.) The order of a chain matters!
:::

## Mistakes to avoid

:::mistake Forgetting return inside curly braces
An arrow function with **curly braces** needs an explicit `return`. Without it, the callback returns `undefined`:

```js run
const nums = [1, 2, 3];

const broken = nums.map((n) => {
  n * 2; // ❌ calculated, but never returned
});
console.log(broken); // [undefined, undefined, undefined]

const fixed = nums.map((n) => {
  return n * 2; // ✅
});
console.log(fixed); // [2, 4, 6]
```

With `filter`, the same mistake silently gives you an **empty array**, because `undefined` counts as "don't keep". For one-line callbacks, skip the braces: `nums.map((n) => n * 2)`.
:::

**Don't use `map` only to do something.** `map` is for *building a new array*. If you only want to *do* something with each item (like logging it), `map` still builds an array, full of `undefined`, that nobody uses:

```js run
const names = ["Ana", "Ben"];

const result = names.map((name) => console.log("Hi " + name));
// Hi Ana
// Hi Ben
console.log(result); // [undefined, undefined]
```

Use `forEach` for that job: `names.forEach((name) => console.log("Hi " + name));`. Other developers reading your code will then know immediately whether you're *building* something or *doing* something.

**Don't expect the original to change.** `map` and `filter` never touch the original array, so if you ignore what they return, nothing happens:

```js run
const prices = [10, 20];
prices.map((price) => price * 2); // the new array is thrown away!

console.log(prices); // [10, 20]
```

Always store the result (`const doubled = prices.map(...)`) or use it right away.

:::quiz
This code should keep the passing scores (50 or more), but it prints `[]`. Which line has the bug?

```js
const scores = [40, 75, 90];          // line 1
const passed = scores.filter((s) => { // line 2
  s >= 50;                            // line 3
});                                   // line 4
console.log(passed);                  // line 5
```

- [ ] Line 1
- [ ] Line 2
- [x] Line 3
- [ ] Line 5
---
Line 3 works out `s >= 50` but never **returns** it, so the callback returns `undefined` every time and `filter` keeps nothing. Fix it with `return s >= 50;`, or drop the braces: `scores.filter((s) => s >= 50)`.
:::

## map and filter in real apps

You'll use these two methods constantly. A few places they show up:

:::realworld
- **React** (used by Facebook, Instagram, Netflix and Airbnb) draws lists on screen with `map`: every item in an array becomes one element on the page.
- **Search boxes** on Amazon, Netflix and Spotify `filter` the results as you type.
- **To-do apps** delete an item with `filter`, keeping every task except the deleted one, so the original list is never mutated.
- **Price displays** `map` raw numbers from a server into formatted text like `"$4.99"`.
:::

Here's the to-do delete pattern in action:

```js run
const todos = ["Buy milk", "Walk dog", "Learn map"];
const toRemove = "Walk dog";

const updated = todos.filter((todo) => todo !== toRemove);

console.log(updated); // ["Buy milk", "Learn map"]
console.log(todos); // ["Buy milk", "Walk dog", "Learn map"]
```

And here's how the callback methods you know so far compare:

| Method | Returns | Use it when you want... |
| --- | --- | --- |
| `forEach` | `undefined` | to **do** something with each item |
| `map` | new array, **same length** | a changed version of **every** item |
| `filter` | new array, **same or fewer** items | only the items that **pass a test** |
| `find` | **one** item (or `undefined`) | the **first** item that passes a test |

:::quiz
A server sends prices in cents, like `[199, 1250, 899]`. You need the same prices in dollars: `[1.99, 12.5, 8.99]`. Which method fits best?

- [ ] `forEach`
- [x] `map`
- [ ] `filter`
- [ ] `find`
---
You want a new array with the **same number of items**, each one changed (`cents / 100`). That's exactly `map`. `filter` would only keep or drop items, `find` returns one item, and `forEach` returns nothing.
:::

## Practice time

Three challenges. Try to solve each one with `map` and/or `filter` instead of a loop.

:::exercise Double everything
Write a function `doubleAll(numbers)` that returns a **new** array with every number doubled. Use `map`.

Example: `doubleAll([1, 2, 3])` → `[2, 4, 6]`

```js starter
function doubleAll(numbers) {
  // your code here
}
```

```js solution
function doubleAll(numbers) {
  return numbers.map((number) => number * 2);
}
```

```js tests
test("doubleAll([1, 2, 3]) returns [2, 4, 6]", () => {
  expect(doubleAll([1, 2, 3])).toEqual([2, 4, 6]);
});
test("works with negatives and zero: doubleAll([-5, 0, 2.5]) returns [-10, 0, 5]", () => {
  expect(doubleAll([-5, 0, 2.5])).toEqual([-10, 0, 5]);
});
test("an empty array gives an empty array", () => {
  expect(doubleAll([])).toEqual([]);
});
test("does not change the original array", () => {
  const original = [1, 2];
  doubleAll(original);
  expect(original).toEqual([1, 2]);
});
test("uses map", () => {
  expect($code).toMatch(/\.map\(/);
});
```

hint: `map` takes a callback that receives one number and returns its new value.
hint: The callback can be `(number) => number * 2`.
hint: Don't forget to **return** the result of `map`: `return numbers.map(...)`.
:::

:::exercise Song search
Write a function `searchSongs(songs, query)` that returns only the songs whose title contains `query`, **ignoring upper/lower case** (in both the title and the query).

Example: `searchSongs(["Shape of You", "Bad Guy", "Someone Like You"], "you")` → `["Shape of You", "Someone Like You"]`

```js starter
function searchSongs(songs, query) {
  // your code here
}
```

```js solution
function searchSongs(songs, query) {
  const lowerQuery = query.toLowerCase();
  return songs.filter((song) => song.toLowerCase().includes(lowerQuery));
}
```

```js tests
test('searchSongs([...], "you") finds "Shape of You" and "Someone Like You"', () => {
  expect(searchSongs(["Shape of You", "Bad Guy", "Someone Like You"], "you")).toEqual(["Shape of You", "Someone Like You"]);
});
test('ignores the case of the query: searching "BAD" finds "Bad Guy"', () => {
  expect(searchSongs(["Shape of You", "Bad Guy"], "BAD")).toEqual(["Bad Guy"]);
});
test("returns an empty array when nothing matches", () => {
  expect(searchSongs(["Shape of You", "Bad Guy"], "jazz")).toEqual([]);
});
test("keeps the original titles unchanged (not lowercased)", () => {
  expect(searchSongs(["Blinding Lights"], "light")).toEqual(["Blinding Lights"]);
});
```

hint: Use `filter`: each song is kept if its title contains the query.
hint: Compare lowercase with lowercase: `song.toLowerCase().includes(query.toLowerCase())`.
hint: `filter` keeps the original items, so the titles come back with their normal capital letters.
:::

:::exercise Cheap price tags
Write a function `formatCheapPrices(prices, maxPrice)` that:

1. Keeps only the prices that are **less than or equal to** `maxPrice`.
2. Turns each remaining price into a price tag string with a `$` in front.

Use `filter` and `map` together in a chain.

Example: `formatCheapPrices([5, 12, 3, 20], 10)` → `["$5", "$3"]`

```js starter
function formatCheapPrices(prices, maxPrice) {
  // your code here
}
```

```js solution
function formatCheapPrices(prices, maxPrice) {
  return prices
    .filter((price) => price <= maxPrice)
    .map((price) => "$" + price);
}
```

```js tests
test('formatCheapPrices([5, 12, 3, 20], 10) returns ["$5", "$3"]', () => {
  expect(formatCheapPrices([5, 12, 3, 20], 10)).toEqual(["$5", "$3"]);
});
test('a price equal to maxPrice is kept: formatCheapPrices([10, 11], 10) returns ["$10"]', () => {
  expect(formatCheapPrices([10, 11], 10)).toEqual(["$10"]);
});
test("returns an empty array when everything is too expensive", () => {
  expect(formatCheapPrices([50, 60], 10)).toEqual([]);
});
test("uses filter and map", () => {
  expect($code).toMatch(/\.filter\(/);
  expect($code).toMatch(/\.map\(/);
});
```

hint: Start with `prices.filter((price) => price <= maxPrice)`.
hint: Chain `.map(...)` straight onto the result of `filter`, turning each price into `"$" + price`.
hint: `return prices.filter(...).map(...);` (one method per line is easier to read).
:::

## Recap

:::summary
- `arr.map((item) => newValue)` returns a **new array of the same length**, where each item is replaced by what the callback returned.
- `arr.filter((item) => test)` returns a **new array** with only the items whose test returned `true`; the kept items are unchanged.
- `map` and `filter` never change the original array, so always store or use what they return.
- Both callbacks also receive the index as a second parameter: `arr.map((item, index) => ...)`.
- Chain methods to do several steps: `arr.filter(...).map(...)`. The order of the steps matters.
- An arrow function with `{ }` needs `return`; forgetting it gives `undefined` (map) or an empty result (filter).
- Use `forEach` to *do* something with each item, `map` to *build* a changed copy.
:::

:::glossary
- **map**: An array method that builds a new array by running a function on every item and collecting the results.
- **filter**: An array method that builds a new array containing only the items that pass a test.
- **Transform**: To turn a value into a different value, like `20` °C into `68` °F.
- **Chaining**: Calling one method directly on the result of another, like `arr.filter(...).map(...)`.
:::

Next up: [reduce: boiling a list down to one value](lesson:reduce) — turn a whole array into a single answer, like a cart total or the highest score.
