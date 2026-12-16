---
id: classes
title: "Classes: Blueprints for Objects"
subtitle: Cookie cutters for making many similar objects
minutes: 22
---

Apps are full of **similar things**. A social app has thousands of users. A shop has thousands of products. A game has hundreds of enemies. Each one has the same *shape* (a user always has a name and an email) but different *data*. Writing every object by hand would be slow and full of typos. **Classes** let you describe the shape once — and then create as many objects as you like from it.

:::goals
- Understand why classes exist and what problem they solve
- Write a class with a `constructor`, properties and methods
- Create many objects (instances) with `new`
- Check where an object came from with `instanceof`
- Decide when a class is better than a plain object literal
:::

## The problem: lots of similar objects

You already know how to make an object with curly braces (an **object literal**). Let's make two users for a chat app:

```js run
const user1 = {
  name: "Maya",
  email: "maya@example.com",
  greet() {
    return `Hi, I'm ${this.name}!`;
  },
};

const user2 = {
  name: "Leo",
  email: "leo@example.com",
  greet() {
    return `Hi, I'm ${this.name}!`;
  },
};

console.log(user1.greet()); // Hi, I'm Maya!
console.log(user2.greet()); // Hi, I'm Leo!
```

It works — but look at all that copy-paste. Now imagine 1,000 users. Or imagine you want to change how `greet` works: you'd have to change it in 1,000 places. And if you mistype `emial` in one of them, nobody notices until something breaks.

What we want is a **blueprint**: write the shape and the behavior *once*, then say "make me a new user with *this* name and *this* email".

:::analogy
Think of a **cookie cutter**. You design the cutter once (a star shape). Then you can press out as many star cookies as you want. Every cookie has the same shape, but each one can have different sprinkles and icing.

- The **class** is the cookie cutter (the blueprint).
- Each cookie is an **instance** (a real object made from the blueprint).
- The sprinkles are the instance's **data** (`name`, `email`) — different on every cookie.
:::

That's exactly what a class is: a blueprint for creating objects that share the same structure and behavior.

## Your first class

Here is the user blueprint written as a class:

```js run
class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  greet() {
    return `Hi, I'm ${this.name}!`;
  }
}

const maya = new User("Maya", "maya@example.com");
const leo = new User("Leo", "leo@example.com");

console.log(maya.greet()); // Hi, I'm Maya!
console.log(leo.greet()); // Hi, I'm Leo!
console.log(maya); // User { name: "Maya", email: "maya@example.com" }
```

The shape is written once, and making a new user takes one line. Let's read it piece by piece:

| Part | What it means |
| --- | --- |
| `class User { … }` | "I'm creating a blueprint called `User`." By convention, class names start with a **capital letter** (PascalCase). |
| `constructor(name, email)` | A special method that runs **automatically** every time a new object is made. Its job: set up the new object. |
| `this.name = name;` | `this` is the **brand-new object** being built. This line stores the `name` argument as a property on it. |
| `greet() { … }` | A **method** — a function every `User` object can use. Note: no `function` keyword, and **no commas** between methods. |
| `new User("Maya", …)` | "Build a new object from the `User` blueprint." The arguments go straight into the `constructor`. |

The object that `new` gives back is called an **instance** of the class. `maya` and `leo` are two instances of `User`. Notice how the console even shows the class name in front: `User { … }`.

:::try
Add a third user, `const sam = new User("Sam", "sam@example.com");`, and print `sam.greet()`. Then add a property `this.isOnline = false;` to the constructor and print `sam` again.
:::

:::quiz
What does this code print?

```js
class Pet {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return `${this.name} says hello`;
  }
}

