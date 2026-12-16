---
id: first-code
title: Your First Lines of Code
subtitle: Make the computer talk with console.log
minutes: 15
---

In the last lesson you ran `console.log("Hello, world!")` and the computer answered. Now let's find out exactly **how** that works. `console.log` is the very first tool every JavaScript developer learns — and it's one they keep using every single day of their career, from first lesson to senior engineer.

:::goals
- Understand every part of `console.log("Hello!");`
- Print text, numbers and the results of math
- Print several values at once, and several lines in a row
- Know what the console is, and open the real one in your browser
- Avoid the most common first-code mistakes (capital letters and quotes)
:::

## Meet console.log

Here is the line you ran last time, with a different message:

```js
console.log("Hello!");
```

It looks like a jumble of symbols at first, but every piece has a clear job. Let's take it apart:

| Part | What it means |
| --- | --- |
| `console` | The **console**: a message area where developers see what their program prints. |
| `.` | The dot means "the thing inside". `console.log` = "the `log` command that belongs to `console`". |
| `log` | The command itself: "write a line". |
| `( )` | **Parentheses** hold whatever you hand over to the command. |
| `"Hello!"` | What you want to print. Here it's a piece of text, so it's wrapped in quotes. |
| `;` | A **semicolon** marks the end of the instruction, like a full stop at the end of a sentence. |

So in plain English, `console.log("Hello!");` means: **"Console, please write this line: Hello!"**

:::analogy
Think of the console as a **notebook** that sits next to your program. Whenever your program wants to tell you something, it writes a line in the notebook with `console.log`. The name comes from a **logbook** — like the diary a ship's captain keeps, writing down what happens, one line at a time.
:::

