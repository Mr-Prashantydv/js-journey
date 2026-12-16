---
id: logical-operators
title: "Logical Operators: AND, OR, NOT"
subtitle: Combining yes-or-no questions into smarter rules
minutes: 20
---

Real-life rules are rarely a single question. *"You can board the plane if you have a ticket **and** a passport."* *"Kids **or** seniors get in free."* *"Show the login button if the user is **not** logged in."* In the last lesson you learned to ask one yes-or-no question. Now you'll learn to **combine** them, using three small but mighty operators: AND, OR and NOT.

:::goals
- Combine conditions with `&&` (AND) and `||` (OR)
- Flip a true/false answer with `!` (NOT)
- Read truth tables to predict any result
- Control the order of operations with parentheses
- Understand short-circuit evaluation — and use it to avoid crashes
:::

## Combining questions

A **logical operator** takes one or two boolean values (`true`/`false`) and produces a new boolean. JavaScript has three:

| Operator | Name | Gives `true` when… | Read it as |
| --- | --- | --- | --- |
| `&&` | AND | **both** sides are `true` | "and also" |
| `\|\|` | OR | **at least one** side is `true` | "or" |
| `!` | NOT | the value is `false` (it flips it) | "not" |

To type `||`, press the "pipe" key twice — on many keyboards it's <kbd>Shift</kbd> + <kbd>\</kbd>, near <kbd>Enter</kbd>.

:::analogy
Think of an airport check-in desk. The agent asks two questions: *"Do you have a ticket?"* and *"Do you have a passport?"* You may board only if the answer to **both** is yes — that's **AND**.

Now think of a museum sign: *"Free entry for students or seniors."* You only need **one** of those to be true — that's **OR**.

And the "Closed" sign on a shop door? It means the shop is **not** open. Flip one, and you get the other — that's **NOT**.
:::

Here's a taste — each line combines two simple booleans:

```js run
const hasTicket = true;
const hasPassport = false;

console.log(hasTicket && hasPassport); // false (both needed, only one is true)
console.log(hasTicket || hasPassport); // true  (one is enough)
console.log(!hasPassport); // true  (flips false into true)
```

## AND: &&

`&&` gives `true` only when the left side **and** the right side are both `true`. If even one is `false`, the whole thing is `false`.

A **truth table** lists every possible combination, so you never have to guess:

| `a` | `b` | `a && b` |
| --- | --- | --- |
| `true` | `true` | `true` ✅ |
| `true` | `false` | `false` |
| `false` | `true` | `false` |
| `false` | `false` | `false` |

The sides of `&&` can be comparisons. A very common use is checking that a number is **inside a range** — between a smallest and a largest value:

```js run
const temperature = 22;

const isComfortable = temperature >= 18 && temperature <= 25;
console.log(isComfortable); // true

const age = 15;
const isTeen = age >= 13 && age <= 19;
console.log(`Is a teenager: ${isTeen}`); // Is a teenager: true
```

You can chain more than two: `a && b && c` is `true` only if **all three** are `true`.

:::mistake Writing a range like in math class
In math you might write `18 ≤ temperature ≤ 25`. In JavaScript, that does **not** work the way you'd expect:

```js run
const temperature = 40;
console.log(18 <= temperature <= 25); // true ❌ (40 is way too hot!)
console.log(temperature >= 18 && temperature <= 25); // false ✅
```

JavaScript does one comparison at a time, left to right: `18 <= 40` is `true`, then it checks `true <= 25`. It converts `true` into `1`, and `1 <= 25` is `true`. Always split a range into **two comparisons joined by `&&`**.
:::

:::quiz
A website lets you create an account if you are at least 13 **and** you accepted the terms. What is `canSignUp`?

```js
const age = 16;
const acceptedTerms = false;
const canSignUp = age >= 13 && acceptedTerms;
```

- [ ] true
- [x] false
- [ ] 16
---
`age >= 13` is `true`, but `acceptedTerms` is `false`. With `&&`, **both** sides must be `true`, so the result is `false`. Being old enough isn't enough — the terms must be accepted too.
:::

