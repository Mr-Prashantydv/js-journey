---
id: parameters-arguments
title: Parameters & Arguments
subtitle: Handing information to your functions
minutes: 15
---

A coffee machine with a single button that always makes the same small black coffee isn't very useful. A good machine lets you choose: *large*, *with milk*, *two sugars*. Our functions so far are like that one-button machine — they do exactly the same thing every time. In this lesson you'll give them **inputs**, so one function can greet anyone, price any order, or check any hour of the day.

:::goals
- Give a function inputs using parameters
- Explain the difference between parameters and arguments
- Use several parameters and pass arguments in the right order
- Predict what happens with missing or extra arguments
:::

## The problem: one function per name?

Say you want to greet three different users. With what you know so far, you'd need a separate function for each one:

```js run
function greetMaya() {
  console.log("Hello, Maya!");
}

function greetLeo() {
  console.log("Hello, Leo!");
}

greetMaya(); // Hello, Maya!
greetLeo(); // Hello, Leo!
```

That's not DRY at all. Instagram has over a billion users — nobody is writing a billion greeting functions! Look closely: the only thing that changes is the **name**. What we need is a function with a **blank** in it that we fill in each time we call it.

:::analogy
Think of an **order form** at a sandwich shop:

```text
Bread: ________    Filling: ________
```

The form is the same for every customer. Each customer fills in the blanks with their own choices.

- The blanks printed on the form are **parameters**.
- What one customer actually writes in them ("rye", "cheese") are the **arguments**.

The kitchen follows the same steps for every order — it uses whatever was written in the blanks.
:::

## Your first parameter

Here's one `greet` function that can greet anybody:

```js run
function greet(name) {
  console.log(`Hello, ${name}!`);
}

greet("Maya"); // Hello, Maya!
greet("Leo"); // Hello, Leo!
greet("Aisha"); // Hello, Aisha!
```

The new part is `name` inside the parentheses of the declaration. That's a **parameter**: a variable that belongs to the function and gets its value **each time the function is called**.

When you call `greet("Maya")`, JavaScript does two things:

1. Puts the value `"Maya"` into `name` (as if it wrote `name = "Maya"`).
2. Runs the body, where `name` is now `"Maya"`.

| Call | Value of `name` inside the function | Output |
| --- | --- | --- |
| `greet("Maya")` | `"Maya"` | `Hello, Maya!` |
| `greet("Leo")` | `"Leo"` | `Hello, Leo!` |
| `greet("Aisha")` | `"Aisha"` | `Hello, Aisha!` |

Remember `greetByTime` from the last lesson, which could only ever check 14 o'clock? With a parameter, it can check **any** hour:

```js run
function greetByTime(hour) {
  if (hour < 12) {
    console.log("Good morning!");
  } else if (hour < 18) {
    console.log("Good afternoon!");
  } else {
    console.log("Good evening!");
  }
}

greetByTime(9); // Good morning!
greetByTime(14); // Good afternoon!
greetByTime(21); // Good evening!
```

:::quiz
What does this print?

```js
function shout(word) {
  console.log(word + "!!!");
}

shout("Goal");
shout("Yes");
```

- [ ] `word!!!` twice
- [x] `Goal!!!` and then `Yes!!!`
- [ ] Only `Goal!!!`
- [ ] An error, because `word` was never created with `let`
---
`word` is a parameter, so it's created automatically for each call. The first call fills it with `"Goal"`, the second with `"Yes"`. Parameters never need `let` or `const` — the parentheses are enough.
:::

## Parameters vs arguments

These two words are often mixed up, even by experienced developers, so let's make them crystal clear:

| | Parameter | Argument |
| --- | --- | --- |
| **Where you write it** | In the function **declaration** | In the function **call** |
| **What it is** | A placeholder name | The actual value |
| **Example** | `name` in `function greet(name)` | `"Maya"` in `greet("Maya")` |

💡 Memory trick: **P**arameter = **P**laceholder, **A**rgument = **A**ctual value.

An argument can be **any expression** — a plain value, a variable, or even a calculation. JavaScript works out its value first, then hands that value to the parameter:

