---
id: numbers-and-math
title: Numbers & Math
subtitle: Operators, shortcuts and a few surprising decimals
minutes: 20
---

Games count your score. Shopping sites add up your cart. Fitness apps total your steps, and banking apps calculate interest. Behind almost every app, there's a lot of math going on — and JavaScript does it in a blink. In this lesson you'll learn every math tool you need for everyday programming, plus a few famous surprises that trip up even experienced developers.

:::goals
- Use the arithmetic operators `+ - * / % **`
- Control the order of operations with parentheses
- Update variables quickly with `+=`, `-=`, `++` and friends
- Use the remainder operator `%` to solve real problems
- Handle decimal surprises, `NaN` and `Infinity`
:::

## One number type, six operators

Many programming languages have separate types for whole numbers and decimal numbers. JavaScript keeps it simple: **all numbers are the `number` type** — whole, decimal, positive or negative.

```js run
const age = 29;
const temperature = -4;
const price = 19.99;

console.log(typeof age, typeof temperature, typeof price); // number number number
```

To do math, you use **arithmetic operators**. You already know four of them; here are all six:

| Operator | Name | Example | Result |
| --- | --- | --- | --- |
| `+` | Addition | `7 + 2` | `9` |
| `-` | Subtraction | `7 - 2` | `5` |
| `*` | Multiplication | `7 * 2` | `14` |
| `/` | Division | `7 / 2` | `3.5` |
| `%` | Remainder | `7 % 2` | `1` |
| `**` | Exponent (power) | `7 ** 2` | `49` |

Let's share some pizza:

```js run
const pizzaSlices = 8;
const friends = 3;

console.log(pizzaSlices + friends); // 11
console.log(pizzaSlices - friends); // 5
console.log(pizzaSlices * friends); // 24
console.log(pizzaSlices / friends); // 2.6666666666666665
console.log(pizzaSlices % friends); // 2
console.log(2 ** 10); // 1024
```

A few things to notice:

- `/` gives you the exact answer, decimals and all. `8 / 3` isn't rounded to `2`.
- `%` gives the **remainder**: 3 friends get 2 slices each (6 slices), and **2** slices are left over. More on this soon — it's surprisingly useful!
- `**` raises a number to a power: `2 ** 10` means 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 1024.

## Order of operations

What's `2 + 3 * 4`? If you said 20, JavaScript disagrees:

```js run
console.log(2 + 3 * 4); // 14
console.log((2 + 3) * 4); // 20
```

JavaScript follows the same order you learned in school math (sometimes remembered as PEMDAS or BODMAS). Which operators go first is called **operator precedence**:

| Order | Operators | Example |
| --- | --- | --- |
| 1st | Parentheses `( )` | `(2 + 3) * 4` → `5 * 4` → `20` |
| 2nd | Exponent `**` | `2 * 3 ** 2` → `2 * 9` → `18` |
| 3rd | `*`, `/`, `%` (left to right) | `2 + 3 * 4` → `2 + 12` → `14` |
| 4th | `+`, `-` (left to right) | `10 - 4 - 3` → `6 - 3` → `3` |

:::mistake The average that wasn't
To find the average of three test scores, you add them up and divide by 3. But look what happens without parentheses:

```js run
const math = 80;
const science = 90;
const art = 70;

const wrongAverage = math + science + art / 3; // ❌ only art gets divided!
const average = (math + science + art) / 3; // ✅

console.log(wrongAverage); // 193.33333333333334
console.log(average); // 80
```

Division happens before addition, so the first version calculates `80 + 90 + (70 / 3)`. Parentheses force the adding to happen first.
:::

When in doubt, **add parentheses**. Even when they aren't strictly needed, they make your intention obvious to anyone reading the code.

:::quiz
What does this print?

```js
console.log(10 - 2 * 3);
```

- [ ] 24
- [x] 4
- [ ] 6
---
Multiplication goes before subtraction: `2 * 3` is `6`, then `10 - 6` is `4`. To get `24`, you'd write `(10 - 2) * 3`.
:::

## Shortcut operators

Programs change numbers all the time: add points, subtract lives, double a bonus. You already know how to do that with `score = score + 10;`. Because this pattern is so common, JavaScript has shorter versions:

| Long way | Shortcut | What it does |
| --- | --- | --- |
| `score = score + 10;` | `score += 10;` | Add 10 |
| `score = score - 3;` | `score -= 3;` | Subtract 3 |
| `score = score * 2;` | `score *= 2;` | Multiply by 2 |
| `score = score / 2;` | `score /= 2;` | Divide by 2 |
| `score = score + 1;` | `score++;` | Add 1 (**increment**) |
| `score = score - 1;` | `score--;` | Subtract 1 (**decrement**) |

