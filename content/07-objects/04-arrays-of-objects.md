---
id: arrays-of-objects
title: "Arrays of Objects: Real Data"
subtitle: The shape of almost every real app's data
minutes: 25
---

Open Amazon and search for "headphones". You get a **list** of products, and each product has a name, a price, a rating, a picture. Open Spotify: a **list** of songs, each with a title, artist and length. That's the most common data shape in the world: an **array of objects**. In this lesson you'll combine everything you know about arrays and objects to search, transform, total and sort real-looking data — exactly the code that runs behind product pages, dashboards and feeds.

:::goals
- Read and loop over arrays of objects
- Find, filter and transform them with `find`, `filter` and `map`
- Calculate totals and summaries with `reduce`
- Sort them by any property, and chain methods into a data "pipeline"
:::

## Real data is a list of objects

When a web page asks a server for data, the answer usually looks like this:

```js run
const products = [
  { id: 1, name: "Laptop", price: 999, category: "tech", inStock: true },
  { id: 2, name: "Headphones", price: 199, category: "tech", inStock: false },
  { id: 3, name: "Coffee Mug", price: 12, category: "kitchen", inStock: true },
  { id: 4, name: "Desk Lamp", price: 45, category: "home", inStock: true }
];

console.log(products.length); // 4
console.log(products[0].name); // Laptop
console.log(products[2].price); // 12
console.log(products[products.length - 1].category); // home
```

An array, where every item is an object with the **same keys**. To reach a value you combine both skills: `products[2]` picks the third product (array index), then `.price` reads its price (object property).

:::analogy
Think of a **spreadsheet**. The whole table is the array. Each **row** is one object (one product) — developers often call one such object a **record**. The **column headers** — id, name, price, category — are the keys. "Give me the price in row 3" is `products[2].price`.
:::

Looping is the same as with any array. `for...of` gives you one object per round:

```js run
const songs = [
  { title: "Flowers", artist: "Miley Cyrus", seconds: 200 },
  { title: "As It Was", artist: "Harry Styles", seconds: 167 },
  { title: "Vampire", artist: "Olivia Rodrigo", seconds: 219 }
];

for (const song of songs) {
  console.log(`${song.title} by ${song.artist}`);
}
// Flowers by Miley Cyrus
// As It Was by Harry Styles
// Vampire by Olivia Rodrigo
```

:::realworld
This exact shape powers:

- **Online shops**: an array of product objects, rendered as a grid of cards.
- **Social feeds**: Instagram's feed is an array of post objects (`{ author, imageUrl, likes, caption }`).
- **Messaging**: a WhatsApp chat is an array of message objects (`{ sender, text, sentAt, isRead }`).
- **Dashboards**: rows of orders, users or payments.

In the [JSON](lesson:json) lesson you'll see that data from servers arrives in this shape, written as text.
:::

## Finding things

You already know the array search methods. With objects, the callback looks at a **property** of each item:

```js run
const products = [
  { id: 1, name: "Laptop", price: 999, category: "tech", inStock: true },
  { id: 2, name: "Headphones", price: 199, category: "tech", inStock: false },
  { id: 3, name: "Coffee Mug", price: 12, category: "kitchen", inStock: true },
  { id: 4, name: "Desk Lamp", price: 45, category: "home", inStock: true }
];

// find: the FIRST matching object (or undefined)
const mug = products.find((product) => product.id === 3);
console.log(mug.name); // Coffee Mug

// filter: ALL matching objects, as a new array
const techItems = products.filter((product) => product.category === "tech");
console.log(techItems.length); // 2

// some / every: true or false
console.log(products.some((product) => product.price > 500)); // true
console.log(products.every((product) => product.inStock)); // false

// findIndex: the position of the first match
console.log(products.findIndex((product) => product.name === "Desk Lamp")); // 3
```

`find` with an `id` is extremely common: when you open a product page like `/products/3`, the app grabs the `3` and runs something very close to `products.find((p) => p.id === 3)`.

**`find` or `filter`?**

- Looking for **one** specific thing (by id, by email)? → `find` gives you the object itself.
- Looking for **all** things that match (all tech products, all unread messages)? → `filter` gives you an array, even if it only has one item — or none.

:::quiz
Using the `products` array above, what does `products.find((p) => p.price > 2000)` return?

- [ ] An empty array `[]`
- [x] `undefined`
- [ ] `false`
- [ ] An error
---
`find` returns the first matching **object**, and if nothing matches it returns `undefined`. It's `filter` that gives an empty array `[]` when nothing matches. So be careful: `products.find(...).name` would crash if nothing was found!
:::

## Transforming with map

