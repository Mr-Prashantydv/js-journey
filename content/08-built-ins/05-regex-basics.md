---
id: regex-basics
title: Regular Expressions Basics
subtitle: Describe the shape of text to find, check and clean it
minutes: 30
---

How would you check that a zip code is exactly five digits? Or find every number in a paragraph? Or squash "too    many    spaces" into single spaces? With `includes` and `indexOf` you'd need loops and a pile of `if`s. **Regular expressions** (often shortened to **regex**) let you describe the *shape* of the text you want in one short pattern. They look cryptic at first, but we'll build them up one symbol at a time.

:::goals
- Understand what a regular expression is and when to use one
- Write patterns with character classes (`\d \w \s .` and `[abc]`), quantifiers (`+ * ? {n,m}`) and anchors (`^ $`)
- Use `test`, `match` and `replace`, with the `g` and `i` flags
- Capture parts of a match with groups
- Solve everyday tasks: check an email's shape, extract numbers, clean up spaces
:::

## Patterns, not exact text

`includes("cat")` can only look for the exact text `"cat"`. A regular expression describes a **pattern** that many different strings can match, like "three digits, a dash, then four digits".

You write a regex between two **slashes**. The simplest regex is plain text:

```js run
const pattern = /cat/;

console.log(pattern.test("I love my cat")); // true
console.log(pattern.test("Dogs are great")); // false
```

`pattern.test(text)` answers one question: **does this pattern appear anywhere in the text?** It returns `true` or `false`.

:::analogy
Looking for someone in a crowd by their **name** is like `includes`: you need the exact name. A regex is like a **description**: "a tall person with a red hat and a backpack". You don't know exactly who it is, but anyone who fits the description is a match. `/\d{5}/` is a description too: "any five digits in a row".
:::

Patterns like these quietly power many features you use every day:

:::realworld
- **Sign-up forms** use regex to check that emails, phone numbers and postcodes have the right shape before you can submit.
- **VS Code** and most editors have a regex button (`.*`) in Find & Replace, for editing hundreds of lines at once.
- **Servers** search huge log files with regex to find errors.
- **Web frameworks** use patterns to decide which page to show for a URL like `/users/42`.
:::

Regex has a reputation for looking like a cat walked across the keyboard. The secret is to read it **slowly, one piece at a time**. Each symbol has one small job.

## Character classes: which characters?

Special codes match **one character** of a certain kind:

| Pattern | Matches one... | Example match |
| --- | --- | --- |
| `\d` | **digit**, 0 to 9 | `"7"` in `"Room 7"` |
| `\w` | **word character**: a letter, digit or `_` | `"a"`, `"Z"`, `"5"`, `"_"` |
| `\s` | **whitespace** character: space, tab or line break | `" "` |
| `.` | **any** character (except a line break) | `"x"`, `"!"`, `"3"` |
| `[aeiou]` | character from the list in the brackets | `"e"` |
| `[a-z]` | character in the **range** (here: a lowercase letter) | `"q"` |
| `[^0-9]` | character **not** in the list (`^` inside brackets means "not") | `"k"` |
| `\D`, `\W`, `\S` | the **opposite** of `\d`, `\w`, `\s` | `\D` matches `"a"` |

```js run
console.log(/\d/.test("Room 7")); // true
console.log(/\d/.test("Room seven")); // false
console.log(/[aeiou]/.test("rhythm")); // false
console.log(/gr[ae]y/.test("grey")); // true
console.log(/gr[ae]y/.test("gray")); // true
console.log(/c.t/.test("cut")); // true
```

Characters like `.`, `?`, `+`, `*`, `(`, `)`, `[` and `/` have special jobs in a regex. To match one of them **literally**, put a backslash in front. This is called **escaping**:

```js run
console.log(/3.14/.test("3x14")); // true ← the dot means "any character"
console.log(/3\.14/.test("3x14")); // false
console.log(/3\.14/.test("3.14")); // true
```

:::quiz
Which strings does `/b[aeiou]t/` find a match in? (Select all that apply.)

