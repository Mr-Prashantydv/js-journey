---
id: modern-shortcuts
title: Handy Modern Shortcuts
subtitle: Small syntax upgrades that make everyday code shorter and clearer
minutes: 25
---

JavaScript gets a new edition **every year**, and each one adds a few small conveniences. None of them let you do something that was impossible before — but they turn three clumsy lines into one clear line. That's why modern codebases are full of them, and why you need to *recognize* them even when you're reading someone else's code. In this lesson you'll collect the most useful ones into your toolbox — some brand new, some you've already met — so that the code you write looks like the code professionals write today.

:::goals
- Write objects faster with shorthand properties and computed property names
- Use the logical assignment operators `||=`, `&&=` and `??=`
- Make big numbers readable with numeric separators (`1_000_000`)
- Change arrays without mutating them using `toSorted`, `toReversed`, `toSpliced` and `with`
- Group a list into categories with `Object.groupBy`
:::

## Small shortcuts, big difference

Here's the same function written twice: once in an older style, once with modern shortcuts.

```js
// Older style
function makeOrder(customer, items) {
  const sorted = items.slice().sort(function (a, b) {
    return a.price - b.price;
  });
  return { customer: customer, items: sorted, priciest: sorted[sorted.length - 1] };
}

// Modern style
function makeOrder(customer, items) {
  const sorted = items.toSorted((a, b) => a.price - b.price);
  return { customer, items: sorted, priciest: sorted.at(-1) };
}
```

Both do exactly the same thing. The modern one is shorter, and once you know the shortcuts, it's also *easier* to read: less noise, more meaning.

:::analogy
These shortcuts are like **keyboard shortcuts** on your computer. You can copy and paste using the menus — but <kbd>Ctrl</kbd> + <kbd>C</kbd> and <kbd>Ctrl</kbd> + <kbd>V</kbd> are faster, and everyone who uses a computer a lot knows them. Nothing new becomes *possible*, but everything gets quicker. And if you watch someone else work, you need to know the shortcuts to follow what they're doing.
:::

Where do new features come from? A committee called **TC39** — people from browser makers and big tech companies — agrees on new JavaScript features every year. They're published as editions named by year: ES2015, ES2016, ES2017… and a new one every year since. Modern browsers add them quickly, so everything in this lesson works in every up-to-date browser.

## Object shortcuts: shorthand & computed keys

### Shorthand properties

Very often you build an object from variables that have **the same names** as the keys. Instead of `name: name`, write the name once:

```js run
const name = "Maya";
const age = 28;

const oldWay = { name: name, age: age };
const newWay = { name, age };

console.log(newWay); // { name: "Maya", age: 28 }
```

This shines when a function returns several values at once:

```js run
function getStats(scores) {
  const total = scores.reduce((sum, score) => sum + score, 0);
  const average = total / scores.length;
  return { total, average, count: scores.length };
}

console.log(getStats([80, 90, 100])); // { total: 270, average: 90, count: 3 }
```

You can mix shorthand (`total`) with normal properties (`count: scores.length`) freely. You already know the sister shortcut for **methods** — `greet() { ... }` instead of `greet: function () { ... }`.

### Computed property names

What if the **key itself** is stored in a variable? Put the expression in square brackets inside the object literal: `{ [key]: value }`.

```js run
const field = "email";
const update = { [field]: "maya@mail.com" };
console.log(update); // { email: "maya@mail.com" }

const lang = "es";
const labels = { [`title_${lang}`]: "Hola" };
console.log(labels); // { title_es: "Hola" }
```

It's the object-literal version of `obj[key] = value`. Combined with spread, it gives a classic pattern for updating **one field** of a form without changing the original:

```js run
function updateField(form, field, value) {
  return { ...form, [field]: value };
}

const form = { name: "", email: "" };
console.log(updateField(form, "name", "Maya")); // { name: "Maya", email: "" }
console.log(updateField(form, "email", "m@mail.com")); // { name: "", email: "m@mail.com" }
```

One function handles **every** field of the form. In React apps, this exact line appears in countless sign-up and checkout forms.

:::mistake Forgetting the brackets
```js run
const key = "color";

const wrong = { key: "blue" };
console.log(wrong); // { key: "blue" } ❌ the key is literally "key"

const right = { [key]: "blue" };
console.log(right); // { color: "blue" } ✅ the key is the VALUE of key
```
:::

:::quiz
What does this print?

```js
const city = "Oslo";
const temp = 4;
const prop = "unit";
console.log({ city, temp, [prop]: "C" });
```

