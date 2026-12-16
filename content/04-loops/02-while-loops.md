---
id: while-loops
title: while & do...while
subtitle: Keep going until something happens
minutes: 20
---

A `for` loop is perfect when you know how many times to repeat: 10 laps, 5 stars, every letter in a word. But lots of real problems sound different: *"Keep saving **until** I can afford the bike." "Keep downloading **while** there's more data." "Keep the game running **until** the player loses."* You don't know the number of repetitions in advance — you only know when to **stop**. That's the job of the `while` loop.

:::goals
- Write `while` loops that repeat as long as a condition is true
- Choose between `for` and `while`
- Make sure every loop eventually ends
- Search through a string with a `while` loop
- Use `do...while` when the body must run at least once
:::

## Repeat until something happens

A `while` loop is the simplest loop there is. It has only **one** thing in its brackets: a condition. Before each pass, it checks the condition. If it's `true`, it runs the body and checks again. If it's `false`, the loop ends.

```js
while (condition) {
  // repeat this while the condition is true
}
```

:::analogy
Think of stirring soup on the stove: *"While the soup isn't boiling, keep stirring."* You don't decide in advance to stir exactly 47 times. You stir, check, stir, check… and stop the moment the soup boils.

Or think of eating: you don't count spoonfuls — you keep eating **while** you're still hungry. A `while` loop works on the same idea: *check, act, check again*.
:::

:::realworld
"Repeat until…" logic is everywhere:
- **Games** run their main loop *while the game isn't over*: read the controls, move everything, draw the screen, repeat.
- **Apps loading data** keep asking the server for the next page *while there are more pages* (think of infinite scrolling).
- **Network code** retries a failed connection *until it works* — or until it has tried too many times.
- **Finance apps** calculate how many months it takes *until* a loan is paid off.
:::

## The while loop

Let's save money until we can afford something that costs 100. We save 15 every week. How many weeks will it take?

```js run
let savings = 0;
let weeks = 0;

while (savings < 100) {
  savings += 15;
  weeks++;
}

console.log(`After ${weeks} weeks you have saved ${savings}.`);
// After 7 weeks you have saved 105.
```

We never told the loop "run 7 times" — it worked that out by itself. Here's the trace:

| Check `savings < 100` | `savings` after the body | `weeks` after the body |
| --- | --- | --- |
| `0 < 100` → `true` | `15` | `1` |
| `15 < 100` → `true` | `30` | `2` |
| `30 < 100` → `true` | `45` | `3` |
| `45 < 100` → `true` | `60` | `4` |
| `60 < 100` → `true` | `75` | `5` |
| `75 < 100` → `true` | `90` | `6` |
| `90 < 100` → `true` | `105` | `7` |
| `105 < 100` → `false` | *(loop ends)* | |

Notice that the variables are created **before** the loop, and changed **inside** it. If the condition is `false` the very first time (say, `savings` started at `500`), the body never runs at all — zero passes is perfectly fine for a `while` loop.

:::try
Change the weekly amount from `15` to `25`, then to `100`. Predict the number of weeks before you press Run. What happens if you start `savings` at `100`?
:::

## for vs while

Here's a secret: a `for` loop and a `while` loop can do exactly the same jobs. The three parts of a `for` loop are still there in a `while` loop — they're just spread out:

```js run
let i = 1; // start

while (i <= 5) { // condition
  console.log(i);
  i++; // update
}
// 1
// 2
// 3
// 4
// 5
```

That prints the same as `for (let i = 1; i <= 5; i++)`. So which should you use? Pick the one that **says what you mean**:

| Use… | When… | Examples |
| --- | --- | --- |
| `for` | you know (or can calculate) **how many times** | print 1 to 100; go through every letter of a word |
| `while` | you repeat **until something happens**, and don't know when | save until you reach a goal; search until you find something |

A `for` loop keeps all the loop control on one line, so it's harder to forget the update. A `while` loop puts the focus on the **stopping condition**.

:::quiz
Which of these is the best fit for a `while` loop?

- [ ] Print the numbers from 1 to 12
- [x] Keep doubling a number until it's bigger than one million
- [ ] Print each letter of the word `"pizza"`
---
For doubling, you don't know in advance how many doublings it will take — you only know when to **stop** (when the number passes one million). That's a perfect `while` job. The other two have a known number of repetitions (12 numbers, 5 letters), so a `for` loop fits better.
:::

