---
id: values-vs-references
title: Values vs References
subtitle: Two labels, one box — why changing a "copy" can change the original
minutes: 25
---

Here's a bug that has confused every JavaScript developer at least once: you make a "copy" of an object, change the copy… and the **original** changes too. It's not a glitch — it's one of the most important ideas in the whole language. Once you see how JavaScript stores objects, a whole category of bugs stops being mysterious, and you'll understand *why* the spread copies and immutable updates from the last lesson matter so much.

:::goals
- Explain the difference between copying a value and sharing a reference
- Predict when changing one variable affects another
- Compare objects correctly (and know what `===` really checks)
- Understand why `const` objects can still change, and how functions can change your data
- Make shallow copies with spread and deep copies with `structuredClone`
:::

## A puzzling bug

Run this and look closely at the results:

```js run
// With a number
let originalScore = 10;
let copiedScore = originalScore;
copiedScore = 99;
console.log(originalScore); // 10 ✅ as expected

// With an object
const originalPlayer = { score: 10 };
const copiedPlayer = originalPlayer;
copiedPlayer.score = 99;
console.log(originalPlayer.score); // 99 😱 the original changed!
```

The two halves look almost identical. In both, we "copy" something and change the copy. But with the number, the original is safe; with the object, the original changes too.

The reason: **JavaScript copies numbers, but it does not copy objects**. When you write `copiedPlayer = originalPlayer`, you don't get a second object. You get a second **name** for the **same** object. Let's see exactly what that means.

## Primitives are copied

Remember the primitive types: **strings, numbers, booleans, `null` and `undefined`** (plus the rarely used bigint and symbol). When you assign a primitive to another variable, JavaScript makes a **copy** of the value. Each variable gets its own, completely independent box:

```text
let a = 10;
let b = a;           // b gets its OWN copy of 10

   a  ┌──────┐          b  ┌──────┐
      │  10  │             │  10  │
      └──────┘             └──────┘

b = 20;              // only b's box changes

   a  ┌──────┐          b  ┌──────┐
      │  10  │             │  20  │
      └──────┘             └──────┘
```

```js run
let firstName = "Maya";
let nickname = firstName;
nickname = "May";

console.log(firstName); // Maya
console.log(nickname); // May
```

Changing `nickname` can't affect `firstName`: they never shared anything.

:::analogy
Copying a primitive is like **photocopying a note**. You hand your friend a photocopy; they scribble on it. Your original note is untouched — you each have your own piece of paper.
:::

## Objects are shared: two labels, one box

Objects (and that includes **arrays** and **functions**) work differently. The object itself lives somewhere in the computer's memory, and your variable doesn't hold the object — it holds a **reference** to it: a pointer that says *where* the object is.

When you assign an object to another variable, JavaScript copies the **reference**, not the object. Now two labels point to **one** box:

```text
const original = { score: 10 };
const copy = original;      // copies the ARROW, not the box

   original ──┐
              ├───>  ┌───────────────┐
   copy ──────┘      │ { score: 10 } │
                     └───────────────┘

copy.score = 99;            // changes the ONE shared box

   original ──┐
              ├───>  ┌───────────────┐
   copy ──────┘      │ { score: 99 } │
                     └───────────────┘
```

There is only one object. `original.score` and `copy.score` are two ways of reaching the **same** property, so a change made through one name is visible through the other.

:::analogy
A reference is like a **home address** written on a piece of paper. If you copy the address onto a second piece of paper, you don't get a second house — you get two papers that lead to the **same** house. If someone uses one paper to find the house and paints the door red, anyone using the other paper will also find a red door.
:::

Arrays behave exactly the same way:

```js run
const myPlaylist = ["Flowers", "Vampire"];
const sharedPlaylist = myPlaylist; // same array, second name

sharedPlaylist.push("Cruel Summer");

console.log(myPlaylist); // ["Flowers", "Vampire", "Cruel Summer"]
console.log(myPlaylist.length); // 3
```

