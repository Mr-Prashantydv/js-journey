---
id: for-loop
title: The for Loop
subtitle: Repeat work without copy-pasting
minutes: 22
---

Computers are amazing at one thing humans find boring: **doing the same job over and over, perfectly, very fast**. Spotify goes through every song in a playlist. Instagram shows post after post as you scroll. A game redraws the screen 60 times every second. None of that code is copy-pasted thousands of times — it uses **loops**. In this lesson you'll learn the most popular loop of all: the `for` loop.

:::goals
- Understand why loops exist
- Read and write a `for` loop: start, condition, update
- Trace a loop step by step with a trace table
- Count up, count down and count in steps
- Add up totals and go through a string letter by letter
- Avoid off-by-one errors and infinite loops
:::

## Why loops?

Say you want to print five laps of a race:

```js run
console.log("Lap 1");
console.log("Lap 2");
console.log("Lap 3");
console.log("Lap 4");
console.log("Lap 5");
```

That works for 5. But what about 500 laps? Or a number of laps you don't know until the program runs? Copy-pasting is slow, easy to get wrong, and painful to change. Here's the same job with a loop:

```js run
for (let lap = 1; lap <= 5; lap++) {
  console.log(`Lap ${lap}`);
}
// Lap 1
// Lap 2
// Lap 3
// Lap 4
// Lap 5
```

Three lines — and to print 500 laps, you'd change **one number**. A **loop** is code that repeats a block of instructions as many times as needed.

:::analogy
Picture a runner and a coach with a lap counter at a running track:

1. **Before starting**, the coach sets the counter to 1.
2. **Before every lap**, the coach checks: *"Is the counter still 5 or less?"* If yes, the runner goes. If no, training is over.
3. The runner **runs one lap**.
4. **After every lap**, the coach clicks the counter up by one.

Then it's back to step 2. A `for` loop has exactly these four parts: a **start**, a **check**, the **work**, and an **update**.
:::

:::realworld
Loops are everywhere in real software:
- **Email apps** send a newsletter to every subscriber on a list.
- **Shopping sites** add up the price of every item in your cart.
- **Photo apps** change every single pixel when you apply a filter.
- **Games** update every enemy, bullet and coin, many times per second.
:::

## Anatomy of a for loop

```js
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
```

Inside the round brackets are **three parts, separated by semicolons**:

| Part | Name | When it runs | What it does |
| --- | --- | --- | --- |
| `let i = 1` | Start | **Once**, before anything else | Creates the counter variable. |
| `i <= 5` | Condition | **Before every pass** | If `true`, run the body. If `false`, stop the loop. |
| `i++` | Update | **After every pass** | Changes the counter (`i++` means `i = i + 1`). |
| `{ … }` | Body | Once per pass | The code you want to repeat. |

The order is always the same:

```text
start → check → body → update → check → body → update → check → … → check is false → loop ends
```

Each trip through the body is called an **iteration** (or a "pass"). The counter is often named `i` (short for *index*) — that's a tradition you'll see in code all over the world. But a descriptive name like `lap`, `day` or `page` is great too when it makes the code clearer.

```js run
for (let i = 1; i <= 5; i++) {
  console.log(`Iteration number ${i}`);
}
console.log("The loop is finished!");
```

:::try
Change `5` to `10` and run it again. Then change the start from `1` to `3`. Can you predict the output before you press Run?
:::

## Tracing a loop step by step

When a loop confuses you, **trace** it: go through it slowly, one step at a time, and write down the value of every variable — like the computer does. A **trace table** keeps it tidy. Let's trace this loop:

```js run
for (let i = 1; i <= 3; i++) {
  console.log(`Hello #${i}`);
}
// Hello #1
// Hello #2
// Hello #3
```

| Pass | `i` | Check `i <= 3` | Body prints | Update |
| --- | --- | --- | --- | --- |
| 1 | `1` | `true` | `Hello #1` | `i` becomes `2` |
| 2 | `2` | `true` | `Hello #2` | `i` becomes `3` |
| 3 | `3` | `true` | `Hello #3` | `i` becomes `4` |
| — | `4` | `false` | *(nothing — the loop ends)* | — |

Two things to notice:

- The condition is checked **4 times**, but the body runs only **3 times**. The last check is the one that says "stop".
- Because `i` was created with `let` inside the loop's brackets, it only exists **inside the loop**. After the loop, `i` is gone.

:::quiz
How many lines does this loop print?

```js
for (let i = 0; i < 3; i++) {
  console.log(i);
}
```

