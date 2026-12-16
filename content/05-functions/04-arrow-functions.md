---
id: arrow-functions
title: Function Expressions & Arrow Functions
subtitle: Functions are values — and they come in a shorter shape
minutes: 18
---

Open the code of almost any modern website — a React app, a Node.js server, the code behind Netflix's interface — and you'll see `=>` everywhere. That little arrow is a shorter way to write a function. To understand it, we first need a surprising idea: in JavaScript, functions are **values**, just like numbers and strings. You can store them in variables, copy them, and (very soon) hand them to other functions.

:::goals
- Understand that functions are values you can store in variables
- Write function expressions
- Write arrow functions, including the one-line form with implicit return
- Know when to use a declaration, an expression or an arrow function
:::

## Functions are values

You already know that `typeof greet` says `"function"`. Since a function is a value, you can do something with it that might look strange at first — put it into **another variable**:

```js run
function greet(name) {
  return `Hello, ${name}!`;
}

const sayHello = greet; // no () — we're copying the function, not calling it

console.log(sayHello("Maya")); // Hello, Maya!
console.log(greet("Leo")); // Hello, Leo!
console.log(sayHello === greet); // true
```

`sayHello` and `greet` are now two names for the **same** function. Notice there are no parentheses in `const sayHello = greet;` — that line doesn't *run* `greet`, it hands over the function itself.

:::analogy
A function is like a **song** on your phone. The song exists once, but you can add it to several playlists — those are the names. Pressing ▶️ is like adding `()`: it actually plays the song.

`const sayHello = greet;` adds the same song to another playlist. It doesn't play anything.
:::

Functions behave like the values you already know:

| | A number | A function |
| --- | --- | --- |
| Store it in a variable | `const price = 5;` | `const sayHello = greet;` |
| Check its type | `typeof price` → `"number"` | `typeof greet` → `"function"` |
| Use it | `price * 2` | `greet("Maya")` |

Because functions are values, JavaScript is said to have **first-class functions** — functions are "first-class citizens", with all the same rights as numbers and strings.

## Function expressions

If a function is a value, you can create one right where a value goes — on the right side of `=`:

```js run
const square = function (n) {
  return n * n;
};

console.log(square(5)); // 25
console.log(typeof square); // function
```

This is called a **function expression**. Put it next to the declaration you already know:

```js
// Function declaration
function square(n) {
  return n * n;
}

// Function expression, stored in a variable
const square = function (n) {
  return n * n;
};
```

What's different:

- There's no name after the word `function`. A function without its own name is called an **anonymous function** — here, the variable `square` gives it its name.
- It ends with a `;`, because the whole thing is a `const` statement, like `const price = 5;`.
- Calling it is exactly the same: `square(5)`.

There's one practical difference: **when** you're allowed to call it. A function expression lives in a `const` variable, so — like any `const` — you can't use it before its line has run:

```js run error
console.log(double(4)); // ❌ ReferenceError: Cannot access 'double' before initialization

const double = function (n) {
  return n * 2;
};
```

Function *declarations* don't have this limit — you can call them even from lines above them. (Why? It's called *hoisting*, and you'll learn exactly how it works in [Hoisting](lesson:hoisting). For now: create a function expression first, use it after.)

:::quiz
What does this print?

```js
const shout = function (word) {
  return word.toUpperCase() + "!";
};

console.log(shout("hey"));
```

- [ ] `hey!`
- [x] `HEY!`
- [ ] `[Function: shout]`
- [ ] An error, because the function has no name
---
The anonymous function is stored in `shout`, so `shout("hey")` calls it. It returns `"HEY" + "!"`. Anonymous functions are perfectly fine — the variable gives us a way to call it. You'd only see `[Function: shout]` if you logged `shout` without calling it.
:::

## Arrow functions

**Arrow functions** are a shorter way to write function expressions. Watch the transformation:

```js
// 1. A function expression
const square = function (n) {
  return n * n;
};

// 2. The same thing as an arrow function:
//    remove the word "function", put => after the parentheses
const square = (n) => {
  return n * n;
};
```

