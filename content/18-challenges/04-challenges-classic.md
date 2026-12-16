---
id: challenges-classic
title: Classic Interview Problems
subtitle: FizzBuzz, Fibonacci, two-sum, brackets, binary search — and Big-O
minutes: 40
---

Some coding problems are so famous that almost every developer has solved them at least once: **FizzBuzz**, **Fibonacci**, **prime numbers**, **two-sum**, **matching brackets** and **binary search**. They keep showing up in job interviews because each one teaches a fundamental idea in just a few lines. In this lesson you'll solve all six — and learn to answer the interviewer's favorite follow-up question: *"How fast is your solution?"*

:::goals
- Describe how fast code is with informal **Big-O** notation: O(1), O(log n), O(n), O(n²)
- Trade a little memory for a lot of speed with a `Map`
- Use an array as a **stack** to match brackets
- Search a sorted list by halving it (binary search)
- Solve six classic interview problems
:::

## How fast is your code? Big-O in plain words

You can't measure an algorithm's speed in seconds — the same code runs faster on a new laptop than on an old phone. Instead, developers ask: **as the input gets bigger, how fast does the amount of work grow?** This is called the algorithm's **time complexity**. We call the size of the input **n** (for example, the number of items in an array).

The way to write the answer is called **Big-O notation**. Here are the ones you'll meet most:

| Big-O | Name | Typical code | Steps for n = 1,000 | Steps for n = 1,000,000 |
| --- | --- | --- | --- | --- |
| O(1) | constant | `array[5]`, `map.get(key)`, `set.has(x)` | 1 | 1 |
| O(log n) | logarithmic | binary search (halving each step) | ~10 | ~20 |
| O(n) | linear | one loop over the array | 1,000 | 1,000,000 |
| O(n log n) | "n log n" | sorting | ~10,000 | ~20,000,000 |
| O(n²) | quadratic | a loop inside a loop over the same array | 1,000,000 | 1,000,000,000,000 |

Look at the last column: for a million items, an O(n²) solution needs a **trillion** steps — many minutes or even hours of work — while O(n) needs a million (a few milliseconds) and O(log n) needs about 20!

:::analogy
Imagine finding the word "pizza" in a paper dictionary:

- **O(n)**: start at page 1 and read every page until you find it.
- **O(log n)**: open it in the middle. "Pizza" comes after "M", so throw away the first half. Open the remaining half in the middle... Each step halves the pages — you'll find it in about 10 steps.
- **O(1)**: someone tells you the exact page number. You go straight there.
:::

You can watch the difference by counting steps:

```js run
function countSingleLoop(n) {
  let steps = 0;
  for (let i = 0; i < n; i++) steps++;
  return steps;
}

function countNestedLoop(n) {
  let steps = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) steps++;
  }
  return steps;
}

function countHalvings(n) {
  let steps = 0;
  while (n > 1) {
    n = Math.floor(n / 2);
    steps++;
  }
  return steps;
}

console.log(countSingleLoop(1000)); // 1000
console.log(countNestedLoop(1000)); // 1000000
console.log(countHalvings(1000000)); // 19
```

Big-O is about the **big picture**, so we drop the small details: a function that does `2n + 5` steps is still just O(n) — it grows in a straight line.

:::mistake Hidden loops
Methods like `includes`, `indexOf`, `find` and `filter` contain a loop inside them. Calling one inside your own loop makes a loop inside a loop — O(n²) — even though you only typed one `for`:

```js
// O(n²): includes() scans the whole array for every item
for (const item of listA) {
  if (listB.includes(item)) matches++;
}

// O(n): build a Set once, then each has() is instant
const setB = new Set(listB);
for (const item of listA) {
  if (setB.has(item)) matches++;
}
```
:::

:::quiz
What is the Big-O of this function, where `n` is the length of `numbers`?

```js
function hasDuplicate(numbers) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] === numbers[j]) return true;
    }
  }
  return false;
}
```