```js run
function double(number) {
  console.log(number * 2);
}

double(5); // 10

const price = 12;
double(price); // 24
double(price + 3); // 30
```

Notice that the variable outside is called `price`, but the parameter is called `number`. **The names don't need to match.** `double(price)` doesn't hand over the *name* `price` — it hands over its *value*, `12`, which lands in `number`.

That also means changing a parameter inside the function doesn't touch the variable outside:

```js run
function addBonus(points) {
  points = points + 10;
  console.log("Inside:", points); // Inside: 60
}

let score = 50;
addBonus(score);
console.log("Outside:", score); // Outside: 50
```

The function got its own copy of the value `50`. (Arrays and objects behave a little differently — you'll see why in [Values vs references](lesson:values-vs-references).)

:::mistake Quotes in the wrong place
Quotes turn a name into plain text. Both of these are common slips:

```js run
function greet(name) {
  console.log("Hello, name!"); // ❌ prints the word "name"
}

const userName = "Maya";
greet(userName); // Hello, name!
greet("userName"); // Hello, name!
```

Fix the body with a template literal, `` `Hello, ${name}!` ``, and pass the variable **without** quotes: `greet(userName)`. With quotes, `"userName"` is only the text *userName*, not the variable.
:::

## Several parameters

A function can have as many parameters as it needs. Separate them with commas — in the declaration **and** in the call:

```js run
function introduce(name, age, city) {
  console.log(`I'm ${name}, I'm ${age} and I live in ${city}.`);
}

introduce("Maya", 28, "Lisbon"); // I'm Maya, I'm 28 and I live in Lisbon.
introduce("Kenji", 34, "Osaka"); // I'm Kenji, I'm 34 and I live in Osaka.
```

Arguments are matched to parameters **by position**: the first argument goes into the first parameter, the second into the second, and so on.

```text
function introduce(name,    age,  city)
                    ↑        ↑     ↑
introduce(        "Maya",    28,  "Lisbon")
```

This means **order matters**. JavaScript doesn't understand what your words *mean* — it only counts positions:

```js run
function orderPizza(size, topping) {
  console.log(`One ${size} pizza with ${topping}, coming up!`);
}

orderPizza("large", "mushrooms"); // One large pizza with mushrooms, coming up!
orderPizza("mushrooms", "large"); // One mushrooms pizza with large, coming up!
```

The second call is nonsense, but JavaScript happily runs it. Getting the order of arguments wrong is one of the most common bugs in real code, so it pays to choose clear parameter names and double-check the order.

:::quiz
What does this print?

```js
function describe(animal, sound) {
  console.log(`The ${animal} says ${sound}`);
}

describe("moo", "cow");
```

- [ ] The cow says moo
- [x] The moo says cow
- [ ] The animal says sound
- [ ] An error
---
Arguments go into parameters **by position**: `"moo"` lands in `animal` and `"cow"` lands in `sound`. JavaScript doesn't know that "cow" is an animal — it only matches first-to-first and second-to-second.
:::

## Missing and extra arguments

What if you pass the wrong number of arguments? Many languages would stop with an error. JavaScript is much more relaxed — **it doesn't complain at all**:

- A **missing** argument leaves its parameter as `undefined`.
- **Extra** arguments are ignored.

```js run
function add(a, b) {
  console.log(a + b);
}

add(2, 3); // 5
add(2); // NaN
add(2, 3, 100); // 5
```

In `add(2)`, `b` is `undefined`, and `2 + undefined` is `NaN` ("Not a Number"). In `add(2, 3, 100)`, there's no parameter for `100`, so it's quietly ignored.

The same thing happens with text:

```js run
function greet(name) {
  console.log(`Hello, ${name}!`);
}

greet(); // Hello, undefined!
```

:::warning Silent bugs
Because JavaScript doesn't warn you, missing arguments can sneak all the way to real users. You may have seen emails that start with *"Hi undefined,"* — that's exactly this bug!

For now, you can protect a function by checking the parameter yourself:

```js run
function greet(name) {
  if (name === undefined) {
    console.log("Hello, stranger!");
  } else {
    console.log(`Hello, ${name}!`);
  }
}

greet("Maya"); // Hello, Maya!
greet(); // Hello, stranger!
```

There's a much neater way to do this, called *default parameters* — you'll learn it in [Default parameters & good habits](lesson:default-params).
:::

:::quiz
What does this print?

```js
function total(price, quantity) {
  console.log(price * quantity);
}

total(4);
```

- [ ] 4
- [ ] 0
- [ ] An error saying an argument is missing
- [x] NaN
---
Only one argument was passed, so `quantity` is `undefined`. `4 * undefined` can't be worked out as a number, so the result is `NaN`. JavaScript doesn't throw an error for missing arguments — which is exactly why this bug is sneaky.
:::

## Parameters in the real world

:::realworld
Almost every function in a real app takes parameters:

- WhatsApp: `sendMessage(contact, text)`
- An online shop: `addToCart(productId, quantity)`
- A music player: `setVolume(level)`
- A delivery app: `calculateShipping(weight, country)`

And you've been passing arguments since your very first lesson: in `console.log("Hi", 5)`, the values `"Hi"` and `5` are **arguments** to the `log` function. (`console.log` accepts any number of arguments — you'll learn how to build functions like that in [Spread & rest](lesson:spread-rest).)
:::