| Part | What it means |
| --- | --- |
| `const square =` | Store the function in a variable called `square` |
| `(n)` | The parameters — same as before |
| `=>` | The arrow. Read it as *"goes to"* or *"becomes"* |
| `{ return n * n; }` | The body — same as before |

They're called and used exactly like any other function:

```js run
const add = (a, b) => {
  return a + b;
};

const sayHi = () => {
  console.log("Hi!");
};

console.log(add(2, 3)); // 5
sayHi(); // Hi!
```

A function with no parameters still needs its empty parentheses: `() => { ... }`.

When the body needs several lines — an `if`, a loop — you write it with braces and `return`, the same way you always have:

```js run
const getShippingCost = (orderTotal) => {
  if (orderTotal >= 50) {
    return 0;
  }
  return 5;
};

console.log(getShippingCost(80)); // 0
console.log(getShippingCost(20)); // 5
```

## The short form: implicit return

Here's where arrows really shine. If the body does nothing except **return one expression**, you can drop the braces **and** the word `return`:

```js
const square = (n) => {
  return n * n;
};

// …can become:
const square = (n) => n * n;
```

The value after `=>` is returned automatically. This is called an **implicit return** (*implicit* means "happens without being written out").

```js run
const square = (n) => n * n;
const add = (a, b) => a + b;
const isAdult = (age) => age >= 18;
const greet = (name) => `Hello, ${name}!`;

console.log(square(6)); // 36
console.log(add(10, 5)); // 15
console.log(isAdult(16)); // false
console.log(greet("Sam")); // Hello, Sam!
```

Each of those is a whole function on one readable line. 🎉

The rules for the parentheses around parameters:

| Parameters | How to write it | Example |
| --- | --- | --- |
| None | `()` is required | `() => "Good morning!"` |
| One | Parentheses are optional | `(n) => n * 2` or `n => n * 2` |
| Two or more | Parentheses are required | `(a, b) => a + b` |

Many teams — and code-formatting tools like Prettier — always keep the parentheses, even for one parameter, so every arrow looks the same. This course does too.

:::mistake Braces without return
Braces after `=>` mean "here comes a normal body" — and a normal body needs `return`:

```js run
const double = (n) => {
  n * 2; // ❌ braces, but no return
};

const triple = (n) => n * 3; // ✅ no braces: returned automatically

console.log(double(5)); // undefined
console.log(triple(5)); // 15
```

The rule to remember: **with braces → write `return`. Without braces → it's returned for you.**
:::

:::quiz
What does this print?

```js
const half = (n) => { n / 2 };

console.log(half(10));
```

- [ ] 5
- [x] undefined
- [ ] 10
- [ ] An error
---
The curly braces make `{ n / 2 }` a normal function body. Inside it, `n / 2` is calculated and thrown away, because there's no `return`. So the function returns `undefined`. Fix it with `(n) => n / 2` (no braces) or `(n) => { return n / 2; }`.
:::

## Returning an object (a sneak peek)

This one is a preview: you'll learn about **objects** properly in the [Objects module](lesson:objects-intro). For now, all you need to know is that an object groups several values with labels, written inside curly braces, like `{ name: "Sam", level: 1 }`.

Can you see the problem? Curly braces right after `=>` mean "function body". So if you try to return an object with the short form, JavaScript gets confused:

```js run
const makeUser = (userName) => { name: userName };
console.log(makeUser("Sam")); // undefined

const makeUserFixed = (userName) => ({ name: userName, level: 1 });
console.log(makeUserFixed("Sam")); // { name: "Sam", level: 1 }
```

In the first version, JavaScript reads the braces as the function body, finds no `return`, and gives back `undefined`. Wrapping the object in **parentheses** says: "this is a value to return, not a body".

:::tip Remember the shape
To return an object from a one-line arrow, use `=> ({ ... })`. You'll write this often once you start working with real data.
:::

## Which one should I use?

You now know three ways to make a function. All three work — here's when each one fits best:

| Style | Looks like | Great for |
| --- | --- | --- |
| Function declaration | `function calculateTotal(price) { ... }` | The main, named functions of your program. Can be called before its line. |
| Arrow function | `const double = (n) => n * 2;` | Short helpers, and functions you hand to other functions (coming up soon, in [Callbacks](lesson:callbacks)!) |
| Function expression | `const double = function (n) { ... };` | Mostly seen in older code — arrows have replaced most uses. |

