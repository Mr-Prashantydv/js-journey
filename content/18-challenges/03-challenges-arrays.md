---
id: challenges-arrays
title: Array Challenges
subtitle: Dedupe, chunk, rotate, zip and flatten your way through lists
minutes: 35
---

Lists are the bread and butter of programming: shopping carts, playlists, friend lists, search results, chat messages. Real apps constantly need to clean them up, split them into pages, combine them and compare them. In this lesson you'll learn the handful of patterns behind almost every array problem — then put them to work on seven classic challenges that show up in interviews and in real code.

:::goals
- Recognize the common patterns for array problems
- Use `Set` for uniqueness and fast "have I seen this?" checks
- Slice, rotate and regroup arrays without changing the original
- Use recursion to handle arrays nested to any depth
- Solve seven array challenges, from gentle to tough
:::

## How to think about array problems

Most array challenges are built from a few patterns:

| Pattern | Tools | Example |
| --- | --- | --- |
| Build a **new** array from the old one | loop + `push`, `map`, `filter` | double every price |
| Keep track of what you've **seen** | `Set` (`add`, `has`) | remove duplicates |
| Cut out **pieces** | `slice(start, end)`, loops with `i += size` | split into pages |
| Combine **two** arrays | loop over indexes, `Set` of one array | mutual friends |
| Handle **nesting** | recursion, `Array.isArray` | flatten a tree of comments |

And one golden rule: **don't change the input array** unless the problem asks you to. Build and return a new one.

:::analogy
Think of a **deck of cards**. Splitting a list into groups is like **dealing** cards into hands (chunk). Moving cards from the bottom to the top is **cutting** the deck (rotate). Merging two piles one card at a time is a **riffle shuffle** (zip). Every array problem in this lesson is something you could act out with real cards — and doing exactly that is a great way to plan your code!
:::

**Fast lookups with a Set.** `array.includes(x)` checks items one by one, which gets slow for big arrays. A `Set` answers "is this in here?" instantly, no matter how big it is:

```js run
const takenUsernames = new Set(["maya", "leo", "ana"]);

console.log(takenUsernames.has("leo")); // true
console.log(takenUsernames.has("sam")); // false

takenUsernames.add("sam");
console.log(takenUsernames.size); // 4
```

**Slicing pieces.** `slice(start, end)` copies part of an array (the `end` index is *not* included) and never changes the original. Negative numbers count from the end:

```js run
const songs = ["A", "B", "C", "D", "E"];

console.log(songs.slice(0, 2)); // ["A", "B"]
console.log(songs.slice(2)); // ["C", "D", "E"]
console.log(songs.slice(-2)); // ["D", "E"]
console.log(songs); // ["A", "B", "C", "D", "E"]  ← unchanged
```

**Jumping through indexes.** A `for` loop can move in steps bigger than 1 — handy for working on groups:

```js run
const scores = [10, 20, 30, 40, 50, 60, 70];
for (let i = 0; i < scores.length; i += 3) {
  console.log(`group starting at index ${i}:`, scores.slice(i, i + 3));
}
// group starting at index 0: [10, 20, 30]
// group starting at index 3: [40, 50, 60]
// group starting at index 6: [70]
```

**Edge cases** to test in every array problem: an empty array, a single item, duplicates, and sizes or counts that are bigger than the array.

:::quiz
What does `[1, 2, 3, 4, 5].slice(-3, -1)` return?

- [ ] `[3, 4, 5]`
- [x] `[3, 4]`
- [ ] `[4, 5]`
- [ ] `[]`
---
Negative indexes count from the end: `-3` is the item `3`, and `-1` is the item `5`. `slice` includes the start but **not** the end, so you get `[3, 4]`.
:::

:::realworld
- **Chunking** powers pagination ("Page 2 of 10") and batching — many APIs only accept 100 items per request, so apps send big lists in chunks.
- **Intersection** is how social networks find "mutual friends".
- **Zipping** pairs up labels and values for charts, or names and scores for a leaderboard.
- **Rotating** shows up in image carousels and "round-robin" schedules (whose turn is it to do the dishes?).
- **Flattening** turns nested data — like comment threads with replies of replies — into a simple list.
:::

## Round 1: unique and chunked

Round 1 trains **building a new array** while you walk through the old one.

:::quiz
Two versions of `removeDuplicates` both work. Which one stays fast for an array with **1,000,000** items?

