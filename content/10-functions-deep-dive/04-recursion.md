---
id: recursion
title: Recursion
subtitle: Functions that call themselves
minutes: 25
---

How does your computer count every file inside a folder, when that folder has folders, which have folders, which have… who knows how many more? How does Reddit show replies to replies to replies? You can't write "a loop inside a loop inside a loop" when you don't know how deep it goes. The answer is **recursion**: a function that solves a problem by calling **itself** on a smaller piece of the same problem. It can feel like a magic trick at first — by the end of this lesson, you'll be able to trace every step of it.

:::goals
- Explain recursion: a function that calls itself
- Write the two essential parts: a base case and a recursive case
- Trace recursive calls on the call stack, step by step
- Use recursion to walk nested data like folders and comment threads
- Choose between recursion and loops, and avoid stack overflows
:::

## A function that calls itself

:::analogy
Picture a set of **Russian nesting dolls**, and you want the tiniest one in the middle. The instructions are short:

> Open the doll. If there's another doll inside, **do the same thing** with that doll. If it doesn't open, you've found the smallest one — stop.

The same instruction is repeated on a **smaller** doll each time, and there's a clear moment to **stop**. That's recursion in a nutshell.
:::

Here's a countdown written with recursion:

```js run
function countdown(n) {
  if (n === 0) {
    console.log("Liftoff! 🚀");
    return;
  }
  console.log(n);
  countdown(n - 1);
}

countdown(3); // 3, 2, 1, Liftoff! 🚀
```

Inside `countdown`, we call `countdown` — but with a **smaller** number. Each call handles one number, then hands the rest of the job to a brand-new call:

```text
countdown(3)  prints 3, then calls countdown(2)
countdown(2)  prints 2, then calls countdown(1)
countdown(1)  prints 1, then calls countdown(0)
countdown(0)  prints "Liftoff! 🚀" and stops — no more calls
```

You could write the same thing with a `for` loop. Recursion is another way to repeat — and, as you'll see, for some problems it's by far the most natural one.

## The two essential parts

Every recursive function needs two parts:

| Part | Its job | In `countdown` |
| --- | --- | --- |
| **Base case** | The simplest version of the problem, answered directly — **no more calls**. This is the stopping point. | `if (n === 0)` → print "Liftoff!" and stop |
| **Recursive case** | Solves the problem by calling itself on a **smaller** version, one step closer to the base case. | `countdown(n - 1)` |

The golden rule: **every recursive call must move closer to the base case.** Otherwise it never stops.

Recursive functions can also **return** values. Here's one that adds up all the whole numbers from `n` down to 1:

```js run
function sumTo(n) {
  if (n <= 0) {
    return 0; // base case
  }
  return n + sumTo(n - 1); // recursive case
}

console.log(sumTo(4)); // 10
console.log(sumTo(100)); // 5050
```

Read the recursive case out loud: *"the sum up to 4 is 4, plus the sum up to 3."* That's the heart of recursive thinking: **describe a problem using a smaller version of itself.**

:::tip The leap of faith
When you write `return n + sumTo(n - 1);`, don't try to trace the whole chain in your head. **Trust** that `sumTo(n - 1)` gives the right answer for the smaller problem, and ask: *"If it does, is my line correct?"* If your base case is right and every call gets smaller, the whole thing works.
:::

:::quiz
Each function is called with `5`. Which one **never** reaches its base case?

```js
function a(n) {
  if (n === 0) {
    return "done";
  }
  return a(n - 1);
}

function b(n) {
  if (n === 0) {
    return "done";
  }
  return b(n + 1);
}

function c(n) {
  if (n <= 0) {
    return "done";
  }
  return c(n - 2);
}
```

- [ ] `a(5)`
- [x] `b(5)`
- [ ] `c(5)`
---
`b` moves **away** from its base case: 5, 6, 7, 8… it never reaches `0`. `a` counts down 5, 4, 3, 2, 1, 0 and stops. `c` goes 5, 3, 1, -1 — it skips over `0`, but its base case is `n <= 0`, so `-1` still stops it. (If `c` had used `n === 0`, it would skip right past the base case and never stop!)
:::

## The call stack, step by step

To really understand recursion, you need to see the **call stack** — the list JavaScript keeps of all the function calls that are currently in progress. You met it briefly in [What is a function?](lesson:functions-intro).

