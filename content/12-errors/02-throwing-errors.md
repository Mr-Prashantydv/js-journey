---
id: throwing-errors
title: Throwing Your Own Errors
subtitle: Fail early, fail loudly, fail clearly
minutes: 25
---

So far, all the errors you've seen came from JavaScript itself. But your code knows things JavaScript doesn't: a price can't be negative, a username can't be empty, a discount can't be 150%. If your function quietly accepts nonsense, it produces wrong results that travel through your app until something breaks far away — and nobody knows where it started. In this lesson, you'll learn to **throw your own errors**, so your functions refuse bad input right at the door, with a clear message.

:::goals
- Throw your own errors with `throw new Error(...)`
- Validate inputs with guard clauses and write helpful error messages
- Choose the right built-in error type (`TypeError`, `RangeError`, …)
- Create custom error classes with `extends Error`
- Re-throw errors you can't handle, and understand "fail fast"
:::

## Why throw your own errors?

Here's an innocent-looking discount function:

```js run
function calculateDiscount(price, percent) {
  return price - (price * percent) / 100;
}

console.log(calculateDiscount(50, 20)); // 40 ✅
console.log(calculateDiscount(50, 150)); // -25 😱 a negative price!
console.log(calculateDiscount(50, "abc")); // NaN 😱
```

Nothing crashes. That's the problem! The function happily returns `-25` and `NaN`. Those wrong values flow into a shopping cart, then an invoice, then an email to the customer… By the time someone notices, it's very hard to find out where they came from.

It's much better when the function **refuses** bad input immediately and says exactly what's wrong. This idea is called **fail fast**: detect a problem as early as possible, as close as possible to its cause.

:::analogy
Think of a **smoke alarm**. It's loud and annoying — on purpose. A tiny bit of smoke, and it beeps immediately, while the problem is small and easy to find. A house with no smoke alarm stays nice and quiet... until the fire is huge.

A function that throws on bad input is a smoke alarm for your code. A function that silently returns `NaN` is a house without one.
:::

## throw new Error(...)

To throw your own error, use the `throw` keyword with a new `Error` object:

```js run
function calculateDiscount(price, percent) {
  if (percent < 0 || percent > 100) {
    throw new Error(`Discount must be between 0 and 100, got ${percent}`);
  }
  return price - (price * percent) / 100;
}

console.log(calculateDiscount(50, 20)); // 40

try {
  calculateDiscount(50, 150);
} catch (error) {
  console.log(error.message); // Discount must be between 0 and 100, got 150
}
```

| Part | What it means |
| --- | --- |
| `throw` | "Stop right here and signal a problem." Like `return`, it ends the function immediately (unless a `try...catch` inside that same function catches it) — but instead of handing back a value, it sends an error. |
| `new Error(...)` | Creates an error object. `Error` is a class (remember [Classes](lesson:classes)?), and its constructor takes the **message**. |
| The message | The text that ends up in `error.message`. Make it helpful! |

### Errors travel up through function calls

A thrown error doesn't stop at the function that threw it. It travels **up** to whoever called that function, then *their* caller, and so on — until it reaches a `catch`. Every function along the way stops immediately:

```js run
function checkAge(age) {
  if (age < 18) {
    throw new Error("You must be 18 or older");
  }
  return "Access granted";
}

function enterSite(age) {
  const result = checkAge(age); // if checkAge throws, enterSite stops here too
  console.log("checkAge passed");
  return result;
}

try {
  console.log(enterSite(25));
  console.log(enterSite(12));
  console.log("This line never runs");
} catch (error) {
  console.log("Blocked:", error.message);
}
// checkAge passed
// Access granted
// Blocked: You must be 18 or older
```

`enterSite` doesn't need its own `try...catch`. The error passes straight through it to the `catch` at the top. This is very handy: the function that *finds* the problem and the code that *handles* it can be far apart.

If no `catch` exists anywhere, the error crashes the program, just like a built-in error:

```js run error
function setUsername(name) {
  if (name === "") {
    throw new Error("Username can't be empty");
  }
  return name;
}

setUsername(""); // ❌ Error: Username can't be empty — and nobody caught it
```

:::mistake Throwing a plain string
JavaScript lets you throw *anything* — even a string. But then you lose the useful parts of an error object:

```js run
try {
  throw "Out of stock"; // ❌ just a string
} catch (error) {
  console.log(error.message); // undefined — strings have no message
  console.log(error.name); // undefined
}
```

