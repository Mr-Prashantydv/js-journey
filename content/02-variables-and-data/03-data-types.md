---
id: data-types
title: "Data Types: The Kinds of Values"
subtitle: Why 5 + 5 is 10, but "5" + "5" is "55"
minutes: 15
---

Here's a puzzle: `5 + 5` gives `10`, but `"5" + "5"` gives `"55"`. Same digits, same plus sign, totally different results! The reason is one of the most important ideas in programming: every value has a **type** — a *kind* — and the type decides how the value behaves. Understanding types will save you from some of the most common bugs in JavaScript.

:::goals
- Understand why values have types
- Name JavaScript's seven primitive types (and know which ones you'll use every day)
- Check a value's type with `typeof`
- Understand dynamic typing — and the bugs it can cause
:::

## Why types exist

Run this and look closely at the two results:

```js run
console.log(5 + 5); // 10
console.log("5" + "5"); // 55
```

To JavaScript, `5` and `"5"` are completely different things:

- `5` (no quotes) is a **number**. Numbers are for math, so `+` **adds** them.
- `"5"` (with quotes) is a **string** — a piece of text that happens to contain the character 5. Text isn't for math, so `+` **glues** the two pieces of text together.

The *kind* of a value is called its **data type** (or just **type**). The type decides what you can do with a value and how operators like `+` treat it.

:::analogy
Imagine a cashier. You hand over a $5 bill and another $5 bill: the cashier adds them up — $10. Now you hand over two sticky notes that each say "5". The cashier can't add sticky notes — but they *can* stick them side by side: "55". Numbers are like money (made for math); strings are like sticky notes (made for showing and reading text).
:::

So whenever you store a piece of information, you're also choosing its type — and that choice affects everything you can do with it later.

:::realworld
Choosing the right type matters in real apps. A **phone number** or a **ZIP code** is written with digits, but nobody ever adds two phone numbers together. Apps usually store them as **strings**. That also protects leading zeros: the ZIP code `"02134"` stays exactly as written, while the number `2134` would have lost its zero.
:::

## The primitive types

JavaScript has seven basic types, called **primitive types**. A **primitive** is a simple, single value — one piece of information, like one number or one piece of text. Primitives are the basic building blocks of all data in JavaScript.

| Type | What it's for | Examples |
| --- | --- | --- |
| `string` | Text | `"Hello"`, `"42"`, `""` (empty text) |
| `number` | Any number, whole or decimal | `42`, `3.14`, `-7` |
| `boolean` | Yes/no, on/off | `true`, `false` |
| `undefined` | "No value yet" | `undefined` |
| `null` | "Empty on purpose" | `null` |
| `bigint` | Gigantic whole numbers | `9007199254740993n` |
| `symbol` | A unique ID tag | `Symbol("id")` |

The first five are the ones you'll use **every day**, and you'll explore each of them in the next few lessons of this module. `bigint` gets a short mention in the next lesson, and `symbol` is an advanced tool you'll meet near the end of the course.

```js run
console.log("Hello"); // Hello
console.log(42); // 42
console.log(3.14); // 3.14
console.log(true); // true
console.log(undefined); // undefined
console.log(null); // null
console.log(123n); // 123n
```

Notice that `true`, `undefined` and `null` have **no quotes**. They are special values built into JavaScript, not text. `"true"` with quotes would be a string!

## Objects: everything else

Anything that is **not** a primitive is an **object**. An object is a value that can hold **many values together**. You'll spend whole modules on them later; for now, here's a quick preview of the three kinds you'll meet most:

```js run
console.log(["apple", "banana", "cherry"]); // ["apple", "banana", "cherry"]
console.log({ name: "Maya", age: 28 }); // { name: "Maya", age: 28 }
```

- **Arrays** — ordered lists of values, like a shopping list. (Module 6)
- **Objects** — groups of labelled values, like a contact card with a name and an age. (Module 7)
- **Functions** — reusable pieces of code, like `console.log`. (Module 5)

:::analogy
Think of LEGO. Primitives are the **single bricks**: one number, one piece of text, one `true`. Objects are the **models you build from many bricks**: a list of names, a user profile with a name, an email and an age.
:::

:::quiz
Which of these is **not** a primitive value?

- [ ] `"hello"`
- [ ] `42`
- [x] `["red", "green"]`
- [ ] `true`
---
`["red", "green"]` is an **array** — a list that holds several values — so it's an object, not a primitive. `"hello"` (string), `42` (number) and `true` (boolean) are each a single, simple value.
:::

## Checking types with typeof

How can you find out the type of a value? Ask JavaScript with the **`typeof`** operator. Write `typeof` followed by a value, and you get the type's name back as a string:

```js run
console.log(typeof "Hello"); // string
console.log(typeof 42); // number
console.log(typeof 3.14); // number
console.log(typeof true); // boolean
console.log(typeof undefined); // undefined
console.log(typeof 10n); // bigint
console.log(typeof Symbol("id")); // symbol
```

Notice that whole numbers (`42`) and decimals (`3.14`) are both just `"number"` — JavaScript uses one type for all of them.

`typeof` is an **operator**, like `+` or `*`, not a function. So it doesn't need parentheses: `typeof 42`, not `typeof(42)`. (The parentheses version also works, because parentheses just group things, but you'll mostly see it without.)

It works on variables too, and on objects:

```js run
const city = "Tokyo";
const population = 14000000;

console.log(typeof city); // string
console.log(typeof population); // number
console.log(typeof ["a", "b"]); // object
console.log(typeof { name: "Maya" }); // object
console.log(typeof console.log); // function
```

Arrays and objects both report `"object"`. Functions are a special kind of object, and `typeof` gives them their own answer: `"function"`.

:::quiz
What does this print?

```js
console.log(typeof "42");
```

- [ ] number
- [x] string
- [ ] 42
---
The quotes make `"42"` a piece of **text**, even though it contains digits. So its type is `string`. Without the quotes, `typeof 42` would give `number`.
:::

## The typeof null bug

There's one famous surprise in `typeof`:

```js run
console.log(typeof null); // object  ← a famous bug!
```

`null` is a primitive, not an object — yet `typeof null` says `"object"`. This is a **bug that has been in JavaScript since its very first version in 1995**. Why not fix it? Because millions of websites were written expecting this behavior, and "fixing" it would break them. So it stays, forever.

The practical lesson: **don't use `typeof` to check for `null`**. Instead, you'll compare the value directly with `value === null`, which you'll learn in the [next module](lesson:comparison-operators).

:::deep Why did this bug happen?
In the very first JavaScript engine, each value was stored together with a small **type tag** — a few bits saying what kind of value it was. The tag for objects was `0`. `null` was stored as a special "empty" value made entirely of zeros, so its type tag also read as `0` — and `typeof` reported it as an object. A fix was proposed years later, but it was rejected because it would have broken too much existing code.
:::

## Dynamic typing

In JavaScript, a **variable** doesn't have a fixed type — only **values** do. The same variable can hold a number now, and text later:

```js run
let answer = 42;
console.log(typeof answer); // number

answer = "forty-two";
console.log(typeof answer); // string

answer = true;
console.log(typeof answer); // boolean
```

This is called **dynamic typing**. Some other languages, like Java or C#, use **static typing**: when you create a variable, you also declare its type, and that variable can then *only* hold that type.

:::analogy
In JavaScript, a variable is a box with a label, and the box doesn't care what you put in it. Today it holds a number; tomorrow you can swap it for a piece of text. The label (the name) stays the same — only the contents change.
:::

Dynamic typing is flexible and quick to write. But it also means JavaScript won't stop you if a value accidentally changes type — and that can cause sneaky bugs:

```js run
let score = 10;

// ...later, a new score arrives as text by mistake...
score = "20";

console.log(score + 5); // 205  ← not 25!
```