## Making sure the loop ends

A `while` loop only stops when its condition becomes `false`. So something **inside the body** must change a value used in the condition. If nothing changes, the condition stays `true` forever — an **infinite loop**.

:::mistake Forgetting the update
```js
let count = 1;

while (count <= 3) {
  console.log(count); // ❌ prints 1, 1, 1, 1 … forever
}
```

`count` never changes, so `count <= 3` is always `true`. Fix: add `count++;` inside the loop. (If you ever run an endless loop in this app, it's stopped automatically after a few seconds — no harm done.)
:::

Another sneaky trap is a condition that **jumps over** its stopping point:

```js
let fuel = 10;

while (fuel !== 0) {
  fuel -= 3; // 10 → 7 → 4 → 1 → -2 → -5 … never exactly 0!
}
```

`fuel` goes from `1` to `-2` and skips `0` completely, so `fuel !== 0` stays `true` forever. The fix is a condition that catches **every** stopping value, not just one exact value:

```js run
let fuel = 10;
let trips = 0;

while (fuel > 0) {
  fuel -= 3;
  trips++;
}

console.log(`Made ${trips} trips. Fuel left: ${fuel}`); // Made 4 trips. Fuel left: -2
```

:::tip Add a safety limit
When you're not 100% sure a loop will end, add a maximum number of tries with `&&`. The loop then stops when it succeeds **or** when it runs out of tries, whichever comes first:

```js run
let value = 1;
let attempts = 0;

while (value < 1000 && attempts < 5) {
  value *= 2;
  attempts++;
}

console.log(value, attempts); // 32 5 — stopped by the safety limit
```

Real apps do exactly this when retrying a network request: *"try again, but at most 3 times"*.
:::

:::quiz
Which loop never ends?

- [ ] `let n = 10; while (n > 0) { n -= 4; }`
- [x] `let n = 10; while (n !== 0) { n -= 4; }`
- [ ] `let n = 0; while (n < 10) { n += 4; }`
---
In the second loop, `n` goes `10 → 6 → 2 → -2 → -6 …` and **skips** `0`, so `n !== 0` is always `true`. The first loop stops at `-2` (because `-2 > 0` is `false`), and the third stops at `12`.
:::

## Searching with a while loop

`while` loops are great for **searching**: keep looking until you find what you want. Let's find the position of the first space in a name:

```js run
const fullName = "Ada Lovelace";
let i = 0;

while (i < fullName.length && fullName[i] !== " ") {
  i++;
}

console.log(`The first space is at index ${i}`); // The first space is at index 3
```

The condition has two parts, joined with `&&`:

- `fullName[i] !== " "` — keep going while we haven't found a space yet.
- `i < fullName.length` — **but** stop at the end of the string, in case there is no space at all. This is the **guard** idea from [Logical Operators](lesson:logical-operators): it comes first, so we never read past the end.

| `i` | `fullName[i]` | Keep going? |
| --- | --- | --- |
| `0` | `"A"` | yes → `i` becomes `1` |
| `1` | `"d"` | yes → `i` becomes `2` |
| `2` | `"a"` | yes → `i` becomes `3` |
| `3` | `" "` | **no** — found the space, loop ends |

If the name had no space (like `"Cher"`), the loop would stop when `i` reaches the length, `4` — so `i === fullName.length` tells you "not found".

Here's another "unknown count" question — how many years until your money doubles if it grows by 7% a year?

```js run
let balance = 1000;
let years = 0;

while (balance < 2000) {
  balance *= 1.07; // grows by 7% each year
  years++;
}

console.log(`Your money doubles after ${years} years.`); // Your money doubles after 11 years.
```

## do...while: run at least once

A `while` loop checks its condition **before** each pass, so it might run zero times. Sometimes you need the body to run **at least once**, and only *then* decide whether to repeat. That's what `do...while` is for:

```js
do {
  // runs once first, then again while the condition is true
} while (condition);
```

The check moves to the **bottom**. See the difference when the condition is `false` from the start:

```js run
let count = 10;

while (count < 5) {
  console.log("while body ran");
}

do {
  console.log("do...while body ran");
} while (count < 5);
// do...while body ran
```

The `while` loop checks first and never runs. The `do...while` loop runs once, *then* checks, sees `10 < 5` is `false`, and stops.

When does "at least once" matter? Counting the digits of a number is a classic. Every number — even `0` — has at least one digit:

```js run
const original = 4096;
let number = original;
let digits = 0;

do {
  digits++;
  number = (number - (number % 10)) / 10; // remove the last digit: 4096 → 409
} while (number > 0);

console.log(`${original} has ${digits} digits.`); // 4096 has 4 digits.
```

`number % 10` is the last digit (`6`); subtracting it and dividing by 10 chops it off. With a plain `while (number > 0)` loop, the number `0` would be counted as having **0** digits — wrong! With `do...while`, it correctly gets 1.

:::realworld
In real programs, `do...while` shows up when an action must happen before you can check it: showing a game menu at least once, making a first attempt at connecting to a server before deciding to retry, or generating a random username and trying again *while* that name is already taken. It's much less common than `for` and `while` — but when you need "at least once", it's exactly right.
:::

:::warning Where the semicolon goes
A `do...while` ends with a semicolon after the condition: `} while (count < 5);`. But **never** put a semicolon after the condition of a normal `while`: `while (count < 5); { … }` turns into a loop with an empty body that never changes `count` — an infinite loop!
:::

:::quiz
How many times does this print `"Hi"`?

```js
let n = 5;

do {
  console.log("Hi");
  n++;
} while (n < 3);
```

- [ ] 0 times
- [x] 1 time
- [ ] 3 times
- [ ] Forever
---
A `do...while` always runs its body once before checking. After that first pass, `n` is `6`, and `6 < 3` is `false`, so the loop stops. A regular `while (n < 3)` loop would have printed nothing.
:::

## Practice time

You don't know how many repetitions each of these needs — that's the point! Let the condition decide.

:::exercise Saving up
You want to buy something that costs `goal`. Each week you save `weeklySavings`.

1. Use a `while` loop: as long as `savings` is less than `goal`, add `weeklySavings` to `savings` and add 1 to `weeks`.
2. After the loop, print exactly: `Saved 210 in 7 weeks.` (using `savings` and `weeks`).

```js starter
const goal = 200;
const weeklySavings = 30;
let savings = 0;
let weeks = 0;

// 1. Keep saving while savings is less than goal


// 2. Print "Saved ... in ... weeks."

```

```js solution
const goal = 200;
const weeklySavings = 30;
let savings = 0;
let weeks = 0;

while (savings < goal) {
  savings += weeklySavings;
  weeks++;
}

console.log(`Saved ${savings} in ${weeks} weeks.`);
```

```js tests
test("takes 7 weeks", () => {
  expect(weeks).toBe(7);
});
test("ends with 210 saved", () => {
  expect(savings).toBe(210);
});
test("prints \"Saved 210 in 7 weeks.\"", () => {
  expect($logs).toContain("Saved 210 in 7 weeks.");
});
test("uses a while loop", () => {
  expect($code).toMatch(/while\s*\(/);
});
test("works for other goals (we re-run your code with goal = 90 and goal = 0)", () => {
  const ninety = $code.replace(/(let|const)\s+goal\s*=\s*[^;\n]*/, "$1 goal = 90");
  const zero = $code.replace(/(let|const)\s+goal\s*=\s*[^;\n]*/, "$1 goal = 0");
  expect(new Function("console", ninety + "\nreturn weeks;")({ log() {} })).toBe(3);
  expect(new Function("console", zero + "\nreturn weeks;")({ log() {} })).toBe(0);
});
```

hint: The loop header is `while (savings < goal)`.
hint: Inside the loop, two lines: `savings += weeklySavings;` and `weeks++;`
hint: Print **after** the loop's closing `}`: `` console.log(`Saved ${savings} in ${weeks} weeks.`); ``
:::

:::exercise Going viral
A video has `startViews` views, and its views **double every day**. How many days until it reaches at least `target` views?

1. Use a `while` loop: as long as `views` is less than `target`, double `views` and add 1 to `days`.
2. After the loop, print exactly: `Day 8: 128000 views`

```js starter
const startViews = 500;
const target = 100000;
let views = startViews;
let days = 0;

// 1. Double the views each day until they reach the target


// 2. Print "Day ...: ... views"

```

```js solution
const startViews = 500;
const target = 100000;
let views = startViews;
let days = 0;

while (views < target) {
  views *= 2;
  days++;
}

console.log(`Day ${days}: ${views} views`);
```

```js tests
test("takes 8 days", () => {
  expect(days).toBe(8);
});
test("ends with 128000 views", () => {
  expect(views).toBe(128000);
});
test("prints \"Day 8: 128000 views\"", () => {
  expect($logs).toContain("Day 8: 128000 views");
});
test("uses a while loop", () => {
  expect($code).toMatch(/while\s*\(/);
});
test("works for other targets (we re-run your code with target = 1000)", () => {
  const code = $code.replace(/(let|const)\s+target\s*=\s*[^;\n]*/, "$1 target = 1000");
  expect(new Function("console", code + "\nreturn days;")({ log() {} })).toBe(1);
});
test("needs 0 days if it's already viral (we re-run your code with startViews = 100000)", () => {
  const code = $code.replace(/(let|const)\s+startViews\s*=\s*[^;\n]*/, "$1 startViews = 100000");
  expect(new Function("console", code + "\nreturn days;")({ log() {} })).toBe(0);
});
```

hint: The loop header is `while (views < target)`.
hint: Doubling is `views *= 2;` — and don't forget `days++;`
hint: `` console.log(`Day ${days}: ${views} views`); ``
:::

:::exercise Find the @
Every email address has an `@`. Use a `while` loop to find its position (index) in `email`.

1. Start a counter at `0`. Keep adding 1 while the counter is still inside the string **and** the character at that position is not `"@"`.
2. Store the result in a variable called `atIndex`. If the email has **no** `@` at all, `atIndex` must be `-1` (programmers often use `-1` to mean "not found").
3. Print `atIndex`.

For `"maya.lopez@example.com"`, `atIndex` should be `10`.

```js starter
const email = "maya.lopez@example.com";

// 1. Search for the "@" with a while loop


// 2. Create atIndex (-1 if there's no "@")


// 3. Print atIndex

```

```js solution
const email = "maya.lopez@example.com";

let i = 0;
while (i < email.length && email[i] !== "@") {
  i++;
}

let atIndex = i;
if (i === email.length) {
  atIndex = -1;
}

console.log(atIndex);
```

```js tests
test("finds the @ at index 10", () => {
  expect(atIndex).toBe(10);
});
test("prints 10", () => {
  expect($logs).toContain("10");
});
test("uses a while loop", () => {
  expect($code).toMatch(/while\s*\(/);
});
test("gives -1 when there is no @ (we re-run your code with email = \"not-an-email\")", () => {
  const code = $code.replace(/(let|const)\s+email\s*=\s*[^;\n]*/, "$1 email = \"not-an-email\"");
  expect(new Function("console", code + "\nreturn atIndex;")({ log() {} })).toBe(-1);
});
test("finds an @ at the very start (we re-run your code with email = \"@home\")", () => {
  const code = $code.replace(/(let|const)\s+email\s*=\s*[^;\n]*/, "$1 email = \"@home\"");
  expect(new Function("console", code + "\nreturn atIndex;")({ log() {} })).toBe(0);
});
```

hint: Use the search pattern from this lesson: `while (i < email.length && email[i] !== "@") { i++; }`
hint: After the loop, if `i` reached `email.length`, the loop ran off the end without finding an `@`.
hint: `let atIndex = i;` then `if (i === email.length) { atIndex = -1; }`
:::

## Recap

:::summary
- `while (condition) { … }` checks the condition before every pass and repeats while it's `true`; it may run zero times.
- Use `for` when you know how many repetitions you need; use `while` when you repeat **until something happens**.
- Something inside a `while` loop must change the condition's variables, or the loop never ends.
- Prefer conditions like `fuel > 0` over `fuel !== 0`, so a value can't "jump over" the stopping point.
- Add a safety limit with `&&`: `while (!done && attempts < 5)`.
- Search pattern: `while (i < text.length && text[i] !== target) { i++; }` — if `i === text.length` afterwards, it wasn't found.
- `do { … } while (condition);` runs the body once **before** checking, so it always runs at least once.
:::

:::glossary
- **while loop**: A loop that repeats its body as long as its condition is true, checking before each pass.
- **do...while loop**: A loop that runs its body first and checks its condition afterwards, so the body always runs at least once.
- **Stopping condition**: The situation that makes a loop end — the moment its condition becomes false.
- **Safety limit**: A maximum number of tries added to a loop's condition so it can never run forever.
:::

Next up: [break, continue & nested loops](lesson:break-continue-nested) — stop a loop early, skip a pass, and put loops inside loops.
