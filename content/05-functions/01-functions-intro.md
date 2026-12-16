---
id: functions-intro
title: What Is a Function?
subtitle: Write it once, use it whenever you want
minutes: 15
---

Think about the "Like" button on Instagram. Millions of people tap it every minute, and every tap runs the **same** set of instructions: add one to the count, turn the heart red, tell the photo's owner. Nobody typed those instructions out millions of times. They wrote them **once**, gave them a name, and the app runs them whenever someone taps. That named, reusable bundle of code is called a **function** — and it's the most important building block you'll meet in this whole course.

:::goals
- Understand what a function is and why every program is built from them
- Create (declare) a function and run (call) it
- Know the difference between `greet` and `greet()`
- Name functions clearly and make functions call other functions
:::

## The problem: copying the same code

Imagine you're writing a little program for a café. It prints a welcome banner when the café opens, and again when the lunch menu starts:

```js run
console.log("====================");
console.log("  Welcome to Café JS");
console.log("====================");

console.log("Lunch menu is now open!");

console.log("====================");
console.log("  Welcome to Café JS");
console.log("====================");
```

It works, but look at the problems:

- **It's repetitive.** The same three lines appear twice. In a real app it could be twenty times.
- **It's hard to change.** If the café is renamed, you must find and fix *every* copy — and it's very likely you'll miss one.
- **It's hard to read.** Nothing tells you what those three lines are *for*.

Programmers have a motto for this: **DRY — Don't Repeat Yourself.** When you notice you're copying code, that's a sign it wants to become a **function**.

:::analogy
A function is like a **recipe card**. You write the recipe for pancakes once and give it a name. From then on, whenever you want pancakes, you don't re-invent the steps — you say *"make pancakes"* and follow the card.

- Writing the card = **declaring** the function.
- Cooking from the card = **calling** the function.

You can cook from the same card as many times as you like, and if you improve the recipe, every future batch gets better.
:::

Here's the same café program using a function. Don't worry about the exact syntax yet — the next step explains every piece:

```js run
function printBanner() {
  console.log("====================");
  console.log("  Welcome to Café JS");
  console.log("====================");
}

printBanner();
console.log("Lunch menu is now open!");
printBanner();
```

Same output, but now the banner lives in **one place**. Rename the café there, and every banner changes.

## Your first function

Here is a function in its simplest form:

```js
function sayHello() {
  console.log("Hello!");
}
```

Let's read it piece by piece:

| Part | What it means |
| --- | --- |
| `function` | "Hey JavaScript, I'm creating a new function." |
| `sayHello` | The function's **name** — how you'll refer to it later. |
| `()` | Parentheses. Empty for now; in the next lesson you'll put inputs in here. |
| `{ ... }` | Curly braces hold the **body**: the instructions that run each time the function is used. |

This is called a **function declaration**. Declaring a function is like writing the recipe card — **nothing gets cooked yet!** To actually run the instructions, you **call** the function: write its name followed by `()`.

```js run
function sayHello() {
  console.log("Hello!");
}

sayHello(); // Hello!
sayHello(); // Hello!
sayHello(); // Hello!
```

Three calls, three hellos. Calling a function is also called **invoking** or **running** it — all three words mean the same thing.

:::try
Add a second line inside the body, like `console.log("Nice to see you!");`, and run again. Every call now prints **both** lines — you changed the recipe once and all three "batches" got the update.
:::

:::quiz
How many times does `Ding!` get printed?

```js
function ringBell() {
  console.log("Ding!");
}

ringBell();
ringBell();
```

- [ ] 0
- [ ] 1
- [x] 2
- [ ] 3
---
Declaring `ringBell` only *stores* the instructions — it doesn't run them. The body runs once per **call**, and there are two calls, so `Ding!` is printed twice. (If you said 3, you counted the declaration as a run — a very common first guess!)
:::

## greet vs greet(): the function and the call

This tiny difference trips up almost everyone at first:

- `greet` (no parentheses) is the function **itself** — the recipe card.
- `greet()` (with parentheses) **runs** it — cooking the recipe.

