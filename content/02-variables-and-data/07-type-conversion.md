---
id: type-conversion
title: Type Conversion
subtitle: Turning text into numbers (and back again)
minutes: 20
---

A user types their age, **25**, into a sign-up form. It looks like a number — but your code receives it as **text**: `"25"`. Add 1 to it, and you get `"251"` instead of `26`! Converting values from one type to another is something every real app does constantly. In this lesson you'll learn to convert on purpose, spot conversions that failed, and predict the strange things JavaScript does when you mix types by accident.

:::goals
- Understand why apps need to convert values between types
- Convert values on purpose with `Number()`, `String()` and `Boolean()`
- Pull numbers out of text with `parseInt()` and `parseFloat()`
- Spot failed conversions with `Number.isNaN()`
- Predict JavaScript's automatic conversions (and avoid their traps)
:::

## Why convert?

Everything a person types into a web page — a form field, a search box, a quantity picker — reaches your code as a **string**, even if they only typed digits. The same is true for lots of other data: values in web addresses, text files and more.

```js run
const ageInput = "25"; // what a form gives you: text!

console.log(ageInput + 1); // 251  ← oops, glued
console.log(Number(ageInput) + 1); // 26  ✅ converted first
```

Changing a value from one type to another is called **type conversion**. It happens in two ways:

- **Explicit conversion**: *you* ask for it, on purpose: `Number("25")`.
- **Implicit conversion**, also called **type coercion**: JavaScript converts values *automatically* when you mix types, like in `"5" * 2`.

:::analogy
Think of currency exchange. You're in Japan with dollars, and the shop only takes yen. The sensible thing is to **exchange your money first**, at a rate you know (explicit conversion). Implicit conversion is like a shopkeeper who silently converts your money using their own rules — convenient when it works, confusing when you get the wrong change.
:::

You'll work with real forms in [Forms & User Input](lesson:forms-input). For now, we'll pretend the text came from a form.

## Text to number: Number()

`Number(value)` tries to turn a value into a number:

```js run
console.log(Number("42")); // 42
console.log(Number("3.14")); // 3.14
console.log(Number("  12  ")); // 12  (spaces around the number are ignored)
console.log(Number("12px")); // NaN
console.log(Number("abc")); // NaN
console.log(Number("")); // 0  ← surprise!
```

`Number()` is **strict**: the whole text (apart from spaces around it) must look like a number. If anything else is in there, like `px` or letters, the result is `NaN` — "Not a Number", which you met in [Numbers & Math](lesson:numbers-and-math).

It works on other types too:

| Value | `Number(value)` |
| --- | --- |
| `true` | `1` |
| `false` | `0` |
| `null` | `0` |
| `undefined` | `NaN` |

