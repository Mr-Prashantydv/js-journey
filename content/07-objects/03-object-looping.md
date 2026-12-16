---
id: object-looping
title: Looping Through Objects
subtitle: Visit every property — and count anything
minutes: 20
---

With arrays, looping is natural: item 0, item 1, item 2… But what if you have an object like a shopping list with prices, a set of exam scores by student, or the stock levels of a shop — and you want to go through **every** property? Objects don't have numbered positions, so they need their own tools. In this lesson you'll learn them, and you'll use them to build one of the most useful patterns in programming: **counting things**.

:::goals
- Loop over an object's keys with `for...in`
- Turn an object into arrays with `Object.keys`, `Object.values` and `Object.entries`
- Count things with a "frequency map" object
- Build a new object from pairs with `Object.fromEntries`
:::

## Why loop over an object?

Here's a typical object — prices in a little shop:

```js
const prices = {
  apple: 1.2,
  bread: 2.5,
  milk: 0.99
};
```

Questions you might want to answer:

- What's on sale? (print every product and its price)
- How many products are there?
- What's the total of all prices?
- Which items cost more than $1?

Every one of those needs to visit **all** the properties. And since you often don't know the keys in advance (they could come from a database with thousands of products), you can't write `prices.apple`, `prices.bread`… by hand.

:::analogy
Looping over an array is like walking down a row of **numbered** lockers: 0, 1, 2, 3. Looping over an object is like going through a filing cabinet with **labeled** drawers — "apple", "bread", "milk". You don't care about numbers; you want to open every drawer, read its label, and look at what's inside.
:::

## The for...in loop

`for...in` gives you each **key** of an object, one at a time:

```js run
const prices = {
  apple: 1.2,
  bread: 2.5,
  milk: 0.99
};

for (const product in prices) {
  console.log(product + " costs $" + prices[product]);
}
// apple costs $1.2
// bread costs $2.5
// milk costs $0.99
```

Read it like plain English: *"for each `product` in `prices`, do this"*.

| Part | What it means |
| --- | --- |
| `for (` | Start a loop. |
| `const product` | A new variable that holds the current **key** (a string) on each round. |
| `in prices` | The object whose keys we want. |
| `prices[product]` | The **value** for that key — with brackets, because the key is in a variable. |

:::mistake Using a dot inside for...in
```js run
const prices = { apple: 1.2, bread: 2.5 };

for (const product in prices) {
  console.log(prices.product); // undefined ❌ looks for a key called "product"
  console.log(prices[product]); // ✅ 1.2, then 2.5
}
```

This is the same rule you learned in [Objects: Grouping Related Data](lesson:objects-intro): when the key is stored in a **variable**, you must use brackets.
:::

**Don't use `for...in` on arrays.** It's made for objects. On an array it gives you the indexes as **strings** (`"0"`, `"1"`…), which leads to bugs like `"0" + 1 === "01"`. For arrays, keep using `for...of` or `forEach`.

:::quiz
What does this print?

```js
const scores = { maya: 92, leo: 78 };
for (const name in scores) {
  console.log(name);
}
```

- [ ] 92 and 78
- [x] maya and leo
- [ ] `{ maya: 92 }` and `{ leo: 78 }`
- [ ] 0 and 1
---
`for...in` loops over the **keys**, so `name` is `"maya"` and then `"leo"`. To get the scores you'd print `scores[name]`.
:::

## Object.keys, values & entries

`for...in` is fine, but modern code often uses three built-in helpers instead. Each one turns an object into an **array** — and arrays you already know how to handle!

| Method | Gives you | Example result |
| --- | --- | --- |
| `Object.keys(obj)` | an array of the keys | `["apple", "bread"]` |
| `Object.values(obj)` | an array of the values | `[1.2, 2.5]` |
| `Object.entries(obj)` | an array of `[key, value]` pairs | `[["apple", 1.2], ["bread", 2.5]]` |

```js run
const prices = { apple: 1.2, bread: 2.5, milk: 0.99 };

console.log(Object.keys(prices)); // ["apple", "bread", "milk"]
console.log(Object.values(prices)); // [1.2, 2.5, 0.99]
console.log(Object.entries(prices)); // [["apple", 1.2], ["bread", 2.5], ["milk", 0.99]]

console.log(Object.keys(prices).length); // 3
```

