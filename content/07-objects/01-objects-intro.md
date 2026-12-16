---
id: objects-intro
title: "Objects: Grouping Related Data"
subtitle: One labeled container for everything about a thing
minutes: 20
---

Think about your profile on any app — Instagram, Spotify, a game. It has a name, a photo, a follower count, a bio, a "verified" badge. Those values belong **together**: they all describe *one* person. Arrays are great for lists, but they can't say "this value is the name and that one is the age". For that, JavaScript has **objects** — and once you know them, you'll see them in practically every line of real-world code.

:::goals
- Understand what an object is and why programs need them
- Create objects and read their properties with dot and bracket notation
- Add, change and delete properties
- Work with nested objects and arrays inside objects
- Check whether a property exists with `in` and `Object.hasOwn`
:::

## Why do we need objects?

Imagine you want to store information about a user. With what you know so far, you might write separate variables:

```js
const userName = "Maya";
const userAge = 28;
const userIsPremium = true;
```

That works for one user, but the three values are only connected by their names. Pass them to a function and you have to pass all three. Add an email and you need a fourth variable. With ten users… chaos.

You could try an array: `["Maya", 28, true]`. But what does item `1` mean? Age? Number of posts? Nobody can tell without reading the code that made it.

An **object** solves both problems. It groups related values together **and** gives each value a name:

```js run
const user = {
  name: "Maya",
  age: 28,
  isPremium: true
};

console.log(user); // { name: "Maya", age: 28, isPremium: true }
console.log(user.name); // Maya
```

:::analogy
An object is like a **filled-in form** or an ID card. The card has labeled fields — *Name*, *Age*, *Member* — and next to each label is the value. You can look up any field by its label instead of remembering "the third line".
:::

In short: an array is a numbered list; an object is a set of **labeled** values. That makes objects the natural way to describe a *thing* — a person, a product, a message.

:::realworld
Objects are everywhere in real apps:

- A **product** on Amazon: `{ title, price, rating, inStock }`
- A **song** on Spotify: `{ title, artist, durationSeconds, isLiked }`
- A **message** on WhatsApp: `{ text, sender, sentAt, isRead }`
- Even the settings of an app: `{ theme: "dark", language: "en", notifications: true }`

When a website downloads data from a server, it almost always arrives as objects.
:::

## Creating an object

Here's the shape of an object, piece by piece:

```js
const book = {
  title: "The Hobbit",
  pages: 310
};
```

| Part | What it means |
| --- | --- |
| `{ }` | Curly braces create the object (this is called an **object literal**). |
| `title` | A **key** — the label (also called the property name). |
| `:` | Separates the key from its value. |
| `"The Hobbit"` | The **value** stored under that key. Any type works: text, numbers, booleans, arrays, even other objects or functions. |
| `,` | Separates one key/value pair from the next. |

Each key/value pair is called a **property**. So `book` has two properties: `title` and `pages`.

```js run
const song = {
  title: "Blinding Lights",
  artist: "The Weeknd",
  durationSeconds: 200,
  isLiked: false,
  tags: ["pop", "synthwave"]
};

console.log(song.title); // Blinding Lights
console.log(song.durationSeconds); // 200
console.log(song.tags); // ["pop", "synthwave"]

const emptyBox = {};
console.log(emptyBox); // {}
```

A few things to notice:

- Keys are usually written like variable names — camelCase, no spaces — such as `durationSeconds`.
- If a key needs a space or a dash, put it in quotes: `{ "favorite color": "blue" }`. (Better: pick a name that doesn't need quotes.)
- `{}` is a perfectly valid, empty object. You can fill it later.
- Put each property on its own line, indented by 2 spaces. It makes objects much easier to read — and a missing comma much easier to spot.

:::quiz
How many properties does this object have?

```js
const pet = {
  name: "Rex",
  species: "dog",
  age: 3,
  toys: ["ball", "rope", "bone"]
};
```

- [ ] 3
- [x] 4
- [ ] 6
- [ ] 7
---
There are four key/value pairs: `name`, `species`, `age` and `toys`. The array inside `toys` holds three items, but it is still **one** value of **one** property.
:::

## Reading properties: dot and bracket

There are two ways to read a property.

**Dot notation** — the one you'll use most:

```js
user.name
```

**Bracket notation** — the key goes inside square brackets, as a string:

```js
user["name"]
```

Both give exactly the same result:

```js run
const user = {
  name: "Maya",
  age: 28,
  "favorite color": "green"
};

console.log(user.name); // Maya
console.log(user["age"]); // 28
console.log(user["favorite color"]); // green
console.log(user.email); // undefined
```

Look at the last line. `user` has no `email` property, yet there's **no error**. Reading a key that doesn't exist gives you `undefined` — JavaScript's way of saying "nothing here".

:::warning A typo won't crash — it gives undefined
Because missing keys give `undefined` quietly, a spelling mistake like `user.nmae` doesn't throw an error. If a value is mysteriously `undefined`, check the spelling and capitalization of the key first: `user.Name` and `user.name` are different keys.
:::

### When do you need brackets?

Dot notation is shorter, so use it whenever you can. You **need** brackets in two situations:

1. The key has characters that aren't allowed in names, like spaces or dashes: `user["favorite color"]`.
2. The key is stored **in a variable** (a "dynamic" key — one you don't know until the program runs).

The second one is the really useful one:

```js run
const product = {
  name: "Desk Lamp",
  price: 45,
  color: "black"
};

let field = "price";
console.log(product[field]); // 45

field = "color";
console.log(product[field]); // black
```

`product[field]` means: "work out what's inside `field` first, then look up *that* key". So the same line of code can read different properties.

:::mistake Using a dot with a variable key
```js run
const scores = { maya: 92, leo: 78 };
const player = "maya";

console.log(scores.player); // undefined ❌ looks for a key literally called "player"
console.log(scores[player]); // 92 ✅ uses the value of the player variable
```

The dot **always** uses the exact word you typed as the key. To use the value of a variable, you need brackets — **without** quotes.
:::

:::quiz
What does this code print?

```js
const settings = { theme: "dark", volume: 7 };
const option = "volume";
console.log(settings["option"]);
```

- [ ] 7
- [x] undefined
- [ ] "volume"
- [ ] An error
---
`"option"` is in quotes, so JavaScript looks for a key literally called `option` — and there isn't one, so you get `undefined`. To use the **variable** `option`, write `settings[option]` (no quotes), which gives `7`.
:::

## Changing, adding & deleting properties

Objects aren't frozen. You can change them at any time.

- **Change** a value: assign to an existing key.
- **Add** a property: assign to a key that doesn't exist yet — JavaScript creates it.
- **Delete** a property: use the `delete` keyword.

```js run
const player = {
  username: "pixel_pro",
  level: 1
};

player.level = 2; // change
player.coins = 150; // add a new property
player["is online"] = true; // add with brackets

console.log(player); // { username: "pixel_pro", level: 2, coins: 150, "is online": true }

delete player["is online"]; // remove it again
console.log(player); // { username: "pixel_pro", level: 2, coins: 150 }
```

Notice that `player` was created with `const`, and we still changed what's inside. That's allowed! `const` only stops you from pointing the variable at a **different** object (`player = {...}` would be an error). The contents of the object can still change. You'll learn exactly why in [Values vs References](lesson:values-vs-references).

You can also update a property based on its current value, exactly like a variable:

```js run
const cart = { items: 2, total: 30 };

cart.items = cart.items + 1;
cart.total += 15;

console.log(cart.items); // 3
console.log(cart.total); // 45
```

:::try
In the `player` example, add a property `lives` with the value `3`, then change it to `2` on the next line and print `player.lives`. Then try `delete player.level;` and print the whole object.
:::

:::quiz
What is printed?

```js
const order = { id: 7, status: "pending" };
order.status = "shipped";
order.trackingCode = "ZX81";
console.log(order);
```

- [ ] `{ id: 7, status: "pending" }`
- [ ] An error, because `order` is a `const`
- [x] `{ id: 7, status: "shipped", trackingCode: "ZX81" }`
- [ ] `{ id: 7, status: "pending", trackingCode: "ZX81" }`
---
Assigning to `status` replaces its value, and assigning to the new key `trackingCode` adds a property. `const` doesn't prevent this: it only stops `order` from being pointed at a whole different object.
:::

## Objects inside objects

A property's value can be **anything** — including an array or another object. That's how real data gets its shape:

```js run
const user = {
  name: "Maya",
  address: {
    city: "Lisbon",
    country: "Portugal"
  },
  hobbies: ["climbing", "chess"]
};

console.log(user.address.city); // Lisbon
console.log(user["address"]["country"]); // Portugal
console.log(user.hobbies[1]); // chess
console.log(user.hobbies.length); // 2

user.address.city = "Porto";
user.hobbies.push("guitar");
console.log(user.address); // { city: "Porto", country: "Portugal" }
console.log(user.hobbies); // ["climbing", "chess", "guitar"]
```

Read a chain like `user.address.city` from left to right: start at `user`, go into its `address`, then take `city` from there. It's like following a path: *user → address → city*.

:::mistake Reading through something that isn't there
A missing key gives `undefined`. But if you then try to read a property **of** that `undefined`, you get an error:

```js run error
const user = { name: "Maya" };

console.log(user.job); // undefined (no error yet)
console.log(user.job.title); // ❌ TypeError: Cannot read properties of undefined
```

`user.job` is `undefined`, and `undefined` has no properties at all. This is one of the most common errors in real apps — usually when some data hasn't loaded yet. For now you can check first with `if (user.job)`; later you'll learn a neat shortcut, `user.job?.title`, in [Optional Chaining](lesson:optional-chaining-nullish).
:::

Nested data isn't a rare edge case — it's what real-world data usually looks like.

:::realworld
When the Weather app on your phone asks a server for the forecast, it gets back something shaped a lot like this:

```js
const forecast = {
  city: "London",
  current: { tempC: 14, condition: "Cloudy" },
  nextDays: [
    { day: "Mon", highC: 16 },
    { day: "Tue", highC: 18 }
  ]
};
```

To show the current temperature, the app reads `forecast.current.tempC`. To show Tuesday's high: `forecast.nextDays[1].highC`. Being comfortable with these "paths" is a daily skill for web developers.
:::

## Does this property exist?

Sometimes you need to ask: *does this object even have a `discount` property?* Your first idea might be:

```js
if (product.discount) { ... }
```

But that's a trap. If the discount is `0`, the condition is **falsy** and you'd think the property is missing! JavaScript gives you two better tools.

**1. The `in` operator** — `"key" in object` gives `true` or `false`:

```js run
const product = { name: "Mug", price: 12, discount: 0 };

console.log("discount" in product); // true
console.log("color" in product); // false

if (product.discount) {
  console.log("Has discount (using if)");
} else {
  console.log("No discount?! (wrong — it's 0, not missing)");
}
// No discount?! (wrong — it's 0, not missing)
```

**2. `Object.hasOwn(object, "key")`** — the modern, recommended way:

```js run
const product = { name: "Mug", price: 12, discount: 0 };

console.log(Object.hasOwn(product, "discount")); // true
console.log(Object.hasOwn(product, "color")); // false

console.log("toString" in product); // true  🤔
console.log(Object.hasOwn(product, "toString")); // false ✅
```

What's going on with `toString`? Every object quietly **inherits** a few built-in abilities from JavaScript itself — `toString` is one of them. The `in` operator sees those inherited ones too. `Object.hasOwn` only looks at the object's **own** properties: the ones you actually put there. That's almost always what you mean.

**Which one should you use?**

- Use `Object.hasOwn(obj, "key")` to check if an object has a property.
- `in` is fine too, and you'll see it in a lot of code — remember it also finds inherited things like `toString`.
- Avoid checking `if (obj.key)` when the value could be `0`, `""` or `false`.

:::quiz
`const stock = { apples: 0, pears: 4 };` — which check correctly tells you that the `apples` key **exists**? (Select all that apply.)

- [x] `"apples" in stock`
- [ ] `if (stock.apples)`
- [x] `Object.hasOwn(stock, "apples")`
- [ ] `stock.apples === true`
---
`in` and `Object.hasOwn` both answer "is there a key called `apples`?" → `true`. `if (stock.apples)` checks whether the **value** is truthy, and `0` is falsy, so it wrongly says no. `stock.apples === true` compares the value `0` with `true`, which is `false`.
:::

## Practice time

Time to build some objects yourself! Write your code, press **Run tests**, and aim for all green ✅. Use the hints if you get stuck.

:::exercise Build a movie object
1. Create a `const` called `movie` with three properties: `title` set to `"Inception"`, `year` set to `2010` and `rating` set to `8.8`.
2. **After** creating it (on new lines), add a property `watched` with the value `true`.
3. Change `rating` to `9`.
4. Print `movie.title` with `console.log`.

```js starter
// 1. Create the movie object


// 2. Add the watched property


// 3. Change the rating


// 4. Print the title

```

```js solution
const movie = {
  title: "Inception",
  year: 2010,
  rating: 8.8
};

movie.watched = true;
movie.rating = 9;

console.log(movie.title);
```

```js tests
test("movie has title 'Inception' and year 2010", () => {
  expect(movie.title).toBe("Inception");
  expect(movie.year).toBe(2010);
});
test("rating was changed to 9", () => {
  expect(movie.rating).toBe(9);
});
test("movie.watched is true", () => {
  expect(movie.watched).toBe(true);
});
test("watched is added after the object is created", () => {
  expect($code).toMatch(/movie(\.watched|\[\s*["']watched["']\s*\])\s*=/);
});
test("prints the title", () => {
  expect($logs).toContain("Inception");
});
```

hint: An object looks like `{ key: value, key: value }` — remember the commas between properties.
hint: To add or change a property, assign to it: `movie.watched = true;`
hint: Print with `console.log(movie.title);`
:::

:::exercise Describe a pet
Write a function `describePet(pet)` that receives a pet object with the properties `name`, `age` and `species`, and **returns** a sentence like this:

`describePet({ name: "Rex", age: 3, species: "dog" })` → `"Rex is a 3-year-old dog."`

```js starter
function describePet(pet) {
  // your code here
}

console.log(describePet({ name: "Rex", age: 3, species: "dog" }));
```

```js solution
function describePet(pet) {
  return `${pet.name} is a ${pet.age}-year-old ${pet.species}.`;
}

console.log(describePet({ name: "Rex", age: 3, species: "dog" }));
```

```js tests
test("describePet({ name: 'Rex', age: 3, species: 'dog' }) returns 'Rex is a 3-year-old dog.'", () => {
  expect(describePet({ name: "Rex", age: 3, species: "dog" })).toBe("Rex is a 3-year-old dog.");
});
test("works for any pet: Mittens, 5, cat", () => {
  expect(describePet({ name: "Mittens", age: 5, species: "cat" })).toBe("Mittens is a 5-year-old cat.");
});
test("returns the sentence (doesn't only log it)", () => {
  expect(describePet({ name: "Bubbles", age: 1, species: "fish" })).toBeTypeOf("string");
});
```

hint: Read each value with dot notation: `pet.name`, `pet.age`, `pet.species`.
hint: A template literal makes this tidy: `` `${pet.name} is a ...` ``
hint: Don't forget the dash in `3-year-old` and the full stop at the end.
:::

:::exercise Safe settings lookup
Write a function `getSetting(settings, key)` that:

- returns the value stored under `key` if `settings` **has its own property** with that name,
- otherwise returns the text `"not set"`.

Careful: a value of `0` or `false` is a real setting and must be returned as-is!

Examples:
- `getSetting({ volume: 7 }, "volume")` → `7`
- `getSetting({ volume: 0 }, "volume")` → `0`
- `getSetting({ volume: 7 }, "language")` → `"not set"`

```js starter
function getSetting(settings, key) {
  // your code here
}
```

```js solution
function getSetting(settings, key) {
  if (Object.hasOwn(settings, key)) {
    return settings[key];
  }
  return "not set";
}
```

```js tests
test("getSetting({ volume: 7 }, 'volume') returns 7", () => {
  expect(getSetting({ volume: 7 }, "volume")).toBe(7);
});
test("returns 'not set' for a missing key", () => {
  expect(getSetting({ volume: 7 }, "language")).toBe("not set");
});
test("returns 0 when the setting is 0 (0 is a real value!)", () => {
  expect(getSetting({ volume: 0 }, "volume")).toBe(0);
});
test("returns false when the setting is false", () => {
  expect(getSetting({ darkMode: false }, "darkMode")).toBe(false);
});
test("ignores inherited built-ins: getSetting({}, 'toString') returns 'not set'", () => {
  expect(getSetting({}, "toString")).toBe("not set");
});
```

hint: The key is in a **variable**, so read the value with brackets: `settings[key]`.
hint: Don't use `if (settings[key])` — it fails for `0` and `false`. Check that the key exists instead.
hint: `Object.hasOwn(settings, key)` gives `true` only for the object's own properties.
:::

## Recap

You've learned the most important data structure in JavaScript. From here on, you'll use objects in almost every lesson.

:::summary
- An **object** groups related values under named keys: `const user = { name: "Maya", age: 28 };`
- Each key/value pair is a **property**. Values can be any type, including arrays and other objects.
- Read properties with dot notation `user.name` or bracket notation `user["name"]`.
- Use brackets when the key is in a variable (`obj[key]`) or contains spaces/dashes (`obj["favorite color"]`).
- Reading a missing key gives `undefined`; reading a property **of** `undefined` throws a `TypeError`.
- Add or change with `obj.key = value`; remove with `delete obj.key`. A `const` object's contents can still change.
- Check if a property exists with `Object.hasOwn(obj, "key")` (own properties only) or `"key" in obj` — not with `if (obj.key)`, which fails for `0`, `""` and `false`.
:::

:::glossary
- **Object**: A collection of related values, each stored under a name (key), written with curly braces `{ }`.
- **Property**: One key/value pair inside an object, like `age: 28`.
- **Key**: The name (label) of a property, used to look up its value. Also called the property name.
- **Object literal**: Writing an object directly in code with `{ key: value }`.
- **Dot notation / bracket notation**: The two ways to reach a property: `obj.key` or `obj["key"]` (brackets also accept a variable).
- **Nested object**: An object stored as the value of a property inside another object.
:::

Next up: [Methods & `this`](lesson:object-methods-this) — give your objects abilities by putting functions inside them.