:::analogy
Think of a **stack of plates**. Every time a function is called, a new plate goes on top, holding that call's own variables. Only the top plate is being worked on. When a function returns, its plate is taken off, and its answer is handed to the plate underneath, which carries on where it left off.
:::

Let's watch it with `factorial`. The factorial of 4 (written `4!`) is `4 × 3 × 2 × 1 = 24`:

```js run
function factorial(n) {
  if (n <= 1) {
    return 1;
  }
  return n * factorial(n - 1);
}

console.log(factorial(4)); // 24
console.log(factorial(6)); // 720
```

A recursive call happens in two phases: going **down** (each call waits for a smaller one) and coming back **up** (each call finishes using the answer it got):

```text
factorial(4)
= 4 * factorial(3)
      = 3 * factorial(2)
            = 2 * factorial(1)
                  = 1                ← base case: no more calls
            = 2 * 1 = 2
      = 3 * 2 = 6
= 4 * 6 = 24
```

Here's the call stack at each moment (newest call on the right):

| Moment | Call stack | What happens |
| --- | --- | --- |
| 1 | `factorial(4)` | needs `factorial(3)` — waits |
| 2 | `factorial(4)` → `factorial(3)` | needs `factorial(2)` — waits |
| 3 | `factorial(4)` → `factorial(3)` → `factorial(2)` | needs `factorial(1)` — waits |
| 4 | `factorial(4)` → `factorial(3)` → `factorial(2)` → `factorial(1)` | **base case!** returns `1` |
| 5 | `factorial(4)` → `factorial(3)` → `factorial(2)` | gets `1`, returns `2 * 1 = 2` |
| 6 | `factorial(4)` → `factorial(3)` | gets `2`, returns `3 * 2 = 6` |
| 7 | `factorial(4)` | gets `6`, returns `4 * 6 = 24` |

The key insight: at moment 4, there are **four different `n` variables alive at the same time** — `4`, `3`, `2` and `1` — one on each plate. Every call has its own private copy, which is why they don't get mixed up.

You can make the stack visible by printing each call, indented by how deep it is:

```js run
function factorial(n, depth = 0) {
  const indent = "  ".repeat(depth);
  console.log(`${indent}→ factorial(${n})`);
  if (n <= 1) {
    console.log(`${indent}← returns 1 (base case)`);
    return 1;
  }
  const result = n * factorial(n - 1, depth + 1);
  console.log(`${indent}← returns ${result}`);
  return result;
}

factorial(4);
```

The arrows going right are calls stacking up; the arrows going left are calls finishing, in **reverse order**.

:::quiz
What does this print?

```js
function echo(n) {
  if (n === 0) {
    return;
  }
  echo(n - 1);
  console.log(n);
}

echo(3);
```

- [ ] `3`, `2`, `1`
- [x] `1`, `2`, `3`
- [ ] `3`, `2`, `1`, `0`
- [ ] `0`, `1`, `2`, `3`
---
The `console.log` comes **after** the recursive call. So `echo(3)` first calls `echo(2)`, which calls `echo(1)`, which calls `echo(0)` — which returns without printing. Only then do the waiting calls finish, newest first: `echo(1)` prints `1`, then `echo(2)` prints `2`, then `echo(3)` prints `3`.
:::

## Thinking recursively with strings and arrays

A useful recipe: **handle the first piece yourself, and let a recursive call handle the rest.**

```js run
function reverse(text) {
  if (text.length <= 1) {
    return text; // base case: "" or a single letter is its own reverse
  }
  return reverse(text.slice(1)) + text[0];
}

console.log(reverse("hello")); // olleh
```

```text
reverse("abc") = reverse("bc") + "a"
               = (reverse("c") + "b") + "a"
               = ("c" + "b") + "a"
               = "cba"
```

The same recipe works for arrays — destructuring gives you the first item and the rest:

```js run
function sum(numbers) {
  if (numbers.length === 0) {
    return 0;
  }
  const [first, ...rest] = numbers;
  return first + sum(rest);
}

console.log(sum([5, 10, 20])); // 35
console.log(sum([])); // 0
```

To be honest: for flat strings and lists like these, a loop or `reduce` is simpler and faster. They're here to practice the *recursive way of thinking*. Where recursion becomes truly irreplaceable is the next step.

## Walking nested data

