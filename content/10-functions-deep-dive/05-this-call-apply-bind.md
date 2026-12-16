---
id: this-call-apply-bind
title: this, call, apply & bind
subtitle: Master JavaScript's most famous troublemaker
minutes: 25
---

`this` has confused more JavaScript developers than any other keyword. You already know the basic idea from [Methods & this](lesson:object-methods-this): inside a method, `this` is "the object before the dot". But then a method passed to `setTimeout` suddenly prints `undefined`, and the confusion begins. In this lesson you'll learn the **complete** set of rules (there are only four, plus one exception), see exactly *why* `this` gets lost, and pick up the three tools — `call`, `apply` and `bind` — that put you in control. After this, `this` won't surprise you again.

:::goals
- Predict `this` using four simple rules plus the arrow-function exception
- Explain why `this` gets lost when a method is passed as a callback
- Fix a lost `this` with arrow functions or `bind`
- Run a function with a chosen `this` using `call` and `apply`
- Know what `new` does to `this`
:::

## this is decided by how a function is called

Here's the single most important idea in this lesson:

- **Variables** are looked up by where the code is **written** (lexical scope — the closures rule).
- **`this`** is decided by **how the function is called**, at the moment it's called.

The same function can have a different `this` every time it runs:

```js run
function introduce() {
  return `I'm ${this.username}`;
}

const ana = { username: "Ana", introduce };
const ben = { username: "Ben", introduce };

console.log(ana.introduce()); // I'm Ana
console.log(ben.introduce()); // I'm Ben
```

:::analogy
`this` works like the word **"I"**. When Ana says *"I'm hungry"*, "I" means Ana. When Ben says the exact same sentence, "I" means Ben. The sentence (the function) is identical — who "I" refers to depends on **who is speaking** (how the function is called).
:::

So, to figure out `this`, never look at where the function was *written*. Look at the place where it's *called* — the **call site** — and ask: *how exactly is it being called?* There are four possible answers, and each one has a rule.

## Rules 1 and 2: method calls and plain calls

**Rule 1 — method call.** When a function is called as `something.fn()`, `this` is the object **directly before the dot**. With a chain of dots, it's whatever comes right before the *last* dot:

```js run
const app = {
  appName: "TaskTracker",
  user: {
    username: "maya",
    greet() {
      return `Hi ${this.username}`;
    },
  },
};

console.log(app.user.greet()); // Hi maya
```

Here `this` is `app.user`, not `app`.

**Rule 2 — plain call.** When a function is called on its own, as `fn()`, there's no object before the dot. Then `this` depends on the mode JavaScript is running in:

- In **strict mode** (all modules, all classes, or any code with `"use strict"`), `this` is `undefined`.
- In old non-strict ("sloppy") scripts, `this` falls back to the **global object** (`window` in browsers; `globalThis` works everywhere).

```js run
function showThisStrict() {
  "use strict";
  return this;
}

function showThisSloppy() {
  return this === globalThis;
}

console.log(showThisStrict()); // undefined
console.log(showThisSloppy()); // true
```

Either way, it's **not** the object you wanted. In modern strict code, reading `this.username` then crashes with `TypeError: Cannot read properties of undefined`. In sloppy code, it quietly reads from the global object and usually gets `undefined`. (This course's editor runs in sloppy mode unless you add `"use strict"`, so in the examples below a lost `this` shows up as `undefined` values instead of a crash.)

Rule 2 catches people inside methods, too. A regular function **inside** a method is called plainly, so it doesn't get the method's `this`:

```js run
const timer = {
  label: "Pasta",
  minutes: 8,
  describe() {
    function format() {
      return `${this.label}: ${this.minutes} min`; // ❌ plain call: this is lost
    }
    return format();
  },
};

console.log(timer.describe()); // undefined: undefined min
```

`describe` was called as `timer.describe()`, so *its* `this` is `timer`. But `format()` is a plain call, so `format` gets its own, different `this`.

:::quiz
What does this print? (Remember: the course editor runs in non-strict mode.)

```js
const shop = {
  shopName: "Bean There",
  welcome() {
    return `Welcome to ${this.shopName}`;
  },
};

