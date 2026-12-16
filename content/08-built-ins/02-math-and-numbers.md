---
id: math-and-numbers
title: Math & Number Helpers
subtitle: Round, randomize and format numbers like a real app
minutes: 25
---

A shop shows prices like `$1,234.50`, never `1234.5`. A review site shows **4.5** stars, not 4.3478. A game rolls dice, and a quiz app shuffles questions. All of this needs a little number magic, and JavaScript ships with a ready-made toolbox for it: the `Math` object and a few clever number helpers. Let's open the toolbox.

:::goals
- Round numbers the right way with `Math.round`, `floor`, `ceil` and `trunc`
- Use `Math.abs`, `min`, `max`, `pow` and `sqrt`
- Create random numbers, including random whole numbers in a range
- Format numbers for people with `toFixed`, `toLocaleString` and `Intl.NumberFormat`
- Check for whole numbers with `Number.isInteger`
:::

## Meet Math: a built-in calculator

`Math` is an **object** that comes built into JavaScript. You don't create it; it's always there, full of useful **methods** (functions) and a few **constants** (fixed values):

```js run
console.log(Math.PI); // 3.141592653589793
console.log(Math.max(3, 17, 8)); // 17
console.log(Math.sqrt(81)); // 9
```

You call its methods with a dot, the same way you call methods on your own objects: `Math.max(...)`, `Math.round(...)`.

:::analogy
Think of `Math` as a **scientific calculator that comes free with JavaScript**. Each method is a button: one for rounding, one for square roots, one for random numbers. You never build the calculator, you only press its buttons.
:::

You'll press these buttons a lot, because numbers show up all over real apps:

:::realworld
- **Online shops** round and format every price you see.
- **Games** use random numbers for dice, loot drops and enemy movement.
- **Fitness apps** round your step count, distance and pace.
- **Search pages** use rounding to work out how many pages of results there are.
:::

## Rounding: round, floor, ceil, trunc

There are four ways to get rid of the decimal part of a number, and each one is useful for a different job:

| Value | `Math.round` | `Math.floor` | `Math.ceil` | `Math.trunc` |
| --- | --- | --- | --- | --- |
| `4.2` | `4` | `4` | `5` | `4` |
| `4.5` | `5` | `4` | `5` | `4` |
| `4.7` | `5` | `4` | `5` | `4` |
| `-4.2` | `-4` | `-5` | `-4` | `-4` |
| `-4.7` | `-5` | `-5` | `-4` | `-4` |

- `round`: to the **nearest** whole number (`.5` goes up).
- `floor`: always **down**, toward the floor. For negatives, "down" means more negative!
- `ceil`: always **up**, toward the ceiling.
- `trunc`: **chops off** the decimals, whatever the sign ("truncate" means "cut short").

```js run
const rating = 4.65;

console.log(Math.round(rating)); // 5
console.log(Math.floor(rating)); // 4
console.log(Math.ceil(rating)); // 5
console.log(Math.trunc(rating)); // 4
```

These methods always round to a **whole** number. To round to, say, 2 decimal places, multiply first, round, then divide back:

```js run
const price = 19.4567;

console.log(Math.round(price * 100) / 100); // 19.46
console.log(Math.round(price * 10) / 10); // 19.5
```

`ceil` is the hero of **pagination** (splitting results into pages). With 47 products and 10 per page, you need 5 pages, because the last 7 products still need a page of their own:

```js run
const totalProducts = 47;
const perPage = 10;

console.log(totalProducts / perPage); // 4.7
console.log(Math.ceil(totalProducts / perPage)); // 5
```

:::quiz
A search found 41 products and you show 10 per page. Which line correctly gives the number of pages?

- [ ] `Math.round(41 / 10)`
- [ ] `Math.floor(41 / 10)`
- [x] `Math.ceil(41 / 10)`
- [ ] `Math.trunc(41 / 10)`
---
`41 / 10` is `4.1`. The 1 leftover product still needs a page of its own, so you must always round **up**: `Math.ceil` gives `5`. `round`, `floor` and `trunc` all give `4`, which hides that last product. (With 47 products `round` would happen to give `5`, but only by luck.)
:::

## abs, min, max, pow and sqrt

A few more buttons on the calculator:

```js run
console.log(Math.abs(-7)); // 7
console.log(Math.abs(7)); // 7

console.log(Math.min(4, 9, 2)); // 2
console.log(Math.max(4, 9, 2)); // 9

console.log(Math.pow(2, 10)); // 1024
console.log(2 ** 10); // 1024
console.log(Math.sqrt(144)); // 12
```

| Method | What it does |
| --- | --- |
| `Math.abs(n)` | The **absolute value**: the number without its minus sign. Great for "how far apart are these?" |
| `Math.min(a, b, ...)` | The smallest of the numbers you pass in. |
| `Math.max(a, b, ...)` | The largest of the numbers you pass in. |
| `Math.pow(base, exponent)` | Power, the same as `base ** exponent`. |
| `Math.sqrt(n)` | Square root. |