- [x] `"bat"`
- [x] `"bit"`
- [ ] `"bt"`
- [ ] `"boat"`
---
`[aeiou]` matches **exactly one** vowel between `b` and `t`. `"bt"` has no vowel there, and `"boat"` has two (`o` and `a`), so neither fits the pattern `b` + one vowel + `t`.
:::

## Quantifiers: how many?

A **quantifier** says how many times the thing right **before** it may repeat:

| Quantifier | Means | Example | Matches |
| --- | --- | --- | --- |
| `+` | one or more | `/go+al/` | `"goal"`, `"gooooal"` |
| `*` | zero or more | `/go*al/` | `"gal"`, `"goal"`, `"gooal"` |
| `?` | zero or one (optional) | `/colou?r/` | `"color"`, `"colour"` |
| `{3}` | exactly 3 | `/\d{3}/` | `"555"` |
| `{2,4}` | from 2 to 4 | `/\d{2,4}/` | `"12"`, `"123"`, `"1234"` |
| `{2,}` | 2 or more | `/\d{2,}/` | `"12"`, `"123456"` |

```js run
console.log(/\d{3}-\d{4}/.test("Call 555-1234 now")); // true
console.log(/colou?r/.test("color")); // true
console.log(/colou?r/.test("colour")); // true
console.log(/go+al/.test("gooooal")); // true
console.log(/\d+/.test("no numbers here")); // false
```

Read `/\d{3}-\d{4}/` piece by piece: "three digits, then a dash, then four digits". That's the shape of a phone number like `555-1234`.

:::quiz
You want to find a US zip code: **exactly five digits** in a row, like `"90210"`. Which pattern describes that?

- [ ] `/\d+5/`
- [x] `/\d{5}/`
- [ ] `/[5]\d/`
- [ ] `/\d*/`
---
`\d{5}` means "a digit, exactly 5 times". `/\d+5/` means "one or more digits followed by the digit 5", `[5]` matches only the digit 5 itself, and `\d*` even matches zero digits. (Careful: `/\d{5}/` would *also* find five digits inside `"1234567"`. The next step fixes that.)
:::

## Anchors and flags: ^, $, i and g

### Anchors: the start and the end

Without anchors, `test` is happy if the pattern appears **anywhere** in the text. That's a problem when you want to **validate** a whole value:

```js run
const zipPattern = /\d{5}/;
console.log(zipPattern.test("90210")); // true
console.log(zipPattern.test("1234567")); // true ← oops, that's 7 digits!

const strictZip = /^\d{5}$/;
console.log(strictZip.test("90210")); // true
console.log(strictZip.test("1234567")); // false
console.log(strictZip.test("my zip is 90210")); // false
```

- `^` means "the **start** of the text".
- `$` means "the **end** of the text".

