---
id: challenges-strings
title: String Challenges
subtitle: Palindromes, anagrams and word puzzles
minutes: 35
---

Text is everywhere: usernames, search boxes, chat messages, product names, passwords. Every app has to clean it, compare it, count it and reshape it — so string puzzles are some of the most popular coding interview questions. In this lesson you'll learn a small toolkit of moves that cracks almost any string problem, then use it on seven challenges, from palindromes to a mini compression algorithm.

:::goals
- Recognize the common moves for string problems: normalize, split → transform → join, and count
- Clean up text with `toLowerCase()` and `replace()` with a regular expression
- Count characters with a frequency object
- Solve seven string challenges, from gentle to tough
:::

## How to think about string problems

Most string problems are solved with the same few moves. Learn to spot which one a problem needs:

| If the problem says... | Reach for... |
| --- | --- |
| "ignore case", "ignore spaces/punctuation" | **Normalize** first: `toLowerCase()`, `replace(/[^a-z0-9]/g, "")` |
| "reverse", "sort the letters" | Turn it into an array: `split("")` → `reverse()`/`sort()` → `join("")` |
| "each word..." | `split(" ")` → `map(...)` → `join(" ")` |
| "how many times...", "most common..." | A **frequency object**: `{ a: 2, b: 1 }` |
| "go through each character" | `for (const char of text)` |

Remember that strings are **immutable**: methods like `toUpperCase()` never change the original — they return a new string. So you always build a **new** string (or an array that you `join` at the end).

:::analogy
Think of **Scrabble tiles**. A word is a row of tiles on the board. To work with it, you pick the tiles up into your hand (`split`), rearrange them (`sort`, `reverse`), throw away the ones you don't need (`filter`), and lay them back down as a new word (`join`).
:::

**Move 1: normalize.** Before comparing text, make it uniform. The regular expression `/[^a-z0-9]/g` means "any character that is **not** a lowercase letter or a digit" (the `^` inside brackets means *not*), and the `g` flag means "all of them":

```js run
const messy = "  Hello, World! 2024 ";
const clean = messy.toLowerCase().replace(/[^a-z0-9]/g, "");
console.log(clean); // helloworld2024
```

**Move 2: split → transform → join.** Here we turn a `snake_case` name into `kebab-case`, then shout every word:

```js run
const variableName = "user_first_name";
console.log(variableName.split("_").join("-")); // user-first-name

const words = "make it loud".split(" ");
const loudWords = words.map((word) => word.toUpperCase() + "!");
console.log(loudWords.join(" ")); // MAKE! IT! LOUD!
```

**Move 3: count with a frequency object.** Use each item as a key, and add 1 each time you see it:

```js run
const votes = ["pizza", "tacos", "pizza", "sushi", "pizza"];
const counts = {};
for (const vote of votes) {
  counts[vote] = (counts[vote] ?? 0) + 1;
}
console.log(counts); // { pizza: 3, tacos: 1, sushi: 1 }
```

`counts[vote] ?? 0` reads the current count, or `0` the first time we see that key.

:::mistake replace() without the g flag only replaces the first match
```js run
const phone = "555-123-4567";
console.log(phone.replace("-", "")); // 555123-4567  ← only the first dash!
console.log(phone.replace(/-/g, "")); // 5551234567
console.log(phone.replaceAll("-", "")); // 5551234567
```

When you want **every** match gone, use a regular expression with the `g` flag, or `replaceAll`.
:::

:::quiz
What does this return?

```js
"Hey, You!".toLowerCase().replace(/[^a-z]/g, "");
```

- [ ] `"Hey, You!"`
- [ ] `"hey, you!"`
- [x] `"heyyou"`
- [ ] `"HEYYOU"`
---
`toLowerCase()` gives `"hey, you!"`. Then `/[^a-z]/g` matches **every** character that is not a lowercase letter — the comma, the space and the `!` — and replaces each with `""`. What's left is `"heyyou"`.
:::