## OR: ||

`||` gives `true` when **at least one** side is `true`. It's only `false` when both sides are `false`.

| `a` | `b` | `a \|\| b` |
| --- | --- | --- |
| `true` | `true` | `true` |
| `true` | `false` | `true` |
| `false` | `true` | `true` |
| `false` | `false` | `false` ❌ |

```js run
const isStudent = false;
const isSenior = true;

const getsDiscount = isStudent || isSenior;
console.log(getsDiscount); // true

const day = "Sunday";
const isWeekend = day === "Saturday" || day === "Sunday";
console.log(isWeekend); // true
```

:::note OR in code vs OR in English
In everyday English, "or" sometimes means "one or the other, but not both" — *"Would you like tea or coffee?"* In JavaScript, `||` is happy when **both** are true: `true || true` is `true`. A student who is also a senior still gets the discount.
:::

:::mistake Forgetting to repeat the comparison
It's tempting to write *"day is Saturday or Sunday"* like this:

```js run
const day = "Monday";
console.log(day === "Saturday" || "Sunday"); // Sunday ❌
console.log(day === "Saturday" || day === "Sunday"); // false ✅
```

JavaScript doesn't fill in the missing `day ===` for you. It reads the first line as `(day === "Saturday") || ("Sunday")`. The left side is `false`, so `||` hands back the right side — the text `"Sunday"`. That's not a yes-or-no answer at all, and (as you'll see in a later lesson) JavaScript would treat it like a "yes". **Each side of `||` must be a complete question.**
:::

:::quiz
What does this print?

```js
const hasCoupon = false;
const isFirstOrder = false;
console.log(hasCoupon || isFirstOrder);
```

- [ ] true
- [x] false
- [ ] An error
---
`||` needs **at least one** side to be `true`. Here both are `false`, so the answer is `false` — the only row of the OR truth table that gives `false`.
:::

## NOT: !

`!` goes in **front** of a single value and flips it: `true` becomes `false`, and `false` becomes `true`.

| `a` | `!a` |
| --- | --- |
| `true` | `false` |
| `false` | `true` |

It's perfect when you already have a boolean and need its opposite:

```js run
const isLoggedIn = false;
const showLoginButton = !isLoggedIn;
console.log(showLoginButton); // true

const isMuted = true;
console.log(`Sound on: ${!isMuted}`); // Sound on: false
```

To flip a whole comparison, wrap it in parentheses first: `!(age >= 18)` means "age is **not** 18 or more". Usually, though, there's a clearer way to write it — `age < 18` says the same thing more directly. And `!(a === b)` is the same as `a !== b`, which you already know.

:::tip Avoid double negatives
Name booleans positively: `isVisible` rather than `isNotHidden`. Then `!isVisible` reads naturally ("not visible"), while `!isNotHidden` makes everyone's brain hurt.
:::

:::try
In the NOT example, change `isLoggedIn` to `true` and `isMuted` to `false`, then run it again. Predict both lines **before** you press Run!
:::

## Mixing operators: who goes first?

When an expression has several operators, JavaScript follows an order — just like in math, where `*` happens before `+`. This order is called **operator precedence**:

1. `!` (NOT) — it grabs **only** the single value right after it
2. Math (`+`, `-`, `*`, `/` …)
3. Comparisons (`>`, `<`, `===` …)
4. `&&` (AND)
5. `||` (OR)

Because comparisons happen before `&&` and `||`, you can write `age >= 18 && hasTicket` without any parentheses. But **`&&` before `||`** can surprise you:

```js run
const isWeekend = true;
const isHoliday = false;
const isSunny = false;

console.log(isWeekend || isHoliday && isSunny); // true
console.log((isWeekend || isHoliday) && isSunny); // false
```

The first line is read as `isWeekend || (isHoliday && isSunny)`. Let's work it out step by step, the way JavaScript does:

| Step | Expression | Why |
| --- | --- | --- |
| 1 | `isWeekend \|\| (isHoliday && isSunny)` | `&&` goes first, so it is grouped first |
| 2 | `true \|\| (false && false)` | Look up each variable |
| 3 | `true \|\| false` | `false && false` is `false` |
| 4 | `true` | `\|\|` needs just one `true` |

In the second line, the parentheses force the `||` to happen first: `(true || false)` is `true`, then `true && false` is `false`. **Same values, different answers!**

:::tip Use parentheses whenever you mix && and ||
Even when you know the precedence rules, the next person reading your code might not. Parentheses cost nothing and make your intention obvious: `(isMember && total >= 50) || isBirthday`.
:::

:::quiz
What does this print?

```js
const hasKey = false;
const knowsCode = true;
const isOwner = true;
console.log(hasKey && knowsCode || isOwner);
```

- [x] true
- [ ] false
- [ ] An error
---
`&&` goes first: `hasKey && knowsCode` → `false && true` → `false`. Then `false || isOwner` → `false || true` → `true`. Written with parentheses, it's `(hasKey && knowsCode) || isOwner`.
:::

## Short-circuit evaluation

JavaScript is lazy in a clever way: it stops working as soon as it knows the answer. This is called **short-circuit evaluation**.

- With `&&`: if the **left** side is `false`, the result must be `false` — so the right side is **never even looked at**.
- With `||`: if the **left** side is `true`, the result must be `true` — so the right side is skipped.

:::analogy
A nightclub bouncer checks two things: your ID **and** that you're on the guest list. If you have no ID, he doesn't bother opening the guest list — you're not getting in either way. That's `&&` short-circuiting.
:::

Why does this matter? Because you can use the left side as a **guard** that protects the right side. Reading `.length` of `null` crashes your program:

```js run error
const nickname = null; // the user hasn't chosen a nickname
console.log(nickname.length > 5); // ❌ TypeError: Cannot read properties of null
```

Put a check on the left of `&&`, and the dangerous part only runs when it's safe:

```js run
const nickname = null;
const hasLongNickname = nickname !== null && nickname.length > 5;
console.log(hasLongNickname); // false — and no crash!
```

`nickname !== null` is `false`, so JavaScript stops right there and never touches `nickname.length`.

:::realworld
This guard pattern is everywhere in real apps. Data from the internet is often incomplete — a user might have no profile picture, a product might have no reviews yet. Professional code constantly checks *"does this exist?"* on the left of `&&` before using it on the right, so a missing value doesn't crash the whole page.
:::

:::info && and || don't always give back true or false
Strictly speaking, `&&` and `||` hand back **one of the two original values**, not always a boolean. With booleans on both sides you won't notice. But `"Sam" || "Guest"` gives `"Sam"`, and `null || "Guest"` gives `"Guest"` — a handy trick for default values. You'll learn exactly how it works in [Truthy & Falsy](lesson:truthy-falsy).
:::

:::quiz
Does this code crash?

```js
const city = null;
const isLongName = city !== null && city.length > 10;
console.log(isLongName);
```

- [ ] Yes — you can't read `.length` of `null`
- [x] No — it prints `false`
- [ ] No — it prints `true`
---
`city !== null` is `false`. Because of short-circuit evaluation, `&&` stops as soon as its left side is `false`, so `city.length` is never read. The result is `false`, with no error.
:::

## Practice time

Time to build some rules of your own! Remember: each side of `&&` and `||` must be a complete question.

:::exercise Ready to board?
A passenger can board the plane only if they have a ticket **and** a passport, **and** they are **not** on the banned list.

1. Create a `const` called `canBoard` using the three variables below with `&&` and `!`.
2. Print `canBoard`.

With the starting values, `canBoard` should be `true`.

```js starter
const hasTicket = true;
const hasPassport = true;
const isBanned = false;

// 1. Create canBoard

// 2. Print it

```

```js solution
const hasTicket = true;
const hasPassport = true;
const isBanned = false;

const canBoard = hasTicket && hasPassport && !isBanned;

console.log(canBoard);
```

```js tests
test("canBoard is true with the starting values", () => {
  expect(canBoard).toBe(true);
});
test("prints true", () => {
  expect($logs).toContain("true");
});
test("uses && and !", () => {
  expect($code).toMatch(/&&/);
  expect($code).toMatch(/!\s*isBanned/);
});
test("a banned passenger can't board (we re-run your code with isBanned = true)", () => {
  const code = $code.replace(/(let|const)\s+isBanned\s*=\s*[^;\n]*/, "$1 isBanned = true");
  const result = new Function("console", code + "\nreturn canBoard;")({ log() {} });
  expect(result).toBe(false);
});
test("no passport, no boarding (we re-run your code with hasPassport = false)", () => {
  const code = $code.replace(/(let|const)\s+hasPassport\s*=\s*[^;\n]*/, "$1 hasPassport = false");
  const result = new Function("console", code + "\nreturn canBoard;")({ log() {} });
  expect(result).toBe(false);
});
```

hint: All three things must be true at once — that's a job for `&&`, used twice.
hint: "Not banned" is written `!isBanned`.
hint: `const canBoard = hasTicket && hasPassport && !isBanned;`
:::

:::exercise Is it a day off?
You get a day off if it's the weekend **or** a public holiday.

1. Create a `const` called `isWeekend` that is `true` when `day` is `"Saturday"` or `"Sunday"`.
2. Create a `const` called `isDayOff` that is `true` when `isWeekend` or `isHoliday` is true.
3. Print a message with a template literal, exactly like this: `Day off: true`

```js starter
const day = "Sunday";
const isHoliday = false;

// 1. Create isWeekend

// 2. Create isDayOff

// 3. Print "Day off: ..."

```

```js solution
const day = "Sunday";
const isHoliday = false;

const isWeekend = day === "Saturday" || day === "Sunday";
const isDayOff = isWeekend || isHoliday;

console.log(`Day off: ${isDayOff}`);
```

```js tests
test("isWeekend is true on a Sunday", () => {
  expect(isWeekend).toBe(true);
});
test("isDayOff is true on a Sunday", () => {
  expect(isDayOff).toBe(true);
});
test("prints \"Day off: true\"", () => {
  expect($logs).toContain("Day off: true");
});
test("a normal Monday is not a day off (we re-run your code with day = \"Monday\")", () => {
  const code = $code.replace(/(let|const)\s+day\s*=\s*[^;\n]*/, "$1 day = \"Monday\"");
  const results = new Function("console", code + "\nreturn [isWeekend, isDayOff];")({ log() {} });
  expect(results).toEqual([false, false]);
});
test("Saturday counts as the weekend too (we re-run your code with day = \"Saturday\")", () => {
  const code = $code.replace(/(let|const)\s+day\s*=\s*[^;\n]*/, "$1 day = \"Saturday\"");
  const result = new Function("console", code + "\nreturn isWeekend;")({ log() {} });
  expect(result).toBe(true);
});
test("a holiday on a Wednesday is a day off (we re-run your code with day = \"Wednesday\", isHoliday = true)", () => {
  const code = $code
    .replace(/(let|const)\s+day\s*=\s*[^;\n]*/, "$1 day = \"Wednesday\"")
    .replace(/(let|const)\s+isHoliday\s*=\s*[^;\n]*/, "$1 isHoliday = true");
  const results = new Function("console", code + "\nreturn [isWeekend, isDayOff];")({ log() {} });
  expect(results).toEqual([false, true]);
});
```

hint: Each side of `||` must be a full comparison: `day === "Saturday" || day === "Sunday"`.
hint: `isDayOff` combines your new `isWeekend` with `isHoliday` using `||`.
hint: `` console.log(`Day off: ${isDayOff}`); ``
:::

:::exercise Discount rules
A shop gives a discount in two situations:

- the customer is a member **and** spends at least 50, **or**
- it's the customer's birthday (any amount, member or not).

1. Create a `const` called `getsDiscount` from the three variables below. Use parentheses to make the grouping clear.
2. Print `getsDiscount`.

With the starting values, the member only spent 42 and it's not their birthday, so `getsDiscount` should be `false`.

```js starter
const isMember = true;
const cartTotal = 42;
const isBirthday = false;

// 1. Create getsDiscount

// 2. Print it

```

```js solution
const isMember = true;
const cartTotal = 42;
const isBirthday = false;

const getsDiscount = (isMember && cartTotal >= 50) || isBirthday;

console.log(getsDiscount);
```

```js tests
test("getsDiscount is false with the starting values", () => {
  expect(getsDiscount).toBe(false);
});
test("prints false", () => {
  expect($logs).toContain("false");
});
test("a member spending 60 gets the discount (we re-run your code with cartTotal = 60)", () => {
  const code = $code.replace(/(let|const)\s+cartTotal\s*=\s*[^;\n]*/, "$1 cartTotal = 60");
  const result = new Function("console", code + "\nreturn getsDiscount;")({ log() {} });
  expect(result).toBe(true);
});
test("spending exactly 50 counts (we re-run your code with cartTotal = 50)", () => {
  const code = $code.replace(/(let|const)\s+cartTotal\s*=\s*[^;\n]*/, "$1 cartTotal = 50");
  const result = new Function("console", code + "\nreturn getsDiscount;")({ log() {} });
  expect(result).toBe(true);
});
test("a non-member spending 80 gets no discount (we re-run your code with isMember = false, cartTotal = 80)", () => {
  const code = $code
    .replace(/(let|const)\s+isMember\s*=\s*[^;\n]*/, "$1 isMember = false")
    .replace(/(let|const)\s+cartTotal\s*=\s*[^;\n]*/, "$1 cartTotal = 80");
  const result = new Function("console", code + "\nreturn getsDiscount;")({ log() {} });
  expect(result).toBe(false);
});
test("anyone gets it on their birthday (we re-run your code with isMember = false, isBirthday = true)", () => {
  const code = $code
    .replace(/(let|const)\s+isMember\s*=\s*[^;\n]*/, "$1 isMember = false")
    .replace(/(let|const)\s+isBirthday\s*=\s*[^;\n]*/, "$1 isBirthday = true");
  const result = new Function("console", code + "\nreturn getsDiscount;")({ log() {} });
  expect(result).toBe(true);
});
```

hint: Write the first situation on its own first: `isMember && cartTotal >= 50`.
hint: Wrap that in parentheses, then join the birthday rule with `||`.
hint: `const getsDiscount = (isMember && cartTotal >= 50) || isBirthday;`
:::

## Recap

:::summary
- `&&` (AND) is `true` only when **both** sides are `true`: `hasTicket && hasPassport`.
- `||` (OR) is `true` when **at least one** side is `true`: `isStudent || isSenior`.
- `!` (NOT) flips a boolean: `!true` is `false`.
- Check a range with two comparisons: `age >= 13 && age <= 19` (never `13 <= age <= 19`).
- Each side of `||` must be a complete question: `day === "Sat" || day === "Sun"`, not `day === "Sat" || "Sun"`.
- Precedence: math → comparisons → `&&` → `||`. Use parentheses when mixing `&&` and `||`.
- Short-circuit evaluation: `&&` stops at the first `false`, `||` stops at the first `true` — so `value !== null && value.length > 5` never crashes.
:::

:::glossary
- **Logical operator**: An operator (`&&`, `||`, `!`) that combines or flips true/false values.
- **Truth table**: A table listing every combination of inputs and the result an operator gives for each.
- **Operator precedence**: The order in which JavaScript works out the operators in an expression, like "multiply before add" in math.
- **Short-circuit evaluation**: JavaScript stopping as soon as it knows the answer, skipping the rest of an `&&` or `||` expression.
- **Guard**: A check placed first (usually on the left of `&&`) to make sure the code after it is safe to run.
:::

Next up: [if, else if, else](lesson:if-else) — use your yes-or-no answers to make your code actually *choose* what to do.
