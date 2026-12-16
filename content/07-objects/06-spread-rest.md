---
id: spread-rest
title: Spread & Rest (...)
subtitle: Three little dots that copy, merge and collect
minutes: 25
---

Three dots — `...` — might be the most-used piece of modern JavaScript syntax. They copy arrays, merge objects, pass lists into functions, and let a function accept *any* number of arguments. If you've ever peeked at the code of a React app, you've seen them everywhere. The good news: the dots only ever do one of two jobs, and by the end of this lesson you'll be able to tell them apart instantly.

:::goals
- Copy and merge arrays and objects with **spread**
- Pass the items of an array as separate arguments
- Update data without changing the original ("immutable" updates)
- Collect "the rest" of the values with **rest** in destructuring and in function parameters
:::

## Three dots, two jobs

The same three dots do two opposite things, depending on where you write them:

- **Spread** *unpacks*: it takes the items out of an array (or the properties out of an object) and lays them out one by one.
- **Rest** *collects*: it gathers several separate values and packs them into one array (or object).

Here's spread in its simplest form. Compare these two lines:

```js run
const fruits = ["apple", "banana", "cherry"];

console.log(fruits); // ["apple", "banana", "cherry"]
console.log(...fruits); // apple banana cherry
```

The first line passes **one** thing to `console.log`: the array. The second line spreads the array out, so it's as if you wrote `console.log("apple", "banana", "cherry")` — three separate values.

:::analogy
Picture a **bag of marbles**.

- **Spread** is tipping the bag out onto the table: now every marble lies there on its own.
- **Rest** is the opposite: sweeping the marbles that are left on the table back into a bag.

Same dots, opposite directions. Whether `...` spreads or collects depends on *where* it appears — you'll get a simple rule for that at the end of the lesson.
:::

## Spreading arrays

Spread makes everyday array jobs one-liners:

```js run
const weekdays = ["Mon", "Tue", "Wed"];
const weekend = ["Sat", "Sun"];

// Copy an array
const copy = [...weekdays];
console.log(copy); // ["Mon", "Tue", "Wed"]

// Merge two arrays
const week = [...weekdays, ...weekend];
console.log(week); // ["Mon", "Tue", "Wed", "Sat", "Sun"]

// Add items at the start, middle or end
const busy = ["Sun", ...weekdays, "Thu"];
console.log(busy); // ["Sun", "Mon", "Tue", "Wed", "Thu"]

// Turn a string into an array of characters
console.log([..."hey"]); // ["h", "e", "y"]
```

Read `[...weekdays, ...weekend]` as: *"a new array containing all of `weekdays`, followed by all of `weekend`."* The originals are never changed — spread always builds a **new** array.

### Spreading into a function call

Some functions take separate arguments, but your data is in an array. Spread hands the items over one by one:

```js run
function formatDate(day, month, year) {
  return `${day}/${month}/${year}`;
}

const parts = [14, 2, 2025];
console.log(formatDate(...parts)); // 14/2/2025

const scores = [72, 95, 88];
console.log(Math.max(...scores)); // 95
```