:::realworld
- **Search** in apps like Spotify or Amazon normalizes text, so "beyonce", "Beyonce" and "BEYONCE" find the same artist.
- **Username and slug** generators (Medium, Reddit, blogs) lowercase text and strip out punctuation.
- **Spell checkers and word games** (like Wordle or Scrabble apps) compare and count letters constantly.
:::

## Round 1: palindromes and vowels

A **palindrome** reads the same forwards and backwards: "racecar", "level", "noon". Phrases count too if you ignore spaces, punctuation and capital letters: "Was it a car or a cat I saw?"

The approach for both challenges in this round: **normalize first, then do the real work** on the clean text.

:::exercise Is it a palindrome?
Write `isPalindrome(text)` that returns `true` if the text reads the same forwards and backwards, **ignoring capital letters and every character that isn't a letter or a digit** (spaces, commas, punctuation...). Otherwise it returns `false`.

Examples:
- `isPalindrome("Racecar")` → `true`
- `isPalindrome("A man, a plan, a canal: Panama")` → `true`
- `isPalindrome("hello")` → `false`

```js starter
function isPalindrome(text) {
  // your code here
}
```

```js solution
function isPalindrome(text) {
  const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const reversed = cleaned.split("").reverse().join("");
  return cleaned === reversed;
}
```

```js tests
test("isPalindrome('racecar') returns true", () => {
  expect(isPalindrome("racecar")).toBe(true);
});
test("ignores capital letters: 'Racecar' is a palindrome", () => {
  expect(isPalindrome("Racecar")).toBe(true);
});
test("ignores spaces and punctuation: 'A man, a plan, a canal: Panama'", () => {
  expect(isPalindrome("A man, a plan, a canal: Panama")).toBe(true);
  expect(isPalindrome("No lemon, no melon")).toBe(true);
});
test("isPalindrome('hello') returns false", () => {
  expect(isPalindrome("hello")).toBe(false);
});
test("works with digits: '12321' is true, '123' is false", () => {
  expect(isPalindrome("12321")).toBe(true);
  expect(isPalindrome("123")).toBe(false);
});
test("an empty string and a single letter count as palindromes", () => {
  expect(isPalindrome("")).toBe(true);
  expect(isPalindrome("a")).toBe(true);
});
```

hint: Plan: 1) clean the text, 2) reverse the clean text, 3) compare the two.
hint: Clean it with `text.toLowerCase().replace(/[^a-z0-9]/g, "")`.
hint: Reverse with `cleaned.split("").reverse().join("")`, then `return cleaned === reversed;`
:::

:::exercise Count the vowels
Write `countVowels(text)` that returns how many vowels (`a`, `e`, `i`, `o`, `u`) the text contains. Capital letters count too.

Examples:
- `countVowels("Hello World")` → `3`
- `countVowels("AEIOU")` → `5`
- `countVowels("rhythm")` → `0`

```js starter
function countVowels(text) {
  // your code here
}
```

```js solution
function countVowels(text) {
  const vowels = "aeiou";
  let count = 0;
  for (const char of text.toLowerCase()) {
    if (vowels.includes(char)) {
      count++;
    }
  }
  return count;
}
```

```js tests
test("countVowels('Hello World') returns 3", () => {
  expect(countVowels("Hello World")).toBe(3);
});
test("counts capital vowels: countVowels('AEIOU') returns 5", () => {
  expect(countVowels("AEIOU")).toBe(5);
});
test("countVowels('rhythm') returns 0", () => {
  expect(countVowels("rhythm")).toBe(0);
});
test("an empty string has 0 vowels", () => {
  expect(countVowels("")).toBe(0);
});
test("counts repeated vowels: 'banana' has 3", () => {
  expect(countVowels("banana")).toBe(3);
});
```

hint: Lowercase the text first so you only need to check lowercase vowels.
hint: Loop with `for (const char of text.toLowerCase())` and use a counter.
hint: `"aeiou".includes(char)` tells you whether `char` is a vowel. (A one-line alternative: `(text.match(/[aeiou]/gi) ?? []).length`.)
:::