`map` creates a new array by transforming each object. Two very common uses:

**1. Pull out one property** (a list of names, a list of ids):

```js run
const users = [
  { id: 1, name: "Maya", email: "maya@mail.com", age: 28 },
  { id: 2, name: "Leo", email: "leo@mail.com", age: 34 },
  { id: 3, name: "Aisha", email: "aisha@mail.com", age: 22 }
];

const names = users.map((user) => user.name);
console.log(names); // ["Maya", "Leo", "Aisha"]

const ages = users.map((user) => user.age);
console.log(ages); // [28, 34, 22]
```

**2. Build a new object for each item** — for example, only the info a "user card" on screen needs:

```js run
const users = [
  { id: 1, name: "Maya", email: "maya@mail.com", age: 28 },
  { id: 2, name: "Leo", email: "leo@mail.com", age: 34 }
];

const cards = users.map((user) => ({
  title: user.name.toUpperCase(),
  subtitle: `Age ${user.age}`
}));

console.log(cards[0]); // { title: "MAYA", subtitle: "Age 28" }
console.log(cards[1]); // { title: "LEO", subtitle: "Age 34" }
```

:::mistake Returning an object from an arrow without ( )
```js run
const users = [{ name: "Maya" }, { name: "Leo" }];

const wrong = users.map((user) => { name: user.name });
console.log(wrong); // [undefined, undefined] ❌

const right = users.map((user) => ({ name: user.name }));
console.log(right); // [{ name: "Maya" }, { name: "Leo" }] ✅
```

Without parentheses, JavaScript reads `{ ... }` as the **body** of the function, not as an object — and that body returns nothing. Wrap the object in `( )` to return it. (You met this rule in [Arrow Functions](lesson:arrow-functions); this is where it bites most often.)
:::

:::quiz
What does this give?

```js
const orders = [
  { id: 101, total: 25 },
  { id: 102, total: 40 }
];
const ids = orders.map((order) => order.id);
```

- [x] `[101, 102]`
- [ ] `[{ id: 101 }, { id: 102 }]`
- [ ] `101`
- [ ] `[25, 40]`
---
The callback returns `order.id` for each order, so `map` collects those numbers into a new array: `[101, 102]`. To get objects back, the callback would have to return objects.
:::

## Totals and summaries with reduce

`reduce` boils the whole list down to **one** value — perfect for totals. Here's a shopping cart where each item has a price and a quantity:

```js run
const cart = [
  { name: "T-shirt", price: 15, quantity: 2 },
  { name: "Jeans", price: 40, quantity: 1 },
  { name: "Socks", price: 5, quantity: 3 }
];

const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
console.log(total); // 85

const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
console.log(itemCount); // 6
```

Let's trace the `total`:

| Round | `item` | `item.price * item.quantity` | `sum` before | `sum` after |
| --- | --- | --- | --- | --- |
| 1 | T-shirt | 15 × 2 = 30 | 0 | 30 |
| 2 | Jeans | 40 × 1 = 40 | 30 | 70 |
| 3 | Socks | 5 × 3 = 15 | 70 | 85 |

`reduce` can also build an **object** — like the counting pattern from the last lesson. How many products are in each category?

```js run
const products = [
  { name: "Laptop", category: "tech" },
  { name: "Headphones", category: "tech" },
  { name: "Coffee Mug", category: "kitchen" },
  { name: "Desk Lamp", category: "home" }
];

const perCategory = products.reduce((counts, product) => {
  counts[product.category] = (counts[product.category] || 0) + 1;
  return counts;
}, {});

console.log(perCategory); // { tech: 2, kitchen: 1, home: 1 }
```

The starting value is an empty object `{}`, and every round adds to it. Don't forget to `return counts` at the end of the callback — it becomes the accumulator for the next round.

:::quiz
`const orders = [{ total: 20 }, { total: 35 }, { total: 5 }];` — which line gives the sum of all totals, `60`?

- [ ] `orders.reduce((sum, order) => sum + order, 0)`
- [x] `orders.reduce((sum, order) => sum + order.total, 0)`
- [ ] `orders.reduce((sum, order) => order.total, 0)`
- [ ] `orders.map((order) => order.total)`
---
Each round must add **the order's total** to the running sum: `sum + order.total`. The first option adds the whole object (giving nonsense text like `"0[object Object]..."`), the third forgets to add to `sum`, and `map` gives an array `[20, 35, 5]`, not a sum.
:::

## Sorting by a property

To sort objects, give `sort` (or `toSorted`) a compare function that looks at a property:

```js run
const players = [
  { name: "Zoe", score: 88 },
  { name: "Adam", score: 95 },
  { name: "Mia", score: 72 }
];

// Numbers: highest score first (b - a)
const byScore = players.toSorted((a, b) => b.score - a.score);
console.log(byScore.map((p) => p.name)); // ["Adam", "Zoe", "Mia"]

// Text: alphabetical with localeCompare
const byName = players.toSorted((a, b) => a.name.localeCompare(b.name));
console.log(byName.map((p) => p.name)); // ["Adam", "Mia", "Zoe"]

// The original order is untouched
console.log(players.map((p) => p.name)); // ["Zoe", "Adam", "Mia"]
```

:::try
Sort the `players` by score from **lowest** to highest and print their names. Then add a fourth player `{ name: "Ben", score: 95 }` and see where Ben ends up compared to Adam.
:::

Quick reminder of the rules:

| You want | Compare function |
| --- | --- |
| Numbers, smallest first | `(a, b) => a.price - b.price` |
| Numbers, biggest first | `(a, b) => b.price - a.price` |
| Text, A → Z | `(a, b) => a.name.localeCompare(b.name)` |
| Text, Z → A | `(a, b) => b.name.localeCompare(a.name)` |

:::warning sort changes the original array
`players.sort(...)` rearranges `players` itself. In real apps that can silently change data that other parts of the screen are using. Prefer `toSorted(...)`, which returns a **new** sorted array and leaves the original alone.
:::

## Putting it together: a data pipeline

The real power comes from **chaining**: each method hands its result to the next one, like stations on a factory line. Here's what a shop's "In stock, cheapest first" view does:

```js run
const products = [
  { id: 1, name: "Laptop", price: 999, inStock: true },
  { id: 2, name: "Headphones", price: 199, inStock: false },
  { id: 3, name: "Coffee Mug", price: 12, inStock: true },
  { id: 4, name: "Desk Lamp", price: 45, inStock: true }
];

const labels = products
  .filter((product) => product.inStock) // 1. only what we can sell
  .toSorted((a, b) => a.price - b.price) // 2. cheapest first
  .map((product) => `${product.name} - $${product.price}`); // 3. text for the screen

console.log(labels); // ["Coffee Mug - $12", "Desk Lamp - $45", "Laptop - $999"]
```

Putting each step on its own line, starting with the dot, makes a chain clear to read — and quick to change. Want only the two cheapest? Add `.slice(0, 2)` before `map`.

:::realworld
When you tick "Prime only", choose "Price: Low to High" and type "lamp" on Amazon, the page is running a pipeline very much like this one: `filter` for the checkboxes and search text, `sort` for the dropdown, `map` to turn data into product cards. Change a filter → run the pipeline again → show the new list.
:::

When you build pipelines like this, there's one trap to watch out for.

:::mistake Changing the original objects inside map
```js run
const products = [
  { name: "Laptop", price: 1000 },
  { name: "Mouse", price: 20 }
];

const onSale = products.map((product) => {
  product.price = product.price * 0.9; // ❌ edits the ORIGINAL object
  return product;
});

console.log(products[0].price); // 900 😱 the "full price" list changed too!
```

`map` gives you a new **array**, but the objects inside are the very same objects. Changing `product.price` changes the original. Instead, return a **new** object:

```js
const onSale = products.map((product) => ({ name: product.name, price: product.price * 0.9 }));
```

Why this happens is the topic of [Values vs References](lesson:values-vs-references), and the [Spread](lesson:spread-rest) lesson gives you a shortcut for copying objects.
:::

## Practice time

Real data, real tasks. Each of these is something you'd genuinely write at work.

:::exercise Just the names
Write a function `getNames(users)` that returns an array of all the users' names, in the same order.

Example: `getNames([{ name: "Maya", age: 28 }, { name: "Leo", age: 34 }])` → `["Maya", "Leo"]`

```js starter
function getNames(users) {
  // your code here
}
```

```js solution
function getNames(users) {
  return users.map((user) => user.name);
}
```

```js tests
test("getNames returns ['Maya', 'Leo']", () => {
  expect(getNames([{ name: "Maya", age: 28 }, { name: "Leo", age: 34 }])).toEqual(["Maya", "Leo"]);
});
test("works with three users", () => {
  expect(getNames([{ name: "A" }, { name: "B" }, { name: "C" }])).toEqual(["A", "B", "C"]);
});
test("an empty list gives an empty array", () => {
  expect(getNames([])).toEqual([]);
});
```

hint: You want one new value for every item — that's a job for `map`.
hint: `return users.map((user) => user.name);`
:::

