---
id: inheritance
title: Inheritance with extends & super
subtitle: Build new classes on top of existing ones
minutes: 22
---

In a game, heroes, wizards and monsters all have a name and health points, and they can all take damage. But a wizard can also cast spells, and a warrior swings a sword. Copying the shared code into every class would be a maintenance nightmare: fix a bug in one place and you have to remember the five copies. **Inheritance** lets one class build on top of another — reuse what's shared, add what's special.

:::goals
- Create a child class with `extends`
- Call the parent's constructor with `super()`
- Override methods and extend them with `super.method()`
- Recognize "is-a" relationships — and know when composition ("has-a") is the better choice
:::

## The problem: classes that repeat each other

Here are two classes for a game. Spot the copy-paste:

```js
class Wizard {
  constructor(name, health) {
    this.name = name;
    this.health = health;
  }
  takeDamage(amount) {
    this.health -= amount;
  }
  castSpell() {
    return `${this.name} casts a fireball!`;
  }
}

class Warrior {
  constructor(name, health) {
    this.name = name; // same as Wizard...
    this.health = health; // same...
  }
  takeDamage(amount) {
    this.health -= amount; // same again!
  }
  swingSword() {
    return `${this.name} swings a sword!`;
  }
}
```

The constructor and `takeDamage` are identical. Only one method in each class is actually different. With ten character types, you'd have ten copies of the same code.

Notice something about the words we use: a wizard **is a** character. A warrior **is a** character. When you can say "X is a Y", inheritance is usually a good fit: put the shared part in a general `Character` class, and let `Wizard` and `Warrior` **inherit** it.

:::analogy
Think of a **family recipe**. Grandma has a basic pancake recipe. Your dad's blueberry pancakes say: *"Make grandma's pancakes, then add blueberries."* Your aunt's chocolate pancakes say: *"Make grandma's pancakes, then add chocolate chips."*

Nobody rewrites the basic recipe — they **inherit** it and add their own twist. If grandma improves her recipe, every variation gets better automatically.

- Grandma's recipe = the **parent class** (`Character`)
- The variations = **child classes** (`Wizard`, `Warrior`)
:::

## extends: inheriting everything

To make a class inherit from another, use `extends`:

```js run
class Character {
  constructor(name, health) {
    this.name = name;
    this.health = health;
  }

  takeDamage(amount) {
    this.health -= amount;
    console.log(`${this.name} has ${this.health} HP left`);
  }
}

class Wizard extends Character {
  castSpell() {
    return `${this.name} casts a fireball! 🔥`;
  }
}

const merlin = new Wizard("Merlin", 80);
merlin.takeDamage(10); // Merlin has 70 HP left
console.log(merlin.castSpell()); // Merlin casts a fireball! 🔥
console.log(merlin); // Wizard { name: "Merlin", health: 70 }
```

`Wizard` doesn't have its own constructor or `takeDamage` method — it **inherits** them from `Character`. And it adds one new method of its own, `castSpell`.

Some words you'll hear for the two sides:

| `Character` is the… | `Wizard` is the… |
| --- | --- |
| **parent** class | **child** class |
| **base** class | **derived** class |
| **superclass** | **subclass** |

They all mean the same thing. And because a wizard *is a* character, `instanceof` agrees with both:

```js run
class Character {}
class Wizard extends Character {}

const merlin = new Wizard();
console.log(merlin instanceof Wizard); // true
console.log(merlin instanceof Character); // true

const villager = new Character();
console.log(villager instanceof Wizard); // false
```

Inheritance only goes **one way**: every wizard is a character, but not every character is a wizard.

:::quiz
What does this code print?

```js
class Vehicle {
  constructor(wheels) {
    this.wheels = wheels;
  }
  describe() {
    return `I have ${this.wheels} wheels`;
  }
}

class Bike extends Vehicle {}

const bike = new Bike(2);
console.log(bike.describe());
```

- [x] `I have 2 wheels`
- [ ] `I have undefined wheels`
- [ ] An error: `Bike` has no constructor
- [ ] An error: `Bike` has no `describe` method
---
When a child class has no constructor of its own, JavaScript automatically uses the parent's constructor and passes along all the arguments. So `wheels` becomes `2`, and `describe` is inherited from `Vehicle`.
:::

## super(): calling the parent's constructor

