---
id: getters-setters-static-private
title: Getters, Setters, Static & Private
subtitle: Control how the outside world uses your objects
minutes: 25
---

Imagine a banking app where any piece of code can write `account.balance = 1000000`. Or set someone's age to `-5`. Or change a user's ID by accident. Real objects need **guard rails**: secret data nobody else can touch, values that are calculated on demand, checks before anything changes, and helpers that belong to the class itself. This lesson gives you four tools for exactly that.

:::goals
- Hide data inside a class with private `#fields` and `#methods`
- Create calculated properties with `get`
- Check values before saving them with `set`
- Put helpers on the class itself with `static`
- Explain what **encapsulation** means and why it matters
:::

## The problem: anyone can change anything

Here's a simple bank account class, using what you learned in [Classes](lesson:classes):

```js run
class BankAccount {
  constructor(owner) {
    this.owner = owner;
    this.balance = 0;
  }

  deposit(amount) {
    if (amount > 0) {
      this.balance += amount;
    }
  }
}

const account = new BankAccount("Maya");
account.deposit(50);
account.deposit(-1000); // ignored by our check ✅

account.balance = 1000000; // 😱 but anyone can do this...
account.balance = "lots"; // ...or this!
console.log(account.balance); // lots
```

The `deposit` method carefully checks the amount — but it's pointless, because any code can skip it and change `balance` directly. In a big app with many developers, someone *will* eventually do this by accident.

:::analogy
Think of a **vending machine**. On the outside there are buttons and a coin slot — that's how you're *supposed* to use it. On the inside there's a cash box and a motor, behind a locked panel. You can't reach in and grab coins, and you don't need to know how the motor works to get a snack.

Good classes work the same way:

- A small set of **public** buttons (methods like `deposit()`) that anyone can use.
- **Private** insides (like the real balance) that only the class itself can touch.

This idea is called **encapsulation** — wrapping data and the code that protects it together, and hiding the details.
:::

## Private fields and methods with #

Put a `#` in front of a field name and it becomes **private**: it can only be used by code *inside* the class.

```js run
class BankAccount {
  #balance = 0; // private field: declared at the top of the class

  constructor(owner) {
    this.owner = owner;
  }

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }

  showBalance() {
    console.log(`${this.owner} has $${this.#balance}`);
  }
}

const account = new BankAccount("Maya");
account.deposit(50);
account.showBalance(); // Maya has $50

console.log(account); // BankAccount { owner: "Maya" }
console.log(account.balance); // undefined
```

A few things to notice:

- Private fields **must be declared** in the class body (`#balance = 0;`). Unlike normal properties, you can't create a new one on the fly with `this.#something = …`.
- The `#` is part of the name: `#balance` and `balance` are two different things. That's why `account.balance` is `undefined`.
- This course's console doesn't even show `#balance`. (Real browser DevTools may display private fields to help you debug — but your code still can't read them from outside.)

And if outside code tries to reach in, JavaScript refuses to run the code at all:

```js run error
class BankAccount {
  #balance = 0;
}

const account = new BankAccount();
console.log(account.#balance); // ❌ SyntaxError: Private field '#balance' must be declared in an enclosing class
```

### Private methods

Methods can be private too. They're perfect for **helper steps** that the outside world shouldn't call directly:

```js run
class Order {
  #items = [];

  addItem(name, price) {
    this.#items.push({ name, price });
    this.#log(`Added ${name}`);
  }

  #log(message) {
    console.log(`[Order] ${message}`);
  }
}

const order = new Order();
order.addItem("Pizza", 12); // [Order] Added Pizza
console.log(typeof order.log); // undefined
```

:::quiz
Which line will make JavaScript refuse to run this code?

```js
class Player {
  #health = 100;

  takeDamage(amount) {
    this.#health -= amount; // line A
  }
}

const hero = new Player();
hero.takeDamage(10); // line B
console.log(hero.health); // line C
console.log(hero.#health); // line D
```

- [ ] Line A
- [ ] Line B
- [ ] Line C
- [x] Line D
---
Line D tries to read a private field from **outside** the class — that's a `SyntaxError`, so none of the code runs. Line A is fine (it's inside the class), line B calls a public method, and line C runs without an error but prints `undefined`, because `health` (without `#`) is a different, non-existent property.
:::