const pet = new Pet("Bubbles");
console.log(pet.speak());
```

- [ ] `undefined says hello`
- [x] `Bubbles says hello`
- [ ] `name says hello`
- [ ] An error, because `speak` has no `function` keyword
---
`new Pet("Bubbles")` runs the constructor with `name = "Bubbles"`, which stores it as `this.name`. Inside `speak`, `this` is `pet`, so `this.name` is `"Bubbles"`. Methods in a class are written without the `function` keyword — that's normal class syntax.
:::

## What new actually does

`new` does a lot of work for you behind the scenes. When you write `new User("Maya", "maya@example.com")`, JavaScript:

1. **Creates** a brand-new, empty object: `{}`.
2. **Links** that object to the class, so it can use the class's methods (like `greet`).
3. **Runs the constructor**, with `this` pointing at the new object. So `this.name = name` adds `name: "Maya"` to it.
4. **Returns** the finished object automatically — you never write `return` in a constructor.

| Step | The new object looks like… |
| --- | --- |
| 1. Create | `{}` |
| 3a. `this.name = name` | `{ name: "Maya" }` |
| 3b. `this.email = email` | `{ name: "Maya", email: "maya@example.com" }` |
| 4. Return | stored in `maya` ✅ |

You learned in [this, call, apply & bind](lesson:this-call-apply-bind) that `this` depends on *how* a function is called. With `new`, the rule is: **`this` is the new object being created.**

:::mistake Forgetting new
A class can't be called like a normal function. Without `new`, JavaScript throws an error right away:

```js run error
class User {
  constructor(name) {
    this.name = name;
  }
}

const maya = User("Maya"); // ❌ TypeError: Class constructor User cannot be invoked without 'new'
```

Fix: `const maya = new User("Maya");`
:::

Another classic slip is forgetting `this.` inside the constructor:

```js run
class Product {
  constructor(title, price) {
    title = title; // ❌ just reassigns the parameter to itself
    this.price = price; // ✅ stores it on the object
  }
}

const book = new Product("JS Basics", 20);
console.log(book); // Product { price: 20 }
console.log(book.title); // undefined
```

Without `this.`, the value never gets attached to the object — it disappears when the constructor ends.

:::quiz
What is printed?

```js
class Score {
  constructor(points) {
    this.points = points;
    this.bonus = 10;
  }
}

const score = new Score(50);
console.log(score.points + score.bonus);
```

- [ ] `5010`
- [ ] `undefined`
- [x] `60`
- [ ] An error, because the constructor has no `return`
---
The constructor sets `this.points = 50` and `this.bonus = 10` on the new object, and `new` returns that object automatically (no `return` needed). `50 + 10` is `60` — both are numbers, so they're added, not glued together.
:::

## Methods: behavior that every instance shares

Methods are where classes really shine. A method can **read and change** the instance's own data through `this`:

```js run
class BankAccount {
  constructor(owner) {
    this.owner = owner;
    this.balance = 0;
  }

  deposit(amount) {
    this.balance += amount;
    return this.balance;
  }

  withdraw(amount) {
    if (amount > this.balance) {
      console.log(`Sorry ${this.owner}, not enough money.`);
      return this.balance;
    }
    this.balance -= amount;
    return this.balance;
  }
}

const account = new BankAccount("Maya");
account.deposit(100);
account.withdraw(30);
console.log(account.balance); // 70
account.withdraw(500); // Sorry Maya, not enough money.
```

Notice that `balance` doesn't come from an argument — the constructor gives it a **starting value** of `0`. Constructors can set up any properties they like.

### Class fields: a shortcut for starting values

When a property always starts with the same value, you can write it directly in the class body as a **class field**. Writing `count = 0;` here does the same job as writing `this.count = 0;` inside a constructor:

```js run
class Counter {
  count = 0; // a class field: every new Counter starts with count 0

  increment() {
    this.count++;
    return this.count;
  }
}

const clicks = new Counter();
clicks.increment();
clicks.increment();
console.log(clicks.count); // 2
```

Fields are handy for "starts empty" data like `items = [];` or `score = 0;`. Each instance gets its **own** fresh copy.

### Methods can call other methods

Inside a method, use `this.otherMethod()` to call another method of the same object:

```js run
class Player {
  constructor(name) {
    this.name = name;
    this.score = 0;
  }

