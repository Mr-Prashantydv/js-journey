---
id: array-sort-more
title: Sorting & Other Handy Array Tools
subtitle: Put lists in order, and turn arrays into text and back
minutes: 25
---

Leaderboards sort players by score. Online shops let you sort by "Price: low to high". Your contacts app lists names A to Z. Sorting is everywhere, and JavaScript's `sort` method has a famous surprise waiting for anyone who sorts numbers. In this lesson you'll learn to sort correctly, then pick up a handful of handy tools for converting and reshaping arrays.

:::goals
- Sort strings and numbers correctly with `sort` and a compare function
- Sort words the human way with `localeCompare`
- Avoid changing the original array with `toSorted` and `toReversed`
- Convert between arrays and strings with `join` and `split`
- Reshape and create arrays with `flat`, `fill` and `Array.from`
:::

## Putting things in order with sort()

`sort()` puts the items of an array in order:

```js run
const fruits = ["cherry", "apple", "banana"];
fruits.sort();

console.log(fruits); // ["apple", "banana", "cherry"]
```

Two things to know right away:

- `sort` **changes the original array** (it's a mutating method, like `push`).
- It also **returns** that same array, so you can use the result directly.

:::analogy
Sorting is like arranging a hand of playing cards. You keep picking up **two cards**, comparing them, and deciding which one should go first, until the whole hand is in order. JavaScript does all the picking up and moving for you. Your job, as you'll see, is sometimes to tell it **how to compare two items**.
:::

By default, `sort` compares items **as text**, letter by letter, like a dictionary. But there's a catch: all **uppercase** letters come before all **lowercase** ones.

```js run
const names = ["bob", "Alice", "dave", "Carol"];
names.sort();

console.log(names); // ["Alice", "Carol", "bob", "dave"]
```

That's not what a person would expect. You'll fix it in a moment. First, the even bigger surprise.

## The number-sorting surprise

Watch what happens when you sort numbers:

```js run
const scores = [100, 25, 9, 1000, 3];
scores.sort();

console.log(scores); // [100, 1000, 25, 3, 9]
```

That's not a bug in your code. Since the default sort compares items **as text**, it treats the numbers like words: `"100"` starts with `"1"`, which comes before `"2"`, which comes before `"3"`... In the same way `"apple"` comes before `"banana"` no matter how long each word is.

To sort numbers properly, give `sort` a **compare function**: a callback that receives two items, `a` and `b`, and returns a number that says which goes first.

| The compare function returns... | Meaning |
| --- | --- |
| a **negative** number | `a` goes **before** `b` |
| a **positive** number | `b` goes **before** `a` |
| `0` | keep them in their current order |

The classic trick is `a - b`. If `a` is smaller, `a - b` is negative, so `a` goes first, giving you **smallest to largest**. Flip it to `b - a` for **largest to smallest**:

```js run
const scores = [100, 25, 9, 1000, 3];

scores.sort((a, b) => a - b);
console.log(scores); // [3, 9, 25, 100, 1000]

scores.sort((a, b) => b - a);
console.log(scores); // [1000, 100, 25, 9, 3]
```

For example, when the ascending sort compares `25` and `9`: `25 - 9` is `16`, a positive number, so `9` goes before `25`.

:::mistake Sorting numbers without a compare function
`prices.sort()` on numbers almost never does what you want. **Always** pass `(a, b) => a - b` (or `b - a`) when sorting numbers.
:::

:::quiz
What does this code print?

```js
const nums = [5, 40, 100, 7];
nums.sort();
console.log(nums);
```

- [ ] `[5, 7, 40, 100]`
- [ ] `[100, 40, 7, 5]`
- [x] `[100, 40, 5, 7]`
- [ ] `[7, 5, 40, 100]`
---
Without a compare function, the numbers are compared as text: `"100"` starts with `"1"`, `"40"` with `"4"`, then `"5"` and `"7"`. To get `[5, 7, 40, 100]`, you'd need `nums.sort((a, b) => a - b)`.
:::

## Sorting words properly with localeCompare

Strings have a method made for sorting: `a.localeCompare(b)`. It returns a negative number, `0`, or a positive number, which is exactly what `sort` wants, and it follows real alphabet rules ("locale" means the language and region settings, like English or Spanish).

```js run
const names = ["bob", "Alice", "dave", "Carol"];
names.sort((a, b) => a.localeCompare(b));

console.log(names); // ["Alice", "bob", "Carol", "dave"]
```

It also handles letters with accents, which the default sort puts at the very end:

```js run
const cities = ["Zürich", "Oslo", "Ávila", "Berlin"];

console.log(cities.sort()); // ["Berlin", "Oslo", "Zürich", "Ávila"]
console.log(cities.sort((a, b) => a.localeCompare(b))); // ["Ávila", "Berlin", "Oslo", "Zürich"]
```

For **Z to A**, swap the two: `(a, b) => b.localeCompare(a)`.

:::tip The two compare functions to remember
- Numbers: `(a, b) => a - b` (small → big) or `(a, b) => b - a` (big → small)
- Text: `(a, b) => a.localeCompare(b)` (A → Z) or `(a, b) => b.localeCompare(a)` (Z → A)
:::

## sort changes the original: toSorted and copies

Since `sort` mutates the array, you can accidentally destroy information you still need:

```js run
const finishOrder = ["Kim", "Raj", "Zoe", "Ali"]; // the order they crossed the line
const alphabetical = finishOrder.sort();

console.log(alphabetical); // ["Ali", "Kim", "Raj", "Zoe"]
console.log(finishOrder); // ["Ali", "Kim", "Raj", "Zoe"]  ← the race results are gone!
```

`sort` doesn't make a copy: `alphabetical` and `finishOrder` are two names for the **same** array. (You'll learn exactly why in [Values vs References](lesson:values-vs-references).)

