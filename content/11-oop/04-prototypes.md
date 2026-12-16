---
id: prototypes
title: "Prototypes: How Objects Really Work"
subtitle: The hidden chain behind every object
minutes: 25
---

You've called `.map()` on arrays and `.toUpperCase()` on strings hundreds of times. But have you ever wondered **where those methods actually live**? They're not stored inside each array — that would waste a lot of memory. Every object in JavaScript has a hidden link to another object, called its **prototype**. Once you see this link, classes, inheritance and built-in methods suddenly make complete sense — and you'll understand a topic that comes up in almost every JavaScript job interview.

:::goals
- Explain what a prototype is and how property lookup follows the **prototype chain**
- Create objects with a chosen prototype using `Object.create`
- See how classes and `extends` are built on prototypes
- Read and write old-style constructor functions
- Know where built-in methods live — and why you shouldn't modify built-in prototypes
:::

## A mystery: where do methods come from?

Let's look inside an array and see what it really holds:

```js run
const scores = [90, 75, 100];

console.log(Object.keys(scores)); // ["0", "1", "2"]
console.log(Object.hasOwn(scores, "map")); // false — map is NOT inside scores

// ...and yet:
console.log(scores.map((score) => score + 5)); // [95, 80, 105]
```

The array only contains its three items (with keys `"0"`, `"1"`, `"2"`). There's no `map` property inside it. Plain objects are just as mysterious:

```js run
const user = { name: "Maya" };

console.log(Object.keys(user)); // ["name"]
console.log(user.toString()); // [object Object]
```

`user` only has `name` — so where does `toString` come from? The answer: when JavaScript can't find a property on an object, it doesn't give up. It **asks another object**.

:::analogy
Think of a kid asked a tricky question. If they don't know the answer, they ask their **parent**. If the parent doesn't know, the parent asks the **grandparent**. This continues up the family until someone knows the answer — or until there's nobody left to ask.

JavaScript objects work the same way. Each object has a "parent" object called its **prototype**. When you read a property, JavaScript looks:

1. on the object itself,
2. then on its prototype,
3. then on the prototype's prototype…

…until it finds the property or runs out of prototypes. (Unlike a real family, an object has exactly **one** prototype — or none at all.)
:::

## The prototype link

The easiest way to see prototypes in action is `Object.create(proto)`. It makes a **new empty object whose prototype is `proto`**:

```js run
const animal = {
  eats: true,
  describe() {
    return `${this.name} eats: ${this.eats}`;
  },
};

const rabbit = Object.create(animal); // rabbit's prototype is animal
rabbit.name = "Bunny";

console.log(rabbit); // { name: "Bunny" }
console.log(rabbit.name); // Bunny — found on rabbit itself
console.log(rabbit.eats); // true — found on the prototype
console.log(rabbit.describe()); // Bunny eats: true
console.log(rabbit.flies); // undefined — found nowhere
```

`rabbit` only owns one property (`name`), but it can **use** everything on `animal`. Notice that inside `describe`, `this` is still `rabbit` (the object before the dot) — so `this.name` is `"Bunny"`, even though the method lives on `animal`.

You can ask for any object's prototype with `Object.getPrototypeOf`:

```js run
const animal = { eats: true };
const rabbit = Object.create(animal);

console.log(Object.getPrototypeOf(rabbit) === animal); // true
```

### Own vs inherited properties

Properties stored on the object itself are **own** properties. Properties found on a prototype are **inherited**. You already know two tools that tell them apart:

```js run
const animal = { eats: true };
const rabbit = Object.create(animal);
rabbit.name = "Bunny";

console.log(Object.hasOwn(rabbit, "name")); // true — own
console.log(Object.hasOwn(rabbit, "eats")); // false — inherited
console.log("eats" in rabbit); // true — `in` also looks up the chain
```

### Shadowing: own properties win

If the object has its **own** property with the same name, the lookup stops there — the prototype's version is hidden (we say it's **shadowed**):

```js run
const animal = { sound: "..." };
const dog = Object.create(animal);

dog.sound = "Woof"; // creates an OWN property on dog
console.log(dog.sound); // Woof
console.log(animal.sound); // ... — the prototype is unchanged
```

Writing a property always writes to the object itself — it never changes the prototype. (One exception: if the prototype has a **setter** with that name, like the ones in the previous lesson, assigning runs the setter instead.)

:::quiz
What does this code print?

