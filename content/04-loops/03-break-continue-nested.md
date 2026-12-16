---
id: break-continue-nested
title: break, continue & Nested Loops
subtitle: Stop early, skip ahead, and loop inside loops
minutes: 22
---

Loops don't always need to run from start to finish. If you're searching for something and find it halfway through, why keep going? If one item should be ignored, why not skip it? And many things in the real world come in **rows and columns** — a cinema's seats, a chessboard, a calendar, the pixels of a photo — and those need a loop *inside* a loop. In this lesson you'll learn all three tools: `break`, `continue` and nested loops.

:::goals
- Stop a loop early with `break`
- Skip a single pass with `continue`
- Write nested loops for rows and columns (tables, grids, patterns)
- Trace nested loops with a trace table
- Know which loop `break` and `continue` affect when loops are nested
:::

## Stopping early with break

`break` means **"stop this loop right now"**. JavaScript jumps straight out of the loop and continues with the first line after it. You'll usually put it inside an `if`, so the loop stops when something specific happens.

:::analogy
You're looking for your keys in a chest of drawers. You open the first drawer — no keys. Second drawer — no keys. Third drawer — **keys!** Do you keep opening the other drawers? Of course not. You stop searching the moment you find them.

That's `break`: as soon as you've found what you need, stop the loop.
:::

Let's find the first number from 50 upwards that divides evenly by 7:

```js run
let found = 0;

for (let n = 50; n <= 100; n++) {
  if (n % 7 === 0) {
    found = n;
    break;
  }
}

console.log(`First multiple of 7 from 50: ${found}`); // First multiple of 7 from 50: 56
```

| `n` | `n % 7` | Divides evenly? |
| --- | --- | --- |
| `50` | `1` | no — keep going |
| `51` | `2` | no — keep going |
| … | … | … |
| `55` | `6` | no — keep going |
| `56` | `0` | **yes** → `found = 56`, then `break` |

The loop *could* have run all the way to 100, but it stopped after 7 passes. Less work, same answer.

### while (true) with break

Sometimes it's clearest to write a loop that "runs forever" and use `break` as the only way out:

```js run
let number = 1;

while (true) {
  if (number * number > 200) {
    break;
  }
  number++;
}

console.log(`${number} is the first number whose square is over 200.`);
// 15 is the first number whose square is over 200.
```

`while (true)` never stops by itself, so the `break` inside is essential. Use this pattern only when the stopping point is easiest to express in the middle of the loop — and always double-check that the `break` will really be reached.

:::quiz
What does this print?

```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) {
    break;
  }
  console.log(i);
}
```

- [x] 1, 2
- [ ] 1, 2, 3
- [ ] 1, 2, 4, 5
- [ ] 3
---
On passes 1 and 2, the `if` is `false`, so the numbers print. When `i` is `3`, `break` ends the loop **before** the `console.log` runs — so `3`, `4` and `5` never print.
:::

## Skipping with continue

`continue` means **"skip the rest of this pass, and go on to the next one"**. The loop doesn't stop — it just jumps ahead.

Think of a music playlist. When a song you don't like comes on, you press **skip**: the music doesn't stop, it moves straight on to the next song. That's `continue`. Turning the music off completely would be `break`.

```js run
for (let i = 1; i <= 10; i++) {
  if (i % 3 === 0) {
    continue; // skip multiples of 3
  }
  console.log(i);
}
// 1
// 2
// 4
// 5
// 7
// 8
// 10
```

When `i` is `3`, `6` or `9`, `continue` skips the `console.log` below it. In a `for` loop, `continue` jumps to the **update** (`i++`), then the check, then the next pass.

A common use is ignoring things you don't want to count, like spaces:

```js run
const message = "see you soon";
let letterCount = 0;

for (let i = 0; i < message.length; i++) {
  if (message[i] === " ") {
    continue;
  }
  letterCount++;
}

console.log(letterCount); // 10
```

You could also write `if (message[i] !== " ") { letterCount++; }` — both are fine. `continue` really shines when the rest of the loop body is long: one early "skip this one" check keeps you from wrapping everything in a big `if`.

