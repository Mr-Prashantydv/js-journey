---
id: arrays-intro
title: Arrays: Lists of Things
subtitle: One variable, many values, all in a neat row
minutes: 20
---

Open almost any app and you'll find a **list**. Spotify shows a list of songs. Your shopping cart is a list of products. WhatsApp shows a list of chats. Lists are everywhere, and in JavaScript a list is called an **array**. After this lesson you'll be able to create arrays, read items from them, and change them.

:::goals
- Create arrays to keep many values in one variable
- Read and change items using their index (which starts at 0!)
- Find the size of an array and its last item with `.length` and `.at(-1)`
- Understand why a `const` array can still change inside
- Check whether a value is an array with `Array.isArray`
:::

## Why we need lists

So far, every variable you've made holds **one** value. That's fine for one song. But what about a whole playlist?

```js
const song1 = "Levitating";
const song2 = "Blinding Lights";
const song3 = "Flowers";
// ...and song4, song5, ... song500? 😩
```

This quickly falls apart:

- You'd need hundreds of variables.
- You have no quick way to ask "how many songs are there?"
- You can't loop over them, because each one has a different name.

An **array** fixes all of this. It is **one variable that holds an ordered list of values**:

```js run
const playlist = ["Levitating", "Blinding Lights", "Flowers"];
console.log(playlist); // ["Levitating", "Blinding Lights", "Flowers"]
```

One name, three songs, and the order is kept exactly as you wrote it.