```js
const base = { color: "red", size: "M" };
const shirt = Object.create(base);
shirt.color = "blue";

console.log(shirt.color, shirt.size, base.color);
```

- [ ] `red M red`
- [x] `blue M red`
- [ ] `blue M blue`
- [ ] `blue undefined red`
---
`shirt.color = "blue"` creates an **own** property on `shirt`, which shadows the prototype's `color`. `shirt.size` isn't on `shirt`, so it's found on `base` (`"M"`). And `base.color` is untouched: writing to `shirt` never changes its prototype.
:::

## The prototype chain

A prototype is an ordinary object — so it can have **its own prototype**. These links form a **prototype chain**. And at the end of almost every chain sits one special object: `Object.prototype`, whose prototype is `null` (nobody left to ask).

That's where `toString` came from! Let's walk the chain of an array:

```js run
const scores = [90, 75, 100];

const level1 = Object.getPrototypeOf(scores);
console.log(level1 === Array.prototype); // true

const level2 = Object.getPrototypeOf(level1);
console.log(level2 === Object.prototype); // true

console.log(Object.getPrototypeOf(level2)); // null — end of the chain

console.log(scores.map === Array.prototype.map); // true
```

So the chain looks like this:

```text
scores  ──►  Array.prototype  ──►  Object.prototype  ──►  null
[90, 75, 100]   map, filter, push,     toString, hasOwnProperty, …
               reduce, includes, …
```

**This is where built-in methods live.** `map`, `filter` and `push` are stored *once*, on `Array.prototype`, and every array in your program shares them through the chain. Strings work the same way: `toUpperCase` lives on `String.prototype`, and dates get `getFullYear` from `Date.prototype`.

Here's the step-by-step lookup when you call `scores.toString()`:

| Look in… | Has `toString`? |
| --- | --- |
| `scores` itself | no |
| `Array.prototype` | yes ✅ — use it (arrays have their own version that joins items with commas) |

And for `user.toString()` where `user = { name: "Maya" }`:

| Look in… | Has `toString`? |
| --- | --- |
| `user` itself | no |
| `Object.prototype` | yes ✅ — use it (returns `"[object Object]"`) |

### It's a live link, not a copy

Objects don't get a *copy* of their prototype — they keep a **link** to it. So if you add something to a prototype later, every object linked to it sees the change immediately:

```js run
const robotBase = {
  beep() {
    return "Beep!";
  },
};

const robo1 = Object.create(robotBase);
const robo2 = Object.create(robotBase);

robotBase.wave = function () {
  return "👋";
};

console.log(robo1.wave()); // 👋
console.log(robo2.wave()); // 👋
```

Keep this in mind — it's both the superpower of prototypes and the reason for this lesson's big warning later on.

:::deep How can a string have methods?
Strings, numbers and booleans are **primitives**, not objects — so how does `"hi".toUpperCase()` work? When you use a method on a primitive, JavaScript briefly wraps it in a temporary object (a `String` object for strings), whose prototype is `String.prototype`. It finds the method there, calls it, and throws the wrapper away. You never see the wrapper — it all happens behind the scenes.

Also, `Object.create(null)` creates an object with **no prototype at all**. It has no `toString`, no `hasOwnProperty` — nothing. Some code uses these as pure "dictionaries" where no inherited name could ever clash with a key.
:::

:::quiz
Given `const tags = ["js", "css"];`, where is the `includes` method found when you call `tags.includes("js")`?

- [ ] Inside `tags` itself, as an own property
- [x] On `Array.prototype`, reached through the prototype chain
- [ ] On `Object.prototype`
- [ ] JavaScript copies it into `tags` when the array is created
---
Arrays don't store their methods. JavaScript doesn't find `includes` on `tags`, so it follows the link to `tags`'s prototype, `Array.prototype`, where it lives — shared by every array. Nothing is copied.
:::

## Classes are built on prototypes

Now for the big reveal. When you write a class, JavaScript sets up prototypes for you:

- The class is actually a (special) **function**.
- The methods you write go onto an object called `ClassName.prototype`.
- `new` creates an object whose prototype is `ClassName.prototype`.
- `extends` links the child's prototype object to the parent's.

```js run
class Animal {
  constructor(name) {
    this.name = name;
  }
  eat() {
    return `${this.name} is eating`;
  }
}

class Dog extends Animal {
  bark() {
    return "Woof!";
  }
}

const rex = new Dog("Rex");

console.log(typeof Dog); // function
console.log(Object.hasOwn(rex, "name")); // true — data lives on the instance
console.log(Object.hasOwn(rex, "bark")); // false — methods don't
console.log(Object.getPrototypeOf(rex) === Dog.prototype); // true
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype); // true
console.log(rex.eat()); // Rex is eating
```

