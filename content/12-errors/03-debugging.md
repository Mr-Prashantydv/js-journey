---
id: debugging
title: Debugging Like a Pro
subtitle: Find bugs with a method, not with luck
minutes: 25
---

Every programmer writes bugs. The engineers at Google, Netflix and NASA write bugs every single day. What makes them professionals isn't writing perfect code — it's that they can **find and fix** bugs calmly and quickly. Beginners often try random changes and hope. Pros follow a method and use the right tools. In this lesson you'll learn both.

:::goals
- Follow a step-by-step, scientific method to hunt down any bug
- Use `console.log` strategically, plus `console.table`, `group`, `time`, `count` and `assert`
- Read a stack trace to find where an error happened and who caused it
- Pause code with breakpoints and the `debugger` statement, and step through it line by line
- Recognize the most common causes of bugs at a glance
:::

## Think like a detective

A **bug** is any mistake that makes a program behave differently from what you intended. Some bugs crash with an error (the easy ones — the error tells you where to look). Others are silent: the code runs, but the answer is wrong.

:::info Why is it called a "bug"?
Engineers called glitches "bugs" long before computers existed. But there's a famous moment in 1947: the team working on the Harvard Mark II computer, including computing pioneer Grace Hopper, found an actual **moth** stuck in a relay. They taped it into their logbook with the note "First actual case of bug being found." The logbook page is now in a museum.
:::

**Debugging** is the process of finding and fixing bugs. The most reliable way to do it is the same method scientists use:

1. **Reproduce it.** Find exact steps that make the bug happen every time. ("When I add 2 items and remove 1, the total is wrong.")
2. **Observe.** Read the error message carefully. Look at what *actually* happens vs what *should* happen.
3. **Make a guess** (a *hypothesis*). "Maybe the price is a string, not a number."
4. **Test the guess** with **one** small change or one well-placed `console.log`.
5. **Fix and verify.** Fix the cause, then re-run the steps from 1 to confirm the bug is gone — and that nothing else broke.

If your guess was wrong, that's progress too: you've ruled something out. Go back to step 3 with a new guess.

:::analogy
Think of a **doctor**. A good doctor doesn't randomly prescribe medicine and hope. They ask questions, look at the symptoms, form a theory, run a test to confirm it — and only *then* treat the cause, not just the symptoms.

Changing random lines of code until the bug goes away is like taking random pills. Even if the symptom disappears, you don't know why — and the real problem is often still there.
:::

## Strategic console.log

`console.log` is the most-used debugging tool in the world. The trick is to use it **strategically** — not to print random things, but to answer a specific question.

Here's a bug. Ratings come from a form, and the average is way off:

```js run
function getAverageRating(ratings) {
  let total = 0;
  for (const rating of ratings) {
    total += rating;
  }
  return total / ratings.length;
}

console.log(getAverageRating(["4", "5", "3"])); // 151 ??? should be 4
```

Hypothesis: "something is wrong with `total`". Let's test it by logging the values **and their types** inside the loop:

```js run
function getAverageRating(ratings) {
  let total = 0;
  for (const rating of ratings) {
    total += rating;
    console.log("rating:", rating, typeof rating, "→ total:", total);
  }
  return total / ratings.length;
}

getAverageRating(["4", "5", "3"]);
// rating: 4 string → total: 04
// rating: 5 string → total: 045
// rating: 3 string → total: 0453
```

There it is! The ratings are **strings**, so `+` glues them together instead of adding: `"0453"`. (Then `"0453" / 3` converts back to a number: `151`.) The fix: `total += Number(rating);`.

Tips for strategic logging:

- **Label everything.** `console.log("total:", total)` beats `console.log(total)` — with five logs, you need to know which is which.
- **Log types when values look right but behave wrong.** `"5"` and `5` look identical in a log!
- **Log at boundaries**: what goes *into* a function and what comes *out*. That tells you which function is guilty.
- **Divide and conquer.** If a long process goes wrong somewhere, log in the middle. Is the value already wrong there? Then the bug is in the first half. If not, the second half. Repeat, and you'll corner the bug in a few steps.
- **Clean up** your debugging logs when you're done.

:::quiz
`getTotal(cart)` returns the wrong number. You suspect either the `cart` data or the math inside the function. Where is the most useful single place to put a `console.log` first?

