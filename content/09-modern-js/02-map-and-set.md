---
id: map-and-set
title: Map & Set
subtitle: Collections built for lookups and unique values
minutes: 25
---

Objects and arrays can do a lot — but there are two everyday jobs they're surprisingly clumsy at. One: looking things up by a key that **isn't** a simple word (a number, a whole user object). Two: keeping a collection where every item appears **only once** — unique tags, unique visitors, "have I seen this already?". JavaScript has two built-in collections designed exactly for these jobs: **Map** and **Set**. They're small, fast, and once you know them you'll reach for them all the time.

:::goals
- Store and look up key/value pairs with a `Map` (`set`, `get`, `has`, `delete`, `size`)
- Use any type of value — even objects — as a Map key, and loop over a Map
- Keep unique values with a `Set`, and remove duplicates from an array in one line
- Choose between Map and object, and between Set and array
:::

## Why Map and Set?

You've been using plain objects as "dictionaries" — for counting words, storing prices, and so on. That works well when the keys are simple words. But objects have a quirk: **every key is turned into a string**.

```js run
const seats = {};
seats[1] = "Maya";
seats["1"] = "Leo"; // overwrites seat 1: the number 1 became the string "1"
console.log(seats); // { "1": "Leo" }

const maya = { name: "Maya" };
const leo = { name: "Leo" };
const lastSeen = {};
lastSeen[maya] = "5 minutes ago";
lastSeen[leo] = "yesterday"; // overwrites Maya's entry!
console.log(Object.keys(lastSeen)); // ["[object Object]"]
```

When you use an object as a key, JavaScript turns it into the text `"[object Object]"` — so **every** object becomes the same key. Maya's entry got silently overwritten.

Arrays have their own clumsy spot: they happily store duplicates. If you want a list of **unique** tags or visitors, you have to check `includes` before every `push`.

:::analogy
- A **Map** is like a coat check at a theatre. You hand over a coat and get a ticket; later, the ticket gets you exactly that coat back. The ticket (the key) can be **anything** — a number, a word, even an object — and it's never confused with a different one.
- A **Set** is like the **guest list** for a party. Every name appears once. Adding someone who's already on the list changes nothing, and the main question you ask is: "Is this person on the list?"
:::

## Map basics

Create a Map with `new Map()`, then use its methods:

```js run
const prices = new Map();

prices.set("apple", 1.2);
prices.set("bread", 2.5);
prices.set("milk", 0.99);

console.log(prices.get("apple")); // 1.2
console.log(prices.get("pizza")); // undefined (no such key)
console.log(prices.has("bread")); // true
console.log(prices.size); // 3

prices.set("apple", 1.5); // an existing key: the value is replaced
prices.delete("milk");

console.log(prices); // Map(2) { "apple" => 1.5, "bread" => 2.5 }
```

| Method / property | What it does |
| --- | --- |
| `map.set(key, value)` | Add or update an entry. Returns the map, so calls can be chained. |
| `map.get(key)` | Read the value for `key` (`undefined` if missing). |
| `map.has(key)` | `true` or `false` — is there an entry for `key`? |
| `map.delete(key)` | Remove an entry. |
| `map.size` | How many entries (a property, **no** parentheses). |
| `map.clear()` | Remove everything. |

The console shows a Map as `Map(2) { "apple" => 1.5, ... }`: the number is the size, and `=>` points from each key to its value.

You can also create a Map that's already filled, by passing an array of `[key, value]` pairs — the same shape `Object.entries` gives you:

```js run
const scores = new Map([
  ["Maya", 92],
  ["Leo", 78]
]);

console.log(scores.get("Maya")); // 92

const cart = new Map().set("apples", 3).set("pears", 2);
console.log(cart.size); // 2
```

:::quiz
What does this print?

```js
const stock = new Map([["pens", 10], ["mugs", 4]]);
stock.set("pens", 8);
console.log(stock.size, stock.get("pens"));
```

- [ ] 3 10
- [ ] 3 8
- [x] 2 8
- [ ] 2 10
---
`set` with a key that already exists **replaces** its value instead of adding a new entry. So there are still 2 entries, and `"pens"` now holds `8`.
:::

## Keys of any type

In a Map, keys keep their **real type**. The number `1` and the string `"1"` are different keys — and objects work as keys too:

```js run
const seats = new Map();
seats.set(1, "Maya");
seats.set("1", "Leo");
console.log(seats.get(1)); // Maya
console.log(seats.get("1")); // Leo
console.log(seats.size); // 2

const maya = { name: "Maya" };
const leo = { name: "Leo" };
const lastSeen = new Map();
lastSeen.set(maya, "5 minutes ago");
lastSeen.set(leo, "yesterday");

console.log(lastSeen.get(maya)); // 5 minutes ago
console.log(lastSeen.get(leo)); // yesterday
```