Together, `/^...$/` means "the **whole** text must be exactly this pattern, nothing before or after". (Don't mix it up with `^` *inside* square brackets, where it means "not".)

:::mistake Validating without anchors
`/\d{5}/.test("abc12345xyz")` is `true`, because five digits appear *somewhere*. When you check a whole input (a zip code, a PIN, a username), always wrap the pattern in `^` and `$`.
:::

### Flags: changing how the search works

**Flags** are letters written **after** the closing slash. The two you'll use most:

| Flag | Name | What it does |
| --- | --- | --- |
| `i` | ignore case | Uppercase and lowercase count as the same. |
| `g` | global | Find **all** matches, not only the first one (used with `match` and `replace`). |

```js run
console.log(/hello/.test("HELLO there")); // false
console.log(/hello/i.test("HELLO there")); // true
```

You can combine flags, like `/hello/gi`. You'll see `g` in action in the next step.

## Finding and replacing with patterns

### match: get the matching text

`text.match(regex)` returns what matched. With the `g` flag, you get an **array of every match**. If nothing matches, you get **`null`** (not an empty array!):

```js run
const message = "Order 66 shipped in 3 boxes, 12 items total";

console.log(message.match(/\d+/g)); // ["66", "3", "12"]
console.log("no digits here".match(/\d+/g)); // null
```

Because of that `null`, a common habit is to add `|| []`, so you always get an array you can work with. Here's how to pull all the numbers out of some text, as real numbers:

```js run
const text = "Scores: 12, 7 and 30";
const numbers = (text.match(/\d+/g) || []).map(Number);

console.log(numbers); // [12, 7, 30]
```

(`.map(Number)` passes each matched string to `Number()`, turning `"12"` into `12`.)

Without the `g` flag, `match` returns only the **first** match, as an array with some extra details, like `index`, where the match starts:

```js run
const result = "Order 66 shipped".match(/\d+/);

console.log(result[0]); // 66
console.log(result.index); // 6
```

### replace: swap patterns for new text

`replace` and `replaceAll` accept a regex instead of plain text. That makes cleaning up messy text quick:

```js run
const messy = "Too    many     spaces   here";
console.log(messy.replace(/\s+/g, " ")); // Too many spaces here

const phone = "(555) 123-4567";
console.log(phone.replace(/\D/g, "")); // 5551234567

const greeting = "Hello hello HELLO";
console.log(greeting.replace(/hello/gi, "hi")); // hi hi hi
```

`/\s+/g` means "every run of one or more whitespace characters", and `/\D/g` means "every character that is not a digit", which we replace with nothing.

:::mistake Forgetting the g flag
Without `g`, `replace` stops after the **first** match:

```js run
console.log("a-b-c".replace(/-/, "+")); // a+b-c ❌
console.log("a-b-c".replace(/-/g, "+")); // a+b+c ✅
```
:::

`split` accepts a regex too, which helps when the separators are messy:

```js run
const list = "apple, banana,cherry ;  kiwi";
console.log(list.split(/\s*[,;]\s*/)); // ["apple", "banana", "cherry", "kiwi"]
```

:::quiz
What does `"2 cats and 10 dogs".match(/\d+/g)` return?

- [x] `["2", "10"]`
- [ ] `[2, 10]`
- [ ] `"2"`
- [ ] `["2", "1", "0"]`
---
`\d+` matches **one or more** digits in a row, so `10` stays together, and the `g` flag collects every match into an array. The matches are always **strings**; use `.map(Number)` if you need numbers.
:::

## Groups: capturing parts of a match

Parentheses `( )` **group** part of a pattern. With `match` (without `g`), each group's text is also **captured** and placed in the result array, after the full match:

```js run
const date = "2025-07-04";
const parts = date.match(/(\d{4})-(\d{2})-(\d{2})/);

console.log(parts[0]); // 2025-07-04
console.log(parts[1]); // 2025
console.log(parts[2]); // 07
console.log(parts[3]); // 04
```

Array destructuring makes this neat. The empty spot before the first comma skips index `0`, the full match:

```js run
const [, year, month, day] = "2025-07-04".match(/(\d{4})-(\d{2})-(\d{2})/);
console.log(day, month, year); // 04 07 2025
```

In `replace`, you can put the captured text back with `$1`, `$2` and so on, in any order:

```js run
const name = "Lopez, Maya";
console.log(name.replace(/(\w+), (\w+)/, "$2 $1")); // Maya Lopez

const usDate = "07/04/2025";
console.log(usDate.replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$3-$1-$2")); // 2025-07-04
```

(The slashes inside the date pattern are escaped as `\/`, because a plain `/` would end the regex.)

Groups also work with `|`, which means **"or"**:

```js run
const petPattern = /^(cat|dog)s?$/;

console.log(petPattern.test("cats")); // true
console.log(petPattern.test("dog")); // true
console.log(petPattern.test("bird")); // false
```

:::deep Named groups
For bigger patterns, numbered groups get confusing. You can give a group a **name** with `(?<name>...)` and read it from `.groups`:

```js run
const match = "2025-07-04".match(/(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/);
console.log(match.groups.year); // 2025
console.log(match.groups.day); // 04
```
:::

:::quiz
What does this code print?

```js
const match = "Time: 14:35".match(/(\d+):(\d+)/);
console.log(match[2]);
```

- [ ] `14:35`
- [ ] `14`
- [x] `35`
- [ ] `:35`
---
Index `0` is the full match (`"14:35"`), index `1` is the first group (`"14"`), and index `2` is the second group: `"35"`. The colon is part of the pattern but not inside any group, so it's never captured on its own.
:::

## Practical recipes and good habits

Here's a regex you'll meet in many sign-up forms: a **simple email shape check**.

```js run
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

console.log(emailPattern.test("maya@example.com")); // true
console.log(emailPattern.test("maya@example")); // false
console.log(emailPattern.test("maya @example.com")); // false
console.log(emailPattern.test("@example.com")); // false
```

Reading it piece by piece:

| Piece | Meaning |
| --- | --- |
| `^` | Start of the text. |
| `[^\s@]+` | One or more characters that are **not** whitespace and **not** `@` (the name part). |
| `@` | A literal `@`. |
| `[^\s@]+` | One or more non-space, non-`@` characters (like `example`). |
| `\.` | A literal dot. |
| `[^\s@]+` | One or more characters again (like `com`). |
| `$` | End of the text. |

A few more recipes worth keeping:

| Task | Pattern |
| --- | --- |
| Only digits (a PIN, for example) | `/^\d+$/` |
| Collapse runs of whitespace | `text.replace(/\s+/g, " ")` |
| Find hashtags | `text.match(/#\w+/g)` |
| Remove everything except digits | `text.replace(/\D/g, "")` |

:::tip Good regex habits
- **Prefer simple tools when they're enough.** `text.startsWith("http")` is clearer than `/^http/.test(text)`.
- **Several small patterns beat one monster.** It's easier to read three short checks than one long, clever pattern.
- **Test your patterns** with lots of examples, including ones that should *fail*. Free online regex testers explain each part of a pattern as you type.
- **Don't over-validate emails.** A shape check catches typos; the only real proof that an email works is sending a confirmation message to it.
- **Learn more** at [MDN's regular expressions guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions) or [javascript.info](https://javascript.info/regular-expressions).
:::

## Practice time

Three pattern challenges. Read your pattern out loud, piece by piece, before you run the tests!

:::exercise Zip code checker
Write a function `isValidZip(code)` that returns `true` only if `code` is **exactly five digits** and nothing else.

Examples:

- `isValidZip("90210")` → `true`
- `isValidZip("123456")` → `false`
- `isValidZip("12a45")` → `false`

```js starter
function isValidZip(code) {
  // your code here
}
```

```js solution
function isValidZip(code) {
  return /^\d{5}$/.test(code);
}
```

```js tests
test('isValidZip("90210") returns true', () => {
  expect(isValidZip("90210")).toBe(true);
});
test('a leading zero is fine: isValidZip("02134") returns true', () => {
  expect(isValidZip("02134")).toBe(true);
});
test('too short or too long is invalid: "1234" and "123456" return false', () => {
  expect(isValidZip("1234")).toBe(false);
  expect(isValidZip("123456")).toBe(false);
});
test('letters are invalid: isValidZip("12a45") returns false', () => {
  expect(isValidZip("12a45")).toBe(false);
});
test('extra text is invalid: isValidZip("zip 90210") returns false', () => {
  expect(isValidZip("zip 90210")).toBe(false);
});
```

hint: "Five digits" is `\d{5}`.
hint: To make the **whole** text match, add anchors: `^` at the start and `$` at the end.
hint: `return /^\d{5}$/.test(code);`
:::

:::exercise Count the vowels
Write a function `countVowels(text)` that returns how many vowels (`a`, `e`, `i`, `o`, `u`) are in `text`, counting **both uppercase and lowercase**. Use `match` with a regular expression.

Examples:

- `countVowels("Hello World")` → `3`
- `countVowels("rhythm")` → `0`

```js starter
function countVowels(text) {
  // your code here
}
```

```js solution
function countVowels(text) {
  const vowels = text.match(/[aeiou]/gi) || [];
  return vowels.length;
}
```

```js tests
test('countVowels("Hello World") returns 3', () => {
  expect(countVowels("Hello World")).toBe(3);
});
test('counts uppercase too: countVowels("AEIOU aeiou") returns 10', () => {
  expect(countVowels("AEIOU aeiou")).toBe(10);
});
test('returns 0 when there are no vowels: countVowels("rhythm") returns 0', () => {
  expect(countVowels("rhythm")).toBe(0);
});
test('returns 0 for an empty string', () => {
  expect(countVowels("")).toBe(0);
});
test("uses match with a regular expression", () => {
  expect($code).toMatch(/\.match\(/);
});
```

hint: `[aeiou]` matches one vowel. Which two flags give you **all** matches, **ignoring case**?
hint: `text.match(/[aeiou]/gi)` returns an array of every vowel, but `null` when there are none. Add `|| []` to always get an array.
hint: Return the `length` of that array.
:::

:::exercise Password strength
Write a function `isStrongPassword(password)` that returns `true` only if the password:

1. Is **at least 8** characters long,
2. Contains **at least one digit**, and
3. Contains **at least one uppercase letter** (A to Z).

Tip: three small checks are easier to read than one big pattern!

Examples:

- `isStrongPassword("Secret123")` → `true`
- `isStrongPassword("secret123")` → `false` (no uppercase letter)

```js starter
function isStrongPassword(password) {
  // your code here
}
```

```js solution
function isStrongPassword(password) {
  const longEnough = password.length >= 8;
  const hasDigit = /\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  return longEnough && hasDigit && hasUppercase;
}
```

```js tests
test('isStrongPassword("Secret123") returns true', () => {
  expect(isStrongPassword("Secret123")).toBe(true);
});
test('no uppercase letter: isStrongPassword("secret123") returns false', () => {
  expect(isStrongPassword("secret123")).toBe(false);
});
test('no digit: isStrongPassword("SecretWord") returns false', () => {
  expect(isStrongPassword("SecretWord")).toBe(false);
});
test('too short: isStrongPassword("Sec1") returns false', () => {
  expect(isStrongPassword("Sec1")).toBe(false);
});
test('exactly 8 characters is enough: isStrongPassword("ABCDEFG1") returns true', () => {
  expect(isStrongPassword("ABCDEFG1")).toBe(true);
});
```

hint: The length check doesn't need a regex at all: `password.length >= 8`.
hint: `/\d/.test(password)` checks for a digit anywhere; `/[A-Z]/.test(password)` checks for an uppercase letter.
hint: Store each check in a well-named boolean, then `return longEnough && hasDigit && hasUppercase;`
:::

## Recap

:::summary
- A **regular expression** describes a pattern of text: `/\d{3}-\d{4}/` means "3 digits, a dash, 4 digits".
- `regex.test(text)` returns `true` if the pattern appears anywhere in the text.
- Character classes: `\d` digit, `\w` letter/digit/underscore, `\s` whitespace, `.` any character, `[abc]` one of these, `[^abc]` none of these. Escape special characters with `\`, like `\.`.
- Quantifiers repeat the thing before them: `+` one or more, `*` zero or more, `?` optional, `{n}` exactly n, `{n,m}` from n to m.
- Anchors `^` (start) and `$` (end) make the **whole** text match: `/^\d{5}$/`. Always use them for validation.
- Flags: `i` ignores case, `g` finds all matches. `text.match(/\d+/g)` returns an array of strings, or `null` if there are none.
- `text.replace(/\s+/g, " ")` cleans up whitespace; groups `( )` capture parts, available as `match[1]` or `$1` in `replace`.
:::

:::glossary
- **Regular expression (regex)**: A pattern that describes what a piece of text looks like, used to search, check and replace text.
- **Character class**: A regex part that matches one character of a certain kind, like `\d` (a digit) or `[aeiou]` (a vowel).
- **Quantifier**: A regex symbol that says how many times something may repeat, like `+`, `*`, `?` or `{3}`.
- **Anchor**: A regex symbol that matches a position instead of a character: `^` for the start and `$` for the end.
- **Regex flag**: A letter after a regex's closing slash that changes how it searches, like `g` (find all) or `i` (ignore case).
- **Capture group**: A part of a regex in parentheses whose matched text is saved so you can use it later.
:::

Next up: [Optional chaining & nullish coalescing](lesson:optional-chaining-nullish) — safely read data that might be missing, and pick better default values.