:::warning An empty string becomes 0
`Number("")` gives `0`, not `NaN`. So if a user leaves a form field **empty**, converting it gives `0` — which looks like a real answer! In real apps, you check for empty text before converting. (You'll learn how to make that kind of check with `if` in the next module.)
:::

:::quiz
What does this print?

```js
console.log(Number("7 apples"));
```

- [ ] 7
- [x] NaN
- [ ] 0
- [ ] 7 apples
---
`Number()` needs the **whole** text to be a number. `"7 apples"` has letters in it, so the conversion fails and you get `NaN`.
:::

## parseInt() and parseFloat()

Sometimes a number comes with extra text attached, like `"42px"` or `"4.5 stars"`. For those, use **`parseInt()`** and **`parseFloat()`**. To **parse** means to read through text and pull a value out of it. These two read from the **start** of the text and stop at the first character that doesn't fit:

- `parseInt()` reads a whole number (an *integer*).
- `parseFloat()` reads a number that may have decimals (a *floating-point* number).

```js run
console.log(parseInt("42px")); // 42
console.log(parseFloat("3.5kg")); // 3.5
console.log(parseInt("3.99")); // 3  (it cuts off the decimals — no rounding!)
console.log(parseFloat("3.99")); // 3.99
console.log(parseInt("Size: 42")); // NaN  (the text must START with the number)
console.log(parseInt("")); // NaN
```

Here's how the three compare:

| Text | `Number()` | `parseInt()` | `parseFloat()` |
| --- | --- | --- | --- |
| `"42"` | `42` | `42` | `42` |
| `"42px"` | `NaN` | `42` | `42` |
| `"3.99"` | `3.99` | `3` | `3.99` |
| `""` | `0` | `NaN` | `NaN` |
| `"abc"` | `NaN` | `NaN` | `NaN` |

**Which one should you use?**

- **`Number()`** when the whole text should be a number — an age, a quantity or a price typed into a form. If there's junk in it, you *want* `NaN`, so you can catch it.
- **`parseFloat()`** or **`parseInt()`** when the number comes with a unit or label, like `"16px"`, `"4.5 stars"` or `"250ml"`.

:::tip The second value in parseInt
You'll often see `parseInt(text, 10)`. The `10` means "read this as a normal base-10 number" (the everyday number system with digits 0–9). Modern browsers already use base 10 for normal text, but many style guides recommend writing the `10` anyway, to make the intention crystal clear.
:::

## Checking for NaN

A failed conversion gives `NaN`. So how do you check whether a value is `NaN`? There's a catch: `NaN` is the **only value in JavaScript that isn't equal to itself**, so comparing with it doesn't work. Instead, use **`Number.isNaN()`**, which gives `true` or `false`:

```js run
const quantity = Number("twelve");
console.log(quantity); // NaN
console.log(Number.isNaN(quantity)); // true

const price = Number("12.50");
console.log(price); // 12.5
console.log(Number.isNaN(price)); // false
```

You might also see an older function called plain `isNaN()` (without `Number.`). It converts its value first, which gives confusing answers: `isNaN("hello")` is `true`, even though `"hello"` is a string, not `NaN`. `Number.isNaN("hello")` correctly gives `false`. Stick with `Number.isNaN()`.

:::realworld
Every app with a number field does this. A shop's quantity box, a tip calculator, a "your age" field: convert the text with `Number()`, then check `Number.isNaN()`. If it's `true`, the app shows a friendly message like *"Please enter a valid number"* instead of calculating nonsense. You'll build exactly this kind of check once you learn `if` in the next module.
:::

:::quiz
What does this print?

```js
console.log(Number.isNaN(Number("3.5")));
```

- [ ] true
- [x] false
- [ ] 3.5
- [ ] NaN
---
`Number("3.5")` converts successfully to the number `3.5`. That's a real number, not `NaN`, so `Number.isNaN()` gives `false`.
:::

## To string and to boolean

### Converting to a string

`String(value)` turns any value into text. Another way is the `.toString()` method:

```js run
const year = 2024;

console.log(String(year) + 1); // 20241  (now it's text, so + glues)
console.log(typeof String(year)); // string
console.log(year.toString()); // 2024
console.log(String(true)); // true
console.log(String(null)); // null
```

Both work for numbers and booleans. The difference shows up with `null` and `undefined`: they have no methods at all, so `.toString()` crashes, while `String()` handles them fine:

```js run error
const middleName = null;
console.log(String(middleName)); // null ✅
console.log(middleName.toString()); // ❌ TypeError: Cannot read properties of null
```

So when you're not sure what you've got, `String()` is the safer choice.

### Converting to a boolean

`Boolean(value)` turns any value into `true` or `false`. The rule is short: a handful of "empty-ish" values become `false`, and **everything else** becomes `true`:

```js run
console.log(Boolean(0)); // false
console.log(Boolean("")); // false
console.log(Boolean(null)); // false
console.log(Boolean(undefined)); // false
console.log(Boolean(NaN)); // false

console.log(Boolean(42)); // true
console.log(Boolean("hello")); // true
console.log(Boolean("false")); // true  ← surprise!
console.log(Boolean("0")); // true  ← surprise!
```

The values that become `false` are: `false`, `0`, `""` (empty text), `null`, `undefined` and `NaN` (plus two rare ones, `-0` and `0n`). The strings `"false"` and `"0"` become `true` because they're **not empty** — they're text with characters in it. Programmers call these two groups **falsy** and **truthy** values, and they're very useful when making decisions — you'll get the full story in [Truthy & Falsy](lesson:truthy-falsy).

:::quiz
What does `Boolean("false")` give?

- [x] true
- [ ] false
- [ ] "false"
- [ ] NaN
---
`"false"` is a string with 5 characters in it, and any non-empty string converts to `true`. Only the empty string `""` converts to `false`. The *word* "false" means nothing special to `Boolean()`.
:::

## Automatic conversion (coercion)

When you mix types in an operation, JavaScript converts them automatically — this is **type coercion**. It follows a few rules, and once you know them, the "weird" results make sense:

```js run
console.log("5" + 3); // 53
console.log(3 + "5"); // 35
console.log("5" - 3); // 2
console.log("6" * "2"); // 12
console.log("10" / 2); // 5
console.log(true + 1); // 2
console.log("hello" * 2); // NaN
```

**The rules:**

1. **`+` with a string on either side glues.** `+` has two jobs — adding numbers *and* joining text — so when it sees a string, it turns the other value into text and joins them.
2. **`-`, `*` and `/` only do math**, so they convert their values to numbers first. `"5" - 3` → `5 - 3` → `2`.
3. **Booleans become numbers in math**: `true` acts as `1` and `false` as `0`.

And remember: operators work **left to right**, so the order changes everything:

```js run
console.log(1 + 2 + "3"); // 33   (1 + 2 = 3, then 3 + "3" = "33")
console.log("1" + 2 + 3); // 123  ("1" + 2 = "12", then "12" + 3 = "123")
```

| Expression | Result | Why |
| --- | --- | --- |
| `"5" + 3` | `"53"` | `+` with a string glues |
| `"5" - 3` | `2` | `-` only does math, so `"5"` becomes `5` |
| `"6" * "2"` | `12` | Both become numbers |
| `true + 1` | `2` | `true` becomes `1` |
| `1 + 2 + "3"` | `"33"` | Left to right: `3 + "3"` |
| `"1" + 2 + 3` | `"123"` | Left to right: `"12" + 3` |

:::mistake Adding form inputs without converting
```js run
const priceInput = "20";
const tipInput = "5";

console.log(priceInput + tipInput); // 205  ❌ glued!
console.log(Number(priceInput) + Number(tipInput)); // 25  ✅
```

This is one of the most common bugs in real web apps. Notice that `priceInput * tipInput` would have "worked" (giving `100`), because `*` converts to numbers — which makes the `+` bug even easier to miss. **Always convert input explicitly** before doing math, instead of relying on coercion.
:::

You may also see a shortcut in other people's code: a `+` in front of a value, like `+"42"`, converts it to a number. It works, but `Number("42")` says the same thing much more clearly, so this course uses `Number()`.

:::quiz
What does this print?

```js
console.log("8" - 2 + "1");
```

- [ ] 7
- [ ] 821
- [x] 61
- [ ] NaN
---
Left to right: `"8" - 2` uses `-`, which only does math, so it gives the number `6`. Then `6 + "1"` has a string on one side, so `+` glues: `"61"`.
:::

## Practice time

Let's convert some values! Press **Run tests** to check each challenge.

:::exercise Fruit basket form
A form sent you two quantities — as text, of course. Total them up properly:

1. Create `apples` by converting `applesInput` to a number.
2. Create `oranges` by converting `orangesInput` to a number.
3. Create `totalFruit` by adding `apples` and `oranges`. (It should be `7`, not `"34"`!)
4. Print `Total fruit: 7` using a template literal.

```js starter
// These came from a form, so they're text!
const applesInput = "3";
const orangesInput = "4";

// 1. apples

// 2. oranges

// 3. totalFruit

// 4. Print the total

```

```js solution
// These came from a form, so they're text!
const applesInput = "3";
const orangesInput = "4";

const apples = Number(applesInput);
const oranges = Number(orangesInput);
const totalFruit = apples + oranges;

console.log(`Total fruit: ${totalFruit}`);
```

```js tests
test("apples and oranges are numbers (3 and 4)", () => {
  expect(apples).toBe(3);
  expect(oranges).toBe(4);
});
test("converts the inputs (doesn't just type the numbers)", () => {
  expect($code).toMatch(/(Number|parseInt|parseFloat)\s*\(\s*applesInput/);
  expect($code).toMatch(/(Number|parseInt|parseFloat)\s*\(\s*orangesInput/);
});
test("totalFruit is the number 7", () => {
  expect(totalFruit).toBe(7);
});
test("prints: Total fruit: 7", () => {
  expect($logs).toContain("Total fruit: 7");
});
```

hint: `Number(applesInput)` turns `"3"` into `3`.
hint: Once both are real numbers, `apples + oranges` adds instead of gluing.
hint: Print with backticks: `` `Total fruit: ${totalFruit}` ``
:::

:::exercise Read the measurements
These values come with units attached. Pull the numbers out:

1. Create `width` from `widthText` using `parseInt()`. (It should be `1200`.)
2. Create `rating` from `ratingText` using `parseFloat()`. (It should be `4.7`.)
3. Print `Width: 1200, rating: 4.7` using a template literal.

```js starter
const widthText = "1200px";
const ratingText = "4.7 stars";

// 1. width

// 2. rating

// 3. Print the result

```

```js solution
const widthText = "1200px";
const ratingText = "4.7 stars";

const width = parseInt(widthText, 10);
const rating = parseFloat(ratingText);

console.log(`Width: ${width}, rating: ${rating}`);
```

```js tests
test("width is the number 1200", () => {
  expect(width).toBe(1200);
});
test("rating is the number 4.7", () => {
  expect(rating).toBe(4.7);
});
test("uses parseInt for the width and parseFloat for the rating", () => {
  expect($code).toMatch(/parseInt\s*\(\s*widthText/);
  expect($code).toMatch(/parseFloat\s*\(\s*ratingText/);
});
test("prints: Width: 1200, rating: 4.7", () => {
  expect($logs).toContain("Width: 1200, rating: 4.7");
});
```

hint: `Number("1200px")` would give `NaN` because of the `px`. `parseInt()` reads the number at the start and ignores the rest.
hint: `parseInt()` drops decimals, so use `parseFloat()` for `4.7`.
:::

:::exercise Spot the bad input
Two people filled in a quantity field. One typed digits; the other typed words. Find out which input is invalid:

1. Create `firstNumber` by converting `firstInput` with `Number()`.
2. Create `secondNumber` by converting `secondInput` with `Number()`.
3. Create `isFirstInvalid` using `Number.isNaN()` on `firstNumber`.
4. Create `isSecondInvalid` using `Number.isNaN()` on `secondNumber`.
5. Print `isFirstInvalid` and `isSecondInvalid` with one `console.log`, separated by a comma. It should print `false true`.

```js starter
const firstInput = "42";
const secondInput = "forty-two";

// 1 & 2. Convert both inputs

// 3 & 4. Check each one for NaN

// 5. Print both checks

```

```js solution
const firstInput = "42";
const secondInput = "forty-two";

const firstNumber = Number(firstInput);
const secondNumber = Number(secondInput);

const isFirstInvalid = Number.isNaN(firstNumber);
const isSecondInvalid = Number.isNaN(secondNumber);

console.log(isFirstInvalid, isSecondInvalid);
```

```js tests
test("firstNumber is 42 and secondNumber is NaN", () => {
  expect(firstNumber).toBe(42);
  expect(secondNumber).toBeNaN();
});
test("isFirstInvalid is false and isSecondInvalid is true", () => {
  expect(isFirstInvalid).toBe(false);
  expect(isSecondInvalid).toBe(true);
});
test("uses Number.isNaN() for the checks", () => {
  expect($code).toMatch(/Number\.isNaN\s*\(\s*firstNumber/);
  expect($code).toMatch(/Number\.isNaN\s*\(\s*secondNumber/);
});
test("prints: false true", () => {
  expect($logs).toContain("false true");
});
```

hint: `Number("forty-two")` gives `NaN`, because the text isn't a number.
hint: `Number.isNaN(secondNumber)` gives `true` when the conversion failed.
hint: Print with `console.log(isFirstInvalid, isSecondInvalid);`
:::

## Recap

Congratulations — you've finished the Variables & Data module! 🎉 You can now store values, name them well, and work with every basic type JavaScript has, including converting between them safely.

:::summary
- Input that users type (forms, search boxes) arrives as **strings**, even if it's digits. Convert it before doing math.
- `Number("42")` → `42`. The whole text must be a number: `Number("12px")` → `NaN`, but `Number("")` → `0`.
- `parseInt("42px")` → `42` and `parseFloat("3.5kg")` → `3.5` read a number from the start of the text. `parseInt` drops decimals: `parseInt("3.99")` → `3`.
- `Number.isNaN(value)` checks whether a conversion failed (`true` means it's `NaN`). Avoid the older plain `isNaN()`.
- `String(value)` turns anything into text, even `null`; `value.toString()` also works but crashes on `null` and `undefined`.
- `Boolean(value)` is `false` for `false`, `0`, `""`, `null`, `undefined` and `NaN`, and `true` for everything else — including `"false"` and `"0"`.
- Coercion rules: `+` with a string glues (`"5" + 3` → `"53"`); `-`, `*` and `/` convert to numbers (`"5" - 3` → `2`); `true` acts as `1`.
- Prefer explicit conversion (`Number(input)`) over relying on automatic coercion.
:::

:::glossary
- **Type conversion**: Changing a value from one type to another, like turning the string `"42"` into the number `42`.
- **Explicit conversion**: A conversion you ask for on purpose, for example with `Number()` or `String()`.
- **Type coercion**: A conversion JavaScript does automatically when an operation mixes types, like in `"5" * 2`.
- **Parse**: To read through text and pull a value out of it, as `parseInt("42px")` does.
:::

Next up: [Comparing Values](lesson:comparison-operators) — the start of Module 3, where your programs learn to compare values and make decisions.