const welcome = shop.welcome;
console.log(shop.welcome());
console.log(welcome());
```

- [ ] `Welcome to Bean There` twice
- [x] `Welcome to Bean There`, then `Welcome to undefined`
- [ ] `Welcome to undefined` twice
- [ ] An error on the first line
---
`shop.welcome()` is a method call, so `this` is `shop`. `welcome()` is a **plain call** of the very same function — nothing before the dot — so `this` is the global object, which has no `shopName`. (In strict mode, the second line would throw a `TypeError` instead.)
:::

## Losing this in callbacks

The most common way to lose `this` is passing a method somewhere as a **callback**:

```js run
const player = {
  username: "Ana",
  sayReady() {
    console.log(`${this.username} is ready!`);
  },
};

player.sayReady(); // Ana is ready!
setTimeout(player.sayReady, 100); // undefined is ready!
```

Why? `player.sayReady` (no parentheses) is only a reference to the **function**. The `player.` part isn't passed along with it. 100 ms later, `setTimeout` calls the bare function — there's no `player.` in front of that call, so Rule 1 can't apply, and `this` is lost. (Browsers actually run timer callbacks with `this` set to the global object, even in strict mode — either way, it isn't `player`.)

:::analogy
It's like **tearing a page out of a diary**. The page says *"Today I went to the beach."* While it's in Ana's diary, everyone knows "I" means Ana. Tear the page out and hand it to a stranger, and nobody knows who "I" is anymore. Passing `player.sayReady` tears the function out of the object.
:::

It happens with *any* function that receives a callback — including your own:

```js run
function runTwice(callback) {
  callback();
  callback();
}

const counter = {
  count: 0,
  increment() {
    this.count++;
  },
};

runTwice(counter.increment);
console.log(counter.count); // 0
```

`increment` ran twice, but as plain calls — so `this.count++` never touched `counter`.

You'll meet the same problem in the browser: `button.addEventListener("click", cart.checkout)` runs `checkout` with `this` set to the **button** element, not to `cart`. Let's fix it.

## Fix 1: arrow functions

Arrow functions **don't have their own `this`**. Like a variable, they take `this` from the code **around the place where they're written**. That makes them the perfect fix, in two ways.

**Wrap the call in an arrow.** The arrow becomes the callback, and when it runs, it calls the method *properly* — with its object, Rule 1:

```js run
const player = {
  username: "Ana",
  sayReady() {
    console.log(`${this.username} is ready!`);
  },
};

setTimeout(() => player.sayReady(), 100); // Ana is ready!
```

**Use arrows for callbacks inside methods.** The arrow borrows `this` from the method around it:

```js run
const timer = {
  label: "Pasta",
  minutes: 8,
  start() {
    console.log(`${this.label} timer started`); // Pasta timer started
    setTimeout(() => {
      console.log(`${this.label} is ready after ${this.minutes} minutes!`);
    }, 100);
  },
};

timer.start(); // …100 ms later: Pasta is ready after 8 minutes!
```

The arrow has no `this` of its own, so it uses `start`'s — and `start` was called as `timer.start()`, so that's `timer`. 🎯

:::mistake Using an arrow function AS the method
The exact property that makes arrows great *inside* methods makes them wrong *as* methods. An arrow method takes `this` from the code around the object — not from the object:

```js run
const lamp = {
  room: "kitchen",
  describe: () => `Lamp in the ${this.room}`,
};