A very common style: **declarations for the important named functions, arrows for small helpers.** Whatever you choose, being consistent within a project matters more than the choice itself.

:::realworld
- **React** apps are built from components, and they're very often arrow functions: `const LikeButton = () => { ... }`.
- When a shop shows prices with tax for **every product in a list**, it uses short arrows like `(price) => price * 1.2` — you'll do exactly this in the Arrays module.
- **Node.js** web servers say what to do for each web address with an arrow: `app.get("/home", (request, response) => { ... })`.
:::

There's one more difference between arrows and regular functions, which you'll need later: arrow functions treat the special keyword `this` differently. It only matters once you put functions inside objects — you'll meet it in [Methods & this](lesson:object-methods-this) and master it in [this, call, apply & bind](lesson:this-call-apply-bind).

:::quiz
Which arrow function does exactly the same job as this declaration?

```js
function isLong(word) {
  return word.length > 5;
}
```

- [ ] `const isLong = (word) => { word.length > 5 };`
- [ ] `const isLong = () => word.length > 5;`
- [x] `const isLong = (word) => word.length > 5;`
- [ ] `const isLong = (word) => return word.length > 5;`
---
The third one uses an implicit return correctly. The first has braces but no `return`, so it returns `undefined`. The second forgot the parameter, so `word` doesn't exist inside. The fourth is a syntax error — the short form (no braces) must be a value on its own, and `return` only works inside a `{ }` body.
:::

## Practice time

Time to write some arrows! The tests check both that your functions work **and** that you used the arrow syntax.

:::exercise Arrow makeover
Rewrite both function declarations as **arrow functions** stored in `const` variables with the same names. Use the short form with an implicit return (no braces, no `return`).

The two `console.log` lines at the bottom should still print `42` and `Hi, Ana!`.

```js starter
// Rewrite both functions as arrow functions

function double(n) {
  return n * 2;
}

function greet(name) {
  return `Hi, ${name}!`;
}

console.log(double(21));
console.log(greet("Ana"));
```

```js solution
const double = (n) => n * 2;

const greet = (name) => `Hi, ${name}!`;

console.log(double(21));
console.log(greet("Ana"));
```

```js tests
test("double(21) returns 42", () => {
  expect(double(21)).toBe(42);
});
test("greet('Ana') returns 'Hi, Ana!'", () => {
  expect(greet("Ana")).toBe("Hi, Ana!");
});
test("both are arrow functions stored in const", () => {
  expect($code).toMatch(/const\s+double\s*=\s*\(?\s*\w*\s*\)?\s*=>/);
  expect($code).toMatch(/const\s+greet\s*=\s*\(?\s*\w*\s*\)?\s*=>/);
});
test("doesn't use the function keyword anymore", () => {
  expect($code).not.toMatch(/\bfunction\b/);
});
test("uses the short form (no return keyword)", () => {
  expect($code).not.toMatch(/\breturn\b/);
});
```

hint: Start with `const double = (n) => ...` and delete the old declaration.
hint: In the short form, the value after `=>` is returned automatically: `const double = (n) => n * 2;`
hint: The same works with a template literal: `` const greet = (name) => `Hi, ${name}!`; ``
:::

:::exercise Initials maker
Write an arrow function `getInitials(firstName, lastName)` that returns the initials as **capital letters**, each followed by a dot.

Examples:

- `getInitials("Ada", "Lovelace")` returns `"A.L."`
- `getInitials("grace", "hopper")` returns `"G.H."` (capitals even if the input is lowercase)

```js starter
// Write getInitials as an arrow function

console.log(getInitials("Ada", "Lovelace"));
```

```js solution
const getInitials = (firstName, lastName) =>
  `${firstName[0].toUpperCase()}.${lastName[0].toUpperCase()}.`;

console.log(getInitials("Ada", "Lovelace"));
```