| | Primitives | Objects, arrays, functions |
| --- | --- | --- |
| Examples | `42`, `"hi"`, `true`, `null`, `undefined` | `{ a: 1 }`, `[1, 2]`, `function () {}` |
| `b = a` copies… | the **value** | the **reference** (the arrow) |
| Changing `b` affects `a`? | Never | Yes — through properties/items |

:::quiz
What does this print?

```js
const settings = { theme: "light" };
const backup = settings;
backup.theme = "dark";
console.log(settings.theme);
```

- [ ] light
- [x] dark
- [ ] undefined
- [ ] An error, because `settings` is a `const`
---
`backup = settings` doesn't copy the object; it creates a second label pointing to the **same** object. Changing `backup.theme` changes that one shared object, so `settings.theme` is `"dark"` too. (And `const` doesn't stop property changes — more on that in a moment.)
:::

## Comparing objects with ===

This also explains a surprise with comparisons. For primitives, `===` compares **values**. For objects, `===` asks a different question: *"are these two labels pointing to the **same box**?"*

```js run
console.log(5 === 5); // true
console.log("hi" === "hi"); // true

const a = { id: 1 };
const b = { id: 1 };
const c = a;

console.log(a === b); // false — two different boxes that look alike
console.log(a === c); // true — same box

console.log([1, 2] === [1, 2]); // false — two separate arrays
```

```text
   a ──┬──>  ┌───────────┐
   c ──┘     │ { id: 1 } │   <── box #1
             └───────────┘

   b ──────> ┌───────────┐
             │ { id: 1 } │   <── box #2 (looks the same, but it's a different box)
             └───────────┘
```

So how *do* you check whether two objects have the same contents? Compare the properties you care about:

```js run
const cartItem = { id: 42, name: "Desk Lamp" };
const clickedItem = { id: 42, name: "Desk Lamp" };

console.log(cartItem === clickedItem); // false
console.log(cartItem.id === clickedItem.id); // true ✅ same product
```

In real apps, things usually have an `id`, and comparing ids is the standard way to ask "is this the same product/user/order?". (In the Practice section, you'll write a function that compares every property.)

:::quiz
Which comparison gives `true`?

- [ ] `{ x: 1 } === { x: 1 }`
- [ ] `[] === []`
- [x] `const p = { x: 1 }; const q = p; p === q`
- [ ] `["a"] === ["a"]`
---
`===` on objects checks whether both sides are the **same** object. Each `{ }` or `[ ]` you write creates a brand-new object, so the other options compare two different objects (even though they look identical) and give `false`. Only `p` and `q` point to one and the same object.
:::

## const doesn't freeze the box

Now you can understand something from the start of this module. Why can you change a `const` object?

```js run
const user = { name: "Maya", age: 28 };

user.age = 29; // ✅ allowed: changing what's INSIDE the box
user.city = "Lisbon"; // ✅ allowed: adding to the box
console.log(user); // { name: "Maya", age: 29, city: "Lisbon" }
```

`const` locks the **label's arrow**: `user` must always point to this same box. It says nothing about the box's contents.

```text
   user ══(locked)══>  ┌──────────────────────┐
                       │ name: "Maya"         │   <── contents can change
                       │ age: 29              │
                       └──────────────────────┘
```

What `const` **does** forbid is pointing the label at a different box:

```js run error
const user = { name: "Maya" };
user = { name: "Leo" }; // ❌ TypeError: Assignment to constant variable.
```

:::tip Want to stop changes?
`Object.freeze(user)` makes an object's properties read-only: later changes are silently ignored (or cause an error in "strict mode", a stricter way of running JavaScript you'll meet later). It's only one level deep, though — objects nested inside can still change. You'll meet freezing again in the [Functional Programming](lesson:functional-programming) lesson.
:::

## Functions can change your objects