Lots of real data is **nested**: a folder contains folders, a comment contains replies, a menu contains sub-menus — and you don't know in advance how many levels deep it goes. Data shaped like this is called a **tree**.

```text
project (2 files)
├── src (2 files)
│   └── components (3 files)
└── images (1 file)
```

Here it is as JavaScript data, with a recursive function that counts every file:

```js run
const projectFolder = {
  name: "project",
  files: ["README.md", "package.json"],
  folders: [
    {
      name: "src",
      files: ["index.js", "app.js"],
      folders: [
        { name: "components", files: ["Button.js", "Header.js", "Footer.js"], folders: [] },
      ],
    },
    { name: "images", files: ["logo.png"], folders: [] },
  ],
};

function countFiles(folder) {
  let total = folder.files.length; // files directly in this folder
  for (const subfolder of folder.folders) {
    total += countFiles(subfolder); // same question, smaller folder
  }
  return total;
}

console.log(countFiles(projectFolder)); // 8
```

Where's the base case? There's no `if` — a folder with **no subfolders** has an empty `folders` array, so the loop runs zero times and the function returns without calling itself. The empty array *is* the base case.

Try writing this with ordinary loops: you'd need a loop for the top folder, a loop inside it for subfolders, another inside that for sub-subfolders… and you'd still be stuck if someone adds one more level. Recursion handles **any** depth with the same few lines.

Nested arrays work the same way. Here's a "deep flatten" that unpacks lists inside lists inside lists:

```js run
function flattenDeep(items) {
  const result = [];
  for (const item of items) {
    if (Array.isArray(item)) {
      result.push(...flattenDeep(item)); // a list inside? flatten it the same way
    } else {
      result.push(item);
    }
  }
  return result;
}

console.log(flattenDeep([1, [2, [3, [4]], 5]])); // [1, 2, 3, 4, 5]
```

(The built-in `array.flat(Infinity)` does this for you — and now you know how something like it can work inside.)

:::realworld
- **File explorers** and "disk usage" tools walk folder trees recursively, exactly like `countFiles`.
- A **web page** is a tree of elements inside elements (the DOM). Browsers and frameworks like React walk it recursively to draw the page.
- **Comment threads** (Reddit, YouTube replies), nested menus, org charts and family trees are all trees.
- Tools like `JSON.stringify` and `structuredClone` walk your nested objects recursively.
- **Games** use recursion to solve mazes, and paint apps use it for the "fill bucket" tool.
:::

:::quiz
How many times in total is `countFiles` called when you run `countFiles(projectFolder)`, including the very first call?

- [ ] 1
- [ ] 3
- [x] 4
- [ ] 8
---
It's called once per **folder**: `project`, `src`, `components` and `images` — 4 calls. `8` is the number of *files*, which is what the calls add up between them.
:::

## Recursion vs loops, and stack overflow

Anything you can do with recursion, you can also do with a loop (sometimes with extra bookkeeping), and the other way round. So how do you choose?

| | Loop | Recursion |
| --- | --- | --- |
| **Best for** | Simple repetition, counting, flat lists | Nested, tree-shaped data; problems that split into smaller copies of themselves |
| **Speed & memory** | Faster; uses a fixed amount of memory | Every call adds a plate to the call stack |
| **Limits** | None | Too many nested calls → stack overflow |

The call stack has a limited size (in browsers, usually around ten thousand calls deep — it varies). A recursive function that never reaches its base case keeps adding plates until the stack overflows:

```js run error
function forever(n) {
  return forever(n + 1); // ❌ no base case
}

forever(1); // RangeError: Maximum call stack size exceeded
```

This error is called a **stack overflow** — and yes, it's what the famous developer website *Stack Overflow* is named after! When you see it, check two things: *Is there a base case?* and *Does every call really move toward it?*

:::mistake Forgetting to return the recursive result
```js run
function sumTo(n) {
  if (n <= 0) {
    return 0;
  }
  n + sumTo(n - 1); // ❌ worked out, then thrown away
}

console.log(sumTo(3)); // undefined
```

The recursion runs, but the outermost call never *returns* its answer. Fix: `return n + sumTo(n - 1);`. In a recursive function that computes a value, the recursive call almost always comes right after `return`.
:::

Finally, a recursive function can be completely correct and still be surprisingly **slow**. If you're curious why, open this deeper dive:

:::deep Why naive recursion can be slow (and how closures help)
Some recursive functions repeat a huge amount of work. The Fibonacci numbers (0, 1, 1, 2, 3, 5, 8, …) — each one the sum of the two before it — are the classic example:

```js run
let calls = 0;

function fib(n) {
  calls++;
  if (n <= 1) {
    return n;
  }
  return fib(n - 1) + fib(n - 2);
}

console.log(fib(20)); // 6765
console.log(`calls: ${calls}`); // calls: 21891
```

Almost 22,000 calls for `fib(20)`, because the same values are recalculated over and over — and `fib(40)` would need over 300 million! The fix is the **memoization** trick from [Closures](lesson:closures): keep a cache of answers you've already worked out.

```js run
const cache = new Map();

function fastFib(n) {
  if (n <= 1) {
    return n;
  }
  if (cache.has(n)) {
    return cache.get(n);
  }
  const result = fastFib(n - 1) + fastFib(n - 2);
  cache.set(n, result);
  return result;
}

console.log(fastFib(50)); // 12586269025
```
:::

## Practice time

Three recursion challenges, from a warm-up to real nested data. For each one, ask yourself first: **what's my base case**, and **how does each call get smaller**?

:::exercise Power up
Write a **recursive** function `power(base, exponent)` that returns `base` raised to `exponent` (a whole number, 0 or more). Don't use `**`, `Math.pow` or any loop.

Think about it like this:

- Anything to the power of `0` is `1` (base case).
- `base` to the power of `exponent` is `base * power(base, exponent - 1)`.

Examples: `power(2, 10)` returns `1024`, `power(5, 0)` returns `1`.

```js starter
function power(base, exponent) {
  // your code here
}

console.log(power(2, 10)); // 1024
```

```js solution
function power(base, exponent) {
  if (exponent === 0) {
    return 1;
  }
  return base * power(base, exponent - 1);
}

console.log(power(2, 10)); // 1024
```

```js tests
test("power(2, 10) returns 1024", () => {
  expect(power(2, 10)).toBe(1024);
});
test("power(3, 3) returns 27", () => {
  expect(power(3, 3)).toBe(27);
});
test("power(7, 1) returns 7", () => {
  expect(power(7, 1)).toBe(7);
});
test("power(5, 0) returns 1 (the base case)", () => {
  expect(power(5, 0)).toBe(1);
});
test("uses recursion (no loops, no ** and no Math.pow)", () => {
  expect($code).not.toMatch(/\bfor\s*\(|\bwhile\s*\(/);
  expect($code).not.toMatch(/\*\*|Math\.pow/);
});
```

hint: Base case first: `if (exponent === 0) { return 1; }`
hint: Recursive case: multiply `base` by the answer for an exponent that's one smaller.
hint: `return base * power(base, exponent - 1);`
:::

:::exercise Count the comments
A discussion thread is a tree: each comment has some `text` and an array of `replies`, and every reply is a comment with its own `replies`.

Write a **recursive** function `countComments(comment)` that returns the total number of comments in the thread — the comment itself **plus** all its replies, at every depth.

```js
const thread = {
  text: "Recursion is cool!",
  replies: [
    { text: "Agreed", replies: [] },
    {
      text: "But it's confusing",
      replies: [{ text: "Try tracing it on paper", replies: [] }],
    },
  ],
};

countComments(thread); // 4
```

```js starter
function countComments(comment) {
  // your code here
}

const thread = {
  text: "Recursion is cool!",
  replies: [
    { text: "Agreed", replies: [] },
    {
      text: "But it's confusing",
      replies: [{ text: "Try tracing it on paper", replies: [] }],
    },
  ],
};

console.log(countComments(thread)); // 4
```

```js solution
function countComments(comment) {
  let total = 1; // this comment
  for (const reply of comment.replies) {
    total += countComments(reply);
  }
  return total;
}

const thread = {
  text: "Recursion is cool!",
  replies: [
    { text: "Agreed", replies: [] },
    {
      text: "But it's confusing",
      replies: [{ text: "Try tracing it on paper", replies: [] }],
    },
  ],
};

console.log(countComments(thread)); // 4
```