- [ ] At the very end of the file
- [x] At the start of `getTotal`, logging the `cart` it received
- [ ] Inside every function in the app
- [ ] Nowhere — read the code until you spot it
---
Logging what goes **into** the function splits the problem in half: if `cart` is already wrong, the bug is in the code that built the cart. If `cart` looks right, the bug is inside `getTotal`. One log, half the suspects gone.
:::

## The console toolbox

`console` has many more tools than `log`. Here are the ones professionals use most.

**`console.table`** shows arrays of objects as a neat table — perfect for API data:

```js run
const users = [
  { name: "Maya", age: 28, city: "Paris" },
  { name: "Leo", age: 34, city: "Lima" },
  { name: "Sam", age: 21, city: "Oslo" },
];

console.table(users);
```

**`console.group`** indents related logs together, so busy output stays readable:

```js run
console.group("Checkout");
console.log("Items: 3");
console.log("Total: $42");
console.groupEnd();
console.log("Done");
```

**`console.count`** counts how many times a line runs — great for "is this running twice?" bugs:

```js run
function handleClick() {
  console.count("clicked");
}

handleClick(); // clicked: 1
handleClick(); // clicked: 2
handleClick(); // clicked: 3
```

**`console.time` / `console.timeEnd`** measure how long something takes:

```js run
console.time("big loop");
let sum = 0;
for (let i = 0; i < 1000000; i++) {
  sum += i;
}
console.timeEnd("big loop"); // big loop: 2.345 ms (your number will differ)
```

**`console.assert`** prints an error **only if** a condition is false — a tripwire for "this should never happen":

```js run
const stock = -3;
console.assert(stock >= 0, "Stock should never be negative!", stock);
// Assertion failed: Stock should never be negative! -3
```

| Tool | Use it to… |
| --- | --- |
| `console.log(label, value)` | Inspect a value at a certain moment |
| `console.warn(...)` / `console.error(...)` | Make important messages stand out (yellow / red) |
| `console.table(array)` | View arrays of objects as a table |
| `console.dir(object)` | In the browser: explore an object's properties as an expandable tree (handy for page elements, which you'll meet in the DOM module) |
| `console.group(label)` / `console.groupEnd()` | Group and indent related logs |
| `console.count(label)` | Count how many times a line runs |
| `console.time(label)` / `console.timeEnd(label)` | Measure how long code takes |
| `console.assert(condition, message)` | Complain only when something is wrong |

:::try
In the `console.table` example, change it to `console.table(users, ["name", "city"])`. The second argument picks which columns to show.
:::

## Reading stack traces

When an error crashes your code, the browser's console shows a **stack trace**: the error, plus the chain of function calls that led to it. Run this and look at the error:

```js run error
function getInitial(name) {
  return name[0].toUpperCase();
}

function formatUser(user) {
  return `${getInitial(user.name)}. (${user.city})`;
}

function renderUsers(users) {
  return users.map(formatUser);
}

renderUsers([{ name: "Maya", city: "Paris" }, { city: "Lima" }]);
```

In the browser's DevTools console, the full stack trace looks like this:

```text
TypeError: Cannot read properties of undefined (reading '0')
    at getInitial (app.js:2:14)
    at formatUser (app.js:6:13)
    at Array.map (<anonymous>)
    at renderUsers (app.js:10:16)
    at app.js:13:1
```

How to read it:

1. **The first line** says *what* went wrong: a `TypeError` — something tried to read `[0]` from `undefined`.
2. **The first `at` line** says *where* it broke: in `getInitial`, file `app.js`, line 2, column 14.
3. **Each line below** is *who called* the line above it: `getInitial` was called by `formatUser`, which was called by `map`, inside `renderUsers`, which was called from line 13.

So the crash happened in `getInitial` — but `getInitial` isn't really guilty. It received `undefined` as `name`. Walking down the stack, we see the data came from `renderUsers(...)` on line 13, where the second user has **no name**. The real fix is there (or in a guard that handles missing names).

:::tip The crash site isn't always the cause
The top of the stack trace tells you where the program *noticed* the problem. The actual mistake is often a few lines further down the stack — wherever the bad value was created. Follow the bad value backwards.
:::

:::quiz
Here is a stack trace. In which function did the error actually happen?

```text
RangeError: Invalid array length
    at createGrid (game.js:8:15)
    at startLevel (game.js:21:3)
    at handleStartClick (game.js:40:5)
```