The chain for `rex` is:

```text
rex  ──►  Dog.prototype  ──►  Animal.prototype  ──►  Object.prototype  ──►  null
{ name }      bark()             eat()                toString(), …
```

So when you call `rex.eat()`, JavaScript checks `rex` (no), then `Dog.prototype` (no), then `Animal.prototype` (yes!). That's all inheritance really is: **a longer prototype chain**. And it's why, in the [Classes](lesson:classes) lesson, `ana.loseLife === ben.loseLife` was `true` — both instances find the very same function on the prototype.

`instanceof` works by walking this chain too: `rex instanceof Animal` is `true` because `Animal.prototype` appears somewhere in `rex`'s chain.

People often say classes are **syntactic sugar** over prototypes: a nicer, sweeter way to write something the language could already do. That's mostly true — under the hood it's the same prototype chain. Classes do add a few extra safety features, like throwing an error if you forget `new`, and private `#fields`.

:::note What about `__proto__`?
In older code and in browser DevTools you'll see `__proto__` or `[[Prototype]]`. Both refer to the same hidden prototype link. `__proto__` is an old feature kept for compatibility — in your own code, use `Object.getPrototypeOf(obj)` and `Object.create(proto)` instead.
:::

## The old way: constructor functions

Classes were added to JavaScript in 2015. Before that, people built "classes" by hand with **constructor functions** and prototypes. You'll still see this style in older code, in libraries, and in interview questions — so it's worth being able to read it:

```js run
function Person(name) {
  this.name = name; // own data, set up on the new object
}

Person.prototype.greet = function () {
  return `Hi, I'm ${this.name}`; // shared method, stored once
};

const ana = new Person("Ana");
const ben = new Person("Ben");

console.log(ana.greet()); // Hi, I'm Ana
console.log(ben.greet()); // Hi, I'm Ben
console.log(ana); // Person { name: "Ana" }
console.log(ana.greet === ben.greet); // true — shared via the prototype
```

Here's the same thing in both styles:

| Old style (constructor function) | Modern style (class) |
| --- | --- |
| `function Person(name) { this.name = name; }` | `class Person { constructor(name) { this.name = name; } }` |
| `Person.prototype.greet = function () { … };` | `greet() { … }` inside the class |
| `new Person("Ana")` | `new Person("Ana")` |

Any regular `function` can be used with `new` (arrow functions can't). It's a convention to give constructor functions a **capital letter**, as a reminder to call them with `new`.

:::mistake Forgetting new with a constructor function
A class throws an error if you forget `new`. A constructor function doesn't — it quietly does the wrong thing:

```js run
function Person(name) {
  this.name = name;
}

const oops = Person("Ana"); // forgot new!
console.log(oops); // undefined
```

Without `new`, no object is created and nothing is returned, so `oops` is `undefined`. Worse, `this` inside the function pointed at the wrong object (the global object), so `this.name = name` tried to change *that* instead. In strict mode it throws a `TypeError` instead. This trap is one reason classes replaced constructor functions in modern code.
:::

:::quiz
Why do constructor functions put methods on `Person.prototype` instead of writing `this.greet = function () { … }` inside the constructor?

- [ ] Because functions can't be stored with `this`
- [x] So that all instances share one copy of the method instead of each getting its own
- [ ] Because methods on the prototype run faster than the constructor
- [ ] So that the method becomes private
---
`this.greet = function () { … }` would create a brand-new function for **every** instance — 10,000 people, 10,000 identical functions. Putting it on the prototype stores it **once**, and every instance finds it through the chain. Classes do exactly this for you automatically.
:::

## Don't modify built-in prototypes

Since prototypes are live links, you *could* add your own method to every array in the program:

```js run
Array.prototype.last = function () {
  return this[this.length - 1];
};