```js tests
test("a comment with no replies counts as 1", () => {
  expect(countComments({ text: "Hi", replies: [] })).toBe(1);
});
test("counts direct replies: 1 comment + 2 replies = 3", () => {
  const comment = { text: "Q", replies: [{ text: "A1", replies: [] }, { text: "A2", replies: [] }] };
  expect(countComments(comment)).toBe(3);
});
test("counts replies at every depth (the example thread has 4)", () => {
  const comment = {
    text: "Recursion is cool!",
    replies: [
      { text: "Agreed", replies: [] },
      { text: "But it's confusing", replies: [{ text: "Try tracing it on paper", replies: [] }] },
    ],
  };
  expect(countComments(comment)).toBe(4);
});
test("handles a long chain of replies to replies", () => {
  const comment = {
    text: "1",
    replies: [{ text: "2", replies: [{ text: "3", replies: [{ text: "4", replies: [{ text: "5", replies: [] }] }] }] }],
  };
  expect(countComments(comment)).toBe(5);
});
```

hint: Start a `total` at `1`, for the comment itself.
hint: Loop over `comment.replies`. Each reply is a whole comment thread of its own — so ask `countComments(reply)` how big it is.
hint: Add each answer to `total` with `total += countComments(reply);` and return `total` after the loop. (An empty `replies` array is your base case — the loop doesn't run.)
:::

:::exercise Sum a nested list
Write a **recursive** function `sumNested(items)` that adds up all the numbers in an array — even numbers hidden inside arrays inside arrays, at any depth. Don't use `.flat()`.

Examples:

- `sumNested([1, 2, 3])` returns `6`
- `sumNested([1, [2, [3, 4]], 5])` returns `15`
- `sumNested([])` returns `0`

```js starter
function sumNested(items) {
  // your code here
}

console.log(sumNested([1, [2, [3, 4]], 5])); // 15
```

```js solution
function sumNested(items) {
  let total = 0;
  for (const item of items) {
    if (Array.isArray(item)) {
      total += sumNested(item);
    } else {
      total += item;
    }
  }
  return total;
}

console.log(sumNested([1, [2, [3, 4]], 5])); // 15
```

```js tests
test("sumNested([1, 2, 3]) returns 6", () => {
  expect(sumNested([1, 2, 3])).toBe(6);
});
test("sumNested([1, [2, [3, 4]], 5]) returns 15", () => {
  expect(sumNested([1, [2, [3, 4]], 5])).toBe(15);
});
test("sumNested([10, [20], [[30]]]) returns 60", () => {
  expect(sumNested([10, [20], [[30]]])).toBe(60);
});
test("empty lists add up to 0: sumNested([]) and sumNested([[], [[]]])", () => {
  expect(sumNested([])).toBe(0);
  expect(sumNested([[], [[]]])).toBe(0);
});
test("doesn't use .flat()", () => {
  expect($code).not.toMatch(/\.flat\s*\(/);
});
```

hint: Loop over the items with `for...of`, keeping a running `total`.
hint: For each item, check `Array.isArray(item)`. A plain number is added directly.
hint: An array is a smaller version of the same problem: `total += sumNested(item);`
:::

## Recap

:::summary
- **Recursion** is when a function calls itself to solve a smaller version of the same problem.
- Every recursive function needs a **base case** (the simplest input, answered directly with no more calls) and a **recursive case** (a call on a smaller input that moves toward the base case).
- Each call gets its own entry on the **call stack**, with its own variables. Calls wait for the calls they made, then finish in reverse order.
- When a recursive function computes a value, `return` the recursive result: `return n * factorial(n - 1);`
- Recursion shines on nested, tree-shaped data — folders, comment threads, the DOM, nested arrays — where the depth is unknown.
- A missing or unreachable base case causes `RangeError: Maximum call stack size exceeded` (a stack overflow).
- For simple repetition over flat data, a loop is usually simpler and faster than recursion.
:::

:::glossary
- **Recursion**: A technique where a function calls itself to solve a smaller piece of the same problem.
- **Base case**: The condition where a recursive function stops calling itself and returns an answer directly.
- **Recursive case**: The part of a recursive function that calls itself with a smaller or simpler input.
- **Call stack**: The list JavaScript keeps of the function calls currently in progress, with the newest call on top.
- **Stack overflow**: The error you get when too many function calls pile up on the call stack, usually because a recursion never stops.
- **Tree**: Nested data where each item can contain more items of the same kind, like folders inside folders.
:::

Next up: [this, call, apply & bind](lesson:this-call-apply-bind) — finally master JavaScript's most famous troublemaker, the `this` keyword.
