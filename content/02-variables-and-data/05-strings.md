---
id: strings
title: "Strings: Working with Text"
subtitle: Join, build and take apart text like a pro
minutes: 20
---

Look at any app on your phone and count how much of it is **text**: usernames, messages, song titles, search boxes, buttons, notifications like *"Maya liked your photo"*. All of that is made of strings. In this lesson you'll learn how to glue text together, build messages the modern way, and take strings apart letter by letter.

:::goals
- Create strings and join them with `+`
- Build text the modern way with template literals (backticks and `${}`)
- Use escape characters like `\n` and `\"`
- Read a string's length and its individual characters
- Use your first string methods: `toUpperCase()`, `toLowerCase()` and `includes()`
:::

## Strings and quotes

A **string** is a piece of text: a sequence of characters, where a **character** is a single letter, digit, space, punctuation mark or emoji. JavaScript lets you write strings with three kinds of quotes:

```js run
const single = 'Hello';
const double = "Hello";
const backticks = `Hello`;

console.log(single, double, backticks); // Hello Hello Hello
```

All three create the same kind of value. Backticks have some special powers you'll see in a moment. For single vs double quotes, there's no difference — teams just **pick one and stick with it**. This course uses double quotes.

:::analogy
Picture a **string of beads**, where each bead is one character. `"cat"` is three beads: `c`, `a`, `t`. A space is a bead too, and so is a `!`. Even an empty string `""` is a valid string — it's just a string with no beads on it.
:::

A handy bonus: you can put one kind of quote **inside** a string made with the other kind:

```js run
console.log("It's a sunny day"); // It's a sunny day
console.log('She said "wow"'); // She said "wow"
```

And remember from the last lessons: digits inside quotes are text. `"42"` is a string, `42` is a number.

## Joining strings with +

Gluing strings together is called **concatenation**. You do it with `+`:

```js run
const firstName = "Maya";
const lastName = "Lopez";

console.log(firstName + lastName); // MayaLopez  ← oops, no space!
console.log(firstName + " " + lastName); // Maya Lopez
console.log("Hello, " + firstName + "!"); // Hello, Maya!
```

`+` glues the pieces **exactly** as they are — it doesn't add spaces for you. You have to add them yourself, either as a separate `" "` or inside one of the strings.

When one side of `+` is a string and the other is a number, the number is turned into text and glued on:

```js run
const age = 25;
console.log("Age: " + age); // Age: 25
```

You can also use `+=` to add more text onto the end of a string variable:

```js run
let message = "Hi";
message += " there";
message += "!";
console.log(message); // Hi there!
```

:::quiz
What does this print?

```js
console.log("Total: " + 5 + 10);
```

- [ ] Total: 15
- [x] Total: 510
- [ ] Total: 5 10
---
`+` works from left to right. First, `"Total: " + 5` gives the string `"Total: 5"`. Then `"Total: 5" + 10` glues on `10`, giving `"Total: 510"`. To get `15`, add parentheses so the math happens first: `"Total: " + (5 + 10)`.
:::

## Template literals: the modern way

Building text with lots of `+` and `" "` gets messy fast. Modern JavaScript has a much nicer way: **template literals**. They use backticks `` ` `` instead of quotes, and you can drop any value right into the text with `${ }`:

```js run
const name = "Maya";
const city = "Lisbon";

console.log(`Hi, I'm ${name} and I live in ${city}.`); // Hi, I'm Maya and I live in Lisbon.
```

Whatever is inside `${ }` is worked out and placed into the string. It doesn't have to be a variable — **any expression** works, including math:

```js run
const item = "headphones";
const price = 40;
const quantity = 2;