What if the child needs **extra** data? A wizard needs mana (magic energy). Then the child gets its own constructor — and it must call `super(...)` first. `super(...)` means **"run the parent's constructor"**:

```js run
class Character {
  constructor(name, health) {
    this.name = name;
    this.health = health;
  }
}

class Wizard extends Character {
  constructor(name, health, mana) {
    super(name, health); // 1. let Character set up name and health
    this.mana = mana; // 2. then add the wizard-only part
  }

  castSpell() {
    if (this.mana < 10) {
      return `${this.name} is out of mana!`;
    }
    this.mana -= 10;
    return `${this.name} casts a fireball! Mana left: ${this.mana}`;
  }
}

const merlin = new Wizard("Merlin", 80, 15);
console.log(merlin); // Wizard { name: "Merlin", health: 80, mana: 15 }
console.log(merlin.castSpell()); // Merlin casts a fireball! Mana left: 5
console.log(merlin.castSpell()); // Merlin is out of mana!
```

Here's the order of events for `new Wizard("Merlin", 80, 15)`:

| Step | What runs | Object so far |
| --- | --- | --- |
| 1 | `Wizard`'s constructor starts | (not ready yet) |
| 2 | `super("Merlin", 80)` runs `Character`'s constructor | `{ name: "Merlin", health: 80 }` |
| 3 | `this.mana = 15` | `{ name: "Merlin", health: 80, mana: 15 }` |
| 4 | `new` returns the object | stored in `merlin` ✅ |

:::mistake Using this before super()
In a child class, the object doesn't fully exist until the parent has built it. So touching `this` before calling `super()` is an error:

```js run error
class Character {
  constructor(name) {
    this.name = name;
  }
}

class Wizard extends Character {
  constructor(name, mana) {
    this.mana = mana; // ❌ ReferenceError: must call super constructor first
    super(name);
  }
}

const merlin = new Wizard("Merlin", 50);
```

Fix: always make `super(...)` the **first line** of a child constructor. (Forgetting `super()` completely causes the same error.)
:::

:::quiz
Which child constructor is written correctly?

- [ ] `constructor(name, speed) { this.speed = speed; super(name); }`
- [ ] `constructor(name, speed) { this.speed = speed; }`
- [x] `constructor(name, speed) { super(name); this.speed = speed; }`
- [ ] `constructor(name, speed) { Parent(name); this.speed = speed; }`
---
A child constructor must call `super(...)` **before** using `this`. The first option uses `this` too early, the second never calls `super`, and the last tries to call the parent class like a normal function, which isn't allowed.
:::

## Overriding methods (and super.method())

Sometimes a child should do something **differently** from its parent. If the child defines a method with the **same name**, it **overrides** (replaces) the parent's version — but only for that child:

```js run
class Character {
  constructor(name) {
    this.name = name;
  }
  attack() {
    return `${this.name} punches!`;
  }
}

class Warrior extends Character {
  attack() {
    return `${this.name} swings a sword! ⚔️`;
  }
}

class Archer extends Character {
  attack() {
    return `${this.name} shoots an arrow! 🏹`;
  }
}

const party = [new Warrior("Conan"), new Archer("Robin"), new Character("Bob")];

for (const member of party) {
  console.log(member.attack());
}
// Conan swings a sword! ⚔️
// Robin shoots an arrow! 🏹
// Bob punches!
```

Look at the loop: we call `attack()` on every member without caring what kind of character it is. Each object answers **in its own way**. This idea has a fancy name — **polymorphism** ("many shapes") — and it's one of the main reasons inheritance is useful. Your code can treat a whole list the same way, and each object does the right thing.

### Extending instead of replacing

Often you don't want to *throw away* the parent's version — you want to **add to it**. Inside a method, `super.methodName()` calls the parent's version:

```js run
class Character {
  constructor(name, health) {
    this.name = name;
    this.health = health;
  }
  describe() {
    return `${this.name} (${this.health} HP)`;
  }
}

class Wizard extends Character {
  constructor(name, health, mana) {
    super(name, health);
    this.mana = mana;
  }
  describe() {
    return `${super.describe()} with ${this.mana} mana`;
  }
}

console.log(new Character("Bob", 30).describe()); // Bob (30 HP)
console.log(new Wizard("Merlin", 80, 50).describe()); // Merlin (80 HP) with 50 mana
```

If you later change how `Character` describes itself, the wizard's description updates automatically. No copy-paste!

:::quiz
What does this print?