```js run
function greet() {
  console.log("Hi there!");
}

console.log(typeof greet); // function
console.log(greet); // [Function: greet]
greet(); // Hi there!
```

Interesting: `typeof greet` says `"function"`. A function is a kind of **value**, like a number or a string — you can look at it without running it. (That idea becomes really powerful in the [arrow functions](lesson:arrow-functions) and [callbacks](lesson:callbacks) lessons.)

:::mistake Forgetting the parentheses
If you write the name without `()`, JavaScript looks at the function but **doesn't run it**. And it doesn't complain either:

```js run
function showScore() {
  console.log("Score: 100");
}

showScore; // ❌ does nothing: no output, no error
showScore(); // ✅ Score: 100
```

No error message makes this bug sneaky. Whenever a function "doesn't seem to run", check for the `()` first.
:::

### How a call jumps into the function and back

When JavaScript reaches a call, it **jumps into** the function's body, runs it from top to bottom, and then **comes back** to continue right after the call:

```js run
function makeTea() {
  console.log("2. Boil water");
  console.log("3. Add the tea bag");
}

console.log("1. Get a cup");
makeTea();
console.log("4. Enjoy!");
```

Let's trace it step by step:

| Step | What JavaScript does | Output |
| --- | --- | --- |
| 1 | Reads the declaration and remembers `makeTea` for later | — |
| 2 | Runs `console.log("1. Get a cup")` | `1. Get a cup` |
| 3 | Sees `makeTea()` → jumps into the body | — |
| 4 | Runs the first line of the body | `2. Boil water` |
| 5 | Runs the second line of the body | `3. Add the tea bag` |
| 6 | End of the body → jumps back to after the call | — |
| 7 | Runs `console.log("4. Enjoy!")` | `4. Enjoy!` |

The function was *written* at the top, but its body ran in the *middle*. A function's code runs **when it is called**, not where it is written.

:::quiz
What does this print, in order?

```js
function sayB() {
  console.log("B");
}

console.log("A");
sayB();
console.log("C");
sayB();
```

- [ ] B A C B
- [x] A B C B
- [ ] A C B B
- [ ] B A C
---
The declaration doesn't print anything. Then the code runs top to bottom: `A`, then the call prints `B`, then `C`, then the second call prints `B` again.
:::

## Functions can hold any code

A function body isn't limited to `console.log`. You can put **anything** you've learned inside it: variables, `if` statements, loops — all of it.

```js run
function drawLine() {
  let line = "";
  for (let i = 0; i < 20; i++) {
    line = line + "-";
  }
  console.log(line);
}

drawLine(); // --------------------
console.log("RECEIPT");
drawLine(); // --------------------
```