Being able to attach information **to an object** without changing the object itself is very useful — for example, remembering when each user was last online, or caching a result for each item on screen.

Object keys are matched by **reference** (remember [Values vs References](lesson:values-vs-references)): `lastSeen.get(maya)` works because it's the same object, but `lastSeen.get({ name: "Maya" })` gives `undefined` — that's a brand-new, different object that only looks the same.

:::mistake Using brackets or dots on a Map
```js run
const scores = new Map();

scores["maya"] = 92; // ❌ sets an ordinary property, not a Map entry
console.log(scores.get("maya")); // undefined
console.log(scores.size); // 0

scores.set("maya", 92); // ✅
console.log(scores.get("maya")); // 92
console.log(scores.size); // 1
```

A Map is still an object, so JavaScript lets you stick properties onto it with `[ ]` or `.` — but those aren't Map entries. Always go through `set`, `get`, `has` and `delete`.
:::

## Looping over a Map

A Map remembers the **order** in which entries were added, and there are several ways to loop over it:

```js run
const stock = new Map([
  ["apples", 12],
  ["pears", 0],
  ["plums", 7]
]);

for (const [fruit, count] of stock) {
  console.log(`${fruit}: ${count}`);
}
// apples: 12
// pears: 0
// plums: 7

stock.forEach((count, fruit) => {
  if (count === 0) {
    console.log(`Sold out: ${fruit}`);
  }
});
// Sold out: pears

console.log([...stock.keys()]); // ["apples", "pears", "plums"]
console.log([...stock.values()]); // [12, 0, 7]
```

- `for...of` on a Map gives you `[key, value]` pairs — destructure them right in the loop.
- `forEach` passes the **value first**, then the key: `(value, key) => ...`.
- `map.keys()`, `map.values()` and `map.entries()` give you something you can loop over (an *iterator*). To get a real array — so you can use `map`, `filter` and friends — spread it: `[...stock.keys()]`.

Converting between objects and Maps is one line each way:

```js run
const settings = { theme: "dark", fontSize: 16 };

const settingsMap = new Map(Object.entries(settings));
console.log(settingsMap.get("theme")); // dark

const backToObject = Object.fromEntries(settingsMap);
console.log(backToObject); // { theme: "dark", fontSize: 16 }
```

Here's the classic word counter, written with a Map:

```js run
const words = "the cat and the hat".split(" ");
const counts = new Map();

for (const word of words) {
  counts.set(word, (counts.get(word) ?? 0) + 1);
}

console.log(counts); // Map(4) { "the" => 2, "cat" => 1, "and" => 1, "hat" => 1 }
console.log(counts.get("the")); // 2
```

:::quiz
What does this print?

```js
const ages = new Map([["Maya", 28], ["Leo", 34]]);
ages.forEach((a, b) => console.log(a));
```

- [ ] Maya, then Leo
- [x] 28, then 34
- [ ] `["Maya", 28]`, then `["Leo", 34]`
- [ ] An error
---
A Map's `forEach` calls the callback with the **value first** and the key second. The parameter names `a` and `b` don't change that: `a` receives the values `28` and `34`. It's a good reason to use clear names like `(age, name) => ...`.
:::

## Set basics

A **Set** is a collection of **unique values** — no duplicates allowed. Adding a value that's already in the Set does nothing:

```js run
const tags = new Set();

tags.add("javascript");
tags.add("css");
tags.add("javascript"); // already there: ignored

console.log(tags); // Set(2) { "javascript", "css" }
console.log(tags.size); // 2
console.log(tags.has("css")); // true
console.log(tags.has("python")); // false

tags.delete("css");
console.log(tags); // Set(1) { "javascript" }
```