The fix is `toSorted()`, a newer method (added to JavaScript in 2023) that returns a **new** sorted array and leaves the original alone. It accepts the same compare functions:

```js run
const finishOrder = ["Kim", "Raj", "Zoe", "Ali"];
const alphabetical = finishOrder.toSorted();

console.log(alphabetical); // ["Ali", "Kim", "Raj", "Zoe"]
console.log(finishOrder); // ["Kim", "Raj", "Zoe", "Ali"]

const prices = [30, 5, 12];
console.log(prices.toSorted((a, b) => a - b)); // [5, 12, 30]
console.log(prices); // [30, 5, 12]
```

In older code (or for older browsers), you'll see the same idea written as "copy first, then sort": `finishOrder.slice().sort()`.

`reverse()` flips the order of an array, and it **also mutates**. Its non-mutating twin is `toReversed()`:

```js run
const countdown = [1, 2, 3];

const flipped = countdown.toReversed();
console.log(flipped); // [3, 2, 1]
console.log(countdown); // [1, 2, 3]

countdown.reverse();
console.log(countdown); // [3, 2, 1]
```

:::quiz
What does this code print?

```js
const prices = [30, 10, 20];
const sorted = prices.sort((a, b) => a - b);
console.log(prices);
```

- [ ] `[30, 10, 20]`
- [x] `[10, 20, 30]`
- [ ] `[30, 20, 10]`
- [ ] `undefined`
---
`sort` changes the original array **and** returns it, so `prices` itself is now sorted (and `sorted` is the very same array). To keep `prices` unchanged, use `prices.toSorted((a, b) => a - b)`.
:::

## join and split: arrays ↔ strings

`join(separator)` glues all the items of an array into **one string**, with the separator between them. Without a separator, it uses a comma:

```js run
const tags = ["javascript", "css", "html"];

console.log(tags.join()); // javascript,css,html
console.log(tags.join(", ")); // javascript, css, html
console.log(tags.join(" | ")); // javascript | css | html
console.log(tags.join("")); // javascriptcsshtml
```

`split(separator)` does the opposite. It's a **string** method that cuts a string into pieces wherever the separator appears, and gives you an **array**:

```js run
const csvLine = "Maya,28,Paris";
console.log(csvLine.split(",")); // ["Maya", "28", "Paris"]

const sentence = "learning arrays is fun";
console.log(sentence.split(" ")); // ["learning", "arrays", "is", "fun"]
console.log(sentence.split(" ").length); // 4

console.log("hey".split("")); // ["h", "e", "y"]
```

Splitting with an empty string `""` gives you every character. Also notice that `"28"` came back as a **string**: `split` always gives you strings.

Together with `reverse`, these make a famous one-liner for reversing text:

```js run
const word = "stressed";
const backwards = word.split("").reverse().join("");

console.log(backwards); // desserts
```

String → array of letters → reversed array → string again. (`reverse` is safe here, because the array from `split` is brand new.)

:::realworld
- **Spreadsheets** like Excel and Google Sheets export **CSV** files, where each line is values separated by commas. Apps read them with `line.split(",")`.
- **Blog and video sites** store tags as `"js,css,html"` and use `split` to show them as separate buttons.
- **URLs** are split on `"/"` to figure out which page to show: `"/shop/shoes".split("/")` gives `["", "shop", "shoes"]`.
:::