```js run
let coins = 100;

coins += 50; // found a treasure chest
console.log(coins); // 150

coins -= 30; // bought a sword
console.log(coins); // 120

coins *= 2; // double-coins bonus!
console.log(coins); // 240

coins++; // picked up one more coin
console.log(coins); // 241
```

These shortcuts change the variable, so they only work with `let`. Using them on a `const` gives `TypeError: Assignment to constant variable.`

:::deep count++ vs ++count
You might also see `++` written **before** the name: `++count`. Both versions add 1 to the variable. The difference only shows up when you use them *inside* a bigger expression:

```js run
let likes = 5;
console.log(likes++); // 5  (gives the OLD value, then adds 1)
console.log(likes); // 6

let shares = 5;
console.log(++shares); // 6  (adds 1 first, then gives the NEW value)
```

To keep code easy to read, most developers use `++` and `--` on their own line, like `likes++;`, where both versions behave the same.
:::

:::quiz
What is the value of `lives` at the end?

```js
let lives = 3;
lives -= 1;
lives *= 2;
lives++;
```

- [ ] 4
- [x] 5
- [ ] 7
- [ ] 6
---
Step by step: `3 - 1` → `2`, then `2 * 2` → `4`, then `4 + 1` → `5`.
:::

## The remainder operator %

The `%` operator gives you what's **left over** after dividing as many whole times as possible.