## Round 2: working with words

Word problems almost always follow the pattern **split into words → work on each word → join back together**. Watch out for empty strings: `"".split(" ")` gives `[""]` — an array with one empty word!

:::quiz
What does this return?

```js
"the quick fox".split(" ").map((word) => word.length);
```

- [ ] `13`
- [x] `[3, 5, 3]`
- [ ] `["the", "quick", "fox"]`
- [ ] `[1, 1, 1]`
---
`split(" ")` gives `["the", "quick", "fox"]`, and `map` replaces each word with its length: `[3, 5, 3]`. `13` would be the length of the whole string, before splitting.
:::

:::exercise Capitalize every word
Write `capitalizeWords(sentence)` that makes the **first letter of each word uppercase and the rest lowercase**. Words are separated by single spaces.

Examples:
- `capitalizeWords("hello world")` → `"Hello World"`
- `capitalizeWords("jAVAsCRIPT is FUN")` → `"Javascript Is Fun"`
- `capitalizeWords("")` → `""`

```js starter
function capitalizeWords(sentence) {
  // your code here
}
```

```js solution
function capitalizeWords(sentence) {
  return sentence
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}
```

```js tests
test("capitalizeWords('hello world') returns 'Hello World'", () => {
  expect(capitalizeWords("hello world")).toBe("Hello World");
});
test("lowercases the rest of each word", () => {
  expect(capitalizeWords("jAVAsCRIPT is FUN")).toBe("Javascript Is Fun");
});
test("works with a single word", () => {
  expect(capitalizeWords("pizza")).toBe("Pizza");
});
test("an empty string returns an empty string (no crash)", () => {
  expect(capitalizeWords("")).toBe("");
});
test("single-letter words work too", () => {
  expect(capitalizeWords("a b c")).toBe("A B C");
});
```

hint: Split into words with `sentence.split(" ")`, transform each word with `map`, and `join(" ")` at the end.
hint: For one word: first letter `word.charAt(0).toUpperCase()` + the rest `word.slice(1).toLowerCase()`.
hint: Use `charAt(0)` rather than `word[0]`: for an empty word, `word[0]` is `undefined` (and `.toUpperCase()` on it crashes), while `charAt(0)` safely gives `""`.
:::

:::exercise Find the longest word
Write `longestWord(sentence)` that returns the longest word.

- Punctuation doesn't count: remove every character that isn't a letter, a digit or a space before measuring.
- If several words tie for longest, return the **first** one.
- An empty sentence returns `""`.

Examples:
- `longestWord("I love programming")` → `"programming"`
- `longestWord("Hi, hello!!!")` → `"hello"`
- `longestWord("cat dog")` → `"cat"` (tie → first)

```js starter
function longestWord(sentence) {
  // your code here
}
```

```js solution
function longestWord(sentence) {
  const words = sentence.replace(/[^a-zA-Z0-9 ]/g, "").split(" ");
  let longest = "";
  for (const word of words) {
    if (word.length > longest.length) {
      longest = word;
    }
  }
  return longest;
}
```

```js tests
test("longestWord('I love programming') returns 'programming'", () => {
  expect(longestWord("I love programming")).toBe("programming");
});
test("ignores punctuation: 'Hi, hello!!!' returns 'hello'", () => {
  expect(longestWord("Hi, hello!!!")).toBe("hello");
});
test("returns the first word when there's a tie", () => {
  expect(longestWord("cat dog")).toBe("cat");
  expect(longestWord("one two six")).toBe("one");
});
test("works with a single word", () => {
  expect(longestWord("JavaScript")).toBe("JavaScript");
});
test("an empty sentence returns ''", () => {
  expect(longestWord("")).toBe("");
});
```

hint: Clean first: `sentence.replace(/[^a-zA-Z0-9 ]/g, "")` keeps only letters, digits and spaces. Then `split(" ")`.
hint: Use the "best so far" pattern: `let longest = "";` and replace it whenever you find a word that is **longer**.
hint: Use `>` (not `>=`), so that a later word of the *same* length doesn't replace the first one.
:::

