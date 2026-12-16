---
id: return-values
title: Return Values
subtitle: Functions that hand you back an answer
minutes: 20
---

Imagine a calculator that shows the answer on its screen, but won't let you use that answer for the next calculation. Pretty annoying! So far, our functions are like that: they can *print* a result, but the rest of your program can't *use* it. Real apps work differently. A shopping app's `calculateTotal()` hands back a number the app can show, save and send to the payment system. The keyword that makes this possible is `return` — and the difference between `return` and `console.log` is the **#1 thing beginners mix up**. By the end of this lesson, you won't.

:::goals
- Send a value back from a function with `return`
- Understand the difference between `return` and `console.log` — for good
- Use returned values in variables, calculations, conditions and other function calls
- Know that `return` ends a function immediately, and what you get without a `return`
- Write early-return "guard" checks
:::

## The problem: printing isn't giving back

Here's a function that adds two numbers and prints the result. Let's try to **use** that result:

```js run
function add(a, b) {
  console.log(a + b);
}

const total = add(2, 3); // 5
console.log(total); // undefined
console.log(total * 2); // NaN
```

Wait, what? The function clearly printed `5`. So why is `total` `undefined`, and `total * 2` not a number at all?

Because `console.log` only **showed** `5` on the screen. It did **not** give the `5` back to the code that called the function. So `total` received nothing — which in JavaScript is `undefined` — and `undefined * 2` is `NaN`.

:::analogy
You send a friend to the bakery to buy bread.

- **`console.log`** is your friend **phoning you** from the shop: *"I can see the bread! It looks great!"* You *heard* about the bread… but your hands are still empty. You can't make a sandwich out of a phone call.
- **`return`** is your friend **coming home and putting the bread in your hands**. Now you can do anything with it: make a sandwich, put it in the cupboard, or give it to someone else.

So far, all our functions have been "phone call" functions. In this lesson, we'll write "bring it home" functions.
:::

## How return works

Here's the same `add` function, now using `return`:

```js run
function add(a, b) {
  return a + b;
}

const total = add(2, 3);
console.log(total); // 5
console.log(total * 2); // 10
```

| Part | What it means |
| --- | --- |
| `return` | "Stop here, and hand this value back to whoever called me." |
| `a + b` | The value to hand back. It can be any expression: a number, text, a calculation, a comparison… |

Here's the most useful way to think about it: **once a function finishes, its call gets replaced by the value it returned.**

```text
const total = add(2, 3);
                ↓  add runs and returns 5
const total = 5;
```

And it works anywhere, even in the middle of a calculation:

```text
console.log(add(2, 3) * 10);
                ↓
console.log(5 * 10);
                ↓
console.log(50);
```

Try it with a different function:

```js run
function square(n) {
  return n * n;
}

console.log(square(4)); // 16
console.log(square(3) + square(4)); // 25

const area = square(9);
console.log(`The room is ${area} square meters`); // The room is 81 square meters
```

:::quiz
What does this print?

```js
function triple(n) {
  return n * 3;
}

const result = triple(4) + 1;
console.log(result);
```

- [ ] 12
- [x] 13
- [ ] 15
- [ ] undefined
---
`triple(4)` runs first and gets replaced by `12`. Then `12 + 1` is `13`. (If you said `15`, you added the 1 *before* tripling — but the `+ 1` is outside the parentheses, so it happens after the function returns.)
:::

## console.log vs return: the big difference

This is the step to read slowly. Here are the two side by side:

| | `console.log(value)` | `return value` |
| --- | --- | --- |
| **What it does** | **Shows** a value in the console, for a human to read | **Hands** a value back to the code that called the function |
| **Who receives it** | You, the developer, looking at the screen | Your program, which can store and use it |
| **Can you save the result in a variable?** | No — the call gives back `undefined` | Yes |
| **Does the function stop?** | No, it carries on to the next line | Yes, immediately |
| **Bakery version** | Your friend phones you about the bread | Your friend hands you the bread |

Now watch them in action. Two functions, almost identical — one prints, one returns:

```js run
function doubleAndPrint(n) {
  console.log(n * 2);
}

function doubleAndReturn(n) {
  return n * 2;
}

const a = doubleAndPrint(4); // 8
const b = doubleAndReturn(4); // (prints nothing!)

console.log("a is", a); // a is undefined
console.log("b is", b); // b is 8
```

- `doubleAndPrint(4)` **printed** `8`, but handed back nothing, so `a` is `undefined`.
- `doubleAndReturn(4)` **printed nothing**, but handed back `8`, so `b` is `8`.

### "My function returns a value, but nothing shows up!"

This is the opposite confusion, and it's just as common:

```js run
function doubleAndReturn(n) {
  return n * 2;
}

doubleAndReturn(4); // nothing appears…
console.log(doubleAndReturn(4)); // 8
```

The first call works perfectly — it returns `8`. But nobody **catches** the value: it isn't stored, printed or used, so it's thrown away. It's like your friend handing you the bread while you're walking out the door — it drops on the floor.

**`return` never prints anything by itself.** If you want to *see* a returned value, print it at the place where you *call* the function.

:::info The browser console can fool you
If you type `doubleAndReturn(4)` into your real browser console (<kbd>F12</kbd>), it *will* show `8`. That's because the browser console always displays the value of whatever you type into it — it's being helpful. Inside a real program (and in this course's editors), returned values are never shown unless you print them.
:::

### The golden rule

> **Functions should usually *return* their results. The code that calls them decides what to do with the result** — print it, save it, show it on a web page, or use it in another calculation.

Why? A function that returns can be used **anywhere**. A function that only prints can only ever print to the console — and real users never even see the console!

:::quiz
What does this print?

```js
function getGreeting(name) {
  console.log(`Hi, ${name}`);
}

const message = getGreeting("Ana");
console.log(message);
```

- [ ] `Hi, Ana` and then `Hi, Ana` again
- [x] `Hi, Ana` and then `undefined`
- [ ] Only `undefined`
- [ ] Only `Hi, Ana`
---
Calling `getGreeting("Ana")` runs the body, which **prints** `Hi, Ana`. But there's no `return`, so the call gives back `undefined`, and that's what `message` holds. The second line prints `undefined`. To fix it, the function should `return` the text instead of printing it.
:::

## Using returned values everywhere

Because a call turns into a value, you can use it **anywhere a value can go**:

```js run
function getTax(price) {
  return price * 0.2;
}

// 1. Store it in a variable
const tax = getTax(50);
console.log(tax); // 10

// 2. Use it in a calculation
const total = 50 + getTax(50);
console.log(total); // 60

// 3. Put it inside a template literal
console.log(`Tax on $80: $${getTax(80)}`); // Tax on $80: $16

// 4. Use it in a condition
if (getTax(500) > 50) {
  console.log("That's a lot of tax!"); // That's a lot of tax!
}
```

Functions that answer a **yes/no question** return a boolean. Their names usually start with `is`, `has` or `can`:

```js run
function isAdult(age) {
  return age >= 18;
}

console.log(isAdult(21)); // true
console.log(isAdult(15)); // false

if (isAdult(19)) {
  console.log("Welcome in!"); // Welcome in!
}
```

:::tip No if/else needed
Beginners often write:

```js
function isEven(n) {
  if (n % 2 === 0) {
    return true;
  } else {
    return false;
  }
}
```

It works, but the comparison `n % 2 === 0` already **is** `true` or `false`. Return it directly: `return n % 2 === 0;`
:::

You can even pass one function's result straight into another. JavaScript works from the **inside out**:

```js run
function add(a, b) {
  return a + b;
}

function square(n) {
  return n * n;
}

const result = square(add(1, 2));
console.log(result); // 9
```

| Step | What JavaScript works out | It becomes |
| --- | --- | --- |
| 1 | `add(1, 2)` — the innermost call goes first | `3` |
| 2 | `square(3)` | `9` |
| 3 | `const result = 9` | `result` is `9` |

Try that with a function that only *prints* its sum, and `square` would receive `undefined` and give you `NaN`. Returning is what lets small functions snap together like LEGO.

## return ends the function immediately

As soon as JavaScript reaches a `return`, it **leaves the function**. Any lines after it are skipped:

```js run
function checkout() {
  console.log("Charging card..."); // Charging card...
  return "Payment complete";
  console.log("This line never runs");
}

console.log(checkout()); // Payment complete
```

Code after a `return` that can never run is called **unreachable code**. Code editors usually grey it out to warn you.

A function can have **several** `return` statements — but only one of them runs per call, because the first one reached ends the function:

```js run
function getGrade(score) {
  if (score >= 90) {
    return "A";
  }
  if (score >= 80) {
    return "B";
  }
  if (score >= 70) {
    return "C";
  }
  return "F";
}

console.log(getGrade(95)); // A
console.log(getGrade(83)); // B
console.log(getGrade(40)); // F
```

Notice there's no `else` anywhere. When `score` is `95`, the function returns `"A"` and leaves — the other checks are never even looked at.

`return` inside a loop is even stronger than `break`: it stops the loop **and** the whole function. That's perfect for "search until you find it" tasks:

```js run
function hasDigit(text) {
  for (let i = 0; i < text.length; i++) {
    if ("0123456789".includes(text[i])) {
      return true; // found one, no need to keep looking
    }
  }
  return false; // the loop finished without finding any
}

console.log(hasDigit("sunshine7")); // true
console.log(hasDigit("sunshine")); // false
```

(That's how a sign-up form can check *"your password must contain a number"*.)

:::quiz
What does this print?

```js
function sizeOf(n) {
  if (n > 10) {
    return "big";
  }
  return "small";
  console.log("done");
}

console.log(sizeOf(50));
```

- [x] `big`
- [ ] `big` and then `done`
- [ ] `big` and then `small`
- [ ] `small`
---
`50 > 10` is true, so the function returns `"big"` and stops right there. The `return "small"` and the `console.log("done")` are never reached. The only thing printed is the returned value, by the `console.log` outside the function.
:::

## Early returns: guard clauses

A very popular pattern is to check for problems **at the start** of a function and `return` early if something's wrong. These checks are called **guard clauses**.

```js run
function getCheckoutMessage(itemCount, isLoggedIn) {
  if (!isLoggedIn) {
    return "Please log in first.";
  }
  if (itemCount === 0) {
    return "Your cart is empty.";
  }
  return `Ready to pay for ${itemCount} item(s)!`;
}

console.log(getCheckoutMessage(3, false)); // Please log in first.
console.log(getCheckoutMessage(0, true)); // Your cart is empty.
console.log(getCheckoutMessage(3, true)); // Ready to pay for 3 item(s)!
```

:::analogy
Guard clauses work like a **bouncer at a club door**. The bouncer checks each person first: no ticket? Sent away. Too young? Sent away. Everyone who gets past the door is known to be fine, so the party inside doesn't need to check again.
:::

Compare it with the nested version, which does the same thing but is much harder to follow:

```js
function getCheckoutMessage(itemCount, isLoggedIn) {
  if (isLoggedIn) {
    if (itemCount > 0) {
      return `Ready to pay for ${itemCount} item(s)!`;
    } else {
      return "Your cart is empty.";
    }
  } else {
    return "Please log in first.";
  }
}
```

With guard clauses, each problem is handled and dismissed **one at a time**, and the "happy path" (everything is OK) sits at the bottom with no extra indentation.

:::realworld
Open almost any professional codebase and you'll find functions that begin with a few guard clauses: *Is the user logged in? Is the cart empty? Is this really a number?* Amazon's checkout, a banking app's "send money" button and Instagram's "post photo" all check their inputs first and return early when something's off.
:::

## No return? You get undefined

**Every function call gives back something.** If a function never reaches a `return`, it gives back `undefined`. A bare `return;` with no value also gives back `undefined` — it's a way to stop early without handing anything back.

```js run
function sayHi() {
  console.log("Hi!");
}

const result = sayHi(); // Hi!
console.log(result); // undefined

function stopEarly() {
  return;
}

console.log(stopEarly()); // undefined
```

When you see an unexpected `undefined`, a missing `return` is one of the first things to check.

:::mistake Calculating without returning
The function below does the math… and then throws the answer away:

```js run
function getTotal(price, quantity) {
  price * quantity; // ❌ worked out, then forgotten
}

console.log(getTotal(5, 3)); // undefined
```

Fix: `return price * quantity;`. Working something out is not the same as handing it back.
:::

There's one more way to get a surprise `undefined`, and it catches even experienced developers. Look closely at where the line breaks:

:::mistake Putting the value on the next line
```js run
function getMessage() {
  return
    "Have a great day!";
}

console.log(getMessage()); // undefined
```

Remember *automatic semicolon insertion* from [How code runs](lesson:how-code-runs)? When a line ends right after `return`, JavaScript quietly adds a semicolon there, so it reads `return;` — and returns `undefined`. Always start the returned value on the **same line** as `return`.
:::

:::quiz
You want to write `const price = withShipping(100);` and get `105`. Which version of the function works?

- [ ] `function withShipping(cost) { console.log(cost + 5); }`
- [ ] `function withShipping(cost) { cost + 5; }`
- [x] `function withShipping(cost) { return cost + 5; }`
- [ ] `function withShipping(cost) { return; cost + 5; }`
---
Only the third one **hands back** the value. The first only prints `105` (so `price` would be `undefined`), the second calculates `105` and throws it away, and the fourth returns before the calculation even happens.
:::

## Practice time

These challenges check what your functions **return**, so `console.log` alone won't pass them. Remember the golden rule: return the result, and let the caller decide what to do with it.

:::exercise Temperature converter
Write a function `toCelsius(fahrenheit)` that **returns** the temperature in Celsius, using this formula:

`(fahrenheit - 32) * 5 / 9`

Examples:

- `toCelsius(212)` returns `100`
- `toCelsius(32)` returns `0`

The function should **not** print anything itself.

```js starter
function toCelsius(fahrenheit) {
  // your code here
}

console.log(toCelsius(212));
```

```js solution
function toCelsius(fahrenheit) {
  return (fahrenheit - 32) * 5 / 9;
}

console.log(toCelsius(212));
```

```js tests
test("toCelsius(212) returns 100 (water boils)", () => {
  expect(toCelsius(212)).toBe(100);
});
test("toCelsius(32) returns 0 (water freezes)", () => {
  expect(toCelsius(32)).toBe(0);
});
test("toCelsius(-40) returns -40 (the scales meet!)", () => {
  expect(toCelsius(-40)).toBe(-40);
});
test("returns the result instead of printing it", () => {
  const before = $logs.length;
  const result = toCelsius(50);
  expect(result).toBe(10);
  expect($logs.length).toBe(before);
});
```

hint: The whole body can be one line that starts with `return`.
hint: Keep the parentheses so the subtraction happens first: `(fahrenheit - 32) * 5 / 9`.
hint: `return (fahrenheit - 32) * 5 / 9;`
:::

:::exercise Fix the undefined welcome
This program should print `Welcome, Ada Lovelace!`, but it prints two lines instead — and the second one says `Welcome, undefined!`. Press **Run tests** to see it go wrong, then fix `getFullName` so it **returns** the full name instead of printing it.

Don't change the last two lines.

```js starter
function getFullName(firstName, lastName) {
  console.log(`${firstName} ${lastName}`);
}

const fullName = getFullName("Ada", "Lovelace");
console.log(`Welcome, ${fullName}!`);
```

```js solution
function getFullName(firstName, lastName) {
  return `${firstName} ${lastName}`;
}

const fullName = getFullName("Ada", "Lovelace");
console.log(`Welcome, ${fullName}!`);
```

```js tests
test("the program prints only 'Welcome, Ada Lovelace!'", () => {
  expect($logs).toEqual(["Welcome, Ada Lovelace!"]);
});
test("getFullName('Ada', 'Lovelace') returns 'Ada Lovelace'", () => {
  expect(getFullName("Ada", "Lovelace")).toBe("Ada Lovelace");
});
test("getFullName('Grace', 'Hopper') returns 'Grace Hopper'", () => {
  expect(getFullName("Grace", "Hopper")).toBe("Grace Hopper");
});
test("getFullName doesn't print anything itself", () => {
  const before = $logs.length;
  getFullName("Alan", "Turing");
  expect($logs.length).toBe(before);
});
```

hint: The function prints the name, but the variable `fullName` needs to *receive* it.
hint: Replace `console.log(...)` inside the function with `return ...`.
hint: `` return `${firstName} ${lastName}`; `` — keep the same template literal, only swap the keyword.
:::

:::exercise Movie ticket prices
A cinema charges by age. Write a function `getTicketPrice(age)` that **returns** the price:

| Age | Price |
| --- | --- |
| under 3 | `0` (babies go free) |
| 3 to 12 | `8` (child) |
| 65 or older | `9` (senior) |
| everyone else | `15` (adult) |

Examples: `getTicketPrice(2)` returns `0`, `getTicketPrice(30)` returns `15`, `getTicketPrice(70)` returns `9`.

Try to use early `return`s instead of a long `if / else if / else` chain.

```js starter
function getTicketPrice(age) {
  // your code here
}

console.log(getTicketPrice(30));
```

```js solution
function getTicketPrice(age) {
  if (age < 3) {
    return 0;
  }
  if (age < 13) {
    return 8;
  }
  if (age >= 65) {
    return 9;
  }
  return 15;
}

console.log(getTicketPrice(30));
```

```js tests
test("babies under 3 go free: getTicketPrice(0) and getTicketPrice(2) return 0", () => {
  expect(getTicketPrice(0)).toBe(0);
  expect(getTicketPrice(2)).toBe(0);
});
test("children 3 to 12 pay 8: getTicketPrice(3) and getTicketPrice(12) return 8", () => {
  expect(getTicketPrice(3)).toBe(8);
  expect(getTicketPrice(12)).toBe(8);
});
test("adults pay 15: getTicketPrice(13) and getTicketPrice(64) return 15", () => {
  expect(getTicketPrice(13)).toBe(15);
  expect(getTicketPrice(64)).toBe(15);
});
test("seniors 65+ pay 9: getTicketPrice(65) and getTicketPrice(90) return 9", () => {
  expect(getTicketPrice(65)).toBe(9);
  expect(getTicketPrice(90)).toBe(9);
});
test("returns the price instead of printing it", () => {
  const before = $logs.length;
  expect(getTicketPrice(40)).toBe(15);
  expect($logs.length).toBe(before);
});
```

hint: Check the youngest group first: `if (age < 3) { return 0; }`
hint: Once a `return` runs, the function stops — so the next check, `if (age < 13)`, only ever sees ages 3 and up.
hint: After the checks for babies, children and seniors, the last line can be `return 15;` for everyone left.
:::

## Recap

:::summary
- `return value` hands a value back to the code that called the function: `function add(a, b) { return a + b; }`
- Once a function finishes, its call is replaced by the returned value, so `add(2, 3) * 10` becomes `5 * 10`.
- `console.log` only **shows** a value to a human; `return` **gives** a value to your program so it can be stored and reused.
- `return` never prints anything — to see a returned value, print it where you call the function: `console.log(add(2, 3));`
- `return` ends the function immediately: code after it never runs, and a `return` inside a loop stops the loop and the function.
- A function with no `return` (or a bare `return;`) gives back `undefined`.
- Guard clauses check for problems at the top of a function and `return` early, keeping the main logic simple.
- Keep the returned value on the same line as `return` — a line break right after `return` makes it return `undefined`.
:::

:::glossary
- **Return**: To end a function and send a value back to the place it was called from, using the `return` keyword.
- **Return value**: The value a function hands back when it finishes. Without a `return`, it is `undefined`.
- **Guard clause**: An `if` check at the start of a function that returns early when something is wrong.
- **Unreachable code**: Code placed after a `return` (in the same block) that can never run.
:::

Next up: [Function expressions & arrow functions](lesson:arrow-functions) — discover that functions are values you can store in variables, and learn the short `=>` syntax you'll see in almost every modern codebase.