Each call starts **fresh**: `line` begins as `""` again every time `drawLine()` runs. (Variables made inside a function belong to that function — you'll explore this properly in [Scope](lesson:scope).)

Here's one with a decision inside:

```js run
function greetByTime() {
  const hour = 14;
  if (hour < 12) {
    console.log("Good morning!");
  } else {
    console.log("Good afternoon!");
  }
}

greetByTime(); // Good afternoon!
```

Notice a limitation: this function can only *ever* check 14 o'clock, because `hour` is fixed inside it. It would be much more useful if we could hand the hour **in** from outside each time we call it. That's exactly what the next lesson is about.

## Naming functions well

Functions **do** things, so their names usually start with a **verb** (an action word). A good name tells you what the function does without reading its body.

| ❌ Unclear name | ✅ Clear name | Why it's better |
| --- | --- | --- |
| `stuff()` | `printReceipt()` | Says exactly what happens |
| `banner()` | `showBanner()` | Starts with a verb |
| `x()` | `calculateTotal()` | Describes the job |
| `Printreceipt()` | `printReceipt()` | Uses camelCase, like variables |

Function names follow the same rules as variable names: letters, digits, `_` and `$`, no spaces, can't start with a digit, and we write them in **camelCase**.

With good names, code starts to read like a story. Even without seeing the function bodies, you can guess what this game does:

```js
startGame();
loadLevel();
spawnEnemies();
playMusic();
```

:::realworld
Real apps are made of **thousands** of small, well-named functions:

- Spotify has functions like `playSong`, `pauseSong` and `skipToNext`.
- WhatsApp has `sendMessage`, `markAsRead` and `startVoiceCall`.
- An online shop has `addToCart`, `applyCoupon` and `checkout`.

And here's a fun fact: you've been **calling a function** since your very first lesson! `console.log(...)` calls a function named `log` that lives inside `console`. Someone else wrote it; you call it with `()`.
:::

## Functions that call other functions

Functions can call other functions. This lets you build **big tasks out of small ones**, like LEGO bricks:

```js run
function drawLine() {
  console.log("--------------------");
}

function printHeader() {
  drawLine();
  console.log("    CAFÉ JS MENU");
  drawLine();
}

function printMenu() {
  printHeader();
  console.log("Coffee ......... $3");
  console.log("Muffin ......... $2");
  drawLine();
}

printMenu();
```

That one call, `printMenu()`, prints the whole menu:

```text
--------------------
    CAFÉ JS MENU
--------------------
Coffee ......... $3
Muffin ......... $2
--------------------
```

How does JavaScript keep track of where it is? `printMenu` calls `printHeader`, which calls `drawLine`. When `drawLine` finishes, JavaScript goes back into `printHeader`. When `printHeader` finishes, it goes back into `printMenu`, exactly where it left off. It's like following a recipe that says *"make the sauce (see page 12)"* — you flip to page 12, make the sauce, then flip back and carry on.

:::deep The call stack
JavaScript keeps a pile of notes called the **call stack**. Each time a function is called, a new note goes on top of the pile saying "I'm inside this function". When the function finishes, its note is removed, and JavaScript continues in the function whose note is now on top.

For `printMenu()` the pile grows to three notes at its tallest: `printMenu` → `printHeader` → `drawLine`. You'll see the call stack in action in [Recursion](lesson:recursion) — and you'll often see it in error messages, where it's called a "stack trace".
:::

:::quiz
What does this print, in order?

```js
function inner() {
  console.log("2");
}

function outer() {
  console.log("1");
  inner();
  console.log("3");
}

outer();
console.log("4");
```

- [ ] 1 3 2 4
- [ ] 2 1 3 4
- [x] 1 2 3 4
- [ ] 4 1 2 3
---
`outer()` prints `1`, then calls `inner()`, which prints `2`. When `inner` finishes, JavaScript returns into `outer` and prints `3`. When `outer` finishes, it returns to the main code and prints `4`.
:::

## Practice time

Time to write your own functions! Each challenge has **tests** that check your code. Write your solution, press **Run tests**, and aim for all green ✅. Stuck? The hints get more helpful one by one.

:::exercise Say it twice
Write a function named `welcome` that prints exactly:

`Welcome to JS Journey!`

Then **call** it two times, so the message appears twice.

```js starter
// 1. Declare a function called welcome


// 2. Call it two times

```

```js solution
function welcome() {
  console.log("Welcome to JS Journey!");
}

welcome();
welcome();
```

```js tests
test("your code prints the message exactly twice", () => {
  const count = $logs.filter((line) => line === "Welcome to JS Journey!").length;
  expect(count).toBe(2);
});
test("welcome is a function", () => {
  expect(typeof welcome).toBe("function");
});
test("calling welcome() prints 'Welcome to JS Journey!'", () => {
  const before = $logs.length;
  welcome();
  expect($logs.length).toBe(before + 1);
  expect($logs[before]).toBe("Welcome to JS Journey!");
});
```

hint: Start with `function welcome() {` and finish the body with `}`.
hint: Inside the body, write `console.log("Welcome to JS Journey!");` — check the spelling and the `!`.
hint: Below the function, call it by writing `welcome();` on two separate lines.
:::

:::exercise Café sign
Build a sign from two functions:

1. `drawStars()` prints a line of exactly 10 stars: `**********`
2. `printSign()` calls `drawStars()`, then prints `OPEN 24/7`, then calls `drawStars()` again.

Finally, call `printSign()` **once**. The output should be:

```text
**********
OPEN 24/7
**********
```

```js starter
function drawStars() {
  // your code here
}

function printSign() {
  // your code here
}

// call printSign here

```

```js solution
function drawStars() {
  console.log("**********");
}

function printSign() {
  drawStars();
  console.log("OPEN 24/7");
  drawStars();
}

printSign();
```

```js tests
test("calling printSign() once prints the sign", () => {
  expect($logs).toEqual(["**********", "OPEN 24/7", "**********"]);
});
test("drawStars() prints exactly 10 stars", () => {
  const before = $logs.length;
  drawStars();
  expect($logs[before]).toBe("**********");
});
test("printSign() uses drawStars() twice instead of copying the stars", () => {
  const calls = $code.match(/drawStars\(\)(?!\s*\{)/g) || [];
  expect(calls.length).toBeGreaterThanOrEqual(2);
});
```

hint: `drawStars` only needs one line: `console.log("**********");`
hint: Inside `printSign`, call the other function by its name with parentheses: `drawStars();`
hint: Don't forget the very last line: `printSign();` — without it, nothing runs!
:::

:::exercise Rocket countdown
Write a function named `countdown` that uses a **loop** to print the numbers `5`, `4`, `3`, `2`, `1` (one per line), and then prints `Liftoff!`.

Call it **once**. The output should be:

```text
5
4
3
2
1
Liftoff!
```

```js starter
function countdown() {
  // use a loop here

}

// call countdown here

```

```js solution
function countdown() {
  for (let i = 5; i >= 1; i--) {
    console.log(i);
  }
  console.log("Liftoff!");
}

countdown();
```

```js tests
test("calling countdown() once prints 5, 4, 3, 2, 1, Liftoff!", () => {
  expect($logs).toEqual(["5", "4", "3", "2", "1", "Liftoff!"]);
});
test("countdown() works again on a second call (it starts fresh)", () => {
  const before = $logs.length;
  countdown();
  expect($logs.slice(before)).toEqual(["5", "4", "3", "2", "1", "Liftoff!"]);
});
test("uses a loop", () => {
  expect($code).toMatch(/for\s*\(|while\s*\(/);
});
```

hint: A `for` loop that counts **down** starts at 5, keeps going while `i >= 1`, and does `i--` each time.
hint: Print `i` inside the loop. Print `"Liftoff!"` **after** the loop's closing `}` (but still inside the function).
hint: Finish with `countdown();` on the last line.
:::

## Recap

:::summary
- A **function** is a named block of code you can run whenever you want: write it once, use it many times.
- Declare a function with `function name() { ... }` — this only *stores* the instructions; nothing runs yet.
- Call (run) a function by writing its name followed by parentheses: `greet();`
- `greet` is the function itself; `greet()` runs it. Forgetting the `()` gives no error — and nothing happens.
- When a function is called, JavaScript jumps into its body, runs it top to bottom, then continues right after the call.
- Name functions with verbs in camelCase: `printReceipt`, `calculateTotal`, `sendMessage`.
- Functions can call other functions, so big tasks can be built from small ones.
- **DRY** (Don't Repeat Yourself): if you're copy-pasting code, it probably wants to be a function.
:::

:::glossary
- **Function**: A named, reusable block of code that runs only when you call it.
- **Function declaration**: Creating a function with the `function` keyword, a name, `()` and a body in `{ }`.
- **Call (invoke)**: To run a function by writing its name followed by `()`.
- **Function body**: The instructions inside a function's curly braces `{ }`.
- **DRY**: Short for "Don't Repeat Yourself" — the habit of keeping repeated code in one place, such as a function.
:::

Next up: [Parameters & arguments](lesson:parameters-arguments) — give your functions inputs, so one function can greet anyone by name or check any hour of the day.