## Getters: properties that are calculated

Now the balance is safe — but outside code can't **read** it either. We could write a method `getBalance()`, but JavaScript has something nicer: a **getter**. Put `get` in front of a method, and it can be read like a normal property — no parentheses:

```js run
class BankAccount {
  #balance = 0;

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }

  get balance() {
    return this.#balance;
  }
}

const account = new BankAccount();
account.deposit(70);
console.log(account.balance); // 70 — reads like a property!

account.balance = 1000000; // no setter, so this is ignored
console.log(account.balance); // 70
```

Because there's a `get balance()` but no way to *set* it, `balance` is now **read-only** from the outside. (Here the assignment is silently ignored. In strict mode, JavaScript throws a `TypeError` instead.)

Getters are also great for values that should be **calculated** from other data, so they're never out of date:

```js run
class User {
  constructor(firstName, lastName) {
    this.firstName = firstName;
    this.lastName = lastName;
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }
}

const user = new User("Maya", "Lopez");
console.log(user.fullName); // Maya Lopez

user.lastName = "Chen";
console.log(user.fullName); // Maya Chen — always up to date
```

If `fullName` were a normal property set in the constructor, it would still say "Maya Lopez" after the name change. A getter runs fresh every time you read it.

:::mistake Calling a getter with parentheses
A getter looks like a property from the outside, so you read it **without** `()`:

```js run error
class Circle {
  constructor(radius) {
    this.radius = radius;
  }
  get area() {
    return Math.PI * this.radius ** 2;
  }
}

const circle = new Circle(2);
console.log(circle.area()); // ❌ TypeError: circle.area is not a function
```

