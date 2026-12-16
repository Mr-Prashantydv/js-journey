---
id: optional-chaining-nullish
title: Optional Chaining (?.) & Nullish Coalescing (??)
subtitle: Read messy data safely and give it sensible defaults
minutes: 20
---

Real-world data is messy. A user might not have filled in their address. A product from a server might be missing its rating. Some settings were never saved. And the moment your code does `user.address.city` on a user *without* an address, the whole app crashes with one of the most common errors on the web: **"Cannot read properties of undefined"**. In this lesson you'll learn two small operators, `?.` and `??`, that make your code calmly handle missing data — and that you'll find in practically every modern codebase.

:::goals
- Understand why reading missing nested data crashes
- Use optional chaining `?.` on properties, array items and methods
- Give fallback values with `??`, and know when it's better than `||`
- Fill in missing values with `??=`
:::

## The problem: data with holes

Imagine your app downloads a list of users. Most have an address, but one person skipped that part of the sign-up form:

```js run error
const users = [
  { name: "Maya", address: { city: "Lisbon" } },
  { name: "Leo" },
  { name: "Aisha", address: { city: "Nairobi" } }
];

for (const user of users) {
  console.log(user.name + " lives in " + user.address.city);
}
// Maya lives in Lisbon
// ❌ TypeError: Cannot read properties of undefined (reading 'city')
```

For Leo, `user.address` is `undefined` (the key is missing). Reading `.city` **of `undefined`** is impossible, so JavaScript throws an error — and the loop never even reaches Aisha. In a real app, that might be a blank screen.

The old way to protect against this was a chain of `&&` checks:

```js
const city = user && user.address && user.address.city;
```

It works ("only continue if the previous part exists"), but it repeats itself, and with deeper data it gets long and hard to read: `order && order.customer && order.customer.address && order.customer.address.zip`... There's a much nicer way.

:::realworld
This crash is everywhere because data often comes from **outside** your code: a server's API, a form, a saved file, a third-party service. You don't control it, fields are optional, and older records may be missing newer fields. Professional apps are written to expect holes in the data.
:::

## Optional chaining: ?.

Put a question mark before the dot — `?.` — and JavaScript checks first: *"is the thing on the left `null` or `undefined`?"*

- If **yes**, it stops right there and the whole expression gives `undefined` — no error.
- If **no**, it continues like a normal dot.

```js run
const users = [
  { name: "Maya", address: { city: "Lisbon" } },
  { name: "Leo" },
  { name: "Aisha", address: { city: "Nairobi" } }
];

for (const user of users) {
  console.log(user.name + " lives in " + user.address?.city);
}
// Maya lives in Lisbon
// Leo lives in undefined
// Aisha lives in Nairobi
```

No crash! For Leo, `user.address` is `undefined`, so `user.address?.city` stops and gives `undefined`. ("lives in undefined" isn't pretty yet — we'll fix that with `??` in a moment.)

| Expression | When `user.address` is an object | When it's `undefined` or `null` |
| --- | --- | --- |
| `user.address.city` | the city | 💥 `TypeError` |
| `user.address?.city` | the city | `undefined` |

:::analogy
Think of `?.` as **knocking before you open a door**. A normal dot walks straight through — and if there's no door there (`undefined`), you crash into the wall. With `?.` you knock first: if nobody's home, you calmly walk away empty-handed (`undefined`) instead of crashing.
:::

You can chain several `?.` in a row, one for each step that might be missing. The bracket form `?.[ ]` works for keys stored in variables:

```js run
const order = {
  id: 5012,
  customer: { name: "Leo", address: null }
};

console.log(order.customer?.address?.zip); // undefined
console.log(order.shipping?.trackingCode); // undefined

const field = "name";
console.log(order.customer?.[field]); // Leo
```

### ?. only protects the step right after it

`?.` checks **only** the value right before it. In `user?.address.city`, it protects you if `user` is missing — but if `user` exists and `address` is missing, `.city` still crashes. Put `?.` at **every** step that might be missing: `user?.address?.city`.

Also, once `?.` finds `null`/`undefined`, it skips the **entire rest of the chain**. That's why `order.shipping?.trackingCode.toUpperCase()` doesn't crash when there's no `shipping` — it stops at the `?.`.

:::quiz
`const profile = { user: { name: "Maya" } };` — which line **crashes**?

- [ ] `profile.user?.age`
- [x] `profile.settings.theme`
- [ ] `profile.settings?.theme`
- [ ] `profile?.user?.name`
---
`profile.settings` is `undefined`, and `undefined.theme` throws a `TypeError`. With `?.` (`profile.settings?.theme`) you'd get `undefined` instead. `profile.user?.age` doesn't crash either: `user` exists, and reading a missing key (`age`) gives `undefined`.
:::

