---
id: array-searching
title: Searching Arrays
subtitle: Is it there? Where is it? Does anything match?
minutes: 20
---

"Is this username already taken?" "Is milk on my shopping list?" "Which is the first flight under $100?" "Are **all** the form fields filled in?" Apps ask questions like these about lists all day long. You could write a loop every time, but arrays come with a set of ready-made **search methods** that answer these questions in a single line.

:::goals
- Check whether an array contains a value with `includes`
- Find the position of a value with `indexOf` and `lastIndexOf`
- Find items that match a rule with `find`, `findIndex` and `findLast`
- Ask yes/no questions about a whole list with `some` and `every`
- Pick the right search method for each question
:::

## Searching by hand vs. built-in tools

Here's how you could check if `"eggs"` is on a shopping list using what you already know: a loop and a `found` flag.

```js run
const shoppingList = ["milk", "eggs", "bread"];
let found = false;

for (const item of shoppingList) {
  if (item === "eggs") {
    found = true;
    break;
  }
}

console.log(found); // true
```

It works, but it's eight lines for a simple question. Arrays have methods that do this loop for you:

```js run
const shoppingList = ["milk", "eggs", "bread"];
console.log(shoppingList.includes("eggs")); // true
```

:::analogy
Using a search method is like pressing <kbd>Ctrl</kbd> + <kbd>F</kbd> in a document instead of reading every line yourself. The computer still checks the items one by one behind the scenes, but you only have to say **what** you're looking for.
:::

Different questions need different tools. Here's what's coming:

- **Is it there?** → `includes`
- **Where is it?** → `indexOf`, `lastIndexOf`
- **Which item matches my rule?** → `find`, `findIndex`, `findLast`
- **Does any / every item match?** → `some`, `every`

## includes: is it in there?

`includes(value)` returns `true` if the value is somewhere in the array, and `false` if not:

```js run
const shoppingList = ["milk", "eggs", "bread"];

console.log(shoppingList.includes("eggs")); // true
console.log(shoppingList.includes("cheese")); // false
```

It compares items the same way `===` does (with one tiny exception: `includes` *can* find `NaN`, even though `NaN === NaN` is `false`), so the **type** and **exact spelling** must match:

```js run
const luckyNumbers = [7, 13, 21];

console.log(luckyNumbers.includes(13)); // true
console.log(luckyNumbers.includes("13")); // false (a string is not a number)
```

:::mistake Forgetting that includes is case-sensitive
`"JavaScript"` and `"javascript"` are different strings. When the text comes from a user, convert it to one case first:

```js run
const tags = ["javascript", "css", "html"];
const userInput = "JavaScript";

console.log(tags.includes(userInput)); // false ❌
console.log(tags.includes(userInput.toLowerCase())); // true ✅
```
:::

Quick yes/no checks like these are everywhere in real apps:

:::realworld
- **Sign-up forms** check `takenUsernames.includes(newName)` to say "Sorry, that name is taken".
- **Instagram** can check whether your user ID is in a post's list of likes, to show the heart filled in or empty.
- **Shops** check `validCoupons.includes(code)` before giving you a discount.
:::

:::quiz
What does this code print?

```js
const ages = [18, 21, 30];
console.log(ages.includes("21"));
```

- [ ] true
- [x] false
- [ ] 1
- [ ] undefined
---
`includes` uses strict comparison, like `===`. The array holds the **number** `21`, but we searched for the **string** `"21"`, so there's no match. And `includes` always answers with `true` or `false`, never an index.
:::

## indexOf and lastIndexOf: where is it?

Sometimes you need to know **where** an item is. `indexOf(value)` returns the index of the **first** match, and `lastIndexOf(value)` returns the index of the **last** match. If there's no match, both return **`-1`**, a number that can never be a real index.

```js run
const colors = ["red", "blue", "green", "blue"];

console.log(colors.indexOf("blue")); // 1
console.log(colors.lastIndexOf("blue")); // 3
console.log(colors.indexOf("pink")); // -1
```

A common use is removing an item when you know its **value** but not its position. Find the index, then `splice` it out:

```js run
const cart = ["apple", "banana", "cherry"];
const position = cart.indexOf("banana");

if (position !== -1) {
  cart.splice(position, 1);
}

console.log(cart); // ["apple", "cherry"]
```

The `if (position !== -1)` check matters: `splice(-1, 1)` would remove the **last** item, which is definitely not what you want when nothing was found!

:::mistake Using indexOf directly in an if
The first item has index `0`, and `0` is **falsy**. Meanwhile "not found" is `-1`, which is **truthy**. So this check gets it backwards:

```js run
const colors = ["red", "blue"];

if (colors.indexOf("red")) {
  console.log("Found red!");
} else {
  console.log("No red..."); // No red... ← runs, because indexOf returned 0
}
```

Fix: compare with `-1` (`if (colors.indexOf("red") !== -1)`), or, if you only need yes/no, use `includes`, which returns a real boolean.
:::

:::quiz
What does this code print?

```js
const letters = ["a", "b", "c", "b"];
console.log(letters.indexOf("b"), letters.indexOf("z"));
```

- [x] `1 -1`
- [ ] `1 undefined`
- [ ] `3 -1`
- [ ] `2 0`
---
`indexOf` returns the **first** match, which is index `1` (`lastIndexOf` would give `3`). When nothing matches, it returns `-1`, not `undefined`.
:::

## find and findIndex: search with a rule

`includes` and `indexOf` need the **exact** value. But often you're looking for "the first price over $50" or "the first word that starts with b". For that, use `find` with a **callback**: a small function that tests one item and returns `true` or `false`.

```js run
const prices = [12, 45, 80, 23, 99];

const firstExpensive = prices.find((price) => price > 50);
console.log(firstExpensive); // 80

const position = prices.findIndex((price) => price > 50);
console.log(position); // 2
```

`find` calls your callback on each item, in order, and **stops at the first `true`**:

| Item | `price > 50`? | What `find` does |
| --- | --- | --- |
| `12` | `false` | keeps looking |
| `45` | `false` | keeps looking |
| `80` | `true` | stops and returns `80` |

The items `23` and `99` are never even checked. `findIndex` works the same way but returns the **index** (`2`) instead of the item.

When nothing passes the test, `find` returns `undefined` and `findIndex` returns `-1`:

```js run
const scores = [55, 62, 48];

console.log(scores.find((score) => score === 100)); // undefined
console.log(scores.findIndex((score) => score === 100)); // -1
```

To search from the **end** instead, use `findLast` and `findLastIndex`. They're handy for "the most recent" item when new items are added at the end:

```js run
const temperatures = [12, 25, 8, 31, 19];

console.log(temperatures.findLast((temp) => temp > 20)); // 31
console.log(temperatures.findLastIndex((temp) => temp > 20)); // 3
```

The callback can test anything that gives `true` or `false`, such as the first letter of a word:

```js run
const words = ["apple", "banana", "blueberry", "cherry"];
const firstB = words.find((word) => word[0] === "b");

console.log(firstB); // banana
```

:::tip
A callback that answers yes/no about an item is often called a **test function** (or a *predicate*). Name its parameter after **one** item: `prices.find((price) => ...)`, `words.find((word) => ...)`. Your code will read almost like English.
:::

:::quiz
What does this code print?

```js
const nums = [3, 8, 12, 5, 20];
console.log(nums.find((n) => n > 10));
```

- [ ] `[12, 20]`
- [x] `12`
- [ ] `2`
- [ ] `true`
---
`find` returns the **first item** that passes the test, `12`, and stops there. It doesn't collect all matches (that's `filter`, coming in the next lesson), it doesn't return the index (that's `findIndex`), and it doesn't return `true` (that's `some`).
:::

## some and every: yes/no about the whole list

Sometimes you don't need a specific item, only an answer about the **whole list**:

- `some(test)` → `true` if **at least one** item passes.
- `every(test)` → `true` if **all** items pass.

```js run
const scores = [72, 95, 48, 88];

console.log(scores.some((score) => score < 50)); // true
console.log(scores.every((score) => score >= 50)); // false
console.log(scores.every((score) => score > 0)); // true
```

Picture a teacher asking the class: "Did **anyone** finish the bonus question?" is `some`. "Did **everyone** hand in their homework?" is `every`. Both stop early: `some` stops at the first `true`, and `every` stops at the first `false`.

