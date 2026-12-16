---
id: reduce
title: "reduce: Boiling a List Down to One Value"
subtitle: Many values in, one answer out
minutes: 25
---

What's the total of my shopping cart? What's the highest score on the leaderboard? How many minutes long is this playlist? Each question takes a **whole list** and boils it down to **one value**. The array method for that is `reduce`. It has a reputation for being tricky, but with a trace table or two you'll see it's the same "running total" loop you already know, in a new outfit.

:::goals
- Understand the **accumulator** idea behind `reduce`
- Use `reduce` to sum, multiply, count and find the largest value
- Trace a `reduce` call step by step with a table
- Always pass an initial value, and know what goes wrong if you don't
- Recognize when a plain loop is clearer than `reduce`
:::

## From many values to one

You've already written this pattern many times: a variable that starts at some value and gets updated for every item.

```js run
const cart = [12, 30, 8];
let total = 0;

for (const price of cart) {
  total = total + price;
}

console.log(total); // 50
```

There are three ingredients:

1. A **starting value** (`0`).
2. A rule that **combines** the result so far with the next item (`total + price`).
3. One **final value** at the end (`50`).

`reduce` packages exactly those three ingredients into one method call:

```js run
const cart = [12, 30, 8];
const total = cart.reduce((sum, price) => sum + price, 0);

console.log(total); // 50
```

:::analogy
Think of a **snowball** rolling down a hill. It starts small (the starting value). Every time it rolls over a patch of snow (an item), it picks up a little more and gets bigger. At the bottom of the hill you have **one** big snowball (the final result). The snowball you're carrying from patch to patch is called the **accumulator**.
:::

## How reduce works

```js
array.reduce((accumulator, item) => newAccumulator, initialValue)
```

| Part | What it means |
| --- | --- |
| `accumulator` | The result so far: the snowball. Often named `total`, `sum` or `acc`. |
| `item` | The current item of the array. |
| what the callback **returns** | The new result so far, which is handed to the next round as `accumulator`. |
| `initialValue` | What the accumulator starts as, before the first item. |
| what `reduce` returns | The accumulator after the very last item. |

Let's trace `[5, 10, 20].reduce((total, price) => total + price, 0)`:

| Round | `total` coming in | `price` | Callback returns |
| --- | --- | --- | --- |
| 1 | `0` (the initial value) | `5` | `0 + 5` = `5` |
| 2 | `5` | `10` | `5 + 10` = `15` |
| 3 | `15` | `20` | `15 + 20` = `35` |
| Done | | | `reduce` returns `35` |

The key idea: **whatever the callback returns becomes the accumulator for the next round.** You can watch it happen by logging inside the callback:

```js run
const prices = [5, 10, 20];

const total = prices.reduce((runningTotal, price) => {
  console.log(`total so far: ${runningTotal}, adding: ${price}`);
  return runningTotal + price;
}, 0);

console.log("Final total:", total);
// total so far: 0, adding: 5
// total so far: 5, adding: 10
// total so far: 15, adding: 20
// Final total: 35
```

:::quiz
What does this code print?

```js
const result = [2, 3, 4].reduce((acc, n) => acc * n, 1);
console.log(result);
```

- [ ] 9
- [ ] 0
- [x] 24
- [ ] 10
---
The accumulator starts at `1`. Round 1: `1 * 2 = 2`. Round 2: `2 * 3 = 6`. Round 3: `6 * 4 = 24`. If you got `9` or `10`, you added instead of multiplying; `0` would only happen with an initial value of `0`.
:::

## Classic reduce recipes

Most uses of `reduce` are variations of a few recipes. Here are four at once:

```js run
const numbers = [4, 9, 2, 7];

const sum = numbers.reduce((total, n) => total + n, 0);
const product = numbers.reduce((result, n) => result * n, 1);
const biggest = numbers.reduce((max, n) => (n > max ? n : max), numbers[0]);
const countOver5 = numbers.reduce((count, n) => (n > 5 ? count + 1 : count), 0);

console.log(sum); // 22
console.log(product); // 504
console.log(biggest); // 9
console.log(countOver5); // 2
```