## ?. with arrays and methods

`?.` comes in three shapes. You've seen the first two:

| Shape | Use it for | Example |
| --- | --- | --- |
| `obj?.prop` | a property that might not exist | `user?.email` |
| `obj?.[expr]` | array items and keys in variables | `list?.[0]`, `obj?.[key]` |
| `fn?.()` | calling a function only if it exists | `options.onDone?.()` |

```js run
const playlist = { title: "Road Trip", songs: [] };
const noPlaylist = null;

// The first song, if there is one
console.log(playlist.songs[0]?.title); // undefined (the list is empty)
console.log(noPlaylist?.songs[0]); // undefined (no playlist at all)

// Call a method only if it exists
const saveButton = {
  label: "Save",
  onClick() {
    return "Saved!";
  }
};
const homeLink = { label: "Home" };

console.log(saveButton.onClick?.()); // Saved!
console.log(homeLink.onClick?.()); // undefined (no onClick, no crash)
```

`fn?.()` is very common for **optional callbacks**: a function that says "if you gave me an `onSuccess` function, I'll call it; if not, no problem."

:::mistake Using ?. to assign
`?.` is for **reading** only. You can't use it on the left side of `=`:

```js run error
const user = {};
user?.name = "Maya"; // ❌ SyntaxError: Invalid left-hand side in assignment
```

To set a value, make sure the object exists first, then use a normal dot: `user.name = "Maya";`
:::

Finally, as handy as `?.` is, it's possible to overdo it.

:::warning Don't sprinkle ?. everywhere
Use `?.` only where a value is **allowed** to be missing. If something *must* exist — like the `id` of an order you're saving — a crash is actually useful: it tells you about a real bug right away. Writing `?.` on every single dot hides those bugs and leaves you with mysterious `undefined`s later.
:::

## Nullish coalescing: ??

Optional chaining gives you `undefined` when something is missing. Usually you then want a **fallback value** instead — "Unknown city", a default volume, a placeholder picture. That's what `??` is for:

```js
value ?? fallback
```

It means: *"use `value` — unless it's `null` or `undefined`, then use `fallback`."* (**Nullish** is a nickname for "`null` or `undefined`".)

```js run
const user = { name: "Leo" };

const city = user.address?.city ?? "Unknown city";
console.log(city); // Unknown city
```

### Why not ||?

You learned in [Truthy & Falsy](lesson:truthy-falsy) that `||` can give defaults too. The difference: `||` replaces **every falsy** value, including `0`, `""` and `false` — which are often perfectly good values! `??` only replaces `null` and `undefined`:

```js run
const settings = { volume: 0, darkMode: false, username: "" };

console.log(settings.volume || 50); // 50 ❌ the user chose 0 (mute)!
console.log(settings.volume ?? 50); // 0 ✅

console.log(settings.darkMode || true); // true ❌ the user turned it off!
console.log(settings.darkMode ?? true); // false ✅

console.log(settings.fontSize ?? 16); // 16 (missing, so the fallback is used)
```

| Value on the left | `value || "default"` | `value ?? "default"` |
| --- | --- | --- |
| `undefined` | `"default"` | `"default"` |
| `null` | `"default"` | `"default"` |
| `0` | `"default"` | `0` |
| `""` (empty string) | `"default"` | `""` |
| `false` | `"default"` | `false` |
| `"Maya"` | `"Maya"` | `"Maya"` |

:::tip Which one should I use?
- Use **`??`** when `0`, `""` or `false` are valid values that should be kept — quantities, volumes, scores, prices, on/off switches. This is the right choice most of the time.
- Use **`||`** when you really want to replace *any* falsy value — for example, treating an empty name `""` as "no name": `name || "Anonymous"`.
:::

:::quiz
A shop item has `{ stock: 0 }`. Which line correctly shows `0` when stock is `0`, but `"?"` when stock is missing?

- [ ] `item.stock || "?"`
- [x] `item.stock ?? "?"`
- [ ] `item.stock && "?"`
- [ ] `item?.stock || "?"`
---
`??` only uses the fallback for `null` and `undefined`, so a real `0` is kept. `||` treats `0` as falsy and wrongly shows `"?"` (with or without `?.`), and `&&` gives `"?"` whenever the stock is a positive number — the opposite of what we want.
:::

## Better together: ?. and ??