```js
// Version A
const uniqueA = [];
for (const item of items) {
  if (!uniqueA.includes(item)) uniqueA.push(item);
}

// Version B
const uniqueB = [...new Set(items)];
```

- [ ] Version A, because loops are always faster
- [x] Version B, because a Set checks "already seen?" instantly
- [ ] They're always the same speed
---
In version A, `uniqueA.includes(item)` scans the result array **for every item** — a loop inside a loop. With a million items that can mean billions of checks. A `Set` checks membership instantly, so version B does roughly one step per item. (You'll learn the official way to describe this — Big-O notation — in the next lesson.)
:::

:::exercise Remove duplicates
Write `removeDuplicates(items)` that returns a **new** array with every duplicate removed, keeping the **first** appearance of each value, in the original order. Don't change the original array.

Examples:
- `removeDuplicates([1, 2, 2, 3, 1])` → `[1, 2, 3]`
- `removeDuplicates(["b", "a", "b"])` → `["b", "a"]`
- `removeDuplicates([])` → `[]`

```js starter
function removeDuplicates(items) {
  // your code here
}
```

```js solution
function removeDuplicates(items) {
  return [...new Set(items)];
}
```

```js tests
test("removeDuplicates([1, 2, 2, 3, 1]) returns [1, 2, 3]", () => {
  expect(removeDuplicates([1, 2, 2, 3, 1])).toEqual([1, 2, 3]);
});
test("keeps the order of first appearance: ['b', 'a', 'b'] gives ['b', 'a']", () => {
  expect(removeDuplicates(["b", "a", "b"])).toEqual(["b", "a"]);
});
test("an empty array gives an empty array", () => {
  expect(removeDuplicates([])).toEqual([]);
});
test("treats 1 and '1' as different values", () => {
  expect(removeDuplicates([1, "1", 1])).toEqual([1, "1"]);
});
test("doesn't change the original array", () => {
  const items = [3, 3, 3];
  removeDuplicates(items);
  expect(items).toEqual([3, 3, 3]);
});
```

hint: A `Set` only keeps unique values — and it remembers the order they were first added.
hint: Turn the Set back into an array with spread: `[...new Set(items)]`.
hint: Loop version: keep a `seen` Set and a `result` array; push an item only if `!seen.has(item)`, then add it to `seen`.
:::

:::exercise Chunk an array
Write `chunk(items, size)` that splits an array into smaller arrays ("chunks") of length `size`. The last chunk holds whatever is left over. Don't change the original array.

Examples:
- `chunk([1, 2, 3, 4, 5], 2)` → `[[1, 2], [3, 4], [5]]`
- `chunk(["a", "b", "c"], 5)` → `[["a", "b", "c"]]`
- `chunk([], 3)` → `[]`

```js starter
function chunk(items, size) {
  // your code here
}
```

```js solution
function chunk(items, size) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
```

```js tests
test("chunk([1, 2, 3, 4, 5], 2) returns [[1, 2], [3, 4], [5]]", () => {
  expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
});
test("splits evenly when possible", () => {
  expect(chunk([1, 2, 3, 4, 5, 6], 3)).toEqual([[1, 2, 3], [4, 5, 6]]);
});
test("a size bigger than the array gives one chunk", () => {
  expect(chunk(["a", "b", "c"], 5)).toEqual([["a", "b", "c"]]);
});
test("size 1 puts every item in its own chunk", () => {
  expect(chunk([7, 8], 1)).toEqual([[7], [8]]);
});
test("an empty array gives []", () => {
  expect(chunk([], 3)).toEqual([]);
});
test("doesn't change the original array", () => {
  const items = [1, 2, 3];
  chunk(items, 2);
  expect(items).toEqual([1, 2, 3]);
});
```

hint: Use a `for` loop that jumps by `size`: `for (let i = 0; i < items.length; i += size)`.
hint: Each chunk is `items.slice(i, i + size)` — `slice` doesn't mind if `i + size` goes past the end.
hint: Push each chunk into a `chunks` array and return it.
:::

## Round 2: comparing values

Round 2 is about **comparing**: values inside one array, and values across two arrays. Watch out for duplicates — they're the edge case that breaks most first attempts.

:::mistake Two sort traps in one
Without a compare function, `sort` compares values **as text**, so numbers end up in a strange order. And `sort` **changes the original array** — so copy it first (with `[...array]` or `toSorted()`):

```js run
const ages = [40, 100, 9, 3];
console.log([...ages].sort()); // [100, 3, 40, 9]  ← "1" comes before "3" as text!
console.log([...ages].sort((a, b) => a - b)); // [3, 9, 40, 100]
console.log([...ages].sort((a, b) => b - a)); // [100, 40, 9, 3]
console.log(ages); // [40, 100, 9, 3]  ← untouched, because we sorted copies
```
:::

:::exercise Second largest
Write `secondLargest(numbers)` that returns the **second-largest distinct value** in the array. Duplicates count once: in `[9, 9, 4]` the largest is 9 and the second largest is 4. If there is no second distinct value, return `null`. Don't change the original array.

Examples:
- `secondLargest([5, 1, 9, 7])` → `7`
- `secondLargest([9, 9, 4])` → `4`
- `secondLargest([3, 3])` → `null`

```js starter
function secondLargest(numbers) {
  // your code here
}
```

```js solution
function secondLargest(numbers) {
  const unique = [...new Set(numbers)].sort((a, b) => b - a);
  return unique.length >= 2 ? unique[1] : null;
}
```

```js tests
test("secondLargest([5, 1, 9, 7]) returns 7", () => {
  expect(secondLargest([5, 1, 9, 7])).toBe(7);
});
test("duplicates count once: secondLargest([9, 9, 4]) returns 4", () => {
  expect(secondLargest([9, 9, 4])).toBe(4);
});
test("returns null when there's no second distinct value", () => {
  expect(secondLargest([3, 3])).toBeNull();
  expect(secondLargest([8])).toBeNull();
  expect(secondLargest([])).toBeNull();
});
test("works with negative numbers", () => {
  expect(secondLargest([-1, -5, -3])).toBe(-3);
});
test("sorts numbers as numbers, not as text", () => {
  expect(secondLargest([100, 25, 9])).toBe(25);
  expect(secondLargest([2, 10, 3])).toBe(3);
});
test("doesn't change the original array", () => {
  const numbers = [2, 8, 5];
  secondLargest(numbers);
  expect(numbers).toEqual([2, 8, 5]);
});
```

hint: First remove duplicates with a Set, so `[9, 9, 4]` becomes `[9, 4]`.
hint: Sort the unique values from biggest to smallest with `sort((a, b) => b - a)` — without the compare function, `sort` compares numbers as text (`100` before `25`!).
hint: If the sorted unique array has at least 2 items, return the item at index `1`; otherwise return `null`.
:::

:::exercise Intersection: what's in both?
Write `intersection(first, second)` that returns a new array of the values that appear in **both** arrays. Each value appears only once in the result, in the order it appears in `first`.

Examples:
- `intersection([1, 2, 3, 4], [2, 4, 6])` → `[2, 4]`
- `intersection(["ana", "leo", "maya"], ["maya", "sam", "ana"])` → `["ana", "maya"]`
- `intersection([1, 1, 2], [1])` → `[1]`

```js starter
function intersection(first, second) {
  // your code here
}
```

```js solution
function intersection(first, second) {
  const inSecond = new Set(second);
  const result = [];
  for (const item of first) {
    if (inSecond.has(item) && !result.includes(item)) {
      result.push(item);
    }
  }
  return result;
}
```

```js tests
test("intersection([1, 2, 3, 4], [2, 4, 6]) returns [2, 4]", () => {
  expect(intersection([1, 2, 3, 4], [2, 4, 6])).toEqual([2, 4]);
});
test("keeps the order of the first array: mutual friends", () => {
  expect(intersection(["ana", "leo", "maya"], ["maya", "sam", "ana"])).toEqual(["ana", "maya"]);
});
test("each value appears only once: intersection([1, 1, 2], [1]) returns [1]", () => {
  expect(intersection([1, 1, 2], [1])).toEqual([1]);
});
test("no common values gives []", () => {
  expect(intersection([1, 2], [3, 4])).toEqual([]);
});
test("works when an array is empty", () => {
  expect(intersection([], [1, 2])).toEqual([]);
  expect(intersection([1, 2], [])).toEqual([]);
});
```

hint: Put the second array into a Set: `const inSecond = new Set(second);` — now checking membership is instant.
hint: Loop over `first` and keep an item if `inSecond.has(item)`.
hint: To avoid duplicates in the result, also check `!result.includes(item)` before pushing (or remove duplicates from `first` with a Set first).
:::

## Round 3: reshaping arrays

The final round reshapes arrays: rotating them, zipping two together, and flattening nested arrays of any depth. The last one needs **recursion** — a function that calls itself for each nested array (see [Recursion](lesson:recursion) if you want a refresher).

Here's the recursive idea on a simpler job — **counting** the values in a nested array. When an item is itself an array, the function asks *itself* to count that smaller array:

```js run
function countValues(items) {
  let count = 0;
  for (const item of items) {
    count += Array.isArray(item) ? countValues(item) : 1;
  }
  return count;
}

console.log(countValues([1, [2, 3], [[4]]])); // 4
console.log(countValues([[], [[]]])); // 0
```

:::quiz
You rotate `[1, 2, 3, 4, 5]` to the right by **7** steps (each step moves the last item to the front). Which smaller number of steps gives exactly the same result?

- [ ] 7 — there's no shortcut
- [x] 2
- [ ] 5
- [ ] 3
---
Rotating by the array's length (5) puts every item back where it started — a full circle. So 7 steps is the same as 5 + 2, which is the same as 2 steps. That's the remainder: `7 % 5 === 2`. Using `%` saves pointless work and handles huge step counts.
:::

:::exercise Rotate an array
Write `rotate(items, steps)` that returns a **new** array rotated to the **right** by `steps` (a whole number, 0 or more): the last `steps` items move to the front. Don't change the original array.

Examples:
- `rotate([1, 2, 3, 4, 5], 2)` → `[4, 5, 1, 2, 3]`
- `rotate([1, 2, 3, 4, 5], 7)` → `[4, 5, 1, 2, 3]` (7 steps = a full circle + 2)
- `rotate(["a", "b"], 0)` → `["a", "b"]`
- `rotate([], 3)` → `[]`

```js starter
function rotate(items, steps) {
  // your code here
}
```

```js solution
function rotate(items, steps) {
  if (items.length === 0) return [];
  const shift = steps % items.length;
  const cut = items.length - shift;
  return [...items.slice(cut), ...items.slice(0, cut)];
}
```

```js tests
test("rotate([1, 2, 3, 4, 5], 2) returns [4, 5, 1, 2, 3]", () => {
  expect(rotate([1, 2, 3, 4, 5], 2)).toEqual([4, 5, 1, 2, 3]);
});
test("steps bigger than the length wrap around: 7 steps on 5 items", () => {
  expect(rotate([1, 2, 3, 4, 5], 7)).toEqual([4, 5, 1, 2, 3]);
});
test("0 steps or a full circle gives the same order", () => {
  expect(rotate(["a", "b"], 0)).toEqual(["a", "b"]);
  expect(rotate(["a", "b", "c"], 3)).toEqual(["a", "b", "c"]);
});
test("an empty array gives []", () => {
  expect(rotate([], 3)).toEqual([]);
});
test("returns a new array and doesn't change the original", () => {
  const items = [1, 2, 3];
  const result = rotate(items, 1);
  expect(result).toEqual([3, 1, 2]);
  expect(items).toEqual([1, 2, 3]);
  expect(rotate(items, 0)).not.toBe(items);
});
```

hint: Handle the empty array first, then shrink the steps with `steps % items.length`.
hint: Find where to cut: `const cut = items.length - shift;` The part after the cut goes to the front.
hint: `return [...items.slice(cut), ...items.slice(0, cut)];`
:::

:::exercise Zip two arrays
Write `zip(first, second)` that pairs up items by position: it returns an array of `[firstItem, secondItem]` pairs. If the arrays have different lengths, stop at the end of the **shorter** one.

Examples:
- `zip(["Ana", "Leo"], [90, 75])` → `[["Ana", 90], ["Leo", 75]]`
- `zip([1, 2, 3], ["a", "b"])` → `[[1, "a"], [2, "b"]]`
- `zip([], [1, 2])` → `[]`

```js starter
function zip(first, second) {
  // your code here
}
```

```js solution
function zip(first, second) {
  const length = Math.min(first.length, second.length);
  const pairs = [];
  for (let i = 0; i < length; i++) {
    pairs.push([first[i], second[i]]);
  }
  return pairs;
}
```

```js tests
test("zip(['Ana', 'Leo'], [90, 75]) returns [['Ana', 90], ['Leo', 75]]", () => {
  expect(zip(["Ana", "Leo"], [90, 75])).toEqual([["Ana", 90], ["Leo", 75]]);
});
test("stops at the shorter array (first is longer)", () => {
  expect(zip([1, 2, 3], ["a", "b"])).toEqual([[1, "a"], [2, "b"]]);
});
test("stops at the shorter array (second is longer)", () => {
  expect(zip([true], [1, 2, 3])).toEqual([[true, 1]]);
});
test("an empty array gives []", () => {
  expect(zip([], [1, 2])).toEqual([]);
});
```

hint: The number of pairs is the length of the shorter array: `Math.min(first.length, second.length)`.
hint: Loop with an index `i` from 0 up to that length.
hint: Each pair is `[first[i], second[i]]` — push it into a `pairs` array.
:::

:::exercise Deep flatten
Write `deepFlatten(items)` that takes an array which may contain arrays, which may contain arrays... to **any depth**, and returns one flat array of all the values, in order. Don't use the built-in `flat()` — build it yourself with recursion.

Examples:
- `deepFlatten([1, [2, 3], 4])` → `[1, 2, 3, 4]`
- `deepFlatten([1, [2, [3, [4, [5]]]]])` → `[1, 2, 3, 4, 5]`
- `deepFlatten([[], [[]]])` → `[]`

```js starter
function deepFlatten(items) {
  // your code here
}
```

```js solution
function deepFlatten(items) {
  const result = [];
  for (const item of items) {
    if (Array.isArray(item)) {
      result.push(...deepFlatten(item));
    } else {
      result.push(item);
    }
  }
  return result;
}
```

```js tests
test("deepFlatten([1, [2, 3], 4]) returns [1, 2, 3, 4]", () => {
  expect(deepFlatten([1, [2, 3], 4])).toEqual([1, 2, 3, 4]);
});
test("flattens any depth: [1, [2, [3, [4, [5]]]]]", () => {
  expect(deepFlatten([1, [2, [3, [4, [5]]]]])).toEqual([1, 2, 3, 4, 5]);
});
test("empty nested arrays disappear", () => {
  expect(deepFlatten([[], [[]]])).toEqual([]);
  expect(deepFlatten([])).toEqual([]);
});
test("keeps non-array values like strings and objects as they are", () => {
  expect(deepFlatten(["hi", [{ id: 1 }, ["yo"]]])).toEqual(["hi", { id: 1 }, "yo"]);
});
test("an already-flat array stays the same", () => {
  expect(deepFlatten([1, 2, 3])).toEqual([1, 2, 3]);
});
test("doesn't use the built-in flat()", () => {
  expect($code).not.toMatch(/\.flat\s*\(/);
});
```

hint: Loop over the items. For each one, ask: `Array.isArray(item)`?
hint: If it's **not** an array, push it into the result. If it **is** an array, that's a smaller version of the same problem — call `deepFlatten(item)` on it (recursion!).
hint: Add all values of the recursive result with spread: `result.push(...deepFlatten(item));`
:::

## Recap

:::summary
- Most array problems combine a few patterns: build a new array, track what you've seen with a `Set`, cut pieces with `slice`, combine two arrays by index, and recurse into nested arrays.
- `[...new Set(items)]` removes duplicates and keeps the order of first appearance.
- `set.has(x)` is instant, while `array.includes(x)` checks items one by one — prefer a Set for lookups inside loops.
- `slice(start, end)` copies part of an array without changing it; negative indexes count from the end.
- Chunking: `for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));`
- Use `steps % length` when something "wraps around", like rotating an array.
- Sort numbers with a compare function: `sort((a, b) => b - a)` for biggest first.
- Recursion handles nesting of any depth: if an item is an array, call the same function on it.
:::

:::glossary
- **Deduplicate**: To remove repeated values from a list so each value appears only once.
- **Chunk**: One of the smaller, equal-sized groups a list is split into (the last group may be smaller).
- **Intersection**: The values that two lists have in common.
- **Zip**: To combine two lists into one list of pairs, matching items by position.
- **Flatten**: To turn a list that contains lists into a single, non-nested list.
:::

Next up: [Classic Interview Problems](lesson:challenges-classic) — FizzBuzz, Fibonacci, two-sum, binary search, and how to tell if your code is fast.
