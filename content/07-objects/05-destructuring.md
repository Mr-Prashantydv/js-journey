---
id: destructuring
title: Destructuring
subtitle: Unpack objects and arrays into variables in one line
minutes: 20
---

You've probably noticed yourself writing things like `user.name`, `user.age`, `user.email` again and again. Or `entry[0]` and `entry[1]` — which nobody can read at a glance. Modern JavaScript has a beautiful shortcut for this called **destructuring**: one line that unpacks the values you need into nicely named variables. It's used everywhere in modern code, especially in frameworks like React — so after this lesson, a lot of real-world code will suddenly look familiar.

:::goals
- Unpack object properties into variables (object destructuring)
- Rename variables and give them default values
- Unpack array items by position, and swap two variables
- Destructure nested data and function parameters
:::

## Unpacking values

Here's code you could write today:

```js
const user = { name: "Maya", age: 28, city: "Lisbon" };

const name = user.name;
const age = user.age;
const city = user.city;
```

Three lines that all follow the same pattern: "make a variable with the same name as the property". Destructuring does all three in **one** line:

```js run
const user = { name: "Maya", age: 28, city: "Lisbon" };

const { name, age, city } = user;

console.log(name); // Maya
console.log(age); // 28
console.log(city); // Lisbon
```

`const { name, age, city } = user;` means: *"create the variables `name`, `age` and `city`, and fill each one with the property of the same name from `user`."*

:::analogy
Think of unpacking a **grocery bag**. The bag (the object) holds labeled items: milk, bread, eggs. Destructuring is like saying "take the milk, the bread and the eggs out, and put each on its own shelf with a label". The bag doesn't change — you've only taken out what you want, and now each thing is right where you can reach it.
:::

Destructuring doesn't change or empty the original object — it **copies the values out** into new variables. `user.name` is still `"Maya"` afterwards.

## Object destructuring

Let's look at the shape closely:

```js
const { title, price } = product;
```

| Part | What it means |
| --- | --- |
| `const` | We're creating new variables (works with `let` too). |
| `{ title, price }` | The **pattern**: curly braces on the **left** of `=` mean "unpack from an object". |
| `title`, `price` | The keys to take out — each becomes a variable with the same name. |
| `= product` | The object to unpack from. |

A few rules that make it click:

- **Names must match keys**, not positions. Order doesn't matter: `{ price, title }` works the same.
- You can take out **just some** properties — the rest are left alone.
- A key that doesn't exist gives `undefined` (just like `product.color` would).

```js run
const product = { title: "Desk Lamp", price: 45, inStock: true };

const { price, title } = product;
console.log(title, price); // Desk Lamp 45

const { inStock } = product;
console.log(inStock); // true

const { color } = product;
console.log(color); // undefined
```

:::mistake Using a name that isn't a key
```js run
const movie = { title: "Up", year: 2009 };
const { name } = movie;
console.log(name); // undefined ❌ movie has no "name" key
```

Object destructuring looks keys up **by name**. If you want a variable with a different name, you need renaming — that's next.
:::

:::quiz
What does this print?

```js
const song = { artist: "Adele", title: "Hello", year: 2015 };
const { year, artist } = song;
console.log(artist, year);
```

- [ ] Hello 2015
- [x] Adele 2015
- [ ] Adele Hello
- [ ] undefined undefined
---
Object destructuring matches by **key name**, not by position. `artist` gets `song.artist` (`"Adele"`) and `year` gets `song.year` (`2015`), even though they're listed in a different order than in the object.
:::

## Renaming and default values

### Renaming with a colon

Sometimes the property name isn't a good variable name — or you already have a variable with that name. Use `key: newName`:

```js run
const response = { id: 42, name: "Maya" };

const { id: userId, name: userName } = response;

console.log(userId); // 42
console.log(userName); // Maya
```

Read `id: userId` as *"take `id` and call it `userId`"*. Only `userId` and `userName` are created — there is **no** variable called `id` or `name`.

### Default values with =

If a property might be missing, give it a fallback with `=`:

```js run
const settings = { theme: "dark" };

const { theme = "light", fontSize = 16 } = settings;

console.log(theme); // dark (the object had a value)
console.log(fontSize); // 16 (missing, so the default is used)
```

The default is used **only** when the value is `undefined` (missing). Other values — even `0`, `""`, `false` or `null` — are kept as they are:

```js run
const options = { volume: 0, title: null };
const { volume = 50, title = "Untitled" } = options;

console.log(volume); // 0 (kept: 0 is a real value)
console.log(title); // null (kept: only undefined triggers the default)
```

You can even rename **and** set a default at the same time: `const { role: userRole = "guest" } = account;`

:::quiz
What are the values of `color` and `size`?

```js
const shirt = { size: "M", color: undefined };
const { color = "white", size = "L" } = shirt;
```

- [ ] `color` is `undefined`, `size` is `"M"`
- [ ] `color` is `"white"`, `size` is `"L"`
- [x] `color` is `"white"`, `size` is `"M"`
- [ ] An error, because `color` is `undefined`
---
`shirt.color` is `undefined`, so its default `"white"` is used. `shirt.size` is `"M"`, which is a real value, so the default `"L"` is ignored.
:::

## Array destructuring

Arrays can be destructured too — with **square brackets**, and by **position** instead of by name:

```js run
const podium = ["Ana", "Ben", "Chen", "Dev"];

const [gold, silver, bronze] = podium;
console.log(gold); // Ana
console.log(silver); // Ben
console.log(bronze); // Chen

// Skip items with an empty spot between commas
const [, , third] = podium;
console.log(third); // Chen

// Defaults work here too
const [winner, runnerUp = "nobody"] = ["Zoe"];
console.log(runnerUp); // nobody
```

Because it's by position, you choose any names you like: the first variable gets item `0`, the second gets item `1`, and so on.

It works nicely with methods that return arrays:

```js run
const [firstName, lastName] = "Maya Lopez".split(" ");
console.log(lastName); // Lopez

const prices = { apple: 1.2, bread: 2.5 };
for (const [product, price] of Object.entries(prices)) {
  console.log(`${product}: $${price}`);
}
// apple: $1.2
// bread: $2.5
```

That `for...of` line is the neat version promised in [Looping Through Objects](lesson:object-looping): each entry `[key, value]` is unpacked straight into `product` and `price` — no more `entry[0]` and `entry[1]`.

### Swapping two variables

A classic trick: swap two values without a temporary third variable.

```js run
let left = "🍎";
let right = "🍌";

[left, right] = [right, left];

console.log(left, right); // 🍌 🍎
```

The right side builds a new array `["🍌", "🍎"]`, and the left side unpacks it back into the two variables.

:::tip Object or array destructuring?
- `{ }` on the left → unpack an **object**, matched by **key names**.
- `[ ]` on the left → unpack an **array**, matched by **position**.
:::

:::quiz
What does this print?

```js
const [first, , last] = ["red", "green", "blue"];
console.log(first, last);
```

- [ ] red green
- [x] red blue
- [ ] red undefined
- [ ] green blue
---
The empty spot between the commas skips `"green"`. So `first` is item `0` (`"red"`) and `last` is item `2` (`"blue"`).
:::

## Nested destructuring

Real data is often nested. A destructuring pattern can follow the same shape as the data:

```js run
const user = {
  name: "Leo",
  address: { city: "Berlin", country: "Germany" },
  hobbies: ["chess", "running"]
};

const {
  name,
  address: { city },
  hobbies: [firstHobby]
} = user;

console.log(name); // Leo
console.log(city); // Berlin
console.log(firstHobby); // chess
```

`address: { city }` means *"go into `address`, and take `city` from there"*. Note that this creates a variable `city` but **not** a variable `address` — `address` is only the path.

:::tip Don't go too deep
Nested patterns are powerful, but three or four levels deep they become hard to read. If a pattern looks like a puzzle, split it into two simpler lines:

```js
const { address } = user;
const { city, country } = address;
```
:::

## Destructuring function parameters

Here's where destructuring really shines. When a function receives an object, you can destructure it **right in the parameter list**:

```js run
function describeProduct({ title, price, currency = "USD" }) {
  return `${title}: ${price} ${currency}`;
}

const lamp = { title: "Desk Lamp", price: 45 };
console.log(describeProduct(lamp)); // Desk Lamp: 45 USD
console.log(describeProduct({ title: "Mug", price: 9, currency: "EUR" })); // Mug: 9 EUR
```

This is often called the **options object** pattern. Instead of remembering the order of five arguments — was it `(title, price, currency)` or `(price, title, currency)`? — the caller passes one object with **named** values in any order, and anything left out gets a default.

It also works in arrow-function callbacks, which is lovely with arrays of objects:

```js run
const users = [
  { name: "Maya", age: 28 },
  { name: "Leo", age: 34 }
];

const names = users.map(({ name }) => name);
console.log(names); // ["Maya", "Leo"]

const adults = users.filter(({ age }) => age >= 30);
console.log(adults.length); // 1
```

:::realworld
In **React** (the most popular tool for building web interfaces), destructuring is on nearly every line:

```js
// A component receives its data ("props") as one object
function ProductCard({ title, price, imageUrl }) {
  // ...
}

// useState returns an array: [currentValue, functionToChangeIt]
const [count, setCount] = useState(0);
```

Data from servers gets unpacked the same way: `const { results, totalPages } = response;`.
:::

Destructuring parameters has one trap, though: what happens when nobody passes an object at all?

:::mistake Destructuring nothing
If the function is called **without** an argument, there's no object to unpack, and you get an error:

```js run error
function greet({ username }) {
  return "Hi " + username;
}

greet(); // ❌ TypeError: Cannot destructure property 'username' of 'undefined'
```

Fix: give the whole parameter a default empty object with `= {}` (and a default for the property, if you like):

```js run
function greet({ username = "friend" } = {}) {
  return "Hi " + username;
}

console.log(greet()); // Hi friend
console.log(greet({ username: "Maya" })); // Hi Maya
```
:::

:::quiz
What does `showTemp({ city: "Oslo" })` return?

```js
function showTemp({ city, temp = 20, unit = "C" }) {
  return `${city}: ${temp}°${unit}`;
}
```

- [ ] `"Oslo: undefined°undefined"`
- [x] `"Oslo: 20°C"`
- [ ] An error, because `temp` is missing
- [ ] `"undefined: 20°C"`
---
The object only has `city`. `temp` and `unit` are missing (`undefined`), so their defaults `20` and `"C"` are used.
:::

## Practice time

Unpack all the things! Use destructuring in every exercise — the first two even check that you did.

:::exercise Swap places
Two variables, `first` and `second`, hold the texts `"left"` and `"right"`. Swap their values using **array destructuring** in a single line, so `first` becomes `"right"` and `second` becomes `"left"`.

```js starter
let first = "left";
let second = "right";

// Swap them in one line with array destructuring


console.log(first, second);
```

```js solution
let first = "left";
let second = "right";

[first, second] = [second, first];

console.log(first, second);
```

```js tests
test("first is now 'right'", () => {
  expect(first).toBe("right");
});
test("second is now 'left'", () => {
  expect(second).toBe("left");
});
test("uses array destructuring to swap", () => {
  expect($code).toMatch(/\[\s*first\s*,\s*second\s*\]\s*=\s*\[\s*second\s*,\s*first\s*\]|\[\s*second\s*,\s*first\s*\]\s*=\s*\[\s*first\s*,\s*second\s*\]/);
});
test("prints 'right left'", () => {
  expect($logs).toContain("right left");
});
```

hint: The pattern is `[a, b] = [b, a];`
hint: Don't write `let` again — the variables already exist; you're only giving them new values.
:::

:::exercise User summary
Write a function `formatUser(user)` that receives an object with `name`, `age` and `email`, and returns a text like:

`formatUser({ name: "Maya", age: 28, email: "maya@mail.com" })` → `"Maya (28) <maya@mail.com>"`

Use **object destructuring** — either in the parameter list or on the first line of the function.

```js starter
function formatUser(user) {
  // your code here
}
```