`?.` safely reaches into data that might be missing; `??` provides a fallback for whatever's not there. Together they're the standard way to read optional data:

```js run
const apiUsers = [
  { name: "Maya", profile: { city: "Lisbon", followers: 1200 } },
  { name: "Leo", profile: { followers: 0 } },
  { name: "Aisha" }
];

for (const user of apiUsers) {
  const city = user.profile?.city ?? "somewhere";
  const followers = user.profile?.followers ?? 0;
  console.log(`${user.name} from ${city} has ${followers} followers`);
}
// Maya from Lisbon has 1200 followers
// Leo from somewhere has 0 followers
// Aisha from somewhere has 0 followers
```

Every user is shown, nobody crashes the loop, and Leo's real `0` followers is kept as `0`.

:::realworld
You'll see this pattern in almost every modern web app:

- `post.author?.avatarUrl ?? "/images/default-avatar.png"` — a placeholder picture when a user has no avatar.
- `response.data?.items ?? []` — an empty list when the server returns nothing, so `.map()` still works.
- `product.rating?.average ?? "No reviews yet"` — on shopping sites like Amazon or Etsy.
:::

One small rule applies when you combine `??` with other logical operators.

:::mistake Mixing ?? with || or && without parentheses
JavaScript refuses to guess what you meant when `??` is mixed with `||` or `&&`:

```js run error
const user = {};
const label = user.nickname || user.name ?? "Guest"; // ❌ SyntaxError
```

Add parentheses to say which part goes first: `(user.nickname || user.name) ?? "Guest"`.
:::

## Filling in defaults with ??=

Sometimes you don't want a new variable — you want to **fill in** a missing property on an object. The `??=` operator assigns a value **only if** the current one is `null` or `undefined`:

```js run
const config = { theme: "dark", fontSize: 0 };

config.theme ??= "light"; // already "dark": left alone
config.fontSize ??= 16; // 0 is a real value: left alone
config.language ??= "en"; // missing: set to "en"

console.log(config); // { theme: "dark", fontSize: 0, language: "en" }
```

`a ??= b` is a short way of writing `a ?? (a = b)`: "if `a` is nullish, assign `b` to it".

It's handy for collecting things into groups without first checking whether the group exists:

```js run
const tasksByDay = {};

function addTask(day, task) {
  tasksByDay[day] ??= []; // create the list the first time we see this day
  tasksByDay[day].push(task);
}

addTask("Mon", "Gym");
addTask("Tue", "Dentist");
addTask("Mon", "Groceries");

console.log(tasksByDay); // { Mon: ["Gym", "Groceries"], Tue: ["Dentist"] }
```

`??=` has two siblings, `||=` and `&&=`. You'll meet them in [Handy Modern Shortcuts](lesson:modern-shortcuts).

:::quiz
What does `prefs` look like at the end?

```js
const prefs = { sound: false, size: null };
prefs.sound ??= true;
prefs.size ??= "M";
```

- [ ] `{ sound: true, size: "M" }`
- [x] `{ sound: false, size: "M" }`
- [ ] `{ sound: false, size: null }`
- [ ] `{ sound: true, size: null }`
---
`??=` only assigns when the current value is `null` or `undefined`. `sound` is `false` — a real value — so it's kept. `size` is `null`, so it gets `"M"`.
:::

## Practice time

Time to make some code crash-proof. Remember: `?.` to reach in safely, `??` for fallbacks, `??=` to fill in gaps.

:::exercise Where do you live?
Write a function `getCity(user)` that returns the user's city from `user.address.city`. If the user has no `address`, or the address has no `city`, return `"Unknown city"`. It must never crash — not even if `user` itself is `null` or `undefined`.

Examples:
- `getCity({ name: "Maya", address: { city: "Lisbon" } })` → `"Lisbon"`
- `getCity({ name: "Leo" })` → `"Unknown city"`
- `getCity(null)` → `"Unknown city"`

```js starter
function getCity(user) {
  return user.address.city;
}
```

```js solution
function getCity(user) {
  return user?.address?.city ?? "Unknown city";
}
```

```js tests
test("returns the city when it exists", () => {
  expect(getCity({ name: "Maya", address: { city: "Lisbon" } })).toBe("Lisbon");
});
test("returns 'Unknown city' when there is no address", () => {
  expect(getCity({ name: "Leo" })).toBe("Unknown city");
});
test("returns 'Unknown city' when the address has no city", () => {
  expect(getCity({ name: "Aisha", address: { country: "Kenya" } })).toBe("Unknown city");
});
test("doesn't crash when the user is null or undefined", () => {
  expect(getCity(null)).toBe("Unknown city");
  expect(getCity(undefined)).toBe("Unknown city");
});
```