:::mistake continue in a while loop, before the update
In a `while` loop, the update is a normal line in the body. If `continue` jumps over it, the counter never changes:

```js
let i = 0;

while (i < 5) {
  if (i === 2) {
    continue; // ❌ jumps back to the check — i++ below never runs!
  }
  console.log(i);
  i++;
}
```

When `i` reaches `2`, it skips `i++` and checks `2 < 5` again… forever. Fix: update **before** the `continue`, or use a `for` loop, whose update can't be skipped.
:::

:::quiz
What does this print?

```js
for (let i = 1; i <= 4; i++) {
  if (i === 2) {
    continue;
  }
  console.log(i);
}
```

- [ ] 1
- [ ] 2
- [x] 1, 3, 4
- [ ] 1, 2, 3, 4
---
`continue` only skips the pass where `i` is `2` — the loop carries on with `3` and `4`. If it had been `break`, only `1` would have printed.
:::

## Loops inside loops

You can put a loop inside the body of another loop. This is called a **nested loop**. The **inner** loop runs completely — from start to finish — for **every single pass** of the **outer** loop.

:::analogy
Think of a clock. The minute hand goes all the way around (60 minutes) for every single step of the hour hand. The hour hand is the **outer** loop; the minute hand is the **inner** loop. After 12 hours, the minute hand has gone around 12 times: 12 × 60 = 720 minutes.
:::

Here's a cinema with 3 rows of 4 seats. We build one line of text per row:

```js run
for (let row = 1; row <= 3; row++) {
  let line = "";

  for (let seat = 1; seat <= 4; seat++) {
    line += `R${row}S${seat} `;
  }

  console.log(line);
}
// R1S1 R1S2 R1S3 R1S4
// R2S1 R2S2 R2S3 R2S4
// R3S1 R3S2 R3S3 R3S4
```

The outer loop runs 3 times. Each time, the inner loop runs 4 times. In total, the inner body runs 3 × 4 = **12 times**. Notice that `line` is created inside the outer loop, so each row starts with a fresh, empty line.

:::realworld
Anything shaped like a grid uses nested loops:
- **Photos** are grids of pixels. A filter on Instagram loops over every row, and inside that, every pixel in the row.
- **Spreadsheets** like Excel or Google Sheets are rows × columns.
- **Board games** — chess (8 × 8), tic-tac-toe (3 × 3), Minesweeper — are grids.
- **Calendars** show weeks (rows) × days (columns).
- **Airline and cinema apps** draw seat maps row by row.
:::

## Tracing nested loops

Nested loops are easier to understand with a trace table. Let's trace a tiny one:

```js run
for (let i = 1; i <= 2; i++) {
  for (let j = 1; j <= 3; j++) {
    console.log(`i=${i}, j=${j}`);
  }
}
// i=1, j=1
// i=1, j=2
// i=1, j=3
// i=2, j=1
// i=2, j=2
// i=2, j=3
```

| Outer pass | `i` | `j` | Prints |
| --- | --- | --- | --- |
| 1 | `1` | `1` | `i=1, j=1` |
| 1 | `1` | `2` | `i=1, j=2` |
| 1 | `1` | `3` | `i=1, j=3` |
| 1 | `1` | `4` | *`j <= 3` is false → inner loop ends; outer loop updates `i`* |
| 2 | `2` | `1` | `i=2, j=1` |
| 2 | `2` | `2` | `i=2, j=2` |
| 2 | `2` | `3` | `i=2, j=3` |
| 2 | `2` | `4` | *inner loop ends; then `i` becomes `3`, and `i <= 2` is false → all done* |

The key thing to notice: **`j` starts again at `1` for every outer pass**, because `let j = 1` runs each time the inner loop begins. Using `i` for the outer counter and `j` for the inner one is a common tradition — but names like `row` and `col` (column) are often clearer.

:::quiz
How many lines does this print?

```js
for (let i = 1; i <= 4; i++) {
  for (let j = 1; j <= 5; j++) {
    console.log("*");
  }
}
```