```js
class Message {
  constructor(text) {
    this.text = text;
  }
  format() {
    return this.text;
  }
}

class UrgentMessage extends Message {
  format() {
    return `🚨 ${super.format().toUpperCase()}`;
  }
}

console.log(new UrgentMessage("server down").format());
```

- [ ] `server down`
- [ ] `🚨 server down`
- [x] `🚨 SERVER DOWN`
- [ ] An error, because `format` is defined twice
---
`UrgentMessage` overrides `format`, but inside it `super.format()` still runs the parent's version, which returns `"server down"`. That gets uppercased and the emoji is added in front. Defining a method with the same name in a child is allowed — that's exactly what overriding is.
:::

## Inheritance in the real world

You can extend your own classes — and also the ones built into JavaScript and the browser. Here a `Playlist` gets every array superpower (`push`, `length`, `reduce`…) plus a method of its own:

```js run
class Playlist extends Array {
  totalMinutes() {
    return this.reduce((sum, song) => sum + song.minutes, 0);
  }
}

const roadTrip = new Playlist();
roadTrip.push({ title: "Highway Song", minutes: 4 });
roadTrip.push({ title: "Sunset Drive", minutes: 3 });

console.log(roadTrip.length); // 2
console.log(roadTrip.totalMinutes()); // 7
console.log(roadTrip instanceof Array); // true
```

:::try
In the `Playlist` example, add a second method `longestSong()` that returns the title of the longest song. (Hint: loop over `this`, or use `reduce`.)
:::

This "take a powerful parent class and add your own twist" idea is exactly how many libraries and browser features are designed.

:::realworld
Inheritance shows up all over real JavaScript:

- **Custom errors**: `class ValidationError extends Error { … }` — you'll write these yourself in the Errors module.
- **Web Components**: browsers let you create your own HTML tags with `class LikeButton extends HTMLElement { … }`.
- **Game engines**: in Phaser, game screens are usually written as `class GameScene extends Phaser.Scene { … }`.
- **Older React code**: before "hooks" (2019), React components that kept their own data had to be written as `class App extends React.Component { … }` — you'll still meet these in older projects.

In each case, the library gives you a powerful parent class, and you only write the parts that are special to your app.
:::

## When not to inherit: composition

Inheritance is powerful, but it's easy to overdo. Imagine this family tree:

```js
class Bird {
  fly() {
    return "Flap flap!";
  }
}

class Penguin extends Bird {} // a penguin is a bird...

new Penguin().fly(); // "Flap flap!" ❌ ...but penguins can't fly!
```

Now you have to override `fly()` in `Penguin` to "undo" something. Add ostriches, ducks that swim *and* fly, and robot birds that need batteries, and the tree turns into a tangled mess. Deep chains like `Animal → Bird → WaterBird → Duck → RubberDuck` are hard to change, because a small change at the top ripples down to everything below.

The alternative is **composition**: instead of *being* something, an object **has** parts that do the work. Ask yourself: is it an **"is-a"** or a **"has-a"** relationship?

- A wizard **is a** character → inheritance can work.
- A car **has an** engine → composition. A car is not an engine!

```js run
class Engine {
  constructor(horsepower) {
    this.horsepower = horsepower;
  }
  start() {
    return `${this.horsepower} HP engine: vroom!`;
  }
}

class MusicPlayer {
  play(song) {
    return `Now playing: ${song}`;
  }
}

class Car {
  constructor(brand, horsepower) {
    this.brand = brand;
    this.engine = new Engine(horsepower); // a car HAS an engine
    this.radio = new MusicPlayer(); // a car HAS a music player
  }
  start() {
    return `${this.brand} → ${this.engine.start()}`;
  }
}

const car = new Car("Volvo", 250);
console.log(car.start()); // Volvo → 250 HP engine: vroom!
console.log(car.radio.play("Bohemian Rhapsody")); // Now playing: Bohemian Rhapsody
```

Each small class does one job, and you can mix and match them freely — an electric car could get a `Battery` instead of an `Engine` without touching any family tree.

:::tip Favor composition over inheritance
This is famous advice among professional developers. A good rule: use inheritance for clear "is-a" relationships and keep the tree **shallow** (one or two levels). For everything else, build objects out of smaller parts.
:::

:::quiz
You're modeling a music app with `Song` and `Playlist`. A playlist contains many songs. What's the best design?