- [ ] `{ city: city, temp: temp, prop: "C" }`
- [x] `{ city: "Oslo", temp: 4, unit: "C" }`
- [ ] `{ city: "Oslo", temp: 4, prop: "C" }`
- [ ] `{ Oslo: "Oslo", 4: 4, unit: "C" }`
---
`city` and `temp` are shorthand: keys named after the variables, holding their values. `[prop]` is a computed key, so the key is the **value** of `prop` — `"unit"`.
:::

## Logical assignment: ||=, &&=, ??=

You met `??=` in the [Optional Chaining](lesson:optional-chaining-nullish) lesson. It has two siblings. All three **assign only under a condition**:

| Operator | Long form | Assigns when the current value is… |
| --- | --- | --- |
| `a ||= b` | `a || (a = b)` | **falsy** (`undefined`, `null`, `0`, `""`, `false`, `NaN`) |
| `a &&= b` | `a && (a = b)` | **truthy** (it already has a real value) |
| `a ??= b` | `a ?? (a = b)` | **nullish** (`null` or `undefined`) |

```js run
const profile = { nickname: "", email: "  Maya@Mail.COM ", phone: null, score: 0 };

profile.nickname ||= "Anonymous"; // "" is falsy → replaced
profile.score ??= 100; // 0 is not nullish → kept
profile.email &&= profile.email.trim().toLowerCase(); // has a value → cleaned up
profile.phone &&= profile.phone.trim(); // null → skipped (no crash!)

console.log(profile); // { nickname: "Anonymous", email: "maya@mail.com", phone: null, score: 0 }
```

How to pick:

- `||=` → "give it a value if it's empty-ish" (an empty nickname should become `"Anonymous"`).
- `??=` → "give it a value if it's missing", but keep `0`, `""` and `false`.
- `&&=` → "if it has a value, transform it" — perfect for cleaning up optional fields without crashing on `null`.

:::quiz
`const cart = { coupon: "SAVE10", note: "" };` — after these two lines, what are `cart.coupon` and `cart.note`?

```js
cart.coupon &&= cart.coupon.toLowerCase();
cart.note ||= "No note";
```

- [ ] `"SAVE10"` and `""`
- [ ] `"save10"` and `""`
- [x] `"save10"` and `"No note"`
- [ ] `"SAVE10"` and `"No note"`
---
`coupon` has a value (truthy), so `&&=` assigns the lowercase version: `"save10"`. `note` is `""`, which is falsy, so `||=` replaces it with `"No note"`.
:::

## Readable numbers & quick access

### Numeric separators

Quick: is `1000000000` a million or a billion? Hard to tell! You can put underscores **between digits** to group them. JavaScript ignores them — they're only for human eyes:

```js run
const worldPopulation = 8_100_000_000;
const housePrice = 1_250_000;
const maxUpload = 25_000_000; // bytes

console.log(worldPopulation); // 8100000000
console.log(housePrice / 1_000); // 1250
console.log(maxUpload === 25000000); // true
```

:::warning Only in code, not in text
Separators only work in numbers you **type in your code**. Text that contains underscores doesn't convert: `Number("1_000")` gives `NaN`, and `parseInt("1_000")` gives `1`. Never expect users to type them.
:::

### Two you already know

Two more modern helpers you've met earlier in the course, collected here so your toolbox is complete:

```js run
const steps = ["Order", "Pay", "Ship", "Deliver"];
console.log(steps.at(-1)); // Deliver (last item, no length math)
console.log("hello".at(0)); // h

const slug = "my-first-blog-post";
console.log(slug.replaceAll("-", " ")); // my first blog post
```

- `at(-1)` reads from the end — on arrays and strings — instead of `list[list.length - 1]`.
- `replaceAll` replaces **every** match, where `replace` with a plain string only replaces the first.

## Copy-then-change array methods

Classic array methods like `sort`, `reverse` and `splice` **change the original array**. As you learned in [Values vs References](lesson:values-vs-references), that can cause sneaky bugs when other code shares the array. Modern JavaScript added a "copy" version of each one: it returns a **new** array and leaves the original alone.

| Changes the original ❌ | Returns a changed copy ✅ |
| --- | --- |
| `list.sort(compare)` | `list.toSorted(compare)` |
| `list.reverse()` | `list.toReversed()` |
| `list.splice(start, count, ...items)` | `list.toSpliced(start, count, ...items)` |
| `list[index] = value` | `list.with(index, value)` |