console.log(lamp.describe()); // Lamp in the undefined
```

The rule of thumb from [Methods & this](lesson:object-methods-this) still holds: write **methods** with the shorthand `describe() { ... }`, and use **arrows for callbacks inside** them.
:::

:::quiz
`dog` has a method `bark()` that prints `` `${this.dogName} says woof` ``, and `dog.dogName` is `"Rex"`. Which line prints `Rex says woof` after 100 ms?

- [ ] `setTimeout(dog.bark, 100);`
- [ ] `setTimeout(dog.bark(), 100);`
- [x] `setTimeout(() => dog.bark(), 100);`
- [ ] `setTimeout(() => this.bark(), 100);`
---
The arrow wrapper calls `dog.bark()` as a method, so `this` is `dog`. Passing `dog.bark` tears the method away from `dog`, so `this` is lost. `dog.bark()` runs **immediately** and passes its result to `setTimeout`. And in the last option, the arrow's `this` comes from the surrounding code — not from `dog`.
:::

## Fix 2: bind

Every function has a built-in method called `bind`. `fn.bind(obj)` doesn't run the function — it returns a **new function** whose `this` is **permanently locked** to `obj`, no matter how it's called later:

```js run
const player = {
  username: "Ana",
  sayReady() {
    console.log(`${this.username} is ready!`);
  },
};

const boundSayReady = player.sayReady.bind(player);

boundSayReady(); // Ana is ready!
setTimeout(boundSayReady, 100); // Ana is ready!
```

The lock is **permanent**. A bound function ignores the object before the dot, and binding it again doesn't change it:

```js run
function getLabel() {
  return this.label;
}

const boundToA = getLabel.bind({ label: "A" });
const other = { label: "B", getLabel: boundToA };

console.log(boundToA()); // A
console.log(other.getLabel()); // A — bind beats the dot
console.log(boundToA.bind({ label: "C" })()); // A — can't re-bind
```

`bind` has a second talent: it can **pre-fill arguments**. Any extra arguments after the `this` value are locked in too. Creating a more specific function by pre-filling some arguments is called **partial application**:

```js run
function addTax(taxRate, price) {
  return price + price * taxRate;
}

const addUkVat = addTax.bind(null, 0.2);

console.log(addUkVat(100)); // 120
console.log(addUkVat(50)); // 60
```

We pass `null` for `this` because `addTax` never uses `this` — we only want the pre-filled `0.2`.

Which fix should you use?

| | Arrow wrapper | `bind` |
| --- | --- | --- |
| Looks like | `() => player.sayReady()` | `player.sayReady.bind(player)` |
| Creates a new function? | Yes | Yes |
| Extra arguments | Write them in the call: `(x) => obj.fn(x)` | Pre-fill them: `obj.fn.bind(obj, x)` |
| Typical use | Modern code, one-off inline callbacks | Keeping one bound function to reuse; older code |

:::realworld
- Older **React** code (class components) is full of lines like `this.handleClick = this.handleClick.bind(this);` — binding each method once so it can be passed to buttons safely.
- Event listeners: `saveButton.addEventListener("click", editor.save.bind(editor))` makes sure `save` still knows which editor it belongs to.
- Libraries use `bind`'s argument pre-filling to create ready-configured helper functions.
:::

## call and apply: choose this for one call

`bind` makes a function for *later*. Its siblings `call` and `apply` run the function **right now**, with whatever `this` you choose:

```js run
function introduce(greeting, punctuation) {
  return `${greeting}, I'm ${this.username}${punctuation}`;
}

const ana = { username: "Ana" };
const ben = { username: "Ben" };

console.log(introduce.call(ana, "Hi", "!")); // Hi, I'm Ana!
console.log(introduce.apply(ben, ["Hello", "."])); // Hello, I'm Ben.
```

The only difference is how you pass the arguments. 💡 Memory trick: **c**all = **c**ommas, **a**pply = **a**rray.

A classic use is **borrowing** a method from one object to use on another:

```js run
const cat = {
  sound: "meow",
  speak(times) {
    return `${this.sound} `.repeat(times).trim();
  },
};

const dog = { sound: "woof" };