A string has no `name`, no `message` and no `stack` (so no line numbers to help you debug). **Always throw `Error` objects:** `throw new Error("Out of stock");`
:::

:::quiz
What does this code print?

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("Can't divide by zero");
  }
  console.log("Dividing...");
  return a / b;
}

try {
  console.log(divide(10, 0));
} catch (error) {
  console.log(error.message);
}
```

- [ ] `Dividing...` then `Infinity`
- [ ] `Dividing...` then `Can't divide by zero`
- [x] `Can't divide by zero`
- [ ] `undefined`
---
`b` is `0`, so `throw` runs. It ends the function **immediately** — `"Dividing..."` is never printed and nothing is returned. The error travels to the `catch`, which prints its message.
:::

## Validating inputs with guard clauses

The most common place to throw is at the **top** of a function, checking its inputs before doing any work. These checks are called **guard clauses** — like guards at a gate:

```js run
function createUser(name, age) {
  if (typeof name !== "string" || name.trim() === "") {
    throw new Error("Name is required");
  }
  if (!Number.isInteger(age) || age < 0) {
    throw new Error(`Age must be a whole number of 0 or more, got ${age}`);
  }

  // If we get here, the inputs are valid ✅
  return { name: name.trim(), age };
}

console.log(createUser("Maya", 28)); // { name: "Maya", age: 28 }

try {
  createUser("Leo", -3);
} catch (error) {
  console.log(error.message); // Age must be a whole number of 0 or more, got -3
}
```

After the guards, the rest of the function can trust its inputs completely — no more "what if it's `NaN`?" worries further down.

### Write messages for a tired human

The error message is for the developer reading it at 2 a.m. (often *you*). A good message says **what** was wrong, what was **expected**, and what was **received**:

| ❌ Unhelpful | ✅ Helpful |
| --- | --- |
| `"Error"` | `"Quantity must be at least 1, got 0"` |
| `"Invalid input"` | `"Email must contain an @, got 'maya.example.com'"` |
| `"Oops!"` | `"Unknown currency 'EUROS'. Use one of: USD, EUR, GBP"` |

:::tip Throw, or return a special value?
Not every "no" is an error. If something is a **normal, expected outcome**, return a value: searching for a user who doesn't exist can return `null` (just like `find()` returns `undefined`). Throw when something is **wrong** — invalid input, a broken promise of how your function should be used, a situation that should never happen.
:::

:::quiz
A function receives `quantity = -2`. Which error is the most helpful?

- [ ] `throw new Error("Bad");`
- [ ] `throw new Error("Something went wrong in the cart");`
- [x] `throw new Error("Quantity must be 1 or more, got -2");`
- [ ] `throw "quantity";`
---
The third message says what's wrong, what's expected and what was received — you can fix the bug without even opening the code. The first two are too vague, and the last one throws a string instead of an `Error` object.
:::

## Built-in error types

`Error` is the general-purpose parent. JavaScript also has more specific error classes that **extend** `Error`. You've met most of them as errors JavaScript throws — and you can throw them yourself too:

| Error type | Meaning | Throw it yourself when… |
| --- | --- | --- |
| `Error` | Something went wrong (general) | Nothing more specific fits |
| `TypeError` | A value is the wrong **type** | You expected a number but got a string |
| `RangeError` | A value is outside the allowed **range** | A volume of `150` when the max is `100` |
| `SyntaxError` | Code or text has invalid **grammar** | (Mostly thrown by JavaScript and `JSON.parse`) |
| `ReferenceError` | A **name** doesn't exist | (Thrown by JavaScript, not by you) |

Using a specific type makes the error's `name` more informative, and lets the code that catches it react differently:

```js run
function setVolume(level) {
  if (typeof level !== "number") {
    throw new TypeError(`Volume must be a number, got ${typeof level}`);
  }
  if (level < 0 || level > 100) {
    throw new RangeError(`Volume must be between 0 and 100, got ${level}`);
  }
  return `Volume set to ${level}`;
}

for (const input of [50, 120, "loud"]) {
  try {
    console.log(setVolume(input));
  } catch (error) {
    console.log(`${error.name}: ${error.message}`);
  }
}
// Volume set to 50
// RangeError: Volume must be between 0 and 100, got 120
// TypeError: Volume must be a number, got string
```

And since all of them inherit from `Error`, `new RangeError("…") instanceof Error` is `true`.

## Custom error classes