```js tests
test("getInitials('Ada', 'Lovelace') returns 'A.L.'", () => {
  expect(getInitials("Ada", "Lovelace")).toBe("A.L.");
});
test("getInitials('grace', 'hopper') returns 'G.H.' (capital letters)", () => {
  expect(getInitials("grace", "hopper")).toBe("G.H.");
});
test("getInitials('kenji', 'Sato') returns 'K.S.'", () => {
  expect(getInitials("kenji", "Sato")).toBe("K.S.");
});
test("getInitials is an arrow function", () => {
  expect($code).toMatch(/getInitials\s*=\s*\(/);
  expect($code).toMatch(/=>/);
});
```

hint: The first character of a string is at index `0`: `firstName[0]`.
hint: Strings have a `.toUpperCase()` method: `firstName[0].toUpperCase()` turns `"g"` into `"G"`.
hint: Put it together in a template literal: `` `${firstName[0].toUpperCase()}.${lastName[0].toUpperCase()}.` `` — and remember the arrow function must be created **above** the `console.log` line.
:::

:::exercise Tip calculator
Create two arrow functions:

1. `calculateTip(bill, percent)` returns the tip: `bill * percent / 100`.
   Example: `calculateTip(50, 20)` returns `10`.
2. `getTotalWithTip(bill, percent)` returns the bill **plus** the tip. It must **use** `calculateTip` instead of repeating the math.
   Example: `getTotalWithTip(50, 20)` returns `60`.

```js starter
// 1. calculateTip


// 2. getTotalWithTip (use calculateTip inside it!)


console.log(getTotalWithTip(50, 20));
```

```js solution
const calculateTip = (bill, percent) => bill * percent / 100;

const getTotalWithTip = (bill, percent) => bill + calculateTip(bill, percent);

console.log(getTotalWithTip(50, 20));
```

```js tests
test("calculateTip(50, 20) returns 10", () => {
  expect(calculateTip(50, 20)).toBe(10);
});
test("calculateTip(80, 15) returns 12", () => {
  expect(calculateTip(80, 15)).toBe(12);
});
test("getTotalWithTip(50, 20) returns 60", () => {
  expect(getTotalWithTip(50, 20)).toBe(60);
});
test("getTotalWithTip(100, 0) returns 100 (no tip)", () => {
  expect(getTotalWithTip(100, 0)).toBe(100);
});
test("getTotalWithTip uses calculateTip", () => {
  expect(String(getTotalWithTip)).toMatch(/calculateTip\(/);
});
test("both are arrow functions", () => {
  expect($code).toMatch(/calculateTip\s*=\s*\(/);
  expect($code).toMatch(/getTotalWithTip\s*=\s*\(/);
});
```

hint: `const calculateTip = (bill, percent) => bill * percent / 100;`
hint: Inside `getTotalWithTip`, call the other function: `calculateTip(bill, percent)` gives you the tip.
hint: `const getTotalWithTip = (bill, percent) => bill + calculateTip(bill, percent);`
:::

## Recap

:::summary
- Functions are **values**: you can store them in variables, and `typeof` a function is `"function"`.
- `const sayHello = greet;` (no parentheses) gives the same function a second name — it doesn't call it.
- A **function expression** creates a function as a value: `const square = function (n) { return n * n; };`
- An **arrow function** is a shorter function expression: `const square = (n) => { return n * n; };`
- If an arrow's body is a single expression, drop `{ }` and `return` — the value is returned automatically: `const square = (n) => n * n;`
- With braces, an arrow needs `return`; without braces, it returns for you. To return an object directly, wrap it in parentheses: `() => ({ level: 1 })`.
- Functions stored in `const` (expressions and arrows) can only be called after their line has run; function declarations can be called earlier.
:::

:::glossary
- **First-class functions**: The idea that functions are values in JavaScript, so they can be stored, copied and passed around like numbers or strings.
- **Function expression**: A function created as a value, usually stored in a variable: `const f = function () {};`
- **Anonymous function**: A function written without its own name.
- **Arrow function**: A short way to write a function using `=>`, like `(a, b) => a + b`.
- **Implicit return**: When an arrow function without braces automatically returns the value of its single expression.
:::

Next up: [Scope: where variables live](lesson:scope) — why a variable made inside a function can't be seen from outside, and why that's actually a superpower.