Two good habits for parameters:

- **Name them clearly.** `calculateShipping(weight, country)` explains itself; `calculateShipping(a, b)` doesn't.
- **Keep the list short.** Two or three parameters are easy to remember. With six, people start mixing up the order. (Later you'll learn to bundle many values into one *object* to solve this.)

:::mistake Using a parameter outside its function
A parameter only exists **inside** its function, and only while the function is running. Outside, JavaScript has never heard of it:

```js run error
function setVolume(level) {
  console.log(`Volume: ${level}`);
}

setVolume(7); // Volume: 7
console.log(level); // ❌ ReferenceError: level is not defined
```

If you need a value outside, keep it in a variable outside — or, even better, have the function hand it back. That's next lesson's big idea.
:::

## Practice time

Your functions now take inputs! These challenges call your functions with **different** arguments, so make sure you use the parameters instead of typing fixed values.

:::exercise Welcome back
Write a function `welcomeBack(name)` that prints `Welcome back, ` followed by the name and `!`.

Examples:

- `welcomeBack("Maya")` prints `Welcome back, Maya!`
- `welcomeBack("Leo")` prints `Welcome back, Leo!`

```js starter
function welcomeBack(name) {
  // your code here
}

welcomeBack("Maya");
```

```js solution
function welcomeBack(name) {
  console.log(`Welcome back, ${name}!`);
}

welcomeBack("Maya");
```

```js tests
test("welcomeBack('Maya') prints 'Welcome back, Maya!'", () => {
  const before = $logs.length;
  welcomeBack("Maya");
  expect($logs[before]).toBe("Welcome back, Maya!");
});
test("welcomeBack('Leo') prints 'Welcome back, Leo!'", () => {
  const before = $logs.length;
  welcomeBack("Leo");
  expect($logs[before]).toBe("Welcome back, Leo!");
});
test("uses the name parameter (works with any name)", () => {
  const before = $logs.length;
  welcomeBack("Zoë");
  expect($logs[before]).toBe("Welcome back, Zoë!");
});
```

hint: Inside the body, use `console.log(...)` with a template literal.
hint: `` `Welcome back, ${name}!` `` puts the parameter's value into the text.
:::

:::exercise Describe the pet
Write a function `describePet(name, animal, age)` that prints a sentence in exactly this shape:

`Rex is a 3-year-old dog.`

More examples:

- `describePet("Rex", "dog", 3)` prints `Rex is a 3-year-old dog.`
- `describePet("Mochi", "cat", 7)` prints `Mochi is a 7-year-old cat.`

Watch the order of the parameters: name, then animal, then age.

```js starter
function describePet(name, animal, age) {
  // your code here
}

describePet("Rex", "dog", 3);
```

```js solution
function describePet(name, animal, age) {
  console.log(`${name} is a ${age}-year-old ${animal}.`);
}

describePet("Rex", "dog", 3);
```

```js tests
test("describePet('Rex', 'dog', 3) prints 'Rex is a 3-year-old dog.'", () => {
  const before = $logs.length;
  describePet("Rex", "dog", 3);
  expect($logs[before]).toBe("Rex is a 3-year-old dog.");
});
test("describePet('Mochi', 'cat', 7) prints 'Mochi is a 7-year-old cat.'", () => {
  const before = $logs.length;
  describePet("Mochi", "cat", 7);
  expect($logs[before]).toBe("Mochi is a 7-year-old cat.");
});
test("describePet('Shelly', 'turtle', 52) prints 'Shelly is a 52-year-old turtle.'", () => {
  const before = $logs.length;
  describePet("Shelly", "turtle", 52);
  expect($logs[before]).toBe("Shelly is a 52-year-old turtle.");
});
```

hint: All three parameters go into one template literal.
hint: The age comes **before** the animal in the sentence, even though it's the last parameter: `` `${name} is a ${age}-year-old ${animal}.` ``
hint: Check the small details: the dash in `-year-old` and the full stop at the end.
:::

:::exercise Times table machine
Write a function `printTimesTable(number, rows)` that uses a loop to print the times table for `number`, from `1` up to `rows`. Each line looks like `3 x 1 = 3`.

Example: `printTimesTable(3, 4)` prints:

```text
3 x 1 = 3
3 x 2 = 6
3 x 3 = 9
3 x 4 = 12
```

If `rows` is `0`, it prints nothing.

```js starter
function printTimesTable(number, rows) {
  // your code here
}

printTimesTable(3, 4);
```

```js solution
function printTimesTable(number, rows) {
  for (let i = 1; i <= rows; i++) {
    console.log(`${number} x ${i} = ${number * i}`);
  }
}

printTimesTable(3, 4);
```

```js tests
test("printTimesTable(3, 4) prints 4 correct lines", () => {
  const before = $logs.length;
  printTimesTable(3, 4);
  expect($logs.slice(before)).toEqual(["3 x 1 = 3", "3 x 2 = 6", "3 x 3 = 9", "3 x 4 = 12"]);
});
test("printTimesTable(7, 2) prints '7 x 1 = 7' and '7 x 2 = 14'", () => {
  const before = $logs.length;
  printTimesTable(7, 2);
  expect($logs.slice(before)).toEqual(["7 x 1 = 7", "7 x 2 = 14"]);
});
test("printTimesTable(5, 0) prints nothing", () => {
  const before = $logs.length;
  printTimesTable(5, 0);
  expect($logs.length).toBe(before);
});
test("uses a loop", () => {
  expect($code).toMatch(/for\s*\(|while\s*\(/);
});
```

hint: Use a `for` loop with a counter `i` that starts at `1` and keeps going while `i <= rows`.
hint: Inside the loop, the result is `number * i`.
hint: Build each line with a template literal: `` `${number} x ${i} = ${number * i}` ``
:::

## Recap

:::summary
- A **parameter** is a named placeholder in a function declaration: in `function greet(name) { ... }`, `name` is the parameter.
- An **argument** is the actual value passed in a call: in `greet("Maya")`, `"Maya"` is the argument.
- Inside the function, a parameter works like a variable that gets the argument's value each time the function is called.
- Several parameters are separated by commas, and arguments are matched to them **by position** — order matters!
- A missing argument makes its parameter `undefined` (which can cause `NaN` in math); extra arguments are ignored. JavaScript shows no error either way.
- Reassigning a parameter inside a function doesn't change the variable that was passed in.
- Parameters only exist inside their own function.
:::

:::glossary
- **Parameter**: A placeholder name in a function declaration that receives a value each time the function is called.
- **Argument**: The actual value you pass to a function when you call it.
- **Positional matching**: The rule that arguments fill parameters in order — first to first, second to second.
:::

Next up: [Return values](lesson:return-values) — so far your functions can only *print* their results. Next, they'll learn to hand results back to you, which is the single most important idea about functions.