```js solution
function formatUser({ name, age, email }) {
  return `${name} (${age}) <${email}>`;
}
```

```js tests
test("formatUser for Maya returns 'Maya (28) <maya@mail.com>'", () => {
  expect(formatUser({ name: "Maya", age: 28, email: "maya@mail.com" })).toBe("Maya (28) <maya@mail.com>");
});
test("works for another user", () => {
  expect(formatUser({ email: "leo@mail.com", name: "Leo", age: 34 })).toBe("Leo (34) <leo@mail.com>");
});
test("uses object destructuring", () => {
  expect($code).toMatch(/(const|let)\s*\{[^}]*\}\s*=|\(\s*\{[^}]*\}\s*(=\s*\{\s*\}\s*)?\)/);
});
```

hint: In the parameter list: `function formatUser({ name, age, email }) { ... }`
hint: Then build the text with a template literal: `` `${name} (${age}) <${email}>` ``
:::

:::exercise Badge maker
Write a function `makeBadge(options)` that returns a badge text in the format `"NAME | ROLE | Lv LEVEL"`. Every option is optional:

- `name` defaults to `"Anonymous"`
- `role` defaults to `"Guest"`
- `level` defaults to `1`

It must also work when called with **no argument at all**.

Examples:
- `makeBadge({ name: "Sam", role: "Admin", level: 3 })` → `"Sam | Admin | Lv 3"`
- `makeBadge({ name: "Sam" })` → `"Sam | Guest | Lv 1"`
- `makeBadge()` → `"Anonymous | Guest | Lv 1"`

```js starter
function makeBadge(options) {
  // your code here
}
```

```js solution
function makeBadge({ name = "Anonymous", role = "Guest", level = 1 } = {}) {
  return `${name} | ${role} | Lv ${level}`;
}
```

```js tests
test("makeBadge({ name: 'Sam', role: 'Admin', level: 3 }) returns 'Sam | Admin | Lv 3'", () => {
  expect(makeBadge({ name: "Sam", role: "Admin", level: 3 })).toBe("Sam | Admin | Lv 3");
});
test("missing role and level use their defaults", () => {
  expect(makeBadge({ name: "Sam" })).toBe("Sam | Guest | Lv 1");
});
test("missing name uses 'Anonymous'", () => {
  expect(makeBadge({ level: 7 })).toBe("Anonymous | Guest | Lv 7");
});
test("makeBadge() with no argument returns 'Anonymous | Guest | Lv 1'", () => {
  expect(makeBadge()).toBe("Anonymous | Guest | Lv 1");
});
```

hint: Destructure in the parameter list with defaults: `{ name = "Anonymous", role = "Guest", level = 1 }`
hint: To survive being called with no argument, give the whole pattern a default: `{ ... } = {}`
hint: Return `` `${name} | ${role} | Lv ${level}` ``
:::

## Recap

Destructuring is pure convenience — it doesn't do anything you couldn't do before — but it makes code shorter, clearer and much closer to how professionals write it.

:::summary
- Object destructuring unpacks properties by **name**: `const { name, age } = user;`
- Rename while unpacking with a colon: `const { id: userId } = response;`
- Give defaults with `=`: `const { theme = "light" } = settings;` — used only when the value is `undefined`.
- Array destructuring unpacks by **position**: `const [first, second] = list;` — skip items with empty commas `[, second]`.
- Swap two variables in one line: `[a, b] = [b, a];`
- Loop over objects neatly: `for (const [key, value] of Object.entries(obj))`.
- Destructure parameters: `function show({ title, price = 0 } = {})` — the `= {}` lets the function be called with no argument.
:::

:::glossary
- **Destructuring**: A short syntax for unpacking values from an object or array into separate variables.
- **Pattern**: The `{ ... }` or `[ ... ]` shape on the left of `=` that describes which values to take out.
- **Default value**: A fallback used when the unpacked value is `undefined`, written with `=` inside the pattern.
- **Options object**: Passing one object with named values to a function instead of many arguments in a fixed order.
:::

Next up: [Spread & Rest (`...`)](lesson:spread-rest) — three little dots that copy, merge and collect values.
