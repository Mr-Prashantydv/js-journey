---
id: object-methods-this
title: Methods & this
subtitle: Objects that can do things, not just hold things
minutes: 20
---

So far your objects have only *stored* information: a name, a price, an age. But real things also **do** things. A music player can *play* and *pause*. A shopping cart can *add an item* and *calculate its total*. A game character can *jump*. In JavaScript, you give an object abilities by putting **functions** inside it — and you'll meet a famous little keyword, `this`, that lets those functions work with the object's own data.

:::goals
- Put functions inside objects (methods) and call them
- Write methods with the short "shorthand" syntax
- Use `this` to read and change the object a method belongs to
- Know why arrow functions shouldn't be used as methods (but are great inside them)
:::

## Functions inside objects

You already know that a property's value can be any type. Functions are values too, so a property can hold a **function**. A function stored in an object is called a **method**.

```js run
const dog = {
  name: "Rex",
  bark: function () {
    console.log("Woof! Woof!");
  }
};

dog.bark(); // Woof! Woof!
```

To call a method you write the object, a dot, the method name, and **parentheses**: `dog.bark()`. It's exactly like calling a normal function — the function happens to live inside an object.

Here's a surprise: you've been using methods since your very first lesson!

| Code | Object | Method |
| --- | --- | --- |
| `console.log("Hi")` | `console` | `log` |
| `"hello".toUpperCase()` | a string | `toUpperCase` |
| `scores.push(10)` | an array | `push` |
| `Object.hasOwn(user, "age")` | `Object` | `hasOwn` |

Every time you wrote a dot followed by a name and `()`, you were calling a method.

:::analogy
Think of a **TV remote**. It has some information — the current channel, the volume level (properties). And it has buttons that *do* something — power, volume up, next channel (methods). An object bundles the data and the buttons that work with that data into one neat package.
:::

## The shorthand method syntax

Writing `bark: function () { ... }` works, but it's a bit long. Modern JavaScript has a shorter way that you'll see everywhere — drop the `:` and the word `function`:

```js run
const calculator = {
  add(a, b) {
    return a + b;
  },
  multiply(a, b) {
    return a * b;
  }
};

console.log(calculator.add(2, 3)); // 5
console.log(calculator.multiply(4, 5)); // 20

const total = calculator.add(10, calculator.multiply(2, 3));
console.log(total); // 16
```

Methods work like any function: they can take **parameters** and **return** values. The shorthand `add(a, b) { ... }` means exactly the same as `add: function (a, b) { ... }`. This course uses the shorthand from now on.

:::mistake Forgetting the parentheses
```js run
const timer = {
  start() {
    return "Timer started!";
  }
};

console.log(timer.start); // [Function: start] ❌ the function itself
console.log(timer.start()); // Timer started! ✅ the result of calling it
```

Without `()`, you're only *talking about* the method, not running it. The console shows `[Function: start]` — a sign you forgot the parentheses.
:::

:::quiz
Which line correctly **calls** the `play` method?

```js
const player = {
  song: "Levitating",
  play() {
    return "Now playing: " + "Levitating";
  }
};
```

- [ ] `player.play`
- [ ] `play()`
- [x] `player.play()`
- [ ] `player().play`
---
A method is called with the object, a dot, the method name and parentheses: `player.play()`. `player.play` only refers to the function without running it, and `play()` alone fails because there is no standalone function called `play` — it lives *inside* `player`.
:::

## this: "the object before the dot"

Look at the `play` method in that quiz: it has the song name typed in by hand. If we change `player.song`, the message would still say "Levitating". The method should **read the song from its own object**. That's what `this` is for:

```js run
const player = {
  song: "Levitating",
  volume: 5,
  play() {
    return "Now playing: " + this.song;
  },
  louder() {
    this.volume = this.volume + 1;
    return this.volume;
  }
};

console.log(player.play()); // Now playing: Levitating

player.song = "Flowers";
console.log(player.play()); // Now playing: Flowers

console.log(player.louder()); // 6
console.log(player.louder()); // 7
```