That last line is the standard way to ask "how many properties does this object have?" — objects don't have a `.length` of their own.

Because you get real arrays back, **all your array methods work**:

```js run
const prices = { apple: 1.2, bread: 2.5, milk: 0.99 };

const total = Object.values(prices).reduce((sum, price) => sum + price, 0);
console.log(total); // 4.69

const pricey = Object.keys(prices).filter((product) => prices[product] > 1);
console.log(pricey); // ["apple", "bread"]

for (const entry of Object.entries(prices)) {
  console.log(entry[0] + ": $" + entry[1]);
}
// apple: $1.2
// bread: $2.5
// milk: $0.99
```

With `Object.entries`, each item is a small array: `entry[0]` is the key and `entry[1]` is the value. (In the [Destructuring](lesson:destructuring) lesson you'll learn a neater way to write this: `for (const [product, price] of Object.entries(prices))`.)

:::tip Which loop should I use?
- Need only the values (like a total)? → `Object.values(obj)`
- Need only the keys? → `Object.keys(obj)`
- Need both? → `Object.entries(obj)` with `for...of`, or `for...in`
- Need a count? → `Object.keys(obj).length`
:::

**What order do the keys come in?** The order they were added — with one exception: keys that look like whole numbers (`"1"`, `"20"`) always come first, sorted from small to big. Most of the time you won't notice, but don't write code that depends on key order.

:::quiz
`const stock = { pens: 12, books: 0, mugs: 5 };` — what does `Object.values(stock).filter((n) => n > 0).length` give?

- [ ] 3
- [x] 2
- [ ] 17
- [ ] `["pens", "mugs"]`
---
`Object.values(stock)` is `[12, 0, 5]`. Filtering for `n > 0` keeps `[12, 5]`, and its `.length` is `2`. Note that `filter` works on the **values** here, so you'd never get the names back.
:::

## Counting things with an object

Here's one of the most useful patterns in all of programming: using an object as a **tally sheet**. The keys are the things you're counting, the values are how many times you've seen them. This is often called a **frequency map** (or a "count map").

Let's count lunch votes:

```js run
const votes = ["pizza", "tacos", "pizza", "sushi", "pizza", "tacos"];
const counts = {};

for (const food of votes) {
  if (counts[food] === undefined) {
    counts[food] = 1; // first time we see it
  } else {
    counts[food] = counts[food] + 1; // seen before: add one
  }
}

console.log(counts); // { pizza: 3, tacos: 2, sushi: 1 }
```

Let's trace the loop and watch the object grow:

| Round | `food` | Seen before? | `counts` after this round |
| --- | --- | --- | --- |
| 1 | `"pizza"` | no | `{ pizza: 1 }` |
| 2 | `"tacos"` | no | `{ pizza: 1, tacos: 1 }` |
| 3 | `"pizza"` | yes | `{ pizza: 2, tacos: 1 }` |
| 4 | `"sushi"` | no | `{ pizza: 2, tacos: 1, sushi: 1 }` |
| 5 | `"pizza"` | yes | `{ pizza: 3, tacos: 1, sushi: 1 }` |
| 6 | `"tacos"` | yes | `{ pizza: 3, tacos: 2, sushi: 1 }` |

### The one-line version

Developers usually shorten the `if/else` into a single line:

```js run
const text = "banana";
const letters = {};

for (const letter of text) {
  letters[letter] = (letters[letter] || 0) + 1;
}

console.log(letters); // { b: 1, a: 3, n: 2 }
```

`letters[letter] || 0` means "the current count, or `0` if there isn't one yet" (a missing key gives `undefined`, which is falsy, so `||` picks `0`). Then we add 1 and store it back.

:::realworld
Frequency maps are everywhere:

- **YouTube Analytics** counts views per country: `{ US: 5230, IN: 3120, BR: 870 }`.
- A **word cloud** counts how often each word appears in a text.
- An **online shop** counts how many of each product are in your cart.
- **Polls** in WhatsApp groups or Slack count votes per option.
- Spell-checkers and search engines count letters and words to find patterns.
:::

:::quiz
What's in `tally` at the end?

```js
const colors = ["red", "blue", "red"];
const tally = {};
for (const color of colors) {
  tally[color] = (tally[color] || 0) + 1;
}
```

- [ ] `{ red: 1, blue: 1 }`
- [ ] `{ color: 3 }`
- [x] `{ red: 2, blue: 1 }`
- [ ] `["red", "blue", "red"]`
---
Each color becomes a key. `"red"` is seen twice, `"blue"` once, so you get `{ red: 2, blue: 1 }`. Watch out for the tempting wrong answer `{ color: 3 }` — that's what you'd get with `tally.color` instead of `tally[color]`.
:::

## Building objects with Object.fromEntries

`Object.entries` turns an object into `[key, value]` pairs. `Object.fromEntries` does the **opposite**: it turns a list of pairs back into an object.

```js run
const pairs = [["width", 300], ["height", 200]];
const size = Object.fromEntries(pairs);
console.log(size); // { width: 300, height: 200 }
```

On its own that's handy. Combined with `Object.entries`, it unlocks a powerful trick: **transforming a whole object** with array methods.

1. `Object.entries(obj)` → turn the object into an array of pairs
2. `.map(...)` or `.filter(...)` → change or remove pairs
3. `Object.fromEntries(...)` → turn it back into an object

```js run
const prices = { shirt: 20, hat: 12, socks: 5 };

// Double every price
const doubled = Object.fromEntries(
  Object.entries(prices).map((entry) => [entry[0], entry[1] * 2])
);
console.log(doubled); // { shirt: 40, hat: 24, socks: 10 }

// Keep only items that cost at least 10
const expensive = Object.fromEntries(
  Object.entries(prices).filter((entry) => entry[1] >= 10)
);
console.log(expensive); // { shirt: 20, hat: 12 }

console.log(prices); // { shirt: 20, hat: 12, socks: 5 } (unchanged)
```

Notice that `prices` itself didn't change — we built **new** objects. Making new data instead of changing the old data is a habit that prevents a lot of bugs (more on that in [Values vs References](lesson:values-vs-references)).

:::try
Change the `map` so that it adds `"$"` in front of every price, giving `{ shirt: "$20", hat: "$12", socks: "$5" }`. Hint: the new value is `"$" + entry[1]`.
:::

## Practice time

Time to loop! Use whichever loop you like best — `for...in`, `Object.keys/values/entries` — as long as the tests go green ✅.

:::exercise Add it all up
Write a function `sumValues(obj)` that returns the **sum of all the values** in an object of numbers. An empty object should give `0`.

Examples:
- `sumValues({ mon: 2, tue: 5, wed: 3 })` → `10`
- `sumValues({})` → `0`

```js starter
function sumValues(obj) {
  // your code here
}
```

```js solution
function sumValues(obj) {
  return Object.values(obj).reduce((sum, value) => sum + value, 0);
}
```

```js tests
test("sumValues({ mon: 2, tue: 5, wed: 3 }) returns 10", () => {
  expect(sumValues({ mon: 2, tue: 5, wed: 3 })).toBe(10);
});
test("sumValues({ rent: 800 }) returns 800", () => {
  expect(sumValues({ rent: 800 })).toBe(800);
});
test("sumValues({}) returns 0", () => {
  expect(sumValues({})).toBe(0);
});
test("works with negative numbers", () => {
  expect(sumValues({ a: 10, b: -4 })).toBe(6);
});
```

hint: `Object.values(obj)` gives you an array of just the numbers.
hint: Add them up with `reduce` (starting at `0`) or with a `for...of` loop and a `total` variable.
:::

:::exercise Letter counter
Write a function `countLetters(word)` that returns an object counting how many times each character appears in `word`.

Examples:
- `countLetters("hello")` → `{ h: 1, e: 1, l: 2, o: 1 }`
- `countLetters("")` → `{}`

```js starter
function countLetters(word) {
  // your code here
}
```

```js solution
function countLetters(word) {
  const counts = {};
  for (const letter of word) {
    counts[letter] = (counts[letter] || 0) + 1;
  }
  return counts;
}
```

```js tests
test("countLetters('hello') returns { h: 1, e: 1, l: 2, o: 1 }", () => {
  expect(countLetters("hello")).toEqual({ h: 1, e: 1, l: 2, o: 1 });
});
test("countLetters('aaa') returns { a: 3 }", () => {
  expect(countLetters("aaa")).toEqual({ a: 3 });
});
test("countLetters('') returns an empty object", () => {
  expect(countLetters("")).toEqual({});
});
test("returns a fresh object on every call", () => {
  countLetters("abc");
  expect(countLetters("zz")).toEqual({ z: 2 });
});
```

hint: Start with an empty object `const counts = {};` **inside** the function.
hint: Loop over the characters with `for (const letter of word)`.
hint: `counts[letter] = (counts[letter] || 0) + 1;` — then `return counts;` after the loop.
:::

:::exercise Half-price sale
Write a function `applyDiscount(prices, percent)` that returns a **new** object with the same keys, where every price is reduced by `percent` percent. The original object must **not** change.

Examples:
- `applyDiscount({ shirt: 20, hat: 10 }, 50)` → `{ shirt: 10, hat: 5 }`
- `applyDiscount({ book: 40 }, 25)` → `{ book: 30 }`

A price reduced by `percent` is: `price - price * percent / 100`.

```js starter
function applyDiscount(prices, percent) {
  // your code here
}
```

```js solution
function applyDiscount(prices, percent) {
  return Object.fromEntries(
    Object.entries(prices).map((entry) => [entry[0], entry[1] - (entry[1] * percent) / 100])
  );
}
```

```js tests
test("applyDiscount({ shirt: 20, hat: 10 }, 50) returns { shirt: 10, hat: 5 }", () => {
  expect(applyDiscount({ shirt: 20, hat: 10 }, 50)).toEqual({ shirt: 10, hat: 5 });
});
test("applyDiscount({ book: 40 }, 25) returns { book: 30 }", () => {
  expect(applyDiscount({ book: 40 }, 25)).toEqual({ book: 30 });
});
test("a 0% discount keeps the prices the same", () => {
  expect(applyDiscount({ pen: 3 }, 0)).toEqual({ pen: 3 });
});
test("does not change the original object", () => {
  const original = { lamp: 50, rug: 80 };
  applyDiscount(original, 50);
  expect(original).toEqual({ lamp: 50, rug: 80 });
});
```

hint: Either loop with `for...in` and fill a **new** empty object, or use `Object.entries` → `map` → `Object.fromEntries`.
hint: In a `for...in` loop: `result[item] = prices[item] - prices[item] * percent / 100;`
hint: Never write into `prices` itself — build and return a separate object.
:::

## Recap

You can now walk through any object, turn it into arrays, count things and build new objects. That's a big chunk of everyday data work!

:::summary
- `for (const key in obj) { ... }` loops over an object's keys; get each value with `obj[key]` (brackets!).
- `Object.keys(obj)` → array of keys; `Object.values(obj)` → array of values; `Object.entries(obj)` → array of `[key, value]` pairs.
- `Object.keys(obj).length` tells you how many properties an object has.
- Because those helpers return arrays, you can use `map`, `filter`, `reduce` and `for...of` on them.
- Counting pattern (frequency map): `counts[item] = (counts[item] || 0) + 1;`
- `Object.fromEntries(pairs)` builds an object from `[key, value]` pairs — use `entries → map/filter → fromEntries` to transform an object.
- Don't use `for...in` on arrays; use `for...of` or `forEach` instead.
:::

:::glossary
- **for...in**: A loop that goes through the keys of an object, one key per round.
- **Entry**: A `[key, value]` pair that represents one property, as returned by `Object.entries`.
- **Frequency map**: An object used as a tally sheet, where each key is a thing and each value is how many times it appeared.
:::

Next up: [Arrays of Objects](lesson:arrays-of-objects) — the shape almost all real-world data comes in, and how to search, sort and total it.