When you pass a value to a function, the parameter gets assigned exactly like `b = a`. So the same rules apply:

- Pass a **primitive** → the function gets a **copy**. It can't change your variable.
- Pass an **object** → the function gets the **reference**. It can change your object!

```js run
function addBonus(player) {
  player.score = player.score + 100;
}

function addBonusToNumber(score) {
  score = score + 100;
}

const maya = { name: "Maya", score: 50 };
addBonus(maya);
console.log(maya.score); // 150 (the function changed our object)

let points = 50;
addBonusToNumber(points);
console.log(points); // 50 (the function only changed its own copy)
```

Changing data outside the function like this is called a **side effect**. Sometimes it's exactly what you want — but when it's a surprise, it causes nasty bugs.

:::mistake Sorting (or pushing into) someone else's array
```js run
function getTopScore(scores) {
  return scores.sort((a, b) => b - a)[0]; // ❌ sort changes the caller's array
}

const scores = [40, 95, 70];
console.log(getTopScore(scores)); // 95
console.log(scores); // [95, 70, 40] 😱 the original order is gone
```

`sort` rearranges the array it's called on — and that's the caller's array, not a copy. Fix: work on a copy, for example `scores.toSorted((a, b) => b - a)[0]` or `[...scores].sort(...)`. A good habit: **functions shouldn't change objects they receive** unless that's their clear job (and their name says so, like `addBonus`).
:::

Surprise changes like this aren't rare — they're among the most common bugs in real apps.

:::realworld
A few you'll meet sooner or later:

- In **React**, if you change an array in place (`todos.push(...)`) instead of creating a new one, the screen often doesn't update — React compares references, sees the same array, and decides nothing changed.
- If two parts of a shop's code share one `defaultSettings` object and one part changes it, the change "leaks" into every other part.
- A function that edits the object it was given can break code far away that still uses that object.

That's why professional code leans on the immutable patterns from the [Spread & Rest](lesson:spread-rest) lesson.
:::

## Shallow vs deep copies

To get a real, separate object you have to **copy** it. You already know one way — spread:

```js run
const original = { name: "Maya", score: 10 };
const copy = { ...original };

copy.score = 99;
console.log(original.score); // 10 ✅ separate boxes now
console.log(original === copy); // false
```

But spread only copies **one level deep**. If the object contains another object, the copy gets the *reference* to that inner object — so the inner object is still shared. That's called a **shallow copy**:

```text
const original = { name: "Maya", address: { city: "Lisbon" } };
const copy = { ...original };

   original ──>  ┌──────────────────┐
                 │ name: "Maya"     │
                 │ address: ────────┼──┐
                 └──────────────────┘  │
                                       ├──>  ┌────────────────────┐
   copy ──────>  ┌──────────────────┐  │     │ { city: "Lisbon" } │  <── ONE shared box
                 │ name: "Maya"     │  │     └────────────────────┘
                 │ address: ────────┼──┘
                 └──────────────────┘
```

For a **deep copy** — where everything, at every level, is brand new — use the built-in `structuredClone()`:

```js run
const original = { name: "Maya", address: { city: "Lisbon" } };

const shallow = { ...original };
const deep = structuredClone(original);

shallow.address.city = "Porto"; // also changes original.address!
console.log(original.address.city); // Porto

deep.address.city = "Madrid"; // only changes the deep copy
console.log(original.address.city); // Porto
console.log(deep.address.city); // Madrid
```

| | Shallow copy | Deep copy |
| --- | --- | --- |
| How | `{ ...obj }`, `[...list]` | `structuredClone(obj)` |
| Top level | new | new |
| Nested objects/arrays | **shared** with the original | new copies too |
| Speed | very fast | slower for big data |
| Use when | the data is flat, or you replace nested parts yourself | you need a fully independent copy |

:::warning structuredClone can't copy functions
`structuredClone` copies data — objects, arrays, strings, numbers, dates, and more — but not functions. An object with a method can't be cloned:

```js run error
const timer = { seconds: 5, start() {} };
structuredClone(timer); // ❌ DataCloneError: ... start() {} could not be cloned.
```

For plain data (like data from a server), it works perfectly.
:::

:::quiz
What does this print?

```js
const team = { name: "Rockets", players: ["Ana", "Ben"] };
const copy = { ...team };
copy.players.push("Chen");
copy.name = "Comets";
console.log(team.name, team.players.length);
```

- [ ] Comets 3
- [ ] Rockets 2
- [x] Rockets 3
- [ ] Comets 2
---
The spread made a **shallow** copy. `copy.name = "Comets"` changes only the copy's own `name`, so `team.name` stays `"Rockets"`. But `players` is a nested array, and both objects share the **same** array — so pushing `"Chen"` changes `team.players` too, giving a length of `3`.
:::

## Practice time

Time to put references to work — including fixing two real-world bugs.

:::exercise Don't touch my cart
This function has a bug: it's supposed to return a cart with a new item added, but it **changes the cart it was given**. Fix `withItem(cart, item)` so it returns a **new** array with `item` at the end, and leaves the original `cart` untouched.

Example: `withItem(["apple"], "bread")` → `["apple", "bread"]`, and the original array is still `["apple"]`.

```js starter
function withItem(cart, item) {
  cart.push(item);
  return cart;
}
```

```js solution
function withItem(cart, item) {
  return [...cart, item];
}
```

```js tests
test("withItem(['apple'], 'bread') returns ['apple', 'bread']", () => {
  expect(withItem(["apple"], "bread")).toEqual(["apple", "bread"]);
});
test("does not change the original cart", () => {
  const cart = ["apple"];
  withItem(cart, "bread");
  expect(cart).toEqual(["apple"]);
});
test("returns a new array, not the same one", () => {
  const cart = ["apple"];
  expect(withItem(cart, "milk")).not.toBe(cart);
});
```

hint: `push` changes the array it's called on. You need a new array instead.
hint: Spread the old items into a new array and add the new item at the end: `[...cart, item]`.
:::

:::exercise Same contents?
Write a function `shallowEqual(a, b)` that returns `true` if the two objects have **exactly the same keys** and each key holds the **same value** (compared with `===`), and `false` otherwise.

Examples:
- `shallowEqual({ id: 1, name: "Mug" }, { id: 1, name: "Mug" })` → `true` (different boxes, same contents)
- `shallowEqual({ id: 1 }, { id: 2 })` → `false`
- `shallowEqual({ id: 1 }, { id: 1, name: "Mug" })` → `false` (different keys)

```js starter
function shallowEqual(a, b) {
  // your code here
}
```

```js solution
function shallowEqual(a, b) {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  return keysA.every((key) => Object.hasOwn(b, key) && a[key] === b[key]);
}
```

```js tests
test("two separate objects with the same contents are equal", () => {
  expect(shallowEqual({ id: 1, name: "Mug" }, { id: 1, name: "Mug" })).toBe(true);
});
test("different values are not equal", () => {
  expect(shallowEqual({ id: 1 }, { id: 2 })).toBe(false);
});
test("an extra key makes them not equal", () => {
  expect(shallowEqual({ id: 1 }, { id: 1, name: "Mug" })).toBe(false);
  expect(shallowEqual({ id: 1, name: "Mug" }, { id: 1 })).toBe(false);
});
test("key order doesn't matter", () => {
  expect(shallowEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
});
test("same number of keys but different names are not equal", () => {
  expect(shallowEqual({ a: 1 }, { b: 1 })).toBe(false);
});
test("two empty objects are equal", () => {
  expect(shallowEqual({}, {})).toBe(true);
});
```