Because `score` now holds the **string** `"20"`, the `+` glues instead of adding. No error, just a wrong answer. (You'll learn exactly how JavaScript decides between adding and gluing in [Type Conversion](lesson:type-conversion).)

:::mistake Numbers inside quotes
```js
const price = "19"; // ❌ a string that only looks like a number
```

```js
const price = 19; // ✅ a real number
```

If a value is meant for math, write it **without** quotes. When you're not sure what type something is, check with `console.log(typeof price)`.
:::

Many professional teams use **TypeScript**, a language created by Microsoft that adds static types on top of JavaScript. It catches bugs like the one above **before** the code runs. Everything you learn in this course applies directly to TypeScript too.

:::quiz
What does this print?

```js
let total = "3";
console.log(total + 4);
```

- [ ] 7
- [x] 34
- [ ] An error
---
`total` holds the **string** `"3"`. When `+` has text on one side, it glues instead of adding, so the result is the text `34`. To get `7`, `total` would have to hold the number `3` (no quotes).
:::

## Practice time

Put your new type skills to work. Press **Run tests** to check each challenge.

:::exercise Fix the cart counter
A shopping cart should show **5** items, but it shows **23**! The problem is the **types** of the values on the first two lines.

Fix it by changing the values on the first two lines only. Don't change the line that adds them.

```js starter
const itemsInCart = "2";
const extraItems = "3";
const totalItems = itemsInCart + extraItems;
console.log(totalItems);
```

```js solution
const itemsInCart = 2;
const extraItems = 3;
const totalItems = itemsInCart + extraItems;
console.log(totalItems);
```

```js tests
test("itemsInCart and extraItems are numbers", () => {
  expect(typeof itemsInCart).toBe("number");
  expect(typeof extraItems).toBe("number");
});
test("totalItems is the number 5", () => {
  expect(totalItems).toBe(5);
});
test("still adds the two variables with itemsInCart + extraItems", () => {
  expect($code).toMatch(/itemsInCart\s*\+\s*extraItems/);
});
test("prints 5", () => {
  expect($logs).toContain("5");
});
```

hint: Run the code and look at what it prints: `23`. Why would `+` glue instead of add?
hint: `"2"` is text. Remove the quotes to make it a number.
:::

:::exercise Type detective
You're given four values. Use `typeof` to print the type of each one, **one per line**, in this order: `username`, `followers`, `isVerified`, `lastLogin`.

One of the answers might surprise you! 🕵️

```js starter
const username = "coder42";
const followers = 1580;
const isVerified = true;
const lastLogin = null;

// Print the type of each value, one per line

```

```js solution
const username = "coder42";
const followers = 1580;
const isVerified = true;
const lastLogin = null;

console.log(typeof username);
console.log(typeof followers);
console.log(typeof isVerified);
console.log(typeof lastLogin);
```

```js tests
test("prints the type of username first: string", () => {
  expect($logs[0]).toBe("string");
});
test("prints all four types in order", () => {
  expect($logs).toEqual(["string", "number", "boolean", "object"]);
});
test("uses typeof on each of the four variables", () => {
  expect($code).toMatch(/typeof\s*\(?\s*username/);
  expect($code).toMatch(/typeof\s*\(?\s*followers/);
  expect($code).toMatch(/typeof\s*\(?\s*isVerified/);
  expect($code).toMatch(/typeof\s*\(?\s*lastLogin/);
});
```

hint: Each line looks like `console.log(typeof username);`
hint: Don't type the answers yourself — let `typeof` work them out. (Remember the famous bug about `null`!)
:::

:::exercise Shape-shifter
Show dynamic typing in action:

1. Create a `let` called `reply` with the number `42`.
2. Print the type of `reply`.
3. Change `reply` to the string `"forty-two"`.
4. Print the type of `reply` again.

The console should show `number`, then `string`.

```js starter
// 1. Create reply

// 2. Print its type

// 3. Change it to "forty-two"

// 4. Print its type again

```

```js solution
let reply = 42;
console.log(typeof reply);

reply = "forty-two";
console.log(typeof reply);
```

```js tests
test("creates reply with let, starting at the number 42", () => {
  expect($code).toMatch(/let\s+reply\s*=\s*42\b/);
});
test("reply ends up as the string \"forty-two\"", () => {
  expect(reply).toBe("forty-two");
});
test("prints number, then string", () => {
  expect($logs).toEqual(["number", "string"]);
});
test("uses typeof to find the types", () => {
  expect(($code.match(/typeof/g) || []).length).toBeGreaterThanOrEqual(2);
});
```

hint: Use `let`, because the value will change: `let reply = 42;`
hint: To print the type: `console.log(typeof reply);`
hint: To change it: `reply = "forty-two";` (no `let` the second time).
:::

## Recap

You now know the different kinds of values JavaScript works with — and how to check which kind you've got. Every lesson from here builds on this. 🧱

:::summary
- Every value has a **data type** that decides how it behaves: `5 + 5` → `10` (numbers add), `"5" + "5"` → `"55"` (strings glue).
- JavaScript has 7 **primitive** types: `string`, `number`, `boolean`, `undefined`, `null`, `bigint` and `symbol`. The first five are used every day.
- Everything that isn't a primitive — arrays, objects and functions — is an **object**.
- `typeof value` returns the type's name as a string: `typeof 42` → `"number"`, `typeof "42"` → `"string"`.
- `typeof` gives `"object"` for arrays and objects, and `"function"` for functions.
- `typeof null` returns `"object"` — a bug from 1995 that can never be fixed. Check for `null` with `value === null` instead.
- JavaScript is **dynamically typed**: a variable can hold any type and switch types later. This is flexible, but can cause bugs like `"20" + 5` → `"205"`.
:::

:::glossary
- **Data type**: The kind of a value — such as number, string or boolean — which decides what you can do with it.
- **Primitive**: A simple, single value like a number, a string or `true`. JavaScript has 7 primitive types.
- **Object**: A value that can hold many values together, like an array, an object or a function.
- **typeof**: An operator that tells you the type of a value, as a string like `"number"`.
- **Dynamic typing**: When variables don't have fixed types, so the same variable can hold a number now and text later.
:::

Next up: [Numbers & Math](lesson:numbers-and-math) — all the math operators, handy shortcuts, and why `0.1 + 0.2` isn't exactly `0.3`.
