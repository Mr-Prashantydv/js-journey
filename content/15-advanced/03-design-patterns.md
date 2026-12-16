---
id: design-patterns
title: Design Patterns in JavaScript
subtitle: Proven recipes for organizing your code
minutes: 25
---

Architects don't invent a new kind of staircase for every house — they reuse designs that are known to work. Programmers do the same thing. Over the years, developers kept running into the same problems: *"How do I keep this data private?"*, *"How do I tell many parts of my app that something just happened?"*, *"How do I avoid a giant `switch` statement?"* The best answers were given names and became **design patterns**. Learning them makes your code cleaner — and helps you recognize what's going on inside libraries like React, Redux and Node.js.

:::goals
- Understand what a design pattern is and why developers give them names
- Hide private data with the **module pattern** (closures + IIFE)
- Create objects with **factory functions**, and share one object with a **singleton**
- Build a tiny event emitter with the **observer** (pub/sub) pattern
- Replace a long `switch` with the **strategy** pattern
:::

## What is a design pattern?

A **design pattern** is a named, proven solution to a problem that comes up again and again in programming. It's not a piece of code you copy and paste — it's a **recipe** you adapt to your situation.

:::analogy
Think of cooking. "Make a roux" (melt butter, stir in flour) is a technique cooks use in hundreds of different dishes. Nobody calls it "the butter-flour thing I do for sauces" — it has a name, so cooks can talk about it in one word.

Design patterns are the same: a name for a technique. When a developer says *"let's use an observer here"*, the whole team instantly knows the plan.
:::

Here are the five patterns in this lesson and the problem each one solves:

| Problem | Pattern |
| --- | --- |
| "I want private data that outside code can't touch." | Module pattern |
| "I need to create many similar objects." | Factory function |
| "There must be exactly **one** of this object in the whole app." | Singleton |
| "Many parts of the app must react when something happens." | Observer (pub/sub) |
| "I need to pick one of several ways of doing something." | Strategy |

You already know every building block these patterns use: functions, closures, objects, classes and callbacks. Patterns are smart ways of putting them together.

## The module pattern: keeping things private

Global variables are risky: any code anywhere can change them by accident. The **module pattern** wraps your data and functions inside a function, so the variables become private, and only returns the parts you *want* others to use.

It uses an **IIFE** — an **I**mmediately **I**nvoked **F**unction **E**xpression. That's a function that is created and called in the same moment:

```js run
(() => {
  const secret = "only visible in here";
  console.log("This runs right away!"); // This runs right away!
})();
```

The first pair of parentheses wraps the function; the `()` at the end calls it immediately. Now, a real module:

```js run
const scoreKeeper = (() => {
  let score = 0; // private: no one outside can reach this

  function addPoints(points) {
    score += points;
  }

  function getScore() {
    return score;
  }

  return { addPoints, getScore }; // the public parts
})();

scoreKeeper.addPoints(10);
scoreKeeper.addPoints(5);
console.log(scoreKeeper.getScore()); // 15
console.log(scoreKeeper.score); // undefined — score is private!
```

The IIFE runs once, creates the private `score` variable, and returns an object with two functions. Those functions keep access to `score` through a **closure** (remember [Closures](lesson:closures)?), but nobody else can see it. The only way to change the score is through `addPoints` — so it can never be set to something silly like `"banana"`.