Fix: `circle.area` — no parentheses. (`circle.area` gives a number, and you can't call a number.)
:::

:::quiz
What does this print?

```js
class Cart {
  constructor() {
    this.items = [10, 20];
  }
  get total() {
    return this.items.reduce((sum, price) => sum + price, 0);
  }
}

const cart = new Cart();
cart.items.push(5);
console.log(cart.total);
```

- [ ] `30`
- [x] `35`
- [ ] `[Function: total]`
- [ ] An error, because `total` needs `()`
---
A getter runs every time you read it, so it sees the latest `items` (`10 + 20 + 5 = 35`). And getters are read like properties — `cart.total` without parentheses is exactly right.
:::

## Setters: checking values before saving them

A **setter** is the partner of a getter. Put `set` in front of a method with **one parameter**, and it runs whenever someone *assigns* to that property. It's the perfect place for **validation** (checking that a value makes sense):

```js run
class Person {
  #age = 0;

  constructor(name, age) {
    this.name = name;
    this.age = age; // this goes through the setter below!
  }

  get age() {
    return this.#age;
  }

  set age(value) {
    if (typeof value !== "number" || value < 0 || value > 150) {
      console.log(`Invalid age: ${value}`);
      return;
    }
    this.#age = value;
  }
}

const maya = new Person("Maya", 28);
maya.age = 29; // goes through the setter ✅
maya.age = -5; // Invalid age: -5
maya.age = "old"; // Invalid age: old
console.log(maya.age); // 29
```

From the outside, `age` looks like an ordinary property. But every assignment passes through your checks first, and the real value lives safely in `#age`.

(Here we print a message for bad values. In the next module, you'll learn how to **throw an error** instead, which is what professional code usually does.)

:::mistake A setter that calls itself forever
Inside a setter, don't assign to the **same** property name — that calls the setter again, which assigns again, which calls the setter again…

```js run error
class User {
  set name(value) {
    this.name = value; // ❌ calls this setter again... forever
  }
}

const user = new User();
user.name = "Maya"; // RangeError: Maximum call stack size exceeded
```

Fix: store the value in a **different** place, usually a private field: `this.#name = value;` (and add a `get name()` to read it).
:::

:::quiz
What does this print?

```js
class Thermostat {
  #target = 20;

  get target() {
    return this.#target;
  }

  set target(value) {
    if (value >= 10 && value <= 30) {
      this.#target = value;
    }
  }
}

const home = new Thermostat();
home.target = 25;
home.target = 99;
console.log(home.target);
```

- [ ] `20`
- [x] `25`
- [ ] `99`
- [ ] `undefined`
---
`25` passes the check, so `#target` becomes `25`. `99` fails the check (it's above `30`), so the setter does nothing and `#target` stays `25`.
:::

## Static: belongs to the class, not the instances

Everything so far lives on **instances**. But some things belong to the **class itself** — like a tool on the factory wall rather than a feature of each product. Mark them with `static`.

You've already used many static methods:

| You wrote… | `Array`, `Number`, `Object`, `Date` are classes, and… |
| --- | --- |
| `Array.isArray(list)` | `isArray` is a static method of `Array` |
| `Number.isInteger(5)` | `isInteger` is a static method of `Number` |
| `Object.keys(user)` | `keys` is a static method of `Object` |
| `Date.now()` | `now` is a static method of `Date` |

Notice: you call them on the **class name**, not on a particular array or date. Here's how to write your own:

```js run
class Temperature {
  static BOILING = 100; // static property

  constructor(celsius) {
    this.celsius = celsius;
  }

  static fromFahrenheit(fahrenheit) {
    return new Temperature(((fahrenheit - 32) * 5) / 9);
  }

  isBoiling() {
    return this.celsius >= Temperature.BOILING;
  }
}

const water = Temperature.fromFahrenheit(212);
console.log(water.celsius); // 100
console.log(water.isBoiling()); // true
console.log(Temperature.BOILING); // 100
console.log(water.fromFahrenheit); // undefined — not on instances!
```

`fromFahrenheit` is a common pattern called a **factory method**: a static method that builds and returns a new instance in a special way.

Static properties are also handy for data shared by the whole class, like counting how many instances exist:

```js run
class Ticket {
  static count = 0;

  constructor(event) {
    Ticket.count++;
    this.event = event;
    this.number = Ticket.count;
  }
}

const first = new Ticket("Concert");
const second = new Ticket("Concert");
console.log(second.number); // 2
console.log(Ticket.count); // 2
```

:::quiz
Given `class Dice { static roll() { … } }` and `const myDice = new Dice();`, which call works?

- [ ] `myDice.roll()`
- [x] `Dice.roll()`
- [ ] `roll()` on its own
- [ ] `new roll()`
---
Static methods live on the class itself, so you call them as `Dice.roll()`. Instances like `myDice` don't have them: `myDice.roll` is `undefined`, so calling it would throw a `TypeError`. And `roll` isn't a standalone function either, so `roll()` alone fails too.
:::

## Encapsulation in the real world

Let's put all four tools side by side:

| Tool | Syntax | Use it for |
| --- | --- | --- |
| Private field / method | `#balance`, `#log()` | Data and helpers that only the class should touch |
| Getter | `get total() { … }` | Read-only access to private data; calculated values |
| Setter | `set age(value) { … }` | Checking (validating) values before saving them |
| Static | `static fromString() { … }` | Helpers and data that belong to the class, not to one instance |

Together they let a class show the world a small, safe **public interface** (the buttons on the vending machine) while keeping everything else private.

:::realworld
- **Built-in classes** do this all the time. When you use a `Map`, you call `get`, `set` and read `.size` (a getter!) — but you never see *how* the map stores its data internally.
- **Games** keep a player's health private and only change it through methods like `takeDamage()` and `heal()`, so the health can never drop below 0 or go above the maximum.
- **Libraries** keep their internals private so they can rewrite them in a new version without breaking your app — you only depend on their public methods.
:::

### Older ways to keep things private

Private `#fields` were added to JavaScript in 2022. In older code, you'll often see an underscore, like `this._balance`. That's only a **polite sign** saying "please don't touch" — it isn't actually private, and any code can still change it. Another older trick is using a **closure** (which you learned in [Closures](lesson:closures)) to hide variables inside a function. Today, `#` is the standard way to make class data truly private.

:::tip Start private
A good habit: make fields private by default, and only expose what other code really needs (through methods and getters). It's easy to make something public later — but once other code depends on a public field, it's very hard to take it back.
:::

## Practice time

Time to build some well-protected classes! Remember: `#` for private, `get` for reading, `set` for checked writing, `static` for class-level helpers.

:::exercise Temperature converter
Create a class `Temperature`:

1. It stores the temperature in a **private** field `#celsius`, set from the constructor's `celsius` argument.
2. A getter `celsius` returns the Celsius value.
3. A getter `fahrenheit` returns the value converted to Fahrenheit: `celsius * 9 / 5 + 32`.
4. A setter `fahrenheit` takes a Fahrenheit value and stores it as Celsius: `(fahrenheit - 32) * 5 / 9`.

Example:

```js
const temp = new Temperature(100);
temp.fahrenheit; // 212
temp.fahrenheit = 32;
temp.celsius; // 0
```

```js starter
class Temperature {
  // your code here
}
```

```js solution
class Temperature {
  #celsius;

  constructor(celsius) {
    this.#celsius = celsius;
  }

  get celsius() {
    return this.#celsius;
  }

  get fahrenheit() {
    return (this.#celsius * 9) / 5 + 32;
  }

  set fahrenheit(value) {
    this.#celsius = ((value - 32) * 5) / 9;
  }
}
```

```js tests
test("new Temperature(25).celsius returns 25", () => {
  expect(new Temperature(25).celsius).toBe(25);
});
test("new Temperature(100).fahrenheit returns 212", () => {
  expect(new Temperature(100).fahrenheit).toBe(212);
});
test("setting fahrenheit = 32 makes celsius 0", () => {
  const temp = new Temperature(100);
  temp.fahrenheit = 32;
  expect(temp.celsius).toBe(0);
});
test("setting fahrenheit = 50 makes celsius 10", () => {
  const temp = new Temperature(0);
  temp.fahrenheit = 50;
  expect(temp.celsius).toBeCloseTo(10);
});
test("the Celsius value is stored in a private #celsius field", () => {
  expect($code).toMatch(/#celsius/);
  expect(Object.keys(new Temperature(20))).toEqual([]);
});
```

hint: Declare the private field at the top: `#celsius;` and set it in the constructor with `this.#celsius = celsius;`.
hint: A getter looks like `get fahrenheit() { return … ; }` — it must `return` a value.
hint: The setter: `set fahrenheit(value) { this.#celsius = (value - 32) * 5 / 9; }`
:::

:::exercise A safe bank account
Create a class `BankAccount`:

1. A **private** field `#balance` that starts at `0`.
2. A getter `balance` that returns the balance (so it's read-only from outside).
3. `deposit(amount)` adds `amount` to the balance — but only if `amount` is greater than `0` (otherwise do nothing).
4. `withdraw(amount)`: if `amount` is greater than `0` and not more than the balance, subtract it and **return `true`**. Otherwise change nothing and **return `false`**.

Example:

```js
const account = new BankAccount();
account.deposit(100);
account.withdraw(30); // true
account.withdraw(500); // false
account.balance; // 70
account.balance = 1000000; // ignored!
account.balance; // 70
```

```js starter
class BankAccount {
  // your code here
}
```

```js solution
class BankAccount {
  #balance = 0;

  get balance() {
    return this.#balance;
  }

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }

  withdraw(amount) {
    if (amount > 0 && amount <= this.#balance) {
      this.#balance -= amount;
      return true;
    }
    return false;
  }
}
```

```js tests
test("a new account has a balance of 0", () => {
  expect(new BankAccount().balance).toBe(0);
});
test("deposit(100) makes the balance 100", () => {
  const account = new BankAccount();
  account.deposit(100);
  expect(account.balance).toBe(100);
});
test("deposit ignores amounts of 0 or less", () => {
  const account = new BankAccount();
  account.deposit(50);
  account.deposit(-20);
  account.deposit(0);
  expect(account.balance).toBe(50);
});
test("withdraw(30) returns true and lowers the balance", () => {
  const account = new BankAccount();
  account.deposit(100);
  expect(account.withdraw(30)).toBe(true);
  expect(account.balance).toBe(70);
});
test("withdrawing more than the balance returns false and changes nothing", () => {
  const account = new BankAccount();
  account.deposit(100);
  expect(account.withdraw(500)).toBe(false);
  expect(account.balance).toBe(100);
});
test("balance can't be changed from outside (it's a private #balance)", () => {
  const account = new BankAccount();
  account.deposit(10);
  account.balance = 1000000;
  expect(account.balance).toBe(10);
  expect($code).toMatch(/#balance/);
});
```

hint: Start with `#balance = 0;` and a getter `get balance() { return this.#balance; }`.
hint: In `withdraw`, check both conditions at once: `if (amount > 0 && amount <= this.#balance) { … }`.
hint: Don't forget to `return true` after a successful withdrawal and `return false` otherwise.
:::

:::exercise Static helpers for users
Create a class `User`:

1. The constructor takes `name` and `age` and stores them as normal (public) properties.
2. A **static** property `count` starts at `0` and goes up by 1 every time a new `User` is created.
3. A **static** method `fromString(text)` takes text like `"Maya,30"` and returns a new `User` with name `"Maya"` and age `30` (a **number**).
4. A **static** method `compareByAge(a, b)` returns `a.age - b.age`, so it can be used to sort users: `users.sort(User.compareByAge)`.

Example:

```js
const maya = User.fromString("Maya,30");
maya.name; // "Maya"
maya.age; // 30
[new User("Leo", 40), maya].sort(User.compareByAge); // maya first
```

```js starter
class User {
  // your code here
}
```

```js solution
class User {
  static count = 0;

  constructor(name, age) {
    this.name = name;
    this.age = age;
    User.count++;
  }

  static fromString(text) {
    const [name, age] = text.split(",");
    return new User(name, Number(age));
  }

  static compareByAge(a, b) {
    return a.age - b.age;
  }
}
```

```js tests
test("new User('Leo', 40) stores name and age", () => {
  const leo = new User("Leo", 40);
  expect(leo.name).toBe("Leo");
  expect(leo.age).toBe(40);
});
test("User.count goes up by 1 for each new user", () => {
  const before = User.count;
  new User("A", 1);
  new User("B", 2);
  expect(User.count).toBe(before + 2);
});
test("User.fromString('Maya,30') returns a User named Maya, aged 30 (a number)", () => {
  const maya = User.fromString("Maya,30");
  expect(maya).toBeInstanceOf(User);
  expect(maya.name).toBe("Maya");
  expect(maya.age).toBe(30);
});
test("sort(User.compareByAge) puts the youngest first", () => {
  const users = [new User("Old", 80), new User("Young", 9), new User("Mid", 40)];
  users.sort(User.compareByAge);
  expect(users.map((user) => user.name)).toEqual(["Young", "Mid", "Old"]);
});
test("fromString is static: instances don't have it", () => {
  expect(new User("Sam", 20).fromString).toBeUndefined();
});
```

hint: Inside the constructor, increase the counter with `User.count++;` (use the class name, not `this`).
hint: In `fromString`, `text.split(",")` gives `["Maya", "30"]` — destructure it and convert the age with `Number(...)`.
hint: Each static method starts with the word `static`: `static compareByAge(a, b) { return a.age - b.age; }`
:::

## Recap

:::summary
- **Private** fields and methods start with `#` (`#balance`, `#log()`); they must be declared in the class body and can only be used inside the class.
- Reading a private field from outside the class (`account.#balance`) is a `SyntaxError`; `account.balance` is a different property.
- A **getter** (`get total() { … }`) is read like a property, without `()`, and is recalculated every time it's read.
- A **setter** (`set age(value) { … }`) runs when you assign to the property — perfect for validating values. Store the real value elsewhere (e.g. `#age`) to avoid an endless loop.
- A getter without a setter makes a **read-only** property.
- **Static** methods and properties belong to the class itself (`Temperature.fromFahrenheit()`, `User.count`), not to instances — like `Array.isArray()` and `Date.now()`.
- **Encapsulation** means hiding an object's internal details and exposing only a small, safe public interface.
:::

:::glossary
- **Encapsulation**: Keeping an object's data and the code that protects it together, and hiding the details from the outside.
- **Private field**: A class property whose name starts with `#`; only code inside the class can read or change it.
- **Getter**: A method marked with `get` that runs when you read a property, so the value can be calculated on demand.
- **Setter**: A method marked with `set` that runs when you assign to a property, often used to check the new value.
- **Static method**: A method that belongs to the class itself and is called on the class name, like `Array.isArray()`.
- **Factory method**: A (usually static) method that creates and returns a new instance, like `Temperature.fromFahrenheit(212)`.
:::

Next up: [Prototypes: How Objects Really Work](lesson:prototypes) — peek under the hood to see the hidden chain that makes classes work.