- [ ] 2
- [x] 3
- [ ] 4
---
`i` takes the values `0`, `1` and `2` — three passes. When `i` becomes `3`, the check `3 < 3` is `false`, so the loop stops. Starting at `0` with `<` is extremely common, so get comfortable with it!
:::

## Counting up, down and in steps

The update doesn't have to be `i++`. You can count **down**, or jump in **steps** of any size:

```js run
for (let i = 5; i >= 1; i--) {
  console.log(i);
}
console.log("Liftoff! 🚀");
// 5
// 4
// 3
// 2
// 1
// Liftoff! 🚀
```

To count down: start high, keep going while `i >= 1`, and use `i--` (subtract 1).

```js run
for (let i = 0; i <= 10; i += 2) {
  console.log(i);
}
// 0
// 2
// 4
// 6
// 8
// 10
```

`i += 2` adds 2 each time, so you get the even numbers. You can use `i` in calculations inside the body, too. Here's a times table:

```js run
const number = 7;

for (let i = 1; i <= 5; i++) {
  console.log(`${number} x ${i} = ${number * i}`);
}
// 7 x 1 = 7
// 7 x 2 = 14
// 7 x 3 = 21
// 7 x 4 = 28
// 7 x 5 = 35
```

:::try
Make the even-numbers loop count by **5s** up to 50. Then make it count **down** from 100 to 0 in steps of 10. (Hint: `i -= 10`.)
:::

:::quiz
What does this print?

```js
for (let i = 10; i > 0; i -= 3) {
  console.log(i);
}
```

- [ ] 10, 7, 4, 1, -2
- [ ] 10, 7, 4
- [x] 10, 7, 4, 1
- [ ] 9, 6, 3
---
`i` starts at `10` and drops by `3` each time: `10`, `7`, `4`, `1` are all greater than `0`, so they print. The next value is `-2`, and `-2 > 0` is `false`, so the loop stops before printing it.
:::

## Adding things up

One of the most common jobs for a loop is building up a **total**. Create the total **before** the loop (starting at `0`), then add to it **inside** the loop:

```js run
let total = 0;

for (let i = 1; i <= 4; i++) {
  total += i;
}

console.log(total); // 10
```

A variable that collects a result over many passes like this is called an **accumulator**. Here's the trace:

| Pass | `i` | `total` before | `total += i` | `total` after |
| --- | --- | --- | --- | --- |
| 1 | `1` | `0` | `0 + 1` | `1` |
| 2 | `2` | `1` | `1 + 2` | `3` |
| 3 | `3` | `3` | `3 + 3` | `6` |
| 4 | `4` | `6` | `6 + 4` | `10` |

Change `4` to `100` and the computer adds 1 + 2 + 3 + … + 100 in an instant: `5050`. (Legend says a young mathematician named Gauss found that answer in his head at school — but he had to be clever. You just need a loop!)

:::mistake Creating the total inside the loop
If the total is created **inside** the body, it's reset to `0` on every pass — and it disappears once the loop ends:

```js run error
for (let i = 1; i <= 4; i++) {
  let total = 0; // ❌ a brand-new total every pass
  total += i;
}
console.log(total); // ❌ ReferenceError: total is not defined
```

Fix: create the accumulator **before** the loop, update it **inside**, and use it **after**.
:::

## Looping over a string

Remember from [Strings](lesson:strings) that every character in a string has a position number, called an **index**, starting at `0`. `word[0]` is the first letter, and `word.length` tells you how many characters there are. A `for` loop can visit every index in order:

```js run
const word = "hello";

for (let i = 0; i < word.length; i++) {
  console.log(`${i}: ${word[i]}`);
}
// 0: h
// 1: e
// 2: l
// 3: l
// 4: o
```

The pattern is: **start at `0`, keep going while `i < word.length`, add 1 each time**. For `"hello"`, `word.length` is `5`, so `i` goes `0, 1, 2, 3, 4` — exactly the five valid positions.

Now combine a loop with an `if` to **count** something. How many times does `"a"` appear in `"banana"`?

```js run
const fruit = "banana";
let count = 0;

for (let i = 0; i < fruit.length; i++) {
  if (fruit[i] === "a") {
    count++;
  }
}

console.log(`"a" appears ${count} times`); // "a" appears 3 times
```

On each pass, the `if` checks one letter. Only when it's an `"a"` does `count` go up.