- [ ] O(1)
- [ ] O(n)
- [x] O(n²)
- [ ] O(log n)
---
For each of the `n` numbers, the inner loop checks (up to) all the numbers after it — a loop inside a loop over the same array. That's about n × n / 2 comparisons, and Big-O drops the "/ 2", so it's O(n²). A `Set` could make it O(n): add each number and stop as soon as `set.has(number)` is already true.
:::

## Round 1: FizzBuzz and Fibonacci

**FizzBuzz** is the most famous interview warm-up of all time. It checks that you can combine a loop with conditions — and that you check them in the right order.

**Fibonacci** numbers start `0, 1`, and each next number is the sum of the two before it: `0, 1, 1, 2, 3, 5, 8, 13, 21...` The obvious recursive solution — `fib(n) = fib(n - 1) + fib(n - 2)` — is beautiful but painfully slow, because it recalculates the same values over and over. Count how many calls it makes:

| n | Calls made by the naive recursive version |
| --- | --- |
| 10 | 177 |
| 20 | 21,891 |
| 30 | 2,692,537 |
| 40 | 331,160,281 |

The calls roughly multiply by 1.6 every time n grows by 1 — that's **exponential** growth, usually written O(2ⁿ), and it's even worse than O(n²). A simple loop that remembers the last two numbers does the job in O(n).

:::exercise FizzBuzz
Write `fizzBuzz(n)` that returns an **array of strings** for the numbers from 1 to `n`:

- multiples of both 3 and 5 → `"FizzBuzz"`
- multiples of 3 → `"Fizz"`
- multiples of 5 → `"Buzz"`
- any other number → the number as a string, like `"7"`

Example: `fizzBuzz(5)` → `["1", "2", "Fizz", "4", "Buzz"]`

```js starter
function fizzBuzz(n) {
  // your code here
}
```

```js solution
function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) {
      result.push("FizzBuzz");
    } else if (i % 3 === 0) {
      result.push("Fizz");
    } else if (i % 5 === 0) {
      result.push("Buzz");
    } else {
      result.push(String(i));
    }
  }
  return result;
}
```

```js tests
test("fizzBuzz(5) returns ['1', '2', 'Fizz', '4', 'Buzz']", () => {
  expect(fizzBuzz(5)).toEqual(["1", "2", "Fizz", "4", "Buzz"]);
});
test("15 becomes 'FizzBuzz'", () => {
  expect(fizzBuzz(15)[14]).toBe("FizzBuzz");
});
test("returns n items, all strings", () => {
  const result = fizzBuzz(30);
  expect(result).toHaveLength(30);
  expect(result.every((item) => typeof item === "string")).toBe(true);
});
test("checks 'both' first: 30 is 'FizzBuzz', 9 is 'Fizz', 10 is 'Buzz'", () => {
  const result = fizzBuzz(30);
  expect(result[29]).toBe("FizzBuzz");
  expect(result[8]).toBe("Fizz");
  expect(result[9]).toBe("Buzz");
});
test("fizzBuzz(0) returns an empty array", () => {
  expect(fizzBuzz(0)).toEqual([]);
});
```

hint: Loop from `1` up to and including `n` (`i <= n`), pushing one string per number.
hint: Check "divisible by both" **first** — with `i % 15 === 0` (or `i % 3 === 0 && i % 5 === 0`). If you check 3 first, 15 would become "Fizz".
hint: For plain numbers, push `String(i)` so every item is a string.
:::

:::exercise Fast Fibonacci
Write `fibonacci(n)` that returns the n-th Fibonacci number, counting from `fibonacci(0) = 0` and `fibonacci(1) = 1`.

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fibonacci(n) | 0 | 1 | 1 | 2 | 3 | 5 | 8 | 55 |

It must be **fast**: `fibonacci(40)` should take a few microseconds, not seconds — so don't use the naive recursive version.

```js starter
function fibonacci(n) {
  // your code here
}
```

```js solution
function fibonacci(n) {
  let previous = 0;
  let current = 1;
  for (let i = 0; i < n; i++) {
    [previous, current] = [current, previous + current];
  }
  return previous;
}
```

