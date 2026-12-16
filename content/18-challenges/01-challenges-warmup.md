---
id: challenges-warmup
title: Warm-up Challenges
subtitle: A method for solving any coding problem — then your first workout
minutes: 30
---

You know the whole language now. But knowing words isn't the same as writing a story: **solving problems** with code is a skill of its own. It's what coding interviews test, and it's what developers do all day. The good news? Problem solving isn't a magic talent — it's a **method** you can learn and practice, like a sport. This lesson gives you a simple 6-step method, then six warm-up challenges to train it.

:::goals
- Use a 6-step method to solve any coding problem
- Plan your solution in plain words (pseudocode) before writing code
- Test your own code with normal cases **and** edge cases
- Solve six warm-up challenges, from gentle to medium
:::

## How to solve any coding problem

When beginners see a challenge, they often start typing code immediately — and get stuck. Experienced developers do the opposite: they think first. Here's the method they use:

1. **Understand** the problem. Say it in your own words. What goes **in** (the input)? What should come **out** (the output)?
2. **Examples.** Write down a few inputs with the outputs you expect — including weird ones: an empty list, a single item, negative numbers. These unusual inputs are called **edge cases**.
3. **Plan in plain words.** Describe the steps in normal language (this is called **pseudocode**). No syntax, just logic. A precise step-by-step plan like this is called an **algorithm**.
4. **Code** your plan, one step at a time.
5. **Test** your code with all the examples from step 2.
6. **Improve.** Can it be clearer? Shorter? Faster? Do the tests still pass afterwards?

:::analogy
It's like assembling furniture. You don't grab a screwdriver and start screwing random parts together. You look at the picture of the finished piece (**understand**), check the parts list (**examples**), read the steps (**plan**), build it (**code**), give it a shake to see if it wobbles (**test**), and tighten anything loose (**improve**).
:::

### A worked example

Let's use the method on a small problem: *"Write a function that returns the average of an array of numbers."*

**1. Understand.** Input: an array of numbers. Output: one number — the total divided by how many numbers there are. A question to settle: what if the array is empty? The total would be `0`, and `0 / 0` gives `NaN`, which is unhelpful. Let's decide: an empty array returns `0`.

**2. Examples.**

| Input | Expected output | Why it's useful |
| --- | --- | --- |
| `[2, 4, 6]` | `4` | a normal case |
| `[5]` | `5` | edge case: one item |
| `[1, 2]` | `1.5` | the answer isn't a whole number |
| `[]` | `0` | edge case: empty array |

**3. Plan in plain words.**

```text
if the list is empty, return 0
add up all the numbers
divide the total by how many numbers there are
return the result
```

**4. Code.** Now each line of the plan turns into a line of code:

```js run
function average(numbers) {
  if (numbers.length === 0) return 0;
  let total = 0;
  for (const number of numbers) {
    total += number;
  }
  return total / numbers.length;
}

console.log(average([2, 4, 6])); // 4
console.log(average([5])); // 5
console.log(average([1, 2])); // 1.5
console.log(average([])); // 0
```

**5. Test.** All four examples give the expected output. ✅

**6. Improve.** The loop can be replaced with `reduce`, which many developers find clearer:

```js run
function average(numbers) {
  if (numbers.length === 0) return 0;
  const total = numbers.reduce((sum, number) => sum + number, 0);
  return total / numbers.length;
}

console.log(average([2, 4, 6])); // 4
console.log(average([])); // 0
```

:::quiz
You're asked to write `longestName(names)`, which returns the longest name in an array. Which of these is an **edge case** worth testing?

- [ ] `["Ana", "Benjamin", "Chloe"]`
- [x] `[]` — an empty array
- [ ] `["Maya", "Alexander"]`
---
Edge cases are unusual inputs at the "edges" of what's possible: empty arrays, a single item, ties, negative numbers, very large values. The other two options are normal cases. For `[]` you must decide what to return (maybe `""` or `null`) — and make sure your code doesn't crash.
:::