:::quiz
What does this code print?

```js
const result = "a-b-c".split("-").join("+");
console.log(result);
```

- [ ] `["a", "b", "c"]`
- [ ] `a-b-c`
- [x] `a+b+c`
- [ ] `["a+b+c"]`
---
`split("-")` turns the string into `["a", "b", "c"]`, then `join("+")` glues those items back together with `+` in between, giving the **string** `a+b+c`.
:::

## flat, fill and Array.from

Three more tools that come in handy for reshaping and creating arrays.

### flat: unpack nested arrays

`flat()` takes the arrays **inside** an array and pours their items out into one level. Pass a number to unpack deeper levels:

```js run
const nested = [1, [2, 3], [4, [5, 6]]];

console.log(nested.flat()); // [1, 2, 3, 4, [5, 6]]
console.log(nested.flat(2)); // [1, 2, 3, 4, 5, 6]

const playlists = [["Song A", "Song B"], ["Song C"]];
console.log(playlists.flat()); // ["Song A", "Song B", "Song C"]
```

`flat(Infinity)` unpacks every level, however deep. `flat` returns a **new** array.

### fill: the same value everywhere

`fill(value)` overwrites items with one value (it mutates). It's often used with `new Array(5)`, which creates an array with 5 empty slots. (The `new` keyword creates a new thing; you'll learn exactly how it works in the Classes lesson.)

```js run
const seats = new Array(5).fill("free");
console.log(seats); // ["free", "free", "free", "free", "free"]

seats.fill("taken", 1, 3);
console.log(seats); // ["free", "taken", "taken", "free", "free"]
```

`fill(value, start, end)` fills only from `start` up to (but not including) `end`, the same rule as `slice`.

### Array.from: build an array from something else

`Array.from` creates a new array from something "list-like". Give it a string and you get the characters:

```js run
console.log(Array.from("hello")); // ["h", "e", "l", "l", "o"]

const firstFive = Array.from({ length: 5 }, (_, index) => index + 1);
console.log(firstFive); // [1, 2, 3, 4, 5]
```

The second example is a very common recipe for making a list of numbers. `{ length: 5 }` is an *object* (next module!) that tells `Array.from` "make 5 slots". The callback works like the one in `map`: it receives a value and an index, and returns what to put in each slot. The value is always `undefined` here (the slots start out empty), so developers name it `_`, which means "I'm not using this one".

Here's a fun use: drawing a star rating.

```js run
const rating = 3;
const stars = Array.from({ length: 5 }, (_, index) => (index < rating ? "★" : "☆")).join("");

console.log(stars); // ★★★☆☆
```

:::realworld
- **Cinema and airline booking** apps start with something like `new Array(30).fill("free")` and mark seats as `"taken"`.
- **Pagination** buttons (1, 2, 3, ... 10) at the bottom of a search page can be made with `Array.from({ length: 10 }, (_, i) => i + 1)`.
- **Shops and review sites** draw star ratings much like the example above.
:::

## Practice time

Three challenges that use this lesson's tools.

:::exercise Leaderboard
Write a function `sortScoresHighToLow(scores)` that returns a **new** array with the scores sorted from **highest to lowest**. The original array must not change.

Example: `sortScoresHighToLow([40, 100, 9, 75])` → `[100, 75, 40, 9]`

```js starter
function sortScoresHighToLow(scores) {
  // your code here
}
```

```js solution
function sortScoresHighToLow(scores) {
  return scores.toSorted((a, b) => b - a);
}
```

```js tests
test("sortScoresHighToLow([40, 100, 9, 75]) returns [100, 75, 40, 9]", () => {
  expect(sortScoresHighToLow([40, 100, 9, 75])).toEqual([100, 75, 40, 9]);
});
test("sorts by number, not as text: [200, 1000, 30] becomes [1000, 200, 30]", () => {
  expect(sortScoresHighToLow([200, 1000, 30])).toEqual([1000, 200, 30]);
});
test("does not change the original array", () => {
  const original = [1, 3, 2];
  sortScoresHighToLow(original);
  expect(original).toEqual([1, 3, 2]);
});
test("an empty array gives an empty array", () => {
  expect(sortScoresHighToLow([])).toEqual([]);
});
```