  addPoints(points) {
    this.score += points;
    this.report();
  }

  report() {
    console.log(`${this.name} has ${this.score} points`);
  }
}

const alex = new Player("Alex");
alex.addPoints(10); // Alex has 10 points
alex.addPoints(5); // Alex has 15 points
```

:::quiz
Inside a class method, what does `this` refer to?

- [ ] The class itself (`Player`)
- [x] The instance the method was called on (the object before the dot)
- [ ] The first argument passed to the method
- [ ] The global object
---
When you call `alex.addPoints(10)`, `this` is `alex` — the object before the dot, just like with methods on object literals. That's how one shared method can work with each instance's own data.
:::

## Many instances, each with its own data

Every instance keeps its **own** data. Changing one doesn't affect the others — but they all share the **same** methods:

```js run
class Player {
  constructor(name) {
    this.name = name;
    this.lives = 3;
  }

  loseLife() {
    this.lives--;
  }
}

const ana = new Player("Ana");
const ben = new Player("Ben");

ana.loseLife();
console.log(ana.lives); // 2
console.log(ben.lives); // 3

// The method is shared: one copy, used by every instance
console.log(ana.loseLife === ben.loseLife); // true
```

Because instances are normal objects, everything you know still works. You can put them in arrays and use `map`, `filter` and friends:

```js run
class Product {
  constructor(title, price) {
    this.title = title;
    this.price = price;
  }

  label() {
    return `${this.title}: $${this.price}`;
  }
}

const products = [
  new Product("Keyboard", 45),
  new Product("Mouse", 20),
  new Product("Monitor", 180),
];

const cheap = products.filter((product) => product.price < 50);
console.log(cheap.map((product) => product.label())); // ["Keyboard: $45", "Mouse: $20"]
```

### instanceof: "was this made from that class?"

The `instanceof` operator answers `true` or `false`:

```js run
class Cat {}
class Car {}

const tom = new Cat();
console.log(tom instanceof Cat); // true
console.log(tom instanceof Car); // false
console.log(typeof tom); // object
```

`typeof` only tells you "it's an object". `instanceof` tells you **which blueprint** it came from — very useful when a function receives different kinds of objects. (You'll see it a lot in the Errors module.)

:::deep Is a class just a function?
Try `console.log(typeof Cat)` in the example above — it prints `function`! Under the hood, a class is a special kind of function, and methods are stored in one shared place that all instances are linked to. That's why `ana.loseLife === ben.loseLife` is `true`. You'll uncover the full story in [Prototypes](lesson:prototypes).
:::

## Class or object literal?

Both make objects. So which should you use?

| Use an **object literal** `{ }` when… | Use a **class** when… |
| --- | --- |
| You need **one** object (app settings, one config) | You need **many** objects with the same shape |
| It's mostly data, little behavior | Data and behavior belong together (methods) |
| The data comes from JSON / an API and you just read it | You want a clear, named "type" of thing (`User`, `Order`) |

A good rule of thumb: if you catch yourself copy-pasting the same object shape (and the same methods) a second time, it's time for a class.

:::realworld
You've already been using classes without knowing it! `new Date()`, `new Map()`, `new Set()` — `Date`, `Map` and `Set` are classes built into JavaScript. Every date you create is an instance of `Date`, which is why they all have methods like `getFullYear()`.

In real apps, classes model the "things" of a program: a `Player` and `Enemy` in a browser game made with Phaser, a `ShoppingCart` in an online shop, a `ChatMessage` in a messaging app. There are many more built-in classes — for example `new URL("https://example.com")` reads web addresses, and `new Intl.NumberFormat(...)` formats prices.
:::

When you switch from object literals to classes, there's one small syntax difference that trips up almost everyone at first:

:::mistake Using commas between methods
Object literals need commas between properties. Classes **don't** — and a comma there is a syntax error:

```js
class Light {
  turnOn() {
    this.isOn = true;
  }, // ❌ SyntaxError: no commas in a class body
  turnOff() {
    this.isOn = false;
  }
}
```

Fix: delete the comma. Methods in a class just follow each other.
:::

:::quiz
You're building a to-do app. Which is the best fit for a class?

- [ ] The app's color settings, which exist exactly once
- [x] To-do items: there are many, each has a title and a `done` flag, and each can be toggled
- [ ] A single number holding today's date
---
To-do items are **many similar objects** that share behavior (like a `toggle()` method) — the perfect job for a class. One-off settings are simpler as an object literal, and a single number doesn't need an object at all.
:::

## Practice time

Your turn to build some blueprints! Write your code, press **Run tests**, and aim for all green ✅. Use the hints if you get stuck.

:::exercise Make a Dog class
Create a class called `Dog`:

1. Its `constructor` takes `name` and `breed` and stores both as properties.
2. It has a method `describe()` that **returns** a string like `"Rex is a Beagle"`.

Example:

```js
const rex = new Dog("Rex", "Beagle");
rex.name; // "Rex"
rex.describe(); // "Rex is a Beagle"
```

```js starter
class Dog {
  constructor(name, breed) {
    // store name and breed on the new object
  }

