---
id: loop-patterns
title: Classic Loop Patterns
subtitle: The handful of loop recipes that solve most problems
minutes: 25
---

Here's a secret that experienced programmers know: most loops you'll ever write follow just a **handful of patterns**. How many unread messages? That's a *counter*. What's the cart total? An *accumulator*. What's the highest score? *Max*. Does the password contain a digit? A *flag*. Once you can recognize these patterns, a new problem stops being a blank page — you pick the right recipe and adapt it. This lesson collects them all, shows you how to trace any loop on paper, and ends with a famous interview puzzle: **FizzBuzz**.

:::goals
- Recognize and use the counter, accumulator and string-builder patterns
- Find the biggest and smallest value with a loop
- Use a flag variable to remember "did it happen?"
- Reverse a string
- Trace any loop on paper — and solve FizzBuzz
:::

## Patterns: recipes for loops

:::analogy
A chef doesn't learn ten thousand separate dishes. They learn a few basic **techniques** — chopping, stirring, frying, boiling — and combine them to cook almost anything. When they see a new recipe, they think: *"Ah, this is chopping, then frying."*

Loop patterns are your techniques. Facing a new problem, you'll think: *"Ah, this is a counter inside a loop over a string."*
:::

Almost every pattern has the same three-part shape:

```js
let result = startingValue; // 1. BEFORE the loop: set up a variable for the answer

for (let i = 0; i < text.length; i++) {
  // 2. INSIDE the loop: update the result (often inside an if)
}

console.log(result); // 3. AFTER the loop: use the answer
```

The patterns differ only in the **starting value** and **how the result is updated**:

| Pattern | Start with | Inside the loop | Answers questions like… |
| --- | --- | --- | --- |
| Counter | `let count = 0;` | `count++` (when something matches) | "How many…?" |
| Accumulator | `let total = 0;` (or `1` to multiply) | `total += value` | "What's the total…?" |
| String builder | `let result = "";` | `result += character` | "Build, reverse or clean up text" |
| Max / min | the **first** value | replace it when a bigger/smaller one appears | "What's the biggest / smallest…?" |
| Flag | `let found = false;` | `found = true` (often + `break`) | "Is there any…?" |

## Counting and adding up

You've already used the first two patterns. Let's look at them side by side.

The **counter** answers *"how many?"* It starts at `0` and goes up by 1 each time something matches:

```js run
let evenCount = 0;

for (let n = 1; n <= 20; n++) {
  if (n % 2 === 0) {
    evenCount++;
  }
}

console.log(`Even numbers from 1 to 20: ${evenCount}`); // Even numbers from 1 to 20: 10
```

The **accumulator** combines many values into one. For a sum, start at `0` and add. For a **product** (multiplying), start at `1` and multiply. Here's 5 × 4 × 3 × 2 × 1, which mathematicians call "5 factorial" and write as `5!`:

```js run
const n = 5;
let product = 1;

for (let i = 1; i <= n; i++) {
  product *= i;
}

console.log(`${n}! = ${product}`); // 5! = 120
```

Why start at `1`? If `product` started at `0`, every multiplication would give `0` again — `0 * 1 * 2 * 3…` is always `0`. The starting value must be something that **doesn't change** the result: `0` for adding (because `x + 0 = x`), and `1` for multiplying (because `x * 1 = x`).

Combine a total with a count and you get an **average**. Since you haven't learned lists yet, here five customers' star ratings (1 to 5) are stored as a string of digits:

```js run
const ratings = "45354"; // five customers, 1–5 stars each
let total = 0;

for (let i = 0; i < ratings.length; i++) {
  total += Number(ratings[i]); // "4" → 4, so we add numbers, not text
}

const average = total / ratings.length;
console.log(`Average rating: ${average}`); // Average rating: 4.2
```

In the Arrays module you'll store values like these in a real list — and use exactly the same patterns.