hint: For numbers, you always need a compare function. Highest first is `(a, b) => b - a`.
hint: `sort` would change the original array. Which method returns a new sorted array instead?
hint: `return scores.toSorted((a, b) => b - a);` (or copy first: `scores.slice().sort(...)`)
:::

:::exercise A to Z, the human way
Write a function `alphabetize(names)` that returns a **new** array with the names sorted **A to Z, ignoring upper/lower case**, using `localeCompare`. The original array must not change.

Example: `alphabetize(["banana", "Apple", "cherry"])` → `["Apple", "banana", "cherry"]`

```js starter
function alphabetize(names) {
  // your code here
}
```

```js solution
function alphabetize(names) {
  return names.toSorted((a, b) => a.localeCompare(b));
}
```

```js tests
test('alphabetize(["banana", "Apple", "cherry"]) returns ["Apple", "banana", "cherry"]', () => {
  expect(alphabetize(["banana", "Apple", "cherry"])).toEqual(["Apple", "banana", "cherry"]);
});
test('mixed case is sorted the human way: ["bob", "Alice", "dave", "Carol"]', () => {
  expect(alphabetize(["bob", "Alice", "dave", "Carol"])).toEqual(["Alice", "bob", "Carol", "dave"]);
});
test("does not change the original array", () => {
  const original = ["b", "a"];
  alphabetize(original);
  expect(original).toEqual(["b", "a"]);
});
test("uses localeCompare", () => {
  expect($code).toMatch(/localeCompare/);
});
```

hint: The default `sort()` puts all uppercase letters first, so you need a compare function.
hint: For text, the compare function is `(a, b) => a.localeCompare(b)`.
hint: Use `toSorted` (not `sort`) so the original array stays the same.
:::

:::exercise URL slug maker
Websites turn titles into neat web addresses called **slugs**: a blog post titled `"Learn JavaScript Fast"` might live at `/learn-javascript-fast`. Write a function `makeSlug(title)` that returns the title in **lowercase**, with the words joined by **dashes** instead of spaces. (You can assume words are separated by single spaces.)

Example: `makeSlug("Learn JavaScript Fast")` → `"learn-javascript-fast"`

```js starter
function makeSlug(title) {
  // your code here
}
```

```js solution
function makeSlug(title) {
  return title.toLowerCase().split(" ").join("-");
}
```

```js tests
test('makeSlug("Learn JavaScript Fast") returns "learn-javascript-fast"', () => {
  expect(makeSlug("Learn JavaScript Fast")).toBe("learn-javascript-fast");
});
test('makeSlug("My Top 10 Songs") returns "my-top-10-songs"', () => {
  expect(makeSlug("My Top 10 Songs")).toBe("my-top-10-songs");
});
test('a single word has no dashes: makeSlug("Arrays") returns "arrays"', () => {
  expect(makeSlug("Arrays")).toBe("arrays");
});
```

hint: Three steps: make it lowercase, cut it into words, glue the words back together.
hint: `split(" ")` gives you an array of words; `join("-")` glues an array together with dashes.
hint: Chain them: `return title.toLowerCase().split(" ").join("-");`
:::

## Recap

:::summary
- `arr.sort()` sorts **in place** (it mutates) and compares items as **text** by default, with uppercase before lowercase.
- To sort numbers, always pass a compare function: `(a, b) => a - b` for small → big, `(a, b) => b - a` for big → small.
- To sort words the human way, use `(a, b) => a.localeCompare(b)`.
- `toSorted()` and `toReversed()` return **new** arrays and leave the original alone; `sort()` and `reverse()` change it.
- `arr.join(", ")` turns an array into a string; `text.split(",")` turns a string into an array (of strings).
- `arr.flat()` unpacks nested arrays one level; `flat(Infinity)` unpacks all levels.
- `new Array(5).fill(0)` makes `[0, 0, 0, 0, 0]`; `Array.from({ length: 3 }, (_, i) => i + 1)` makes `[1, 2, 3]`.
:::

:::glossary
- **Sort**: To arrange items in an order, such as smallest to largest or A to Z.
- **Compare function**: A callback given to `sort` that receives two items and returns a negative number, zero or a positive number to say which goes first.
- **localeCompare**: A string method that compares two strings using real alphabet rules for a language, handy for sorting words.
- **Separator**: The text placed between items by `join`, or the text that `split` cuts at, such as `","` or `" "`.
- **Flatten**: To turn an array of arrays into a single, simpler array.
:::

Next up: [Objects: grouping related data](lesson:objects-intro) — store a whole bundle of related information, like a user's name, age and email, in one value.