```js run
const queue = ["Chen", "Ana", "Ben"];

console.log(queue.toSorted()); // ["Ana", "Ben", "Chen"]
console.log(queue.toReversed()); // ["Ben", "Ana", "Chen"]
console.log(queue.with(1, "Dev")); // ["Chen", "Dev", "Ben"]
console.log(queue.with(-1, "Eli")); // ["Chen", "Ana", "Eli"]
console.log(queue.toSpliced(0, 1)); // ["Ana", "Ben"]
console.log(queue.toSpliced(1, 0, "Zoe")); // ["Chen", "Zoe", "Ana", "Ben"]

console.log(queue); // ["Chen", "Ana", "Ben"] (never changed)
```

- `with(index, value)` is "replace one item" — and it accepts negative indexes like `at`.
- `toSpliced(start, deleteCount, ...newItems)` takes the same arguments as `splice`: remove some items and/or insert new ones.

:::realworld
These methods are made for **immutable updates** — the style that React, Redux and many other tools rely on. Updating the third song in a playlist becomes `setSongs(songs.with(2, updatedSong))`, and showing a reversed timeline is `posts.toReversed()` — with no risk of scrambling the data that the rest of the app is using.
:::

:::quiz
What does this print?

```js
const ranks = [3, 1, 2];
const sorted = ranks.toSorted((a, b) => a - b);
ranks.reverse();
console.log(sorted, ranks);
```

- [ ] `[1, 2, 3] [3, 2, 1]`
- [x] `[1, 2, 3] [2, 1, 3]`
- [ ] `[3, 2, 1] [3, 2, 1]`
- [ ] `[1, 2, 3] [3, 1, 2]`
---
`toSorted` returns a **new** sorted array `[1, 2, 3]` and leaves `ranks` as `[3, 1, 2]`. Then `ranks.reverse()` reverses `ranks` **itself**, giving `[2, 1, 3]`. `sorted` is a separate array, so it's unaffected.
:::

## Grouping with Object.groupBy

Splitting a list into categories is a very common task: products by department, emails by sender, transactions by month. So far you'd do it by hand: in [Arrays of Objects](lesson:arrays-of-objects) you used `reduce` to *count* products per category, and in the [Optional Chaining](lesson:optional-chaining-nullish) lesson you collected tasks into lists per day with `??=`. Now there's a built-in shortcut that does the grouping for you:

```js
Object.groupBy(list, (item) => groupName)
```

You give it a list and a callback that returns the **name of the group** each item belongs to. You get back an object: one key per group, each holding an array of the items in that group.

```js run
const products = [
  { name: "Apple", type: "fruit", price: 1 },
  { name: "Carrot", type: "vegetable", price: 2 },
  { name: "Banana", type: "fruit", price: 3 },
  { name: "Steak", type: "meat", price: 25 }
];

const byType = Object.groupBy(products, (product) => product.type);

console.log(Object.keys(byType)); // ["fruit", "vegetable", "meat"]
console.log(byType.fruit.map((p) => p.name)); // ["Apple", "Banana"]
console.log(byType.meat.length); // 1

const byBudget = Object.groupBy(products, (p) => (p.price < 10 ? "cheap" : "pricey"));
console.log(byBudget.pricey.map((p) => p.name)); // ["Steak"]
```

The group name can be computed any way you like — a property, a price range, the first letter of a name.

If you print the whole result, the console shows an unusual label:

```js run
const numbers = [1, 2, 3, 4, 5];
const groups = Object.groupBy(numbers, (n) => (n % 2 === 0 ? "even" : "odd"));
console.log(groups); // [Object: null prototype] { odd: [1, 3, 5], even: [2, 4] }
```

`[Object: null prototype]` means the object was created **without** the usual built-in extras like `toString`. That way, a group that happens to be called `"toString"` can't clash with anything. You use it exactly like a normal object: `groups.odd`, `Object.keys(groups)`, `for...in`.

:::note Map.groupBy, and a word on support
There's also `Map.groupBy(list, callback)`, which returns a **Map** instead of an object — handy when the group keys aren't plain words (for example, grouping by an object or a number you want to keep as a number).

Both arrived in 2024. All current browsers support them, but if you ever need to support old browsers, a loop with `??=` (like the `addTask` example from the Optional Chaining lesson) or a `reduce` does the same job.
:::

## A modern makeover

Let's use the whole toolbox at once. Here's a small function from an online shop, written with modern shortcuts:

```js run
function summarizeOrder(customer, items, discount) {
  discount ??= 0;
  const sorted = items.toSorted((a, b) => a.price - b.price);
  const total = items.reduce((sum, item) => sum + item.price, 0) - discount;
  const byCategory = Object.groupBy(items, (item) => item.category);
  return { customer, total, priciest: sorted.at(-1).name, categories: Object.keys(byCategory) };
}

const items = [
  { name: "Mouse", price: 25, category: "tech" },
  { name: "Mug", price: 9, category: "kitchen" },
  { name: "Keyboard", price: 70, category: "tech" }
];

const summary = summarizeOrder("Maya", items);
console.log(summary.total); // 104
console.log(summary.priciest); // Keyboard
console.log(summary.categories); // ["tech", "kitchen"]
console.log(items[0].name); // Mouse (the original order is untouched)
```

Count the shortcuts: `??=` for the default discount, `toSorted` so the caller's array isn't scrambled, `at`, `Object.groupBy`, and shorthand properties (`customer`, `total`) in the returned object.

Here's your cheat table of everything in this lesson (plus friends from earlier lessons):

| Instead of… | Write… |
| --- | --- |
| `{ name: name, age: age }` | `{ name, age }` |
| `const obj = {}; obj[key] = value;` | `const obj = { [key]: value };` |
| `if (!x) { x = y; }` | `x ||= y;` |
| `if (x === null \|\| x === undefined) { x = y; }` | `x ??= y;` |
| `if (x) { x = transform(x); }` | `x &&= transform(x);` |
| `1000000` | `1_000_000` |
| `list[list.length - 1]` | `list.at(-1)` |
| `list.slice().sort(...)` | `list.toSorted(...)` |
| `const copy = list.slice(); copy[2] = item;` | `list.with(2, item)` |
| a `reduce` that builds groups | `Object.groupBy(list, callback)` |
| copying nested data by hand | `structuredClone(data)` |
| `text.split("-").join(" ")` | `text.replaceAll("-", " ")` |

:::realworld
Code linters — tools like **ESLint** that review your code automatically — have rules such as `object-shorthand` and `prefer-object-has-own` that suggest exactly these modern forms. Companies turn those rules on so that a whole team writes code in the same, modern style.
:::

## Practice time

Use the modern shortcuts in each of these — the tests check the results, and the first two also check that you used the shortcut.

:::exercise Update one field
Write a function `setField(form, field, value)` that returns a **new** object: a copy of `form` where the key named by `field` holds `value`. The original `form` must not change. Use **spread** and a **computed property name**.

Examples:
- `setField({ name: "", email: "" }, "name", "Maya")` → `{ name: "Maya", email: "" }`
- `setField({ name: "Maya" }, "city", "Lisbon")` → `{ name: "Maya", city: "Lisbon" }`

```js starter
function setField(form, field, value) {
  // your code here
}
```

```js solution
function setField(form, field, value) {
  return { ...form, [field]: value };
}
```

```js tests
test("setField({ name: '', email: '' }, 'name', 'Maya') returns { name: 'Maya', email: '' }", () => {
  expect(setField({ name: "", email: "" }, "name", "Maya")).toEqual({ name: "Maya", email: "" });
});
test("can add a field that didn't exist yet", () => {
  expect(setField({ name: "Maya" }, "city", "Lisbon")).toEqual({ name: "Maya", city: "Lisbon" });
});
test("does not change the original form", () => {
  const form = { name: "" };
  setField(form, "name", "Leo");
  expect(form).toEqual({ name: "" });
});
test("uses a computed property name [field]", () => {
  expect($code).toMatch(/\[\s*field\s*\]\s*:/);
});
```

hint: Start the new object by spreading the old one: `{ ...form, ... }`.
hint: A computed key is written `[field]: value` inside the object literal.
hint: `return { ...form, [field]: value };`
:::

:::exercise Group by budget
Write a function `groupByBudget(products)` that uses `Object.groupBy` to sort products into three groups by `price`:

- `"budget"` — price **below** 20
- `"standard"` — price from 20 up to (but not including) 100
- `"premium"` — price 100 or more

