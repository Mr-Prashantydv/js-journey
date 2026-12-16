---
id: truthy-falsy
title: Truthy & Falsy
subtitle: How JavaScript decides what counts as "yes"
minutes: 18
---

So far, every `if` you've written had a real `true` or `false` inside it. But what happens if you write `if (username)` — with a piece of text instead of a boolean? JavaScript doesn't complain. It quietly decides whether that value counts as a "yes" or a "no". Professional developers use this every day to write short, clear checks like *"if the user typed something"* or *"use 'Guest' if there's no name"* — and they also know the one trap it hides. By the end of this lesson, so will you.

:::goals
- Know the 8 **falsy** values by heart
- Understand that everything else is **truthy** — even `"0"` and `"false"`
- Write short checks like `if (name)` and `if (!email)`
- Use `||` to provide default values and `&&` as a guard
- Spot the trap when `0` or `""` are valid values
:::

## When a condition isn't a boolean

Run this and see what happens:

```js run
const username = "Maya";

if (username) {
  console.log(`Hello, ${username}!`);
}
// Hello, Maya!
```

An `if` needs a yes-or-no answer. When you give it some other value, JavaScript converts it to a boolean behind the scenes — exactly like the `Boolean()` function you met in [Type Conversion](lesson:type-conversion). Every value in JavaScript falls into one of two groups:

- **Truthy** values act like `true` in a condition.
- **Falsy** values act like `false` in a condition.

`"Maya"` is truthy, so the block runs. If `username` were an empty string `""`, it would be falsy, and the block would be skipped.

:::analogy
Imagine asking a friend: *"Got anything in your pockets?"* If they're empty, the answer is **no**. If there's *anything* in there — keys, a coin, even an old crumpled receipt — the answer is **yes**.