Built-in types are a good start, but real apps have their *own* kinds of problems: a form field that's invalid, a product that doesn't exist, a user who isn't logged in. You can create your own error types with the [inheritance](lesson:inheritance) you already know — `extends Error`:

```js run
class ValidationError extends Error {
  constructor(message, field) {
    super(message); // let Error set up message and stack
    this.name = "ValidationError"; // so error.name shows our type
    this.field = field; // extra info: which form field is wrong
  }
}

function validateEmail(email) {
  if (!email.includes("@")) {
    throw new ValidationError("Please enter a valid email address", "email");
  }
  return email;
}

try {
  validateEmail("maya.example.com");
} catch (error) {
  console.log(error.name); // ValidationError
  console.log(error.message); // Please enter a valid email address
  console.log(error.field); // email
  console.log(error instanceof ValidationError); // true
  console.log(error instanceof Error); // true
}
```

Three things make a good custom error:

1. `extends Error` — so it's a real error, with a `message` and a `stack`.
2. `super(message)` — the parent `Error` constructor stores the message.
3. `this.name = "…"` — otherwise `name` is inherited from `Error` and just says `"Error"`.

And you can add any **extra properties** that help the code that catches it — like `field`, so a form can highlight the right input box in red.

:::realworld
Custom error classes are everywhere in professional code:

- A web app's code that talks to a server might define `class HttpError extends Error` with a `status` property (`404`, `500`…), so the app can show "Page not found" for 404 and "Server problem, try again" for 500.
- Online shops use errors like `OutOfStockError` or `PaymentDeclinedError`, each handled differently: one shows "Sold out", the other asks for another card.
- Server frameworks often turn a `NotFoundError` into a 404 response automatically.
:::

:::quiz
What does this print?

```js
class PaymentError extends Error {
  constructor(message) {
    super(message);
  }
}

const error = new PaymentError("Card declined");
console.log(error.name);
```

- [ ] `PaymentError`
- [x] `Error`
- [ ] `Card declined`
- [ ] `undefined`
---
The class never sets `this.name`, so `name` is inherited from `Error`, which is `"Error"`. That's why custom error classes should always set `this.name = "PaymentError";` in their constructor.
:::

## Re-throwing: handle what you can, pass on the rest

A `catch` block catches **every** error from its `try` — including bugs you never expected. If you handle them all the same way, you can accidentally hide a real bug. The solution: check what kind of error you got, handle the ones you understand, and **re-throw** the rest with `throw error;`:

```js run
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function saveProfile(profile) {
  if (!profile.name) {
    throw new ValidationError("Name can't be empty");
  }
  return `Saved ${profile.name}`;
}

function handleSave(profile) {
  try {
    return saveProfile(profile);
  } catch (error) {
    if (error instanceof ValidationError) {
      return `Please fix: ${error.message}`; // expected problem: we handle it
    }
    throw error; // unexpected problem: not ours to hide!
  }
}

console.log(handleSave({ name: "Maya" })); // Saved Maya
console.log(handleSave({ name: "" })); // Please fix: Name can't be empty

try {
  handleSave(null); // a real bug somewhere: profile is null!
} catch (error) {
  console.log("Unexpected bug:", error.name); // Unexpected bug: TypeError
}
```

`handleSave` knows what to do about invalid input (show a friendly message). It does **not** know what to do about `null` being passed in — that's a bug in some other part of the code. So it lets that error continue upward, where it will be noticed instead of being disguised as "Please fix: …".

### Wrapping an error with a cause

Sometimes you want to re-throw with a **clearer message**, but keep the original error for debugging. Pass it as the `cause`:

```js run
function loadProfile(json) {
  try {
    return JSON.parse(json);
  } catch (error) {
    throw new Error("Could not load the profile", { cause: error });
  }
}

try {
  loadProfile("{broken");
} catch (error) {
  console.log(error.message); // Could not load the profile
  console.log(error.cause.name); // SyntaxError
}
```

The top-level message explains the situation in your app's words; `error.cause` still holds the original low-level details.

:::quiz
What does this print?

```js
function formatAmount(value) {
  try {
    if (value < 0) {
      throw new RangeError("Negative!");
    }
    return value.toFixed(1);
  } catch (error) {
    if (error instanceof RangeError) {
      return "Fixed it";
    }
    throw error;
  }
}

try {
  console.log(formatAmount(-5));
  console.log(formatAmount("text"));
} catch (error) {
  console.log("Outer catch:", error.name);
}
```