- [ ] `handleStartClick`
- [ ] `startLevel`
- [x] `createGrid`
- [ ] It's impossible to tell from a stack trace
---
The **first** `at` line is where the error was thrown: `createGrid`, at line 8 of `game.js`. The lines below show the path that led there: `handleStartClick` called `startLevel`, which called `createGrid`. (The *cause* may still be a bad value passed in by `startLevel` — that's where you'd look next.)
:::

## Breakpoints: pausing time

`console.log` shows you snapshots. A **debugger** lets you **freeze** your program on any line and look around: every variable's current value, which function called which — and then move forward one line at a time. Every modern browser has one built into its **DevTools**.

### Setting a breakpoint

1. Open DevTools: <kbd>F12</kbd>, or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>I</kbd> (Windows/Linux), or <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>I</kbd> (Mac).
2. Go to the **Sources** panel (called **Debugger** in Firefox) and open your JavaScript file.
3. Click a **line number**. A blue marker appears: that's a **breakpoint**.
4. Do whatever makes that code run (reload the page, click the button…). The program **pauses** right before that line.

You can also put a breakpoint directly in your code with the `debugger` statement:

```js run
function calculateTip(bill, percent) {
  const tip = (bill * percent) / 100;
  debugger; // pauses here — but only while DevTools is open
  return tip;
}

console.log(calculateTip(50, 20)); // 10
```

:::try
Open your browser's DevTools now (<kbd>F12</kbd>), then press **Run** on the example above. The browser will pause on the `debugger` line and show you the values of `bill`, `percent` and `tip`. Press the **Resume** button (▶) to continue. When DevTools is closed, `debugger` does nothing at all.
:::

### Moving through paused code

While paused, these buttons (and shortcuts in Chrome and Edge) control time:

| Button | Shortcut | What it does |
| --- | --- | --- |
| ▶ Resume | <kbd>F8</kbd> | Keep running until the next breakpoint |
| ⤼ Step over | <kbd>F10</kbd> | Run the current line and stop at the next one |
| ↓ Step into | <kbd>F11</kbd> | If the line calls a function, go *inside* it |
| ↑ Step out | <kbd>Shift</kbd> + <kbd>F11</kbd> | Finish the current function and stop where it was called |

And these panels show you what's going on:

- **Scope** — every variable that exists right now, and its value. You can even hover over a variable in the code to see its value.
- **Watch** — type an expression (like `cart.length` or `total > 100`) and see its value update as you step.
- **Call Stack** — the same "who called whom" chain as a stack trace, but live. Click a line to jump to it.

**Conditional breakpoints:** a loop runs 1,000 times, but the bug only happens for one item? Right-click the line number and choose **Add conditional breakpoint**, then type a condition like `item.price < 0`. The program only pauses when the condition is true.

## More habits of great debuggers

### Rubber duck debugging

This one sounds silly, but it works so well that professional developers really keep rubber ducks on their desks. Explain your code to the duck, **out loud, line by line**: "This line takes the price… then multiplies it by… wait. That's the wrong variable!"

Explaining forces you to slow down and say what the code *actually* does, not what you *think* it does. Very often you find the bug halfway through the explanation. (A patient friend or a plush toy work too.)

### Other pro habits

- **Read the error message. Then read it again.** It usually tells you the exact line and what's wrong.
- **Check your assumptions.** "This variable is definitely a number." Is it? Log it and prove it.
- **Change one thing at a time**, and run again after each change — otherwise you won't know which change fixed (or broke) it.
- **Make a tiny copy of the problem.** Remove everything that isn't needed until a few lines still show the bug. Often you'll find the bug while doing this, and if not, it's much easier to ask for help.
- **Take a break.** After 30 minutes of being stuck, a 5-minute walk often does more than another 30 minutes of staring. Your brain keeps working on it in the background.

:::realworld
At tech companies, debugging skills are valued as highly as writing new code. When something breaks in production (the live app used by real customers), engineers follow exactly this method: reproduce the issue, read the logs and stack traces from error-monitoring tools, form a hypothesis, test it — and after the fix, they often write a short report explaining the cause, so the whole team learns from it.
:::

## A checklist of common bug causes

Most bugs come from a small set of usual suspects. When you're stuck, run through this list:

| Suspect | Example | Quick check |
| --- | --- | --- |
| Typo / wrong capitalization | `user.Name` instead of `user.name` | Copy the exact name from where it's defined |
| `=` instead of `===` | `if (status = "done")` is always truthy | Search for single `=` inside conditions |
| Off-by-one | `i <= items.length` reads one item too many | Trace the first and last loop step |
| String instead of number | `"5" + 1` is `"51"` | Log `typeof value` |
| Missing `return` | The function logs the result but returns `undefined` | Does every path end with `return`? |
| Shared reference | Changing a "copy" also changes the original object | Did you copy with spread or `structuredClone`? |
| Lost `this` | Passing `obj.method` as a callback | Use an arrow function or `bind` |
| Missing data | `user.address.city` when `address` is `undefined` | Log the object; use `?.` where data is optional |

:::mistake Fixing the symptom, not the cause
```js
const total = calculateTotal(cart);
console.log(Number(total) || 0); // ❌ hides the NaN instead of finding why it happens
```

Hiding a wrong value (with `|| 0`, an empty `catch`, or a quick `if`) makes the symptom disappear, but the real bug is still there — and will appear somewhere else later. ✅ Find out **why** `total` is `NaN` and fix that.
:::

:::quiz
This function should return how many items cost more than 10. It always returns `undefined`. What's the bug?

```js
function countExpensive(prices) {
  let count = 0;
  for (const price of prices) {
    if (price > 10) {
      count++;
    }
  }
  console.log(count);
}
```

- [ ] The loop should use `for...in` instead of `for...of`
- [x] It logs `count` but never returns it
- [ ] `count++` should be `count + 1`
- [ ] `price > 10` should be `price >= 10`
---
The function prints the right number, but has no `return` — so calling it gives `undefined`. Change `console.log(count);` to `return count;`. (Logging vs returning is one of the most common bugs of all!)
:::

## Practice time

Each function below has bugs. Use the method: run the tests to **reproduce** the problem, **observe** what's wrong, add `console.log`s to test your guesses, then fix the cause.

:::exercise Fix the average
`average(numbers)` should return the average of an array of numbers. It has **two** problems:

1. It returns `NaN` for every array.
2. For an empty array it should return `0`.

Examples: `average([2, 4, 6])` → `4`, `average([])` → `0`

```js starter
function average(numbers) {
  let total = 0;
  for (let i = 0; i <= numbers.length; i++) {
    total += numbers[i];
  }
  return total / numbers.length;
}
```

```js solution
function average(numbers) {
  if (numbers.length === 0) {
    return 0;
  }
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total / numbers.length;
}
```

```js tests
test("average([2, 4, 6]) returns 4", () => {
  expect(average([2, 4, 6])).toBe(4);
});
test("average([10]) returns 10", () => {
  expect(average([10])).toBe(10);
});
test("average([1, 2]) returns 1.5", () => {
  expect(average([1, 2])).toBe(1.5);
});
test("average([]) returns 0", () => {
  expect(average([])).toBe(0);
});
```

hint: Add `console.log(i, numbers[i])` inside the loop. What is `numbers[i]` on the last step?
hint: The loop runs one step too many: `i <= numbers.length` should be `i < numbers.length` (an off-by-one bug).
hint: For the empty array, add a guard at the top: `if (numbers.length === 0) { return 0; }`.
:::

:::exercise Fix the cheapest product
`findCheapest(products)` should return the **name** of the cheapest product. It has two problems:

1. It returns the wrong product.
2. For an empty array it crashes — it should return `null` instead.

Example:

```js
findCheapest([
  { name: "Lamp", price: 25 },
  { name: "Mug", price: 8 },
  { name: "Chair", price: 60 },
]); // "Mug"
```

```js starter
function findCheapest(products) {
  let cheapest = products[0];
  for (const product of products) {
    if (product.price > cheapest.price) {
      cheapest = product;
    }
  }
  return cheapest.name;
}
```

```js solution
function findCheapest(products) {
  if (products.length === 0) {
    return null;
  }
  let cheapest = products[0];
  for (const product of products) {
    if (product.price < cheapest.price) {
      cheapest = product;
    }
  }
  return cheapest.name;
}
```