:::realworld
Programs walk through text character by character all the time: a **password checker** looks at each character to see if there's a digit or a symbol; a **character counter** (like the one on X/Twitter) counts what you've typed; a **spell checker** scans every word.
:::

## Off-by-one errors and infinite loops

The two most famous loop bugs have names — so you can recognize them when they happen to you.

### Off-by-one errors

An **off-by-one error** is when a loop runs **one time too many** or **one time too few**. It almost always comes from mixing up `<` and `<=`, or starting at `1` instead of `0`:

```js run
const word = "cat";

for (let i = 0; i <= word.length; i++) {
  console.log(word[i]);
}
// c
// a
// t
// undefined  ❌ one step too far!
```

`word.length` is `3`, so `i <= 3` lets `i` reach `3` — but the last valid index is `2`. There's nothing at index `3`, so we get `undefined`.

| Loop header | Values of `i` | Passes |
| --- | --- | --- |
| `for (let i = 0; i < 5; i++)` | 0, 1, 2, 3, 4 | 5 |
| `for (let i = 0; i <= 5; i++)` | 0, 1, 2, 3, 4, 5 | 6 |
| `for (let i = 1; i < 5; i++)` | 1, 2, 3, 4 | 4 |
| `for (let i = 1; i <= 5; i++)` | 1, 2, 3, 4, 5 | 5 |

:::tip Two safe habits
- Going through a **string** (or, later, a list)? Start at `0` and use `<` with `.length`.
- Counting **from 1 to N** like a human? Start at `1` and use `<=`.
:::

### Infinite loops

If the condition **never** becomes `false`, the loop never ends. That's an **infinite loop**. It usually happens when the update goes the wrong way, or is missing:

```js run nocheck
let passes = 0;

for (let i = 0; i < 5; i--) {
  passes++; // i goes 0, -1, -2, -3 … and is ALWAYS less than 5!
}

console.log(passes); // never reached
```

In a real browser, an infinite loop can freeze the whole page. Don't worry about trying it here: this app **stops runaway loops automatically** after a few seconds and tells you what happened. Feel free to press Run on the example above and see.

:::quiz
Which loop prints exactly the numbers 1, 2, 3, 4, 5?

- [ ] `for (let i = 0; i < 5; i++) { console.log(i); }`
- [ ] `for (let i = 1; i < 5; i++) { console.log(i); }`
- [x] `for (let i = 1; i <= 5; i++) { console.log(i); }`
- [ ] `for (let i = 1; i <= 5; i--) { console.log(i); }`
---
Starting at `1` with `<= 5` gives `1, 2, 3, 4, 5`. The first option prints `0` to `4`, the second stops at `4` (off by one!), and the last one counts **down** from 1 forever — an infinite loop.
:::

## Practice time

Time to make the computer do the repetitive work! Remember the three parts: **start; condition; update**.

:::exercise New Year countdown
Count down from `start` to `1`, printing each number on its own line, and then print `Happy New Year!` once after the loop.

With `start = 10`, the output should be:

```text
10
9
8
…
1
Happy New Year!
```

```js starter
const start = 10;

// Write a for loop that counts down from start to 1


// Then print "Happy New Year!"

```

```js solution
const start = 10;

for (let i = start; i >= 1; i--) {
  console.log(i);
}

console.log("Happy New Year!");
```

```js tests
test("prints 10 down to 1, then \"Happy New Year!\"", () => {
  expect($logs).toEqual(["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "Happy New Year!"]);
});
test("uses a for loop", () => {
  expect($code).toMatch(/for\s*\(/);
});
test("starts from the start variable (we re-run your code with start = 3)", () => {
  const code = $code.replace(/(let|const)\s+start\s*=\s*[^;\n]*/, "$1 start = 3");
  const lines = [];
  new Function("console", code)({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(lines).toEqual(["3", "2", "1", "Happy New Year!"]);
});
```

hint: Start the counter at `start` (not at `10`), so the loop works for any starting number.
hint: To count down, keep going while `i >= 1` and use `i--`.
hint: Put `console.log("Happy New Year!")` **after** the closing `}` of the loop, so it only runs once.
:::

:::exercise Sum it up
Add up all the whole numbers from `1` to `limit` (including `limit` itself) and store the result in a variable called `total`. Then print `total`.

With `limit = 50`, `total` should be `1275`.

```js starter
const limit = 50;

// 1. Create total (start it at 0)

// 2. Loop from 1 to limit, adding each number to total


// 3. Print total

```

```js solution
const limit = 50;

let total = 0;

for (let i = 1; i <= limit; i++) {
  total += i;
}

console.log(total);
```