console.log(cat.speak(2)); // meow meow
console.log(cat.speak.call(dog, 3)); // woof woof woof
```

`dog` has no `speak` method, but `call` lets it borrow `cat`'s for one call.

:::info apply and spread
`apply` used to be the only way to pass an array of values as separate arguments, as in `Math.max.apply(null, scores)`. Today, the [spread syntax](lesson:spread-rest) does it more clearly: `Math.max(...scores)`. You'll still see `apply` in older code.
:::

All three side by side:

| | Runs the function now? | How arguments are given | Returns |
| --- | --- | --- | --- |
| `fn.call(obj, a, b)` | ✅ Yes | Separated by commas | The function's result |
| `fn.apply(obj, [a, b])` | ✅ Yes | In one array | The function's result |
| `fn.bind(obj, a, b)` | ❌ No | Optional, pre-filled | A new function with `this` locked |

Together, these three tools give us **Rule 3 — explicit `this`**: when a function is run with `call` or `apply`, or is a bound function made with `bind`, `this` is the object you passed in.

:::quiz
What does this print?

```js
function total(tax, shipping) {
  return this.price + tax + shipping;
}

const order = { price: 50 };
const result = total.apply(order, [5, 10]);
const later = total.bind(order, 5);

console.log(result, later(20));
```

- [x] `65 75`
- [ ] `65 [Function: bound total]`
- [ ] `NaN 75`
- [ ] `65 65`
---
`apply` runs `total` right away with `this` as `order`: `50 + 5 + 10 = 65`. `bind` returns a new function with `this` locked to `order` and `tax` pre-filled as `5`; calling `later(20)` passes `20` as `shipping`: `50 + 5 + 20 = 75`.
:::

## Rule 4: new — and the complete rulebook

The last rule. When a function is called with the keyword **`new`**, JavaScript:

1. creates a brand-new, empty object,
2. runs the function with `this` set to that new object,
3. returns the new object automatically.

```js run
function User(username) {
  this.username = username;
  this.points = 0;
}

const maya = new User("maya");
const leo = new User("leo");

console.log(maya); // User { username: "maya", points: 0 }
console.log(leo.username); // leo
```

A function designed to be called with `new` is called a **constructor function**, and by tradition its name starts with a capital letter. In the next module, you'll learn **classes** — a modern, cleaner syntax that does exactly this job.

Now here's the complete rulebook. Notice that the rules are numbered in the order you learned them, **not** by strength. When rules compete, the one **higher** in the table wins:

| Priority | How the function is called | `this` is… | Example |
| --- | --- | --- | --- |
| 1st (strongest) | With `new` (Rule 4) | The brand-new object | `new User("maya")` |
| 2nd | With `call` / `apply`, or it's a bound function (Rule 3) | The object you passed | `introduce.call(ana)` |
| 3rd | As a method: `obj.fn()` (Rule 1) | The object before the (last) dot | `ana.introduce()` |
| 4th (weakest) | Plain call: `fn()` (Rule 2) | `undefined` in strict mode, the global object in sloppy mode | `introduce()` |
| ★ | **Arrow function** | Ignores all of the above — uses the `this` of the code around where it was written | `() => this.label` |

Or, as questions to ask at the call site:

```text
Is it an arrow function?               → yes → this = the surrounding code's this
        │ no
Is it called with new?                 → yes → this = the new object
        │ no
Called with call/apply, or is it bound? → yes → this = the object you passed
        │ no
Called as obj.method()?                → yes → this = obj
        │ no
Plain call                             → this = undefined (strict) / global object (sloppy)
```

(Arrow functions really do ignore everything: even `arrowFn.call(obj)` or `arrowFn.bind(obj)` can't change their `this`. And they can't be used with `new` at all — `new arrowFn()` throws a `TypeError`.)

:::quiz
What does this print?

```js
const robot = {
  model: "R2",
  report() {
    return this.model;
  },
};

const helper = { model: "C3", report: robot.report };
const report = robot.report;

console.log(helper.report());
console.log(report.call(robot));
```

- [ ] `R2`, then `R2`
- [x] `C3`, then `R2`
- [ ] `C3`, then `undefined`
- [ ] `R2`, then `C3`
---
`helper.report()` is a method call, and the object before the dot is `helper` — it doesn't matter that the function was first written inside `robot`. `report.call(robot)` explicitly sets `this` to `robot`, so it returns `"R2"`.
:::

## Practice time

Three `this` puzzles, each fixing a real-world bug. Remember to find the **call site** first and ask *how* the function is being called.

:::exercise Fix the playlist
`printSongs` should print each song with the playlist's title, like `Road Trip: Hey Jude`. Right now it prints `undefined: Hey Jude`, because the `forEach` callback is a regular function that gets a plain call.

Fix it so the callback uses the playlist's `this`. Keep `printSongs` itself as a regular (shorthand) method.

```js starter
const playlist = {
  title: "Road Trip",
  songs: ["Hey Jude", "Africa", "Wonderwall"],
  printSongs() {
    this.songs.forEach(function (song) {
      console.log(`${this.title}: ${song}`);
    });
  },
};

