---
id: booleans-null-undefined
title: Booleans, null & undefined
subtitle: Yes, no, and "nothing here"
minutes: 15
---

Is the user logged in? Is the song playing? Is this item in stock? Has the message been read? Apps ask yes/no questions **thousands of times a second**, and JavaScript has a special type just for the answers. And sometimes the honest answer to "what's in here?" is *nothing at all* — so JavaScript has two special values for that too. Let's meet them.

:::goals
- Use `true` and `false` to store yes/no information
- See how comparisons produce booleans
- Name boolean variables so they read like questions
- Understand the difference between `undefined` and `null`
- Know where these values show up, and what `typeof` says about them
:::

## true and false

A **boolean** is a value that can only be one of two things: **`true`** or **`false`**. That's the whole type — just two possible values. It's named after George Boole, a 19th-century mathematician who worked out the math of true-and-false logic.

```js run
const isLoggedIn = true;
const hasNewMessages = false;

console.log(isLoggedIn); // true
console.log(hasNewMessages); // false
console.log(typeof isLoggedIn); // boolean
```

:::analogy
A boolean is like a **light switch**: it's either on (`true`) or off (`false`). There's no "half on", no "maybe" — exactly two positions.
:::

Notice there are **no quotes** around `true` and `false`. They're special values built into JavaScript. With quotes, they'd just be text:

```js run
console.log(typeof true); // boolean
console.log(typeof "true"); // string
```

:::realworld
Booleans are everywhere in real apps:
- Settings toggles: dark mode on or off (`isDarkMode`), notifications on or off
- The "Remember me" checkbox on a login page
- Whether a video is playing or paused (`isPlaying`)
- Whether a product is in stock (`isInStock`), or a user has a premium account (`isPremium`)
:::

## Comparisons give you booleans

You'll rarely type `true` or `false` by hand. Most booleans come from **asking a question** about other values — a **comparison**:

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `>` | greater than | `5 > 3` | `true` |
| `<` | less than | `5 < 3` | `false` |
| `>=` | greater than or equal to | `18 >= 18` | `true` |
| `<=` | less than or equal to | `7 <= 4` | `false` |

```js run
console.log(5 > 3); // true
console.log(2 > 10); // false
console.log(18 >= 18); // true
console.log(7 <= 4); // false
```

The answer to a comparison is a normal value, so you can **store it in a variable**:

```js run
const age = 20;
const votingAge = 18;
const canVote = age >= votingAge;
console.log(canVote); // true

const cartTotal = 35;
const freeShippingMinimum = 50;
const getsFreeShipping = cartTotal >= freeShippingMinimum;
console.log(getsFreeShipping); // false
```

You've seen another boolean-maker already: the string method `includes()` from the last lesson returns `true` or `false`. There's also `===`, which checks whether two values are exactly equal — you'll learn it, and all the comparison rules, in [Comparing Values](lesson:comparison-operators).

Why do booleans matter so much? In the next module, they become the **steering wheel** of your programs: *if* something is `true`, do this; otherwise, do that. Every decision an app makes comes down to a boolean.

:::quiz
What does this print?

```js
const price = 30;
const budget = 25;
const canAfford = budget >= price;
console.log(canAfford);
```

- [ ] true
- [x] false
- [ ] 25
- [ ] canAfford
---
The comparison asks: "Is `25` greater than or equal to `30`?" No — so it produces `false`, which gets stored in `canAfford` and printed.
:::

## Naming booleans

A boolean answers a yes/no question, so its name should **read like that question**. The usual trick is to start with a word like `is`, `has`, `can` or `should`:

| ❌ Unclear | ✅ Clear | Reads like... |
| --- | --- | --- |
| `open` | `isOpen` | "Is it open?" |
| `login` | `isLoggedIn` | "Is the user logged in?" |
| `paid` | `hasPaid` | "Has the customer paid?" |
| `edit` | `canEdit` | "Can this user edit?" |
| `isNotHidden` | `isVisible` | "Is it visible?" |

That last row matters: avoid **negative** names. `isNotHidden = false` means "it's not *not* hidden"... which means it's hidden. Your brain shouldn't have to untangle double negatives! Name the positive version instead.

:::quiz
You need a boolean that says whether the shopping cart has nothing in it. Which name is best?

- [ ] `cart`
- [ ] `emptyCart`
- [x] `isCartEmpty`
- [ ] `cartIsNotFull`
---
`isCartEmpty` reads like a clear yes/no question: "Is the cart empty?" `cart` sounds like it holds the cart itself, `emptyCart` sounds like an action ("empty the cart!"), and `cartIsNotFull` is a negative that means something different.
:::

## undefined: no value yet

Now for the "nothing" values. The first one is **`undefined`**. It means **"no value has been given yet."** JavaScript uses it automatically whenever something exists but has nothing in it.

The most common place you'll see it: a variable created with `let` but without a value:

```js run
let nickname;
console.log(nickname); // undefined

nickname = "Ace";
console.log(nickname); // Ace
```

Other places `undefined` shows up:

- Reading a position that doesn't exist: `"cat"[10]` gives `undefined`.
- Later in the course: missing information in objects, missing inputs to functions, and functions that don't hand back a result.

Remember back in [Your First Lines of Code](lesson:first-code), when the real browser console showed `undefined` after your `console.log`? Now you know what that meant: `console.log` prints something, but doesn't hand back any value — so the console showed "no value": `undefined`.

A `const` can't be left empty, though. Since it can never get a value later, JavaScript insists on a value right away:

```js run error
const birthday; // ❌ SyntaxError: Missing initializer in const declaration
```

## null: empty on purpose

The second "nothing" value is **`null`**. It means **"empty on purpose."** JavaScript doesn't put `null` into your variables by itself — *you* use it to say: *"I know about this thing, and there's deliberately nothing here right now."*

```js run
let selectedSong = null; // nothing selected yet — on purpose
console.log(selectedSong); // null

selectedSong = "Sunny Morning";
console.log(selectedSong); // Sunny Morning

selectedSong = null; // the user cleared their selection
console.log(selectedSong); // null
```

:::analogy
Imagine two boxes on a shelf, both empty:
- **`undefined`** is a box with a label but nobody has put anything in it yet. It's empty because nobody got around to filling it.
- **`null`** is a box you **emptied on purpose** and marked with a note: *"intentionally empty."*
:::

| | `undefined` | `null` |
| --- | --- | --- |
| **Meaning** | No value yet / missing | Empty on purpose |
| **Who usually sets it** | JavaScript, automatically | You (and some built-in tools), deliberately |
| **`typeof`** | `"undefined"` | `"object"` (the old bug!) |
| **Example** | `let score;` | `let winner = null;` |

A practical rule many teams follow: **let JavaScript produce `undefined`; when *you* want to say "empty", use `null`.** Many languages have just one "nothing" value; JavaScript ended up with two, mostly for historical reasons. Using them consistently keeps your code's meaning clear.

:::realworld
When an app loads data from a server, missing information often arrives as `null`. A user profile might contain `"profilePhoto": null` (the user has no photo) or `"middleName": null` (they have no middle name). Later in the course, you'll also see built-in tools return `null` to mean "I looked, and found nothing" — for example, when you search a web page for an element that doesn't exist.
:::

:::quiz
A user deliberately removes their profile photo. Which value should your `profilePhoto` variable hold?

- [ ] `undefined`
- [x] `null`
- [ ] `"null"`
- [ ] `false`
---
The photo is **intentionally** empty, which is exactly what `null` means. `undefined` suggests it was never set, `"null"` is just a 4-letter string, and `false` answers a yes/no question rather than saying "no photo".
:::

## Telling them apart

Here's what `typeof` says about all three:

```js run
console.log(typeof true); // boolean
console.log(typeof undefined); // undefined
console.log(typeof null); // object  ← the famous bug from the Data Types lesson
```

Remember: `typeof null` giving `"object"` is a bug from 1995 that will never be fixed. `null` is a primitive value, not an object.

:::mistake Putting special values in quotes
`true`, `false`, `null` and `undefined` are special values — **not** text. Quotes turn them into ordinary strings, which behave completely differently:

```js run
const isMember = "false"; // ❌ a 5-letter string, not a boolean!
console.log(typeof isMember); // string

const isAdmin = false; // ✅ a real boolean
console.log(typeof isAdmin); // boolean
```

This bug is sneaky because both versions *print* the same word. Check with `typeof` when in doubt.
:::

## Practice time

Time to practice with yes, no and nothing. Press **Run tests** to check each challenge.

:::exercise Settings panel
Set up two settings for an app:

1. Create a `const` called `isDarkMode` holding the boolean `true`.
2. Create a `let` called `hasUnreadMessages` holding the boolean `false`.
3. A new message arrives! Change `hasUnreadMessages` to `true`.
4. Print both variables with **one** `console.log`, separated by a comma (it should print `true true`).

```js starter
// 1. isDarkMode

// 2. hasUnreadMessages

// 3. A new message arrives

// 4. Print both

```

```js solution
const isDarkMode = true;
let hasUnreadMessages = false;

hasUnreadMessages = true;

console.log(isDarkMode, hasUnreadMessages);
```

```js tests
test("isDarkMode is the boolean true (not the string \"true\")", () => {
  expect(isDarkMode).toBe(true);
});
test("hasUnreadMessages starts as false, created with let", () => {
  expect($code).toMatch(/let\s+hasUnreadMessages\s*=\s*false/);
});
test("hasUnreadMessages ends up as the boolean true", () => {
  expect(hasUnreadMessages).toBe(true);
});
test("prints: true true", () => {
  expect($logs).toContain("true true");
});
```