What about an **empty** array? `some` returns `false` (nobody passed), and `every` returns `true` (nobody failed!). That second one surprises people, so keep it in mind:

```js run
const noScores = [];

console.log(noScores.some((score) => score < 50)); // false
console.log(noScores.every((score) => score >= 50)); // true
```

:::realworld
- A **sign-up form** enables its Submit button only when `fields.every((field) => field !== "")`, meaning every field is filled in.
- A **shop** shows a warning if `cartQuantities.some((qty) => qty > 10)`.
- A **to-do app** can show a "🎉 All done!" message once every task is marked as done.
:::

## Choosing the right search tool

Here's every search method in one table:

| Question | Method | Gives back | If nothing matches |
| --- | --- | --- | --- |
| Is this exact value in the list? | `includes(value)` | `true` / `false` | `false` |
| Where is this exact value? | `indexOf(value)` | index | `-1` |
| Where is it, searching from the end? | `lastIndexOf(value)` | index | `-1` |
| Which is the first item that passes my test? | `find(test)` | the item | `undefined` |
| Where is that item? | `findIndex(test)` | index | `-1` |
| Same, but searching from the end | `findLast(test)` / `findLastIndex(test)` | item / index | `undefined` / `-1` |
| Does at least one item pass? | `some(test)` | `true` / `false` | `false` |
| Do all items pass? | `every(test)` | `true` / `false` | `true` for an empty array |

A quick rule: if you know the **exact value**, use `includes` or `indexOf`. If you have a **rule** ("over 50", "starts with b"), use the methods that take a test function.

:::info Coming soon: searching real data
In the Objects module you'll store richer data, like users with names and IDs. That's where `find` really shines: "find the user whose id is 42" becomes a single line.
:::

:::quiz
You want to highlight the first score **above 90** in a list of scores, so you need its **position**. Which method should you use?

- [ ] `indexOf`
- [ ] `find`
- [x] `findIndex`
- [ ] `some`
---
You have a **rule** (above 90), not an exact value, so `indexOf` can't help. `find` would give you the score itself, and `some` only says yes or no. `findIndex` gives the **index** of the first item that passes the test.
:::

## Practice time

Three searches to write. Each one can be done in very little code if you pick the right method!

:::exercise Is that username taken?
Usernames are stored in **lowercase**. Write a function `isUsernameTaken(usernames, newName)` that returns `true` if `newName` is already in the list, **ignoring upper/lower case**, and `false` otherwise.

Examples:

- `isUsernameTaken(["maya", "leo"], "Maya")` → `true`
- `isUsernameTaken(["maya", "leo"], "sam")` → `false`

```js starter
function isUsernameTaken(usernames, newName) {
  // your code here
}
```

```js solution
function isUsernameTaken(usernames, newName) {
  return usernames.includes(newName.toLowerCase());
}
```

```js tests
test('isUsernameTaken(["maya", "leo"], "Maya") returns true', () => {
  expect(isUsernameTaken(["maya", "leo"], "Maya")).toBe(true);
});
test('isUsernameTaken(["maya", "leo"], "sam") returns false', () => {
  expect(isUsernameTaken(["maya", "leo"], "sam")).toBe(false);
});
test('ignores case completely: isUsernameTaken(["coder42"], "CODER42") returns true', () => {
  expect(isUsernameTaken(["coder42"], "CODER42")).toBe(true);
});
test("returns false for an empty list", () => {
  expect(isUsernameTaken([], "anyone")).toBe(false);
});
```

hint: Which method answers "is this exact value in the list?" with `true` or `false`?
hint: The stored names are lowercase, so convert `newName` with `.toLowerCase()` before searching.
hint: `return usernames.includes(newName.toLowerCase());`
:::

:::exercise First failing score
Write a function `findFirstFailing(scores)` that returns the **index** of the first score **below 50**. If no score is below 50, return `-1`.

Example: `findFirstFailing([72, 95, 48, 30])` → `2`

```js starter
function findFirstFailing(scores) {
  // your code here
}
```

```js solution
function findFirstFailing(scores) {
  return scores.findIndex((score) => score < 50);
}
```