hint: First compare how many keys each object has: `Object.keys(a).length` vs `Object.keys(b).length`.
hint: Then check every key of `a`: does `b` have it, and is `a[key] === b[key]`?
hint: `keysA.every((key) => Object.hasOwn(b, key) && a[key] === b[key])`
:::

:::exercise Moving house
This function is supposed to return an updated **copy** of a user who moved to a new city — but it has a sneaky bug: it changes the original user's address too. Fix `moveToCity(user, newCity)` so that:

- the returned user has `address.city` set to `newCity`, and keeps all other data,
- the original `user` **and** its `address` object are not changed.

Example:

```js
const maya = { name: "Maya", address: { city: "Lisbon", country: "Portugal" } };
const moved = moveToCity(maya, "Porto");
// moved.address.city → "Porto"
// maya.address.city  → "Lisbon" (unchanged)
```

```js starter
function moveToCity(user, newCity) {
  const copy = { ...user };
  copy.address.city = newCity;
  return copy;
}
```

```js solution
function moveToCity(user, newCity) {
  return {
    ...user,
    address: { ...user.address, city: newCity }
  };
}
```

```js tests
test("the returned user lives in the new city", () => {
  const maya = { name: "Maya", address: { city: "Lisbon", country: "Portugal" } };
  expect(moveToCity(maya, "Porto").address.city).toBe("Porto");
});
test("keeps the other data (name and country)", () => {
  const maya = { name: "Maya", address: { city: "Lisbon", country: "Portugal" } };
  const moved = moveToCity(maya, "Porto");
  expect(moved.name).toBe("Maya");
  expect(moved.address.country).toBe("Portugal");
});
test("does not change the original user's city", () => {
  const maya = { name: "Maya", address: { city: "Lisbon", country: "Portugal" } };
  moveToCity(maya, "Porto");
  expect(maya.address.city).toBe("Lisbon");
});
test("the new user has its own address object", () => {
  const maya = { name: "Maya", address: { city: "Lisbon", country: "Portugal" } };
  const moved = moveToCity(maya, "Porto");
  expect(moved).not.toBe(maya);
  expect(moved.address).not.toBe(maya.address);
});
```

hint: `{ ...user }` is a **shallow** copy — `copy.address` is still the very same object as `user.address`.
hint: You need a new address object too: `{ ...user.address, city: newCity }`.
hint: Put it together: `return { ...user, address: { ...user.address, city: newCity } };` (or deep-copy with `structuredClone(user)` first and then change the copy).
:::

## Recap

This was a deep one — well done! "Two labels, one box" will help you understand countless bugs and patterns from now on.

:::summary
- **Primitives** (strings, numbers, booleans, `null`, `undefined`) are **copied** on assignment: `let b = a` gives `b` its own value.
- **Objects, arrays and functions** are shared by **reference**: `const b = a` makes two names for the **same** object.
- Changing an object through one variable is visible through every variable that references it.
- `===` on objects checks if both sides are the **same object**, not the same contents: `{ id: 1 } === { id: 1 }` is `false`.
- `const` locks which object a variable points to, not the object's contents — `user.age = 29` is fine, `user = {}` is an error.
- Functions receive a reference to objects you pass, so they can change them (a side effect). Avoid surprising changes; return new data instead.
- `{ ...obj }` and `[...list]` are **shallow** copies: nested objects stay shared. `structuredClone(obj)` makes a **deep** copy (but can't copy functions).
:::

:::glossary
- **Primitive**: A simple value like a string, number or boolean, which is copied when you assign it to another variable.
- **Reference**: A pointer to where an object lives in memory; variables holding objects store a reference, not the object itself.
- **Side effect**: When a function changes something outside itself, such as an object that was passed in.
- **Deep copy**: A copy where every nested object and array is also copied, so nothing is shared with the original.
- **structuredClone**: A built-in function that makes a deep copy of data.
:::

Next up: [String Methods Toolbox](lesson:string-methods) — slice, search, trim, pad and replace text like a pro.