  describe() {
    // return a string like "Rex is a Beagle"
  }
}
```

```js solution
class Dog {
  constructor(name, breed) {
    this.name = name;
    this.breed = breed;
  }

  describe() {
    return `${this.name} is a ${this.breed}`;
  }
}
```

```js tests
test("new Dog('Rex', 'Beagle') stores name and breed", () => {
  const rex = new Dog("Rex", "Beagle");
  expect(rex.name).toBe("Rex");
  expect(rex.breed).toBe("Beagle");
});
test("describe() returns 'Rex is a Beagle'", () => {
  expect(new Dog("Rex", "Beagle").describe()).toBe("Rex is a Beagle");
});
test("works for another dog: 'Luna is a Husky'", () => {
  expect(new Dog("Luna", "Husky").describe()).toBe("Luna is a Husky");
});
test("dogs are instances of Dog", () => {
  expect(new Dog("Max", "Pug")).toBeInstanceOf(Dog);
});
```

hint: Inside the constructor, attach each value to the new object with `this.something = something;`.
hint: In `describe()`, read the values back with `this.name` and `this.breed`.
hint: `` return `${this.name} is a ${this.breed}`; ``
:::

:::exercise Click counter
Create a class `Counter`:

1. Every new counter starts with a property `count` equal to `0`.
2. `increment()` adds 1 to `count` and **returns** the new count.
3. `decrement()` subtracts 1 from `count` and **returns** the new count.
4. `reset()` sets `count` back to `0`.

Example:

```js
const likes = new Counter();
likes.increment(); // 1
likes.increment(); // 2
likes.decrement(); // 1
likes.reset();
likes.count; // 0
```

```js starter
class Counter {
  // your code here
}
```

```js solution
class Counter {
  count = 0;

  increment() {
    this.count++;
    return this.count;
  }

  decrement() {
    this.count--;
    return this.count;
  }