```js tests
test("findFirstFailing([72, 95, 48, 30]) returns 2", () => {
  expect(findFirstFailing([72, 95, 48, 30])).toBe(2);
});
test("returns -1 when everyone passes: findFirstFailing([60, 70]) returns -1", () => {
  expect(findFirstFailing([60, 70])).toBe(-1);
});
test("finds a failing score at the very start: findFirstFailing([10, 90]) returns 0", () => {
  expect(findFirstFailing([10, 90])).toBe(0);
});
test("exactly 50 is not failing: findFirstFailing([50, 49]) returns 1", () => {
  expect(findFirstFailing([50, 49])).toBe(1);
});
test("returns -1 for an empty array", () => {
  expect(findFirstFailing([])).toBe(-1);
});
```

hint: You need a **position**, and you have a **rule** (below 50). Check the table in the previous step.
hint: `findIndex` takes a test function, like `(score) => score < 50`.
hint: `findIndex` already returns `-1` when nothing matches, so `return scores.findIndex((score) => score < 50);` is all you need.
:::

:::exercise Weather report
Write a function `weatherReport(temps)` that looks at a list of temperatures and returns:

1. `"freezing alert"` if **some** temperature is below `0`.
2. Otherwise `"all warm"` if **every** temperature is `20` or more.
3. Otherwise `"mixed"`.

Check the rules in that order. You can assume the array is never empty.

Examples:

- `weatherReport([5, -2, 25])` → `"freezing alert"`
- `weatherReport([22, 25, 30])` → `"all warm"`
- `weatherReport([10, 22, 15])` → `"mixed"`

```js starter
function weatherReport(temps) {
  // your code here
}
```

```js solution
function weatherReport(temps) {
  if (temps.some((temp) => temp < 0)) {
    return "freezing alert";
  }
  if (temps.every((temp) => temp >= 20)) {
    return "all warm";
  }
  return "mixed";
}
```

```js tests
test('weatherReport([5, -2, 25]) returns "freezing alert"', () => {
  expect(weatherReport([5, -2, 25])).toBe("freezing alert");
});
test('weatherReport([22, 25, 30]) returns "all warm"', () => {
  expect(weatherReport([22, 25, 30])).toBe("all warm");
});
test('weatherReport([10, 22, 15]) returns "mixed"', () => {
  expect(weatherReport([10, 22, 15])).toBe("mixed");
});
test('exactly 20 counts as warm: weatherReport([20, 21]) returns "all warm"', () => {
  expect(weatherReport([20, 21])).toBe("all warm");
});
test('one freezing day is enough: weatherReport([30, 30, -1]) returns "freezing alert"', () => {
  expect(weatherReport([30, 30, -1])).toBe("freezing alert");
});
```

hint: "Some temperature is below 0" translates directly to `temps.some((temp) => temp < 0)`.
hint: "Every temperature is 20 or more" is `temps.every((temp) => temp >= 20)`.
hint: Use two `if` statements that `return` early, and `return "mixed";` at the end for everything else.
:::

## Recap

:::summary
- `arr.includes(value)` returns `true`/`false`. It's strict (`"5"` is not `5`) and case-sensitive.
- `arr.indexOf(value)` returns the index of the first match, or `-1` if not found; `lastIndexOf` searches from the end.
- Never write `if (arr.indexOf(x))`: index `0` is falsy. Compare with `!== -1` or use `includes`.
- `arr.find(test)` returns the first item for which the test returns `true`, or `undefined`; `findIndex` returns its index, or `-1`.
- `findLast` and `findLastIndex` work like `find`/`findIndex` but search from the end.
- `arr.some(test)` is `true` if at least one item passes; `arr.every(test)` is `true` if all items pass.
- On an empty array, `some` returns `false` and `every` returns `true`.
:::

:::glossary
- **Search method**: An array method that looks through the items for you, like `includes`, `indexOf` or `find`.
- **Test function**: A callback that looks at one item and returns `true` or `false`, used by `find`, `some`, `every` and others. Also called a *predicate*.
:::

Next up: [Transforming arrays: map & filter](lesson:map-filter) — turn one list into another and keep only the items you want, in a single line.