playlist.printSongs();
```

```js solution
const playlist = {
  title: "Road Trip",
  songs: ["Hey Jude", "Africa", "Wonderwall"],
  printSongs() {
    this.songs.forEach((song) => {
      console.log(`${this.title}: ${song}`);
    });
  },
};

playlist.printSongs();
```

```js tests
test("prints every song with the playlist title", () => {
  expect($logs).toEqual(["Road Trip: Hey Jude", "Road Trip: Africa", "Road Trip: Wonderwall"]);
});
test("uses the current title (works after the title changes)", () => {
  const before = $logs.length;
  const originalTitle = playlist.title;
  playlist.title = "Chill Vibes";
  playlist.printSongs();
  playlist.title = originalTitle;
  expect($logs.slice(before)).toEqual(["Chill Vibes: Hey Jude", "Chill Vibes: Africa", "Chill Vibes: Wonderwall"]);
});
test("printSongs is still a regular shorthand method", () => {
  expect($code).toMatch(/printSongs\s*\(\s*\)\s*\{/);
});
```

hint: The problem is the `function (song) { ... }` callback: it's called plainly by `forEach`, so it gets its own `this`.
hint: Arrow functions don't have their own `this` — they borrow it from the method around them.
hint: Change `function (song) {` to `(song) => {`.
:::

:::exercise call, apply and bind
Using the given `introduce` function and the `ana` object, create three constants:

1. `fromCall` — the result of running `introduce` with **`call`**, so it equals `"Hi, I'm Ana!"`.
2. `fromApply` — the result of running `introduce` with **`apply`**, so it equals `"Hey, I'm Ana?"`.
3. `anaSaysHello` — a new function made with **`bind`**, with `this` locked to `ana` and the greeting `"Hello"` pre-filled. Calling `anaSaysHello(".")` should return `"Hello, I'm Ana."`.

```js starter
function introduce(greeting, punctuation) {
  return `${greeting}, I'm ${this.username}${punctuation}`;
}

const ana = { username: "Ana" };

// 1. Use call:
const fromCall = null;

// 2. Use apply:
const fromApply = null;

// 3. Use bind (pre-fill "Hello"):
const anaSaysHello = null;
```

```js solution
function introduce(greeting, punctuation) {
  return `${greeting}, I'm ${this.username}${punctuation}`;
}

const ana = { username: "Ana" };

// 1. Use call:
const fromCall = introduce.call(ana, "Hi", "!");

// 2. Use apply:
const fromApply = introduce.apply(ana, ["Hey", "?"]);

// 3. Use bind (pre-fill "Hello"):
const anaSaysHello = introduce.bind(ana, "Hello");
```

```js tests
test("fromCall is \"Hi, I'm Ana!\"", () => {
  expect(fromCall).toBe("Hi, I'm Ana!");
});
test("fromApply is \"Hey, I'm Ana?\"", () => {
  expect(fromApply).toBe("Hey, I'm Ana?");
});
test("anaSaysHello('.') returns \"Hello, I'm Ana.\"", () => {
  expect(anaSaysHello(".")).toBe("Hello, I'm Ana.");
});
test("anaSaysHello('!!!') returns \"Hello, I'm Ana!!!\"", () => {
  expect(anaSaysHello("!!!")).toBe("Hello, I'm Ana!!!");
});
test("uses call, apply and bind", () => {
  expect($code).toMatch(/introduce\.call\(/);
  expect($code).toMatch(/introduce\.apply\(/);
  expect($code).toMatch(/introduce\.bind\(/);
});
```

hint: `call` takes the `this` object first, then the arguments separated by commas: `introduce.call(ana, "Hi", "!")`.
hint: `apply` takes the `this` object first, then **one array** of arguments: `introduce.apply(ana, ["Hey", "?"])`.
hint: `bind` returns a new function and can pre-fill the first argument: `introduce.bind(ana, "Hello")`.
:::

:::exercise Rescue the counter
`repeatAction` calls a callback several times. The program tries to make `counter` count to `3`, but `counter.increment` loses its `this` when it's passed as a callback, so `counter.count` stays at `0`.

Fix **only the line that calls `repeatAction`**, using either an arrow wrapper or `bind`, so the program prints `3`. Keep `increment` using `this.count`.

```js starter
function repeatAction(times, action) {
  for (let i = 0; i < times; i++) {
    action();
  }
}

const counter = {
  count: 0,
  increment() {
    this.count++;
  },
};

repeatAction(3, counter.increment); // ❌ fix this line

console.log(counter.count); // should print 3
```

```js solution
function repeatAction(times, action) {
  for (let i = 0; i < times; i++) {
    action();
  }
}

const counter = {
  count: 0,
  increment() {
    this.count++;
  },
};

repeatAction(3, () => counter.increment());

console.log(counter.count); // should print 3
```

```js tests
test("counter.count is 3 after your code runs", () => {
  expect(counter.count).toBe(3);
});
test("prints 3", () => {
  expect($logs).toContain("3");
});
test("increment still uses this.count", () => {
  expect(String(counter.increment)).toMatch(/this\.count/);
  const before = counter.count;
  counter.increment();
  expect(counter.count).toBe(before + 1);
});
test("no longer passes counter.increment on its own", () => {
  expect($code).not.toMatch(/repeatAction\(\s*3\s*,\s*counter\.increment\s*\)/);
});
```

hint: `counter.increment` (without parentheses) passes the function alone — `repeatAction` then calls it plainly.
hint: Option 1: pass an arrow that calls the method properly: `() => counter.increment()`.
hint: Option 2: pass a bound copy: `counter.increment.bind(counter)`.
:::

## Recap

:::summary
- `this` is decided by **how a function is called** (its call site), not where it's written — except in arrow functions.
- Method call `obj.fn()` → `this` is the object before the dot. Plain call `fn()` → `this` is `undefined` in strict mode (modules, classes) or the global object in sloppy scripts.
- Passing a method as a callback, like `setTimeout(obj.fn, 100)`, loses `this`: only the function is passed, not its object.
- Arrow functions have no `this` of their own; they use the `this` of the surrounding code. Use them for callbacks inside methods, and as wrappers: `setTimeout(() => obj.fn(), 100)`.
- `fn.bind(obj)` returns a new function with `this` permanently set to `obj`, and can pre-fill arguments: `const save = editor.save.bind(editor);`
- `fn.call(obj, a, b)` and `fn.apply(obj, [a, b])` run the function right away with `this` set to `obj` — **c**all takes **c**ommas, **a**pply takes an **a**rray.
- `new Fn()` creates a new object, runs `Fn` with `this` set to it, and returns the object.
- Priority when rules compete: `new` → `call`/`apply`/`bind` → method call → plain call. Arrow functions ignore all of them.
:::

:::glossary
- **this**: A special keyword inside a function that refers to the object the function was called on, decided each time the function is called.
- **Call site**: The place in the code where a function is called; it decides what `this` will be.
- **bind**: A method of every function that returns a new function with `this` (and optionally some arguments) permanently fixed.
- **call / apply**: Methods of every function that run it immediately with a chosen `this`; `call` takes the arguments separated by commas, `apply` takes them in an array.
- **Constructor function**: A regular function meant to be called with `new`, which builds and returns a new object.
- **Partial application**: Creating a more specific function by pre-filling some of another function's arguments, for example with `bind`.
:::

Next up: [Classes: blueprints for objects](lesson:classes) — build many objects from one blueprint, with `class`, `constructor` and `new`, and see the `this` rules at work.