```js tests
test("fibonacci(0) is 0 and fibonacci(1) is 1", () => {
  expect(fibonacci(0)).toBe(0);
  expect(fibonacci(1)).toBe(1);
});
test("fibonacci(2) is 1, fibonacci(6) is 8, fibonacci(10) is 55", () => {
  expect(fibonacci(2)).toBe(1);
  expect(fibonacci(6)).toBe(8);
  expect(fibonacci(10)).toBe(55);
});
test("fibonacci(20) is 6765", () => {
  expect(fibonacci(20)).toBe(6765);
});
test("is fast: fibonacci(40) returns 102334155 in well under 0.2 seconds", () => {
  const start = Date.now();
  expect(fibonacci(40)).toBe(102334155);
  expect(Date.now() - start).toBeLessThan(200);
});
```

hint: You only ever need the **last two** numbers. Keep them in two variables: `let previous = 0; let current = 1;`
hint: Each step, the new pair is `(current, previous + current)`. Destructuring updates both at once: `[previous, current] = [current, previous + current];`
hint: Repeat that step `n` times with a loop, then `return previous;` (check it by hand for n = 0, 1 and 2!)
:::

## Round 2: primes and two-sum

A **prime number** is a whole number greater than 1 that can only be divided evenly by 1 and itself: 2, 3, 5, 7, 11, 13... A smart shortcut: if `n` has a divisor bigger than its square root, it must also have one *smaller* than its square root (they come in pairs: 36 = 4 × 9). So you only need to test divisors up to `Math.sqrt(n)` — for a number around a billion, that's about 31,000 checks instead of a billion.

See the pairs for yourself — every divisor pair of 36 has one partner that is at most √36 = 6:

```js run
const n = 36;
for (let small = 1; small <= Math.sqrt(n); small++) {
  if (n % small === 0) {
    console.log(`${small} × ${n / small}`);
  }
}
// 1 × 36
// 2 × 18
// 3 × 12
// 4 × 9
// 6 × 6
```

:::quiz
To check whether `101` is prime, what is the **largest** divisor you need to try?

- [ ] 100
- [ ] 50
- [x] 10
- [ ] 2
---
√101 is about 10.05, so you only need to try divisors up to 10. If 101 had a divisor bigger than 10, its partner (101 ÷ that divisor) would be smaller than 10.05 — and you'd already have found the partner. None of 2…10 divides 101 evenly, so 101 is prime.
:::

**Two-sum** asks: in an array of numbers, which two add up to a target? The brute-force way checks every pair with a loop inside a loop — O(n²). The clever way walks through the array **once**, remembering every number it has seen (and where) in a `Map`. For each number, it asks the Map: *"Have I already seen the partner that completes the target?"* That's O(n), because `map.has()` is instant.

```js run
// The idea: for target 9, when we reach 7, we need a 2. Have we seen a 2?
const seen = new Map(); // number → index
seen.set(2, 0); // we saw the number 2 at index 0

const current = 7;
const needed = 9 - current;
console.log(needed); // 2
console.log(seen.has(needed)); // true
console.log(seen.get(needed)); // 0 — the partner is at index 0
```

:::realworld
Interviewers love two-sum because the jump from O(n²) to O(n) using a Map ("trading memory for speed") is a pattern you'll use constantly in real code: matching orders to payments, finding users who are in two lists, spotting repeated transactions in banking apps for fraud checks. The same "remember what you've seen" idea powers caches everywhere.
:::

:::exercise Is it prime?
Write `isPrime(n)` that returns `true` if the whole number `n` is prime, and `false` otherwise. Numbers below 2 (including 0 and negatives) are **not** prime. Only test divisors up to the square root of `n`, so it stays fast for big numbers.

Examples:
- `isPrime(7)` → `true`
- `isPrime(25)` → `false`
- `isPrime(1)` → `false`
- `isPrime(2147483647)` → `true` (a big prime!)

```js starter
function isPrime(n) {
  // your code here
}
```

```js solution
function isPrime(n) {
  if (n < 2) return false;
  for (let divisor = 2; divisor <= Math.sqrt(n); divisor++) {
    if (n % divisor === 0) {
      return false;
    }
  }
  return true;
}
```

