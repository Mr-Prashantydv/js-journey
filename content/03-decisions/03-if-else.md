---
id: if-else
title: if, else if, else
subtitle: Teaching your code to choose its own path
minutes: 22
---

Until now, your programs have run every single line, top to bottom, no matter what. Real apps don't work like that. Netflix shows *Continue watching* only **if** you've started a show. Your bank app says *Payment sent* — **or else** *Not enough money*. A game says *Level up!* only **if** you scored enough. In this lesson you'll learn the `if` statement: the tool that lets your code look at a situation and **choose** what to do.

:::goals
- Run code only when a condition is true, with `if`
- Pick between two paths with `else`
- Handle many options with `else if` chains — in the right order
- Write nested `if`s, and flatten them when they get messy
- Avoid the classic `if` bugs (`=` instead of `===`, missing braces)
:::

## Code that makes choices

You make decisions like this all day long: *"**If** it's raining, take an umbrella."* There's a **condition** (is it raining?) and an **action** that only happens when the condition is true.

:::analogy
Think of a fork in a road with a signpost. The signpost asks a yes-or-no question. If the answer is *yes*, you take the left road; if *no*, you take the right road. Either way, the two roads join up again later and you keep walking.

An `if` statement is that signpost. The condition is the question, and each "road" is a group of code lines. After the fork, the program carries on as normal.
:::

Here's the picture for *"if it's hot, remind the user to drink water"*:

```text
            Is temperature > 30?
               /          \
            yes            no
             |              |
   "It's hot! Drink water."  (do nothing)
               \          /
            "Have a nice day!"
```

In the last two lessons you learned to ask questions that give back `true` or `false`. Now you'll **use** those answers.

## Your first if statement

```js run
const temperature = 32;

if (temperature > 30) {
  console.log("It's hot! Drink some water.");
}

console.log("Have a nice day!");
// It's hot! Drink some water.
// Have a nice day!
```

Let's take it apart:

| Part | What it means |
| --- | --- |
| `if` | "I'm about to make a decision." |
| `(temperature > 30)` | The **condition** — a question that gives `true` or `false`. The round brackets are required. |
| `{` … `}` | The **block** — the group of lines that runs only when the condition is `true`. |
| `console.log(...)` inside | The **body** of the `if`. It's indented 2 spaces so humans can see it belongs to the `if`. |

If the condition is `false`, JavaScript **skips the whole block** and continues after the closing `}`. The last line, `"Have a nice day!"`, is outside the block, so it always runs.

Notice there's **no semicolon** after the `}` of a block. Semicolons end single statements; braces already mark where a block ends.

:::try
Change `temperature` to `20` and run the code again. Which line disappears? Then try exactly `30` — is `30 > 30` true?
:::

The condition can be any of the things you've learned: a comparison, a combination with `&&` / `||`, or a boolean variable:

```js run
const isMember = true;
const cartTotal = 75;

if (isMember && cartTotal >= 50) {
  console.log("You get free express delivery! 🚚");
}
```

When the variable already holds a boolean, write `if (isMember)` — not `if (isMember === true)`. It already *is* the yes-or-no answer.

:::quiz
What does this print?

```js
const battery = 25;

if (battery < 20) {
  console.log("Low battery!");
}
console.log("Battery check done.");
```

- [ ] Low battery!
- [x] Battery check done.
- [ ] Both lines
- [ ] Nothing
---
`25 < 20` is `false`, so the block with `"Low battery!"` is skipped. The last line is **outside** the `if` block, so it runs no matter what.
:::

## else: the other path

Often you want to do one thing if the condition is true, and **something else** if it's false. That's what `else` is for:

```js run
const isLoggedIn = false;

if (isLoggedIn) {
  console.log("Welcome back!");
} else {
  console.log("Please log in.");
}
// Please log in.
```

With `if` / `else`, **exactly one** of the two blocks runs — never both, never neither. `else` has no condition of its own: it simply means "in every other case".

### Choosing a value with if/else

A very common job is to **set a variable** differently depending on a condition. Create the variable with `let` **before** the `if`, then give it a value inside each block:

```js run
const hour = 9;
let greeting;

if (hour < 12) {
  greeting = "Good morning";
} else {
  greeting = "Good afternoon";
}

console.log(`${greeting}, Maya!`); // Good morning, Maya!
```