  reset() {
    this.count = 0;
  }
}
```

```js tests
test("a new Counter starts with count 0", () => {
  expect(new Counter().count).toBe(0);
});
test("increment() adds 1 and returns the new count", () => {
  const counter = new Counter();
  expect(counter.increment()).toBe(1);
  expect(counter.increment()).toBe(2);
  expect(counter.count).toBe(2);
});
test("decrement() subtracts 1 and returns the new count", () => {
  const counter = new Counter();
  counter.increment();
  counter.increment();
  expect(counter.decrement()).toBe(1);
});
test("reset() sets count back to 0", () => {
  const counter = new Counter();
  counter.increment();
  counter.reset();
  expect(counter.count).toBe(0);
});
test("each counter keeps its own count", () => {
  const a = new Counter();
  const b = new Counter();
  a.increment();
  a.increment();
  b.increment();
  expect(a.count).toBe(2);
  expect(b.count).toBe(1);
});
```

hint: Give the starting value with a class field (`count = 0;`) or set `this.count = 0;` inside a `constructor()`.
hint: Inside a method, change the value with `this.count++` or `this.count--`, then `return this.count;`.
:::

:::exercise Shopping cart
Create a class `ShoppingCart`:

1. Each new cart starts with an empty array property `items`.
2. `addItem(name, price)` pushes an object `{ name, price }` into `items`.
3. `getTotal()` **returns** the sum of all prices (`0` for an empty cart).
4. `getItemCount()` **returns** how many items are in the cart.

Example:

```js
const cart = new ShoppingCart();
cart.addItem("Book", 12);
cart.addItem("Pen", 3);
cart.getTotal(); // 15
cart.getItemCount(); // 2
```

```js starter
class ShoppingCart {
  // 1. start with an empty items array

  addItem(name, price) {
    // your code here
  }

  getTotal() {
    // your code here
  }

  getItemCount() {
    // your code here
  }
}
```

```js solution
class ShoppingCart {
  items = [];

  addItem(name, price) {
    this.items.push({ name, price });
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }

  getItemCount() {
    return this.items.length;
  }
}
```

```js tests
test("a new cart has an empty items array", () => {
  expect(new ShoppingCart().items).toEqual([]);
});
test("addItem('Book', 12) adds { name: 'Book', price: 12 }", () => {
  const cart = new ShoppingCart();
  cart.addItem("Book", 12);
  expect(cart.items).toEqual([{ name: "Book", price: 12 }]);
});
test("getTotal() adds up all prices (Book 12 + Pen 3 = 15)", () => {
  const cart = new ShoppingCart();
  cart.addItem("Book", 12);
  cart.addItem("Pen", 3);
  expect(cart.getTotal()).toBe(15);
});
test("getTotal() returns 0 for an empty cart", () => {
  expect(new ShoppingCart().getTotal()).toBe(0);
});
test("getItemCount() returns the number of items", () => {
  const cart = new ShoppingCart();
  cart.addItem("Book", 12);
  cart.addItem("Pen", 3);
  cart.addItem("Bag", 25);
  expect(cart.getItemCount()).toBe(3);
});
test("two carts don't share items", () => {
  const first = new ShoppingCart();
  const second = new ShoppingCart();
  first.addItem("Book", 12);
  expect(second.items).toHaveLength(0);
});
```

hint: Start the class with a field `items = [];` so every cart gets its own empty array.
hint: In `addItem`, use `this.items.push({ name, price });` (shorthand properties!).
hint: For the total, `reduce` works great: `this.items.reduce((sum, item) => sum + item.price, 0)`.
:::

## Recap

:::summary
- A **class** is a blueprint for creating many objects with the same shape and behavior: `class User { … }`.
- The `constructor` runs automatically when you write `new ClassName(...)`; inside it, `this` is the new object being built.
- `new` creates an empty object, links it to the class, runs the constructor and returns the object — no `return` needed.
- Methods are written inside the class without `function` and without commas; every instance shares them and uses `this` to reach its own data.
- Class fields like `count = 0;` give every new instance a starting value.
- `obj instanceof ClassName` checks whether an object was made from a class.
- Use a class for many similar objects with behavior; use an object literal for one-off objects.
:::

:::glossary
- **Class**: A blueprint that describes the properties and methods objects of one kind will have.
- **Instance**: One real object created from a class with `new`.
- **Constructor**: The special method in a class that runs automatically to set up each new instance.
- **Class field**: A property written directly in the class body (like `count = 0;`) that every new instance starts with.
- **instanceof**: An operator that checks whether an object was created from a particular class.
:::

Next up: [Inheritance with extends & super](lesson:inheritance) — build new classes on top of existing ones instead of copying code.