The **max** recipe is the most interesting one. Each round, the callback keeps whichever is bigger: the best so far, or the current number.

| Round | `max` coming in | `n` | `n > max`? | Callback returns |
| --- | --- | --- | --- | --- |
| 1 | `4` (`numbers[0]`) | `4` | no | `4` |
| 2 | `4` | `9` | yes | `9` |
| 3 | `9` | `2` | no | `9` |
| 4 | `9` | `7` | no | `9` |

Choosing the right **initial value** is part of each recipe:

| Goal | Initial value | Why |
| --- | --- | --- |
| Sum / count | `0` | Adding `0` changes nothing. |
| Product | `1` | Multiplying by `1` changes nothing. |
| Max / min | The first item (`numbers[0]`) | It's a real value from the list. (Starting at `0` breaks for all-negative lists!) |
| Build a string | `""` | Empty text to add onto. |
| Build an array | `[]` | An empty list to fill. |

The accumulator doesn't have to be a number. Here it's a string that collects the first letter of each name:

```js run
const names = ["Maya", "Leo", "Aisha"];
const initials = names.reduce((result, name) => result + name[0], "");

console.log(initials); // MLA
```

:::quiz
You want to multiply all the numbers in an array with `reduce`. Which initial value should you pass?

- [ ] `0`
- [x] `1`
- [ ] `""`
- [ ] The last item of the array
---
Multiplying by `1` doesn't change anything, so it's a safe starting point. Starting at `0` would make the result `0` no matter what, because anything times zero is zero.
:::

## The initial value: always pass one

The initial value is technically optional. If you leave it out, `reduce` uses the **first item** as the starting accumulator and begins with the **second** item. For adding up a list of numbers, that happens to work:

```js run
const scores = [10, 20, 30];
console.log(scores.reduce((total, score) => total + score)); // 60
```

But leaving it out causes two nasty problems.

**Problem 1: an empty array crashes.** With no items and no initial value, there's nothing to start with:

```js run error
const emptyCart = [];
const total = emptyCart.reduce((sum, price) => sum + price); // ❌ TypeError
```

With an initial value, an empty array returns the initial value: `[].reduce((sum, price) => sum + price, 0)` gives `0`. Empty carts are a normal thing in a shop, so this matters!

**Problem 2: the wrong type sneaks in.** Here we want the total number of letters in some words:

```js run
const words = ["cat", "horse", "ox"];

const wrong = words.reduce((total, word) => total + word.length);
console.log(wrong); // cat52

const right = words.reduce((total, word) => total + word.length, 0);
console.log(right); // 10
```

Without an initial value, `total` starts as the first **word**, `"cat"`. Then `"cat" + 5` glues text together to make `"cat5"`, and then `"cat52"`. Oops!

:::mistake Forgetting to return the accumulator
With curly braces, the callback **must** `return` the new accumulator. Otherwise the next round receives `undefined`:

```js run
const prices = [5, 10];

const total = prices.reduce((sum, price) => {
  sum + price; // ❌ worked out, but not returned
}, 0);

console.log(total); // undefined
```

Fix: `return sum + price;`, or use the short arrow form without braces.
:::

:::quiz
What does this code print?

```js
const total = [].reduce((sum, n) => sum + n, 0);
console.log(total);
```

- [ ] undefined
- [x] 0
- [ ] An error
- [ ] NaN
---
The array is empty, so the callback never runs, and `reduce` returns the initial value: `0`. Without the `, 0` at the end, this exact code would throw a `TypeError` instead.
:::

## Building arrays (and a sneak peek at objects)

Since the accumulator can be anything, it can also be an **array**. Here, `reduce` turns a list of bank transactions into a running balance after each one:

```js run
const transactions = [100, -30, 50, -20];

const balances = transactions.reduce((history, amount) => {
  const previous = history.length > 0 ? history[history.length - 1] : 0;
  history.push(previous + amount);
  return history;
}, []);

console.log(balances); // [100, 70, 120, 100]
```

Notice the pattern: change the accumulator, then **return it** so the next round gets it.

:::tip reduce can do everything, but shouldn't
`reduce` is the most flexible array method: you *could* write `map`, `filter` or `find` with it. But when one of those fits, use it instead. `prices.filter((p) => p < 10)` says what it does instantly; the same thing written with `reduce` makes readers stop and think.
:::

One more kind of accumulator is worth a quick look, even though you haven't learned it yet.

:::info Sneak peek: counting with an object
In real code, `reduce` is often used to build an **object**. You'll learn objects properly in the next module, but here's a taste. An **object** is like an array whose items are labelled with **names** instead of numbers. This code counts votes:

```js run
const votes = ["pizza", "tacos", "pizza", "sushi", "pizza"];

const tally = votes.reduce((counts, vote) => {
  counts[vote] = (counts[vote] || 0) + 1;
  return counts;
}, {});

console.log(tally); // { pizza: 3, tacos: 1, sushi: 1 }
```

`{}` is an empty object (the starting accumulator), and `counts[vote]` uses each vote as a label. Don't worry about the details yet: you'll build counters like this yourself in the Objects module.
:::

## reduce or a plain loop?

`reduce` is powerful, but it isn't always the most readable choice. Some good rules of thumb:

- If the callback fits on **one line** and the initial value is obvious (sum, count, max), `reduce` is great.
- If you need **several results at once**, or lots of `if`/`else`, a `for...of` loop is often clearer.

For example, finding the lowest **and** highest temperature in one pass reads naturally as a loop:

```js run
const temps = [18, 25, 9, 31, 14];
let lowest = temps[0];
let highest = temps[0];

for (const temp of temps) {
  if (temp < lowest) {
    lowest = temp;
  }
  if (temp > highest) {
    highest = temp;
  }
}

console.log(lowest, highest); // 9 31
```

Both styles are professional. Clear code beats clever code every time.

:::realworld
- **Shopping carts** (Amazon, Shopify stores) use `reduce` to add up prices into the total you pay.
- **Banking apps** compute your balance by reducing a list of transactions.
- **Dashboards** like YouTube Studio add up views, likes and watch time from long lists of numbers.
- **Redux**, a popular tool for managing data in big apps, is built around "reducer" functions, named after this very method, which fold a list of events into one current state.
:::

:::quiz
Which task is `reduce` the best fit for?

- [ ] Turning every price into a `"$4.99"`-style string
- [ ] Keeping only the songs longer than 3 minutes
- [x] Adding up the length of every song to get the playlist's total time
- [ ] Getting the first song by a certain artist
---
Many values in, **one** value out: that's `reduce`. Turning every item into something else is `map`, keeping only some items is `filter`, and getting the first match is `find`.
:::

## Practice time

Three challenges. Solve them with `reduce` (and remember the initial value!).

:::exercise Cart total
Write a function `sumPrices(prices)` that returns the total of all prices, using `reduce`. An empty cart should total `0`.

Example: `sumPrices([12, 30, 8])` → `50`

```js starter
function sumPrices(prices) {
  // your code here
}
```

```js solution
function sumPrices(prices) {
  return prices.reduce((total, price) => total + price, 0);
}
```

```js tests
test("sumPrices([12, 30, 8]) returns 50", () => {
  expect(sumPrices([12, 30, 8])).toBe(50);
});
test("sumPrices([100]) returns 100", () => {
  expect(sumPrices([100])).toBe(100);
});
test("an empty cart totals 0", () => {
  expect(sumPrices([])).toBe(0);
});
test("uses reduce", () => {
  expect($code).toMatch(/\.reduce\(/);
});
```

hint: The callback combines the total so far with one price: `(total, price) => total + price`.
hint: Pass `0` as the second argument to `reduce`, so an empty cart works.
hint: `return prices.reduce((total, price) => total + price, 0);`
:::