- [ ] `class Playlist extends Song`, because they're related
- [ ] `class Song extends Playlist`, because songs belong to playlists
- [x] Composition: a `Playlist` has a `songs` array that holds `Song` objects
---
A playlist is not a song, and a song is not a playlist — so "is-a" doesn't fit. A playlist **has** songs: that's a "has-a" relationship, which means composition (a property holding the songs) is the right tool.
:::

## Practice time

Time to build some family trees of your own. Remember: `extends` to inherit, `super(...)` first in a child constructor, and `super.method()` to reuse a parent's method.

:::exercise Animal sounds
The `Animal` class is ready for you. Create two child classes:

1. `Dog`, which extends `Animal` and overrides `speak()` to return `"<name> barks"`.
2. `Cat`, which extends `Animal` and overrides `speak()` to return `"<name> meows"`.

Example:

```js
new Dog("Rex").speak(); // "Rex barks"
new Cat("Tom").speak(); // "Tom meows"
new Animal("Generic").speak(); // "Generic makes a sound"
```

```js starter
class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return `${this.name} makes a sound`;
  }
}

// Create Dog and Cat below

```

```js solution
class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  speak() {
    return `${this.name} barks`;
  }
}

class Cat extends Animal {
  speak() {
    return `${this.name} meows`;
  }
}
```

```js tests
test("new Dog('Rex').speak() returns 'Rex barks'", () => {
  expect(new Dog("Rex").speak()).toBe("Rex barks");
});
test("new Cat('Tom').speak() returns 'Tom meows'", () => {
  expect(new Cat("Tom").speak()).toBe("Tom meows");
});
test("dogs and cats are also Animals", () => {
  expect(new Dog("Rex")).toBeInstanceOf(Animal);
  expect(new Cat("Tom")).toBeInstanceOf(Animal);
});
test("the name is stored by the inherited constructor", () => {
  expect(new Dog("Luna").name).toBe("Luna");
});
test("a plain Animal still makes a sound", () => {
  expect(new Animal("Generic").speak()).toBe("Generic makes a sound");
});
```

hint: Start with `class Dog extends Animal { … }`.
hint: You don't need a constructor in `Dog` or `Cat` — the parent's one is used automatically.
hint: Inside `Dog`, write a `speak()` method that returns `` `${this.name} barks` ``.
:::

:::exercise Managers are employees too
The `Employee` class is ready. Create a class `Manager` that extends `Employee`:

1. Its constructor takes `name`, `salary` and `teamSize`. Call `super(name, salary)`, then store `teamSize`.
2. Override `describe()` so it returns the parent's description **plus** `" and manages <teamSize> people"`. Use `super.describe()` — don't rewrite the parent's text by hand.

Example:

```js
const ana = new Manager("Ana", 90000, 5);
ana.describe(); // "Ana earns 90000 and manages 5 people"
```

```js starter
class Employee {
  constructor(name, salary) {
    this.name = name;
    this.salary = salary;
  }
  describe() {
    return `${this.name} earns ${this.salary}`;
  }
}

class Manager extends Employee {
  // your code here
}
```

```js solution
class Employee {
  constructor(name, salary) {
    this.name = name;
    this.salary = salary;
  }
  describe() {
    return `${this.name} earns ${this.salary}`;
  }
}

class Manager extends Employee {
  constructor(name, salary, teamSize) {
    super(name, salary);
    this.teamSize = teamSize;
  }

  describe() {
    return `${super.describe()} and manages ${this.teamSize} people`;
  }
}
```

```js tests
test("a Manager stores name, salary and teamSize", () => {
  const ana = new Manager("Ana", 90000, 5);
  expect(ana.name).toBe("Ana");
  expect(ana.salary).toBe(90000);
  expect(ana.teamSize).toBe(5);
});
test("describe() returns 'Ana earns 90000 and manages 5 people'", () => {
  expect(new Manager("Ana", 90000, 5).describe()).toBe("Ana earns 90000 and manages 5 people");
});
test("works for another manager", () => {
  expect(new Manager("Raj", 75000, 3).describe()).toBe("Raj earns 75000 and manages 3 people");
});
test("uses super.describe() instead of copying the text", () => {
  expect($code).toMatch(/super\.describe\(\)/);
});
test("a Manager is also an Employee", () => {
  expect(new Manager("Ana", 90000, 5)).toBeInstanceOf(Employee);
});
```