console.log([1, 2, 3].last()); // 3 — it works... but please don't!
```

This is called **monkey patching**, and modifying **built-in** prototypes (`Array.prototype`, `String.prototype`, `Object.prototype`…) is considered a serious bad practice:

- **Name clashes with the future.** If JavaScript later adds an official method with the same name but different behavior, your code (or the browser's version) breaks.
- **Hidden surprises.** Other code — libraries, teammates — doesn't expect arrays to have extra methods, and changes to built-ins affect *every* object in the whole app.

:::realworld
This really happened. In 2018, JavaScript planned to add `Array.prototype.flatten`. But an old, popular library called MooTools had already added its own `flatten` to arrays years earlier — and it worked differently. Shipping the official version would have broken real websites that still used MooTools. The fix? The language committee **renamed the new method** to `flat` (the episode became famously known as "#SmooshGate", after a joke suggestion to call it `smoosh`). Earlier, the same thing happened to `Array.prototype.contains`, which became `includes`.

One whole language had to change its plans because some websites modified a built-in prototype!
:::

So what should you do when you want a handy helper that works on strings or arrays? Keep it **outside** the built-ins:

:::mistake Adding helpers to built-ins
❌ Don't do this:

```js
String.prototype.shout = function () {
  return this.toUpperCase() + "!";
};
```

✅ Write a normal function instead (or put the method on **your own** class):

```js run
function shout(text) {
  return text.toUpperCase() + "!";
}

console.log(shout("hello")); // HELLO!
```

The one accepted exception is a **polyfill**: code that adds a missing *official* feature (with exactly the official behavior) to old browsers that don't have it yet.
:::

## Practice time

Let's put the prototype chain to work. These exercises use `Object.create`, constructor functions and the own-vs-inherited tools you learned in this lesson.

:::exercise Vehicles with Object.create
The `vehicle` object is ready. Use `Object.create` to make two objects whose prototype is `vehicle`:

1. `bike` with own properties `brand: "BMX"` and `wheels: 2`.
2. `car` with own properties `brand: "Tesla"` and `wheels: 4`.

Don't copy the `describe` method — they should **inherit** it.

Example: `bike.describe()` → `"BMX with 2 wheels"`

```js starter
const vehicle = {
  describe() {
    return `${this.brand} with ${this.wheels} wheels`;
  },
};

// Create bike and car here

```

```js solution
const vehicle = {
  describe() {
    return `${this.brand} with ${this.wheels} wheels`;
  },
};

const bike = Object.create(vehicle);
bike.brand = "BMX";
bike.wheels = 2;

const car = Object.create(vehicle);
car.brand = "Tesla";
car.wheels = 4;
```

```js tests
test("bike's prototype is vehicle", () => {
  expect(Object.getPrototypeOf(bike)).toBe(vehicle);
});
test("bike.describe() returns 'BMX with 2 wheels'", () => {
  expect(bike.describe()).toBe("BMX with 2 wheels");
});
test("car.describe() returns 'Tesla with 4 wheels'", () => {
  expect(Object.getPrototypeOf(car)).toBe(vehicle);
  expect(car.describe()).toBe("Tesla with 4 wheels");
});
test("describe is inherited, not copied into bike or car", () => {
  expect(Object.hasOwn(bike, "describe")).toBe(false);
  expect(Object.hasOwn(car, "describe")).toBe(false);
});
test("brand and wheels are own properties", () => {
  expect(Object.hasOwn(bike, "brand")).toBe(true);
  expect(Object.hasOwn(car, "wheels")).toBe(true);
});
```

hint: `const bike = Object.create(vehicle);` makes an empty object linked to `vehicle`.
hint: Then add the own properties one by one: `bike.brand = "BMX";` and `bike.wheels = 2;`.
hint: Do the same for `car` with `"Tesla"` and `4`.
:::

:::exercise An old-school Book
Write it the old way — no `class` keyword:

1. A constructor function `Book(title, author)` that stores `title` and `author` on `this`.
2. Add a method `getLabel` to **`Book.prototype`** that returns `"<title> by <author>"`.

Example:

```js
const dune = new Book("Dune", "Frank Herbert");
dune.getLabel(); // "Dune by Frank Herbert"
```

```js starter
function Book(title, author) {
  // your code here
}

// Add getLabel to Book.prototype here

```

```js solution
function Book(title, author) {
  this.title = title;
  this.author = author;
}