:::mistake Creating the variable inside the block
A variable created with `let` or `const` **inside** a `{ }` block only exists inside that block. Once the block ends, it's gone:

```js run error
const hour = 9;

if (hour < 12) {
  const greeting = "Good morning";
}

console.log(greeting); // ❌ ReferenceError: greeting is not defined
```

Fix: create it **before** the `if` with `let greeting;`, then assign it inside (as in the example above). This idea — where a variable "lives" — is called **scope**, and you'll explore it fully in the [Scope](lesson:scope) lesson.
:::

## else if: more than two choices

Life isn't always yes-or-no. A school grade can be A, B, C, D or F. For several options, chain conditions with `else if`:

```js run
const score = 85;
let grade;

if (score >= 90) {
  grade = "A";
} else if (score >= 80) {
  grade = "B";
} else if (score >= 70) {
  grade = "C";
} else if (score >= 60) {
  grade = "D";
} else {
  grade = "F";
}

console.log(`Your grade: ${grade}`); // Your grade: B
```

JavaScript checks the conditions **from top to bottom**. The **first** one that is `true` wins: its block runs, and **all the rest are skipped**. If none are true, the final `else` runs (it's optional — without it, nothing happens).

Here's the step-by-step trace for `score = 85`:

| Check | Condition | Result | What happens |
| --- | --- | --- | --- |
| 1 | `score >= 90` | `85 >= 90` → `false` | Skip, try the next one |
| 2 | `score >= 80` | `85 >= 80` → `true` | `grade = "B"` — then jump past the whole chain |
| 3 | `score >= 70` | — | Never checked |
| 4 | `score >= 60` | — | Never checked |
| else | — | — | Never reached |

Notice that `85 >= 70` and `85 >= 60` are *also* true — but it doesn't matter. Only the **first** match counts. That's why we can write `score >= 80` for a B without also saying "and less than 90": any score of 90 or more was already caught by check 1.

:::try
Change `score` to `90`, then `59`, then `100`. Before each run, use the chain to predict the grade.
:::

## Order matters

Because the first true condition wins, the **order** of your checks changes the result. Watch what happens if we write the grade checks from lowest to highest:

```js run
const score = 95;
let grade;

if (score >= 60) {
  grade = "D";
} else if (score >= 70) {
  grade = "C";
} else if (score >= 80) {
  grade = "B";
} else if (score >= 90) {
  grade = "A";
} else {
  grade = "F";
}

console.log(grade); // D ❌ — a 95 should be an A!
```

`95 >= 60` is `true`, so the very first check wins and `grade` becomes `"D"`. The other checks never get a chance. There's no error message — the code runs perfectly and gives the **wrong answer**. These are the sneakiest bugs.

:::tip Put the strictest check first
- With **"at least"** checks (`>=`), start with the **highest** value and go down.
- With **"less than"** checks (`<`), start with the **lowest** value and go up: `if (age < 13) … else if (age < 18) … else …`
- In general: the most specific (hardest to match) condition goes at the top, and the catch-all `else` goes at the bottom.
:::

:::quiz
A shop charges shipping by weight. What does this print?

```js
const weight = 12;
let shipping;

if (weight < 5) {
  shipping = "small parcel";
} else if (weight < 20) {
  shipping = "medium parcel";
} else if (weight < 10) {
  shipping = "tiny-medium parcel";
} else {
  shipping = "freight";
}
console.log(shipping);
```

- [ ] small parcel
- [x] medium parcel
- [ ] tiny-medium parcel
- [ ] freight
---
`12 < 5` is `false`, then `12 < 20` is `true` — so `shipping` becomes `"medium parcel"` and the rest of the chain is skipped. In fact, the `weight < 10` branch can **never** run: anything under 10 is also under 20, so the check above always catches it first. That's an order bug!
:::

## Nested ifs (and how to flatten them)

You can put an `if` **inside** another `if`. This is called **nesting**. It's useful when a second question only makes sense after the first one is answered:

```js run
const hasTicket = true;
const age = 15;

if (hasTicket) {
  if (age >= 16) {
    console.log("Enjoy the movie!");
  } else {
    console.log("Sorry, this movie is for ages 16 and up.");
  }
} else {
  console.log("Please buy a ticket first.");
}
// Sorry, this movie is for ages 16 and up.
```

It works, but every extra level pushes the code further right and makes it harder to follow. Deeply nested code is sometimes called the **"pyramid of doom"**. Often you can **flatten** it into a single `else if` chain by handling the "problem" cases first:

```js run
const hasTicket = true;
const age = 15;

if (!hasTicket) {
  console.log("Please buy a ticket first.");
} else if (age < 16) {
  console.log("Sorry, this movie is for ages 16 and up.");
} else {
  console.log("Enjoy the movie!");
}
// Sorry, this movie is for ages 16 and up.
```

Same three outcomes, same answers — but one level deep, and you can read it from top to bottom like a checklist. When two conditions lead to the **same** result, you can also merge them with `&&` or `||`: `if (hasTicket && age >= 16) { … }`.

:::realworld
`if` statements are the decision-makers inside every app:
- **Banking apps:** if the balance is less than the payment, show *Not enough money*; else send it.
- **Netflix:** if you've watched part of an episode, show the *Continue watching* row.
- **Forms:** if the email is empty, show *Please enter your email*.
- **Games:** if the player touches an enemy, lose a life; else if they touch a coin, add points.

Professional developers prefer **flat** chains like the one above. Checking the problem cases first and keeping the "happy path" at the end is a habit you'll see in good code everywhere.
:::

:::quiz
What does this print?

```js
const isOpen = true;
const hasStock = false;

if (isOpen) {
  if (hasStock) {
    console.log("Come on in!");
  } else {
    console.log("Sold out today.");
  }
} else {
  console.log("We're closed.");
}
```

- [ ] Come on in!
- [x] Sold out today.
- [ ] We're closed.
- [ ] Nothing
---
`isOpen` is `true`, so we enter the outer block. Inside, `hasStock` is `false`, so the inner `else` runs: `"Sold out today."` The outer `else` is skipped because the outer condition was true.
:::

## Common if mistakes

These three bugs catch almost every beginner at least once. Learn to spot them now!

### 1. Using = instead of ===

```js run
let score = 50;

if (score = 100) {
  console.log("Perfect score!"); // ❌ this runs!
}
console.log(score); // 100 — the "check" changed the score!
```

`score = 100` doesn't **ask** anything — it **stores** 100 in `score`. The result of that assignment is the value `100`, and `if` treats a number like `100` as a "yes". (You'll learn exactly which values count as yes or no in the next lesson.) The fix is three equals signs: `if (score === 100)`.

