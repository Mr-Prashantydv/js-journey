---
id: array-add-remove
title: Adding & Removing Items
subtitle: Make your lists grow, shrink and reshuffle
minutes: 20
---

Lists in real apps are always changing. You add a product to your cart, then remove it. A new message arrives at the top of your inbox. The "Undo" button takes back your last action. In this lesson you'll learn the array **methods** that add and remove items, at the end, at the start, or anywhere in the middle.

:::goals
- Add and remove items at the end with `push` and `pop`
- Add and remove items at the start with `unshift` and `shift`
- Remove or insert items anywhere with `splice`
- Copy part of an array with `slice` and join arrays with `concat`
- Know which methods change the original array, and which give you a new one
:::

## Arrays that grow and shrink

In the last lesson you changed items by assigning to an index, like `cart[3] = "eggs"`. That works, but you have to know the right index yourself. Arrays come with built-in **methods** (functions that belong to the array, called with a dot) that do the bookkeeping for you:

```js
cart.push("eggs"); // "add eggs to the end, wherever that is"
```

Most of these methods fall into two families, named after two everyday situations.

:::analogy
- A **stack** is like a pile of plates. You put new plates on **top**, and you take plates from the **top**. The last plate you added is the first one you take. (Programmers call this *last in, first out*.)
- A **queue** is like the line at a coffee shop. New people join at the **back**, and the person at the **front** is served first. (This is *first in, first out*.)

Arrays can act like both. The **end** of the array is the "top of the pile" or the "back of the line", and the **start** is the "front of the line".
:::

## push and pop: working at the end

`push` adds one or more items to the **end** of an array. `pop` removes the **last** item and hands it back to you:

```js run
const cart = ["milk", "bread"];

cart.push("eggs");
console.log(cart); // ["milk", "bread", "eggs"]

cart.push("apples", "cheese");
console.log(cart); // ["milk", "bread", "eggs", "apples", "cheese"]

const removed = cart.pop();
console.log(removed); // cheese
console.log(cart); // ["milk", "bread", "eggs", "apples"]
```

A few details worth knowing:

- `push` **returns the new length** of the array (more on why that matters in a moment).
- `pop` **returns the item it removed**, so you can still use it.
- Calling `pop` on an empty array doesn't crash; it returns `undefined`.

```js run
const history = [];
console.log(history.pop()); // undefined
console.log(history.push("opened file")); // 1
```

:::realworld
The **Undo** button in Google Docs, Photoshop or VS Code works like a stack. Every action you take is `push`ed onto a history array. When you press <kbd>Ctrl</kbd> + <kbd>Z</kbd>, the app `pop`s the most recent action and reverses it. Your browser's **Back** button works the same way with the pages you visited.
:::

Because `push` hands back a number, there's one trap to watch out for.

:::mistake Storing what push returns
Since `push` changes the array **and** returns the new length, this is a classic bug:

```js run
let cart = ["milk", "bread"];
cart = cart.push("eggs"); // ❌ push returns the new LENGTH, not the array
console.log(cart); // 3
```

Fix: call `push` on its own line and don't reassign: `cart.push("eggs");`
:::

:::quiz
What does this code print?

```js
const plates = ["red", "blue"];
plates.push("green");
plates.pop();
plates.push("yellow");
console.log(plates);
```