```js tests
test("total is 1275 when limit is 50", () => {
  expect(total).toBe(1275);
});
test("prints 1275", () => {
  expect($logs).toContain("1275");
});
test("uses a for loop", () => {
  expect($code).toMatch(/for\s*\(/);
});
test("works for other limits (we re-run your code with limit = 10 and limit = 1)", () => {
  const ten = $code.replace(/(let|const)\s+limit\s*=\s*[^;\n]*/, "$1 limit = 10");
  const one = $code.replace(/(let|const)\s+limit\s*=\s*[^;\n]*/, "$1 limit = 1");
  expect(new Function("console", ten + "\nreturn total;")({ log() {} })).toBe(55);
  expect(new Function("console", one + "\nreturn total;")({ log() {} })).toBe(1);
});
```

hint: `total` changes, so create it with `let total = 0;` **before** the loop.
hint: The loop header is `for (let i = 1; i <= limit; i++)` — use `<=` so `limit` itself is included.
hint: Inside the loop: `total += i;`
:::

:::exercise Count the s's
How many times does the letter **s** appear in `sentence`? Count both lowercase `s` and uppercase `S`.

1. Create a variable `sCount` that starts at `0`.
2. Loop over every character of `sentence`. When the character is an `s` or an `S`, add 1 to `sCount`.
3. Print exactly: `The letter s appears 6 times.`

```js starter
const sentence = "She sells sea shells";

// 1. Create sCount

// 2. Loop over sentence and count the s's


// 3. Print the result

```

```js solution
const sentence = "She sells sea shells";

let sCount = 0;

for (let i = 0; i < sentence.length; i++) {
  if (sentence[i] === "s" || sentence[i] === "S") {
    sCount++;
  }
}

console.log(`The letter s appears ${sCount} times.`);
```

```js tests
test("finds 6 s's in \"She sells sea shells\"", () => {
  expect(sCount).toBe(6);
});
test("prints \"The letter s appears 6 times.\"", () => {
  expect($logs).toContain("The letter s appears 6 times.");
});
test("uses a for loop", () => {
  expect($code).toMatch(/for\s*\(/);
});
test("works for other sentences (we re-run your code with \"Mississippi\" and \"Hello\")", () => {
  const miss = $code.replace(/(let|const)\s+sentence\s*=\s*[^;\n]*/, "$1 sentence = \"Mississippi\"");
  const hello = $code.replace(/(let|const)\s+sentence\s*=\s*[^;\n]*/, "$1 sentence = \"Hello\"");
  expect(new Function("console", miss + "\nreturn sCount;")({ log() {} })).toBe(4);
  expect(new Function("console", hello + "\nreturn sCount;")({ log() {} })).toBe(0);
});
```

hint: Loop with `for (let i = 0; i < sentence.length; i++)` and look at `sentence[i]`.
hint: Use `||` to accept both: `sentence[i] === "s" || sentence[i] === "S"`. (Or compare `sentence[i].toLowerCase()` with `"s"`.)
hint: Inside the `if`, write `sCount++;`
:::

## Recap

:::summary
- A **loop** repeats a block of code, so you don't have to copy and paste it.
- `for (start; condition; update) { body }` — the start runs once, the condition is checked before every pass, the update runs after every pass.
- `for (let i = 1; i <= 5; i++)` counts 1 to 5; `for (let i = 5; i >= 1; i--)` counts down; `i += 2` counts in steps of 2.
- A **trace table** (one row per pass, one column per variable) shows exactly what a loop does.
- Accumulator pattern: create `let total = 0;` **before** the loop, `total += …` **inside**, use it **after**.
- Loop over a string with `for (let i = 0; i < text.length; i++)` and read each character with `text[i]`.
- **Off-by-one errors** come from mixing up `<` and `<=` or starting at the wrong number; an **infinite loop** happens when the condition never becomes `false`.
:::

:::glossary
- **Loop**: Code that repeats a block of instructions several times.
- **Iteration**: One single pass through the body of a loop.
- **Loop counter**: The variable (often `i`) that keeps track of which pass the loop is on.
- **Accumulator**: A variable that collects a result over many passes of a loop, like a running total.
- **Off-by-one error**: A bug where a loop runs one time too many or one time too few.
- **Infinite loop**: A loop whose condition never becomes false, so it never stops on its own.
:::

Next up: [while & do...while](lesson:while-loops) — loops for when you don't know in advance how many times you need to repeat.
