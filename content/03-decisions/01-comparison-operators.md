---
id: comparison-operators
title: Comparing Values
subtitle: Asking your code yes-or-no questions
minutes: 18
---

Apps ask questions all the time. *Is this password long enough? Is the user old enough to sign up? Is the cart total high enough for free shipping?* Before your code can make any decision, it needs a way to **ask** these questions — and get a clear yes or no back. That's exactly what **comparison operators** do, and they are the first step toward code that thinks for itself.

:::goals
- Compare numbers with `>`, `<`, `>=` and `<=`
- Check whether two values are the same with `===`, or different with `!==`
- Understand why `==` is risky and `===` is the safe choice
- Compare pieces of text, and store the answers in variables
:::

## Asking yes-or-no questions

A **comparison** is a question about two values. JavaScript looks at both values and answers with a **boolean** — either `true` (yes) or `false` (no). You met booleans in [Booleans, null & undefined](lesson:booleans-null-undefined); now you'll see where they usually come from.

```js run
console.log(10 > 3); // true
console.log(2 > 10); // false
```

Read `10 > 3` out loud as *"Is 10 greater than 3?"* The answer is yes, so JavaScript gives back `true`.

:::analogy
Think of the sign at a theme park ride: **"You must be at least 120 cm tall to ride."** The worker holds a measuring stick next to each child and asks one question: *is this child's height at least 120?* The answer is always yes or no — never "maybe".

A comparison operator is that measuring stick. You give it two values, and it tells you `true` or `false`.
:::

Every comparison follows the same shape: **value, operator, value**.

```js
height >= 120
```

| Part | What it is |
| --- | --- |
| `height` | The left value (here, a variable). |
| `>=` | The **operator** — the kind of question being asked ("is it at least…?"). |
| `120` | The right value. |

:::realworld
- **Online shops:** "Is the cart total at least 50?" → show *Free shipping!*
- **Phones:** "Is the battery level below 20?" → show the low-battery warning.
- **Sign-up forms:** "Is the password at least 8 characters long?" → allow the account to be created.
- **Games:** "Is the player's health equal to 0?" → show *Game Over*.
:::

## Greater than and less than

These four operators compare **sizes**, just like in a math class:

| Operator | Question it asks | Example | Result |
| --- | --- | --- | --- |
| `>` | Is the left **greater than** the right? | `7 > 5` | `true` |
| `<` | Is the left **less than** the right? | `7 < 5` | `false` |
| `>=` | Is the left **greater than or equal to** the right? | `5 >= 5` | `true` |
| `<=` | Is the left **less than or equal to** the right? | `4 <= 3` | `false` |

They work with variables too — which is where they become useful:

```js run
const age = 17;
const votingAge = 18;

console.log(age > votingAge); // false
console.log(age < votingAge); // true
console.log(age >= votingAge); // false
console.log(age + 1 >= votingAge); // true
```

In the last line, JavaScript first works out the math (`age + 1` → `18`) and *then* compares `18 >= 18`. Math always happens before the comparison.

:::tip The edge case: > vs >=
The difference between `>` and `>=` only matters when the two values are **exactly equal** — but that's exactly where bugs hide!

- `18 > 18` is `false` (18 is not *greater* than itself).
- `18 >= 18` is `true` (18 is *equal*, which counts).

