---
id: variables
title: Variables with let & const
subtitle: Labeled boxes that remember things for you
minutes: 15
---

Every app you have ever used remembers things. Instagram remembers how many likes a photo has. A game remembers your score. Your music app remembers which song is playing. In JavaScript, the way we remember things is with **variables** — and they are the very first real building block of programming.

:::goals
- Understand what a variable is (and why programs need them)
- Create variables with `let` and `const`
- Change the value stored in a variable
- Choose between `let` and `const` like a pro
:::

## What is a variable?

A **variable** is a name that points to a value. You give a piece of information a name, and from then on you can use the name instead of the information itself.

:::analogy
Imagine a box with a label stuck on it. You put something inside the box — say, the number `25` — and write **age** on the label. Later, whenever you need that number, you don't have to remember it: you just look for the box labeled **age**.

A variable is exactly that: **the label is the name, and what's inside is the value.**
:::

Why is that useful? Because programs work with information that **changes** and gets **reused**. Your score in a game goes up. Your shopping cart total changes when you add an item. Without variables, the program would have nowhere to keep this information.

:::realworld
- A shopping site stores your cart total in a variable like `cartTotal`.
- A game stores `score`, `lives` and `level` in variables.
- A weather app stores the `temperature` it downloaded so it can show it on screen.
:::

## Creating your first variable with let

Here is how you create (or **declare**) a variable:

```js
let age = 25;
```

Let's read it piece by piece:

| Part | What it means |
| --- | --- |
| `let` | "Hey JavaScript, I'm creating a new variable." |
| `age` | The name (the label on the box). |
| `=` | "Put this value in the box." It does **not** mean "equals" like in math! |
| `25` | The value that goes inside. |
| `;` | End of the instruction — like a full stop at the end of a sentence. |

Now let's use it. `console.log()` prints a value so you can see it. Press **Run** (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>):

```js run
let age = 25;
console.log(age); // 25

let city = "Paris";
console.log(city); // Paris
```

Notice that we wrote `console.log(age)` — **without quotes**. That tells JavaScript: "show me what's inside the box called `age`".

:::try
Change `25` to your own age and `"Paris"` to your city, then press **Run** again. You can edit any code example in this course — you can't break anything!
:::

:::quiz
What will this code print?

```js
let pet = "cat";
console.log("pet");
```

- [ ] cat
- [x] pet
- [ ] An error
---
Because `"pet"` is inside quotes, it is just the text *pet* — not the variable. To print what's **inside** the variable, write `console.log(pet)` with no quotes.
:::

## Changing a variable's value

Variables made with `let` can get a **new value** later. To change it, use the name and `=` again — but **without** `let`:

```js run
let score = 0;
console.log(score); // 0

score = 10;
console.log(score); // 10

score = score + 5;
console.log(score); // 15
```

Look at the last change: `score = score + 5`. In math that would be nonsense, but remember: `=` means **"put into"**. JavaScript first works out the right side (`score + 5` → `10 + 5` → `15`) and *then* puts the result into `score`.

:::mistake Writing let twice
`let` is only for **creating** a variable. Using it again with the same name is an error, because the box already exists:

```js run error
let lives = 3;
let lives = 2; // ❌ SyntaxError
```

Fix: drop the second `let` and just write `lives = 2;`
:::

:::quiz
What is the value of `coins` at the end?

```js
let coins = 5;
coins = 8;
coins = coins + 2;
```

- [ ] 5
- [ ] 8
- [ ] 7
- [x] 10
---
`coins` starts at `5`, then gets replaced by `8`. Then `coins + 2` is worked out as `8 + 2 = 10`, and that is stored back in `coins`.
:::

## const: values that never change

Sometimes a value should **never** change after you set it — like your birthday, or the number of days in a week. For those, use `const` (short for *constant*):

```js run
const daysInWeek = 7;
const birthYear = 1998;

console.log(daysInWeek); // 7
console.log(birthYear); // 1998
```

If you try to give a `const` a new value, JavaScript stops you with an error. That's a **good thing** — it protects you from changing something by accident:

```js run error
const pi = 3.14159;
pi = 3; // ❌ TypeError: Assignment to constant variable.
```

:::tip Which one should I use?
Professional developers follow a simple rule:

1. Use **`const`** by default.
2. Switch to **`let`** only when you know the value will need to change (a score, a counter, a total that grows).

This makes your code easier to read: when someone sees `const`, they instantly know "this never changes".
:::

:::note What about var?
You will see an older keyword, `var`, in older code and tutorials. It also creates variables, but it has some confusing behaviors. Modern JavaScript uses `let` and `const` instead. We'll meet `var` properly in [the next lesson](lesson:naming-and-var).
:::

:::quiz
You are building a game. Which variable should be created with `let` instead of `const`?

- [ ] `maxPlayers` — the game always allows 4 players
- [x] `currentLevel` — goes up each time the player wins
- [ ] `gameTitle` — the name of the game
---
`currentLevel` **changes** while the game runs, so it needs `let`. The other two never change, so `const` is the better choice for them.
:::

## Using variables together

Variables become powerful when you combine them. You can use a variable anywhere you would use its value:

```js run
const pricePerTicket = 12;
const tickets = 3;

const total = pricePerTicket * tickets;
console.log(total); // 36

const firstName = "Maya";
const lastName = "Lopez";
const fullName = firstName + " " + lastName;
console.log(fullName); // Maya Lopez
```

Here `*` means *multiply*, and `+` with text **glues** pieces of text together. (You'll learn much more about numbers and text in the next lessons.)

You can also print several things at once by separating them with commas:

```js run
const player = "Alex";
let points = 120;
console.log(player, "has", points, "points"); // Alex has 120 points
```

:::deep Where do variables actually live?
When your program runs, the computer keeps your values in its **memory** (RAM). A variable name is how your code finds the right spot in memory. When the program ends, that memory is cleared — which is why a web page forgets everything when you refresh it (unless you save it somewhere, which you'll learn later in the course).
:::

## Practice time

Time to write some code yourself! Each challenge has **tests** that check your answer. Write your code, press **Run tests**, and aim for all green ✅. Stuck? Use the hints.

:::exercise Create your first variables
Create two variables:

1. A `const` called `name` that holds your name as text, e.g. `"Sam"`.
2. A `let` called `age` that holds a number, e.g. `21`.

Then print both of them with `console.log`.

```js starter
// 1. Create a const called name


// 2. Create a let called age


// 3. Print both of them

```

```js solution
const name = "Sam";
let age = 21;

console.log(name);
console.log(age);
```

```js tests
test("creates a variable called name that holds text", () => {
  expect(typeof name).toBe("string");
  expect(name.length).toBeGreaterThan(0);
});
test("creates a variable called age that holds a number", () => {
  expect(typeof age).toBe("number");
});
test("uses const for name and let for age", () => {
  expect($code).toMatch(/const\s+name\s*=/);
  expect($code).toMatch(/let\s+age\s*=/);
});
test("prints both values with console.log", () => {
  expect($logs.join(" ")).toContain(String(name));
  expect($logs.join(" ")).toContain(String(age));
});
```

hint: Text goes inside quotes: `const name = "Sam";`
hint: Numbers do **not** need quotes: `let age = 21;`
hint: Print a variable by putting its name (without quotes) inside `console.log( )`.
:::

:::exercise Level up!
A game has a variable `level` that starts at `1`. Below the starter code, make the player **level up twice**: change `level` so it ends up as `3`, by adding `1` to it two separate times. Then print `level`.

```js starter
let level = 1;

// Level up twice (add 1 to level, two separate times)


// Print the level

```

```js solution
let level = 1;

level = level + 1;
level = level + 1;

console.log(level);
```

```js tests
test("level ends up as 3", () => {
  expect(level).toBe(3);
});
test("prints 3", () => {
  expect($logs).toContain("3");
});
test("changes level by adding to it (not by typing 3 directly)", () => {
  expect($code).toMatch(/level\s*=\s*level\s*\+\s*1/);
});
```

hint: To change a `let` variable, write its name, then `=`, then the new value — without `let`.
hint: `level = level + 1;` takes the current level, adds 1, and stores the result back.
:::

:::exercise Pizza party math
You're ordering pizza for friends. Using the variables given:

1. Create a `const` called `totalSlices` = `pizzas` times `slicesPerPizza`.
2. Create a `const` called `slicesEach` = `totalSlices` divided by `friends`.
3. Print `slicesEach`.

In JavaScript, `*` multiplies and `/` divides.

```js starter
const pizzas = 3;
const slicesPerPizza = 8;
const friends = 6;

// Your code here

```

```js solution
const pizzas = 3;
const slicesPerPizza = 8;
const friends = 6;

const totalSlices = pizzas * slicesPerPizza;
const slicesEach = totalSlices / friends;

console.log(slicesEach);
```

```js tests
test("totalSlices is 24", () => {
  expect(totalSlices).toBe(24);
});
test("slicesEach is 4", () => {
  expect(slicesEach).toBe(4);
});
test("calculates using the variables (not typing 24 directly)", () => {
  expect($code).toMatch(/pizzas\s*\*\s*slicesPerPizza|slicesPerPizza\s*\*\s*pizzas/);
});
test("prints the number of slices each", () => {
  expect($logs).toContain("4");
});
```

hint: Start with `const totalSlices = pizzas * slicesPerPizza;`
hint: Then divide: `const slicesEach = totalSlices / friends;`
:::

## Recap

:::summary
- A **variable** is a named box that holds a value: `let score = 0;`
- `=` means **"put this value into the variable"**, not "equals".
- `let` creates a variable you can change later: `score = 10;` (no `let` the second time).
- `const` creates a variable that can never get a new value — trying causes an error.
- Use `const` by default; use `let` only when the value must change.
- `console.log(name)` prints what's inside the variable; `console.log("name")` prints the word *name*.
:::

:::glossary
- **Variable**: A name that points to a value, so you can store and reuse information.
- **Declare**: To create a new variable, using `let` or `const`.
- **Assign**: To put a value into a variable with `=`.
- **Value**: The actual piece of information, like `25` or `"Paris"`.
- **Constant**: A variable (made with `const`) whose value can't be replaced.
:::

Next up: [Naming things (and the old `var`)](lesson:naming-and-var) — the rules for good variable names, and why old code uses `var`.