`Math.min` and `Math.max` want **separate numbers**, not an array. To use them with an array, spread it with `...`, which you learned in [Spread & Rest](lesson:spread-rest):

```js run
const scores = [72, 95, 48, 88];

console.log(Math.max(...scores)); // 95
console.log(Math.min(...scores)); // 48
console.log(Math.max(scores)); // NaN
```

Together, `min` and `max` can **clamp** a value, keeping it inside a range. Volume sliders do exactly this:

```js run
function clampVolume(volume) {
  return Math.min(Math.max(volume, 0), 100);
}

console.log(clampVolume(150)); // 100
console.log(clampVolume(-20)); // 0
console.log(clampVolume(42)); // 42
```

Finally, to check whether a number is a **whole number** (an *integer*), use `Number.isInteger`. It's useful for things like item quantities, which can't be `2.5`:

```js run
console.log(Number.isInteger(5)); // true
console.log(Number.isInteger(5.5)); // false
console.log(Number.isInteger("5")); // false
```

Notice that `"5"` is a string, not a number, so the answer is `false`.

:::quiz
What does `Math.max([1, 5, 3])` return?

- [ ] `5`
- [x] `NaN`
- [ ] `[1, 5, 3]`
- [ ] `-Infinity`
---
`Math.max` expects separate numbers. Given a whole array, it tries to turn the array into **one** number, fails, and returns `NaN`. Spread the array instead: `Math.max(...[1, 5, 3])` gives `5`.
:::

## Random numbers

`Math.random()` gives you a random decimal number from `0` up to, but **not including**, `1`. Run this a few times and you'll get different results each time:

```js run
console.log(Math.random()); // e.g. 0.7281935402 (different every run)
console.log(Math.random()); // e.g. 0.0457128856 (different every run)
```

That's rarely what you want directly. Usually you need a **whole number in a range**, like a dice roll from 1 to 6. Here's how to build one, step by step:

| Step | Code | Possible results |
| --- | --- | --- |
| 1 | `Math.random()` | `0` to `0.999...` |
| 2 | `Math.random() * 6` | `0` to `5.999...` |
| 3 | `Math.floor(Math.random() * 6)` | `0, 1, 2, 3, 4, 5` |
| 4 | `Math.floor(Math.random() * 6) + 1` | `1, 2, 3, 4, 5, 6` |

The general formula for a random whole number from `min` to `max` (both included) is:

```js
Math.floor(Math.random() * (max - min + 1)) + min
```

`max - min + 1` is **how many** different results are possible, and `+ min` shifts the results up to start at `min`.

```js run
const roll = Math.floor(Math.random() * 6) + 1;
console.log("You rolled a", roll); // e.g. You rolled a 4

const min = 10;
const max = 20;
const lucky = Math.floor(Math.random() * (max - min + 1)) + min;
console.log(lucky); // e.g. 17 (any whole number from 10 to 20)
```

Run the example above several times and watch the results change. Then try changing `min` and `max`: can you make it pick a random **year** between 1990 and 2025?

:::mistake Using Math.round for random integers
`Math.round(Math.random() * 5) + 1` *looks* like it gives 1 to 6, but the **first and last** numbers come up only **half** as often as the others. (Only results from `0` to `0.5` round to `0`, while results from `0.5` to `1.5` round to `1`.) For fair results, always use `Math.floor` with the formula above.
:::

One more caution, about where **not** to use `Math.random()`:

:::warning Not for passwords
`Math.random()` is fine for games and fun, but it's **not** unpredictable enough for security, such as passwords, secret codes or tokens. For those, browsers offer `crypto.getRandomValues()` and `crypto.randomUUID()`.
:::

:::quiz
What values can `Math.floor(Math.random() * 10)` produce?

- [x] Whole numbers from 0 to 9
- [ ] Whole numbers from 1 to 10
- [ ] Whole numbers from 0 to 10
- [ ] Any decimal number from 0 to 10
---
`Math.random() * 10` gives `0` up to `9.999...` (never `10`), and `Math.floor` rounds it down to a whole number: `0` to `9`. That's 10 possible values. Add `+ 1` to get 1 to 10.
:::

## Displaying numbers for people

### toFixed: a fixed number of decimals

`toFixed(digits)` rounds a number to a set number of decimal places, which is perfect for prices. But be careful: it returns a **string**!

```js run
const price = 4.5;

console.log(price.toFixed(2)); // 4.50
console.log((0.1 + 0.2).toFixed(2)); // 0.30
console.log(typeof price.toFixed(2)); // string
```

:::mistake Doing math with toFixed's result
Since `toFixed` returns text, `+` will glue instead of add:

```js run
const subtotal = 4.5;
const shipping = 2;
const display = subtotal.toFixed(2);

console.log(display + shipping); // 4.502 ❌ text glued to a number
console.log(Number(display) + shipping); // 6.5 ✅
```

The rule: do all your math with **numbers**, and use `toFixed` only at the very end, to **display** the result.
:::

### toLocaleString: numbers the local way

Different countries write numbers differently. `toLocaleString(locale)` formats a number for a **locale**, a code for a language and region like `"en-US"` (English, United States) or `"de-DE"` (German, Germany):

```js run
const population = 8123456789;

console.log(population.toLocaleString("en-US")); // 8,123,456,789
console.log(population.toLocaleString("de-DE")); // 8.123.456.789
console.log(population.toLocaleString("en-IN")); // 8,12,34,56,789
```

### Intl.NumberFormat: money, percentages and more

For currencies, use `Intl.NumberFormat`. `Intl` (short for *internationalization*) is a built-in object full of tools for making apps work in every language and country. You create a **formatter** once with `new` (you'll learn how `new` works in the Classes lesson), passing a locale and an options object, then call its `format` method as often as you like:

```js run
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
console.log(usd.format(1234.5)); // $1,234.50

const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
console.log(eur.format(1234.5)); // 1.234,50 €

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
console.log(inr.format(123456)); // ₹1,23,456.00

const percent = new Intl.NumberFormat("en-US", { style: "percent" });
console.log(percent.format(0.256)); // 26%
```

Notice how each one puts the symbol, commas, dots and decimals exactly where people in that country expect them.

:::realworld
Shops like **Amazon** and payment services like **Stripe** show prices with `Intl.NumberFormat` (or tools built on it), so a customer in Germany sees `1.234,50 €` while one in the US sees `$1,234.50`, all from the same number in the code.
:::

:::quiz
What does `(9.5).toFixed(2) + 1` produce?

- [ ] `10.5`
- [ ] `"10.50"`
- [x] `"9.501"`
- [ ] `9.51`
---
`(9.5).toFixed(2)` is the **string** `"9.50"`. Adding `1` to a string glues it on as text: `"9.501"`. To add first, do the math with numbers and call `toFixed` last: `(9.5 + 1).toFixed(2)` gives `"10.50"`.
:::

## Real-world number recipes

Let's put the tools together the way real apps do. Here's a review site turning a list of ratings into something nice to display:

```js run
const ratings = [5, 4, 4, 3, 5, 4];
const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;

console.log(average); // 4.166666666666667
console.log(Math.round(average * 2) / 2); // 4
console.log(average.toFixed(1)); // 4.2
```

`Math.round(average * 2) / 2` rounds to the nearest **half**, which is how star displays get to `4` or `4.5` stars. Next, a course app's progress bar:

```js run
const lessonsDone = 7;
const totalLessons = 12;
const percent = Math.round((lessonsDone / totalLessons) * 100);

console.log(`${percent}% complete`); // 58% complete
```

And remember the floating-point surprise from [Numbers & Math](lesson:numbers-and-math)? For money, the safest habit is to store amounts as whole **cents** and only divide by 100 when displaying:

```js run
console.log(0.1 + 0.2); // 0.30000000000000004

const priceCents = [10, 20];
const totalCents = priceCents[0] + priceCents[1];
console.log(totalCents / 100); // 0.3
```

:::deep Why does (1.005).toFixed(2) give "1.00"?
You might expect `"1.01"`. But computers store most decimals as tiny binary approximations, and `1.005` is really stored as something like `1.00499999999999989...`, which rounds down. The same thing can happen with the `Math.round(x * 100) / 100` trick. For everyday display this rarely matters, but it's another reason money apps work in whole cents.
:::

## Practice time

Three number challenges, from everyday rounding to formatting money like a real shop.

:::exercise Round to any number of decimals
Write a function `roundTo(value, decimals)` that rounds `value` to `decimals` decimal places and returns a **number** (not a string).

Examples:

- `roundTo(3.14159, 2)` → `3.14`
- `roundTo(19.4567, 1)` → `19.5`
- `roundTo(2.5, 0)` → `3`

```js starter
function roundTo(value, decimals) {
  // your code here
}
```

```js solution
function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
```

```js tests
test("roundTo(3.14159, 2) returns 3.14", () => {
  expect(roundTo(3.14159, 2)).toBe(3.14);
});
test("roundTo(19.4567, 1) returns 19.5", () => {
  expect(roundTo(19.4567, 1)).toBe(19.5);
});
test("roundTo(2.5, 0) returns 3", () => {
  expect(roundTo(2.5, 0)).toBe(3);
});
test("roundTo(1234.5678, 3) returns 1234.568", () => {
  expect(roundTo(1234.5678, 3)).toBe(1234.568);
});
test("returns a number, not a string", () => {
  expect(typeof roundTo(1.234, 2)).toBe("number");
});
```

hint: To round to 2 decimals, you multiply by 100, round, then divide by 100. To round to 3 decimals, you'd use 1000.
hint: The "factor" is 10 to the power of `decimals`: `10 ** decimals`.
hint: `return Math.round(value * factor) / factor;` (Using `toFixed` would give you a string, which the last test checks for.)
:::

:::exercise Random pick
Write a function `pickRandom(items)` that returns **one random item** from the `items` array. Every item should have a chance to be picked.

Example: `pickRandom(["rock", "paper", "scissors"])` → `"paper"` (or `"rock"`, or `"scissors"`!)

```js starter
function pickRandom(items) {
  // your code here
}
```

```js solution
function pickRandom(items) {
  const index = Math.floor(Math.random() * items.length);
  return items[index];
}
```

```js tests
test("always returns one of the items", () => {
  const options = ["rock", "paper", "scissors"];
  for (let i = 0; i < 100; i++) {
    expect(options).toContain(pickRandom(options));
  }
});
test("every item gets picked sometimes (tried 300 times)", () => {
  const picked = [];
  for (let i = 0; i < 300; i++) {
    picked.push(pickRandom(["a", "b", "c"]));
  }
  expect(picked).toContain("a");
  expect(picked).toContain("b");
  expect(picked).toContain("c");
});
test('works with a single item: pickRandom(["only"]) returns "only"', () => {
  expect(pickRandom(["only"])).toBe("only");
});
test("uses Math.random", () => {
  expect($code).toMatch(/Math\.random\(/);
});
```

hint: You need a random **index**, a whole number from `0` to `items.length - 1`.
hint: `Math.random() * items.length` gives `0` up to (but not including) the length. Which rounding method turns that into a valid index?
hint: `const index = Math.floor(Math.random() * items.length);` then `return items[index];`
:::

:::exercise Price tags
A shop stores prices as whole **cents** (to avoid floating-point surprises). Write a function `formatPrice(cents)` that returns the price as a US-dollar string with a `$`, thousands commas and exactly 2 decimals. Use `Intl.NumberFormat` with the `"en-US"` locale.

Examples:

- `formatPrice(123450)` → `"$1,234.50"`
- `formatPrice(5)` → `"$0.05"`

```js starter
function formatPrice(cents) {
  // your code here
}
```

```js solution
function formatPrice(cents) {
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  return formatter.format(cents / 100);
}
```

```js tests
test('formatPrice(123450) returns "$1,234.50"', () => {
  expect(formatPrice(123450)).toBe("$1,234.50");
});
test('formatPrice(5) returns "$0.05"', () => {
  expect(formatPrice(5)).toBe("$0.05");
});
test('formatPrice(100000000) returns "$1,000,000.00"', () => {
  expect(formatPrice(100000000)).toBe("$1,000,000.00");
});
test('formatPrice(0) returns "$0.00"', () => {
  expect(formatPrice(0)).toBe("$0.00");
});
```

hint: First turn cents into dollars: `cents / 100`.
hint: Create the formatter with `new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.
hint: Call `.format(...)` on the formatter with the dollar amount, and return the result.
:::

## Recap

:::summary
- `Math.round` goes to the nearest whole number, `Math.floor` always down, `Math.ceil` always up, and `Math.trunc` chops off the decimals.
- Round to 2 decimals with `Math.round(n * 100) / 100`; count pages with `Math.ceil(items / perPage)`.
- `Math.max(...arr)` and `Math.min(...arr)` need the array spread out; `Math.abs(n)` removes the minus sign.
- `Math.random()` returns a decimal from 0 up to (not including) 1; a random integer from `min` to `max` is `Math.floor(Math.random() * (max - min + 1)) + min`.
- `Math.random()` is not safe for passwords or secret codes; use `crypto.getRandomValues()` for those.
- `n.toFixed(2)` returns a **string** with 2 decimals; use it only for display, after the math is done.
- `new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(1234.5)` gives `"$1,234.50"`.
- `Number.isInteger(n)` checks for a whole number; it returns `false` for strings like `"5"`.
:::

:::glossary
- **Truncate**: To cut something short. `Math.trunc` cuts off the decimal part of a number.
- **Absolute value**: A number's distance from zero, without its minus sign. The absolute value of `-7` is `7`.
- **Clamp**: To keep a value inside a range, raising it to the minimum or lowering it to the maximum if needed.
- **Locale**: A code for a language and region, like `"en-US"` or `"de-DE"`, that decides how numbers and dates are written.
- **Intl**: JavaScript's built-in toolbox for formatting numbers, currencies and dates for different languages and countries.
:::

Next up: [Working with dates & times](lesson:dates) — create dates, read their parts, format them for any country, and count the days until your birthday.