:::quiz
You want to multiply together all the numbers from 1 to 4. What should `result` start as?

```js
let result = ???;
for (let i = 1; i <= 4; i++) {
  result *= i;
}
```

- [ ] `0`
- [x] `1`
- [ ] `""`
- [ ] `4`
---
For multiplying, start at `1`, because multiplying by 1 changes nothing: `1 * 1 * 2 * 3 * 4 = 24`. Starting at `0` would give `0` no matter what, and starting at `4` would give `96`.
:::

## Building a string

The **string builder** starts with an empty string `""` and adds a piece on every pass:

```js run
let sequence = "";

for (let i = 1; i <= 5; i++) {
  sequence += i;
  if (i < 5) {
    sequence += ", ";
  }
}

console.log(sequence); // 1, 2, 3, 4, 5
```

`sequence += i` adds a number to a string, and `+` with a string always glues text together. The `if (i < 5)` adds a comma after every number **except the last** — otherwise you'd end up with `1, 2, 3, 4, 5, ` with an ugly comma at the end.

### Reversing a string

A classic! Walk through the string **backwards** — from the last index down to `0` — and add each character to a new string:

```js run
const word = "stressed";
let reversed = "";

for (let i = word.length - 1; i >= 0; i--) {
  reversed += word[i];
}

console.log(reversed); // desserts
```

Here's the trace for a shorter word, `"cat"` (length 3, so the last index is 2):

| `i` | `word[i]` | `reversed` after this pass |
| --- | --- | --- |
| `2` | `"t"` | `"t"` |
| `1` | `"a"` | `"ta"` |
| `0` | `"c"` | `"tac"` |
| `-1` | — | *`-1 >= 0` is false → loop ends* |

There's another way: loop **forwards**, but put each character in **front** of the result: `reversed = word[i] + reversed;`. Both give the same answer.

:::realworld
Apps build strings in loops all the time. Here's how a payment page hides most of a card number:

```js run
const cardNumber = "1234567812345678";
let masked = "";

for (let i = 0; i < cardNumber.length; i++) {
  if (i < cardNumber.length - 4) {
    masked += "*";
  } else {
    masked += cardNumber[i];
  }
}

console.log(masked); // ************5678
```

The same pattern turns a blog title like *My First Post* into a web address like `my-first-post`, or builds a line of text to save in a spreadsheet file.
:::

## Finding the biggest and smallest

To find the **maximum** (biggest value), keep a variable holding *the biggest one seen so far*. Look at each value: if it's bigger than the current record, it becomes the new record.

:::analogy
Think of the game *king of the hill*. The first player stands on the hill. Each new challenger fights the current king: if the challenger is stronger, they become the new king; if not, the king stays. When everyone has had a turn, whoever is standing on the hill is the strongest of all.
:::

The important detail: start with the **first value** as the king, then loop from the **second** one (index `1`):

```js run
const ratings = "4253514";
let highest = Number(ratings[0]);
let lowest = Number(ratings[0]);

for (let i = 1; i < ratings.length; i++) {
  const rating = Number(ratings[i]);
  if (rating > highest) {
    highest = rating;
  }
  if (rating < lowest) {
    lowest = rating;
  }
}

console.log(`Highest: ${highest}, lowest: ${lowest}`); // Highest: 5, lowest: 1
```

Why can `rating` be a `const` when it holds a different value on every pass? Because the loop's `{ }` block starts fresh each pass, so each pass creates a **brand-new** `rating` — no `const` is ever given a second value. (`highest` and `lowest` *do* get new values, so they need `let`.)

Here's how `highest` changes:

| `i` | `rating` | `rating > highest`? | `highest` after |
| --- | --- | --- | --- |
| start | — | — | `4` |
| `1` | `2` | no | `4` |
| `2` | `5` | **yes** | `5` |
| `3` | `3` | no | `5` |
| `4` | `5` | no (equal isn't bigger) | `5` |
| `5` | `1` | no | `5` |
| `6` | `4` | no | `5` |

:::mistake Starting max or min at 0
It's tempting to write `let highest = 0;` — and it works for these ratings. But imagine Antarctic temperatures of `-12`, `-5` and `-20`. None of them is bigger than `0`, so `highest` stays `0` — a temperature that **isn't even in the data**! The same goes for `let lowest = 0;` with values that are all positive. Starting with the **first value** is always safe, because it's a real value from the data.
:::

:::quiz
With `ratings = "4253514"`, what would `lowest` end up as if the code started with `let lowest = 0;`?

- [ ] 1
- [x] 0
- [ ] 4
---
No rating is smaller than `0`, so `rating < lowest` is never true, and `lowest` stays `0` — but nobody gave a 0-star rating! That's why max/min should start with the first real value, `Number(ratings[0])`.
:::

## The flag: did it happen?

Sometimes you don't need a count — you only need to know **yes or no**: *Does the password contain a digit? Is there any out-of-stock item?* For that, use a **flag**: a boolean that starts as `false` and is switched to `true` the moment you find what you're looking for.

```js run
const password = "sunny7day";
let hasDigit = false;

for (let i = 0; i < password.length; i++) {
  const char = password[i];
  if (char >= "0" && char <= "9") {
    hasDigit = true;
    break; // one digit is enough — stop looking
  }
}

console.log(`Contains a digit: ${hasDigit}`); // Contains a digit: true
```

How does `char >= "0" && char <= "9"` find digits? Remember from [Comparing Values](lesson:comparison-operators) that text is compared using character codes. The digits `"0"` to `"9"` sit next to each other in that order, so a single character "between" them is a digit.

Think of the little flag on an old-fashioned mailbox: once it's raised to say "there's mail", it **stays up**. Your flag works the same way — once it's `true`, nothing should lower it again.

:::mistake Resetting the flag in an else
```js run
const password = "sunny7day";
let hasDigit = false;

for (let i = 0; i < password.length; i++) {
  const char = password[i];
  if (char >= "0" && char <= "9") {
    hasDigit = true;
  } else {
    hasDigit = false; // ❌ "forgets" the digit we already found
  }
}

console.log(hasDigit); // false ❌
```

The `7` sets the flag to `true` — but the very next letter sets it back to `false`. In the end, the flag only describes the **last** character. A flag should only ever be switched **one way**.
:::

Sometimes a flag starts as `true`, and you look for something that proves it wrong. A **prime number** is a whole number greater than 1 that divides evenly only by 1 and itself. To check one, assume it's prime, then search for a divisor that proves otherwise:

```js run
const number = 29;
let isPrime = number > 1; // assume prime (if it's bigger than 1)

for (let divisor = 2; divisor < number; divisor++) {
  if (number % divisor === 0) {
    isPrime = false; // found a divisor — not prime!
    break;
  }
}

console.log(`${number} is prime: ${isPrime}`); // 29 is prime: true
```

:::try
Change `number` to `21`, then `97`, then `1`. Which ones are prime? For `21`, which divisor breaks the loop?
:::

## How to trace a loop on paper

When a loop doesn't do what you expect, don't guess — **trace** it. Here's the method professionals use:

1. Draw a table with **one column per variable** (and one for the condition, if it helps).
2. Write the **starting values** in the first row.
3. For each pass: check the condition, then go through the body **line by line**, writing the new values in a new row.
4. When the condition is `false`, stop. The last row holds the final values.

Let's trace a loop that separates letters from digits:

```js run
const text = "a1b2";
let letters = "";
let digitCount = 0;

for (let i = 0; i < text.length; i++) {
  if (text[i] >= "0" && text[i] <= "9") {
    digitCount++;
  } else {
    letters += text[i];
  }
}

console.log(letters, digitCount); // ab 2
```

| `i` | `i < 4`? | `text[i]` | Digit? | `letters` | `digitCount` |
| --- | --- | --- | --- | --- | --- |
| start | | | | `""` | `0` |
| `0` | yes | `"a"` | no | `"a"` | `0` |
| `1` | yes | `"1"` | yes | `"a"` | `1` |
| `2` | yes | `"b"` | no | `"ab"` | `1` |
| `3` | yes | `"2"` | yes | `"ab"` | `2` |
| `4` | **no** | | | *loop ends* | |

:::tip Let the computer trace for you
Add a `console.log` as the **last line inside** the loop to print every variable on every pass:

```js
console.log(`i=${i} letters=${letters} digitCount=${digitCount}`);
```

You'll see the whole trace table appear in the console. Remove the line once the bug is fixed. You'll learn many more debugging tricks in the [Debugging](lesson:debugging) lesson.
:::

:::quiz
Trace this loop. What is `x` at the end?

```js
let x = 1;
for (let i = 1; i <= 3; i++) {
  x = x * 2 + i;
}
```

- [ ] 8
- [ ] 13
- [x] 19
- [ ] 14
---
Pass 1: `x = 1 * 2 + 1 = 3`. Pass 2: `x = 3 * 2 + 2 = 8`. Pass 3: `x = 8 * 2 + 3 = 19`. Then `4 <= 3` is false and the loop ends. A trace table makes this easy: one row per pass, one column for `i` and one for `x`.
:::

## Capstone: FizzBuzz

**FizzBuzz** is probably the most famous little programming puzzle in the world. Companies have used it in job interviews for years as a quick check that someone can really write a loop with conditions. Here are the rules — for every number from 1 to 15:

- If the number divides evenly by **both 3 and 5**, print `"FizzBuzz"`.
- Otherwise, if it divides evenly by **3**, print `"Fizz"`.
- Otherwise, if it divides evenly by **5**, print `"Buzz"`.
- Otherwise, print the **number** itself.

So the output should be:

```text
1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, FizzBuzz
```

(each on its own line). Before writing code, pros plan the solution in plain words. This kind of plan, written in "almost code", is called **pseudocode**:

```text
for each number from 1 to 15:
  if it divides by 3 AND by 5  → print "FizzBuzz"
  else if it divides by 3      → print "Fizz"
  else if it divides by 5      → print "Buzz"
  else                         → print the number
```

Now look at this attempt. It *almost* works. Run it and compare the last line with the expected output:

```js run
for (let i = 1; i <= 15; i++) {
  if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else if (i % 3 === 0 && i % 5 === 0) {
    console.log("FizzBuzz");
  } else {
    console.log(i);
  }
}
```

:::quiz
In the attempt above, what is printed for `15` — and why?

- [ ] `"FizzBuzz"`, because 15 divides by both 3 and 5
- [x] `"Fizz"`, because the `i % 3 === 0` check comes first and wins
- [ ] `15`, because none of the conditions match
- [ ] `"Buzz"`, because 15 ends in a 5
---
In an `else if` chain, the **first** true condition wins (remember the grade calculator in [if, else if, else](lesson:if-else)). `15 % 3 === 0` is true, so `"Fizz"` is printed and the `FizzBuzz` check is never reached. The most specific check — "both 3 and 5" — has to come **first**. You'll fix this in the practice step!
:::

## Practice time

Three patterns, three challenges — finishing with FizzBuzz. You've got this!

:::exercise Reverse it
Reverse the text in `word` using a loop, and store the result in a variable called `reversed`. Then print `reversed`.

For `"stressed"`, `reversed` should be `"desserts"`.

```js starter
const word = "stressed";

// 1. Create reversed (an empty string)

// 2. Loop backwards over word, adding each character to reversed


// 3. Print reversed

```

```js solution
const word = "stressed";

let reversed = "";

for (let i = word.length - 1; i >= 0; i--) {
  reversed += word[i];
}

console.log(reversed);
```

```js tests
test("reverses \"stressed\" into \"desserts\"", () => {
  expect(reversed).toBe("desserts");
});
test("prints \"desserts\"", () => {
  expect($logs).toContain("desserts");
});
test("uses a loop", () => {
  expect($code).toMatch(/for\s*\(|while\s*\(/);
});
test("works for other words (we re-run your code with \"abc\" and \"racecar\")", () => {
  const abc = $code.replace(/(let|const)\s+word\s*=\s*[^;\n]*/, "$1 word = \"abc\"");
  const racecar = $code.replace(/(let|const)\s+word\s*=\s*[^;\n]*/, "$1 word = \"racecar\"");
  expect(new Function("console", abc + "\nreturn reversed;")({ log() {} })).toBe("cba");
  expect(new Function("console", racecar + "\nreturn reversed;")({ log() {} })).toBe("racecar");
});
test("a single letter stays the same (we re-run your code with \"a\")", () => {
  const code = $code.replace(/(let|const)\s+word\s*=\s*[^;\n]*/, "$1 word = \"a\"");
  expect(new Function("console", code + "\nreturn reversed;")({ log() {} })).toBe("a");
});
```

hint: Start with `let reversed = "";`
hint: The last index is `word.length - 1`. Loop down to `0`: `for (let i = word.length - 1; i >= 0; i--)`
hint: Inside the loop: `reversed += word[i];`
:::

:::exercise Best and worst rating
Each digit in `ratings` is one customer's rating, from 0 to 9. Find the best and the worst:

1. Create `highest` and `lowest` with `let`, both starting at the **first** rating (as a number).
2. Loop over the remaining ratings. Update `highest` when you find a bigger rating, and `lowest` when you find a smaller one.
3. Print exactly: `Ratings range from 1 to 5`

```js starter
const ratings = "3415243";

// 1. Create highest and lowest (start with the first rating)

// 2. Loop over the other ratings and update them


// 3. Print "Ratings range from ... to ..."

```

```js solution
const ratings = "3415243";

let highest = Number(ratings[0]);
let lowest = Number(ratings[0]);

for (let i = 1; i < ratings.length; i++) {
  const rating = Number(ratings[i]);
  if (rating > highest) {
    highest = rating;
  }
  if (rating < lowest) {
    lowest = rating;
  }
}

console.log(`Ratings range from ${lowest} to ${highest}`);
```

```js tests
test("highest is 5", () => {
  expect(highest).toBe(5);
});
test("lowest is 1", () => {
  expect(lowest).toBe(1);
});
test("highest and lowest are numbers, not text", () => {
  expect(typeof highest).toBe("number");
  expect(typeof lowest).toBe("number");
});
test("prints \"Ratings range from 1 to 5\"", () => {
  expect($logs).toContain("Ratings range from 1 to 5");
});
test("works when every rating is the same (we re-run your code with \"777\")", () => {
  const code = $code.replace(/(let|const)\s+ratings\s*=\s*[^;\n]*/, "$1 ratings = \"777\"");
  expect(new Function("console", code + "\nreturn [highest, lowest];")({ log() {} })).toEqual([7, 7]);
});
test("finds a 0 and a 9 (we re-run your code with \"40928\")", () => {
  const code = $code.replace(/(let|const)\s+ratings\s*=\s*[^;\n]*/, "$1 ratings = \"40928\"");
  expect(new Function("console", code + "\nreturn [highest, lowest];")({ log() {} })).toEqual([9, 0]);
});
```

hint: Turn a digit character into a number with `Number(...)`: `let highest = Number(ratings[0]);`
hint: Loop from index `1`: `for (let i = 1; i < ratings.length; i++)`, and get `const rating = Number(ratings[i]);`
hint: Use two separate `if`s: `if (rating > highest) { highest = rating; }` and the same idea with `<` for `lowest`.
:::

:::exercise FizzBuzz
Time for the capstone! For every number from `1` to `limit`, print **one line**:

- `"FizzBuzz"` if the number divides evenly by both 3 and 5
- `"Fizz"` if it divides evenly by 3
- `"Buzz"` if it divides evenly by 5
- otherwise, the number itself

With `limit = 15`, the output is: `1`, `2`, `Fizz`, `4`, `Buzz`, `Fizz`, `7`, `8`, `Fizz`, `Buzz`, `11`, `Fizz`, `13`, `14`, `FizzBuzz` — each on its own line.

```js starter
const limit = 15;

// Loop from 1 to limit and print Fizz, Buzz, FizzBuzz or the number

```

```js solution
const limit = 15;

for (let i = 1; i <= limit; i++) {
  if (i % 3 === 0 && i % 5 === 0) {
    console.log("FizzBuzz");
  } else if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(i);
  }
}
```

```js tests
test("prints the right 15 lines", () => {
  expect($logs).toEqual(["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]);
});
test("uses a loop", () => {
  expect($code).toMatch(/for\s*\(|while\s*\(/);
});
test("works for a smaller limit (we re-run your code with limit = 5)", () => {
  const code = $code.replace(/(let|const)\s+limit\s*=\s*[^;\n]*/, "$1 limit = 5");
  const lines = [];
  new Function("console", code)({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(lines).toEqual(["1", "2", "Fizz", "4", "Buzz"]);
});
test("30 is FizzBuzz too (we re-run your code with limit = 30)", () => {
  const code = $code.replace(/(let|const)\s+limit\s*=\s*[^;\n]*/, "$1 limit = 30");
  const lines = [];
  new Function("console", code)({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(lines).toHaveLength(30);
  expect(lines[29]).toBe("FizzBuzz");
  expect(lines[26]).toBe("Fizz");
  expect(lines[24]).toBe("Buzz");
});
```

hint: Follow the pseudocode from the lesson: a `for` loop from `1` to `limit`, with an `if` / `else if` / `else` chain inside.
hint: "Divides evenly by 3" is `i % 3 === 0`. The "both" check is `i % 3 === 0 && i % 5 === 0`.
hint: The "both" check must come **first** in the chain, before the separate 3 and 5 checks.
:::

## Recap

:::summary
- Most loops follow a pattern: set up a result **before** the loop, update it **inside**, use it **after**.
- **Counter:** `let count = 0;` then `count++` when something matches — answers "how many?".
- **Accumulator:** start at `0` to add (`total += x`) or at `1` to multiply (`product *= x`).
- **String builder:** start with `""` and add pieces with `+=`; reverse a string by looping from `text.length - 1` down to `0`.
- **Max / min:** start with the **first** value (never `0`) and replace it when a bigger/smaller value appears.
- **Flag:** `let found = false;` then `found = true` (often with `break`) — and never set it back inside the loop.
- To **trace** a loop, make a table with one column per variable and one row per pass.
- FizzBuzz: check the most specific condition (`i % 3 === 0 && i % 5 === 0`) **first**.
:::

:::glossary
- **Loop pattern**: A common, reusable way of using a loop to solve a type of problem, like counting or finding the maximum.
- **Counter**: A variable that starts at 0 and goes up by one each time something happens, to count it.
- **Maximum / minimum**: The biggest / smallest value in a group of values.
- **Tracing**: Following code step by step by hand, writing down how each variable changes, to understand or debug it.
- **Pseudocode**: A plan for a program written in plain words that look a bit like code, used before writing the real code.
- **Prime number**: A whole number greater than 1 that divides evenly only by 1 and by itself, like 2, 3, 5, 7, 11 or 29.
:::

You've finished the **Loops** module — your code can now repeat, search, count, build and decide. That's a huge milestone! 🎉

Next up: [What is a function?](lesson:functions-intro) — package your code into reusable, named machines you can run whenever you like.