- [ ] `["red", "blue", "green", "yellow"]`
- [x] `["red", "blue", "yellow"]`
- [ ] `["yellow", "red", "blue"]`
- [ ] `["red", "yellow"]`
---
`push("green")` adds green to the end, `pop()` immediately removes it again (it's the last item), and then `push("yellow")` adds yellow to the end.
:::

## unshift and shift: working at the start

`unshift` adds items to the **start** of an array, and `shift` removes the **first** item. Together with `push`, they turn an array into a queue:

```js run
const line = ["Ana", "Ben"];

line.push("Cleo"); // Cleo joins the back of the line
console.log(line); // ["Ana", "Ben", "Cleo"]

const served = line.shift(); // the person at the front is served
console.log(served); // Ana
console.log(line); // ["Ben", "Cleo"]

line.unshift("VIP Dev"); // someone skips to the front
console.log(line); // ["VIP Dev", "Ben", "Cleo"]
```

Like their cousins, `unshift` returns the new length and `shift` returns the removed item (or `undefined` if the array was empty).

| Method | Where | What it does | Returns |
| --- | --- | --- | --- |
| `push(item)` | end | adds | new length |
| `pop()` | end | removes | the removed item |
| `unshift(item)` | start | adds | new length |
| `shift()` | start | removes | the removed item |

:::deep Why shift and unshift can be slower
Adding or removing at the **start** means every other item has to move to a new index (the old index 0 becomes 1, 1 becomes 2, and so on). For a few hundred items you'll never notice. For arrays with millions of items, `push`/`pop` are much faster than `unshift`/`shift`, because they don't renumber anything.
:::

:::quiz
What does this code print?

```js
const queue = ["Ana", "Ben"];
queue.push("Cleo");
const next = queue.shift();
console.log(next, queue.length);
```

- [ ] `Cleo 2`
- [ ] `Ana 3`
- [x] `Ana 2`
- [ ] `Ben 2`
---
After `push`, the queue is `["Ana", "Ben", "Cleo"]`. `shift` removes and returns the **first** item, `"Ana"`, leaving 2 people in the queue.
:::

## splice: remove or insert anywhere

What if you need to change the **middle** of an array? `splice` is the Swiss army knife for that:

```js
array.splice(start, deleteCount, item1, item2, ...)
```

| Part | What it means |
| --- | --- |
| `start` | The index where the change begins. |
| `deleteCount` | How many items to remove from there (can be `0`). |
| `item1, item2, ...` | Optional: new items to insert at that spot. |
| *returns* | A new array holding the **removed** items. |

**Removing** items from the middle:

```js run
const tasks = ["email", "meeting", "lunch", "code review"];

const removed = tasks.splice(1, 1); // at index 1, remove 1 item
console.log(removed); // ["meeting"]
console.log(tasks); // ["email", "lunch", "code review"]
```

**Inserting** without removing anything (`deleteCount` is `0`):

```js run
const lineup = ["Ana", "Ben", "Dev"];

lineup.splice(2, 0, "Cleo"); // at index 2, remove nothing, insert "Cleo"
console.log(lineup); // ["Ana", "Ben", "Cleo", "Dev"]
```

**Replacing**, which is removing and inserting in one go:

```js run
const menu = ["soup", "salad", "pasta"];

const replaced = menu.splice(1, 1, "pizza", "fries");
console.log(replaced); // ["salad"]
console.log(menu); // ["soup", "pizza", "fries", "pasta"]
```

:::try
In the first example, change `tasks.splice(1, 1)` to `tasks.splice(1, 2)`, then to `tasks.splice(1)` (no count at all). What gets removed each time? (Leaving out the count removes everything from `start` to the end.)
:::

:::quiz
What does this code print?

```js
const nums = [10, 20, 30, 40, 50];
const removed = nums.splice(1, 2);
console.log(removed);
```

- [ ] `[20]`
- [ ] `[10, 20]`
- [x] `[20, 30]`
- [ ] `[20, 30, 40]`
---
`splice(1, 2)` means "start at index 1 and remove **2** items": that's `20` and `30`. The second number is a **count**, not an end index. `nums` itself is now `[10, 40, 50]`.
:::

## slice and concat: copies, not changes

Everything so far **changed** the original array. Sometimes you want the opposite: a new array, with the original left untouched. That's what `slice` and `concat` are for.

`slice(start, end)` copies a part of an array. The item at `end` is **not** included (think "up to, but not including"):

```js run
const letters = ["a", "b", "c", "d", "e"];

console.log(letters.slice(1, 3)); // ["b", "c"]
console.log(letters.slice(2)); // ["c", "d", "e"]
console.log(letters.slice(-2)); // ["d", "e"]
console.log(letters); // ["a", "b", "c", "d", "e"]
```

Notice the last line: `letters` is unchanged. Leave out `end` to copy all the way to the end, and use negative numbers to count from the end. Calling `slice()` with no arguments copies the **whole** array, which is a handy way to make a copy before changing it.

`concat` joins arrays (or extra values) together into a **new** array:

```js run
const fruits = ["apple", "banana"];
const veggies = ["carrot", "pea"];

const groceries = fruits.concat(veggies);
console.log(groceries); // ["apple", "banana", "carrot", "pea"]
console.log(fruits); // ["apple", "banana"]

console.log(fruits.concat("cherry", ["date", "fig"])); // ["apple", "banana", "cherry", "date", "fig"]
```

:::mistake Mixing up slice and splice
The names are almost identical, but they behave very differently:

- `slice` **copies** a part. The original stays the same.
- `splice` **cuts** items out (or in). The original **changes**.

A memory trick: s**p**lice makes **p**ermanent changes.

```js run
const original = [1, 2, 3, 4];

const copied = original.slice(1, 3);
console.log(copied, original); // [2, 3] [1, 2, 3, 4]

const cut = original.splice(1, 2);
console.log(cut, original); // [2, 3] [1, 4]
```
:::

## Changing vs copying: the cheat table

Methods that change the original array are called **mutating** methods ("mutate" means "change"). Methods that leave the original alone and give you something new are **non-mutating**.

| Method | What it does | Changes the original? | Returns |
| --- | --- | --- | --- |
| `push(...items)` | Add to the end | ✅ Yes | New length |
| `pop()` | Remove from the end | ✅ Yes | Removed item |
| `unshift(...items)` | Add to the start | ✅ Yes | New length |
| `shift()` | Remove from the start | ✅ Yes | Removed item |
| `splice(start, count, ...items)` | Remove/insert anywhere | ✅ Yes | Array of removed items |
| `slice(start, end)` | Copy a part | ❌ No | New array |
| `concat(...arrays)` | Join arrays | ❌ No | New array |

Why does this matter? If two parts of your program use the **same** array and one of them mutates it, the other part sees the change too, which can cause surprising bugs. You'll learn the full story in [Values vs References](lesson:values-vs-references). For now, remember to ask: **"Does this method change my array, or give me a new one?"**

:::realworld
Modern tools like **React** (used by Facebook, Instagram and Netflix) expect you to **not** mutate arrays that hold your app's data. Instead, you create a new array with the change. That's how React notices something changed and updates the screen. So knowing `slice` and `concat` is an everyday skill for front-end developers.
:::

:::quiz
Which of these leave the original array **unchanged**? (Select all that apply.)

- [x] `slice`
- [ ] `push`
- [ ] `splice`
- [x] `concat`
---
`slice` and `concat` build and return a **new** array. `push` and `splice` both change the original array in place.
:::

## Practice time

Time to move some items around! Remember: press **Run tests** to check your work.

:::exercise Playlist manager
Starting with the `playlist` array below, change it in three steps:

1. Add `"Encore"` to the **end** (use `push`).
2. Add `"Opening"` to the **start** (use `unshift`).
3. Remove `"Song A"` (use `splice`). Careful: after step 2, its index has changed!

At the end, `playlist` should be `["Opening", "Intro", "Song B", "Encore"]`.

```js starter
const playlist = ["Intro", "Song A", "Song B"];

// 1. Add "Encore" to the end


// 2. Add "Opening" to the start


// 3. Remove "Song A"


console.log(playlist);
```

```js solution
const playlist = ["Intro", "Song A", "Song B"];

playlist.push("Encore");

playlist.unshift("Opening");

playlist.splice(2, 1);

console.log(playlist);
```

```js tests
test('playlist ends up as ["Opening", "Intro", "Song B", "Encore"]', () => {
  expect(playlist).toEqual(["Opening", "Intro", "Song B", "Encore"]);
});
test("uses push, unshift and splice", () => {
  expect($code).toMatch(/\.push\(/);
  expect($code).toMatch(/\.unshift\(/);
  expect($code).toMatch(/\.splice\(/);
});
test("prints the final playlist", () => {
  expect($logs).toContain('["Opening", "Intro", "Song B", "Encore"]');
});
```

hint: `playlist.push("Encore");` adds to the end; `playlist.unshift("Opening");` adds to the start.
hint: After step 2 the array is `["Opening", "Intro", "Song A", "Song B", "Encore"]`. Which index does `"Song A"` have now?
hint: `"Song A"` is at index 2, so `playlist.splice(2, 1);` removes it.
:::

:::exercise Remove without changing
Write a function `removeAt(items, index)` that returns a **new** array with the item at `index` left out. The original array must **not** change.

Use `slice` (and `concat`) rather than `splice` on the original.

Example: `removeAt(["a", "b", "c", "d"], 1)` → `["a", "c", "d"]`

```js starter
function removeAt(items, index) {
  // your code here
}
```

```js solution
function removeAt(items, index) {
  const before = items.slice(0, index);
  const after = items.slice(index + 1);
  return before.concat(after);
}
```

```js tests
test('removeAt(["a", "b", "c", "d"], 1) returns ["a", "c", "d"]', () => {
  expect(removeAt(["a", "b", "c", "d"], 1)).toEqual(["a", "c", "d"]);
});
test("removes the first item: removeAt([10, 20, 30], 0) returns [20, 30]", () => {
  expect(removeAt([10, 20, 30], 0)).toEqual([20, 30]);
});
test("removes the last item: removeAt([10, 20, 30], 2) returns [10, 20]", () => {
  expect(removeAt([10, 20, 30], 2)).toEqual([10, 20]);
});
test("does not change the original array", () => {
  const original = [1, 2, 3];
  removeAt(original, 1);
  expect(original).toEqual([1, 2, 3]);
});
```

hint: Think of it as two pieces: everything **before** `index`, and everything **after** it.
hint: `items.slice(0, index)` is the part before; `items.slice(index + 1)` is the part after.
hint: Join the two pieces with `concat` and return the result.
:::

:::exercise Recent searches
YouTube and Google show your **3 most recent** searches. Write a function `addRecentSearch(searches, term)` that:

1. Adds `term` to the **start** of the `searches` array (newest first).
2. If the array now has **more than 3** items, removes the oldest one (the **last** item).
3. Returns the `searches` array.

Examples:

- `addRecentSearch(["cats", "dogs"], "birds")` → `["birds", "cats", "dogs"]`
- `addRecentSearch(["cats", "dogs", "birds"], "fish")` → `["fish", "cats", "dogs"]`

```js starter
function addRecentSearch(searches, term) {
  // your code here
}
```

```js solution
function addRecentSearch(searches, term) {
  searches.unshift(term);
  if (searches.length > 3) {
    searches.pop();
  }
  return searches;
}
```

```js tests
test('addRecentSearch(["cats", "dogs"], "birds") returns ["birds", "cats", "dogs"]', () => {
  expect(addRecentSearch(["cats", "dogs"], "birds")).toEqual(["birds", "cats", "dogs"]);
});
test('drops the oldest: addRecentSearch(["cats", "dogs", "birds"], "fish") returns ["fish", "cats", "dogs"]', () => {
  expect(addRecentSearch(["cats", "dogs", "birds"], "fish")).toEqual(["fish", "cats", "dogs"]);
});
test('works with an empty list: addRecentSearch([], "pizza") returns ["pizza"]', () => {
  expect(addRecentSearch([], "pizza")).toEqual(["pizza"]);
});
test("never keeps more than 3 searches, even after many calls", () => {
  const history = [];
  addRecentSearch(history, "a");
  addRecentSearch(history, "b");
  addRecentSearch(history, "c");
  addRecentSearch(history, "d");
  addRecentSearch(history, "e");
  expect(history).toEqual(["e", "d", "c"]);
});
```

hint: Adding to the start is `searches.unshift(term);`
hint: Then check the size with an `if`: `if (searches.length > 3) { ... }`
hint: Inside the `if`, `searches.pop();` removes the last (oldest) item. Don't forget `return searches;` at the end.
:::

## Recap

:::summary
- `push(item)` adds to the **end** and returns the new length; `pop()` removes the last item and returns it.
- `unshift(item)` adds to the **start**; `shift()` removes the first item and returns it.
- A **stack** (last in, first out) uses `push` + `pop`; a **queue** (first in, first out) uses `push` + `shift`.
- `splice(start, deleteCount, ...newItems)` removes and/or inserts anywhere, changes the array, and returns the removed items.
- `slice(start, end)` copies a part (up to but **not including** `end`) without changing the original; `slice()` copies everything.
- `concat` joins arrays into a **new** array: `a.concat(b)`.
- **Mutating** methods (`push`, `pop`, `shift`, `unshift`, `splice`) change the original; `slice` and `concat` don't.
:::

:::glossary
- **Stack**: A list where you add and remove at the same end, so the last item in is the first out (like a pile of plates).
- **Queue**: A list where you add at the back and remove from the front, so the first item in is the first out (like a line at a shop).
- **Mutate**: To change something in place. A mutating method changes the original array.
- **Non-mutating**: Describes a method that leaves the original alone and returns something new.
:::

Next up: [Looping over arrays](lesson:array-looping) — visit every item in a list with `for`, `for...of` and `forEach`.
