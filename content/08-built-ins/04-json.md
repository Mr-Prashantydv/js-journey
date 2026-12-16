---
id: json
title: "JSON: Data as Text"
subtitle: How apps send, save and load data
minutes: 20
---

When the weather app on your phone asks a server for today's forecast, the answer travels across the internet as **text**. When a website remembers your dark-mode setting, it saves it as **text**. And the most popular format for that text is **JSON**. Every web developer works with JSON every single day, and after this lesson, so can you.

:::goals
- Explain what JSON is and where it's used
- Turn JavaScript values into JSON text with `JSON.stringify` (and make it pretty)
- Turn JSON text back into values with `JSON.parse`
- Know JSON's strict rules and what gets lost in the conversion
- Recognize that invalid JSON throws an error, and how apps handle it
:::

## Why data needs to become text

The objects and arrays you create live in your program's memory. That memory belongs to your program alone: another computer can't reach into it, and it's wiped when the program stops. So to **send** data over the internet, **save** it in a file, or **store** it in the browser, you first have to turn it into plain **text**, a format any program can read.

**JSON** (short for *JavaScript Object Notation*, pronounced like the name "Jason") is the most popular text format for data. It looks almost exactly like JavaScript objects and arrays:

```json
{
  "name": "Maya",
  "age": 28,
  "isMember": true,
  "favoriteGenres": ["jazz", "pop"],
  "address": { "city": "Paris", "zip": "75001" },
  "nickname": null
}
```

Even though it grew out of JavaScript, JSON is used by **every** programming language. A server written in Python or Java can send JSON, and your JavaScript can read it.

:::analogy
Think of **flat-pack furniture**. A bookshelf won't fit in the delivery van fully built, so the factory takes it apart into a flat box of pieces. At your home, you assemble the pieces back into a real bookshelf.

- `JSON.stringify` **packs** your object into a flat box: a string of text that can travel anywhere.
- `JSON.parse` **assembles** the text back into a real object you can use.
:::

This packing and unpacking happens constantly, behind the scenes of almost every app:

:::realworld
- **Web APIs**: when an app asks a server for data (weather, tweets, products, maps), the answer usually arrives as JSON.
- **Saving in the browser**: websites store settings and to-do lists as JSON text (you'll do this in the Saving Data with localStorage lesson).
- **Config files**: almost every JavaScript project has a `package.json`, and VS Code keeps your preferences in `settings.json`.
- **Databases**: databases like MongoDB and Firebase store records as JSON-like documents.
:::

## The rules of JSON

JSON looks like JavaScript, but it's **stricter**, so that every language can read it the same way:

| Rule | JSON | JavaScript object |
| --- | --- | --- |
| Keys | **must** be in double quotes: `"name"` | quotes optional: `name` |
| Strings | double quotes **only**: `"Maya"` | `"..."`, `'...'` or `` `...` `` |
| Trailing commas | **not** allowed | allowed |
| Comments | **not** allowed | allowed |
| Values | strings, numbers, `true`/`false`, `null`, arrays, objects | anything, including functions, `undefined` and dates |

So this is a fine JavaScript object, but **not** valid JSON:

```text
{ name: 'Maya', age: 28, }   ← unquoted key, single quotes, trailing comma
```

And this is the valid JSON version:

```json
{ "name": "Maya", "age": 28 }
```

A JSON document doesn't have to be an object. An array (`["a", "b"]`), a number (`42`), a string in double quotes, `true`, `false` or `null` on its own are all valid JSON too.

:::quiz
Which of these are valid JSON? (Select all that apply.)

- [x] `{ "city": "Paris", "population": 2100000 }`
- [ ] `{ city: "Paris" }`
- [ ] `{ "city": 'Paris' }`
- [x] `["red", "green", "blue"]`
---
In JSON, keys must be in double quotes (so `city:` without quotes fails), and strings must use double quotes too (so `'Paris'` fails). An array is a perfectly valid JSON document on its own.
:::

## JSON.stringify: from values to text

`JSON.stringify(value)` takes a JavaScript value and returns a **string** of JSON:

```js run
const user = { name: "Maya", age: 28, isMember: true };

const json = JSON.stringify(user);
console.log(json); // {"name":"Maya","age":28,"isMember":true}
console.log(typeof json); // string
```

Notice the console shows the text exactly as it would be sent: every key in double quotes, and no spaces. Arrays and nested objects work too:

```js run
const cart = ["apple", "milk"];
console.log(JSON.stringify(cart)); // ["apple","milk"]

const order = { id: 1042, items: cart, paid: false };
console.log(JSON.stringify(order)); // {"id":1042,"items":["apple","milk"],"paid":false}
```

### Pretty printing

Compact JSON is great for computers (it's smaller to send), but hard for humans to read. Pass two extra arguments to make it **pretty**:

```js run
const settings = { theme: "dark", fontSize: 16, languages: ["en", "es"] };
console.log(JSON.stringify(settings, null, 2));
```

This prints:

```text
{
  "theme": "dark",
  "fontSize": 16,
  "languages": [
    "en",
    "es"
  ]
}
```

| Argument | Meaning |
| --- | --- |
| `settings` | The value to turn into JSON. |
| `null` | The *replacer*: an optional way to choose or change which properties get included. `null` means "include everything". |
| `2` | Indent each level by 2 spaces. |

:::tip Leave out secrets with a replacer
If you pass an **array of key names** as the replacer, only those keys are included. That's handy for keeping private data out of logs:

```js run
const account = { username: "maya", email: "maya@example.com", password: "s3cret!" };
console.log(JSON.stringify(account, ["username", "email"])); // {"username":"maya","email":"maya@example.com"}
```
:::

## JSON.parse: from text back to values

`JSON.parse(text)` does the opposite. It reads JSON text and builds the real objects, arrays, numbers and so on:

```js run
const text = '{"name":"Maya","age":28,"hobbies":["chess","climbing"]}';

const user = JSON.parse(text);
console.log(user.name); // Maya
console.log(user.age + 1); // 29
console.log(user.hobbies[1]); // climbing
```

(JSON text is full of double quotes, so we wrapped this one in **single** quotes in our code. Backticks work too. In real apps, the text usually comes from a server or a file, so you don't type it yourself.)

After parsing, `user` is a normal object: `user.age` is a real **number** you can do math with, and `user.hobbies` is a real **array**.

:::mistake Forgetting to parse
JSON text is a **string**, not an object. Until you parse it, its "properties" don't exist:

```js run
const response = '{"temperature":21,"city":"Lisbon"}';

console.log(response.temperature); // undefined ❌ it's still a string!

const weather = JSON.parse(response);
console.log(weather.temperature); // 21 ✅
```
:::

A round trip, `stringify` then `parse`, gives you a brand-new **deep copy**. Nothing is shared with the original, not even nested arrays:

```js run
const original = { title: "Inception", year: 2010, genres: ["sci-fi", "thriller"] };
const copy = JSON.parse(JSON.stringify(original));

console.log(copy); // { title: "Inception", year: 2010, genres: ["sci-fi", "thriller"] }
console.log(copy === original); // false
console.log(copy.genres === original.genres); // false
```

You'll see this trick in older code. Today, `structuredClone(original)` (from [Values vs References](lesson:values-vs-references)) is the better way to deep-copy, because it also handles dates and more.

:::quiz
What does this code print?

```js
const text = '{"count": 5}';
const data = JSON.parse(text);
console.log(data.count + 1);
```

- [ ] `51`
- [x] `6`
- [ ] `undefined`
- [ ] `NaN`
---
`JSON.parse` turns the whole text into a real object, and `5` inside JSON is a real **number**. So `data.count + 1` is `6`. You'd only get `"51"` if `count` had been written as the string `"5"` in the JSON.
:::

## What gets lost in translation

JSON only understands strings, numbers, booleans, `null`, arrays and objects. Anything else is changed or dropped when you stringify:

```js run
const party = {
  title: "Launch party",
  date: new Date(Date.UTC(2025, 6, 4, 18, 0)),
  notes: undefined,
  budget: NaN,
  sendReminder() {
    console.log("Don't forget!");
  },
};

const text = JSON.stringify(party);
console.log(text); // {"title":"Launch party","date":"2025-07-04T18:00:00.000Z","budget":null}

const loaded = JSON.parse(text);
console.log(typeof loaded.date); // string
console.log(loaded.sendReminder); // undefined
```

| JavaScript value | What JSON does with it |
| --- | --- |
| A function or method | Dropped from objects (becomes `null` inside arrays). |
| `undefined` | Dropped from objects (becomes `null` inside arrays). |
| `NaN`, `Infinity` | Turned into `null`. |
| A `Date` | Turned into an ISO **string**, and it stays a string after `parse`! |

:::warning Dates come back as strings
After a round trip, `loaded.date` is the text `"2025-07-04T18:00:00.000Z"`, not a `Date`. Calling `loaded.date.getFullYear()` would crash. Rebuild the date yourself: `const date = new Date(loaded.date);`. (Luckily, the ISO format is exactly what `new Date` reads best, as you saw in the [dates lesson](lesson:dates).)
:::

:::quiz
What does `JSON.stringify({ a: 1, b: undefined, c: null })` return?

- [x] `'{"a":1,"c":null}'`
- [ ] `'{"a":1,"b":undefined,"c":null}'`
- [ ] `'{"a":1,"b":null,"c":null}'`
- [ ] `'{"a":1}'`
---
`undefined` isn't a JSON value, so the `b` property is **dropped** entirely. `null`, on the other hand, *is* valid JSON, so `c` is kept.
:::

## When JSON is broken

If you give `JSON.parse` text that breaks the rules, it doesn't guess. It **throws** a `SyntaxError`, and your program stops:

```js run error
const badJSON = "{ name: 'Maya' }";
const user = JSON.parse(badJSON); // ❌ SyntaxError: the key has no double quotes
```

Common causes of broken JSON:

- Single quotes or unquoted keys (like above).
- A trailing comma: `{"a": 1,}`.
- An empty string: `JSON.parse("")` fails with *"Unexpected end of JSON input"*.
- A server sent an **HTML error page** instead of JSON. The error then mentions `Unexpected token '<'`, because HTML starts with `<`.

Real apps can't let one bad piece of text crash everything, so they wrap `JSON.parse` in a **`try...catch`** block. Here's a preview (you'll learn it properly in [try, catch & finally](lesson:try-catch)): the code in `try` runs, and **if** it throws an error, the `catch` block runs instead of crashing.

```js run
const savedText = "this is not JSON";

try {
  const data = JSON.parse(savedText);
  console.log("Loaded:", data);
} catch (error) {
  console.log("Could not read the saved data:", error.name); // Could not read the saved data: SyntaxError
}
```

:::realworld
When an app loads your saved settings and the stored JSON turns out to be damaged, a well-built app catches the error and falls back to the **default settings**, instead of showing you a blank, broken screen. You'll build exactly that kind of loader in the practice below (with valid JSON for now).
:::

Want to see real JSON right now? Every website you visit is full of it.

:::tip Seeing JSON in the wild
Open your browser's DevTools (<kbd>F12</kbd>), go to the **Network** tab, and reload almost any modern website. Click a request marked `fetch` or `xhr`, and you'll see the JSON the page received from its server. Editors like VS Code also underline invalid JSON in red for you.
:::

## Practice time

Three JSON tasks you'll meet in real projects.

:::exercise Pretty printer
Write a function `toPrettyJSON(value)` that returns `value` as a JSON string, **indented with 2 spaces**.

Example: `toPrettyJSON({ a: 1 })` → the string:

```text
{
  "a": 1
}
```

```js starter
function toPrettyJSON(value) {
  // your code here
}
```

```js solution
function toPrettyJSON(value) {
  return JSON.stringify(value, null, 2);
}
```

```js tests
test("toPrettyJSON({ a: 1 }) returns the object indented with 2 spaces", () => {
  expect(toPrettyJSON({ a: 1 })).toBe('{\n  "a": 1\n}');
});
test("works with nested data", () => {
  expect(toPrettyJSON({ tags: ["x"] })).toBe('{\n  "tags": [\n    "x"\n  ]\n}');
});
test("returns a string", () => {
  expect(typeof toPrettyJSON([1, 2])).toBe("string");
});
```

hint: `JSON.stringify` takes up to three arguments.
hint: The second argument (the replacer) can be `null`, and the third is the number of spaces.
hint: `return JSON.stringify(value, null, 2);`
:::

:::exercise Active users from an API
A server sends a list of users as JSON text, like this:

```text
[{"name":"Maya","active":true},{"name":"Leo","active":false},{"name":"Aisha","active":true}]
```

Write a function `getActiveUserNames(jsonText)` that parses the text and returns an array with the **names** of the users whose `active` is `true`.

Example: for the text above → `["Maya", "Aisha"]`

```js starter
function getActiveUserNames(jsonText) {
  // your code here
}
```

```js solution
function getActiveUserNames(jsonText) {
  const users = JSON.parse(jsonText);
  return users
    .filter((user) => user.active)
    .map((user) => user.name);
}
```

```js tests
test('returns ["Maya", "Aisha"] for the example text', () => {
  const text = '[{"name":"Maya","active":true},{"name":"Leo","active":false},{"name":"Aisha","active":true}]';
  expect(getActiveUserNames(text)).toEqual(["Maya", "Aisha"]);
});
test("returns an empty array when nobody is active", () => {
  expect(getActiveUserNames('[{"name":"Leo","active":false}]')).toEqual([]);
});
test('returns an empty array for an empty list "[]"', () => {
  expect(getActiveUserNames("[]")).toEqual([]);
});
```

hint: First turn the text into a real array: `const users = JSON.parse(jsonText);`
hint: Keep only the active users with `filter`, then pick out their names with `map`.
hint: `return users.filter((user) => user.active).map((user) => user.name);`
:::

:::exercise Load settings with defaults
An app saves only the settings a user **changed**, as JSON text. Write a function `loadSettings(savedText)` that parses the text and returns a **new** settings object: the defaults `{ theme: "light", fontSize: 16 }`, overridden by anything in the saved text.

Examples:

- `loadSettings('{"theme":"dark"}')` → `{ theme: "dark", fontSize: 16 }`
- `loadSettings("{}")` → `{ theme: "light", fontSize: 16 }`

```js starter
function loadSettings(savedText) {
  const defaults = { theme: "light", fontSize: 16 };
  // your code here
}
```

```js solution
function loadSettings(savedText) {
  const defaults = { theme: "light", fontSize: 16 };
  const saved = JSON.parse(savedText);
  return { ...defaults, ...saved };
}
```

```js tests
test('loadSettings(\'{"theme":"dark"}\') returns { theme: "dark", fontSize: 16 }', () => {
  expect(loadSettings('{"theme":"dark"}')).toEqual({ theme: "dark", fontSize: 16 });
});
test('loadSettings("{}") returns the defaults', () => {
  expect(loadSettings("{}")).toEqual({ theme: "light", fontSize: 16 });
});
test("saved values win over defaults, and extra settings are kept", () => {
  expect(loadSettings('{"fontSize":20,"language":"es"}')).toEqual({ theme: "light", fontSize: 20, language: "es" });
});
test("one user's settings don't leak into the next call", () => {
  loadSettings('{"theme":"dark"}');
  expect(loadSettings("{}").theme).toBe("light");
});
```

hint: Parse the text first: `const saved = JSON.parse(savedText);`
hint: To combine two objects into a new one, where the second one wins, use spread: `{ ...first, ...second }`.
hint: `return { ...defaults, ...saved };` (the order matters: saved settings must come last so they override the defaults).
:::

## Recap

:::summary
- **JSON** is a text format for data that every language understands; it's used by web APIs, config files and saved app data.
- JSON rules: keys and strings in **double quotes**, no trailing commas, no comments; values can only be strings, numbers, booleans, `null`, arrays and objects.
- `JSON.stringify(value)` turns a value into JSON text; `JSON.stringify(value, null, 2)` makes it pretty with 2-space indentation.
- `JSON.parse(text)` turns JSON text back into real objects, arrays and numbers. Text you haven't parsed is only a string.
- Functions and `undefined` are dropped, `NaN` becomes `null`, and dates become ISO strings that stay strings after parsing (rebuild them with `new Date(...)`).
- `JSON.parse` throws a `SyntaxError` on invalid JSON; real apps wrap it in `try...catch`.
:::

:::glossary
- **JSON**: JavaScript Object Notation, a text format for data that looks like JavaScript objects and arrays, with stricter rules.
- **Serialize**: To turn data into a format (like a JSON string) that can be saved or sent. `JSON.stringify` serializes.
- **Parse**: To read text and turn it into real, usable values. `JSON.parse` parses JSON text.
- **API**: A way for programs to talk to each other, for example a server that answers your app's requests with JSON.
- **Pretty-print**: To format data with line breaks and indentation so it's comfortable for humans to read.
:::

Next up: [Regular expressions basics](lesson:regex-basics) — describe patterns in text to validate, search and clean it in one line.