Inside a method, **`this` means the object the method was called on**. A handy way to remember it:

> When you call `something.method()`, inside the method **`this` is `something`** — the object before the dot.

So in `player.play()`, `this` is `player`, and `this.song` is `player.song`. `this` can **read** properties (`this.song`) and **change** them (`this.volume = ...`).

:::analogy
`this` works like the word **"my"** in everyday speech. If Maya says "my phone", she means Maya's phone. If Leo says the exact same words, he means Leo's phone. The words are identical, but who is speaking decides what "my" refers to. Inside a method, `this` is "whoever was asked to do the job".
:::

Why not write `player.song` inside the method instead of `this.song`? It would work today — but it ties the method to one variable name. With `this`, the same method can work for *any* object it's called on, as you're about to see.

:::quiz
What does this print?

```js
const counter = {
  count: 10,
  increase() {
    this.count = this.count + 5;
  }
};

counter.increase();
counter.increase();
console.log(counter.count);
```

- [ ] 10
- [ ] 15
- [x] 20
- [ ] undefined
---
Each `counter.increase()` call runs with `this` = `counter`, so it adds 5 to `counter.count`. Two calls: 10 → 15 → 20.
:::

## Same method, different objects

Because `this` is decided **when the method is called** (by what's before the dot), one function can be shared by many objects:

```js run
function describe() {
  return `${this.title} costs $${this.price}`;
}

const book = { title: "Dune", price: 18, describe: describe };
const game = { title: "Minecraft", price: 30, describe: describe };

console.log(book.describe()); // Dune costs $18
console.log(game.describe()); // Minecraft costs $30
```

`describe: describe` means "make a property called `describe` whose value is the `describe` function".

It's the **same** `describe` function both times. When called as `book.describe()`, `this` is `book`; when called as `game.describe()`, `this` is `game`. The function doesn't belong to one object — `this` is filled in fresh on every call.

:::warning Taking a method away from its object
`this` only works when there **is** an object before the dot. If you copy a method into a plain variable and call it on its own, there's no dot — so `this` isn't your object anymore:

```js run
const user = {
  username: "maya_dev",
  greet() {
    return "Hi, I'm " + this.username;
  }
};

console.log(user.greet()); // Hi, I'm maya_dev

const greetFn = user.greet;
console.log(greetFn()); // Hi, I'm undefined
```

This "losing `this`" problem comes up when you pass methods around as callbacks. You'll learn all the rules — and the fixes — in [this, call, apply & bind](lesson:this-call-apply-bind). For now: call methods with their object, `user.greet()`.
:::

## Arrow functions and this

Arrow functions are short and lovely — but they have one big difference: **arrow functions don't get their own `this`**. They borrow `this` from the code *around* them. At the top level of a file, that is not your object at all.

So an arrow function is the **wrong** choice for a method:

```js run
const robot = {
  model: "R2-D2",
  introduceArrow: () => {
    return "I am " + this.model;
  },
  introduce() {
    return "I am " + this.model;
  }
};

console.log(robot.introduceArrow()); // I am undefined ❌
console.log(robot.introduce()); // I am R2-D2 ✅
```

Even though we wrote `robot.introduceArrow()`, the arrow function ignores "the object before the dot". Its `this` is borrowed from outside the object, where there's no `model`.

### Where arrow functions shine: inside methods

That same "borrowing" makes arrow functions **perfect for callbacks inside a method**. The arrow borrows `this` from the method around it — which is your object:

```js run
const team = {
  teamName: "Rockets",
  players: ["Ana", "Ben", "Chen"],
  listPlayers() {
    this.players.forEach((player) => {
      console.log(player + " plays for the " + this.teamName);
    });
  }
};

team.listPlayers();
// Ana plays for the Rockets
// Ben plays for the Rockets
// Chen plays for the Rockets
```

Inside `forEach`, the arrow callback uses `this.teamName`. The arrow has no `this` of its own, so it uses the one from `listPlayers` — and since we called `team.listPlayers()`, that's `team`. 🎯

:::tip The simple rule
- **Methods** (functions that are properties of an object): use the shorthand `name() { ... }`.
- **Callbacks inside methods** (`forEach`, `map`, `filter`, timers…): use arrow functions.
:::

:::quiz
`const shop = { owner: "Lina", hello: () => "Hello from " + this.owner };` — what does `shop.hello()` return?

- [ ] "Hello from Lina"
- [x] "Hello from undefined"
- [ ] A `SyntaxError`
---
`hello` is an arrow function, so it does **not** get `this` from "the object before the dot". It borrows `this` from outside the object, where there is no `owner`, so you get `undefined`. Write it as a shorthand method — `hello() { return "Hello from " + this.owner; }` — to get `"Hello from Lina"`.
:::

## A real-world object: a shopping cart

:::realworld
This "data + methods" pattern is the heart of many real apps:

- A **video player** object on YouTube has data like `currentTime` and `isPaused`, and methods like `play()`, `pause()` and `seek(seconds)`.
- A **game character** has `health` and `position`, and methods like `jump()` and `takeDamage(amount)`.
- Built-in tools are objects with methods too: `Math.round(...)` and `JSON.parse(...)` come with JavaScript itself, and `localStorage.setItem(...)` comes with the browser.

Later, in the Object-Oriented module, you'll use **classes** to stamp out many objects like these from a single blueprint.
:::

Let's build one. This is the kind of object you'd find in an online shop: **data** (the items) plus **methods** that work on that data with `this`.

```js run
const cart = {
  items: [],
  addItem(name, price) {
    this.items.push({ name: name, price: price });
    return this.items.length;
  },
  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  },
  describe() {
    return `${this.items.length} item(s), total $${this.getTotal()}`;
  }
};

cart.addItem("Headphones", 59);
cart.addItem("Phone case", 15);

console.log(cart.getTotal()); // 74
console.log(cart.describe()); // 2 item(s), total $74
```

Notice how `describe` calls another method with `this.getTotal()`. Methods can use each other through `this`.

:::try
Add a method `removeLast()` to the `cart` that removes the last item from `this.items` (hint: arrays have `pop()`). Call it, then print `cart.describe()` again.
:::

## Practice time

Your turn to give objects some abilities. Remember: shorthand methods, and `this` to reach the object's own data.

:::exercise Pocket calculator
Create an object called `calculator` with two methods (use the shorthand syntax):

- `add(a, b)` returns `a + b`
- `subtract(a, b)` returns `a - b`

Example: `calculator.add(2, 3)` → `5`, `calculator.subtract(10, 4)` → `6`

```js starter
const calculator = {
  // your methods here
};
```

```js solution
const calculator = {
  add(a, b) {
    return a + b;
  },
  subtract(a, b) {
    return a - b;
  }
};
```

```js tests
test("calculator.add(2, 3) returns 5", () => {
  expect(calculator.add(2, 3)).toBe(5);
});
test("calculator.subtract(10, 4) returns 6", () => {
  expect(calculator.subtract(10, 4)).toBe(6);
});
test("calculator.subtract(3, 8) returns -5", () => {
  expect(calculator.subtract(3, 8)).toBe(-5);
});
test("add and subtract are methods (functions) of calculator", () => {
  expect(calculator.add).toBeTypeOf("function");
  expect(calculator.subtract).toBeTypeOf("function");
});
```

hint: A shorthand method looks like `add(a, b) { ... }` inside the object.
hint: Separate the two methods with a comma, and remember `return`.
:::

:::exercise Click counter
Create an object called `counter` with:

- a property `count` that starts at `0`
- a method `increment()` that adds `1` to `count` and **returns** the new count
- a method `reset()` that sets `count` back to `0`

Use `this` inside the methods, so they work on whatever object they're called on.

Example: `counter.increment()` → `1`, then `counter.increment()` → `2`, then `counter.reset()` makes `counter.count` equal `0`.

```js starter
const counter = {
  count: 0,
  // your methods here
};
```

```js solution
const counter = {
  count: 0,
  increment() {
    this.count = this.count + 1;
    return this.count;
  },
  reset() {
    this.count = 0;
  }
};
```

```js tests
test("increment() adds 1 and returns the new count", () => {
  counter.count = 0;
  expect(counter.increment()).toBe(1);
  expect(counter.increment()).toBe(2);
  expect(counter.count).toBe(2);
});
test("reset() sets count back to 0", () => {
  counter.count = 5;
  counter.reset();
  expect(counter.count).toBe(0);
});
test("uses this (works when the method is shared with another object)", () => {
  const likes = { count: 10, increment: counter.increment };
  expect(likes.increment()).toBe(11);
  expect(likes.count).toBe(11);
});
```

hint: Inside a method, `this.count` is the `count` property of the object before the dot.
hint: `this.count = this.count + 1;` then `return this.count;`
hint: Don't use arrow functions for these methods — they don't get their own `this`.
:::

:::exercise Piggy bank
Create an object called `account` with:

- `owner`: `"Maya"`
- `balance`: `0`
- `deposit(amount)`: adds `amount` to the balance and returns the new balance
- `withdraw(amount)`: if there's enough money, subtracts `amount` and returns `true`; if `amount` is **more** than the balance, changes nothing and returns `false`
- `describe()`: returns a text like `"Maya has $50"` (using the current owner and balance)

```js starter
const account = {
  owner: "Maya",
  balance: 0,
  // your methods here
};
```

```js solution
const account = {
  owner: "Maya",
  balance: 0,
  deposit(amount) {
    this.balance += amount;
    return this.balance;
  },
  withdraw(amount) {
    if (amount > this.balance) {
      return false;
    }
    this.balance -= amount;
    return true;
  },
  describe() {
    return `${this.owner} has $${this.balance}`;
  }
};
```

```js tests
test("deposit(50) adds to the balance and returns it", () => {
  account.balance = 0;
  expect(account.deposit(50)).toBe(50);
  expect(account.deposit(25)).toBe(75);
});
test("withdraw(30) with enough money returns true and lowers the balance", () => {
  account.balance = 100;
  expect(account.withdraw(30)).toBe(true);
  expect(account.balance).toBe(70);
});
test("withdraw with too little money returns false and keeps the balance", () => {
  account.balance = 20;
  expect(account.withdraw(50)).toBe(false);
  expect(account.balance).toBe(20);
});
test("describe() returns 'Maya has $40' when the balance is 40", () => {
  account.balance = 40;
  expect(account.describe()).toBe("Maya has $40");
});
test("describe() uses this (works for another owner too)", () => {
  const other = { owner: "Leo", balance: 5, describe: account.describe };
  expect(other.describe()).toBe("Leo has $5");
});
```

hint: Start with `deposit(amount) { this.balance += amount; return this.balance; }`
hint: In `withdraw`, check `if (amount > this.balance)` first and `return false` early.
hint: For `describe`, a template literal works well: `` `${this.owner} has $${this.balance}` ``
:::

## Recap

Your objects can now hold data **and** act on it — the foundation for everything from shopping carts to game characters.

:::summary
- A **method** is a function stored as a property of an object; call it with `obj.method()`.
- Shorthand method syntax: `{ greet() { ... } }` is the same as `{ greet: function () { ... } }`.
- Inside a method, `this` is the object the method was called on — "the object before the dot".
- `this.prop` reads a property of that object; `this.prop = value` changes it.
- One function can be shared by several objects; `this` is decided fresh on every call.
- Arrow functions don't get their own `this` — don't use them as methods, but do use them for callbacks *inside* methods.
- Without `()`, `obj.method` is the function itself (`[Function: method]`), not its result.
:::

:::glossary
- **Method**: A function that is stored as a property of an object, like `cart.getTotal()`.
- **this**: A special keyword that, inside a method, refers to the object the method was called on.
- **Shorthand method**: The short way to write a method in an object: `name() { ... }`.
:::

Next up: [Looping Through Objects](lesson:object-looping) — visit every property of an object, and count things like a pro.