:::note Modern JavaScript has real modules
Today, every JavaScript file can be its own module with `import` and `export` (you'll learn them in [Modules](lesson:modules)). Variables in a module file are private by default — which does the same job as the IIFE trick. You'll still see the module pattern a lot in older code and libraries (jQuery was built this way), and the *idea* — "hide the details, expose a small public interface" — is used everywhere.
:::

:::quiz
What does the last line print?

```js
const wallet = (() => {
  let coins = 3;
  return {
    spend() { coins--; },
    count() { return coins; }
  };
})();

wallet.spend();
wallet.coins = 100;
console.log(wallet.count());
```

- [ ] 100
- [x] 2
- [ ] 3
- [ ] undefined
---
`wallet.coins = 100` just adds a brand-new property called `coins` to the returned object. It has nothing to do with the **private** `coins` variable inside the closure, which `spend()` reduced from 3 to 2. `count()` reads the private variable, so it prints `2`.
:::

## Factory functions: object makers

A **factory function** is a plain function that creates and returns a new object. It's like a class, but without `new` and without `this`:

```js run
function createBankAccount(owner) {
  let balance = 0; // private, thanks to the closure

  return {
    owner,
    deposit(amount) {
      if (amount <= 0) throw new Error("Deposit must be positive");
      balance += amount;
    },
    getBalance() {
      return balance;
    }
  };
}

const mayaAccount = createBankAccount("Maya");
const leoAccount = createBankAccount("Leo");

mayaAccount.deposit(100);
leoAccount.deposit(30);

console.log(mayaAccount.getBalance()); // 100
console.log(leoAccount.getBalance()); // 30
console.log(mayaAccount.balance); // undefined
```

Every call to `createBankAccount` runs the function again, so each account gets its **own** private `balance`. Mixing two accounts up is impossible.

**Factory or class?** Both are fine, and both are common:

| Factory function | Class |
| --- | --- |
| Called normally: `createUser()` | Needs `new`: `new User()` |
| Privacy through closures | Privacy through `#private` fields |
| No `this` — methods can be passed around safely as callbacks | Methods can "lose" `this` when passed as callbacks |
| Each object gets its own copy of the methods | Methods are shared on the prototype (uses a little less memory) |

:::realworld
You use factories all the time: `document.createElement("div")` is a factory, and so is `Object.create()`. Many libraries expose factories as their main entry point: **Express** apps start with `const app = express();`, and **Redux** stores are made with `configureStore()` (or the older `createStore()`).
:::

:::mistake Forgetting to return the object
A factory that builds an object but never returns it gives you `undefined`:

```js run
function createPlayer(name) {
  const player = { name, score: 0 };
  // ❌ forgot: return player;
}

console.log(createPlayer("Ana")); // undefined
```

Fix: always end the factory with `return` (or use an arrow function that returns an object literal: `const createPlayer = (name) => ({ name, score: 0 });`).
:::

## The singleton: exactly one

Some things should exist **only once** in your whole app: the app's settings, the connection to a database, a logger, the shopping cart. A **singleton** is an object that is created at most once; everyone who asks for it gets the **same** instance.

In JavaScript, the simplest singleton is a single object (or a module like `scoreKeeper` above). But if creating it is expensive, you can create it lazily — only the first time someone asks:

```js run
class Settings {
  static #instance = null;

  static getInstance() {
    if (Settings.#instance === null) {
      console.log("Creating settings (only happens once)");
      Settings.#instance = new Settings();
    }
    return Settings.#instance;
  }

  constructor() {
    this.theme = "light";
  }
}

const settingsA = Settings.getInstance(); // Creating settings (only happens once)
const settingsB = Settings.getInstance();

settingsA.theme = "dark";
console.log(settingsB.theme); // dark
console.log(settingsA === settingsB); // true — it's the same object
```

The private static field `#instance` remembers the one and only object. The first call to `getInstance()` creates it; every later call returns the same one. (Nothing stops someone from writing `new Settings()` directly, so the team agrees to always go through `getInstance()`. A single plain object or module, like `scoreKeeper`, doesn't have this loophole.)

:::warning Use singletons sparingly
A singleton is a polite global variable: any part of the app can read *and change* it, which can lead to the same "who changed this?!" bugs as globals. They also make testing harder, because tests share the same object. Use one only when "exactly one" is truly part of the problem.
:::

## The observer pattern: a tiny event emitter

Imagine a chat app. When a new message arrives, *lots* of things must happen: show the message, update the unread badge, play a sound, maybe show a notification. If the "new message" code had to call each of those directly, it would need to know about every part of the app — and you'd edit it every time a new feature is added.

The **observer pattern** flips this around. Parts of the app **subscribe** to an event ("tell me when a message arrives"). When the event happens, the code just **announces** it, and every subscriber gets called. You know this already — it's exactly how `addEventListener` works!

:::analogy
It's like subscribing to a YouTube channel. The creator doesn't send each video to people one by one; they just publish it, and YouTube notifies **every subscriber**. You can subscribe or unsubscribe at any time, and the creator never needs to know who you are.
:::

This pattern is also called **pub/sub** (short for *publish/subscribe*). Let's build a tiny **event emitter** — an object that lets you subscribe to named events (`on`), unsubscribe (`off`), and announce them (`emit`):

```js run
function createEmitter() {
  const listeners = {}; // { eventName: [callback, callback, ...] }

  return {
    on(eventName, callback) {
      if (!listeners[eventName]) listeners[eventName] = [];
      listeners[eventName].push(callback);
    },
    off(eventName, callback) {
      if (!listeners[eventName]) return;
      listeners[eventName] = listeners[eventName].filter((fn) => fn !== callback);
    },
    emit(eventName, data) {
      const callbacks = listeners[eventName] ?? [];
      callbacks.forEach((callback) => callback(data));
    }
  };
}

const chat = createEmitter();
const playSound = () => console.log("🔔 Ding!");

chat.on("message", (text) => console.log(`New message: ${text}`));
chat.on("message", playSound);

chat.emit("message", "Hi there");
// New message: Hi there
// 🔔 Ding!

chat.off("message", playSound); // mute
chat.emit("message", "Are you there?");
// New message: Are you there?
```

The emitter keeps one array of callbacks per event name. `emit` calls them in the order they subscribed. `off` uses `filter` to remove one specific callback — which is why you need a **named** function (like `playSound`) to unsubscribe later.

Here's the pattern on a real page: a cart that announces "item added", and two independent parts of the page that react to it.

```html run
<p>🛒 Items in cart: <strong id="badge">0</strong></p>
<p id="total">Total: $0</p>
<button id="add-mug">Add mug ($12)</button>
<button id="add-lamp">Add lamp ($40)</button>

<script>
  function createEmitter() {
    const listeners = {};
    return {
      on(eventName, callback) {
        if (!listeners[eventName]) listeners[eventName] = [];
        listeners[eventName].push(callback);
      },
      emit(eventName, data) {
        (listeners[eventName] ?? []).forEach((callback) => callback(data));
      }
    };
  }

  const cartEvents = createEmitter();
  const cart = [];

  // Two subscribers that don't know about each other
  cartEvents.on("itemAdded", () => {
    document.querySelector("#badge").textContent = cart.length;
  });
  cartEvents.on("itemAdded", (item) => {
    const total = cart.reduce((sum, product) => sum + product.price, 0);
    document.querySelector("#total").textContent = `Total: $${total} (last added: ${item.name})`;
  });

  function addToCart(item) {
    cart.push(item);
    cartEvents.emit("itemAdded", item); // announce it — that's all
  }

  document.querySelector("#add-mug").addEventListener("click", () => addToCart({ name: "Mug", price: 12 }));
  document.querySelector("#add-lamp").addEventListener("click", () => addToCart({ name: "Lamp", price: 40 }));
</script>
```

:::realworld
- **DOM events** are the observer pattern: `button.addEventListener("click", ...)` subscribes.
- **Node.js** has a built-in `EventEmitter` class with `on`, `off`, `once` and `emit`. Web servers, file streams and sockets all use it: `server.on("request", ...)`.
- **Redux** stores have `store.subscribe(listener)`, and **Vue**'s reactivity notifies components when data changes.
:::

:::quiz
What does this print?

```js
const emitter = createEmitter(); // the emitter from above
emitter.on("save", () => console.log("A"));
emitter.on("load", () => console.log("B"));
emitter.on("save", () => console.log("C"));
emitter.emit("save");
```

- [ ] A, B, C
- [x] A, C
- [ ] C, A
- [ ] Nothing — the listeners were added before emit
---
Only listeners subscribed to `"save"` run, and they run in the order they subscribed: first `A`, then `C`. The `"load"` listener is ignored because nobody emitted `"load"`. Subscribing first and emitting later is exactly how it's meant to be used.
:::

## The strategy pattern: swap the algorithm

Here's a function that calculates shipping costs. It works... but every new shipping method makes the `switch` longer:

```js
function calculateShipping(method, weight) {
  switch (method) {
    case "standard":
      return 5 + weight * 0.5;
    case "express":
      return 15 + weight;
    case "pickup":
      return 0;
    // ...and 10 more cases next year
  }
}
```

The **strategy pattern** puts each way of doing the job (each *strategy*) into its own function, and stores them in an object. Then you pick the right one by name:

```js run
const shippingStrategies = {
  standard: (weight) => 5 + weight * 0.5,
  express: (weight) => 15 + weight,
  pickup: () => 0
};

function calculateShipping(method, weight) {
  const strategy = shippingStrategies[method];
  if (!strategy) {
    throw new Error(`Unknown shipping method: ${method}`);
  }
  return strategy(weight);
}

console.log(calculateShipping("standard", 4)); // 7
console.log(calculateShipping("express", 4)); // 19
console.log(calculateShipping("pickup", 4)); // 0

// Adding a new method is one line — no editing calculateShipping!
shippingStrategies.drone = (weight) => 25 + weight * 2;
console.log(calculateShipping("drone", 4)); // 33
```

Why it's better:

- Each strategy is a tiny, separate function that's easy to read and test.
- Adding a method means adding one entry — the main function never changes.
- You can even build the list of options from the object: `Object.keys(shippingStrategies)` gives you the menu for a dropdown.

You've used strategies before without the name: `array.sort(compareFn)` lets *you* choose the comparing strategy.

:::mistake Forgetting the "unknown strategy" case
If someone asks for a strategy that doesn't exist, `shippingStrategies[method]` is `undefined`, and calling it crashes with a confusing message:

```js run error
const strategies = { standard: (weight) => 5 + weight * 0.5 };
const strategy = strategies["superfast"];
strategy(4); // ❌ TypeError: strategy is not a function
```

Fix: check for `undefined` first, and either throw a clear error (as in `calculateShipping` above) or fall back to a default strategy.
:::

:::quiz
A music app has many parts that must update when the current song changes: the player bar, the lyrics panel and the "recently played" list. Which pattern fits best?

- [ ] Singleton
- [ ] Strategy
- [x] Observer (event emitter)
- [ ] Factory function
---
"Many parts must react when something happens" is the observer pattern's job: the player emits a `"songChanged"` event, and each panel subscribes to it. A singleton gives you one shared object, strategy picks one of several algorithms, and a factory creates objects — none of those is about notifying many listeners.
:::

## Practice time

Time to use the patterns yourself. Each exercise is a small piece you'd find in a real app.

:::exercise A private counter factory
Write a factory function `createCounter(start)` that returns a counter object. If no `start` is given, use `0`.

The returned object must have **exactly four methods** and nothing else:
- `increment()` — adds 1
- `decrement()` — subtracts 1
- `reset()` — goes back to the `start` value
- `getValue()` — returns the current value

The current value must be **private** (stored in a variable inside the factory, not as a property of the object).

Example:
```js
const likes = createCounter(10);
likes.increment();
likes.increment();
likes.getValue(); // 12
likes.reset();
likes.getValue(); // 10
```

```js starter
function createCounter(start = 0) {
  // your code here
}
```

```js solution
function createCounter(start = 0) {
  let value = start;

  return {
    increment() {
      value++;
    },
    decrement() {
      value--;
    },
    reset() {
      value = start;
    },
    getValue() {
      return value;
    }
  };
}
```

```js tests
test("increment and decrement change the value", () => {
  const counter = createCounter(10);
  counter.increment();
  counter.increment();
  counter.decrement();
  expect(counter.getValue()).toBe(11);
});
test("starts at 0 when no start value is given", () => {
  expect(createCounter().getValue()).toBe(0);
});
test("reset() goes back to the start value", () => {
  const counter = createCounter(5);
  counter.increment();
  counter.reset();
  expect(counter.getValue()).toBe(5);
});
test("each counter has its own separate value", () => {
  const likes = createCounter();
  const views = createCounter();
  likes.increment();
  expect(likes.getValue()).toBe(1);
  expect(views.getValue()).toBe(0);
});
test("the object only has the four methods (the value stays private)", () => {
  expect(Object.keys(createCounter()).sort()).toEqual(["decrement", "getValue", "increment", "reset"]);
});
```

hint: Inside the factory, create a variable with `let value = start;`. The methods will "remember" it thanks to closures.
hint: Return an object literal with the four methods: `return { increment() { value++; }, ... };`
hint: `reset()` sets `value = start;` — `start` is remembered too, because it's a parameter of the factory.
:::

:::exercise Build an event emitter
Write a factory function `createEmitter()` that returns an object with three methods:

- `on(eventName, callback)` — subscribes `callback` to the event.
- `off(eventName, callback)` — unsubscribes that exact callback.
- `emit(eventName, data)` — calls every callback subscribed to `eventName`, in the order they subscribed, passing `data` to each. Emitting an event with no subscribers does nothing (no error).

Example:
```js
const shop = createEmitter();
shop.on("sale", (item) => console.log(`Sold: ${item}`));
shop.emit("sale", "Lamp"); // Sold: Lamp
```

```js starter
function createEmitter() {
  // your code here
}
```

```js solution
function createEmitter() {
  const listeners = {};

  return {
    on(eventName, callback) {
      if (!listeners[eventName]) listeners[eventName] = [];
      listeners[eventName].push(callback);
    },
    off(eventName, callback) {
      if (!listeners[eventName]) return;
      listeners[eventName] = listeners[eventName].filter((fn) => fn !== callback);
    },
    emit(eventName, data) {
      const callbacks = listeners[eventName] ?? [];
      callbacks.forEach((callback) => callback(data));
    }
  };
}
```

```js tests
test("emit calls a subscribed callback with the data", () => {
  const shop = createEmitter();
  const received = [];
  shop.on("sale", (item) => received.push(item));
  shop.emit("sale", "Lamp");
  expect(received).toEqual(["Lamp"]);
});
test("calls all subscribers in the order they subscribed", () => {
  const shop = createEmitter();
  const order = [];
  shop.on("sale", () => order.push("first"));
  shop.on("sale", () => order.push("second"));
  shop.emit("sale");
  expect(order).toEqual(["first", "second"]);
});
test("only calls subscribers of the emitted event", () => {
  const shop = createEmitter();
  const order = [];
  shop.on("sale", () => order.push("sale"));
  shop.on("refund", () => order.push("refund"));
  shop.emit("refund");
  expect(order).toEqual(["refund"]);
});
test("emitting an event with no subscribers does nothing", () => {
  const shop = createEmitter();
  expect(() => shop.emit("nobody-listens", 1)).not.toThrow();
});
test("off removes only that callback", () => {
  const shop = createEmitter();
  const order = [];
  const logA = () => order.push("A");
  const logB = () => order.push("B");
  shop.on("sale", logA);
  shop.on("sale", logB);
  shop.off("sale", logA);
  shop.emit("sale");
  expect(order).toEqual(["B"]);
});
```

hint: Keep a private object like `const listeners = {};` where each key is an event name and each value is an array of callbacks.
hint: In `on`, create the array if it doesn't exist yet, then `push` the callback. In `emit`, use `listeners[eventName] ?? []` so a missing event gives an empty array.
hint: In `off`, replace the array with a filtered copy: `listeners[eventName].filter((fn) => fn !== callback)`.
:::

:::exercise Replace the switch with strategies
The `getDiscountedTotal(customerType, total)` function uses a `switch`. Refactor it with the **strategy pattern**:

1. Create an object called `discountStrategies` whose keys are the customer types and whose values are functions taking a `total` and returning the discounted total:
   - `"regular"` → no discount
   - `"member"` → 10% off
   - `"vip"` → 20% off
   - `"employee"` → 50% off
2. Rewrite `getDiscountedTotal(customerType, total)` to look up the right strategy and call it. For an **unknown** customer type, return `total` unchanged.
3. Don't use `switch` anymore.

Examples: `getDiscountedTotal("vip", 50)` → `40`, `getDiscountedTotal("alien", 50)` → `50`.

```js starter
function getDiscountedTotal(customerType, total) {
  switch (customerType) {
    case "member":
      return total * 0.9;
    case "vip":
      return total * 0.8;
    case "employee":
      return total * 0.5;
    default:
      return total;
  }
}
```

```js solution
const discountStrategies = {
  regular: (total) => total,
  member: (total) => total * 0.9,
  vip: (total) => total * 0.8,
  employee: (total) => total * 0.5
};

function getDiscountedTotal(customerType, total) {
  const strategy = discountStrategies[customerType];
  if (!strategy) return total;
  return strategy(total);
}
```

```js tests
test("discountStrategies has a function for each customer type", () => {
  expect(typeof discountStrategies.regular).toBe("function");
  expect(typeof discountStrategies.member).toBe("function");
  expect(typeof discountStrategies.vip).toBe("function");
  expect(typeof discountStrategies.employee).toBe("function");
});
test("each strategy calculates the right total", () => {
  expect(discountStrategies.regular(100)).toBeCloseTo(100);
  expect(discountStrategies.member(100)).toBeCloseTo(90);
  expect(discountStrategies.vip(100)).toBeCloseTo(80);
  expect(discountStrategies.employee(100)).toBeCloseTo(50);
});
test("getDiscountedTotal('vip', 50) returns 40", () => {
  expect(getDiscountedTotal("vip", 50)).toBeCloseTo(40);
});
test("an unknown customer type gets no discount", () => {
  expect(getDiscountedTotal("alien", 50)).toBe(50);
});
test("doesn't use switch anymore", () => {
  expect($code).not.toMatch(/switch\s*\(/);
});
```

hint: Each strategy is a small arrow function: `member: (total) => total * 0.9`.
hint: In `getDiscountedTotal`, get the function with `discountStrategies[customerType]` (bracket notation, because the key is in a variable).
hint: If the lookup gives `undefined`, `return total;` — otherwise `return strategy(total);`.
:::

## Recap

:::summary
- A **design pattern** is a named, reusable solution to a common programming problem — a recipe, not copy-paste code.
- **Module pattern**: an IIFE `(() => { ... })()` creates private variables and returns only the public functions; closures keep the private data alive.
- **Factory function**: a normal function that builds and returns a new object, e.g. `createBankAccount(owner)`; closures give each object its own private data.
- **Singleton**: exactly one shared instance (e.g. app settings) — use sparingly, it behaves like a global.
- **Observer / pub-sub**: subscribers register callbacks with `on(event, fn)`; `emit(event, data)` calls them all. DOM events and Node's `EventEmitter` work this way.
- **Strategy**: store interchangeable functions in an object (`{ standard: fn, express: fn }`) and pick one by name instead of writing a long `switch`.
:::

:::glossary
- **Design pattern**: A well-known, named solution to a problem that often comes up when writing programs.
- **IIFE**: An Immediately Invoked Function Expression — a function that is created and called right away: `(() => { ... })();`
- **Factory function**: A function that creates and returns a new object each time it's called.
- **Singleton**: An object that exists only once in an app; everyone who asks for it gets the same one.
- **Observer pattern (pub/sub)**: A design where listeners subscribe to an event and are all notified when it happens.
- **Strategy pattern**: A design where several interchangeable functions do the same job in different ways, and one is chosen at run time.
:::

Next up: [Performance Patterns: Debounce, Throttle & Memoize](lesson:debounce-throttle) — make your apps fast and smooth, even when users type, scroll and click like crazy.