```js tests
test("2, 3, 7 and 97 are prime", () => {
  expect(isPrime(2)).toBe(true);
  expect(isPrime(3)).toBe(true);
  expect(isPrime(7)).toBe(true);
  expect(isPrime(97)).toBe(true);
});
test("4, 9, 100 and 1,000,000 are not prime", () => {
  expect(isPrime(4)).toBe(false);
  expect(isPrime(9)).toBe(false);
  expect(isPrime(100)).toBe(false);
  expect(isPrime(1000000)).toBe(false);
});
test("squares of primes are not prime: 25 and 49", () => {
  expect(isPrime(25)).toBe(false);
  expect(isPrime(49)).toBe(false);
});
test("numbers below 2 are not prime: 1, 0, -7", () => {
  expect(isPrime(1)).toBe(false);
  expect(isPrime(0)).toBe(false);
  expect(isPrime(-7)).toBe(false);
});
test("handles big numbers quickly: 7919 and 2147483647 are prime", () => {
  expect(isPrime(7919)).toBe(true);
  expect(isPrime(2147483647)).toBe(true);
});
```

hint: Start with the edge case: `if (n < 2) return false;`
hint: Loop `divisor` from 2 while `divisor <= Math.sqrt(n)`. If `n % divisor === 0`, you found a divisor — return `false` right away.
hint: Use `<=`, not `<`: for 25, you must test the divisor 5 itself. If the loop finishes without finding a divisor, `return true;`
:::

:::exercise Two-sum
Write `twoSum(numbers, target)` that finds **two different positions** whose numbers add up to `target`, and returns their indexes as `[smallerIndex, biggerIndex]`. If there's no such pair, return `null`. You may not use the same position twice. Use a `Map` so it stays fast — one pass through the array.

Examples:
- `twoSum([2, 7, 11, 15], 9)` → `[0, 1]` (2 + 7)
- `twoSum([3, 2, 4], 6)` → `[1, 2]` (not `[0, 0]` — that would use the 3 twice)
- `twoSum([1, 2, 3], 100)` → `null`

```js starter
function twoSum(numbers, target) {
  // your code here
}
```

```js solution
function twoSum(numbers, target) {
  const seen = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i];
    if (seen.has(needed)) {
      return [seen.get(needed), i];
    }
    seen.set(numbers[i], i);
  }
  return null;
}
```

```js tests
test("twoSum([2, 7, 11, 15], 9) returns [0, 1]", () => {
  expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);
});
test("doesn't use the same position twice: twoSum([3, 2, 4], 6) returns [1, 2]", () => {
  expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);
});
test("equal numbers at different positions work: twoSum([3, 3], 6) returns [0, 1]", () => {
  expect(twoSum([3, 3], 6)).toEqual([0, 1]);
});
test("works with negative numbers", () => {
  expect(twoSum([-3, 4, 3, 90], 0)).toEqual([0, 2]);
});
test("returns null when no pair exists", () => {
  expect(twoSum([1, 2, 3], 100)).toBeNull();
  expect(twoSum([5], 10)).toBeNull();
  expect(twoSum([], 1)).toBeNull();
});
test("is fast on a big list (50,000 numbers) — one pass, not a loop inside a loop", () => {
  const numbers = Array.from({ length: 50000 }, (_, index) => index * 2);
  const start = Date.now();
  expect(twoSum(numbers, 199994)).toEqual([49998, 49999]);
  expect(Date.now() - start).toBeLessThan(150);
});
```

hint: For each number, the partner you need is `target - numbers[i]`.
hint: Keep a `Map` from number → index of everything you've **already passed**. If the Map has the needed partner, return `[seen.get(needed), i]`.
hint: Only add the current number to the Map **after** checking — that's what stops a number from pairing with itself.
:::

## Round 3: brackets and binary search

**Matching brackets** is a job for a **stack**: a list where you only add and remove at the top — last in, first out. A JavaScript array is a perfect stack with `push` (add to the top) and `pop` (take from the top):

```js run
const stack = [];
stack.push("(");
stack.push("[");
console.log(stack); // ["(", "["]
console.log(stack.pop()); // [ ← the last one added comes out first
console.log(stack.pop()); // (
console.log(stack.pop()); // undefined — the stack is empty
```