:::exercise Count the high scores
Write a function `countAbove(numbers, limit)` that uses `reduce` to count how many numbers are **greater than** `limit`.

Example: `countAbove([5, 12, 8, 20], 10)` → `2`

```js starter
function countAbove(numbers, limit) {
  // your code here
}
```

```js solution
function countAbove(numbers, limit) {
  return numbers.reduce((count, number) => (number > limit ? count + 1 : count), 0);
}
```

```js tests
test("countAbove([5, 12, 8, 20], 10) returns 2", () => {
  expect(countAbove([5, 12, 8, 20], 10)).toBe(2);
});
test("equal to the limit doesn't count: countAbove([10, 10, 11], 10) returns 1", () => {
  expect(countAbove([10, 10, 11], 10)).toBe(1);
});
test("returns 0 for an empty array", () => {
  expect(countAbove([], 3)).toBe(0);
});
test("uses reduce", () => {
  expect($code).toMatch(/\.reduce\(/);
});
```

hint: The accumulator is a **count**, so it starts at `0`.
hint: Each round, return `count + 1` if the number is greater than `limit`, otherwise return `count` unchanged.
hint: A ternary keeps it on one line: `(count, number) => (number > limit ? count + 1 : count)`.
:::

:::exercise Longest word
Write a function `longestWord(words)` that uses `reduce` to return the **longest** word. If two words are equally long, keep the one that comes **first**. An empty array should return `""` (an empty string).

Example: `longestWord(["cat", "giraffe", "ox"])` → `"giraffe"`

```js starter
function longestWord(words) {
  // your code here
}
```

```js solution
function longestWord(words) {
  return words.reduce((longest, word) => (word.length > longest.length ? word : longest), "");
}
```

```js tests
test('longestWord(["cat", "giraffe", "ox"]) returns "giraffe"', () => {
  expect(longestWord(["cat", "giraffe", "ox"])).toBe("giraffe");
});
test('keeps the first one in a tie: longestWord(["hi", "yo"]) returns "hi"', () => {
  expect(longestWord(["hi", "yo"])).toBe("hi");
});
test('longestWord(["a", "abc", "ab", "xyz"]) returns "abc"', () => {
  expect(longestWord(["a", "abc", "ab", "xyz"])).toBe("abc");
});
test('an empty array returns ""', () => {
  expect(longestWord([])).toBe("");
});
test("uses reduce", () => {
  expect($code).toMatch(/\.reduce\(/);
});
```

hint: This is the "max" recipe, but comparing `.length` instead of the values themselves.
hint: Start the accumulator at `""`. Its length is `0`, so any real word beats it, and an empty array returns `""` automatically.
hint: Use `>` (not `>=`) so a later word of the same length doesn't replace the earlier one: `(longest, word) => (word.length > longest.length ? word : longest)`.
:::

## Recap

:::summary
- `arr.reduce((acc, item) => newAcc, initialValue)` boils a whole array down to **one** value.
- The **accumulator** is the result so far; whatever the callback returns becomes the accumulator for the next item.
- Common recipes: sum (start `0`), product (start `1`), count (start `0`), max (start with the first item).
- **Always pass an initial value**: without one, an empty array throws a `TypeError` and the first item may have the wrong type.
- With `{ }` braces, the callback must `return` the accumulator, or the result becomes `undefined`.
- The accumulator can be any type: a number, a string, an array, even an object.
- If a `reduce` gets hard to read, a `for...of` loop with a variable is a perfectly good choice.
:::

:::glossary
- **reduce**: An array method that combines all the items into a single value, using a callback and a starting value.
- **Accumulator**: The "result so far" that `reduce` carries from one item to the next, like a snowball that grows as it rolls.
- **Initial value**: The value the accumulator starts with, passed as the second argument to `reduce`.
:::

Next up: [Sorting & other handy array tools](lesson:array-sort-more) — put lists in order, and convert between arrays and strings.