console.log(`${quantity} ${item} cost $${price * quantity}`); // 2 headphones cost $80
```

(The first `$` in `$${...}` is a normal dollar sign. Only `${` starts a placeholder.)

Compare the two styles — same result, but which is easier to read?

```js
const greeting1 = "Hello, " + name + "! You have " + count + " new messages.";
const greeting2 = `Hello, ${name}! You have ${count} new messages.`;
```

:::realworld
Apps build text from data all day long: *"Maya liked your photo"*, *"Your order #4521 has shipped"*, *"3 items in your cart — $59.97"*. Behind the scenes, that's often a template literal like `` `${userName} liked your photo` ``. Later in the course, you'll even use template literals to build pieces of web pages.
:::

Template literals can also span **several lines**. The line breaks become part of the string:

```js run
const poem = `Roses are red,
Violets are blue,
JavaScript is fun,
And so are you!`;

console.log(poem);
// Roses are red,
// Violets are blue,
// JavaScript is fun,
// And so are you!
```

:::mistake Using quotes instead of backticks
`${ }` only works inside **backticks**. Inside normal quotes, it's just plain characters:

```js run
const user = "Sam";
console.log("Hi, ${user}!"); // Hi, ${user}!  ❌
console.log(`Hi, ${user}!`); // Hi, Sam!  ✅
```

On most keyboards, the backtick key is in the top-left corner, under <kbd>Esc</kbd>.
:::

:::quiz
`name` holds `"Sam"`. Which line prints `Hi, Sam!`?

- [ ] `console.log("Hi, ${name}!");`
- [x] `` console.log(`Hi, ${name}!`); ``
- [ ] `` console.log(`Hi, name!`); ``
- [ ] `` console.log(`Hi, {name}!`); ``
---
Only backticks **plus** `${ }` insert the value. With normal quotes you'd see `${name}` literally; without `${ }` you'd see the word *name*; and `{name}` without the `$` is just text too.
:::

## Escape characters

What if you need a double quote **inside** a double-quoted string, or a new line inside a normal string? You use a **backslash** `\`. A backslash means: *"the next character is special."* This is called an **escape character**.

| Write this | To get | Example |
| --- | --- | --- |
| `\n` | A new line | `"Line 1\nLine 2"` |
| `\t` | A tab (a wide space) | `"Name:\tMaya"` |
| `\"` | A double quote | `"She said \"hi\""` |
| `\'` | A single quote | `'It\'s here'` |
| `\\` | A backslash | `"C:\\Users"` |

```js run
console.log("Shopping list:\n- milk\n- eggs");
// Shopping list:
// - milk
// - eggs

console.log("She said \"hi\" and waved."); // She said "hi" and waved.
console.log("C:\\Users\\Maya"); // C:\Users\Maya
```

Notice the last one: because a single backslash means "something special is coming", you need **two** backslashes to print one. That's common when writing Windows file paths.

## Length and individual characters

### How long is a string?

Every string knows its own length. Write `.length` after it (no parentheses):

```js run
const password = "sunflower42";
console.log(password.length); // 11

console.log("Hi there!".length); // 9  (the space and the ! count too)
console.log("".length); // 0
```

### Getting one character

Each character has a position number called its **index**. Counting starts at **0**, not 1.

:::analogy
In many countries, the floor you walk into from the street is the **ground floor — floor 0**. The next one up is floor 1. A 5-storey building's top floor is floor 4. String indexes work the same way: the first character is at index 0.
:::

| Character | `H` | `E` | `L` | `L` | `O` |
| --- | --- | --- | --- | --- | --- |
| **Index** | 0 | 1 | 2 | 3 | 4 |

To get a character, write the index in square brackets `[ ]`:

```js run
const word = "HELLO";

console.log(word[0]); // H  (the first character)
console.log(word[1]); // E
console.log(word[word.length - 1]); // O  (the last character)
console.log(word[10]); // undefined  (there's nothing there)
```

Why `word.length - 1` for the last character? The length is `5`, but since counting starts at 0, the last index is `4`. Using `length - 1` works for a string of **any** length, so you don't have to count the letters yourself.

One small surprise: most characters count as 1 towards `.length`, but many emoji count as **2** because of how they're stored inside the computer. For example, `"😀".length` is `2`. Keep that in mind if you ever count characters in messages with emoji.

### Strings can't be changed in place

Once a string is created, its characters can't be changed. Strings are **immutable** (unchangeable):

```js run
let pet = "cat";
pet[0] = "b"; // tries to change the first letter — silently ignored
console.log(pet); // cat

pet = "bat"; // ✅ put a whole new string in the variable instead
console.log(pet); // bat
```

To "change" a string, you always create a **new** string and store that one. (In JavaScript's strict mode, the `pet[0] = "b"` line throws a `TypeError` instead of being ignored.)

:::quiz
What does this print?

```js
const food = "pizza";
console.log(food[1]);
```

- [ ] p
- [x] i
- [ ] z
- [ ] undefined
---
Indexes start at 0: `p` is at index 0, `i` is at index 1. So `food[1]` is `"i"`.
:::

## Your first string methods

A **method** is an action that a value can perform. You call it with a dot, the method's name, and parentheses — exactly like the `log` in `console.log`! Strings come with lots of built-in methods. Here are three of the most useful:

| Method | What it does | Example | Result |
| --- | --- | --- | --- |
| `toUpperCase()` | Makes a new, ALL-CAPS copy | `"hi".toUpperCase()` | `"HI"` |
| `toLowerCase()` | Makes a new, all-lowercase copy | `"HI".toLowerCase()` | `"hi"` |
| `includes(text)` | Checks if the text appears inside | `"hi there".includes("there")` | `true` |

```js run
const greeting = "hello there";

console.log(greeting.toUpperCase()); // HELLO THERE
console.log("QUIET PLEASE".toLowerCase()); // quiet please
console.log(greeting); // hello there  ← the original didn't change!
```

Because strings are immutable, `toUpperCase()` doesn't change `greeting` — it gives you back a **new** string. If you want to keep it, store it: `const loud = greeting.toUpperCase();`

:::mistake Forgetting the parentheses
Without `( )`, you don't *run* the method — you just get the method itself:

```js run
const city = "rome";
console.log(city.toUpperCase); // [Function: toUpperCase]  ❌
console.log(city.toUpperCase()); // ROME  ✅
```
:::

`includes()` answers a yes/no question, so it gives back `true` or `false` (you'll meet these values properly in the next lesson). It's **case-sensitive**:

```js run
const review = "The pizza was amazing";

console.log(review.includes("pizza")); // true
console.log(review.includes("burger")); // false
console.log(review.includes("Pizza")); // false  ← capital P doesn't match!
console.log(review.toLowerCase().includes("pizza")); // true
```

The last line **chains** two methods: first `toLowerCase()` makes a lowercase copy, then `includes()` searches that copy. That way, capital letters don't matter.

:::realworld
That last trick is how many **search boxes** work. When you type "BEATLES" into a music app's search, the app lowercases both your search and the song titles before comparing them, so you still find what you're looking for. Sign-up forms often lowercase email addresses too, because `Maya@Example.com` and `maya@example.com` almost always reach the same inbox.
:::

There are many more string methods — for cutting, searching, replacing and padding text. You'll get the full toolbox in [String Methods Toolbox](lesson:string-methods).

## Practice time

Let's put your text skills to work. Press **Run tests** to check each challenge.

:::exercise Build a greeting
Fun fact: Ada Lovelace is often called the world's first computer programmer — she wrote a program in the 1840s for a machine that hadn't even been built yet! Let's welcome her:

1. Create a `const` called `fullName` that joins `firstName` and `lastName` **with `+`**, with a space in between.
2. Create a `const` called `greeting` using a **template literal** that produces: `Welcome, Ada Lovelace!` (use `fullName` inside it).
3. Print `greeting`.

```js starter
const firstName = "Ada";
const lastName = "Lovelace";

// 1. fullName (use +)

// 2. greeting (use a template literal)

// 3. Print the greeting

```

```js solution
const firstName = "Ada";
const lastName = "Lovelace";

const fullName = firstName + " " + lastName;
const greeting = `Welcome, ${fullName}!`;

console.log(greeting);
```

```js tests
test("fullName is \"Ada Lovelace\" (with a space)", () => {
  expect(fullName).toBe("Ada Lovelace");
});
test("fullName is built with + from firstName and lastName", () => {
  expect($code).toMatch(/fullName\s*=\s*firstName\s*\+/);
});
test("greeting is \"Welcome, Ada Lovelace!\"", () => {
  expect(greeting).toBe("Welcome, Ada Lovelace!");
});
test("greeting uses a template literal with ${ }", () => {
  expect($code).toMatch(/`[^`]*\$\{[^`]*`/);
});
test("prints the greeting", () => {
  expect($logs).toContain("Welcome, Ada Lovelace!");
});
```

hint: Don't forget the space in the middle: `firstName + " " + lastName`
hint: A template literal uses backticks: `` `Welcome, ${fullName}!` ``
:::

:::exercise First and last letters
Using the string in `word`, create three variables:

1. `letterCount` — the number of characters in `word` (use `.length`)
2. `firstLetter` — the first character
3. `lastLetter` — the last character, found with `.length - 1` (not by counting yourself!)

Then print this exact sentence with a template literal:

`JavaScript has 10 letters, starts with J and ends with t`

```js starter
const word = "JavaScript";

// 1. letterCount

// 2. firstLetter

// 3. lastLetter

// 4. Print the sentence

```

```js solution
const word = "JavaScript";

const letterCount = word.length;
const firstLetter = word[0];
const lastLetter = word[word.length - 1];

console.log(`${word} has ${letterCount} letters, starts with ${firstLetter} and ends with ${lastLetter}`);
```

```js tests
test("letterCount is 10", () => {
  expect(letterCount).toBe(10);
});
test("firstLetter is \"J\"", () => {
  expect(firstLetter).toBe("J");
});
test("lastLetter is \"t\"", () => {
  expect(lastLetter).toBe("t");
});
test("finds the last letter with .length - 1", () => {
  expect($code).toMatch(/\[\s*(word\.length|letterCount)\s*-\s*1\s*\]/);
});
test("prints the full sentence", () => {
  expect($logs).toContain("JavaScript has 10 letters, starts with J and ends with t");
});
```

hint: `word.length` gives the number of characters, and `word[0]` gives the first one.
hint: The last character is at index `word.length - 1`, so write `word[word.length - 1]`.
hint: Build the sentence with backticks: `` `${word} has ${letterCount} letters, ...` ``
:::

:::exercise Shout and search
A shop's banner says `"Free shipping on all orders"`. Using the variable `message`:

1. Create `loudMessage`: the message in ALL CAPS with `"!"` added to the end → `"FREE SHIPPING ON ALL ORDERS!"`
2. Create `mentionsShipping`: whether `message` includes the text `"shipping"` (should be `true`)
3. Create `mentionsPizza`: whether `message` includes the text `"pizza"` (should be `false`)
4. Print `loudMessage`.

```js starter
const message = "Free shipping on all orders";

// 1. loudMessage

// 2. mentionsShipping

// 3. mentionsPizza

// 4. Print loudMessage

```

```js solution
const message = "Free shipping on all orders";

const loudMessage = message.toUpperCase() + "!";
const mentionsShipping = message.includes("shipping");
const mentionsPizza = message.includes("pizza");

console.log(loudMessage);
```

```js tests
test("loudMessage is \"FREE SHIPPING ON ALL ORDERS!\"", () => {
  expect(loudMessage).toBe("FREE SHIPPING ON ALL ORDERS!");
});
test("uses toUpperCase()", () => {
  expect($code).toMatch(/toUpperCase\(\)/);
});
test("mentionsShipping is true and mentionsPizza is false", () => {
  expect(mentionsShipping).toBe(true);
  expect(mentionsPizza).toBe(false);
});
test("uses includes() to check the message", () => {
  expect($code).toMatch(/includes\(/);
});
test("prints loudMessage", () => {
  expect($logs).toContain("FREE SHIPPING ON ALL ORDERS!");
});
```

hint: `message.toUpperCase()` gives an all-caps copy. Glue `"!"` on with `+`.
hint: `message.includes("shipping")` gives `true` or `false`.
:::

## Recap

You can now build, glue, inspect and transform text — which covers a huge part of what real apps do every day. ✍️

:::summary
- A **string** is text in quotes: `"double"`, `'single'` or `` `backticks` ``. Pick one style for normal strings (this course uses double quotes).
- `+` joins strings (**concatenation**): `"Hi, " + name`. Add spaces yourself. Watch out: `"Total: " + 5 + 10` → `"Total: 510"`; use `"Total: " + (5 + 10)` to add first.
- **Template literals** use backticks and `${ }` to insert any expression: `` `Hi, ${name}! Total: ${price * 2}` ``. They can also span several lines.
- Escape characters start with a backslash: `\n` (new line), `\"` (double quote), `\\` (backslash).
- `text.length` gives the number of characters. `text[0]` is the first character and `text[text.length - 1]` is the last; indexes start at 0.
- Strings are **immutable**: you can't change their characters, only create new strings.
- `toUpperCase()` and `toLowerCase()` return new strings; `includes("x")` returns `true` or `false` and is case-sensitive.
:::

:::glossary
- **Concatenation**: Joining strings together, for example with `+`.
- **Template literal**: A string written with backticks that can include values using `${ }` and can span several lines.
- **Escape character**: A backslash `\` that gives the next character a special meaning, like `\n` for a new line.
- **Index**: The position number of a character in a string, counting from 0.
- **Method**: An action a value can perform, called with a dot and parentheses, like `name.toUpperCase()`.
- **Immutable**: Unchangeable. Once a string is created, its characters can't be changed.
:::

Next up: [Booleans, null & undefined](lesson:booleans-null-undefined) — the values for "yes or no" and for "nothing here".