- [ ] 9
- [x] 20
- [ ] 5
- [ ] 4
---
The inner loop prints 5 lines, and it runs once for each of the 4 outer passes: 4 × 5 = 20. For nested loops, **multiply** the number of passes, don't add them.
:::

## Tables and star patterns

Nested loops are perfect for drawing tables and shapes. Here's a multiplication table:

```js run
const size = 5;

for (let row = 1; row <= size; row++) {
  let line = "";

  for (let col = 1; col <= size; col++) {
    line += `${row * col}\t`;
  }

  console.log(line);
}
```

`\t` is the **tab** character — an escape character like `\n` — which lines the numbers up in neat columns:

```text
1    2    3    4    5
2    4    6    8    10
3    6    9    12   15
4    8    12   16   20
5    10   15   20   25
```

Now a triangle of stars. The trick: the inner loop's limit **depends on the outer loop's counter**. Row 1 gets 1 star, row 2 gets 2 stars, and so on:

```js run
const height = 4;

for (let row = 1; row <= height; row++) {
  let stars = "";

  for (let col = 1; col <= row; col++) {
    stars += "*";
  }

  console.log(stars);
}
// *
// **
// ***
// ****
```

| `row` | Inner loop runs while `col <= row` | `stars` printed |
| --- | --- | --- |
| `1` | `col` = 1 | `*` |
| `2` | `col` = 1, 2 | `**` |
| `3` | `col` = 1, 2, 3 | `***` |
| `4` | `col` = 1, 2, 3, 4 | `****` |