Falsy values are JavaScript's "empty pockets": zero, empty text, nothing, not-set, not-a-number. Everything else counts as "something", so it's truthy — even values that *look* empty to a human, like the text `"0"` (that's the crumpled receipt: still something!).
:::

## The falsy list

Here's the good news: there are only **eight** falsy values you need to know. Learn this list and you know the whole rule.

| Falsy value | What it is |
| --- | --- |
| `false` | The boolean `false` itself |
| `0` | The number zero |
| `-0` | Negative zero (yes, JavaScript has one!) |
| `0n` | Zero as a BigInt |
| `""` | An empty string (also `''` or an empty template literal) |
| `null` | "Intentionally empty" |
| `undefined` | "No value yet" |
| `NaN` | "Not a Number" |

Let's prove it — `Boolean()` shows how a value behaves inside an `if`:

```js run
console.log(Boolean(false)); // false
console.log(Boolean(0)); // false
console.log(Boolean(-0)); // false
console.log(Boolean(0n)); // false
console.log(Boolean("")); // false
console.log(Boolean(null)); // false
console.log(Boolean(undefined)); // false
console.log(Boolean(NaN)); // false
```

:::tip How to remember it
Almost every falsy value means **"zero, empty or missing"**: zero (`0`, `-0`, `0n`), empty (`""`), missing (`null`, `undefined`), broken number (`NaN`) — plus `false` itself. In everyday code, the ones you'll meet most are `0`, `""`, `null` and `undefined`.

(To be complete: web browsers have one more, very strange falsy object called `document.all`, a leftover from the 1990s kept so that ancient websites still work. You will almost certainly never use it — the eight above are the ones that matter.)
:::

:::quiz
Which of these values are **falsy**? (Select all that apply.)

- [x] `0`
- [ ] `"0"`
- [x] `null`
- [ ] `"false"`
---
`0` and `null` are on the falsy list. `"0"` and `"false"` are **strings that contain characters** — they are not empty, so they are truthy. Only the empty string `""` is falsy.
:::

## Everything else is truthy

If a value is not on the falsy list, it's truthy. Some of these surprise even experienced developers:

```js run
console.log(Boolean("hello")); // true
console.log(Boolean("0")); // true  (text containing the digit 0)
console.log(Boolean("false")); // true  (text containing a word)
console.log(Boolean(" ")); // true  (a space is still a character)
console.log(Boolean(-5)); // true  (any number except 0 and NaN)
console.log(Boolean(Infinity)); // true
console.log(Boolean([])); // true  (an empty list!)
console.log(Boolean({})); // true  (an empty object!)
```

The last two use **arrays** `[]` and **objects** `{}`, which you'll meet in later modules. For now, just remember: they are **always truthy**, even when they're empty.

:::warning "false" is not false
A very real bug: settings saved as text. If a "dark mode" setting comes back as the **string** `"false"`, then `if (darkMode)` still runs — because `"false"` is a non-empty string, so it's truthy. When a value might be text, compare it explicitly: `if (darkMode === "true")`.
:::

:::quiz
What does this print?

```js
const answer = "0";

if (answer) {
  console.log("You answered!");
} else {
  console.log("No answer yet.");
}
```

- [x] You answered!
- [ ] No answer yet.
- [ ] 0
---
`answer` is the **string** `"0"`, which contains one character, so it's truthy. The `if` block runs. Only the **number** `0` would be falsy here.
:::

## Shorter checks: if (value)

Truthy and falsy let you write very common checks in a short, readable way. Instead of comparing with `""`, just put the variable in the condition:

```js run
const searchText = "";

if (searchText) {
  console.log(`Searching for ${searchText}...`);
} else {
  console.log("Type something to search.");
}
// Type something to search.
```

To check that something is **missing**, put `!` in front. `!` converts the value to a boolean and then flips it:

```js run
const email = "";

if (!email) {
  console.log("Please enter your email.");
}
// Please enter your email.
```

| Long version | Short version | Read it as |
| --- | --- | --- |
| `if (name !== "")` | `if (name)` | "if there is a name" |
| `if (name === "")` | `if (!name)` | "if there's no name" |
| `const hasName = Boolean(name);` | `const hasName = !!name;` | "is there a name? (as a real boolean)" |

The short versions are actually a bit **stronger**: `if (name)` also says no to `null` and `undefined`, which is usually exactly what you want.

That last row uses **double NOT** (`!!`): the first `!` turns the value into a boolean and flips it, the second flips it back. The result is the value's true/false "meaning": `!!"Maya"` is `true`, `!!""` is `false`.

:::realworld
- **Forms:** `if (!email)` → show the red *"This field is required"* message.
- **Notification badges:** `if (unreadCount)` → show the little red bubble. With `0` unread messages, the badge stays hidden.
- **Search boxes:** `if (searchText)` → only search when the user actually typed something.
:::

## || for default values

In [Logical Operators](lesson:logical-operators) you saw that `||` doesn't always give back `true` or `false`. Now you can understand exactly what it does:

> `a || b` looks at `a`. If `a` is **truthy**, the result is `a`. If `a` is **falsy**, the result is `b`.

This makes `||` perfect for **default values** — a backup value to use when the real one is missing:

```js run
const savedName = "";
const displayName = savedName || "Guest";
console.log(`Hello, ${displayName}!`); // Hello, Guest!

const savedLanguage = "es";
const language = savedLanguage || "en";
console.log(language); // es
```

| Expression | Result | Why |
| --- | --- | --- |
| `"Sam" \|\| "Guest"` | `"Sam"` | Left side is truthy → keep it |
| `"" \|\| "Guest"` | `"Guest"` | Left side is falsy → use the right side |
| `null \|\| "Guest"` | `"Guest"` | Left side is falsy |
| `undefined \|\| 10` | `10` | Left side is falsy |
| `0 \|\| 10` | `10` | `0` is falsy too! (Remember this one.) |

You can chain several: `nickname || fullName || "Anonymous"` gives the **first truthy** value, or the last one if none are truthy.

:::try
In the example above, change `savedName` to your own name and run it again. Then try `null`, `undefined` and `"   "` (just spaces). Which ones show `Guest`?
:::

## && as a guard

`&&` follows the mirror-image rule:

> `a && b` looks at `a`. If `a` is **falsy**, the result is `a` (and `b` is never looked at). If `a` is **truthy**, the result is `b`.

```js run
console.log("Sam" && "Welcome!"); // Welcome!
console.log(null && "Welcome!"); // null
console.log(0 && "Welcome!"); // 0
```

The most useful thing about this is the **guard** you met in the Logical Operators lesson: the right side only runs when the left side is truthy. Reading the first letter of `null` would crash, but a guard stops that from ever happening:

```js run
const username = null;
const firstLetter = username && username[0];
console.log(firstLetter); // null — no crash

const city = "Lima";
const cityInitial = city && city[0];
console.log(cityInitial); // L
```

`username && username[0]` reads as *"if there is a username, give me its first letter"*. It's shorter than `username !== null && username[0]`, and it also protects against `undefined` and `""`.

:::quiz
What does this print?

```js
const city = "Oslo";
console.log(city && city.length);
```

- [ ] true
- [ ] Oslo
- [x] 4
- [ ] An error
---
`city` is `"Oslo"`, a non-empty string, so it's truthy. When the left side of `&&` is truthy, the result is the **right** side: `city.length`, which is `4`.
:::

## The 0 and "" trap

Here's the catch. Truthy/falsy checks treat `0` and `""` as "missing" — but sometimes they're **perfectly valid values**:

```js run
const savedVolume = 0; // the user chose "mute"
const volume = savedVolume || 50;
console.log(volume); // 50 ❌ — the user wanted 0!
```

The user deliberately set the volume to `0`, but `||` saw a falsy value and replaced it with the default. The same bug appears with a free item (`price` of `0`), a game score of `0`, or an empty bio the user *chose* to leave blank.

:::mistake Using || or if (value) when 0 is a real answer
When `0` (or `""`) is a valid value, don't ask "is it truthy?". Ask what you really mean: **"is it missing?"** — that is, `undefined` or `null`:

```js run
const savedVolume = 0;
let volume = savedVolume;

if (savedVolume === undefined || savedVolume === null) {
  volume = 50;
}

console.log(volume); // 0 ✅
```

This is such a common need that modern JavaScript has a special operator for it, `??` ("nullish coalescing"), which only falls back for `null` and `undefined`: `savedVolume ?? 50`. You'll learn it in [Optional Chaining & Nullish Coalescing](lesson:optional-chaining-nullish).
:::

Rule of thumb: truthy checks are great for **text that must not be empty** and for "does this exist at all?". For **numbers**, think twice — would `0` be a valid answer?

:::quiz
A game shows the player's high score, with `"none yet"` as the default. A player's high score is `0`. What does this print?

```js
const highScore = 0;
console.log(highScore || "none yet");
```

- [ ] 0
- [x] none yet
- [ ] false
---
`0` is falsy, so `||` uses the right side: `"none yet"`. That's the trap — the player *does* have a high score, it's just zero. An explicit `highScore === undefined || highScore === null` check (or `??`, later in the course) would keep the `0`.
:::

## Practice time

Use what you've learned to write short, smart checks — and to avoid the trap!

:::exercise Hello, Guest!
A website greets its visitors by name. If the visitor has no name saved (an empty string, `null` or `undefined`), it should say `Guest` instead.

1. Create a `const` called `displayName` using `||`: `username` if there is one, otherwise `"Guest"`.
2. Print exactly: `Hello, Guest!` (using a template literal with `displayName`).

```js starter
const username = "";

// 1. Create displayName with ||

// 2. Print "Hello, ...!"

```

```js solution
const username = "";

const displayName = username || "Guest";

console.log(`Hello, ${displayName}!`);
```

```js tests
test("displayName is \"Guest\" when username is empty", () => {
  expect(displayName).toBe("Guest");
});
test("prints \"Hello, Guest!\"", () => {
  expect($logs).toContain("Hello, Guest!");
});
test("uses || for the default", () => {
  expect($code).toMatch(/\|\|/);
});
test("uses a real name when there is one (we re-run your code with username = \"Maya\")", () => {
  const code = $code.replace(/(let|const)\s+username\s*=\s*[^;\n]*/, "$1 username = \"Maya\"");
  const result = new Function("console", code + "\nreturn displayName;")({ log() {} });
  expect(result).toBe("Maya");
});
test("null also becomes \"Guest\" (we re-run your code with username = null)", () => {
  const code = $code.replace(/(let|const)\s+username\s*=\s*[^;\n]*/, "$1 username = null");
  const result = new Function("console", code + "\nreturn displayName;")({ log() {} });
  expect(result).toBe("Guest");
});
```

hint: `a || b` gives `a` if it's truthy, otherwise `b`.
hint: `const displayName = username || "Guest";`
hint: `` console.log(`Hello, ${displayName}!`); ``
:::

:::exercise Sign-up form check
Before sending a sign-up form, the app checks that nothing is missing. Use **short truthy/falsy checks** (like `!email`) — not comparisons with `""`.

1. Set `errorMessage`:
   - if `email` is empty → `"Please enter your email."`
   - otherwise, if `password` is empty → `"Please enter your password."`
   - (if both are filled in, leave `errorMessage` as the empty string it starts with)
2. Then, if `errorMessage` is truthy, print it. Otherwise print `"Form looks good!"`.

With the starting values, the code should print `Please enter your email.`

```js starter
const email = "";
const password = "hunter22";
let errorMessage = "";

// 1. Set errorMessage if something is missing


// 2. Print errorMessage, or "Form looks good!"

```

```js solution
const email = "";
const password = "hunter22";
let errorMessage = "";

if (!email) {
  errorMessage = "Please enter your email.";
} else if (!password) {
  errorMessage = "Please enter your password.";
}

if (errorMessage) {
  console.log(errorMessage);
} else {
  console.log("Form looks good!");
}
```

```js tests
test("errorMessage asks for the email", () => {
  expect(errorMessage).toBe("Please enter your email.");
});
test("prints \"Please enter your email.\"", () => {
  expect($logs).toEqual(["Please enter your email."]);
});
test("uses truthy/falsy checks instead of comparing with \"\"", () => {
  expect($code).toMatch(/!\s*email/);
  expect($code).not.toMatch(/[=!]==?\s*""/);
});
test("asks for the password when only that is missing (we re-run your code with email filled in and password = \"\")", () => {
  const code = $code
    .replace(/(let|const)\s+email\s*=\s*[^;\n]*/, "$1 email = \"maya@example.com\"")
    .replace(/(let|const)\s+password\s*=\s*[^;\n]*/, "$1 password = \"\"");
  const lines = [];
  const result = new Function("console", code + "\nreturn errorMessage;")({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(result).toBe("Please enter your password.");
  expect(lines).toEqual(["Please enter your password."]);
});
test("prints \"Form looks good!\" when both are filled in (we re-run your code with both filled in)", () => {
  const code = $code.replace(/(let|const)\s+email\s*=\s*[^;\n]*/, "$1 email = \"maya@example.com\"");
  const lines = [];
  const result = new Function("console", code + "\nreturn errorMessage;")({ log: (...parts) => lines.push(parts.join(" ")) });
  expect(result).toBeFalsy();
  expect(lines).toEqual(["Form looks good!"]);
});
```

hint: `!email` is `true` when `email` is empty (or `null`/`undefined`).
hint: Step 1 is an `if` / `else if` with no `else`. Step 2 is a separate `if (errorMessage) { … } else { … }`.
hint: In step 2, an empty `errorMessage` is falsy, so the `else` prints `"Form looks good!"`.
:::

:::exercise Don't mute the mute
A music app remembers each user's volume. If no volume was ever saved (`undefined` or `null`), it should use **50**. But `0` is a real choice — it means *mute* — and must be kept!

1. Create `volume` (with `let`) so that it equals `savedVolume`, unless `savedVolume` is `undefined` or `null`, in which case it is `50`.
2. Print exactly: `Volume: 0`

Careful: `savedVolume || 50` falls into the trap from this lesson!

```js starter
const savedVolume = 0;

// 1. Create volume (keep 0, but use 50 for undefined or null)


// 2. Print "Volume: ..."

```

```js solution
const savedVolume = 0;
let volume = savedVolume;

if (savedVolume === undefined || savedVolume === null) {
  volume = 50;
}

console.log(`Volume: ${volume}`);
```

```js tests
test("keeps a saved volume of 0", () => {
  expect(volume).toBe(0);
});
test("prints \"Volume: 0\"", () => {
  expect($logs).toContain("Volume: 0");
});
test("uses 50 when nothing was saved (we re-run your code with savedVolume = undefined)", () => {
  const code = $code.replace(/(let|const)\s+savedVolume\s*=\s*[^;\n]*/, "$1 savedVolume = undefined");
  const result = new Function("console", code + "\nreturn volume;")({ log() {} });
  expect(result).toBe(50);
});
test("uses 50 for null too (we re-run your code with savedVolume = null)", () => {
  const code = $code.replace(/(let|const)\s+savedVolume\s*=\s*[^;\n]*/, "$1 savedVolume = null");
  const result = new Function("console", code + "\nreturn volume;")({ log() {} });
  expect(result).toBe(50);
});
test("keeps any other saved volume (we re-run your code with savedVolume = 80)", () => {
  const code = $code.replace(/(let|const)\s+savedVolume\s*=\s*[^;\n]*/, "$1 savedVolume = 80");
  const result = new Function("console", code + "\nreturn volume;")({ log() {} });
  expect(result).toBe(80);
});
```

hint: Start with `let volume = savedVolume;` — then only replace it when it's missing.
hint: "Missing" means `savedVolume === undefined || savedVolume === null`.
hint: Inside that `if`, write `volume = 50;`. Then print with `` `Volume: ${volume}` ``.
:::

## Recap

:::summary
- In a condition, every value acts like `true` (**truthy**) or `false` (**falsy**).
- The 8 falsy values to know: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else is truthy.
- `"0"`, `"false"`, `" "`, `[]` and `{}` are all **truthy**.
- `if (name)` means "if there is a name"; `if (!name)` means "if it's missing". `!!value` turns any value into a real boolean.
- `a || b` gives `a` if it's truthy, otherwise `b` — great for defaults: `const name = savedName || "Guest";`
- `a && b` gives `a` if it's falsy, otherwise `b` — great as a guard: `user && user[0]`.
- Trap: `0` and `""` are falsy, so `count || 10` replaces a real `0`. When 0 is valid, check `=== undefined || === null` (or use `??`, learned later).
:::

:::glossary
- **Truthy**: A value that acts like `true` when used in a condition — anything that isn't falsy.
- **Falsy**: One of the 8 values that act like `false` in a condition: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.
- **Default value**: A backup value used when the real value is missing, like `"Guest"` for a visitor with no name.
- **Double NOT (`!!`)**: Two `!` in a row, which turn any value into the real boolean `true` or `false`.
:::

Next up: [The ternary operator & switch](lesson:ternary-and-switch) — two handy shortcuts for making choices.