| Method / property | What it does |
| --- | --- |
| `set.add(value)` | Add a value (ignored if it's already there). Returns the set. |
| `set.has(value)` | `true` or `false` — is the value in the set? |
| `set.delete(value)` | Remove a value. |
| `set.size` | How many values. |
| `set.clear()` | Remove everything. |

Sets remember insertion order and work with `for...of` and `forEach`, just like Maps. There's no `get` and no index — you don't ask a Set for "item number 2"; you ask "do you contain this?".

:::realworld
Sets show up whenever "each thing once" matters:

- **Unique visitors**: analytics tools count unique user ids in a Set, so one person refreshing 50 times still counts once.
- **Selected items**: which emails are ticked in Gmail, which photos are selected in Google Photos — `selected.has(id)`, `selected.add(id)`, `selected.delete(id)`.
- **Already seen**: a news feed tracks which post ids it already showed you, so it doesn't show duplicates.
- **Tags and categories**: a blog post's tags shouldn't contain `"travel"` twice.
:::

:::quiz
What is `colors.size` at the end?

```js
const colors = new Set(["red", "blue"]);
colors.add("green");
colors.add("red");
colors.add("Red");
```

- [ ] 3
- [x] 4
- [ ] 5
- [ ] 2
---
The set starts with `"red"` and `"blue"`. Adding `"green"` makes 3. Adding `"red"` again is ignored. But `"Red"` (capital R) is a **different** string, so it's added: 4 values in total.
:::

## Removing duplicates (and other Set tricks)

The most famous Set trick: removing duplicates from an array in one line. `new Set(array)` keeps only the unique values, and spreading it back into `[ ]` turns it into an array again:

```js run
const visitors = ["maya", "leo", "maya", "aisha", "leo"];

const uniqueVisitors = [...new Set(visitors)];
console.log(uniqueVisitors); // ["maya", "leo", "aisha"]
console.log(new Set(visitors).size); // 3 (how many different visitors)

const letters = [...new Set("mississippi")].join("");
console.log(letters); // misp
```

The original order is kept: each value stays where it **first** appeared.

Sets are also great for comparing lists. Finding what two lists have in common:

```js run
const mayaLikes = ["pizza", "sushi", "tacos"];
const leoLikes = new Set(["tacos", "curry", "pizza"]);

const both = mayaLikes.filter((food) => leoLikes.has(food));
console.log(both); // ["pizza", "tacos"]
```

:::tip Why not use includes?
`array.includes(x)` checks the items **one by one**. With 10 items you won't notice; with 100,000 items, checking thousands of times gets slow. `set.has(x)` jumps straight to the answer and stays fast no matter how big the Set is. When you check "is it in there?" a lot, use a Set.
:::

One more thing to keep in mind: how a Set decides whether two values are "the same".

:::warning Objects are compared by reference
A Set decides "same or not" like `===` does. Two objects that merely look alike are **different** values:

```js run
const items = new Set([{ id: 1 }, { id: 1 }]);
console.log(items.size); // 2 — two different objects
```

To get unique objects, use a unique property instead, e.g. a Set of ids: `new Set(users.map((user) => user.id))`.
:::

## Choosing the right collection

Maps and Sets don't replace objects and arrays — each has its strengths:

| Use… | When… |
| --- | --- |
| **Object** | You have a fixed "shape" of named fields (`user.name`, `user.email`), or you need to turn it into JSON. |
| **Map** | Keys are not plain words (numbers, objects), keys are added/removed all the time, or you need `size` and reliable order. |
| **Array** | Order and positions matter, duplicates are allowed, or you need `map`/`filter`/`sort`. |
| **Set** | Every value should appear once, and you mostly ask "is X in here?" |

One thing to know: Maps and Sets **don't turn into JSON** by themselves. Convert them first:

```js run
const scores = new Map([["Maya", 92], ["Leo", 78]]);
const tags = new Set(["js", "css"]);

console.log(JSON.stringify(scores)); // {} ❌ the data is lost
console.log(JSON.stringify(Object.fromEntries(scores))); // {"Maya":92,"Leo":78} ✅
console.log(JSON.stringify([...tags])); // ["js","css"] ✅
```

:::quiz
You're building a feature that remembers which **photos** (objects) a user has selected, and you often check whether a photo is selected. What fits best?

- [ ] A plain object with photos as keys
- [x] A `Set` of selected photos
- [ ] An array, checked with `includes` every time
- [ ] A `Map` from each photo to its index in an array
---
"Is this one selected?" is exactly the question a `Set` answers quickly, and a photo can only be selected once. A plain object would turn every photo into the key `"[object Object]"`; an array works but gets slow with `includes` on large lists and allows accidental duplicates.
:::

## Practice time

Three classic jobs where Map and Set shine.

:::exercise Unique tags
Write a function `uniqueTags(tags)` that returns a new **array** with duplicates removed, keeping the order in which each tag **first** appeared.

Example: `uniqueTags(["js", "css", "js", "html", "css"])` → `["js", "css", "html"]`

```js starter
function uniqueTags(tags) {
  // your code here
}
```

```js solution
function uniqueTags(tags) {
  return [...new Set(tags)];
}
```

```js tests
test("uniqueTags(['js', 'css', 'js', 'html', 'css']) returns ['js', 'css', 'html']", () => {
  expect(uniqueTags(["js", "css", "js", "html", "css"])).toEqual(["js", "css", "html"]);
});
test("returns an array (not a Set)", () => {
  expect(Array.isArray(uniqueTags(["a", "a"]))).toBe(true);
});
test("a list without duplicates stays the same", () => {
  expect(uniqueTags(["travel", "food"])).toEqual(["travel", "food"]);
});
test("an empty list gives an empty array", () => {
  expect(uniqueTags([])).toEqual([]);
});
```

hint: `new Set(tags)` removes the duplicates.
hint: Spread the Set into square brackets to get an array back: `[...new Set(tags)]`.
:::

:::exercise Word counter with a Map
Write a function `countWords(text)` that returns a **Map** from each word to how many times it appears. Treat words case-insensitively (turn the text to lowercase first). Words are separated by single spaces.

Example: `countWords("The cat and the hat")` → `Map(4) { "the" => 2, "cat" => 1, "and" => 1, "hat" => 1 }`

```js starter
function countWords(text) {
  // your code here
}
```

```js solution
function countWords(text) {
  const counts = new Map();
  for (const word of text.toLowerCase().split(" ")) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}
```

```js tests
test("returns a Map", () => {
  expect(countWords("hello world")).toBeInstanceOf(Map);
});
test("counts 'the' twice in 'The cat and the hat'", () => {
  expect(countWords("The cat and the hat").get("the")).toBe(2);
});
test("has one entry per different word", () => {
  expect(countWords("The cat and the hat").size).toBe(4);
});
test("countWords('go go GO stop') gives { go => 3, stop => 1 }", () => {
  expect(countWords("go go GO stop")).toEqual(new Map([["go", 3], ["stop", 1]]));
});
```

hint: Create `const counts = new Map();` and loop over `text.toLowerCase().split(" ")`.
hint: For each word: `counts.set(word, (counts.get(word) ?? 0) + 1);`
hint: Don't forget to `return counts;` after the loop.
:::

:::exercise First repeat
Write a function `firstRepeat(items)` that returns the first item that shows up for a **second time** while going through the list from left to right. If nothing repeats, return `null`. Use a **Set** to remember the items you've already seen.

Examples:
- `firstRepeat(["a", "b", "c", "b", "a"])` → `"b"` (the second `"b"` comes before the second `"a"`)
- `firstRepeat([3, 1, 4, 1, 5])` → `1`
- `firstRepeat(["x", "y"])` → `null`

```js starter
function firstRepeat(items) {
  // your code here
}
```

```js solution
function firstRepeat(items) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item)) {
      return item;
    }
    seen.add(item);
  }
  return null;
}
```

```js tests
test("firstRepeat(['a', 'b', 'c', 'b', 'a']) returns 'b'", () => {
  expect(firstRepeat(["a", "b", "c", "b", "a"])).toBe("b");
});
test("firstRepeat([3, 1, 4, 1, 5]) returns 1", () => {
  expect(firstRepeat([3, 1, 4, 1, 5])).toBe(1);
});
test("returns null when nothing repeats", () => {
  expect(firstRepeat(["x", "y"])).toBeNull();
});
test("returns null for an empty list", () => {
  expect(firstRepeat([])).toBeNull();
});
test("uses a Set", () => {
  expect($code).toMatch(/new Set/);
});
```

hint: Start with an empty Set: `const seen = new Set();`
hint: Loop over the items. If `seen.has(item)`, you found the answer — `return item`. Otherwise `seen.add(item)`.
hint: If the loop finishes without returning, nothing repeated: `return null;`
:::

## Recap

Two new tools for your belt: **Map** for lookups by any kind of key, and **Set** for "each thing only once".

:::summary
- A `Map` stores key/value pairs: `map.set(key, value)`, `map.get(key)`, `map.has(key)`, `map.delete(key)`, `map.size`.
- Map keys keep their type (`1` and `"1"` are different) and can be objects; plain-object keys are always turned into strings.
- Create a filled Map from pairs: `new Map([["Maya", 92], ["Leo", 78]])`; convert with `new Map(Object.entries(obj))` and `Object.fromEntries(map)`.
- Loop a Map with `for (const [key, value] of map)`; its `forEach` passes `(value, key)` — value first.
- A `Set` holds unique values: `set.add(v)`, `set.has(v)`, `set.delete(v)`, `set.size`. Adding a duplicate does nothing.
- Remove duplicates from an array: `[...new Set(array)]` (keeps first-seen order).
- Maps and Sets compare objects by reference, and don't convert to JSON directly — turn them into an object or array first.
:::

:::glossary
- **Map**: A built-in collection of key/value pairs where keys can be any type and insertion order is remembered.
- **Set**: A built-in collection of values where each value can appear only once.
- **Iterator**: Something you can loop over with `for...of` one item at a time, like `map.keys()`; spread it into `[ ]` to get an array.
- **Dictionary**: A general name for any "look up a value by its key" structure, like a Map or a plain object used that way.
:::

Next up: [Handy Modern Shortcuts](lesson:modern-shortcuts) — small, newer syntax tricks that make everyday code shorter and clearer.