:::try
Can you turn the triangle **upside down**, so it starts with `****` and ends with `*`? (Hint: change only the inner loop's condition — try `col <= height - row + 1`.) Then change `height` to `8`.
:::

## break and continue in nested loops

Here's an important rule: `break` and `continue` only affect the **innermost** loop they are in. A `break` in the inner loop stops the inner loop — but the outer loop carries on:

```js run
for (let row = 1; row <= 3; row++) {
  for (let col = 1; col <= 3; col++) {
    if (col === 2) {
      break; // only leaves the INNER loop
    }
    console.log(`row ${row}, col ${col}`);
  }
}
// row 1, col 1
// row 2, col 1
// row 3, col 1
```

To stop **both** loops, use a **flag** — a boolean variable that remembers "we're done" — and check it in the outer loop. Let's find two numbers from 1 to 9 that multiply to 24 **and** add up to 10:

```js run
let found = false;

for (let a = 1; a <= 9; a++) {
  for (let b = a; b <= 9; b++) {
    if (a * b === 24 && a + b === 10) {
      console.log(`Found them: ${a} and ${b}`);
      found = true;
      break; // leaves the inner loop…
    }
  }
  if (found) {
    break; // …and this leaves the outer loop
  }
}
// Found them: 4 and 6
```

:::deep Labels: another way to break out of both loops
JavaScript also lets you give a loop a **label** and break out of it by name:

```js
outer: for (let a = 1; a <= 9; a++) {
  for (let b = a; b <= 9; b++) {
    if (a * b === 24 && a + b === 10) {
      break outer; // jumps out of the loop labeled "outer"
    }
  }
}
```

Labels work, but they're rare in everyday code, and many developers find a flag variable (or, later, a function with `return`) easier to read.
:::

:::tip Nested loops multiply the work
A loop of 1,000 inside a loop of 1,000 runs its inner body **1,000,000 times**. For small grids that's no problem at all, but with big data it can make an app slow. Using `break` to stop as soon as you have your answer is an easy way to save work.
:::

:::quiz
What does this print?

```js
for (let i = 1; i <= 2; i++) {
  for (let j = 1; j <= 3; j++) {
    if (j === 2) {
      break;
    }
    console.log(i, j);
  }
}
```

- [ ] 1 1
- [x] 1 1, then 2 1
- [ ] 1 1, then 1 3, then 2 1, then 2 3
- [ ] 1 1, 1 2, 2 1, 2 2
---
In each outer pass, the inner loop prints `j = 1`, then hits `break` when `j` is `2`. That `break` only ends the **inner** loop, so the outer loop continues with `i = 2` and the same thing happens again. (With `continue` instead of `break`, the `j = 3` lines would print too.)
:::

## Practice time

Time to stop, skip and nest! Remember: `break` leaves a loop, `continue` skips one pass.

:::exercise First multiple
Find the **first** number from `start` up to `end` (inclusive) that divides evenly by `divisor`.

1. Create `firstMultiple` with `let`, starting at `-1` (meaning "not found yet").
2. Loop from `start` to `end`. When a number divides evenly by `divisor` (the remainder `%` is `0`), store it in `firstMultiple` and **stop the loop** with `break`.
3. Print `firstMultiple`.

With the starting values, `firstMultiple` should be `52` (13 × 4).

```js starter
const start = 40;
const end = 100;
const divisor = 13;

// 1. Create firstMultiple

// 2. Loop from start to end, and break when you find a multiple


// 3. Print firstMultiple

```

```js solution
const start = 40;
const end = 100;
const divisor = 13;

let firstMultiple = -1;

for (let n = start; n <= end; n++) {
  if (n % divisor === 0) {
    firstMultiple = n;
    break;
  }
}

console.log(firstMultiple);
```

```js tests
test("finds 52 as the first multiple of 13 from 40", () => {
  expect(firstMultiple).toBe(52);
});
test("prints 52", () => {
  expect($logs).toContain("52");
});
test("uses break to stop early", () => {
  expect($code).toMatch(/break/);
});
test("finds start itself if it's a multiple (we re-run your code with start = 26)", () => {
  const code = $code.replace(/(let|const)\s+start\s*=\s*[^;\n]*/, "$1 start = 26");
  expect(new Function("console", code + "\nreturn firstMultiple;")({ log() {} })).toBe(26);
});
test("stays -1 when there's no multiple in the range (we re-run your code with divisor = 70, end = 60)", () => {
  const code = $code
    .replace(/(let|const)\s+divisor\s*=\s*[^;\n]*/, "$1 divisor = 70")
    .replace(/(let|const)\s+end\s*=\s*[^;\n]*/, "$1 end = 60");
  expect(new Function("console", code + "\nreturn firstMultiple;")({ log() {} })).toBe(-1);
});
```

hint: The loop header is `for (let n = start; n <= end; n++)`.
hint: "Divides evenly" means `n % divisor === 0`.
hint: Inside the `if`: `firstMultiple = n;` and then `break;`
:::

:::exercise No vowels allowed
Build a new string called `consonants` that contains every character of `phrase` **except** vowels and spaces. Vowels are `a`, `e`, `i`, `o`, `u` — lowercase **or** uppercase.

1. Create `consonants` as an empty string `""`.
2. Loop over `phrase`. If the character is a vowel or a space, skip it with `continue`. Otherwise, add it to `consonants`.
3. Print `consonants`.

For `"loops are fun"`, `consonants` should be `"lpsrfn"`.

```js starter
const phrase = "loops are fun";

// 1. Create consonants

// 2. Loop, skip vowels and spaces with continue, add the rest


// 3. Print consonants

```

```js solution
const phrase = "loops are fun";

let consonants = "";

for (let i = 0; i < phrase.length; i++) {
  const char = phrase[i];
  if ("aeiouAEIOU".includes(char) || char === " ") {
    continue;
  }
  consonants += char;
}

console.log(consonants);
```

```js tests
test("consonants is \"lpsrfn\" for \"loops are fun\"", () => {
  expect(consonants).toBe("lpsrfn");
});
test("prints \"lpsrfn\"", () => {
  expect($logs).toContain("lpsrfn");
});
test("uses continue", () => {
  expect($code).toMatch(/continue/);
});
test("skips uppercase vowels too (we re-run your code with phrase = \"Hello World\")", () => {
  const code = $code.replace(/(let|const)\s+phrase\s*=\s*[^;\n]*/, "$1 phrase = \"Hello World\"");
  expect(new Function("console", code + "\nreturn consonants;")({ log() {} })).toBe("HllWrld");
});
test("works with capital vowels at the start (we re-run your code with phrase = \"Ice Age\")", () => {
  const code = $code.replace(/(let|const)\s+phrase\s*=\s*[^;\n]*/, "$1 phrase = \"Ice Age\"");
  expect(new Function("console", code + "\nreturn consonants;")({ log() {} })).toBe("cg");
});
```

hint: Strings have `.includes()`: `"aeiouAEIOU".includes(char)` is `true` when `char` is a vowel.
hint: Combine the two skip reasons with `||`: a vowel **or** a space → `continue;`
hint: After the `if`, add the character: `consonants += char;`
:::

:::exercise Staircase
Draw a staircase of `#` characters that is `height` steps tall and **lined up on the right**, using nested loops. For `height = 4`, print these 4 lines:

```text
   #
  ##
 ###
####
```

Each line `row` (from 1 to `height`) has `height - row` spaces, followed by `row` hashes.

1. Write an outer loop for the rows. Inside it, start an empty string for the line.
2. Use one inner loop to add the spaces, and a second inner loop to add the `#`s.
3. Print the line at the end of each row.

```js starter
const height = 4;

// Outer loop: one pass per row
// Inner loops: add spaces, then hashes
// Print each line

```

```js solution
const height = 4;

for (let row = 1; row <= height; row++) {
  let line = "";

  for (let i = 1; i <= height - row; i++) {
    line += " ";
  }

  for (let i = 1; i <= row; i++) {
    line += "#";
  }

  console.log(line);
}
```

```js tests
test("prints a staircase 4 steps tall", () => {
  expect($logs).toEqual(["   #", "  ##", " ###", "####"]);
});
test("uses nested for loops", () => {
  expect(($code.match(/for\s*\(/g) || []).length).toBeGreaterThanOrEqual(2);
});
test("works for other heights (we re-run your code with height = 2)", () => {
  const code = $code.replace(/(let|const)\s+height\s*=\s*[^;\n]*/, "$1 height = 2");
  const lines = [];
  new Function("console", code)({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(lines).toEqual([" #", "##"]);
});
test("works for height = 1 (we re-run your code)", () => {
  const code = $code.replace(/(let|const)\s+height\s*=\s*[^;\n]*/, "$1 height = 1");
  const lines = [];
  new Function("console", code)({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(lines).toEqual(["#"]);
});
```

hint: Start like the star triangle: `for (let row = 1; row <= height; row++) { let line = ""; … console.log(line); }`
hint: First inner loop: `for (let i = 1; i <= height - row; i++) { line += " "; }`
hint: Second inner loop: `for (let i = 1; i <= row; i++) { line += "#"; }`
:::

## Recap

:::summary
- `break` stops a loop immediately; the program continues after the loop. Great for "stop when found".
- `continue` skips the rest of the current pass and moves on to the next one.
- `while (true) { … if (done) { break; } … }` is a loop whose only exit is a `break` — make sure it's reachable.
- In a `while` loop, never let `continue` skip the update, or the loop runs forever.
- In a **nested loop**, the inner loop runs completely for every pass of the outer loop: 3 outer × 4 inner = 12 passes.
- The inner loop's limit can depend on the outer counter (`col <= row`) to draw triangles and staircases.
- `break` and `continue` only affect the innermost loop; use a flag like `found` to stop the outer loop too.
:::

:::glossary
- **break**: A keyword that immediately ends the loop (or `switch`) it's in.
- **continue**: A keyword that skips the rest of the current pass of a loop and moves on to the next pass.
- **Nested loop**: A loop placed inside the body of another loop.
- **Outer loop / inner loop**: In nested loops, the outer loop contains the inner one; the inner loop runs fully for each pass of the outer loop.
- **Flag**: A boolean variable used to remember whether something has happened, like `found = true`.
:::

Next up: [Classic loop patterns](lesson:loop-patterns) — the handful of loop "recipes" that solve most problems, plus the famous FizzBuzz.