```js tests
test("returns 'Mug' (price 8) from Lamp 25, Mug 8, Chair 60", () => {
  const products = [
    { name: "Lamp", price: 25 },
    { name: "Mug", price: 8 },
    { name: "Chair", price: 60 },
  ];
  expect(findCheapest(products)).toBe("Mug");
});
test("works when the first product is the cheapest", () => {
  expect(findCheapest([{ name: "Pen", price: 1 }, { name: "Book", price: 15 }])).toBe("Pen");
});
test("works with a single product", () => {
  expect(findCheapest([{ name: "Desk", price: 120 }])).toBe("Desk");
});
test("returns null for an empty array (instead of crashing)", () => {
  expect(findCheapest([])).toBeNull();
});
```

hint: Run it with the example and log `product.name` and `cheapest.name` inside the loop. Which way does `cheapest` move?
hint: To find the **smallest** price, replace `cheapest` when the product is *cheaper*: `product.price < cheapest.price`.
hint: With an empty array, `products[0]` is `undefined`, and `undefined.name` crashes. Add a guard that returns `null` first.
:::

:::exercise Fix the checkout total
`calculateTotal(cart, shipping)` should **return** the total price of the cart plus shipping. Each item has a `price` and a `quantity`. The `shipping` cost comes from a form, so it arrives as **text**, like `"5"`.

Example: `calculateTotal([{ price: 4, quantity: 3 }], "5")` → `17` (a number)

The function has two bugs. Find them and fix them!

```js starter
function calculateTotal(cart, shipping) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.quantity;
  }
  total = total + shipping;
  console.log("Total:", total);
}
```

```js solution
function calculateTotal(cart, shipping) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.quantity;
  }
  total = total + Number(shipping);
  return total;
}
```

```js tests
test("calculateTotal([{ price: 4, quantity: 3 }], '5') returns 17", () => {
  expect(calculateTotal([{ price: 4, quantity: 3 }], "5")).toBe(17);
});
test("adds up several items: 2×10 + 1×5 + shipping '0' = 25", () => {
  const cart = [
    { price: 10, quantity: 2 },
    { price: 5, quantity: 1 },
  ];
  expect(calculateTotal(cart, "0")).toBe(25);
});
test("an empty cart with shipping '5' costs 5", () => {
  expect(calculateTotal([], "5")).toBe(5);
});
test("returns a number, not text", () => {
  expect(typeof calculateTotal([{ price: 1, quantity: 1 }], "2")).toBe("number");
});
```

hint: Run the first example and look at the log: `Total: 125`. Is that `12 + 5` or `"12" + "5"`?
hint: `shipping` is a string, so `+` glues instead of adding. Convert it first: `Number(shipping)`.
hint: The function prints the total but never hands it back. Replace the `console.log` with `return total;`.
:::

## Recap

:::summary
- Debug like a scientist: **reproduce** the bug, **observe**, make a **guess**, **test** it with one change or log, then **fix and verify**.
- Use `console.log` strategically: label your logs (`console.log("total:", total)`), log types with `typeof`, log a function's inputs and outputs, and divide the code in half to corner the bug.
- `console.table` shows arrays of objects as tables; `console.group` indents logs; `console.count` counts calls; `console.time`/`timeEnd` measure speed; `console.assert` complains only when a condition is false.
- A **stack trace** lists the error, then where it was thrown (the first `at` line), then each function that called the one above it. The real cause is often further down the stack.
- A **breakpoint** pauses code on a line in DevTools (Sources panel); `debugger;` does the same from your code, but only while DevTools is open.
- While paused: Resume (F8), Step over (F10), Step into (F11), Step out (Shift+F11); inspect values in Scope, Watch and Call Stack.
- Usual suspects: typos, `=` vs `===`, off-by-one, strings instead of numbers, missing `return`, shared references, lost `this`, missing data.
- Fix the **cause**, not the symptom — hiding a wrong value only moves the bug somewhere else.
:::

:::glossary
- **Bug**: A mistake in a program that makes it behave differently from what was intended.
- **Debugging**: The process of finding out why a program misbehaves and fixing the cause.
- **Breakpoint**: A marker on a line of code that makes the program pause there so you can inspect it.
- **Stepping**: Running paused code one line (or one function) at a time in a debugger.
- **Debugger**: A tool, built into browser DevTools, that lets you pause code and inspect variables while it runs.
- **Rubber duck debugging**: Explaining your code out loud, line by line, to an object (or person) to spot your own mistakes.
:::

Next up: [Sync vs Async & Timers](lesson:async-intro) — discover how JavaScript handles things that take time, like timers and downloads.