:::exercise Cart total
Write a function `cartTotal(cart)` that returns the total price of a cart. Each item has a `price` and a `quantity`. An empty cart costs `0`.

Example:

```js
cartTotal([
  { name: "Pen", price: 2, quantity: 5 },
  { name: "Notebook", price: 6, quantity: 2 }
]); // → 22
```

```js starter
function cartTotal(cart) {
  // your code here
}
```

```js solution
function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
```

```js tests
test("pens and notebooks cost 22", () => {
  expect(cartTotal([
    { name: "Pen", price: 2, quantity: 5 },
    { name: "Notebook", price: 6, quantity: 2 }
  ])).toBe(22);
});
test("one item with quantity 1 costs its price", () => {
  expect(cartTotal([{ name: "Lamp", price: 45, quantity: 1 }])).toBe(45);
});
test("an empty cart costs 0", () => {
  expect(cartTotal([])).toBe(0);
});
test("multiplies price by quantity", () => {
  expect(cartTotal([{ name: "Socks", price: 5, quantity: 3 }])).toBe(15);
});
```

hint: Use `reduce` with a starting value of `0`.
hint: In each round, add `item.price * item.quantity` to the running sum.
:::

:::exercise Top-rated movies
Write a function `topRated(movies, minRating)` that returns an array of **titles** of the movies whose `rating` is **at least** `minRating`, ordered from **highest rating to lowest**. Don't change the original `movies` array.

Example:

```js
const movies = [
  { title: "Up", rating: 8.3 },
  { title: "Cars 2", rating: 6.2 },
  { title: "Coco", rating: 8.4 },
  { title: "Brave", rating: 7.1 }
];
topRated(movies, 7); // → ["Coco", "Up", "Brave"]
```

```js starter
function topRated(movies, minRating) {
  // your code here
}
```

```js solution
function topRated(movies, minRating) {
  return movies
    .filter((movie) => movie.rating >= minRating)
    .toSorted((a, b) => b.rating - a.rating)
    .map((movie) => movie.title);
}
```

```js tests
test("topRated(movies, 7) returns ['Coco', 'Up', 'Brave']", () => {
  const movies = [
    { title: "Up", rating: 8.3 },
    { title: "Cars 2", rating: 6.2 },
    { title: "Coco", rating: 8.4 },
    { title: "Brave", rating: 7.1 }
  ];
  expect(topRated(movies, 7)).toEqual(["Coco", "Up", "Brave"]);
});
test("includes movies exactly at the minimum rating", () => {
  const movies = [{ title: "A", rating: 7 }, { title: "B", rating: 6.9 }];
  expect(topRated(movies, 7)).toEqual(["A"]);
});
test("returns an empty array when nothing is good enough", () => {
  expect(topRated([{ title: "Meh", rating: 4 }], 9)).toEqual([]);
});
test("does not change the order of the original array", () => {
  const movies = [{ title: "Low", rating: 5 }, { title: "High", rating: 9 }];
  topRated(movies, 1);
  expect(movies[0].title).toBe("Low");
});
```

hint: Three steps: `filter` the good ones → sort them → `map` to titles.
hint: Highest first means the compare function is `(a, b) => b.rating - a.rating`.
hint: Use `toSorted` (or sort the array that `filter` returned) so the original `movies` keeps its order.
:::

## Recap

You can now handle data the way real apps do. Almost every feature you build from here — lists, search, filters, totals — is some mix of these moves.

:::summary
- Real-world data is usually an **array of objects**: `[{ id: 1, name: "Laptop" }, ...]`. Reach values with `list[index].property`.
- `find((item) => item.id === 3)` returns the first matching object or `undefined`; `filter` returns an array of all matches.
- `map((item) => item.name)` pulls out one property; `map((item) => ({ ... }))` builds new objects — wrap them in `( )`.
- `reduce((sum, item) => sum + item.price * item.quantity, 0)` totals a list; it can also build an object of counts.
- Sort by numbers with `(a, b) => a.price - b.price`, by text with `(a, b) => a.name.localeCompare(b.name)`; prefer `toSorted` to keep the original.
- Chain steps into a pipeline: `list.filter(...).toSorted(...).map(...)`.
- Changing `item.prop` inside `map` changes the original object — return a new object instead.
:::

:::glossary
- **Array of objects**: A list where every item is an object, usually with the same keys — like rows in a spreadsheet.
- **Data pipeline**: A chain of steps (like `filter` → `sort` → `map`) where each step's result is passed to the next.
- **Record**: One object in a list of data, describing one thing (one user, one product, one order).
:::

Next up: [Destructuring](lesson:destructuring) — unpack values from objects and arrays into variables in a single line.