A command that you run with parentheses, like `log( )`, is called a **function**. `console.log` is a ready-made function that every browser (and Node.js) gives you for free, and running it is called **calling** the function. (You'll build your own functions in Module 5. For now, "a command with parentheses" is all you need.)

Press **Run** to try it:

```js run
console.log("Hello!"); // Hello!
console.log("I'm writing JavaScript."); // I'm writing JavaScript.
```

## Printing text: what quotes do

When you want to print **text**, you put it inside quotes. The quotes tell JavaScript: *"This is text. Don't try to understand it — just take it exactly as it is."*

Everything between the quotes is printed **exactly**: letters, spaces, punctuation, even emoji.

```js run
console.log("Pizza is ready! 🍕"); // Pizza is ready! 🍕
console.log("   lots   of   spaces   "); //    lots   of   spaces
console.log("123 Main Street"); // 123 Main Street
```

Programmers have a special name for a piece of text: a **string** (because it's a *string* of characters, like beads on a string). You'll hear this word a lot.

### Single or double quotes?

JavaScript accepts both `"double quotes"` and `'single quotes'`. They work the same way:

```js run
console.log("Double quotes work."); // Double quotes work.
console.log('Single quotes work too.'); // Single quotes work too.
```

In this course we use **double quotes**, which also makes it easy to write words like `"It's"` that contain an apostrophe. The one rule: **the closing quote must match the opening quote.** We'll see what happens when they don't at the end of this lesson.

:::quiz
What does this line print?

```js
console.log("10 + 5");
```

- [ ] 15
- [x] 10 + 5
- [ ] An error
---
Because `10 + 5` is **inside quotes**, it's just text. JavaScript prints it exactly as written and does no math. To get `15`, you'd remove the quotes.
:::

## Printing numbers and math

Numbers are different from text: you write them **without quotes**. And when you write a calculation without quotes, JavaScript **works out the answer first**, then prints the result.

```js run
console.log(42); // 42
console.log(10 + 5); // 15
console.log(10 - 25); // -15
console.log(12 * 3); // 36
console.log(100 / 4); // 25
console.log(7.5 * 2); // 15
```

Here are the math symbols (programmers call them **operators**):

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `+` | add | `10 + 5` | `15` |
| `-` | subtract | `10 - 25` | `-15` |
| `*` | multiply | `12 * 3` | `36` |
| `/` | divide | `100 / 4` | `25` |

Computer keyboards don't have × and ÷ keys, so JavaScript uses `*` (the star, <kbd>Shift</kbd> + <kbd>8</kbd> on most keyboards) for multiply and `/` (the slash) for divide.

Just like in school math, multiplication and division happen **before** addition and subtraction. Use parentheses to change the order:

```js run
console.log(2 + 3 * 4); // 14  (3 * 4 first, then + 2)
console.log((2 + 3) * 4); // 20  (2 + 3 first, then * 4)
```

:::tip
Write big numbers **without commas**: `1000000`, not `1,000,000`. In JavaScript, a comma means "here comes another value" — which you'll see in the next step.
:::

:::quiz
What does this print?

```js
console.log(2 + 3 * 2);
```

- [ ] 10
- [x] 8
- [ ] 2 + 3 * 2
---
There are no quotes, so JavaScript does the math. Multiplication goes first: `3 * 2` is `6`, then `2 + 6` is `8`. To get `10`, you'd write `(2 + 3) * 2`.
:::

## Several values, several lines

### Several values in one line

You can give `console.log` **several values at once** by separating them with **commas**. The console prints them all on one line, with a space between each:

```js run
console.log("Apples:", 5); // Apples: 5
console.log("Hours in a week:", 7 * 24); // Hours in a week: 168
console.log("Red", "green", "blue"); // Red green blue
```

This is super handy for **labelling** a number, so you know what it means when you see it in the console. Notice that the commas are *outside* the quotes. A comma inside quotes is just part of the text.

### Several lines

Each `console.log` prints its own line. When you write several of them, they run **in order, from top to bottom**:

```js run
console.log("Ready..."); // Ready...
console.log("Set..."); // Set...
console.log("Go! 🏁"); // Go! 🏁
```

(The next lesson is all about this top-to-bottom order.)

:::quiz
What does this print?

```js
console.log("Total:", 4 + 4);
```

- [ ] Total:, 4 + 4
- [ ] Total: 4 + 4
- [x] Total: 8
- [ ] Total:8
---
The first value is the text `Total:`. The second value, `4 + 4`, has no quotes, so it's worked out to `8`. The console prints both values with a space between them: `Total: 8`.
:::

## The console: a developer's notebook

In this course, the console appears right under each code example. But every web browser has a real console built in, too. Developers use it all the time to check what their code is doing.

### Open your browser's real console

1. Open any website (or a new tab).
2. Press the shortcut for your browser:
   - **Chrome or Edge** on Windows/Linux: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> (or <kbd>F12</kbd>, then click the **Console** tab)
   - **Chrome or Edge** on Mac: <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>J</kbd>
   - **Firefox**: <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>K</kbd> (Mac: <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>K</kbd>)
   - **Safari**: first turn on the developer features in Safari's settings (Advanced tab), then press <kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>C</kbd>
3. Click next to the `>` sign, type `console.log("Hi from the real console!");` and press <kbd>Enter</kbd>.
4. Now type `365 * 24` (without `console.log`) and press <kbd>Enter</kbd>. The console shows the answer right away — it works like a calculator! (Inside your programs, though, you still need `console.log` to show a value.)

In step 3, you'll see your message appear. You may also see the word `undefined` on the line after it. **That's normal** — the console is telling you that the command didn't hand back any value. You'll learn what `undefined` means in Module 2; for now, ignore it.

:::realworld
Professional developers use `console.log` constantly: to check a value, to see whether a piece of code ran, or to hunt down a bug. Some websites even print messages in their console on purpose. Open the console on **facebook.com** and you'll see a giant red **"Stop!"** — a warning to protect people from scammers.
:::

Because the real console can run any code on the page you're visiting, it's powerful — and that's exactly why scammers try to misuse it.

:::warning Never paste code from strangers
Scammers sometimes tell people: "Paste this code into your browser console to get free stuff!" That code can take over your accounts. **Only run code in the console that you understand or wrote yourself.** (Everything in this course is safe — it runs in a protected sandbox.)
:::

## Using this app's code editors

Every code block with a **Run** button in this course is a real, live editor:

- **Run** — runs the code and shows the output in the console underneath.
- <kbd>Ctrl</kbd> + <kbd>Enter</kbd> — a keyboard shortcut for Run, so you don't need the mouse.
- **Reset** — puts the original example code back, if you've changed it and want to start over.

You can't break anything here. Change numbers, change text, add new lines, delete lines — then run it and see what happens. Experimenting like this is one of the fastest ways to learn.

```js run
console.log("Edit me!"); // Edit me!
console.log(50 + 50); // 100
```

Try it now: in the editor above, change `"Edit me!"` to your favorite food, change `50 + 50` to `50 * 50`, and add a third line that prints your favorite number. Run it. Then press **Reset** to get the original back.

If you ever see red text in the console, don't panic: that's an **error message**. JavaScript is pointing out something it didn't understand, and the app adds a plain-English explanation underneath. You'll learn to read error messages like a pro in the [Errors Are Your Friends](lesson:reading-errors) lesson.

## Two classic first mistakes

Almost every beginner makes these two mistakes in their first week. Now you'll recognize them instantly.

### 1. Capital letters matter

JavaScript is **case-sensitive**: it treats `console` and `Console` as two completely different words. Only the all-lowercase `console.log` exists.

:::mistake Using a capital letter
```js run error
Console.log("Hello!"); // ❌ ReferenceError: Console is not defined
```

```js run
console.log("Hello!"); // ✅ Hello!
```

The same goes for `log`: `console.Log("Hello!")` fails too. Always write `console.log` in lowercase.
:::

### 2. Quotes must match (and must be there)

A string needs an opening quote **and** a matching closing quote. If you mix them up, JavaScript can't tell where your text ends:

```js run error
console.log("Hello!'); // ❌ SyntaxError: the double quote is never closed
```

And if you forget the quotes completely, JavaScript thinks your text is the **name** of something, and complains that it doesn't know that name:

```js run error
console.log(Hello); // ❌ ReferenceError: Hello is not defined
```

Fix both by using matching double quotes: `console.log("Hello!");`

:::warning Watch out for "smart quotes"
Word processors and phone keyboards often turn straight quotes `"` into curly ones `“ ”`. JavaScript doesn't understand curly quotes! If you copy code from a document and get a strange error, check the quotes. Always type code in a code editor, like the ones in this course.
:::

:::quiz
Which line correctly prints the word *Hi*?

- [ ] `Console.log("Hi");`
- [ ] `console.log("Hi');`
- [ ] `console.log(Hi);`
- [x] `console.log("Hi");`
---
Only the last one is all lowercase **and** has matching quotes around the text. `Console` with a capital C doesn't exist, `"Hi'` has mismatched quotes, and `Hi` without quotes is treated as an unknown name.
:::

## Practice time

Time to write code on your own! Press **Run tests** to check your answer. Each green ✅ means one part is right.

:::exercise Weather report
Print these **three lines**, exactly as shown and in this order:

```text
Weather report
Sunny with a light breeze
Have a great day!
```

```js starter
// Print three lines, one console.log for each

```

```js solution
console.log("Weather report");
console.log("Sunny with a light breeze");
console.log("Have a great day!");
```

```js tests
test("first line is: Weather report", () => {
  expect($logs[0]).toBe("Weather report");
});
test("second line is: Sunny with a light breeze", () => {
  expect($logs[1]).toBe("Sunny with a light breeze");
});
test("third line is: Have a great day!", () => {
  expect($logs[2]).toBe("Have a great day!");
});
test("prints exactly three lines", () => {
  expect($logs).toHaveLength(3);
});
```

hint: You need three separate `console.log( )` lines.
hint: Each message is text, so it goes inside double quotes: `console.log("Weather report");`
hint: Check capital letters and the `!` at the end of the last line.
:::

:::exercise Calculator time
Let JavaScript do the math! Print the answers to these three calculations, one per line, in this order:

1. 23 × 7
2. 1000 − 1
3. 144 ÷ 12

Don't work out the answers yourself — write the calculations in your code and let JavaScript calculate them. The console should show `161`, `999` and `12`.

```js starter
// 1. 23 times 7

// 2. 1000 minus 1

// 3. 144 divided by 12

```

```js solution
console.log(23 * 7);
console.log(1000 - 1);
console.log(144 / 12);
```

```js tests
test("prints 161, 999 and 12 in that order", () => {
  expect($logs).toEqual(["161", "999", "12"]);
});
test("calculates 23 * 7 in the code", () => {
  expect($code).toMatch(/23\s*\*\s*7/);
});
test("calculates 1000 - 1 in the code", () => {
  expect($code).toMatch(/1000\s*-\s*1/);
});
test("calculates 144 / 12 in the code", () => {
  expect($code).toMatch(/144\s*\/\s*12/);
});
```

hint: Use `*` for ×, `-` for −, and `/` for ÷.
hint: Don't put quotes around the calculation, or JavaScript will print it as text instead of working it out.
hint: The first line is `console.log(23 * 7);`
:::

:::exercise A tiny receipt
Print a receipt with these three lines:

```text
Coffee: 3
Cake: 4
Total: 7
```

Rules:

- In each line, print the **label** (like `"Coffee:"`) and the **number** as two separate values, with a comma between them.
- For the last line, don't type `7` — let JavaScript calculate `3 + 4`.

```js starter
// Coffee: 3

// Cake: 4

// Total: (let JavaScript add the two prices)

```

```js solution
console.log("Coffee:", 3);
console.log("Cake:", 4);
console.log("Total:", 3 + 4);
```

```js tests
test("prints the three receipt lines in order", () => {
  expect($logs).toEqual(["Coffee: 3", "Cake: 4", "Total: 7"]);
});
test("calculates the total with 3 + 4", () => {
  expect($code).toMatch(/3\s*\+\s*4/);
});
test("prints the label and the number as separate values (with a comma)", () => {
  expect($code).toMatch(/"Total:"\s*,/);
});
```

hint: Two values in one `console.log` are separated by a comma: `console.log("Coffee:", 3);`
hint: The console adds the space between the values for you, so don't add an extra one inside the quotes.
hint: The last line is `console.log("Total:", 3 + 4);`
:::

## Recap

You can now make JavaScript print anything you like — text, numbers and calculations. That's a real superpower for the rest of the course. 💪

:::summary
- `console.log(value);` prints a value in the console. The parentheses hold what you want to print.
- Text (a **string**) goes inside quotes: `console.log("Hi!");`. Everything inside the quotes is printed exactly as written.
- Numbers and math go **without** quotes, and JavaScript calculates first: `console.log(12 * 3);` prints `36`.
- The math operators are `+` (add), `-` (subtract), `*` (multiply) and `/` (divide). Multiplication and division happen before addition and subtraction; parentheses change the order.
- Separate several values with commas to print them on one line: `console.log("Total:", 4 + 4);` prints `Total: 8`.
- JavaScript is **case-sensitive** (`Console.log` doesn't exist), and quotes must match (`"Hi"` ✅, `"Hi'` ❌).
- Open your browser's real console with <kbd>F12</kbd> or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> (<kbd>Cmd</kbd> + <kbd>Option</kbd> + <kbd>J</kbd> on Mac).
:::

:::glossary
- **Console**: A panel where a program's messages appear. Developers use it to see output and check what their code is doing.
- **console.log**: A ready-made command, available in every browser and in Node.js, that prints values in the console.
- **String**: A piece of text in a program, written inside quotes, like `"Hello"`.
- **Function**: A named command that you run (call) by writing parentheses after its name, like `console.log( )`.
- **Operator**: A symbol that does something with values, like `+` (add) or `*` (multiply).
- **Case-sensitive**: Treating capital and lowercase letters as different, so `Console` and `console` are not the same word.
:::

Next up: [How Code Runs](lesson:how-code-runs) — the order the computer follows your instructions in, plus semicolons and comments.