- [ ] `Fixed it` then `Fixed it`
- [x] `Fixed it` then `Outer catch: TypeError`
- [ ] `Outer catch: RangeError`
- [ ] `Fixed it` then `text`
---
`formatAmount(-5)` throws a `RangeError`, which the inner `catch` handles by returning `"Fixed it"`. `formatAmount("text")` passes the guard (`"text" < 0` is `false`), but strings have no `toFixed` method, so a `TypeError` is thrown. That isn't a `RangeError`, so it's re-thrown and lands in the outer `catch`.
:::

## Practice time

Time to make some functions that defend themselves! Use `throw`, the right error types, and custom error classes.

:::exercise Validate an age
Write a function `validateAge(age)` that:

1. Throws a `TypeError` with the message `"Age must be a number"` if `age` is not a number.
2. Throws a `RangeError` with the message `"Age must be between 0 and 150"` if `age` is less than `0` or greater than `150`.
3. Otherwise, returns `age`.

Examples:

```js
validateAge(30); // 30
validateAge("30"); // throws TypeError: Age must be a number
validateAge(200); // throws RangeError: Age must be between 0 and 150
```

```js starter
function validateAge(age) {
  // your code here
}
```

```js solution
function validateAge(age) {
  if (typeof age !== "number") {
    throw new TypeError("Age must be a number");
  }
  if (age < 0 || age > 150) {
    throw new RangeError("Age must be between 0 and 150");
  }
  return age;
}
```

```js tests
test("validateAge(30) returns 30", () => {
  expect(validateAge(30)).toBe(30);
});
test("validateAge('30') throws a TypeError", () => {
  expect(() => validateAge("30")).toThrow(TypeError);
  expect(() => validateAge("30")).toThrow("Age must be a number");
});
test("validateAge(-1) throws a RangeError", () => {
  expect(() => validateAge(-1)).toThrow(RangeError);
});
test("validateAge(200) throws a RangeError with the right message", () => {
  expect(() => validateAge(200)).toThrow("Age must be between 0 and 150");
});
test("the edges 0 and 150 are allowed", () => {
  expect(validateAge(0)).toBe(0);
  expect(validateAge(150)).toBe(150);
});
```

hint: Check the type first: `if (typeof age !== "number") { throw new TypeError("Age must be a number"); }`
hint: Then check the range with `age < 0 || age > 150` and throw a `RangeError`.
hint: If both guards pass, `return age;`.
:::

:::exercise A ValidationError for sign-ups
1. Create a class `ValidationError` that extends `Error`. Its constructor takes `message` and `field`: it calls `super(message)`, sets `this.name` to `"ValidationError"`, and stores `field`.
2. Write a function `validateUser(user)` that:
   - throws `new ValidationError("Name is required", "name")` if `user.name` is missing or an empty string,
   - throws `new ValidationError("Email is invalid", "email")` if `user.email` is missing or doesn't contain `"@"`,
   - otherwise returns `true`.

Example:

```js
validateUser({ name: "Maya", email: "maya@example.com" }); // true
validateUser({ name: "", email: "maya@example.com" }); // throws ValidationError (field: "name")
```

```js starter
// 1. Create the ValidationError class


// 2. Write validateUser
function validateUser(user) {
  // your code here
}
```

```js solution
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validateUser(user) {
  if (!user.name) {
    throw new ValidationError("Name is required", "name");
  }
  if (!user.email || !user.email.includes("@")) {
    throw new ValidationError("Email is invalid", "email");
  }
  return true;
}
```

```js tests
test("a valid user returns true", () => {
  expect(validateUser({ name: "Maya", email: "maya@example.com" })).toBe(true);
});
test("an empty name throws a ValidationError with field 'name'", () => {
  let caught;
  try {
    validateUser({ name: "", email: "maya@example.com" });
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ValidationError);
  expect(caught.message).toBe("Name is required");
  expect(caught.field).toBe("name");
});
test("an email without @ throws a ValidationError with field 'email'", () => {
  let caught;
  try {
    validateUser({ name: "Leo", email: "leo.example.com" });
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ValidationError);
  expect(caught.field).toBe("email");
});
test("a missing email also throws (field 'email')", () => {
  expect(() => validateUser({ name: "Leo" })).toThrow("Email is invalid");
});
test("ValidationError has the right name and is a real Error", () => {
  const error = new ValidationError("Test", "name");
  expect(error.name).toBe("ValidationError");
  expect(error).toBeInstanceOf(Error);
});
```