:::analogy
Think of a row of **numbered lockers** at a gym. The whole row has one name (the array's name), each locker has a number painted on it (its position), and each locker holds one thing (a value).

One difference: a real row of lockers has a fixed size, but an array can grow and shrink whenever you like. You'll see how in the next lesson.
:::

Once you start looking, you'll see arrays behind almost every screen of every app:

:::realworld
- **Spotify**: a playlist is an array of songs.
- **Amazon**: your cart is an array of products.
- **Instagram**: your feed is an array of posts, shown one after another.
- **Games**: a leaderboard is an array of high scores.
- **Google**: search results arrive as an array, ten at a time.
:::

## Creating an array

You create an array with **square brackets** `[ ]` and put the values inside, separated by commas:

```js
const fruits = ["apple", "banana", "cherry"];
```

| Part | What it means |
| --- | --- |
| `[` and `]` | Square brackets: "this is an array". |
| `"apple"`, `"banana"`, `"cherry"` | The values inside, called **items** or **elements**. |
| `,` | Commas separate the items. |

Arrays can hold any kind of value. Here are a few, plus an **empty array** (a list with nothing in it yet, like a brand-new shopping cart):

```js run
const scores = [90, 75, 88, 100];
const colors = ["red", "green", "blue"];
const emptyCart = [];

console.log(scores); // [90, 75, 88, 100]
console.log(colors); // ["red", "green", "blue"]
console.log(emptyCart); // []
```

Notice that the console shows strings inside an array **with quotes**. That's so you can see exactly where each item starts and ends.

When an array gets long, put one item per line. A comma after the last item is allowed, and many developers like it because adding a new line later is tidier:

```js run
const todoList = [
  "Buy milk",
  "Walk the dog",
  "Learn arrays",
];

console.log(todoList); // ["Buy milk", "Walk the dog", "Learn arrays"]
```

:::tip Name arrays with plurals
An array holds many things, so give it a **plural** name: `songs`, `prices`, `guests`, `todoItems`. Then code like `songs[0]` reads naturally: "the first of the songs".
:::

## Reading items by index

Every item in an array has a position number called its **index**. Counting starts at **0**, not 1:

```text
index:      0         1         2
        ["apple", "banana", "cherry"]
```

To read an item, write the array name, then the index in square brackets:

```js run
const fruits = ["apple", "banana", "cherry"];

console.log(fruits[0]); // apple
console.log(fruits[1]); // banana
console.log(fruits[2]); // cherry
console.log(fruits[3]); // undefined
```

Why start at 0? Think of the index as **"how many steps from the start"**. The first item is zero steps away, the second is one step away, and so on. You've seen this before: strings work the same way, where `"hello"[0]` is `"h"`.

Two more things to notice:

- Asking for an index that doesn't exist (like `fruits[3]`) does **not** cause an error. You get `undefined`, which means "nothing there".
- The index can be any expression that gives a number, such as a variable:

```js run
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const today = 2;

console.log(weekdays[today]); // Wed
console.log(weekdays[today + 1]); // Thu
```

:::quiz
What does this code print?

```js
const planets = ["Mercury", "Venus", "Earth", "Mars"];
console.log(planets[2]);
```

- [ ] Venus
- [x] Earth
- [ ] Mars
- [ ] undefined
---
Indexes start at 0: `Mercury` is 0, `Venus` is 1, `Earth` is **2**. Picking `Venus` is the classic "counting from 1" mistake.
:::

## How long is it? .length and the last item

Every array knows how many items it holds. Ask with `.length`:

```js run
const guests = ["Maya", "Leo", "Aisha", "Tom"];
console.log(guests.length); // 4
```

Because counting starts at 0, the **last index is always `length - 1`**. With 4 guests, the indexes are 0, 1, 2 and 3. So to get the last item of *any* array, no matter how long:

```js run
const guests = ["Maya", "Leo", "Aisha", "Tom"];

const lastIndex = guests.length - 1;
console.log(lastIndex); // 3
console.log(guests[lastIndex]); // Tom
console.log(guests[guests.length - 1]); // Tom
```

Writing `guests[guests.length - 1]` is a bit clunky, so modern JavaScript added a nicer way: the `.at()` **method**. A method is a function that belongs to a value and is called with a dot, like `text.toUpperCase()` for strings. With `.at()`, **negative numbers count from the end**:

```js run
const guests = ["Maya", "Leo", "Aisha", "Tom"];

console.log(guests.at(0)); // Maya
console.log(guests.at(-1)); // Tom
console.log(guests.at(-2)); // Aisha
```

:::mistake Going one step too far
Since `length` is one more than the last index, `array[array.length]` is always **one past the end**:

```js run
const guests = ["Maya", "Leo", "Aisha", "Tom"];

console.log(guests[guests.length]); // undefined ❌ (index 4 doesn't exist)
console.log(guests[guests.length - 1]); // Tom ✅
```

Also, negative numbers only work with `.at()`. Writing `guests[-1]` gives `undefined`.
:::

:::quiz
Which expressions give the **last** item of an array called `items`, whatever its length? (Select all that apply.)

- [ ] `items[items.length]`
- [x] `items[items.length - 1]`
- [ ] `items[-1]`
- [x] `items.at(-1)`
---
The last index is `length - 1`, so `items[items.length - 1]` works, and `.at(-1)` counts one step back from the end. `items[items.length]` is one past the end, and plain square brackets don't understand negative numbers, so `items[-1]` is `undefined`.
:::

## Changing items (and why const still allows it)

To change an item, **assign** a new value to its index, the same way you'd assign to a variable:

```js run
const lunchOrder = ["burger", "fries", "soda"];

lunchOrder[2] = "lemonade";
console.log(lunchOrder); // ["burger", "fries", "lemonade"]

lunchOrder[3] = "ice cream";
console.log(lunchOrder); // ["burger", "fries", "lemonade", "ice cream"]
console.log(lunchOrder.length); // 4
```

Assigning to index `3` (which didn't exist yet) **added** a new item at the end. In the next lesson you'll learn `push`, a cleaner way to add items.

:::warning Don't skip indexes
If you assign far past the end, JavaScript fills the gap with **empty slots** ("holes"). That's almost always a bug:

```js run
const seats = ["Ana", "Ben"];
seats[5] = "Cleo";

console.log(seats); // ["Ana", "Ben", <3 empty items>, "Cleo"]
console.log(seats.length); // 6
```
:::

Wait a moment: `lunchOrder` was created with `const`, yet we changed it. How is that allowed?

`const` means the variable will always point to **the same array**. You can't swap in a whole different array, but you **can** change the items inside it.

```js run error
const toppings = ["cheese", "tomato"];

toppings[0] = "mushroom"; // ✅ changing an item is fine
console.log(toppings); // ["mushroom", "tomato"]

toppings = ["pineapple"]; // ❌ TypeError: Assignment to constant variable.
```

Picture it like this: `const` **glues the label onto one particular box**. You can't peel the label off and stick it on a different box, but you can still take things out of the box and put new things in.

:::tip
Use `const` for arrays by default, even when you plan to change the items. Use `let` only if you'll replace the **whole** array with a new one.
:::

:::quiz
What does this code print?

```js
const pets = ["cat", "dog", "fish"];
pets[1] = "parrot";
console.log(pets);
```

- [ ] An error, because `pets` is a `const`
- [ ] `["parrot", "dog", "fish"]`
- [x] `["cat", "parrot", "fish"]`
- [ ] `["cat", "dog", "fish"]`
---
Changing an **item** of a `const` array is allowed; only replacing the whole array is forbidden. Index `1` is the second item, so `"dog"` becomes `"parrot"`.
:::

## Mixed types, lists in lists, and Array.isArray

An array can hold different kinds of values at once:

```js run
const profile = ["Maya", 28, true, null];

console.log(profile); // ["Maya", 28, true, null]
console.log(profile[1] + 2); // 30
```

That works, but in real code you'll usually keep **one kind of thing per array** (all songs, all prices). To describe one thing with different details (a name, an age, ...), there's a better tool called an *object*, which you'll meet in the Objects module.

### Arrays inside arrays

An item can even be **another array**. This is called a **nested array**, and it's perfect for grids, like a tic-tac-toe board:

```js run
const board = [
  ["X", "O", "X"],
  ["O", "X", "O"],
  ["O", "X", "X"],
];

console.log(board[0]); // ["X", "O", "X"]
console.log(board[1][2]); // O
console.log(board.length); // 3
```

Read `board[1][2]` from left to right: "go to row `1`, then take item `2` of that row".

### Is it an array?

Here's a surprise: `typeof` says an array is an `"object"`. (Arrays really are a special kind of object; you'll see why in the Objects module.) To check whether something is an array, use `Array.isArray()`:

```js run
const prices = [4.99, 12.5, 3];

console.log(typeof prices); // object
console.log(Array.isArray(prices)); // true
console.log(Array.isArray("hello")); // false
```

:::realworld
When an app downloads data from a server, it often checks `Array.isArray(data)` before trying to show a list. If the server sent something unexpected (like an error message), the app can show a friendly message instead of crashing.
:::

:::quiz
What does this code print?

```js
const grid = [
  [1, 2],
  [3, 4],
];
console.log(grid[1][0]);
```

- [ ] 2
- [x] 3
- [ ] 4
- [ ] `[3, 4]`
---
`grid[1]` is the second row, `[3, 4]`. Then `[0]` takes the first item of that row: `3`. You'd get `[3, 4]` only if you stopped at `grid[1]`.
:::

## Practice time

Your turn! Write your code, press **Run tests**, and aim for all green ✅. Use the hints if you get stuck.

:::exercise Your top three
1. Create a `const` array called `favoriteFoods` with **exactly 3** foods (strings).
2. Create a `const` called `firstFood` that holds the first item (use an index).
3. Create a `const` called `lastFood` that holds the last item. Use `.length` or `.at()` so it would still work if the list had a different size.
4. Print how many foods are in the array (use `.length`).

```js starter
// 1. Create the favoriteFoods array (3 strings)


// 2. Get the first item


// 3. Get the last item (use .length or .at)


// 4. Print how many foods there are

```

```js solution
const favoriteFoods = ["pizza", "sushi", "tacos"];

const firstFood = favoriteFoods[0];

const lastFood = favoriteFoods[favoriteFoods.length - 1];

console.log(favoriteFoods.length);
```

```js tests
test("favoriteFoods is an array with exactly 3 items", () => {
  expect(Array.isArray(favoriteFoods)).toBe(true);
  expect(favoriteFoods).toHaveLength(3);
});
test("every food is a string", () => {
  expect(typeof favoriteFoods[0]).toBe("string");
  expect(typeof favoriteFoods[1]).toBe("string");
  expect(typeof favoriteFoods[2]).toBe("string");
});
test("firstFood is the first item", () => {
  expect(firstFood).toBe(favoriteFoods[0]);
});
test("lastFood is the last item, found with .length or .at()", () => {
  expect(lastFood).toBe(favoriteFoods[2]);
  expect($code).toMatch(/\.length\s*-\s*1|\.at\(\s*-\s*1\s*\)/);
});
test("prints the number of foods (3)", () => {
  expect($logs.some((line) => /\b3\b/.test(line))).toBe(true);
});
```

hint: An array of strings looks like `["pizza", "sushi", "tacos"]`.
hint: The first item is at index `0`: `favoriteFoods[0]`.
hint: The last item is `favoriteFoods[favoriteFoods.length - 1]` or `favoriteFoods.at(-1)`. Print the size with `console.log(favoriteFoods.length);`
:::

:::exercise Describe the list
Write a function `describeList(items)` that **returns** a short description of any array, in exactly this format:

`"Count: 4, first: Maya, last: Tom"`

Examples:

- `describeList(["Maya", "Leo", "Aisha", "Tom"])` → `"Count: 4, first: Maya, last: Tom"`
- `describeList([10, 20])` → `"Count: 2, first: 10, last: 20"`

```js starter
function describeList(items) {
  // your code here
}
```

```js solution
function describeList(items) {
  const first = items[0];
  const last = items.at(-1);
  return `Count: ${items.length}, first: ${first}, last: ${last}`;
}
```

```js tests
test('describeList(["Maya", "Leo", "Aisha", "Tom"]) returns "Count: 4, first: Maya, last: Tom"', () => {
  expect(describeList(["Maya", "Leo", "Aisha", "Tom"])).toBe("Count: 4, first: Maya, last: Tom");
});
test('describeList([10, 20]) returns "Count: 2, first: 10, last: 20"', () => {
  expect(describeList([10, 20])).toBe("Count: 2, first: 10, last: 20");
});
test('works with a single item: describeList(["Solo"]) returns "Count: 1, first: Solo, last: Solo"', () => {
  expect(describeList(["Solo"])).toBe("Count: 1, first: Solo, last: Solo");
});
test("returns the text (doesn't only log it)", () => {
  expect(typeof describeList(["a", "b"])).toBe("string");
});
```

hint: You need three things: `items.length`, `items[0]` and the last item (`items.at(-1)`).
hint: A template literal makes this tidy: `` `Count: ${items.length}, first: ...` ``
hint: Don't forget to `return` the text instead of logging it.
:::

:::exercise Swap the ends
Write a function `swapEnds(items)` that swaps the **first** and **last** items of the array, changing the original array, and then returns it.

Examples:

- `swapEnds([1, 2, 3, 4])` → `[4, 2, 3, 1]`
- `swapEnds(["a", "b"])` → `["b", "a"]`

```js starter
function swapEnds(items) {
  // your code here
}
```

```js solution
function swapEnds(items) {
  const lastIndex = items.length - 1;
  const first = items[0];
  items[0] = items[lastIndex];
  items[lastIndex] = first;
  return items;
}
```

```js tests
test("swapEnds([1, 2, 3, 4]) returns [4, 2, 3, 1]", () => {
  expect(swapEnds([1, 2, 3, 4])).toEqual([4, 2, 3, 1]);
});
test('swapEnds(["a", "b"]) returns ["b", "a"]', () => {
  expect(swapEnds(["a", "b"])).toEqual(["b", "a"]);
});
test('a single item stays the same: swapEnds(["solo"]) returns ["solo"]', () => {
  expect(swapEnds(["solo"])).toEqual(["solo"]);
});
test("changes the original array and returns that same array", () => {
  const original = ["first", "middle", "last"];
  const result = swapEnds(original);
  expect(original).toEqual(["last", "middle", "first"]);
  expect(result).toBe(original);
});
```

hint: The last index is `items.length - 1`.
hint: If you write `items[0] = items[lastIndex]` first, the old first item is lost! Save it in a variable before you overwrite it.
hint: `const first = items[0];` then `items[0] = items[lastIndex];` then `items[lastIndex] = first;` and finally `return items;`
:::

## Recap

:::summary
- An **array** is an ordered list of values in one variable: `const songs = ["A", "B", "C"];`
- Items are numbered by **index**, starting at **0**: `songs[0]` is the first item.
- `array.length` is the number of items; the last item is `array[array.length - 1]` or `array.at(-1)`.
- Reading an index that doesn't exist gives `undefined`, not an error.
- Change an item by assigning to its index: `songs[1] = "New song";`
- A `const` array can't be replaced with another array, but its items can still change.
- Arrays can hold any type, even other arrays: `grid[1][2]` means row 1, item 2.
- `typeof []` is `"object"`, so use `Array.isArray(value)` to check for an array.
:::

:::glossary
- **Array**: An ordered list of values stored in one variable, written with square brackets, like `["a", "b"]`.
- **Element**: One item inside an array.
- **Index**: The position number of an item in an array. The first item has index 0.
- **Empty array**: An array with no items yet, written `[]`. Its length is 0.
- **Nested array**: An array stored inside another array, like the rows of a game board.
:::

Next up: [Adding & removing items](lesson:array-add-remove) — make your lists grow and shrink with `push`, `pop`, `splice` and friends.
