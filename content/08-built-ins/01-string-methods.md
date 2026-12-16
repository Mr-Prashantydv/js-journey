---
id: string-methods
title: String Methods Toolbox
subtitle: Find, cut, clean, pad and replace text like a pro
minutes: 25
---

Text is everywhere in apps: names, emails, passwords, search queries, messages, web addresses. And text from the real world is messy. People type extra spaces, use random capital letters, and paste in things you didn't expect. JavaScript strings come with a big toolbox of **methods** for finding, cutting, cleaning and reshaping text. In this lesson you'll learn the ones professionals reach for every day.

:::goals
- Find text inside a string with `indexOf`, `includes`, `startsWith` and `endsWith`
- Cut out parts of a string with `slice`, `substring` and `at`
- Clean and format text with `trim`, `padStart`, `padEnd` and `repeat`
- Replace text with `replace` and `replaceAll`
- Chain several methods together to transform text in one go
:::

## Strings come with a toolbox

You already know a few string methods: `toUpperCase()`, `toLowerCase()`, `includes()` and `split()`. There's one important rule they all follow, and every method in this lesson follows it too:

**String methods never change the original string. They return a new one.**

```js run
const greeting = "hello";
const loud = greeting.toUpperCase();

console.log(loud); // HELLO
console.log(greeting); // hello
```

Strings are **immutable**: once created, they can't be changed. You can only make new strings from them.

:::analogy
String methods work like a **photocopier with special effects**. You put your page in, choose "uppercase" or "cut out the middle", and you get a fresh, modified copy. Your original page is never touched. But if you walk away without picking up the copy (storing it in a variable), it's lost!
:::

Good news: many string methods have **twins** among the array methods you already know, such as `slice`, `indexOf`, `includes`, `at` and `concat`. A string is a sequence of characters, so the same ideas apply.

:::realworld
- **Sign-up forms** trim extra spaces off emails and lowercase them before saving.
- **Search boxes** (Google, Amazon, Spotify) clean up your query before searching.
- **Checkout pages** show your card as `************1111`.
- **Blogs** turn a title like "My First Post" into a web address like `/my-first-post`.
:::

## Finding text: indexOf, includes, startsWith, endsWith

Four methods answer "is this text in there, and where?":

```js run
const email = "maya.lopez@example.com";

console.log(email.includes("@")); // true
console.log(email.indexOf("@")); // 10
console.log(email.indexOf("#")); // -1
console.log(email.startsWith("maya")); // true
console.log(email.endsWith(".com")); // true
```

| Method | Question it answers | Returns |
| --- | --- | --- |
| `includes(text)` | Is `text` anywhere inside? | `true` / `false` |
| `indexOf(text)` | Where does `text` **first** appear? | index, or `-1` |
| `lastIndexOf(text)` | Where does `text` **last** appear? | index, or `-1` |
| `startsWith(text)` | Does the string **begin** with `text`? | `true` / `false` |
| `endsWith(text)` | Does the string **end** with `text`? | `true` / `false` |

`lastIndexOf` is handy when something appears more than once, like the dots in a file name:

```js run
const fileName = "photo.final.png";

console.log(fileName.indexOf(".")); // 5
console.log(fileName.lastIndexOf(".")); // 11
```

All of these are **case-sensitive**: `email.includes("MAYA")` is `false`. When case shouldn't matter, lowercase both sides first.

:::quiz
What does this code print?

```js
const file = "report.pdf";
console.log(file.endsWith("PDF"), file.indexOf("."));
```

- [ ] `true 6`
- [x] `false 6`
- [ ] `false 7`
- [ ] `true -1`
---
`endsWith` is case-sensitive, so `"PDF"` doesn't match `"pdf"`: `false`. Counting from 0, `r-e-p-o-r-t` fills indexes 0 to 5, so the dot is at index `6`.
:::

## Cutting pieces: slice, substring and at

`slice(start, end)` works exactly like the array version: it copies from `start` up to (but **not** including) `end`. Negative numbers count from the end.

```js run
const word = "JavaScript";

console.log(word.slice(0, 4)); // Java
console.log(word.slice(4)); // Script
console.log(word.slice(-6)); // Script
console.log(word.at(0)); // J
console.log(word.at(-1)); // t
```

`at(index)` gives you one character, and like the array version, `at(-1)` is the last one.

Combine `indexOf` and `slice` to cut text at a certain character. Here we split an email address into its two parts:

```js run
const email = "maya.lopez@example.com";
const atIndex = email.indexOf("@");

const username = email.slice(0, atIndex);
const domain = email.slice(atIndex + 1);

console.log(username); // maya.lopez
console.log(domain); // example.com
```