hint: The class: `class ValidationError extends Error { constructor(message, field) { super(message); … } }`
hint: `!user.name` is `true` for both a missing name (`undefined`) and an empty string `""`.
hint: For the email, check `!user.email || !user.email.includes("@")` — the first part protects you from calling `includes` on `undefined`.
:::

:::exercise Handle it or pass it on
The `ValidationError` class and `validateUser` function are ready (they are the solution to the previous exercise). Write a function `handleSignup(user)` that calls `validateUser(user)` and:

- if it's valid, returns `"Welcome, <name>!"`,
- if it throws a `ValidationError`, returns `"Error in <field>: <message>"`,
- if it throws **any other** error, re-throws it.

Examples:

```js
handleSignup({ name: "Maya", email: "maya@example.com" }); // "Welcome, Maya!"
handleSignup({ name: "Maya", email: "nope" }); // "Error in email: Email is invalid"
handleSignup(null); // throws a TypeError (a real bug — don't hide it!)
```

```js starter
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validateUser(user) {
  if (!user.name) {
    throw new ValidationError("Name is required", "name");
  }
  if (!user.email || !user.email.includes("@")) {
    throw new ValidationError("Email is invalid", "email");
  }
  return true;
}

function handleSignup(user) {
  // your code here
}
```

```js solution
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validateUser(user) {
  if (!user.name) {
    throw new ValidationError("Name is required", "name");
  }
  if (!user.email || !user.email.includes("@")) {
    throw new ValidationError("Email is invalid", "email");
  }
  return true;
}

function handleSignup(user) {
  try {
    validateUser(user);
    return `Welcome, ${user.name}!`;
  } catch (error) {
    if (error instanceof ValidationError) {
      return `Error in ${error.field}: ${error.message}`;
    }
    throw error;
  }
}
```

```js tests
test("a valid user gets 'Welcome, Maya!'", () => {
  expect(handleSignup({ name: "Maya", email: "maya@example.com" })).toBe("Welcome, Maya!");
});
test("a bad email returns 'Error in email: Email is invalid'", () => {
  expect(handleSignup({ name: "Maya", email: "nope" })).toBe("Error in email: Email is invalid");
});
test("a missing name returns 'Error in name: Name is required'", () => {
  expect(handleSignup({ email: "leo@example.com" })).toBe("Error in name: Name is required");
});
test("other errors are re-thrown: handleSignup(null) throws a TypeError", () => {
  expect(() => handleSignup(null)).toThrow(TypeError);
});
```

hint: Put the call and the welcome message inside `try`: `` try { validateUser(user); return `Welcome, ${user.name}!`; } ``
hint: In `catch (error)`, check `if (error instanceof ValidationError) { … }` and return the message built from `error.field` and `error.message`.
hint: After that `if`, add `throw error;` so unexpected errors keep travelling up.
:::

## Recap

:::summary
- `throw new Error("message")` stops the current function immediately and sends an error up to the nearest `catch`, through every calling function on the way.
- **Fail fast**: check inputs at the top of a function (guard clauses) and throw as soon as something is wrong, instead of returning wrong values like `NaN`.
- Good error messages say what was wrong, what was expected and what was received: `"Quantity must be 1 or more, got -2"`.
- Always throw `Error` objects, never plain strings — strings have no `name`, `message` or `stack`.
- Use `TypeError` for wrong types and `RangeError` for out-of-range values; all built-in error types extend `Error`.
- Custom errors: `class ValidationError extends Error { constructor(message) { super(message); this.name = "ValidationError"; } }` — add extra properties like `field` as needed.
- In a `catch`, handle the errors you understand (check with `instanceof`) and **re-throw** the rest with `throw error;`.
- `new Error("message", { cause: originalError })` wraps an error with a clearer message while keeping the original.
:::

:::glossary
- **Fail fast**: Detecting a problem as early as possible and stopping with a clear error, instead of continuing with bad data.
- **Guard clause**: A check at the start of a function that stops it early (by returning or throwing) when the input isn't valid.
- **Validation**: Checking that data has the right type, format and range before using it.
- **Custom error class**: Your own error type, created with `class MyError extends Error`, for problems specific to your app.
- **Re-throwing**: Throwing a caught error again (`throw error;`) because the current code can't handle it properly.
:::

Next up: [Debugging Like a Pro](lesson:debugging) — a calm, step-by-step method (and a toolbox) for hunting down any bug.