## Test your own code

The challenges in this course have automatic tests, but in real life (and in interviews) **you** are the tester. A tiny helper makes checking quick: it compares the actual result with the expected one and prints ✅ or ❌.

```js run
function check(actual, expected) {
  const passed = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${passed ? "✅" : "❌"} got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
}

function doubleAll(numbers) {
  return numbers.map((number) => number * 2);
}

check(doubleAll([1, 2, 3]), [2, 4, 6]); // ✅ got [2,4,6], expected [2,4,6]
check(doubleAll([]), []); // ✅ got [], expected []
check(doubleAll([-5]), [-10]); // ✅ got [-10], expected [-10]
```

Each `check(...)` line is one **test case**: an input together with the output you expect. `JSON.stringify` turns arrays and objects into text, so two arrays with the same content compare as equal. (That's a quick trick for simple data — it isn't perfect for every value, but it's great for practice.)

:::try
Break `doubleAll` on purpose — change `* 2` to `+ 2` — and run again. Watch the ❌ lines tell you exactly which cases fail. That's the power of having tests ready *before* you change code.
:::

:::mistake The three classic challenge mistakes
1. **Printing instead of returning.** The tests check what your function **returns**. `console.log(result)` shows it on screen but returns `undefined`. Always end with `return result;`.
2. **Changing the input.** `numbers.sort()` or `numbers.reverse()` changes the caller's array. Copy first: `[...numbers].sort(...)` or `numbers.toSorted(...)`.
3. **Forgetting edge cases.** Code that works for `[3, 9, 2]` might crash or give nonsense for `[]`. Test the empty case every time.
:::

When you get stuck:

- **Trace it by hand.** Write a trace table with each variable's value, step by step.
- **Make the input smaller.** If `[4, 8, 1, 9]` fails, try `[4]`, then `[4, 8]`.
- **Log inside the loop.** `console.log(i, total)` shows what's really happening.
- **Explain it out loud** to a friend, a pet or a rubber duck. Saying each step often reveals the bug.

Here's what logging inside a loop looks like — it prints a live trace table for you:

```js run
const prices = [4, 10, 6];
let total = 0;
for (let i = 0; i < prices.length; i++) {
  total += prices[i];
  console.log(`i = ${i}, price = ${prices[i]}, total = ${total}`);
}
// i = 0, price = 4, total = 4
// i = 1, price = 10, total = 14
// i = 2, price = 6, total = 20
```

:::realworld
Technical interviews at companies like Google, Amazon and Microsoft use problems very much like the ones in this module. Interviewers care about **how** you think as much as the final code — so they love it when candidates restate the problem, ask about edge cases, and talk through a plan before coding. That's exactly the method you're practicing here.
:::

## Round 1: totals, maximums and counts

Time to train! These first three challenges all use a **loop with a variable that you update** — an accumulator, a "best so far", or a counter.

Before you start, a quick prediction:

:::quiz
A first try at `findMax` looks like this. What does `findMax([-7, -2, -9])` return?

```js
function findMax(numbers) {
  let max = 0;
  for (const number of numbers) {
    if (number > max) max = number;
  }
  return max;
}
```

- [ ] -2
- [x] 0
- [ ] -9
- [ ] undefined
---
`max` starts at `0`, and none of the negative numbers is bigger than `0`, so `max` never changes. The function returns `0` — a number that isn't even in the array! The fix: start with the **first item** of the array (`let max = numbers[0];`) instead of a made-up value.
:::

:::exercise Sum it up
Write `sum(numbers)` that returns the total of all numbers in the array. An empty array returns `0`.

Examples:
- `sum([1, 2, 3])` → `6`
- `sum([10, -4])` → `6`
- `sum([])` → `0`

```js starter
function sum(numbers) {
  // your code here
}
```

```js solution
function sum(numbers) {
  let total = 0;
  for (const number of numbers) {
    total += number;
  }
  return total;
}
```

```js tests
test("sum([1, 2, 3]) returns 6", () => {
  expect(sum([1, 2, 3])).toBe(6);
});
test("works with negative numbers: sum([10, -4]) returns 6", () => {
  expect(sum([10, -4])).toBe(6);
});
test("sum([]) returns 0", () => {
  expect(sum([])).toBe(0);
});
test("works with a single number", () => {
  expect(sum([42])).toBe(42);
});
test("works with decimals: sum([0.5, 0.25]) returns 0.75", () => {
  expect(sum([0.5, 0.25])).toBeCloseTo(0.75);
});
```

hint: Plan: start a total at 0, add each number to it, return the total.
hint: `let total = 0;` then `for (const number of numbers) { total += number; }`
hint: Or in one line: `return numbers.reduce((total, number) => total + number, 0);` — the `0` at the end also handles the empty array.
:::

:::exercise Find the biggest number
Write `findMax(numbers)` that returns the largest number in the array. If the array is empty, return `null`. Don't change the original array, and don't use `Math.max`.

Examples:
- `findMax([3, 9, 2])` → `9`
- `findMax([-7, -2, -9])` → `-2`
- `findMax([])` → `null`

```js starter
function findMax(numbers) {
  // your code here
}
```

```js solution
function findMax(numbers) {
  if (numbers.length === 0) return null;
  let max = numbers[0];
  for (const number of numbers) {
    if (number > max) {
      max = number;
    }
  }
  return max;
}
```

```js tests
test("findMax([3, 9, 2]) returns 9", () => {
  expect(findMax([3, 9, 2])).toBe(9);
});
test("works with only negative numbers: findMax([-7, -2, -9]) returns -2", () => {
  expect(findMax([-7, -2, -9])).toBe(-2);
});
test("findMax([]) returns null", () => {
  expect(findMax([])).toBeNull();
});
test("works with one number and with the max at either end", () => {
  expect(findMax([5])).toBe(5);
  expect(findMax([10, 1, 2])).toBe(10);
  expect(findMax([1, 2, 10])).toBe(10);
});
test("doesn't change the original array", () => {
  const numbers = [4, 1, 8];
  findMax(numbers);
  expect(numbers).toEqual([4, 1, 8]);
});
test("doesn't use Math.max", () => {
  expect($code).not.toMatch(/Math\.max/);
});
```

hint: Handle the empty array first: `if (numbers.length === 0) return null;`
hint: Start "the best so far" with the first item: `let max = numbers[0];` — never with `0`.
hint: Loop through the numbers; whenever `number > max`, set `max = number`. Return `max` at the end.
:::

:::exercise Count the matches
Write `countOccurrences(items, target)` that returns how many items in the array are **strictly equal** (`===`) to `target`.

Examples:
- `countOccurrences(["a", "b", "a", "c", "a"], "a")` → `3`
- `countOccurrences([1, 2, 3], 7)` → `0`
- `countOccurrences([1, "1", 1], 1)` → `2` (the string `"1"` is not the number `1`)

```js starter
function countOccurrences(items, target) {
  // your code here
}
```

```js solution
function countOccurrences(items, target) {
  let count = 0;
  for (const item of items) {
    if (item === target) {
      count++;
    }
  }
  return count;
}
```

```js tests
test("counts strings: 'a' appears 3 times", () => {
  expect(countOccurrences(["a", "b", "a", "c", "a"], "a")).toBe(3);
});
test("returns 0 when there are no matches", () => {
  expect(countOccurrences([1, 2, 3], 7)).toBe(0);
});
test("uses strict equality: '1' doesn't count as 1", () => {
  expect(countOccurrences([1, "1", 1], 1)).toBe(2);
});
test("an empty array gives 0", () => {
  expect(countOccurrences([], "a")).toBe(0);
});
test("works with booleans", () => {
  expect(countOccurrences([true, false, true, true], true)).toBe(3);
});
```

hint: This is the **counter** pattern: start at 0, add 1 each time you find a match.
hint: Compare with `===`: `if (item === target) { count++; }`
hint: A shorter alternative: `return items.filter((item) => item === target).length;`
:::

## Round 2: text and numbers

Round 2 mixes strings and math. The key tools: `split`, `reverse` and `join` for flipping text; formulas and `Math.round` for conversions; and `%` (remainder) with `Math.floor` for splitting a total into parts. Here's that last trick on a movie that lasts 135 minutes:

```js run
const movieMinutes = 135;
const hours = Math.floor(movieMinutes / 60); // how many WHOLE hours fit
const minutes = movieMinutes % 60; // what's left over
console.log(`${hours}h ${minutes}min`); // 2h 15min
console.log(String(7).padStart(2, "0")); // 07
```

:::quiz
What does this return?

```js
"stressed".split("").reverse().join("");
```

- [ ] `["d", "e", "s", "s", "e", "r", "t", "s"]`
- [x] `"desserts"`
- [ ] `"stressed"`
- [ ] An error, because strings don't have `reverse`
---
`split("")` turns the string into an array of characters, `reverse()` flips the array, and `join("")` glues the characters back into a string: `"desserts"`. (Strings indeed have no `reverse` method — that's exactly why we go through an array.)
:::

:::exercise Reverse a string
Write `reverseString(text)` that returns the text backwards.

Examples:
- `reverseString("hello")` → `"olleh"`
- `reverseString("JS rocks")` → `"skcor SJ"`
- `reverseString("")` → `""`

```js starter
function reverseString(text) {
  // your code here
}
```

```js solution
function reverseString(text) {
  return text.split("").reverse().join("");
}
```

```js tests
test("reverseString('hello') returns 'olleh'", () => {
  expect(reverseString("hello")).toBe("olleh");
});
test("keeps spaces: 'JS rocks' becomes 'skcor SJ'", () => {
  expect(reverseString("JS rocks")).toBe("skcor SJ");
});
test("an empty string stays empty", () => {
  expect(reverseString("")).toBe("");
});
test("a single character stays the same", () => {
  expect(reverseString("a")).toBe("a");
});
test("a palindrome stays the same: 'racecar'", () => {
  expect(reverseString("racecar")).toBe("racecar");
});
```

hint: Strings can't be reversed directly, but arrays can.
hint: `text.split("")` gives an array of characters. Arrays have `.reverse()`, and `.join("")` turns them back into a string.
hint: Loop version: start with `let result = "";` and loop **backwards** from `text.length - 1` down to `0`, adding each character.
:::

:::exercise Temperature converter
Write `convertTemperature(degrees, unit)`:

- If `unit` is `"C"`, `degrees` is in Celsius: return it converted to **Fahrenheit** (`F = C × 9 / 5 + 32`).
- If `unit` is `"F"`, `degrees` is in Fahrenheit: return it converted to **Celsius** (`C = (F − 32) × 5 / 9`).
- Round the result to **1 decimal place** (as a number, not a string).
- For any other `unit`, return `null`.

Examples:
- `convertTemperature(100, "C")` → `212`
- `convertTemperature(98.6, "F")` → `37`
- `convertTemperature(37.5, "C")` → `99.5`
- `convertTemperature(20, "K")` → `null`

```js starter
function convertTemperature(degrees, unit) {
  // your code here
}
```

```js solution
function convertTemperature(degrees, unit) {
  let result;
  if (unit === "C") {
    result = (degrees * 9) / 5 + 32;
  } else if (unit === "F") {
    result = ((degrees - 32) * 5) / 9;
  } else {
    return null;
  }
  return Math.round(result * 10) / 10;
}
```

```js tests
test("100 °C is 212 °F", () => {
  expect(convertTemperature(100, "C")).toBe(212);
});
test("32 °F is 0 °C", () => {
  expect(convertTemperature(32, "F")).toBe(0);
});
test("98.6 °F is 37 °C (rounded to 1 decimal)", () => {
  expect(convertTemperature(98.6, "F")).toBe(37);
});
test("37.5 °C is 99.5 °F", () => {
  expect(convertTemperature(37.5, "C")).toBe(99.5);
});
test("rounds to 1 decimal: 21 °F is -6.1 °C", () => {
  expect(convertTemperature(21, "F")).toBe(-6.1);
});
test("-40 is the same in both scales", () => {
  expect(convertTemperature(-40, "C")).toBe(-40);
  expect(convertTemperature(-40, "F")).toBe(-40);
});
test("an unknown unit returns null", () => {
  expect(convertTemperature(20, "K")).toBeNull();
});
```

hint: Use `if (unit === "C") { ... } else if (unit === "F") { ... } else { return null; }`.
hint: Don't use `toFixed` here — it returns a **string**. To round to 1 decimal as a number: `Math.round(value * 10) / 10`.
hint: Celsius → Fahrenheit: `degrees * 9 / 5 + 32`. Fahrenheit → Celsius: `(degrees - 32) * 5 / 9`.
:::

:::exercise Video player clock
Video players like YouTube show times like `4:05` or `1:02:05`. Write `toClock(totalSeconds)` that turns a whole number of seconds into a time label:

- Under one hour: `"MM:SS"` — minutes and seconds, each with **2 digits**.
- One hour or more: `"H:MM:SS"` — hours with no padding, minutes and seconds with 2 digits.

Examples:
- `toClock(65)` → `"01:05"`
- `toClock(0)` → `"00:00"`
- `toClock(3725)` → `"1:02:05"` (1 hour, 2 minutes, 5 seconds)

```js starter
function toClock(totalSeconds) {
  // your code here
}
```

```js solution
function toClock(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}
```

```js tests
test("toClock(65) returns '01:05'", () => {
  expect(toClock(65)).toBe("01:05");
});
test("toClock(0) returns '00:00'", () => {
  expect(toClock(0)).toBe("00:00");
});
test("toClock(59) returns '00:59' and toClock(600) returns '10:00'", () => {
  expect(toClock(59)).toBe("00:59");
  expect(toClock(600)).toBe("10:00");
});
test("toClock(3725) returns '1:02:05'", () => {
  expect(toClock(3725)).toBe("1:02:05");
});
test("exactly one hour: toClock(3600) returns '1:00:00'", () => {
  expect(toClock(3600)).toBe("1:00:00");
});
test("long videos: toClock(45296) returns '12:34:56'", () => {
  expect(toClock(45296)).toBe("12:34:56");
});
```

hint: Split the total into parts: hours = `Math.floor(totalSeconds / 3600)`, seconds = `totalSeconds % 60`.
hint: Minutes are what's left after removing whole hours: `Math.floor((totalSeconds % 3600) / 60)`.
hint: Pad with `String(minutes).padStart(2, "0")`, then build the label with a template literal — and only include the hours when `hours > 0`.
:::

## Recap

:::summary
- The 6-step method: **understand** → **examples** (incl. edge cases) → **plan in plain words** → **code** → **test** → **improve**.
- **Edge cases** are unusual inputs (empty arrays, one item, negatives, ties, zero) — test them every time.
- **Pseudocode** is your plan written in plain language; each line usually becomes a line of code.
- Challenge functions must **return** their answer — `console.log` only displays it.
- Don't change the input: copy arrays before `sort`/`reverse`, or use `toSorted`/`toReversed`.
- For "the biggest/smallest", start with the **first item**, not with `0`.
- Round to 1 decimal as a number with `Math.round(value * 10) / 10` (`toFixed` returns a string).
:::

:::glossary
- **Algorithm**: A precise, step-by-step plan for solving a problem.
- **Edge case**: An unusual or extreme input, like an empty list or a single item, that can break code that works for normal inputs.
- **Pseudocode**: A plan for a program written in plain language instead of real code.
- **Test case**: One specific input together with the output you expect, used to check that code works.
:::

Next up: [String Challenges](lesson:challenges-strings) — palindromes, anagrams and word puzzles that train your text-handling skills.