:::analogy
Brackets work like **Russian nesting dolls**: the last doll you opened must be the first one you close. In `([{}])`, the `{` was opened last, so it must close first. Every time you see an opening bracket, push it on the stack; every closing bracket must match whatever is on **top** of the stack.
:::

**Binary search** finds an item in a **sorted** array by repeatedly halving the search area: look at the middle item; if it's too small, throw away the left half; if it's too big, throw away the right half. Each step halves the remaining items, so even a million items need only about 20 steps — O(log n).

:::realworld
- Code editors highlight matching brackets, and every JavaScript engine and JSON parser uses a stack to check that brackets are balanced.
- Databases use tree structures built on the same halving idea to find one row among billions in a few steps.
- `git bisect` uses binary search to find which commit (out of thousands) introduced a bug: test the middle one, then keep halving.
:::

:::quiz
Why does `binarySearch([9, 2, 7, 4], 9)` fail to find the `9`?

- [ ] Because binary search only works with strings
- [x] Because the array isn't sorted, so throwing away "the half that's too small" throws away the 9
- [ ] Because the 9 isn't in the middle
- [ ] Because 9 is an odd number
---
Binary search relies on order. The first middle item is `2`, which is smaller than `9`, so it **assumes** everything to the left of it is smaller too and discards that half — including the `9` at index 0. In an unsorted array, that assumption is false and the target can be thrown away. Sort first (O(n log n)) — or, for a single search, a plain loop (O(n)) is simpler.
:::

:::exercise Valid brackets
Write `isValidBrackets(text)` that returns `true` if every bracket in the text is properly matched and nested, and `false` otherwise. Check the three kinds `()`, `[]` and `{}`, and **ignore all other characters**.

Examples:
- `isValidBrackets("([]{})")` → `true`
- `isValidBrackets("([)]")` → `false` (wrong nesting)
- `isValidBrackets("if (list[0]) { run(); }")` → `true`
- `isValidBrackets("((")` → `false` (never closed)

```js starter
function isValidBrackets(text) {
  // your code here
}
```

```js solution
function isValidBrackets(text) {
  const matching = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const char of text) {
    if ("([{".includes(char)) {
      stack.push(char);
    } else if (matching[char]) {
      if (stack.pop() !== matching[char]) {
        return false;
      }
    }
  }
  return stack.length === 0;
}
```

```js tests
test("matched brackets are valid: '()', '([]{})', '{[()()]}'", () => {
  expect(isValidBrackets("()")).toBe(true);
  expect(isValidBrackets("([]{})")).toBe(true);
  expect(isValidBrackets("{[()()]}")).toBe(true);
});
test("the wrong kind of closing bracket is invalid: '(]'", () => {
  expect(isValidBrackets("(]")).toBe(false);
});
test("wrong nesting is invalid: '([)]'", () => {
  expect(isValidBrackets("([)]")).toBe(false);
});
test("unclosed or extra brackets are invalid: '((', '())', ')('", () => {
  expect(isValidBrackets("((")).toBe(false);
  expect(isValidBrackets("())")).toBe(false);
  expect(isValidBrackets(")(")).toBe(false);
});
test("ignores other characters: 'if (list[0]) { run(); }' is valid", () => {
  expect(isValidBrackets("if (list[0]) { run(); }")).toBe(true);
  expect(isValidBrackets("function () {")).toBe(false);
});
test("an empty string is valid", () => {
  expect(isValidBrackets("")).toBe(true);
});
```

hint: Use an array as a stack. When you see an opening bracket (`"([{".includes(char)`), `push` it.
hint: When you see a closing bracket, `pop` the top of the stack and check it's the matching opener. An object like `{ ")": "(", "]": "[", "}": "{" }` tells you which opener each closer needs. If it doesn't match (or the stack was empty), return `false`.
hint: At the end, the text is valid only if nothing is left open: `return stack.length === 0;`
:::

:::exercise Binary search
Write `binarySearch(sortedNumbers, target)` that returns the index of `target` in an array of numbers sorted from smallest to biggest, or `-1` if it isn't there. Use binary search: it must check only a **few** items, even in a huge array — so don't loop through every item, and don't use `indexOf`, `includes` or `findIndex`.