hint: Put `?.` at every step that might be missing: `user?.address?.city`.
hint: Add the fallback at the end with `?? "Unknown city"`.
:::

:::exercise Turn it down
A music app stores settings like `{ audio: { volume: 30 } }`, but `audio` or `volume` may be missing. Write `getVolume(settings)` that returns the saved volume, or `50` if there is none.

A volume of `0` means "muted" and is a **real** setting — it must be returned as `0`, not replaced by `50`!

Examples:
- `getVolume({ audio: { volume: 30 } })` → `30`
- `getVolume({ audio: { volume: 0 } })` → `0`
- `getVolume({})` → `50`

```js starter
function getVolume(settings) {
  // your code here
}
```

```js solution
function getVolume(settings) {
  return settings?.audio?.volume ?? 50;
}
```

```js tests
test("returns the saved volume (30)", () => {
  expect(getVolume({ audio: { volume: 30 } })).toBe(30);
});
test("keeps a volume of 0 (muted)", () => {
  expect(getVolume({ audio: { volume: 0 } })).toBe(0);
});
test("returns 50 when there are no audio settings", () => {
  expect(getVolume({})).toBe(50);
});
test("returns 50 when the volume is missing", () => {
  expect(getVolume({ audio: { muteOnStart: true } })).toBe(50);
});
```

hint: Reach in safely with `settings?.audio?.volume`.
hint: Use `??`, not `||` — `||` would turn `0` into `50`.
:::

:::exercise Fill in the gaps
Write a function `fillDefaults(profile)` that fills in any **missing** (`null` or `undefined`) fields of a profile object and returns the same object:

- `theme` → `"light"`
- `fontSize` → `16`
- `notifications` → `true`

Existing values must be kept — including `0`, `""` and `false`.

Example:

```js
fillDefaults({ theme: "dark", notifications: false });
// → { theme: "dark", notifications: false, fontSize: 16 }
```

```js starter
function fillDefaults(profile) {
  // your code here
  return profile;
}
```

```js solution
function fillDefaults(profile) {
  profile.theme ??= "light";
  profile.fontSize ??= 16;
  profile.notifications ??= true;
  return profile;
}
```

```js tests
test("fills every field of an empty profile", () => {
  expect(fillDefaults({})).toEqual({ theme: "light", fontSize: 16, notifications: true });
});
test("keeps existing values", () => {
  expect(fillDefaults({ theme: "dark", notifications: false })).toEqual({ theme: "dark", fontSize: 16, notifications: false });
});
test("keeps 0 as a real font size", () => {
  expect(fillDefaults({ fontSize: 0 }).fontSize).toBe(0);
});
test("replaces null values", () => {
  expect(fillDefaults({ theme: null }).theme).toBe("light");
});
```

hint: `??=` assigns only when the current value is `null` or `undefined`.
hint: One line per field, e.g. `profile.theme ??= "light";`
:::

## Recap

With `?.` and `??` in your toolbox, messy real-world data can't crash your app anymore — and your defaults won't eat valid zeros.

:::summary
- Reading a property of `undefined` or `null` throws a `TypeError` — a very common crash with incomplete data.
- Optional chaining `a?.b` gives `undefined` instead of crashing when `a` is `null` or `undefined`.
- `?.` comes in three forms: `obj?.prop`, `obj?.[key]` / `list?.[0]`, and `fn?.()` to call a function only if it exists.
- `?.` only protects the step right after it — use it at every step that may be missing: `user?.address?.city`.
- Nullish coalescing `a ?? b` uses `b` only when `a` is `null` or `undefined`; `||` also replaces `0`, `""` and `false`.
- The everyday combo: `user.profile?.city ?? "Unknown"`.
- `a ??= b` assigns `b` only if `a` is `null` or `undefined` — great for filling in defaults.
- `?.` can't be used on the left of `=`, and `??` can't be mixed with `||`/`&&` without parentheses.
:::

:::glossary
- **Optional chaining**: The `?.` operator, which stops and returns `undefined` instead of crashing when the value before it is `null` or `undefined`.
- **Nullish**: A word meaning "either `null` or `undefined`".
- **Nullish coalescing**: The `??` operator, which picks the right-hand value only when the left-hand value is nullish.
- **Nullish assignment**: The `??=` operator, which assigns a value only if the variable or property is currently nullish.
:::

Next up: [Map & Set](lesson:map-and-set) — two collections built for lookups and unique values.
