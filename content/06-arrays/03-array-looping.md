---
id: array-looping
title: Looping Over Arrays
subtitle: Visit every item, one by one
minutes: 20
---

An array with 3 items can be handled by hand. But your Spotify library might have 3,000 songs, and an online shop might have 30,000 products. To total a shopping cart, show every post in a feed or find the cheapest flight, you need to **do something with every item**. That's what looping over an array is for, and it's one of the things you'll do most as a programmer.

:::goals
- Loop through an array with a classic `for` loop and an index
- Use `for...of` for clean, readable loops
- Use the `forEach` method with a callback that gets each item and its index
- Choose the right kind of loop for the job
- Build a brand-new array inside a loop
:::

## Why loop over an array?

Imagine adding up the prices in a shopping cart without a loop:

```js
const prices = [4.99, 12.5, 3.25];
const total = prices[0] + prices[1] + prices[2];
// ❌ What if the cart has 4 items tomorrow? Or 40? Or 0?
```

That code only works for **exactly** three items. A loop solves this: it runs the same code once for **each** item, however many there are.

:::analogy
Think of a supermarket cashier. Whatever is on the conveyor belt, they do the same thing for each item: pick it up, scan it, add the price to the total. It doesn't matter whether you bought 3 things or 30; the routine is the same. A loop over an array is that cashier's routine.
:::

You already know loops from the Loops module. Now we'll aim them at arrays, using three different styles: the classic `for` loop, `for...of`, and `forEach`.

## The classic for loop with an index

Array indexes go from `0` to `length - 1`, which fits a counting `for` loop perfectly:

```js run
const fruits = ["apple", "banana", "cherry"];

for (let i = 0; i < fruits.length; i++) {
  console.log(i, fruits[i]);
}
// 0 apple
// 1 banana
// 2 cherry
```

Read it as: "start `i` at 0; while `i` is less than the number of fruits, print item `i`, then add 1 to `i`". Using `fruits.length` (instead of typing `3`) means the loop still works when the array grows or shrinks.

Here is the cashier's routine as code, adding up a cart:

```js run
const prices = [5, 10, 20];
let total = 0;

for (let i = 0; i < prices.length; i++) {
  total = total + prices[i];
}

console.log(total); // 35
```

Let's trace it step by step:

| Round | `i` | `i < prices.length`? | `prices[i]` | `total` after the round |
| --- | --- | --- | --- | --- |
| 1 | 0 | `0 < 3` ✅ | 5 | 5 |
| 2 | 1 | `1 < 3` ✅ | 10 | 15 |
| 3 | 2 | `2 < 3` ✅ | 20 | 35 |
| — | 3 | `3 < 3` ❌ stop | — | 35 |

:::mistake Using <= instead of <
The last index is `length - 1`, so the condition must be `i < array.length`. With `<=`, the loop runs one extra time and reads past the end:

```js run
const colors = ["red", "green"];

for (let i = 0; i <= colors.length; i++) {
  console.log(colors[i]);
}
// red
// green
// undefined   ← one step too far!
```

This kind of bug is called an **off-by-one error**, and every programmer makes it now and then.
:::

The classic loop is flexible. You can go **backwards**, skip items, or jump by 2:

:::quiz
What does this code print?

```js
const letters = ["a", "b", "c"];
for (let i = letters.length - 1; i >= 0; i--) {
  console.log(letters[i]);
}
```

- [ ] a, b, c (one per line)
- [x] c, b, a (one per line)
- [ ] c, b, a, undefined (one per line)
- [ ] b, a (one per line)
---
`i` starts at the last index (`3 - 1 = 2`) and counts **down** while `i >= 0`, so it visits indexes 2, 1 and 0: `c`, `b`, `a`. Starting at `letters.length` (3) would have printed `undefined` first.
:::

## for...of: give me each item

Most of the time you don't care about the index, you only want **each item**. The `for...of` loop does exactly that, with less code and no chance of an off-by-one error:

```js run
const songs = ["Levitating", "Flowers", "Espresso"];

for (const song of songs) {
  console.log("Now playing: " + song);
}
// Now playing: Levitating
// Now playing: Flowers
// Now playing: Espresso
```

Read it out loud: "**for** each `song` **of** the `songs`, do this". On every round, `song` holds the next item.

- You can use `const` here, because each round gets a **fresh** `song` variable.
- `for...of` also works on strings, giving you one character at a time.
- `break` and `continue` work the same way as in other loops.

```js run
const temperatures = [18, 21, -3, 25];

for (const temp of temperatures) {
  if (temp < 0) {
    console.log("Freezing day found:", temp);
    break;
  }
  console.log("OK:", temp);
}
// OK: 18
// OK: 21
// Freezing day found: -3
```

The loop never even looked at `25`: `break` stopped it as soon as it found what it needed.

:::try
Change `break` to `continue` and run it again. Now the loop skips the freezing day's `"OK"` line but keeps going, so `25` is printed too.
:::