`17 % 5` → `5` fits into 17 three times (that's 15), and **2** is left over. So `17 % 5` is `2`.

:::analogy
You have 14 cookies to share equally among 4 friends. Everyone gets 3 cookies (that's 12), and **2 cookies are left over** — those are the remainder. In JavaScript: `14 % 4` → `2`. (People often call `%` the *modulo* or *mod* operator.)
:::

The remainder sounds like a small thing, but it solves lots of real problems:

**1. Even or odd?** A number is even when dividing by 2 leaves nothing over:

```js run
console.log(10 % 2); // 0 → 10 is even
console.log(7 % 2); // 1 → 7 is odd
console.log(1234 % 2); // 0 → 1234 is even
```

**2. Every Nth thing.** To find every 3rd item in a list, look for the item numbers where `itemNumber % 3` is `0`: items 3, 6, 9, 12… This is how apps color **every other row** in a table (`% 2`), or show an ad after every 5th post (`% 5`).

```js run
console.log(9 % 3); // 0 → item 9 gets picked
console.log(10 % 3); // 1 → item 10 doesn't
```

**3. Wrapping around.** It's 22:00 (10 pm). What time will it be in 5 hours? The 24-hour clock wraps back to 0:

```js run
const hourNow = 22;
const hoursLater = 5;
console.log((hourNow + hoursLater) % 24); // 3 → 3 am
```

**4. Splitting units.** How many minutes and seconds are 200 seconds?

```js run
const totalSeconds = 200;
const seconds = totalSeconds % 60; // what's left after the full minutes
const minutes = (totalSeconds - seconds) / 60; // the full minutes

console.log(minutes, "minutes and", seconds, "seconds"); // 3 minutes and 20 seconds
```

:::realworld
- **Slideshows and carousels** use `%` to jump from the last picture back to the first.
- **Music players** use it for "repeat all": after the last song, wrap back to song 1.
- **Countdown timers** use it to turn `200` seconds into `3:20`.
- **Tables** use it to give every other row a different background color ("zebra stripes").
:::

:::quiz
What does `17 % 5` give?

- [ ] 3
- [x] 2
- [ ] 3.4
- [ ] 12
---
`5` fits into `17` three times (`15`), and `2` is left over. `%` gives the **leftover**, not how many times it fits (`3`) and not the decimal answer (`17 / 5` = `3.4`).
:::

## Decimal surprises: 0.1 + 0.2

Here's something that surprises everybody the first time:

```js run
console.log(0.1 + 0.2); // 0.30000000000000004
console.log(1.1 + 2.2); // 3.3000000000000003
```

What?! Is JavaScript bad at math? Not exactly. Computers store numbers in **binary** — using only 0s and 1s. Some decimal numbers, like `0.1`, can't be written exactly in binary, in the same way that 1/3 can't be written exactly in decimal (`0.3333…` goes on forever). So the computer stores the **closest possible value**, and occasionally a tiny error shows up in the result.

This isn't a JavaScript bug. Python, Java, C and nearly every other language store decimals the same way (using a standard called *floating point*), so they give the same answer. Here's how developers deal with it:

**1. Round when you display a number.** `.toFixed(2)` rounds a number to 2 decimal places:

```js run
const total = 0.1 + 0.2;
console.log(total.toFixed(2)); // 0.30
```

Note: `.toFixed()` gives back a **string**, which is perfect for showing on screen. (You'll learn more number tools in [Math & Number Helpers](lesson:math-and-numbers).)

**2. Work in cents for money.** Whole numbers don't have this problem. So many shops and payment systems store prices in **cents** (or pennies) and only convert to dollars when showing them:

```js run
const coffeeCents = 350; // $3.50
const cookieCents = 125; // $1.25
const totalCents = coffeeCents + cookieCents;

console.log(totalCents); // 475
console.log("Total: $" + totalCents / 100); // Total: $4.75
```

(In that last line, `/` happens first, and then `+` glues the result onto the text — you saw that `+` glues when there's text on one side.) Big payment companies, like Stripe, work this way: their systems take amounts as whole numbers in the smallest currency unit, such as `475` for $4.75.

## NaN, Infinity and really big numbers

### NaN: Not a Number

When you ask for math that makes no sense, JavaScript doesn't crash. It gives you a special value called **`NaN`**, which stands for **"Not a Number"**:

```js run
console.log("pizza" * 2); // NaN
console.log(0 / 0); // NaN
console.log(NaN + 5); // NaN
console.log(typeof NaN); // number  (yes, really!)
```

Funnily enough, `NaN` itself is of type `number` — it's the number type's way of saying "this calculation went wrong".

:::warning NaN spreads
Any math involving `NaN` produces `NaN` again. So one bad value early on can quietly ruin every calculation after it. If you see `NaN` in your output, trace back to find the **first** place it appeared — usually it's text being used in math. (You'll learn how to check for `NaN` in [Type Conversion](lesson:type-conversion).)
:::

### Infinity

Dividing by zero crashes programs in some languages. In JavaScript, it gives `Infinity` (or `-Infinity`):

```js run
console.log(10 / 0); // Infinity
console.log(-10 / 0); // -Infinity
```

### Really big numbers

JavaScript numbers are stored in a fixed amount of memory, so whole numbers can only be stored **exactly** up to a limit: `Number.MAX_SAFE_INTEGER`, which is about 9 quadrillion. Past that, the math quietly goes wrong. For gigantic whole numbers, JavaScript has a separate type called **BigInt** — write an `n` at the end of the number:

```js run
console.log(Number.MAX_SAFE_INTEGER); // 9007199254740991
console.log(9007199254740991 + 2); // 9007199254740992  ← wrong!
console.log(9007199254740991n + 2n); // 9007199254740993n ✅
```

You'll rarely need BigInt in everyday code. One real example: post IDs on X (formerly Twitter) are bigger than `Number.MAX_SAFE_INTEGER`, so its API also sends every ID as a string to keep JavaScript apps from rounding them. Note that you can't mix BigInts and normal numbers in the same calculation — `10n + 1` throws a `TypeError`.

:::quiz
What does this print?

```js
console.log("ten" * 2);
```

- [ ] tenten
- [ ] 20
- [x] NaN
- [ ] An error
---
`"ten"` is text, and JavaScript can't turn it into a number for multiplying. Instead of crashing, the result is `NaN` — "Not a Number".
:::

## Practice time

Time to crunch some numbers! Press **Run tests** to check each challenge.

:::exercise Report card average
Calculate the average of three test scores.

1. Create a `const` called `average` that adds up `math`, `science` and `art`, and divides the total by `3`. (Careful with the order of operations!)
2. Print `average`. It should be `83`.

```js starter
const math = 82;
const science = 91;
const art = 76;

// Calculate the average and print it

```

```js solution
const math = 82;
const science = 91;
const art = 76;

const average = (math + science + art) / 3;
console.log(average);
```

```js tests
test("average is 83", () => {
  expect(average).toBe(83);
});
test("adds before dividing — works for other scores too (we re-run your code with 90, 60 and 75)", () => {
  const code = $code
    .replace(/const\s+math\s*=\s*\d+/, "const math = 90")
    .replace(/const\s+science\s*=\s*\d+/, "const science = 60")
    .replace(/const\s+art\s*=\s*\d+/, "const art = 75");
  const result = new Function("console", code + "\nreturn average;")({ log() {} });
  expect(result).toBe(75);
});
test("prints 83", () => {
  expect($logs).toContain("83");
});
```

hint: Division happens before addition, so you need parentheses around the sum.
hint: `const average = (math + science + art) / 3;`
:::

:::exercise Score keeper
A game score starts at `0`. Update it step by step using the **shortcut operators**:

1. Add 10 points (use `+=`)
2. Add 25 points (use `+=`)
3. Double the score (use `*=`)
4. Lose 5 points (use `-=`)
5. Add 1 bonus point (use `++`)
6. Print the score. It should be `66`.

```js starter
let score = 0;

// 1. Add 10 points

// 2. Add 25 points

// 3. Double the score

// 4. Lose 5 points

// 5. Add 1 bonus point

// 6. Print the score

```

```js solution
let score = 0;

score += 10;
score += 25;
score *= 2;
score -= 5;
score++;

console.log(score);
```

```js tests
test("score ends up as 66", () => {
  expect(score).toBe(66);
});
test("uses += to add points", () => {
  expect($code).toMatch(/score\s*\+=/);
});
test("uses *= to double the score", () => {
  expect($code).toMatch(/score\s*\*=\s*2/);
});
test("uses -= and ++", () => {
  expect($code).toMatch(/score\s*-=\s*5/);
  expect($code).toMatch(/score\+\+|\+\+score/);
});
test("prints 66", () => {
  expect($logs).toContain("66");
});
```

hint: `score += 10;` means "add 10 to score". Each step is one short line.
hint: Track it as you go: 0 → 10 → 35 → 70 → 65 → 66.
hint: Step 5 is `score++;`
:::

:::exercise Egg cartons
A farm collected `50` eggs. Each carton holds `12` eggs. How many **full** cartons can be packed, and how many eggs are left over?

1. Create a `const` called `leftoverEggs` using the remainder operator `%`. (It should be `2`.)
2. Create a `const` called `fullCartons`: take away the leftover eggs, then divide by `eggsPerCarton`. (It should be `4`.)
3. Print: `4 full cartons and 2 eggs left over`, using `console.log` with commas.

```js starter
const eggs = 50;
const eggsPerCarton = 12;

// 1. Eggs left over

// 2. Full cartons

// 3. Print the result

```

```js solution
const eggs = 50;
const eggsPerCarton = 12;

const leftoverEggs = eggs % eggsPerCarton;
const fullCartons = (eggs - leftoverEggs) / eggsPerCarton;

console.log(fullCartons, "full cartons and", leftoverEggs, "eggs left over");
```

```js tests
test("leftoverEggs is 2", () => {
  expect(leftoverEggs).toBe(2);
});
test("fullCartons is 4", () => {
  expect(fullCartons).toBe(4);
});
test("uses the remainder operator %", () => {
  expect($code).toMatch(/eggs\s*%\s*eggsPerCarton/);
});
test("prints: 4 full cartons and 2 eggs left over", () => {
  expect($logs).toContain("4 full cartons and 2 eggs left over");
});
```

hint: `eggs % eggsPerCarton` gives what's left after packing as many full cartons as possible.
hint: For the full cartons: `(eggs - leftoverEggs) / eggsPerCarton` — the parentheses make the subtraction happen first.
hint: `console.log(fullCartons, "full cartons and", leftoverEggs, "eggs left over");`
:::

## Recap

You've got a complete math toolkit now — enough to build score systems, shopping carts, timers and much more. 🧮

:::summary
- JavaScript has one `number` type for both whole numbers and decimals.
- The arithmetic operators are `+`, `-`, `*`, `/`, `%` (remainder) and `**` (power). `7 / 2` → `3.5`; `2 ** 3` → `8`.
- Operator precedence: parentheses first, then `**`, then `* / %`, then `+ -`. Use parentheses for averages: `(a + b + c) / 3`.
- Shortcuts: `x += 5` means `x = x + 5` (also `-=`, `*=`, `/=`); `x++` adds 1 and `x--` subtracts 1.
- `%` gives the remainder: `n % 2` is `0` for even numbers and `1` for odd ones. It's also used for "every Nth item" and wrapping around.
- Decimals can be slightly off (`0.1 + 0.2` → `0.30000000000000004`). Round for display with `.toFixed(2)`, and store money in cents.
- `NaN` ("Not a Number") is the result of math that makes no sense, like `"pizza" * 2`, and it spreads through later calculations. Dividing by zero gives `Infinity`.
- Whole numbers above `Number.MAX_SAFE_INTEGER` (9007199254740991) lose precision; use BigInt (`123n`) for gigantic whole numbers.
:::

:::glossary
- **Arithmetic operator**: A symbol that does math, like `+`, `-`, `*`, `/`, `%` or `**`.
- **Operator precedence**: The rules that decide which operator is worked out first, like `*` before `+`.
- **Remainder**: What's left over after dividing as many whole times as possible. `14 % 4` → `2`.
- **Increment / decrement**: Adding 1 to a variable (`count++`) or subtracting 1 from it (`count--`).
- **NaN**: Short for "Not a Number" — a special number value that means a calculation didn't make sense.
- **BigInt**: A type for whole numbers too big for the normal number type, written with an `n` at the end, like `123n`.
:::

Next up: [Strings: Working with Text](lesson:strings) — join text together, build messages with template literals, and take strings apart letter by letter.