## Round 3: counting characters

The last round is all about **counting**. When a problem asks "how many of each?" or "do these have the same letters?", a frequency object (or a `Map`) is usually the answer — or sorting, which puts identical letters next to each other.

:::quiz
Someone checks for anagrams like this: "every letter of the first word appears somewhere in the second word". For which pair does this check give the **wrong** answer?

```js
const looksLikeAnagram = (first, second) =>
  [...first].every((letter) => second.includes(letter));
```

- [ ] `"listen"` and `"silent"` — it says `true`
- [x] `"aab"` and `"abb"` — it says `true`
- [ ] `"cat"` and `"dog"` — it says `false`
---
`"aab"` and `"abb"` are **not** anagrams (two a's vs one a), but every letter of `"aab"` does appear in `"abb"`, so the check wrongly says `true`. Checking *whether* a letter appears isn't enough — you must compare *how many times* each letter appears (count them), or sort both words' letters and compare.
:::

:::exercise Character frequency
Write `charFrequency(text)` that returns an object counting how many times each character appears.

- Count letters **case-insensitively**, using lowercase keys (`"A"` and `"a"` both count as `"a"`).
- **Skip spaces.** All other characters (digits, punctuation) are counted as they are.

Examples:
- `charFrequency("Hello")` → `{ h: 1, e: 1, l: 2, o: 1 }`
- `charFrequency("a a A")` → `{ a: 3 }`
- `charFrequency("")` → `{}`

```js starter
function charFrequency(text) {
  // your code here
}
```

```js solution
function charFrequency(text) {
  const counts = {};
  for (const char of text.toLowerCase()) {
    if (char === " ") continue;
    counts[char] = (counts[char] ?? 0) + 1;
  }
  return counts;
}
```

```js tests
test("charFrequency('Hello') returns { h: 1, e: 1, l: 2, o: 1 }", () => {
  expect(charFrequency("Hello")).toEqual({ h: 1, e: 1, l: 2, o: 1 });
});
test("counts case-insensitively and skips spaces: 'a a A' gives { a: 3 }", () => {
  expect(charFrequency("a a A")).toEqual({ a: 3 });
});
test("an empty string gives an empty object", () => {
  expect(charFrequency("")).toEqual({});
});
test("counts digits and punctuation too", () => {
  expect(charFrequency("1, 1!")).toEqual({ 1: 2, ",": 1, "!": 1 });
});
```

hint: Start with an empty object `const counts = {};` and loop over `text.toLowerCase()` with `for...of`.
hint: Skip spaces with `if (char === " ") continue;`
hint: Count with `counts[char] = (counts[char] ?? 0) + 1;` and `return counts;` at the end.
:::

:::exercise Anagram detector
Two words are **anagrams** if they use exactly the same letters, the same number of times, in any order ("listen" → "silent"). Write `isAnagram(first, second)` that returns `true` or `false`, **ignoring capital letters and spaces**.

Examples:
- `isAnagram("listen", "silent")` → `true`
- `isAnagram("Dormitory", "dirty room")` → `true`
- `isAnagram("aab", "abb")` → `false`

```js starter
function isAnagram(first, second) {
  // your code here
}
```

```js solution
function isAnagram(first, second) {
  const normalize = (text) => text.toLowerCase().replaceAll(" ", "").split("").sort().join("");
  return normalize(first) === normalize(second);
}
```

```js tests
test("isAnagram('listen', 'silent') returns true", () => {
  expect(isAnagram("listen", "silent")).toBe(true);
});
test("ignores capitals and spaces: 'Dormitory' and 'dirty room'", () => {
  expect(isAnagram("Dormitory", "dirty room")).toBe(true);
});
test("different letters: 'hello' and 'world' returns false", () => {
  expect(isAnagram("hello", "world")).toBe(false);
});
test("same letters but different counts: 'aab' and 'abb' returns false", () => {
  expect(isAnagram("aab", "abb")).toBe(false);
});
test("different lengths: 'abc' and 'abcd' returns false", () => {
  expect(isAnagram("abc", "abcd")).toBe(false);
});
test("two empty strings are anagrams", () => {
  expect(isAnagram("", "")).toBe(true);
});
```

hint: Idea: if two words are anagrams, sorting their letters gives the **same** string ("listen" and "silent" both become "eilnst").
hint: Write a small helper that normalizes a word: lowercase it, remove spaces, then `split("")`, `sort()`, `join("")`.
hint: `return normalize(first) === normalize(second);` — or compare two `charFrequency`-style counts instead.
:::

:::exercise Compress a string (run-length encoding)
**Run-length encoding** is one of the oldest compression tricks: instead of storing `"aaaa"`, store `"a4"`. Write `compress(text)` that replaces every run of the **same character in a row** with that character followed by how many times it repeats. Upper and lowercase letters are different characters.

Examples:
- `compress("aaabccdddd")` → `"a3b1c2d4"`
- `compress("abc")` → `"a1b1c1"`
- `compress("aabbaa")` → `"a2b2a2"` (runs, not totals!)
- `compress("")` → `""`

```js starter
function compress(text) {
  // your code here
}
```

```js solution
function compress(text) {
  let result = "";
  let count = 1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === text[i + 1]) {
      count++;
    } else {
      result += text[i] + count;
      count = 1;
    }
  }
  return result;
}
```

```js tests
test("compress('aaabccdddd') returns 'a3b1c2d4'", () => {
  expect(compress("aaabccdddd")).toBe("a3b1c2d4");
});
test("compress('abc') returns 'a1b1c1'", () => {
  expect(compress("abc")).toBe("a1b1c1");
});
test("counts runs, not totals: 'aabbaa' returns 'a2b2a2'", () => {
  expect(compress("aabbaa")).toBe("a2b2a2");
});
test("one long run: 'zzzzzz' returns 'z6'", () => {
  expect(compress("zzzzzz")).toBe("z6");
});
test("is case-sensitive: 'aA' returns 'a1A1'", () => {
  expect(compress("aA")).toBe("a1A1");
});
test("an empty string returns ''", () => {
  expect(compress("")).toBe("");
});
```

hint: Walk through the text with an index loop and keep a `count` of the current run (start at 1).
hint: Compare each character with the **next** one: `text[i] === text[i + 1]`. If they match, the run continues: `count++`.
hint: If they don't match, the run just ended: add `text[i] + count` to the result and reset `count = 1`. (At the last character, `text[i + 1]` is `undefined`, so the final run is added automatically.)
:::

## Recap

:::summary
- Most string problems use three moves: **normalize**, **split → transform → join**, and **count**.
- Normalize before comparing: `text.toLowerCase().replace(/[^a-z0-9]/g, "")` removes everything except lowercase letters and digits.
- Strings are immutable: `split("")` (or `[...text]`) turns text into an array you can `reverse`, `sort` or `map`, and `join("")` turns it back.
- `replace("x", "")` only replaces the **first** match; use a regex with `g` or `replaceAll` for all of them.
- Count anything with a frequency object: `counts[key] = (counts[key] ?? 0) + 1;`
- Two words are anagrams if their sorted letters are identical (or their letter counts match).
- Use `word.charAt(0)` for "first letter" when the word might be empty.
:::

:::glossary
- **Palindrome**: A word or phrase that reads the same forwards and backwards, like "racecar".
- **Anagram**: A word made by rearranging all the letters of another word, like "listen" and "silent".
- **Normalize**: To clean text into one standard form (for example, lowercase with no punctuation) so it can be compared fairly.
- **Run-length encoding**: A simple compression method that stores repeated characters as the character plus a count, like `"a4"` for `"aaaa"`.
:::

Next up: [Array Challenges](lesson:challenges-arrays) — remove duplicates, chunk, rotate, zip and flatten your way through lists.