## forEach: a loop that takes a callback

Arrays also have a **method** for looping: `forEach`. You give it a function, and it calls that function **once for every item**. A function passed to another function like this is a **callback**, which you met in [Functions as Values & Callbacks](lesson:callbacks).

```js run
const guests = ["Maya", "Leo", "Aisha"];

guests.forEach((guest, index) => {
  console.log(`${index + 1}. ${guest}`);
});
// 1. Maya
// 2. Leo
// 3. Aisha
```

Each time, `forEach` passes your callback two useful values:

| Parameter | What it holds |
| --- | --- |
| 1st (`guest`) | The current item. |
| 2nd (`index`) | The current item's index. Optional: leave it out if you don't need it. |

You can name the parameters anything you like; `forEach` fills them in by **position**. You can also pass a function you already wrote. Notice there are no parentheses after `greet`: you're handing over the function itself, not calling it.

```js run
function greet(name) {
  console.log("Hi, " + name + "!");
}

const friends = ["Sam", "Priya"];
friends.forEach(greet);
// Hi, Sam!
// Hi, Priya!
```

:::warning forEach always goes through the whole array
There's no way to stop a `forEach` early: `break` doesn't work inside it (it's a syntax error). If you might need to stop, use `for` or `for...of` instead.
:::

:::quiz
What does this code print?

```js
const nums = [10, 20, 30];
nums.forEach((num, i) => {
  console.log(num * i);
});
```

- [ ] 10, 20, 30 (one per line)
- [ ] 10, 40, 90 (one per line)
- [x] 0, 20, 60 (one per line)
- [ ] 0, 10, 20 (one per line)
---
The second parameter is the **index**, starting at 0. So the callback prints `10 * 0`, `20 * 1` and `30 * 2`: `0`, `20`, `60`. If you picked `10, 40, 90`, you counted the index from 1.
:::

## Building new arrays in a loop

A very common job is to create a **new array** from an old one. The recipe: start with an empty array, loop over the old one, and `push` what you want into the new one.

**Transform every item**, here halving prices for a sale:

```js run
const prices = [10, 25, 40];
const salePrices = [];

for (const price of prices) {
  salePrices.push(price / 2);
}

console.log(salePrices); // [5, 12.5, 20]
console.log(prices); // [10, 25, 40]
```

**Keep only some items**, here names longer than 3 letters:

```js run
const names = ["Al", "Beatrice", "Cy", "Dominic"];
const longNames = [];

for (const name of names) {
  if (name.length > 3) {
    longNames.push(name);
  }
}

console.log(longNames); // ["Beatrice", "Dominic"]
```

The original arrays stay untouched, because we only `push` into the new ones.

These two patterns, "change every item" and "keep only some items", are so common that arrays have special methods for them: `map` and `filter`. You'll meet them in two lessons. Writing the loop yourself first means you'll understand exactly what those methods do for you.

:::realworld
- **Instagram** loops over an array of posts and builds one card on the screen for each post.
- **Gmail** loops over your emails to count how many are unread for the little badge.
- A **shop** loops over the cart to compute the total, and over all products to build the "On sale" list.
:::

## Which loop should I use?

All three styles visit every item. Here's how to choose:

| You need... | Good choice |
| --- | --- |
| Each item, simple and readable | `for...of` |
| The index as well | `forEach((item, index) => ...)` or a classic `for` |
| To stop early with `break` | `for...of` or a classic `for` |
| To go backwards, skip items or count by 2 | Classic `for` |
| To run an existing function on each item | `forEach(functionName)` |

When in doubt, start with `for...of`. It's short and hard to get wrong.

:::mistake Two loop traps
**1. `const` in a classic `for` loop.** The counter changes (`i++`), so it must be `let`:

```js run error
const team = ["Ana", "Ben"];

for (const i = 0; i < team.length; i++) { // ❌ i can't change
  console.log(team[i]);
}
```

The first round works, then `i++` fails with *"Assignment to constant variable"*. (In `for...of`, `const` is fine, because each round gets a brand-new variable.)

**2. Expecting `forEach` to give something back.** It always returns `undefined`:

```js run
const nums = [1, 2, 3];
const doubled = nums.forEach((n) => n * 2);
console.log(doubled); // undefined
```

To build a new array, use the "empty array + `push`" recipe from the previous step (or `map`, coming soon).
:::

:::quiz
You're checking 10,000 orders and want to **stop as soon as** you find the first cancelled one. Which loop fits best?

- [ ] `forEach`, because it's a method made for arrays
- [x] `for...of` with `break`
- [ ] It doesn't matter, they can all stop early
---
`for...of` (or a classic `for`) can `break` out the moment the cancelled order is found, saving thousands of pointless checks. `forEach` can't be stopped; it always visits every item.
:::

## Practice time

Three challenges, from warm-up to a little trickier. Use whichever loop style you like!

:::exercise Add them all up
Write a function `sumAll(numbers)` that returns the total of all the numbers in the array. An empty array should give `0`.

Example: `sumAll([1, 2, 3])` → `6`

```js starter
function sumAll(numbers) {
  // your code here
}
```

```js solution
function sumAll(numbers) {
  let total = 0;
  for (const number of numbers) {
    total += number;
  }
  return total;
}
```

```js tests
test("sumAll([1, 2, 3]) returns 6", () => {
  expect(sumAll([1, 2, 3])).toBe(6);
});
test("sumAll([10, 20, 30, 40]) returns 100", () => {
  expect(sumAll([10, 20, 30, 40])).toBe(100);
});
test("works with negative numbers: sumAll([5, -2, -3]) returns 0", () => {
  expect(sumAll([5, -2, -3])).toBe(0);
});
test("an empty array gives 0", () => {
  expect(sumAll([])).toBe(0);
});
```

hint: Start with `let total = 0;` before the loop.
hint: Inside a `for...of` loop, add each number: `total += number;`
hint: After the loop ends, `return total;`
:::

:::exercise Count the long words
Write a function `countLongWords(words, minLength)` that returns **how many** words have a length of **at least** `minLength` letters.

Example: `countLongWords(["hi", "hello", "hey", "howdy"], 4)` → `2` (`"hello"` and `"howdy"`)

```js starter
function countLongWords(words, minLength) {
  // your code here
}
```

```js solution
function countLongWords(words, minLength) {
  let count = 0;
  for (const word of words) {
    if (word.length >= minLength) {
      count++;
    }
  }
  return count;
}
```

```js tests
test('countLongWords(["hi", "hello", "hey", "howdy"], 4) returns 2', () => {
  expect(countLongWords(["hi", "hello", "hey", "howdy"], 4)).toBe(2);
});
test('counts words of exactly minLength: countLongWords(["cat", "dog", "bird"], 3) returns 3', () => {
  expect(countLongWords(["cat", "dog", "bird"], 3)).toBe(3);
});
test('returns 0 when nothing is long enough: countLongWords(["a", "be"], 5) returns 0', () => {
  expect(countLongWords(["a", "be"], 5)).toBe(0);
});
test("returns 0 for an empty array", () => {
  expect(countLongWords([], 2)).toBe(0);
});
```

hint: This is the "counter" pattern: start with `let count = 0;`
hint: For each word, check `if (word.length >= minLength)`. Note: **at least** means `>=`.
hint: Add 1 to `count` inside the `if`, and `return count;` after the loop.
:::

:::exercise Numbered list
Write a function `numberedList(items)` that returns a **new** array where each item has its position (starting from **1**) in front of it. Don't change the original array.

Example: `numberedList(["eggs", "milk", "bread"])` → `["1. eggs", "2. milk", "3. bread"]`

```js starter
function numberedList(items) {
  // your code here
}
```

```js solution
function numberedList(items) {
  const result = [];
  items.forEach((item, index) => {
    result.push(`${index + 1}. ${item}`);
  });
  return result;
}
```

```js tests
test('numberedList(["eggs", "milk", "bread"]) returns ["1. eggs", "2. milk", "3. bread"]', () => {
  expect(numberedList(["eggs", "milk", "bread"])).toEqual(["1. eggs", "2. milk", "3. bread"]);
});
test('works with one item: numberedList(["solo"]) returns ["1. solo"]', () => {
  expect(numberedList(["solo"])).toEqual(["1. solo"]);
});
test("an empty array gives an empty array", () => {
  expect(numberedList([])).toEqual([]);
});
test("does not change the original array", () => {
  const original = ["a", "b"];
  numberedList(original);
  expect(original).toEqual(["a", "b"]);
});
```

hint: Start with an empty array: `const result = [];`
hint: You need the index, so use `forEach((item, index) => { ... })` or a classic `for` loop.
hint: Push `` `${index + 1}. ${item}` `` into `result` (the `+ 1` makes it start at 1), then `return result;`
:::

## Recap

:::summary
- To loop with an index: `for (let i = 0; i < arr.length; i++) { arr[i] }`. Use `<`, not `<=`, or you'll read past the end.
- `for (const item of arr) { ... }` gives you each item directly. It's the simplest choice when you don't need the index.
- `arr.forEach((item, index) => { ... })` calls your callback once per item, passing the item and its index.
- `break` works in `for` and `for...of`, but **not** in `forEach`, which always visits every item.
- `forEach` always returns `undefined`; it's for doing something with each item, not for building a result.
- To build a new array: start with `[]`, loop, and `push` the items you want.
:::

:::glossary
- **Iterate**: To go through a collection one item at a time. "Looping over an array" and "iterating over an array" mean the same thing.
- **for...of loop**: A loop that hands you each item of an array (or each character of a string) in turn, without using an index.
- **forEach**: An array method that calls a callback function once for every item in the array.
:::

Next up: [Searching arrays](lesson:array-searching) — find out whether something is in a list, where it is, and whether any or all items pass a test.