Book.prototype.getLabel = function () {
  return `${this.title} by ${this.author}`;
};
```

```js tests
test("new Book('Dune', 'Frank Herbert') stores title and author", () => {
  const dune = new Book("Dune", "Frank Herbert");
  expect(dune.title).toBe("Dune");
  expect(dune.author).toBe("Frank Herbert");
});
test("getLabel() returns 'Dune by Frank Herbert'", () => {
  expect(new Book("Dune", "Frank Herbert").getLabel()).toBe("Dune by Frank Herbert");
});
test("getLabel lives on Book.prototype, not on each book", () => {
  const book = new Book("Emma", "Jane Austen");
  expect(typeof Book.prototype.getLabel).toBe("function");
  expect(Object.hasOwn(book, "getLabel")).toBe(false);
});
test("two books share the same getLabel function", () => {
  const a = new Book("A", "X");
  const b = new Book("B", "Y");
  expect(a.getLabel === b.getLabel).toBe(true);
});
test("doesn't use the class keyword", () => {
  expect($code).not.toMatch(/\bclass\s+Book\b/);
});
```

hint: Inside the function, use `this.title = title;` and `this.author = author;`.
hint: After the function, write `Book.prototype.getLabel = function () { … };`.
hint: Use a regular `function` (not an arrow function) for `getLabel`, so `this` is the book it's called on.
:::

:::exercise Own, inherited or missing?
Write a function `describeProperty(obj, key)` that returns:

- `"own"` if `key` is an own property of `obj`,
- `"inherited"` if `obj` doesn't own it but can reach it through the prototype chain,
- `"missing"` if it can't be found at all.

Examples:

```js
describeProperty([1, 2], "length"); // "own"
describeProperty([1, 2], "map"); // "inherited"
describeProperty({ a: 1 }, "b"); // "missing"
```

```js starter
function describeProperty(obj, key) {
  // your code here
}
```

```js solution
function describeProperty(obj, key) {
  if (Object.hasOwn(obj, key)) {
    return "own";
  }
  if (key in obj) {
    return "inherited";
  }
  return "missing";
}
```

```js tests
test("describeProperty([1, 2], 'length') returns 'own'", () => {
  expect(describeProperty([1, 2], "length")).toBe("own");
});
test("describeProperty([1, 2], 'map') returns 'inherited'", () => {
  expect(describeProperty([1, 2], "map")).toBe("inherited");
});
test("describeProperty({}, 'toString') returns 'inherited'", () => {
  expect(describeProperty({}, "toString")).toBe("inherited");
});
test("describeProperty({ a: 1 }, 'b') returns 'missing'", () => {
  expect(describeProperty({ a: 1 }, "b")).toBe("missing");
});
test("works with Object.create: a property on the prototype is 'inherited'", () => {
  const parent = { greet() {} };
  const child = Object.create(parent);
  child.name = "Kid";
  expect(describeProperty(child, "greet")).toBe("inherited");
  expect(describeProperty(child, "name")).toBe("own");
});
```

hint: `Object.hasOwn(obj, key)` is `true` only for the object's own properties.
hint: `key in obj` is `true` for own **and** inherited properties.
hint: Check "own" first, then "inherited", and return `"missing"` at the end.
:::

## Recap

:::summary
- Every object has a hidden link to another object, its **prototype** (or `null`). Get it with `Object.getPrototypeOf(obj)`.
- When a property isn't found on an object, JavaScript looks on its prototype, then that prototype's prototype, and so on — the **prototype chain** — usually ending at `Object.prototype` and then `null`.
- `Object.create(proto)` creates a new empty object whose prototype is `proto`.
- Own properties shadow inherited ones; writing a property always writes to the object itself, never to its prototype (unless the prototype has a setter for it).
- Built-in methods live on prototypes: `map` on `Array.prototype`, `toUpperCase` on `String.prototype`, `toString` on `Object.prototype`.
- Classes are built on prototypes: methods go on `ClassName.prototype`, and `extends` links `Child.prototype` to `Parent.prototype`.
- Constructor functions (`function Person() {}` + `Person.prototype.method = …` + `new`) are the pre-2015 way to do what classes do.
- Never add or change methods on built-in prototypes like `Array.prototype` — write a normal function or your own class instead.
:::

:::glossary
- **Prototype**: The object another object is linked to, where JavaScript looks for properties the object doesn't have itself.
- **Prototype chain**: The series of prototype links JavaScript follows when looking up a property, ending with `null`.
- **Own property**: A property stored directly on an object, not inherited from its prototype.
- **Constructor function**: A regular function meant to be called with `new` to create objects — the older alternative to classes.
- **Syntactic sugar**: Nicer syntax for something the language can already do another way, like classes over prototypes.
- **Monkey patching**: Changing or adding methods on existing objects you don't own, such as built-in prototypes, at runtime.
:::

Next up: [try, catch & finally](lesson:try-catch) — learn to catch errors before they crash your program.