`Math.max()` is a built-in function that returns the biggest of the numbers you give it — but it wants them as separate arguments, not as an array. `Math.max(...scores)` is the same as `Math.max(72, 95, 88)`. (You'll meet `Math` properly in [Math & Number Helpers](lesson:math-and-numbers).)

:::mistake Forgetting the dots
```js run
const first = [1, 2];
const second = [3, 4];

const wrong = [first, second];
console.log(wrong); // [[1, 2], [3, 4]] ❌ an array of two arrays

const right = [...first, ...second];
console.log(right); // [1, 2, 3, 4] ✅
```

Without the dots you put the **arrays themselves** inside the new array. With the dots you put their **items** inside.
:::

:::quiz
What is `result`?

```js
const a = ["x", "y"];
const result = ["start", ...a, "end"];
```

- [ ] `["start", ["x", "y"], "end"]`
- [x] `["start", "x", "y", "end"]`
- [ ] `["start", "end", "x", "y"]`
- [ ] `["start", "...a", "end"]`
---
`...a` is replaced by the items of `a`, right where it's written. So you get `"start"`, then `"x"` and `"y"`, then `"end"`. Without the dots you'd get the nested array from the first option.
:::

## Spreading objects

Spread works on objects too — it copies all the properties into a new object:

```js run
const user = { name: "Maya", age: 28 };

// Copy
const copy = { ...user };
console.log(copy); // { name: "Maya", age: 28 }

// Copy and add a property
const withCity = { ...user, city: "Lisbon" };
console.log(withCity); // { name: "Maya", age: 28, city: "Lisbon" }

// Copy and change a property
const older = { ...user, age: 29 };
console.log(older); // { name: "Maya", age: 29 }

console.log(user); // { name: "Maya", age: 28 } (unchanged)
```

When two objects have the **same key**, the one that comes **later wins**. That makes spread perfect for merging default settings with a user's choices:

```js run
const defaults = { theme: "light", fontSize: 16, language: "en" };
const userChoices = { theme: "dark", fontSize: 18 };

const settings = { ...defaults, ...userChoices };
console.log(settings); // { theme: "dark", fontSize: 18, language: "en" }
```

`defaults` goes first so every setting has a value; `userChoices` goes second, so wherever the user picked something, their choice overwrites the default.

:::realworld
This exact pattern is all over real apps:

- **App settings**: `{ ...defaultSettings, ...savedSettings }` — VS Code, games and phone apps all merge your preferences over the defaults.
- **Updating a profile**: `{ ...user, avatarUrl: newUrl }` — keep everything, change one thing.
- **React and Redux** state updates are written almost entirely with spread, because they rely on getting a *new* object instead of a changed one.
:::

:::quiz
What does `merged` look like?

```js
const a = { color: "red", size: "M" };
const b = { color: "blue" };
const merged = { ...b, ...a };
```

- [ ] `{ color: "blue", size: "M" }`
- [x] `{ color: "red", size: "M" }`
- [ ] `{ color: "blue" }`
- [ ] `{ color: ["blue", "red"], size: "M" }`
---
`b` is spread first (`color: "blue"`), then `a` is spread and **overwrites** `color` with `"red"` and adds `size: "M"`. The later object wins. Swap the order — `{ ...a, ...b }` — and you'd get `"blue"`.
:::

## Updating without changing

Spread lets you write **immutable updates**: instead of changing data in place, you create a new version with the change applied. ("Immutable" means "not changed".)

Why bother? Because other parts of an app may be holding on to the old data — an "undo" button, a history list, a screen that's still showing it. Many tools (like React) only notice a change when they receive a **new** array or object. Changing the old one in place can leave the screen out of date and cause bugs that are hard to track down.

Here are the patterns you'll use again and again, shown with a to-do list:

```js run
const todos = [
  { id: 1, text: "Buy milk", done: false },
  { id: 2, text: "Walk dog", done: false }
];

// Add an item
const added = [...todos, { id: 3, text: "Call mom", done: false }];

// Remove an item
const removed = todos.filter((todo) => todo.id !== 1);

// Update one item (copy it, with one property changed)
const toggled = todos.map((todo) => (todo.id === 2 ? { ...todo, done: true } : todo));

console.log(added.length); // 3
console.log(removed.length); // 1
console.log(toggled[1]); // { id: 2, text: "Walk dog", done: true }
console.log(todos[1]); // { id: 2, text: "Walk dog", done: false }
```

The original `todos` is untouched — every line produced a **new** array.

| Task | Changes the original | Immutable version |
| --- | --- | --- |
| Add to array | `list.push(item)` | `[...list, item]` |
| Remove from array | `list.splice(i, 1)` | `list.filter(...)` |
| Update an item | `list[i].done = true` | `list.map(x => x.id === id ? { ...x, done: true } : x)` |
| Change a property | `obj.age = 29` | `{ ...obj, age: 29 }` |

:::warning Spread copies only one level deep
Spread makes a **shallow** copy: the top level is new, but objects *nested inside* are still shared with the original.

```js run
const original = { name: "Maya", address: { city: "Lisbon" } };
const copy = { ...original };

copy.name = "Leo"; // fine: only the copy changes
copy.address.city = "Porto"; // ⚠️ address is shared!

console.log(original.name); // Maya
console.log(original.address.city); // Porto
```

The [next lesson](lesson:values-vs-references) explains exactly why — and how to make a full, deep copy.
:::

## Rest: collecting the leftovers

Now the opposite job. In **destructuring**, `...` on the left of `=` collects "everything else" into one variable:

```js run
const runners = ["Ana", "Ben", "Chen", "Dev"];
const [winner, ...others] = runners;

console.log(winner); // Ana
console.log(others); // ["Ben", "Chen", "Dev"]
```

With objects, rest gathers the remaining **properties** into a new object. A very common real-world use is removing sensitive data before showing or sending it:

```js run
const user = { id: 7, name: "Maya", email: "maya@mail.com", password: "s3cret!" };

const { password, ...safeUser } = user;

console.log(safeUser); // { id: 7, name: "Maya", email: "maya@mail.com" }
console.log(user.password); // s3cret! (the original still has it)
```

`password` is pulled out into its own variable, and `safeUser` gets **everything else**. It's a clean way to "remove" a property without touching the original object.

:::note Rest must come last
The rest element collects whatever is *left*, so it must be the **last** thing in the pattern: `[first, ...others]` ✅, but `[...others, last]` is a `SyntaxError` ❌.
:::

:::quiz
What is `rest`?

```js
const { title, ...rest } = { title: "Up", year: 2009, rating: 8.3 };
```

- [ ] `["Up", 2009, 8.3]`
- [ ] `[2009, 8.3]`
- [x] `{ year: 2009, rating: 8.3 }`
- [ ] `{ title: "Up", year: 2009, rating: 8.3 }`
---
`title` takes the `title` property, and `...rest` collects all the **remaining properties** into a new object: `{ year: 2009, rating: 8.3 }`. With object destructuring, rest gives an object; with array destructuring, it gives an array.
:::

## Rest parameters: any number of arguments

So far, every function you've written has a fixed number of parameters. But some functions should accept **any** number: a `sum` of 2 numbers or 20. Put `...` before the **last parameter** and it collects all the arguments into a real array:

```js run
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

console.log(sum(1, 2)); // 3
console.log(sum(5, 10, 15, 20)); // 50
console.log(sum()); // 0
```

`numbers` is a normal array, so `reduce`, `map`, `length` and friends all work. You can also mix normal parameters with a rest parameter — the normal ones are filled first, and the rest parameter takes whatever's left:

```js run
function logWithLabel(label, ...values) {
  console.log(label, values);
}

logWithLabel("Scores:", 90, 85, 77); // Scores: [90, 85, 77]
logWithLabel("Empty:"); // Empty: []
```

:::mistake A rest parameter that isn't last
```js run error
function addAll(...numbers, bonus) { // ❌ SyntaxError
  return numbers.length + bonus;
}
```

The rest parameter collects *everything that's left*, so nothing can come after it. Move it to the end: `function addAll(bonus, ...numbers)`.
:::

### Spread or rest? The rule

It's always the same three dots. Tell them apart by **where** they are:

| Where the `...` appears | It's called | What it does |
| --- | --- | --- |
| Inside `[ ]` or `{ }` you're **creating**, or in a function **call** `fn(...list)` | Spread | Unpacks items **out** |
| In a function's **parameter list** `function fn(...args)`, or on the **left** of `=` in destructuring | Rest | Collects items **in** |

A quick way to remember: spread is used where values are **given** (building a value, calling a function); rest is used where values are **received** (parameters, destructuring).

:::quiz
In which line is `...` a **rest** (collecting), not a spread? (Select all that apply.)

- [ ] `const all = [...oldItems, newItem];`
- [x] `function total(...prices) { }`
- [x] `const [head, ...tail] = list;`
- [ ] `showScores(...scores);`
---
Rest appears where values are **received**: in a parameter list (`...prices`) and on the left side of a destructuring `=` (`...tail`). Building an array and calling a function are spreads — they unpack values **out**.
:::

## Practice time

Spread, rest, and immutable updates — the three moves you'll use constantly from now on.

:::exercise Merge the settings
Write a function `mergeSettings(defaults, userSettings)` that returns a **new** object containing all the default settings, with any user settings overriding them. Neither input object may be changed.

Example:

```js
mergeSettings({ theme: "light", volume: 5 }, { volume: 8 });
// → { theme: "light", volume: 8 }
```

```js starter
function mergeSettings(defaults, userSettings) {
  // your code here
}
```

```js solution
function mergeSettings(defaults, userSettings) {
  return { ...defaults, ...userSettings };
}
```

```js tests
test("user settings override defaults", () => {
  expect(mergeSettings({ theme: "light", volume: 5 }, { volume: 8 })).toEqual({ theme: "light", volume: 8 });
});
test("new keys from the user are added", () => {
  expect(mergeSettings({ theme: "light" }, { language: "es" })).toEqual({ theme: "light", language: "es" });
});
test("does not change the defaults object", () => {
  const defaults = { theme: "light", volume: 5 };
  mergeSettings(defaults, { theme: "dark" });
  expect(defaults).toEqual({ theme: "light", volume: 5 });
});
test("returns a new object (not the defaults object itself)", () => {
  const defaults = { theme: "light" };
  expect(mergeSettings(defaults, {})).not.toBe(defaults);
});
```

hint: Spread both objects into a new `{ }`.
hint: The one written later wins — so `userSettings` must come **after** `defaults`.
:::

:::exercise Average of anything
Write a function `average(...numbers)` that accepts **any number of arguments** and returns their average (the sum divided by how many there are). If it's called with no numbers at all, return `0`.

Examples:
- `average(2, 4, 6)` → `4`
- `average(10)` → `10`
- `average()` → `0`

```js starter
function average() {
  // your code here
}
```

```js solution
function average(...numbers) {
  if (numbers.length === 0) {
    return 0;
  }
  const total = numbers.reduce((sum, n) => sum + n, 0);
  return total / numbers.length;
}
```

```js tests
test("average(2, 4, 6) returns 4", () => {
  expect(average(2, 4, 6)).toBe(4);
});
test("average(10) returns 10", () => {
  expect(average(10)).toBe(10);
});
test("average(1, 2) returns 1.5", () => {
  expect(average(1, 2)).toBe(1.5);
});
test("average() with no numbers returns 0", () => {
  expect(average()).toBe(0);
});
test("uses a rest parameter", () => {
  expect($code).toMatch(/\.\.\.\s*\w+\s*\)\s*(\{|=>)/);
});
```

hint: Change the parameter list to `(...numbers)` — then `numbers` is an array of everything passed in.
hint: Check `numbers.length === 0` first and return `0`, so you never divide by zero.
hint: Sum with `reduce`, then divide by `numbers.length`.
:::

:::exercise Tick it off
Write a function `markDone(todos, id)` that returns a **new array** where the to-do with the matching `id` has `done: true`. Every other to-do stays as it is. The original array and its objects must **not** be changed.

Example:

```js
const todos = [
  { id: 1, text: "Buy milk", done: false },
  { id: 2, text: "Walk dog", done: false }
];
markDone(todos, 2);
// → [{ id: 1, text: "Buy milk", done: false }, { id: 2, text: "Walk dog", done: true }]
```

```js starter
function markDone(todos, id) {
  // your code here
}
```

```js solution
function markDone(todos, id) {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: true } : todo));
}
```

```js tests
test("marks the matching to-do as done", () => {
  const todos = [
    { id: 1, text: "Buy milk", done: false },
    { id: 2, text: "Walk dog", done: false }
  ];
  expect(markDone(todos, 2)).toEqual([
    { id: 1, text: "Buy milk", done: false },
    { id: 2, text: "Walk dog", done: true }
  ]);
});
test("keeps the other properties of the updated to-do", () => {
  const todos = [{ id: 5, text: "Read", done: false, priority: "high" }];
  expect(markDone(todos, 5)[0]).toEqual({ id: 5, text: "Read", done: true, priority: "high" });
});
test("does not change the original to-do objects", () => {
  const todos = [{ id: 1, text: "Buy milk", done: false }];
  markDone(todos, 1);
  expect(todos[0].done).toBe(false);
});
test("returns a new array", () => {
  const todos = [{ id: 1, text: "Buy milk", done: false }];
  expect(markDone(todos, 1)).not.toBe(todos);
});
test("an unknown id changes nothing", () => {
  const todos = [{ id: 1, text: "Buy milk", done: false }];
  expect(markDone(todos, 99)).toEqual([{ id: 1, text: "Buy milk", done: false }]);
});
```

hint: Use `map` — it already returns a new array.
hint: For each to-do: if its `id` matches, return a **copy** with `done` changed; otherwise return it as it is.
hint: The copy is `{ ...todo, done: true }`.
:::

## Recap

Three dots, two jobs: spread unpacks, rest collects. You'll see them in nearly every modern codebase — and now you can read them at a glance.

:::summary
- **Spread** (`...`) unpacks an array's items or an object's properties: `[...a, ...b]`, `{ ...obj }`.
- Copy an array with `[...list]`; copy an object with `{ ...obj }` — both make **new** values.
- When merging objects, later properties win: `{ ...defaults, ...userChoices }`.
- Spread an array into a function call: `Math.max(...scores)` is the same as `Math.max(72, 95, 88)`.
- **Immutable updates** make new data instead of changing old data: `[...list, item]`, `list.filter(...)`, `{ ...obj, key: newValue }`.
- **Rest** collects what's left: `const [first, ...others] = list;` and `const { password, ...safeUser } = user;`
- **Rest parameters** accept any number of arguments as a real array: `function sum(...numbers) { }` — it must be the last parameter.
- Spread and rest copies are **shallow**: nested objects are still shared.
:::

:::glossary
- **Spread syntax**: `...` used to unpack the items of an array (or properties of an object) into a new array, object or function call.
- **Rest syntax**: `...` used to collect several values into one array (or object), in parameters or destructuring.
- **Rest parameter**: A last function parameter written with `...` that gathers all remaining arguments into an array.
- **Immutable update**: Changing data by creating a new copy with the change, instead of modifying the original.
- **Shallow copy**: A copy where only the top level is new; objects nested inside are still shared with the original.
:::

Next up: [Values vs References](lesson:values-vs-references) — why changing a "copy" sometimes changes the original, and how to make a true copy.