Return the result of `Object.groupBy` (groups with no products won't appear).

Example:

```js
groupByBudget([
  { name: "Mug", price: 9 },
  { name: "Lamp", price: 45 },
  { name: "Chair", price: 150 },
  { name: "Pen", price: 2 }
]);
// → { budget: [Mug, Pen], standard: [Lamp], premium: [Chair] }  (the product objects)
```

```js starter
function groupByBudget(products) {
  // your code here
}
```

```js solution
function groupByBudget(products) {
  return Object.groupBy(products, (product) => {
    if (product.price < 20) {
      return "budget";
    }
    if (product.price < 100) {
      return "standard";
    }
    return "premium";
  });
}
```

```js tests
test("puts each product in the right group", () => {
  const mug = { name: "Mug", price: 9 };
  const lamp = { name: "Lamp", price: 45 };
  const chair = { name: "Chair", price: 150 };
  const pen = { name: "Pen", price: 2 };
  expect(groupByBudget([mug, lamp, chair, pen])).toEqual({
    budget: [mug, pen],
    standard: [lamp],
    premium: [chair]
  });
});
test("20 counts as standard and 100 counts as premium", () => {
  const result = groupByBudget([{ name: "A", price: 20 }, { name: "B", price: 100 }]);
  expect(result.standard.map((p) => p.name)).toEqual(["A"]);
  expect(result.premium.map((p) => p.name)).toEqual(["B"]);
});
test("groups with no products don't appear", () => {
  expect(Object.keys(groupByBudget([{ name: "Pen", price: 2 }]))).toEqual(["budget"]);
});
test("uses Object.groupBy", () => {
  expect($code).toMatch(/Object\.groupBy/);
});
```

hint: `Object.groupBy(products, (product) => ...)` — the callback must **return the group name** as a string.
hint: Inside the callback, use `if` checks on `product.price` (or a nested ternary) and return `"budget"`, `"standard"` or `"premium"`.
:::

:::exercise Leaderboard
Write a function `topThree(players)` that returns the **names** of the three players with the highest `score`, highest first. If there are fewer than three players, return all of their names. The original `players` array must keep its order.

Example:

```js
topThree([
  { name: "Ana", score: 50 },
  { name: "Ben", score: 90 },
  { name: "Chen", score: 70 },
  { name: "Dev", score: 85 }
]); // → ["Ben", "Dev", "Chen"]
```

```js starter
function topThree(players) {
  // your code here
}
```

```js solution
function topThree(players) {
  return players
    .toSorted((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((player) => player.name);
}
```

```js tests
test("returns the top three names, highest first", () => {
  const players = [
    { name: "Ana", score: 50 },
    { name: "Ben", score: 90 },
    { name: "Chen", score: 70 },
    { name: "Dev", score: 85 }
  ];
  expect(topThree(players)).toEqual(["Ben", "Dev", "Chen"]);
});
test("works with fewer than three players", () => {
  expect(topThree([{ name: "Solo", score: 10 }, { name: "Duo", score: 30 }])).toEqual(["Duo", "Solo"]);
});
test("does not change the order of the original array", () => {
  const players = [{ name: "Low", score: 1 }, { name: "High", score: 99 }];
  topThree(players);
  expect(players[0].name).toBe("Low");
});
```

hint: `toSorted((a, b) => b.score - a.score)` gives a sorted **copy**, highest score first.
hint: `.slice(0, 3)` keeps at most the first three — it's fine if there are fewer.
hint: Finish with `.map((player) => player.name)`.
:::

## Recap

Your code can now look as modern as anything you'll find in a professional codebase. That's the end of the Modern JavaScript module — well done!

:::summary
- Shorthand properties: `{ name, age }` is the same as `{ name: name, age: age }`.
- Computed property names put a variable's value in as a key: `{ [field]: value }` — great with spread: `{ ...form, [field]: value }`.
- `a ||= b` assigns if `a` is falsy; `a &&= b` assigns if `a` is truthy; `a ??= b` assigns if `a` is `null` or `undefined`.
- Numeric separators make big numbers readable: `1_000_000` (only in code, not in strings).
- `toSorted`, `toReversed`, `toSpliced` and `with(index, value)` return changed **copies**; `sort`, `reverse`, `splice` and `list[i] = x` change the original.
- `Object.groupBy(list, (item) => groupName)` returns an object with one array per group; `Map.groupBy` does the same but returns a Map.
- Also in the modern toolbox: `list.at(-1)`, `text.replaceAll(a, b)` and `structuredClone(data)`.
:::

:::glossary
- **Shorthand property**: Writing `{ name }` instead of `{ name: name }` when the key and the variable share a name.
- **Computed property name**: A key written in square brackets inside an object literal, `{ [expr]: value }`, whose name is calculated from an expression.
- **Logical assignment**: The operators `||=`, `&&=` and `??=`, which assign a value only when a condition about the current value is met.
- **Numeric separator**: An underscore between digits, like `1_000_000`, that makes a number easier to read and is ignored by JavaScript.
- **Non-mutating method**: A method that returns a new, changed copy instead of changing the original, like `toSorted`.
:::

Next up: [Hoisting & the Temporal Dead Zone](lesson:hoisting) — what JavaScript does with your code *before* it runs it.