:::tip Let const protect you
If `score` had been created with `const`, the same typo would cause a loud `TypeError: Assignment to constant variable` — much better than a silent bug. One more reason to use `const` by default.
:::

### 2. Leaving out the braces

JavaScript lets you skip the `{ }` when the body is a single line. Don't! Look what happens when someone adds a second line later:

```js run
const isRaining = false;

if (isRaining)
  console.log("Take an umbrella.");
  console.log("Wear your boots."); // ❌ runs even when it's dry!
```

Without braces, **only the first statement** belongs to the `if`. The indentation makes the second line *look* like it's inside, but JavaScript ignores indentation. **Always use braces**, even for one line.

### 3. A semicolon after the condition

```js run
const balance = 20;

if (balance > 100); {
  console.log("You're rich!"); // ❌ runs anyway
}
```

The `;` right after `(balance > 100)` ends the `if` with an **empty** action. The block below is then just a normal block that always runs. Never put a semicolon between `)` and `{`.

:::quiz
What does this print?

```js
const hasPet = false;

if (hasPet)
  console.log("Feed the pet.");
console.log("Lock the door.");
```

- [ ] Feed the pet.
- [x] Lock the door.
- [ ] Both lines
- [ ] An error
---
Without braces, only the **first** line after the `if` belongs to it. `hasPet` is `false`, so `"Feed the pet."` is skipped — but `"Lock the door."` is a separate statement that always runs. (Here that's actually what the code means — but braces would make it obvious.)
:::

## Practice time

Your code is about to start making its own decisions. Remember: create result variables with `let` **before** the `if`, then assign them inside the blocks.

:::exercise Free shipping
An online shop offers free shipping on orders of **50 or more**. Smaller orders pay **4.99**.

1. Using `if` / `else`, give `shippingCost` the value `0` or `4.99`, depending on `cartTotal`.
2. Print a message with a template literal, exactly like this: `Shipping: 0`

```js starter
const cartTotal = 65;
let shippingCost;

// 1. Set shippingCost with if / else


// 2. Print "Shipping: ..."

```

```js solution
const cartTotal = 65;
let shippingCost;

if (cartTotal >= 50) {
  shippingCost = 0;
} else {
  shippingCost = 4.99;
}

console.log(`Shipping: ${shippingCost}`);
```

```js tests
test("shippingCost is 0 for a cart of 65", () => {
  expect(shippingCost).toBe(0);
});
test("prints \"Shipping: 0\"", () => {
  expect($logs).toContain("Shipping: 0");
});
test("uses if and else", () => {
  expect($code).toMatch(/if\s*\(/);
  expect($code).toMatch(/else/);
});
test("a cart of 30 pays 4.99 (we re-run your code with cartTotal = 30)", () => {
  const code = $code.replace(/(let|const)\s+cartTotal\s*=\s*[^;\n]*/, "$1 cartTotal = 30");
  const result = new Function("console", code + "\nreturn shippingCost;")({ log() {} });
  expect(result).toBe(4.99);
});
test("a cart of exactly 50 ships free (we re-run your code with cartTotal = 50)", () => {
  const code = $code.replace(/(let|const)\s+cartTotal\s*=\s*[^;\n]*/, "$1 cartTotal = 50");
  const result = new Function("console", code + "\nreturn shippingCost;")({ log() {} });
  expect(result).toBe(0);
});
```

hint: "50 or more" is `cartTotal >= 50`.
hint: Inside the blocks, assign without `let`: `shippingCost = 0;`
hint: `` console.log(`Shipping: ${shippingCost}`); ``
:::

:::exercise Grade calculator
Turn a test `score` into a letter `grade`:

| Score | Grade |
| --- | --- |
| 90 or more | `"A"` |
| 80 – 89 | `"B"` |
| 70 – 79 | `"C"` |
| 60 – 69 | `"D"` |
| below 60 | `"F"` |

1. Use an `if` / `else if` / `else` chain to set `grade`.
2. Print it exactly like this: `Grade: C`

Watch the order of your checks!

```js starter
const score = 73;
let grade;

// 1. Set grade with an if / else if / else chain


// 2. Print "Grade: ..."

```

```js solution
const score = 73;
let grade;

if (score >= 90) {
  grade = "A";
} else if (score >= 80) {
  grade = "B";
} else if (score >= 70) {
  grade = "C";
} else if (score >= 60) {
  grade = "D";
} else {
  grade = "F";
}

console.log(`Grade: ${grade}`);
```

```js tests
test("a score of 73 gets a C", () => {
  expect(grade).toBe("C");
});
test("prints \"Grade: C\"", () => {
  expect($logs).toContain("Grade: C");
});
test("95 gets an A (we re-run your code with score = 95)", () => {
  const code = $code.replace(/(let|const)\s+score\s*=\s*[^;\n]*/, "$1 score = 95");
  const result = new Function("console", code + "\nreturn grade;")({ log() {} });
  expect(result).toBe("A");
});
test("exactly 80 gets a B (we re-run your code with score = 80)", () => {
  const code = $code.replace(/(let|const)\s+score\s*=\s*[^;\n]*/, "$1 score = 80");
  const result = new Function("console", code + "\nreturn grade;")({ log() {} });
  expect(result).toBe("B");
});
test("60 gets a D (we re-run your code with score = 60)", () => {
  const code = $code.replace(/(let|const)\s+score\s*=\s*[^;\n]*/, "$1 score = 60");
  const result = new Function("console", code + "\nreturn grade;")({ log() {} });
  expect(result).toBe("D");
});
test("59 gets an F (we re-run your code with score = 59)", () => {
  const code = $code.replace(/(let|const)\s+score\s*=\s*[^;\n]*/, "$1 score = 59");
  const result = new Function("console", code + "\nreturn grade;")({ log() {} });
  expect(result).toBe("F");
});
```

hint: Start with the highest grade: `if (score >= 90) { grade = "A"; }`
hint: Then `else if (score >= 80)` for a B, and so on down. The final `else` catches everything below 60.
hint: Print with `` console.log(`Grade: ${grade}`); ``
:::

:::exercise Theme park ride
Write the rules for a roller coaster. Set `message` to the right text:

1. If `height` is **less than 120**: `"Sorry, you're too short for this ride."`
2. Otherwise, if `age` is **12 or older**: `"Enjoy the ride!"`
3. Otherwise, if `withAdult` is true: `"Enjoy the ride with your grown-up!"`
4. Otherwise: `"You need an adult to ride with you."`

Then print `message`. You can nest your `if`s or write one flat chain — both work, but try for the flat one!

With the starting values (tall enough, but 10 years old and alone), the message should be `"You need an adult to ride with you."`

```js starter
const age = 10;
const height = 125;
const withAdult = false;
let message;

// Set message using the four rules


// Print message

```

```js solution
const age = 10;
const height = 125;
const withAdult = false;
let message;

if (height < 120) {
  message = "Sorry, you're too short for this ride.";
} else if (age >= 12) {
  message = "Enjoy the ride!";
} else if (withAdult) {
  message = "Enjoy the ride with your grown-up!";
} else {
  message = "You need an adult to ride with you.";
}

console.log(message);
```

```js tests
test("a 10-year-old riding alone needs an adult", () => {
  expect(message).toBe("You need an adult to ride with you.");
});
test("prints the message", () => {
  expect($logs).toContain("You need an adult to ride with you.");
});
test("a 10-year-old with an adult can ride (we re-run your code with withAdult = true)", () => {
  const code = $code.replace(/(let|const)\s+withAdult\s*=\s*[^;\n]*/, "$1 withAdult = true");
  const result = new Function("console", code + "\nreturn message;")({ log() {} });
  expect(result).toBe("Enjoy the ride with your grown-up!");
});
test("a 14-year-old can ride alone (we re-run your code with age = 14)", () => {
  const code = $code.replace(/(let|const)\s+age\s*=\s*[^;\n]*/, "$1 age = 14");
  const result = new Function("console", code + "\nreturn message;")({ log() {} });
  expect(result).toBe("Enjoy the ride!");
});
test("height is checked first, even for older riders (we re-run your code with age = 14, height = 110)", () => {
  const code = $code
    .replace(/(let|const)\s+age\s*=\s*[^;\n]*/, "$1 age = 14")
    .replace(/(let|const)\s+height\s*=\s*[^;\n]*/, "$1 height = 110");
  const result = new Function("console", code + "\nreturn message;")({ log() {} });
  expect(result).toBe("Sorry, you're too short for this ride.");
});
```

hint: The height rule must come **first** — no one under 120 can ride, whatever their age.
hint: After that, check `age >= 12`, then `withAdult`, and finish with `else`.
hint: Copy the message texts exactly, including the punctuation — tests compare them letter by letter.
:::

## Recap

:::summary
- `if (condition) { … }` runs the block only when the condition is `true`; otherwise the block is skipped.
- `if … else …` always runs exactly one of the two blocks.
- In an `if / else if / else` chain, conditions are checked top to bottom and **only the first true one runs**.
- Order matters: with `>=` checks, test the highest value first (`>= 90` before `>= 80`).
- To set a variable in an `if`, create it **before** with `let result;` — variables created inside `{ }` disappear after the block.
- Flatten nested `if`s by checking problem cases first: `if (!hasTicket) … else if (age < 16) … else …`
- `if (x = 5)` assigns instead of comparing — always use `===` in conditions.
- Always use braces `{ }`, and never put a `;` between `if (…)` and `{`.
:::

:::glossary
- **if statement**: Code that runs a block only when its condition is true.
- **Condition**: The yes-or-no question inside the round brackets of an `if`.
- **Block**: A group of statements wrapped in curly braces `{ }` that belong together.
- **Branch**: One of the possible paths through an `if / else` — only one branch runs each time.
- **Nesting**: Putting one statement (like an `if`) inside the block of another.
:::

Next up: [Truthy & falsy](lesson:truthy-falsy) — what happens when you put something that *isn't* `true` or `false` into an `if`.