You'll also see an older method called `substring(start, end)`. It looks the same as `slice`, but behaves differently in two corner cases: it treats negative numbers as `0`, and it swaps the arguments if `start` is bigger than `end`.

```js run
const word = "JavaScript";

console.log(word.substring(0, 4)); // Java
console.log(word.substring(4, 0)); // Java
console.log(word.slice(4, 0)); // "" (an empty string)
console.log(word.slice(-3)); // ipt
console.log(word.substring(-3)); // JavaScript
```

:::tip slice or substring?
Prefer `slice`. It works the same way on strings and arrays, and it understands negative numbers. Know `substring` only so you can read older code.
:::

:::quiz
What does this code print?

```js
const code = "ORDER-2048-XL";
console.log(code.slice(6, 10));
```

- [ ] `-2048`
- [x] `2048`
- [ ] `2048-`
- [ ] `R-20`
---
`O-R-D-E-R` are indexes 0 to 4 and the dash is 5, so index `6` is the `2`. `slice(6, 10)` takes indexes 6, 7, 8 and 9 (the `end` is not included): `2048`.
:::

## Cleaning and formatting text

### trim: remove extra spaces

People often type (or paste) spaces before or after their input. `trim()` removes **whitespace** (spaces, tabs and line breaks) from both ends, but never from the middle. `trimStart()` and `trimEnd()` clean only one side. The square brackets below are only there so you can see where the spaces are:

```js run
const rawInput = "   maya@example.com  ";

console.log(`[${rawInput}]`); // [   maya@example.com  ]
console.log(`[${rawInput.trim()}]`); // [maya@example.com]
console.log(`[${rawInput.trimStart()}]`); // [maya@example.com  ]
console.log(`[${rawInput.trimEnd()}]`); // [   maya@example.com]
```

### Capitalizing a word

There's no built-in "capitalize" method, but you can build one from pieces you know: uppercase the first character, and lowercase the rest.

```js run
const name = "mAYA";
const capitalized = name[0].toUpperCase() + name.slice(1).toLowerCase();

console.log(capitalized); // Maya
```

### padStart and padEnd: fill to a length

`padStart(length, filler)` adds `filler` to the **start** of a string until it reaches `length` characters. `padEnd` does the same at the **end**. If the string is already long enough, nothing changes. They only exist on strings, so convert numbers with `String()` first:

```js run
const minutes = 7;
const seconds = 5;
console.log(`${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`); // 07:05

const cardNumber = "4111111111111111";
const lastFour = cardNumber.slice(-4);
console.log(lastFour.padStart(cardNumber.length, "*")); // ************1111
```

`padEnd` is great for lining up text, like a receipt:

```js run
console.log("Coffee".padEnd(10, ".") + "$3.50"); // Coffee....$3.50
console.log("Bagel".padEnd(10, ".") + "$2.25"); // Bagel.....$2.25
```

### repeat: the same text, many times

```js run
console.log("=".repeat(20)); // ====================
console.log("ha".repeat(3)); // hahaha
```

:::quiz
What does `"42".padStart(5, "*")` return?

- [ ] `"42***"`
- [x] `"***42"`
- [ ] `"*****42"`
- [ ] `"42"`
---
`padStart` adds the filler to the **start** until the whole string is **5 characters long**. `"42"` has 2 characters, so it adds 3 stars: `"***42"`. Adding stars at the end would be `padEnd`.
:::

## Replacing text: replace and replaceAll

`replace(old, new)` swaps the **first** match. `replaceAll(old, new)` swaps **every** match:

```js run
const message = "I love cats. cats are great!";

console.log(message.replace("cats", "dogs")); // I love dogs. cats are great!
console.log(message.replaceAll("cats", "dogs")); // I love dogs. dogs are great!
console.log(message); // I love cats. cats are great!
```

To **remove** text, replace it with an empty string:

```js run
const phone = "555-123-4567";
console.log(phone.replaceAll("-", "")); // 5551234567
```

Both methods are case-sensitive. For smarter patterns, like "any digit" or "one or more spaces", you'll use **regular expressions**, coming up in [Regular Expressions Basics](lesson:regex-basics).

:::mistake Calling replace without storing the result
Since strings are immutable, `replace` can't change your variable. It hands you a new string, and if you don't catch it, it disappears:

```js run
let status = "Order pending";

status.replace("pending", "shipped"); // ❌ the new string is thrown away
console.log(status); // Order pending

status = status.replace("pending", "shipped"); // ✅ store the result
console.log(status); // Order shipped
```

This applies to **every** string method: `trim()`, `toUpperCase()`, `slice()`... Always store or use the result.
:::

:::quiz
What does this code print?

```js
let text = "a-b-c";
text.replaceAll("-", "+");
console.log(text);
```

- [ ] `a+b+c`
- [x] `a-b-c`
- [ ] `a+b-c`
- [ ] An error
---
`replaceAll` does create `"a+b+c"`, but that new string is never stored, and `text` itself can't change. To update it, write `text = text.replaceAll("-", "+");`.
:::

## Chaining methods together

Because each method returns a new string, you can call the next method directly on the result. Here's how a blog could turn a messy title into a web address, called a **slug**:

```js run
const rawTitle = "   Learn JavaScript Today  ";

const slug = rawTitle
  .trim()
  .toLowerCase()
  .replaceAll(" ", "-");

console.log(slug); // learn-javascript-today
```

| Step | The value at this point |
| --- | --- |
| Start | `"   Learn JavaScript Today  "` |
| `.trim()` | `"Learn JavaScript Today"` |
| `.toLowerCase()` | `"learn javascript today"` |
| `.replaceAll(" ", "-")` | `"learn-javascript-today"` |

Mixing string methods with **array** methods unlocks even more. `split` turns a string into an array, you can `map` over the pieces, and `join` glues them back. Here's how to capitalize every word of a title:

```js run
const title = "the lord of the rings";

const capitalized = title
  .split(" ")
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join(" ");

console.log(capitalized); // The Lord Of The Rings
```

And a person's initials, in one line:

```js run
const fullName = "Maya Elena Lopez";
const initials = fullName.split(" ").map((part) => part[0]).join("");

console.log(initials); // MEL
```

:::try
In the slug example, change `rawTitle` to `"  Top 10 JS Tips  "` and run it again. Then add `.replaceAll("js", "javascript")` to the end of the chain. Does the order of the steps matter? (Try putting it **before** `.toLowerCase()`!)
:::

Here's your toolbox at a glance:

| Method | What it does | Example → result |
| --- | --- | --- |
| `includes`, `startsWith`, `endsWith` | Check for text | `"hello".startsWith("he")` → `true` |
| `indexOf`, `lastIndexOf` | Find a position | `"hello".indexOf("l")` → `2` |
| `slice(start, end)` | Copy a part | `"hello".slice(1, 3)` → `"el"` |
| `at(index)` | One character | `"hello".at(-1)` → `"o"` |
| `trim()` | Remove outer spaces | `" hi ".trim()` → `"hi"` |
| `toUpperCase`, `toLowerCase` | Change case | `"Hi".toLowerCase()` → `"hi"` |
| `padStart`, `padEnd` | Fill to a length | `"7".padStart(2, "0")` → `"07"` |
| `repeat(n)` | Repeat text | `"ab".repeat(2)` → `"abab"` |
| `replace`, `replaceAll` | Swap text | `"a.b.c".replaceAll(".", "/")` → `"a/b/c"` |
| `split(sep)` / `join(sep)` | String → array / array → string | `"a,b".split(",")` → `["a", "b"]` |

## Practice time

Three real-world text tasks. Remember: string methods return new strings, so store or return the results!

:::exercise Mask a card number
Checkout pages never show your full card number. Write a function `maskCardNumber(cardNumber)` that keeps the **last 4** characters and replaces every other character with `"*"`. The result must have the same length as the input.

Example: `maskCardNumber("1234567812345678")` → `"************5678"`

```js starter
function maskCardNumber(cardNumber) {
  // your code here
}
```

```js solution
function maskCardNumber(cardNumber) {
  const lastFour = cardNumber.slice(-4);
  return lastFour.padStart(cardNumber.length, "*");
}
```

```js tests
test('maskCardNumber("1234567812345678") returns "************5678"', () => {
  expect(maskCardNumber("1234567812345678")).toBe("************5678");
});
test('works for other lengths: maskCardNumber("12345") returns "*2345"', () => {
  expect(maskCardNumber("12345")).toBe("*2345");
});
test('a 4-character number has nothing to hide: maskCardNumber("1234") returns "1234"', () => {
  expect(maskCardNumber("1234")).toBe("1234");
});
test("the result is as long as the original", () => {
  expect(maskCardNumber("4111111111111111")).toHaveLength(16);
});
```

hint: Get the last 4 characters with `slice` and a negative number.
hint: Then fill the start with stars until it's as long as the original: `padStart(cardNumber.length, "*")`.
hint: `return cardNumber.slice(-4).padStart(cardNumber.length, "*");`
:::

:::exercise Capitalize every word
Write a function `capitalizeWords(sentence)` that makes the **first letter of every word** uppercase and leaves the rest of each word as it is. Words are separated by single spaces.

Example: `capitalizeWords("hello big world")` → `"Hello Big World"`

```js starter
function capitalizeWords(sentence) {
  // your code here
}
```

```js solution
function capitalizeWords(sentence) {
  return sentence
    .split(" ")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
```

```js tests
test('capitalizeWords("hello big world") returns "Hello Big World"', () => {
  expect(capitalizeWords("hello big world")).toBe("Hello Big World");
});
test('leaves the rest of each word alone: capitalizeWords("javaScript rocks") returns "JavaScript Rocks"', () => {
  expect(capitalizeWords("javaScript rocks")).toBe("JavaScript Rocks");
});
test('works with one word: capitalizeWords("a") returns "A"', () => {
  expect(capitalizeWords("a")).toBe("A");
});
test("returns a string (doesn't only log it)", () => {
  expect(typeof capitalizeWords("hi there")).toBe("string");
});
```

hint: Split the sentence into an array of words with `split(" ")`.
hint: `map` each word to `word[0].toUpperCase() + word.slice(1)`.
hint: Glue the words back together with `join(" ")` and return the result.
:::

:::exercise Clean up a username
People type usernames in all sorts of ways. Write a function `cleanUsername(input)` that:

1. Removes spaces from both ends.
2. Removes an `"@"` from the **start**, if there is one.
3. Makes everything lowercase.
4. Replaces every remaining space with an underscore `"_"`.

Examples:

- `cleanUsername("  @Maya Lopez ")` → `"maya_lopez"`
- `cleanUsername("Sam")` → `"sam"`

```js starter
function cleanUsername(input) {
  // your code here
}
```

```js solution
function cleanUsername(input) {
  let name = input.trim();
  if (name.startsWith("@")) {
    name = name.slice(1);
  }
  return name.toLowerCase().replaceAll(" ", "_");
}
```

```js tests
test('cleanUsername("  @Maya Lopez ") returns "maya_lopez"', () => {
  expect(cleanUsername("  @Maya Lopez ")).toBe("maya_lopez");
});
test('cleanUsername("Sam") returns "sam"', () => {
  expect(cleanUsername("Sam")).toBe("sam");
});
test('replaces every space: cleanUsername(" Code Ninja 42 ") returns "code_ninja_42"', () => {
  expect(cleanUsername(" Code Ninja 42 ")).toBe("code_ninja_42");
});
test('removes a leading @: cleanUsername("@leo") returns "leo"', () => {
  expect(cleanUsername("@leo")).toBe("leo");
});
test('keeps an @ that is not at the start: cleanUsername("me@home") returns "me@home"', () => {
  expect(cleanUsername("me@home")).toBe("me@home");
});
```

hint: Trim first, so a leading space doesn't hide the `@`. Store the result in a `let` variable, because you may change it.
hint: `if (name.startsWith("@")) { name = name.slice(1); }` removes the first character only when it's an `@`.
hint: Finish with `name.toLowerCase().replaceAll(" ", "_")` and return it.
:::

## Recap

:::summary
- String methods never change the original string (strings are **immutable**); they return a new string you must store or use.
- `includes`, `startsWith` and `endsWith` return `true`/`false`; `indexOf`/`lastIndexOf` return a position or `-1`. All are case-sensitive.
- `str.slice(start, end)` copies a part (end not included, negatives count from the end); prefer it over the older `substring`.
- `str.at(-1)` gives the last character.
- `trim()` removes whitespace from both ends; `trimStart()`/`trimEnd()` clean one side.
- `padStart(length, filler)` / `padEnd(...)` fill a string up to a length: `"7".padStart(2, "0")` → `"07"`.
- `replace(old, new)` swaps the first match; `replaceAll(old, new)` swaps every match.
- Chain methods to transform text step by step: `title.trim().toLowerCase().replaceAll(" ", "-")`.
:::

:::glossary
- **Whitespace**: Characters you can't see that create space, like spaces, tabs and line breaks.
- **Padding**: Extra characters added to the start or end of a string to make it a certain length.
- **Slug**: A cleaned-up, URL-friendly version of a title, like `learn-javascript-today`.
- **Substring**: Any piece of a string, such as `"Script"` inside `"JavaScript"`.
:::

Next up: [Math & number helpers](lesson:math-and-numbers) — round prices, roll dice and format money properly.