hint: The constructor starts with `super(name, salary);` and then `this.teamSize = teamSize;`.
hint: In `describe()`, `super.describe()` gives you `"Ana earns 90000"`.
hint: `` return `${super.describe()} and manages ${this.teamSize} people`; ``
:::

:::exercise A family of shapes
The `Shape` class is ready. Its `describe()` method calls `this.area()` — so any child that overrides `area()` gets a correct description for free.

1. Create `Rectangle` extending `Shape`. Its constructor takes `width` and `height`, calls `super("Rectangle")`, and stores both. Override `area()` to return `width * height`.
2. Create `Square` extending **`Rectangle`**. Its constructor takes one `side`, calls `super(side, side)`, then sets `this.name = "Square"`.
3. Write a function `totalArea(shapes)` that returns the sum of `area()` for every shape in the array (`0` for an empty array).

Example:

```js
new Rectangle(3, 4).describe(); // "Rectangle with area 12"
new Square(5).describe(); // "Square with area 25"
totalArea([new Rectangle(3, 4), new Square(5)]); // 37
```

```js starter
class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    return 0;
  }
  describe() {
    return `${this.name} with area ${this.area()}`;
  }
}

// 1. class Rectangle


// 2. class Square


// 3. function totalArea(shapes)

```

```js solution
class Shape {
  constructor(name) {
    this.name = name;
  }
  area() {
    return 0;
  }
  describe() {
    return `${this.name} with area ${this.area()}`;
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super("Rectangle");
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
}

class Square extends Rectangle {
  constructor(side) {
    super(side, side);
    this.name = "Square";
  }
}

function totalArea(shapes) {
  return shapes.reduce((sum, shape) => sum + shape.area(), 0);
}
```

```js tests
test("new Rectangle(3, 4).area() returns 12", () => {
  expect(new Rectangle(3, 4).area()).toBe(12);
});
test("new Rectangle(3, 4).describe() returns 'Rectangle with area 12'", () => {
  expect(new Rectangle(3, 4).describe()).toBe("Rectangle with area 12");
});
test("new Square(5).describe() returns 'Square with area 25'", () => {
  expect(new Square(5).describe()).toBe("Square with area 25");
});
test("a Square is a Rectangle and a Shape", () => {
  const square = new Square(2);
  expect(square).toBeInstanceOf(Rectangle);
  expect(square).toBeInstanceOf(Shape);
});
test("totalArea adds up all areas (12 + 25 = 37)", () => {
  expect(totalArea([new Rectangle(3, 4), new Square(5)])).toBe(37);
});
test("totalArea([]) returns 0", () => {
  expect(totalArea([])).toBe(0);
});
```

hint: `class Rectangle extends Shape { constructor(width, height) { super("Rectangle"); … } }`
hint: `Square` needs no `area()` method of its own — it inherits `Rectangle`'s, which already works when width and height are equal.
hint: For `totalArea`, try `shapes.reduce((sum, shape) => sum + shape.area(), 0)`.
:::

## Recap

:::summary
- `class Child extends Parent { … }` makes a child class that inherits all of the parent's properties and methods.
- In a child constructor, call `super(...)` **first** — it runs the parent's constructor. Using `this` before `super()` throws a `ReferenceError`.
- A child without its own constructor automatically uses the parent's constructor.
- Defining a method with the same name in a child **overrides** the parent's version for that child.
- `super.method()` calls the parent's version of a method, so you can extend it instead of rewriting it.
- An instance of a child class is also an instance of the parent: `new Wizard() instanceof Character` is `true`.
- Use inheritance for clear **"is-a"** relationships and keep it shallow; use **composition** ("has-a": objects holding other objects) for everything else.
:::

:::glossary
- **Inheritance**: When a class reuses the properties and methods of another class, written with `extends`.
- **Parent class (superclass)**: The general class that another class inherits from.
- **Child class (subclass)**: A class that inherits from a parent class and can add or change behavior.
- **super**: A keyword that calls the parent's constructor (`super(...)`) or one of its methods (`super.method()`).
- **Overriding**: Writing a method in a child class with the same name as one in the parent, so the child's version is used.
- **Composition**: Building an object out of other objects that it holds ("has-a"), instead of inheriting from them.
:::

Next up: [Getters, Setters, Static & Private](lesson:getters-setters-static-private) — control exactly how the outside world can use your objects.