Whenever a rule says "**at least**", use `>=`. When it says "**more than**", use `>`. Also, always type the `>` or `<` **first**: `>=` works, but `=>` is something completely different (you'll meet it in the Functions module).
:::

:::quiz
A game gives a bonus life when the score is **more than** 100. What does this print?

```js
const score = 100;
console.log(score > 100);
```

- [ ] true
- [x] false
- [ ] 100
---
`100 > 100` asks "is 100 greater than 100?" — and it isn't, it's equal. So the answer is `false`. If the rule were "100 **or more**", you would write `score >= 100`, which is `true`.
:::

## Checking if values are equal: === and !==

To ask "are these two values **the same**?", use three equals signs: `===`. To ask "are they **different**?", use `!==` (you can read the `!` as "not").

```js run
const correctPin = 4821;
const typedPin = 4821;

console.log(typedPin === correctPin); // true
console.log(typedPin !== correctPin); // false

const favoriteColor = "blue";
console.log(favoriteColor === "blue"); // true
console.log(favoriteColor === "red"); // false
```

`===` is called **strict equality**. It's strict because the two values must be the same **and of the same type**. The number `5` and the text `"5"` look alike, but they are different types — so they are *not* strictly equal:

```js run
console.log(5 === 5); // true
console.log(5 === "5"); // false (a number vs a string)
console.log(5 !== "5"); // true
console.log(true === "true"); // false (a boolean vs a string)
```

:::mistake Using = when you mean ===
One `=` and three `===` look similar, but they do completely different jobs:

| You write | What it means |
| --- | --- |
| `score = 10` | **Put** 10 into `score` (assignment). |
| `score === 10` | **Ask** "is `score` equal to 10?" (comparison). |

```js
let score = 7;
console.log(score = 10); // ❌ prints 10 — and score is now 10!
console.log(score === 10); // ✅ asks the question, changes nothing
```

If you mean "is it equal?", always reach for **three** equals signs.
:::

:::quiz
What does this print?

```js
const level = "3";
console.log(level === 3);
```

- [ ] true
- [x] false
- [ ] An error
---
`level` holds the **string** `"3"` (it's in quotes), but it is being compared to the **number** `3`. Different types are never strictly equal, so the answer is `false`. To compare them properly, convert first: `Number(level) === 3` is `true`.
:::

## Why not == ?

You will often see a **two**-equals version, `==` (and its partner `!=`), in older code and tutorials. It is called **loose equality**. Before comparing, it quietly **converts** the values to the same type — the type coercion you saw in [Type Conversion](lesson:type-conversion). That leads to some strange answers:

```js run
console.log(5 == "5"); // true  (the text "5" is turned into the number 5)
console.log(0 == ""); // true  (empty text is turned into 0)
console.log(0 == false); // true  (false is turned into 0)
console.log("" == false); // true
console.log(null == undefined); // true
```

Would you expect an empty piece of text to be "equal" to the number zero? Probably not! These hidden conversions cause real bugs. Imagine a quiz app where the correct answer is `0` and a user submits an **empty** answer: with `==`, `"" == 0` is `true`, and the empty answer is marked correct.

Compare the same checks with `===`, which never converts anything:

```js run
console.log(5 === "5"); // false
console.log(0 === ""); // false
console.log(0 === false); // false
```

:::tip The professional rule
**Always use `===` and `!==`.** Never `==` or `!=`. If the two values might be different types (for example, a number typed into a form arrives as a string), convert one of them yourself first, so the code says exactly what you mean:

```js
const typedAge = "21"; // text from a form
console.log(Number(typedAge) === 21); // true — clear and safe
```
:::

:::warning NaN is never equal to anything
`NaN` ("Not a Number") is the one value that isn't even equal to **itself**: `NaN === NaN` is `false`. To check for it, use `Number.isNaN(value)`, which you learned in [Type Conversion](lesson:type-conversion).
:::

:::deep Why does == behave so strangely?
When the two sides of `==` have different types, JavaScript follows a list of conversion rules. Roughly: booleans are turned into numbers (`true` → `1`, `false` → `0`), and when a string meets a number, the string is turned into a number (`""` → `0`, `"5"` → `5`). `null` and `undefined` are treated as equal to each other but to nothing else. The rules were designed in 1995 to be "helpful", but almost nobody can remember all of them — which is exactly why modern code avoids `==`.
:::

:::quiz
Which of these comparisons is `true`?

- [ ] `0 === ""`
- [ ] `"7" === 7`
- [x] `"7" == 7`
- [ ] `false === 0`
---
Only `"7" == 7` is `true`, because loose equality (`==`) converts the text `"7"` into the number `7` before comparing. Every `===` comparison here is `false`, because the two sides have different types. This hidden conversion is the reason to stick with `===`.
:::

## Comparing text

Comparison operators work on strings too.

### Equal text: watch the capital letters

`===` checks text **letter by letter**, and it is **case-sensitive**: an uppercase `"A"` and a lowercase `"a"` are different characters.

```js run
console.log("apple" === "apple"); // true
console.log("apple" === "Apple"); // false
console.log("apple" === "apple "); // false (the extra space counts!)
```

That's a problem for things like usernames or email addresses, where people type capitals however they like. The fix: turn **both** sides into lowercase with `.toLowerCase()` before comparing.

```js run
const savedEmail = "maya@example.com";
const typedEmail = "Maya@Example.com";

console.log(typedEmail === savedEmail); // false
console.log(typedEmail.toLowerCase() === savedEmail.toLowerCase()); // true
```

### Alphabetical order with < and >

`<` and `>` compare strings in **dictionary order**: JavaScript compares the first letters; if they're the same, it moves on to the second letters, and so on. "Smaller" means "comes earlier".

```js run
console.log("apple" < "banana"); // true  (a comes before b)
console.log("cat" < "car"); // false (c = c, a = a, then t comes after r)
console.log("cat" < "catalog"); // true  (a shorter word that matches the start comes first)
console.log("Zebra" < "apple"); // true  (!)
```

The last one is surprising. Behind the scenes every character has a number code (from a system called **Unicode**), and **the uppercase letters `A`–`Z` all have smaller codes than the lowercase letters `a`–`z`**. So `"Z"` counts as "smaller" than `"a"`. To sort words the way a human would, compare lowercase versions: `"zebra" < "apple"` is `false`, as expected.

:::mistake Comparing numbers that are stored as text
When **both** sides are strings, JavaScript compares them letter by letter — even if they contain digits:

```js run
console.log("10" < "9"); // true  ❌ ("1" comes before "9")
console.log(Number("10") < Number("9")); // false ✅
```

Values typed into forms arrive as text, so this bug is common. Convert to numbers with `Number()` before comparing sizes.
:::

:::try
In the alphabetical-order example, change `"Zebra"` to `"zebra"` and run it again. Then try comparing your own name with a friend's name — whose comes first?
:::

## Storing the answer

A comparison produces a value (`true` or `false`), so you can store it in a variable like any other value. This makes your code read almost like English:

```js run
const cartTotal = 64;
const freeShippingMinimum = 50;

const hasFreeShipping = cartTotal >= freeShippingMinimum;
console.log(hasFreeShipping); // true

const password = "sunflower";
const isLongEnough = password.length >= 8;
console.log(`Password long enough: ${isLongEnough}`); // Password long enough: true
```

Notice the names: `hasFreeShipping`, `isLongEnough`. Boolean variables usually start with **is**, **has** or **can**, so they read like a yes-or-no question.

:::tip Name it, then use it
Giving a comparison a good name is a pro habit. A bare `password.length >= 8` makes the reader work out what you mean; `isLongEnough` tells them. In the next lessons you'll combine these named answers and use them to make your code choose what to do.
:::

:::quiz
What is stored in `isTeenager`?

```js
const age = 13;
const isTeenager = age >= 13;
```

- [x] true
- [ ] 13
- [ ] false
- [ ] "age >= 13"
---
JavaScript works out the comparison first: `13 >= 13` is `true` (13 is equal, and "or equal" counts). Then that boolean result — not the number, and not the text of the code — is stored in `isTeenager`.
:::

## Practice time

Time to ask some questions with code! Each challenge has **tests** that check your answer. Write your code, press **Run tests**, and aim for all green ✅. Stuck? Use the hints.

:::exercise Can I ride?
A roller coaster has a minimum height. Using the variables given:

1. Create a `const` called `canRide` that holds the answer to *"is `height` at least `minHeight`?"* (Use a comparison — don't type `true` yourself.)
2. Print `canRide` with `console.log`.

With the starting values, `canRide` should be `true`.

```js starter
const height = 135;
const minHeight = 120;

// 1. Create canRide

// 2. Print it

```

```js solution
const height = 135;
const minHeight = 120;

const canRide = height >= minHeight;

console.log(canRide);
```

```js tests
test("canRide is true for a height of 135", () => {
  expect(canRide).toBe(true);
});
test("prints true", () => {
  expect($logs).toContain("true");
});
test("compares height with minHeight using >=", () => {
  expect($code).toMatch(/height\s*>=\s*minHeight|minHeight\s*<=\s*height/);
});
test("a rider exactly 120 cm tall can ride too (we re-run your code with height = 120)", () => {
  const code = $code.replace(/(let|const)\s+height\s*=\s*[^;\n]*/, "$1 height = 120");
  const result = new Function("console", code + "\nreturn canRide;")({ log() {} });
  expect(result).toBe(true);
});
test("a rider 110 cm tall can't ride (we re-run your code with height = 110)", () => {
  const code = $code.replace(/(let|const)\s+height\s*=\s*[^;\n]*/, "$1 height = 110");
  const result = new Function("console", code + "\nreturn canRide;")({ log() {} });
  expect(result).toBe(false);
});
```

hint: "At least" means "greater than or equal to" — the `>=` operator.
hint: `const canRide = height >= minHeight;` then `console.log(canRide);`
:::

:::exercise Password checker
A sign-up form needs three checks. Using the variables given, create three `const` variables:

1. `isLongEnough` — is the password's length **at least 8**? (Use `password.length`.)
2. `passwordsMatch` — is `password` **exactly the same** as `confirmPassword`?
3. `isNotPassword` — is `password` **different from** the text `"password"`? (Nobody should use that!)

Then print all three, each with its own `console.log` (in the order above). Use `===` and `!==` — never `==`.

```js starter
const password = "sunshine2024";
const confirmPassword = "sunshine2024";

// Create isLongEnough, passwordsMatch and isNotPassword


// Print all three

```

```js solution
const password = "sunshine2024";
const confirmPassword = "sunshine2024";

const isLongEnough = password.length >= 8;
const passwordsMatch = password === confirmPassword;
const isNotPassword = password !== "password";

console.log(isLongEnough);
console.log(passwordsMatch);
console.log(isNotPassword);
```

```js tests
test("isLongEnough is true (\"sunshine2024\" has 12 characters)", () => {
  expect(isLongEnough).toBe(true);
});
test("passwordsMatch is true", () => {
  expect(passwordsMatch).toBe(true);
});
test("isNotPassword is true", () => {
  expect(isNotPassword).toBe(true);
});
test("uses === and !== (and never == or !=)", () => {
  expect($code).toMatch(/===/);
  expect($code).toMatch(/!==/);
  expect($code).not.toMatch(/[^=!]==[^=]|!=[^=]/);
});
test("works for a short, mismatched password (we re-run your code with \"cat\" and \"dog\")", () => {
  const code = $code
    .replace(/(let|const)\s+password\s*=\s*[^;\n]*/, "$1 password = \"cat\"")
    .replace(/(let|const)\s+confirmPassword\s*=\s*[^;\n]*/, "$1 confirmPassword = \"dog\"");
  const results = new Function("console", code + "\nreturn [isLongEnough, passwordsMatch, isNotPassword];")({ log() {} });
  expect(results).toEqual([false, false, true]);
});
test("prints the three answers", () => {
  expect($logs).toEqual(["true", "true", "true"]);
});
```

hint: Strings have a `.length` — compare it with `>= 8`.
hint: `===` asks "are these the same?" and `!==` asks "are these different?".
hint: `const isNotPassword = password !== "password";`
:::

:::exercise Same user?
People type their usernames with all kinds of capital letters. Check whether `typedName` is the same user as `savedName`, **ignoring uppercase/lowercase**:

1. Create a `const` called `isSameUser` that is `true` when the two names match after both are turned into lowercase.
2. Print a message using a template literal, exactly like this: `Same user: true`

```js starter
const savedName = "MayaLopez";
const typedName = "mayalopez";

// 1. Create isSameUser

// 2. Print "Same user: ..." using a template literal

```

```js solution
const savedName = "MayaLopez";
const typedName = "mayalopez";

const isSameUser = typedName.toLowerCase() === savedName.toLowerCase();

console.log(`Same user: ${isSameUser}`);
```

```js tests
test("isSameUser is true for \"mayalopez\" and \"MayaLopez\"", () => {
  expect(isSameUser).toBe(true);
});
test("prints \"Same user: true\"", () => {
  expect($logs).toContain("Same user: true");
});
test("ignores case on both sides (uses toLowerCase or toUpperCase)", () => {
  expect($code).toMatch(/toLowerCase\(\)|toUpperCase\(\)/);
});
test("different names don't match (we re-run your code with typedName = \"MAYA\")", () => {
  const code = $code.replace(/(let|const)\s+typedName\s*=\s*[^;\n]*/, "$1 typedName = \"MAYA\"");
  const result = new Function("console", code + "\nreturn isSameUser;")({ log() {} });
  expect(result).toBe(false);
});
```

hint: Call `.toLowerCase()` on **both** names, then compare them with `===`.
hint: `` console.log(`Same user: ${isSameUser}`); ``
:::

## Recap

:::summary
- A **comparison** asks a yes-or-no question and gives back a boolean: `10 > 3` is `true`.
- `>` `<` `>=` `<=` compare sizes. "At least" means `>=`; "more than" means `>`.
- `===` checks that two values are the same value **and** type; `!==` checks they are different. `5 === "5"` is `false`.
- `==` and `!=` (loose equality) secretly convert types first (`0 == ""` is `true`!) — always use `===` and `!==`.
- One `=` **stores** a value; three `===` **compare** values.
- String comparison is case-sensitive: `"apple" === "Apple"` is `false`. Compare `.toLowerCase()` versions to ignore case.
- `<` and `>` compare strings in dictionary order, but uppercase `A`–`Z` come before lowercase `a`–`z`, and `"10" < "9"` is `true` — convert number-text with `Number()` first.
- Store comparison results in well-named variables: `const isLongEnough = password.length >= 8;`
:::

:::glossary
- **Comparison operator**: A symbol like `>`, `<=` or `===` that compares two values and gives back `true` or `false`.
- **Strict equality**: Comparing with `===`, which is only `true` when both values are the same and of the same type.
- **Loose equality**: Comparing with `==`, which converts the values to the same type first — and can give surprising answers.
- **Case-sensitive**: Treating uppercase and lowercase letters as different, so `"A"` is not equal to `"a"`.
- **Unicode**: The worldwide system that gives every character (letters, digits, emoji) a number code. String comparisons use these codes.
:::

Next up: [Logical operators: AND, OR, NOT](lesson:logical-operators) — combine several yes-or-no questions into one.