hint: Booleans have no quotes: `const isDarkMode = true;`
hint: To change a `let`, write its name and `=` again, without `let`: `hasUnreadMessages = true;`
hint: Print with `console.log(isDarkMode, hasUnreadMessages);`
:::

:::exercise Ticket checker
A cinema needs to check two things about a customer. Use **comparisons** (don't type `true` or `false` yourself!):

1. Create `isAdult`: is `age` greater than or equal to `18`?
2. Create `canAffordTicket`: is `walletMoney` greater than or equal to `ticketPrice`?
3. Print this with a template literal: `Adult: false, can afford: true`

```js starter
const age = 16;
const walletMoney = 20;
const ticketPrice = 12;

// 1. isAdult

// 2. canAffordTicket

// 3. Print the result

```

```js solution
const age = 16;
const walletMoney = 20;
const ticketPrice = 12;

const isAdult = age >= 18;
const canAffordTicket = walletMoney >= ticketPrice;

console.log(`Adult: ${isAdult}, can afford: ${canAffordTicket}`);
```

```js tests
test("isAdult is false", () => {
  expect(isAdult).toBe(false);
});
test("canAffordTicket is true", () => {
  expect(canAffordTicket).toBe(true);
});
test("both values come from comparisons (not typed in by hand)", () => {
  expect($code).toMatch(/isAdult\s*=\s*[^;\n]*(>=|<=|>|<)/);
  expect($code).toMatch(/canAffordTicket\s*=\s*[^;\n]*(>=|<=|>|<)/);
});
test("prints: Adult: false, can afford: true", () => {
  expect($logs).toContain("Adult: false, can afford: true");
});
```

hint: "Greater than or equal to" is `>=`. So: `const isAdult = age >= 18;`
hint: Compare the two variables: `const canAffordTicket = walletMoney >= ticketPrice;`
hint: Booleans can go inside `${ }` just like any other value.
:::

:::exercise Nothing to see here
A music player starts with nothing playing and no playlist selected. Show the difference between `undefined` and `null`:

1. Create a `let` called `currentSong` **without** giving it a value, and print it.
2. Create a `let` called `selectedPlaylist` set to `null` on purpose, and print it.
3. Give `currentSong` the value `"Sunny Morning"`, and print it.

The console should show `undefined`, then `null`, then `Sunny Morning`.

```js starter
// 1. currentSong with no value — then print it

// 2. selectedPlaylist, empty on purpose — then print it

// 3. Give currentSong a value — then print it

```

```js solution
let currentSong;
console.log(currentSong);

let selectedPlaylist = null;
console.log(selectedPlaylist);

currentSong = "Sunny Morning";
console.log(currentSong);
```

```js tests
test("currentSong is created without a value (let currentSong;)", () => {
  expect($code).toMatch(/let\s+currentSong\s*;/);
});
test("selectedPlaylist is null", () => {
  expect(selectedPlaylist).toBeNull();
});
test("currentSong ends up as \"Sunny Morning\"", () => {
  expect(currentSong).toBe("Sunny Morning");
});
test("prints undefined, then null, then Sunny Morning", () => {
  expect($logs).toEqual(["undefined", "null", "Sunny Morning"]);
});
```

hint: A variable with no value: `let currentSong;` — just the name and a semicolon.
hint: `null` has no quotes: `let selectedPlaylist = null;`
hint: Print after each step, so you get three lines in total.
:::

## Recap

You now know every primitive value you'll use daily: strings, numbers, booleans, `undefined` and `null`. That's the complete set of everyday building blocks! 🎉

:::summary
- A **boolean** is either `true` or `false`, written without quotes. `"true"` with quotes is a string, not a boolean.
- Comparisons produce booleans: `5 > 3` → `true`, and you can store the result: `const canVote = age >= 18;`
- The comparison operators `>`, `<`, `>=` and `<=` mean greater than, less than, greater than or equal to, and less than or equal to.
- Name booleans like yes/no questions: `isLoggedIn`, `hasPaid`, `canEdit`. Avoid negative names like `isNotHidden`.
- `undefined` means "no value yet". JavaScript sets it automatically, for example in `let nickname;`.
- `null` means "empty on purpose". You set it yourself: `let winner = null;`.
- `typeof true` → `"boolean"`, `typeof undefined` → `"undefined"`, and `typeof null` → `"object"` (a historical bug).
:::

:::glossary
- **Boolean**: A value that is either `true` or `false`.
- **Comparison operator**: A symbol that compares two values and gives a boolean, like `>` or `<=`.
- **undefined**: JavaScript's automatic value meaning "no value has been given yet".
- **null**: A value you use on purpose to mean "this is intentionally empty".
:::

Next up: [Type Conversion](lesson:type-conversion) — turn text into numbers (and back again), and learn the strange things JavaScript does when types mix.