Examples:
- `binarySearch([1, 3, 5, 7, 9, 11], 7)` → `3`
- `binarySearch([1, 3, 5, 7, 9, 11], 4)` → `-1`
- `binarySearch([], 5)` → `-1`

```js starter
function binarySearch(sortedNumbers, target) {
  // your code here
}
```

```js solution
function binarySearch(sortedNumbers, target) {
  let low = 0;
  let high = sortedNumbers.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (sortedNumbers[middle] === target) {
      return middle;
    }
    if (sortedNumbers[middle] < target) {
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return -1;
}
```

```js tests
test("finds 7 in [1, 3, 5, 7, 9, 11] at index 3", () => {
  expect(binarySearch([1, 3, 5, 7, 9, 11], 7)).toBe(3);
});
test("finds the first and the last item", () => {
  expect(binarySearch([1, 3, 5, 7, 9, 11], 1)).toBe(0);
  expect(binarySearch([1, 3, 5, 7, 9, 11], 11)).toBe(5);
});
test("returns -1 when the target is missing", () => {
  expect(binarySearch([1, 3, 5, 7, 9, 11], 4)).toBe(-1);
  expect(binarySearch([1, 3, 5, 7, 9, 11], 100)).toBe(-1);
  expect(binarySearch([1, 3, 5, 7, 9, 11], -5)).toBe(-1);
});
test("works with an empty array and a single item", () => {
  expect(binarySearch([], 5)).toBe(-1);
  expect(binarySearch([5], 5)).toBe(0);
  expect(binarySearch([5], 3)).toBe(-1);
});
test("checks only a few items, even in a list of 1,000,000", () => {
  const numbers = Array.from({ length: 1000000 }, (_, index) => index * 2);
  const reads = { count: 0 };
  const watched = new Proxy(numbers, {
    get(target, property, receiver) {
      if (typeof property === "string" && /^\d+$/.test(property)) reads.count++;
      return Reflect.get(target, property, receiver);
    }
  });
  expect(binarySearch(watched, 777776)).toBe(388888);
  expect(reads.count).toBeLessThan(60);
});
```

hint: Keep two indexes: `low = 0` and `high = sortedNumbers.length - 1` — the part of the array that could still contain the target.
hint: While `low <= high`, look at `const middle = Math.floor((low + high) / 2);`. Found it? Return `middle`.
hint: If the middle item is smaller than the target, search the right half (`low = middle + 1`); otherwise search the left half (`high = middle - 1`). If the loop ends, return `-1`.
:::

## Recap

:::summary
- **Big-O** describes how the work grows as the input (n) grows: O(1) constant, O(log n) halving, O(n) one loop, O(n log n) sorting, O(n²) a loop inside a loop.
- Hidden loops count: `includes`, `indexOf`, `find` and `filter` inside a loop make it O(n²) — use a `Set` or `Map` instead.
- FizzBuzz: check "divisible by both" (`i % 15 === 0`) **before** the single cases.
- Naive recursive Fibonacci is exponential; keeping just the last two numbers in a loop makes it O(n).
- To test if `n` is prime, try divisors only up to `Math.sqrt(n)` (with `<=`).
- Two-sum in O(n): walk once, store `number → index` in a `Map`, and look up `target - number`.
- A **stack** (array `push`/`pop`, last in first out) checks matching brackets.
- **Binary search** halves a **sorted** array each step: O(log n) — about 20 steps for a million items.
:::

:::glossary
- **Big-O notation**: A way to describe how much more work an algorithm needs as its input gets bigger, like O(n) or O(n²).
- **Time complexity**: How the running time of an algorithm grows with the size of its input.
- **Brute force**: Solving a problem by trying every possibility, which is simple but often slow.
- **Binary search**: Finding an item in a sorted list by checking the middle and throwing away the half that can't contain it, again and again.
- **Prime number**: A whole number greater than 1 that can only be divided evenly by 1 and itself.
:::

Next up: [Boss Level](lesson:challenges-boss) — build your own versions of `map`, `debounce`, `memoize`, an event emitter and more. Time to face the final boss!
