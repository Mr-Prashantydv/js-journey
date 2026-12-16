---
id: symbols-proxy-reflect
title: Symbols, Proxy & Reflect
subtitle: Unique keys, and objects with a bodyguard
minutes: 25
---

In **Vue**, one of the most popular front-end frameworks, you write `state.count++` — and the number on the screen updates **by itself**. No `textContent`, no `render()` call. How can a plain assignment run extra code? The answer is a **Proxy**: a wrapper that can intercept every property you read or write. In this lesson you'll learn three advanced tools that libraries and frameworks are built on: **Symbols** (truly unique keys), **Proxy** (intercepting what happens to an object) and **Reflect** (the normal behavior, packaged as functions).

:::goals
- Create symbols and use them as unique object keys
- Recognize well-known symbols like `Symbol.iterator` and `Symbol.toPrimitive`
- Wrap objects in a `Proxy` with `get`, `set` and `has` traps
- Use `Reflect` to do the default behavior inside traps
- Build validation, default values and logging with proxies — and see how Vue's reactivity works
:::

## Symbols: one-of-a-kind values

Back in [Data Types](lesson:data-types) you saw that `symbol` is one of JavaScript's primitive types. Now let's use it. You create a symbol by calling `Symbol()`, optionally with a description:

```js run
const id1 = Symbol("id");
const id2 = Symbol("id");

console.log(id1); // Symbol(id)
console.log(typeof id1); // symbol
console.log(id1.description); // id
console.log(id1 === id2); // false — every symbol is unique!
```

Every call to `Symbol()` creates a **brand-new value that is not equal to anything else** — even another symbol with the same description. The description is only a label to help you when debugging.

:::analogy
Two people can both be called "Alex" — a name is just a label, and it can repeat. But no two people have the same **fingerprint**. A symbol's description is the name; the symbol itself is the fingerprint. Two symbols named `"id"` are still two different people.
:::

Note that `Symbol` is called **without** `new` (writing `new Symbol()` throws an error), and you can't glue a symbol onto a string with `+` — use `.description` or `String(symbol)` if you need text.

:::tip Symbol.for: one shared symbol
`Symbol.for("app.theme")` looks the symbol up in a global registry: the first call creates it, and every later call with the same key returns the **same** symbol. Use it when different parts of a program must agree on one symbol. `Symbol.for("app.theme") === Symbol.for("app.theme")` is `true`.
:::

## Symbols as object keys

Symbols are mostly used as **property keys**. Because a symbol is unique, a symbol key can **never clash** with any other property — not yours, not a library's.

```js run
const internalId = Symbol("internalId");

const user = {
  name: "Maya",
  [internalId]: 4821 // a computed key: use the symbol itself as the key
};

console.log(user[internalId]); // 4821
console.log(user); // { name: "Maya", [Symbol(internalId)]: 4821 }

// Symbol keys are skipped by the "normal" tools:
console.log(Object.keys(user)); // ["name"]
console.log(JSON.stringify(user)); // {"name":"Maya"}
for (const key in user) {
  console.log(key); // name
}
```

Symbol-keyed properties are **hidden from everyday code**: `Object.keys`, `for...in` and `JSON.stringify` don't see them. That makes symbols perfect for adding extra information ("metadata") to objects without getting in anyone's way.

Imagine a library that needs to mark objects it has already processed. If it used a normal key like `processed`, it might overwrite *your* `processed` property! With a symbol, that can't happen.

:::warning Hidden is not private
Symbol keys are hidden from casual code, but not secret. Anyone can find them with `Object.getOwnPropertySymbols(obj)` or `Reflect.ownKeys(obj)`. For real privacy, use closures or `#private` class fields.
:::

:::quiz
What does the last line print?

```js
const secret = Symbol("secret");
const box = { label: "Tools", [secret]: "hidden key" };
box.color = "red";
console.log(Object.keys(box));
```

- [ ] `["label", "secret", "color"]`
- [x] `["label", "color"]`
- [ ] `["label", Symbol(secret), "color"]`
---
`Object.keys` only lists **string** keys, so the symbol-keyed property is skipped. The value is still there — `box[secret]` gives `"hidden key"` — it just doesn't show up in normal listings.
:::

## Well-known symbols: hooks into the language

JavaScript comes with a set of built-in symbols, called **well-known symbols**, stored as properties of `Symbol`. Each one is a "hook": if your object has a method under that key, JavaScript calls it at a specific moment. You've already used one: `Symbol.iterator` makes `for...of` work (see [Iterators & Generators](lesson:iterators-generators)).

| Well-known symbol | JavaScript calls it when... |
| --- | --- |
| `Symbol.iterator` | you use `for...of`, spread `...` or `Array.from` |
| `Symbol.asyncIterator` | you use `for await...of` |
| `Symbol.toPrimitive` | the object must become a number or a string |
| `Symbol.toStringTag` | `Object.prototype.toString` describes the object |

Here's `Symbol.toPrimitive` in action. It lets an object decide what it turns into. JavaScript passes a **hint** — `"number"`, `"string"` or `"default"` — saying what it wants:

```js run
const price = {
  amount: 9.99,
  currency: "EUR",
  [Symbol.toPrimitive](hint) {
    if (hint === "number") return this.amount;
    return `${this.amount} ${this.currency}`;
  }
};

console.log(price * 2); // 19.98
console.log(`Total: ${price}`); // Total: 9.99 EUR
console.log(String(price)); // 9.99 EUR
```

Math like `price * 2` asks for a number; a template literal asks for a string. Without the symbol method, the template literal would print the unhelpful `[object Object]`.

## Proxy: an object with a bodyguard

A **Proxy** wraps an object (the **target**) and lets you intercept the basic things that happen to it: reading a property, writing one, checking it with `in`, deleting it, and more.

```js
const proxy = new Proxy(target, handler);
```

- **target**: the original object that holds the real data.
- **handler**: an object with **traps** — methods named after the operation they intercept (`get`, `set`, ...).
- If the handler has no trap for an operation, it goes straight through to the target as normal.

:::analogy
Think of a famous person and their **personal assistant**. Fans never talk to the celebrity directly — every request goes through the assistant. The assistant can pass the message on, answer by themselves, change it, write it in a log book, or refuse it entirely.

The proxy is the assistant, the target is the celebrity, and the traps are the assistant's rules.
:::

Our first trap, `get`, runs whenever someone **reads** a property. It receives the target and the property name:

```js run
const product = { name: "Lamp", price: 40 };

const loggedProduct = new Proxy(product, {
  get(target, property) {
    console.log(`Someone read "${String(property)}"`);
    return target[property];
  }
});

const productName = loggedProduct.name; // Someone read "name"
console.log(productName); // Lamp
console.log(loggedProduct.price * 2);
// Someone read "price"
// 80
```

The proxy itself stores nothing: it forwards to `product`, the target. (We use `String(property)` because property names can also be symbols, which can't be put into a template literal directly.)

A `get` trap can also **invent** answers. Here's an object that gives a default value for any missing setting:

```js run
const settings = new Proxy({ theme: "dark", fontSize: 0 }, {
  get(target, property) {
    return property in target ? target[property] : "not set";
  }
});

console.log(settings.theme); // dark
console.log(settings.fontSize); // 0
console.log(settings.language); // not set
```

:::quiz
What does this print?

```js
const scores = new Proxy({ ana: 12 }, {
  get(target, player) {
    return target[player] ?? 0;
  }
});
console.log(scores.ana + scores.ben);
```

- [ ] `NaN`
- [x] `12`
- [ ] `undefined`
- [ ] An error, because `ben` doesn't exist
---
Reading `scores.ana` goes through the `get` trap and returns `12`. Reading `scores.ben` also goes through the trap: `target.ben` is `undefined`, so `?? 0` returns `0`. That gives `12 + 0 = 12`. Without the proxy, `12 + undefined` would be `NaN`.
:::

## The set trap: validation

The `set` trap runs whenever someone **writes** a property. It receives the target, the property name and the new value. This is perfect for **validation** — refusing bad data before it gets in:

```js run
const user = new Proxy({}, {
  set(target, property, value) {
    if (property === "age" && (!Number.isInteger(value) || value < 0)) {
      throw new TypeError(`age must be a whole number from 0 up, got ${value}`);
    }
    target[property] = value;
    return true; // tell JavaScript the assignment succeeded
  }
});

user.name = "Leo";
user.age = 30;
console.log(user.name, user.age); // Leo 30

try {
  user.age = "thirty";
} catch (error) {
  console.log(error.message); // age must be a whole number from 0 up, got thirty
}
console.log(user.age); // 30 — the bad value never got in
```

The `set` trap must **return `true`** when the assignment worked. Returning `false` means "this assignment failed", which throws a `TypeError` in strict mode.

Here are the traps you'll use most:

| Trap | Intercepts | Example |
| --- | --- | --- |
| `get(target, property)` | reading | `proxy.name` |
| `set(target, property, value)` | writing | `proxy.name = "Sam"` |
| `has(target, property)` | the `in` operator | `"name" in proxy` |
| `deleteProperty(target, property)` | deleting | `delete proxy.name` |
| `ownKeys(target)` | listing keys | `Object.keys(proxy)` |

For example, a `has` trap can hide "internal" properties that start with an underscore from the `in` operator:

```js run
const account = new Proxy({ owner: "Ana", _pin: 1234 }, {
  has(target, property) {
    if (String(property).startsWith("_")) return false;
    return property in target;
  }
});

console.log("owner" in account); // true
console.log("_pin" in account); // false
```

:::mistake Changing the original object skips the traps
Only operations that go **through the proxy** are intercepted. If code still has the original object, it can change it directly, and your traps never run:

```js run
const rawCart = { items: 0 };
const cart = new Proxy(rawCart, {
  set(target, property, value) {
    console.log(`Setting ${property} to ${value}`);
    target[property] = value;
    return true;
  }
});

cart.items = 1; // Setting items to 1
rawCart.items = 99; // (no message — the proxy was bypassed!)
console.log(cart.items); // 99
```

Fix: create the target inside the function that makes the proxy (like `new Proxy({}, ...)`), and only ever hand out the proxy.
:::

## Reflect: the default behavior, as functions

Inside a trap, you often want to do something extra (log, check, notify) and then let the operation happen **normally**. Writing `target[property] = value` by hand works for simple cases, but JavaScript has a built-in helper object for exactly this: **Reflect**.

`Reflect` has one method for every trap, with the **same name and the same arguments**. Each one performs the normal, default behavior:

| Inside this trap... | ...call this for the normal behavior |
| --- | --- |
| `get(target, property, receiver)` | `Reflect.get(target, property, receiver)` |
| `set(target, property, value, receiver)` | `Reflect.set(target, property, value, receiver)` |
| `has(target, property)` | `Reflect.has(target, property)` |
| `deleteProperty(target, property)` | `Reflect.deleteProperty(target, property)` |

The extra `receiver` argument is the object the operation was really performed on (usually the proxy). Passing it along keeps getters and setters that use `this` working correctly. You don't need to worry about the details: always pass all the arguments through.

```js run
const loggingHandler = {
  get(target, property, receiver) {
    console.log(`GET ${String(property)}`);
    return Reflect.get(target, property, receiver);
  },
  set(target, property, value, receiver) {
    console.log(`SET ${String(property)} = ${value}`);
    return Reflect.set(target, property, value, receiver); // returns true or false
  }
};

const cart = new Proxy({ items: 0 }, loggingHandler);

cart.items = 3; // SET items = 3
cart.items += 1; // GET items, then SET items = 4
console.log(cart.items);
// GET items
// 4
```

Why is `Reflect` nicer than doing it by hand?

- It does **exactly** what JavaScript would have done, including tricky cases (getters, setters, inherited properties).
- `Reflect.set` and `Reflect.deleteProperty` **return** `true` or `false`, which is exactly what the `set` and `deleteProperty` traps must return.
- It also has handy tools outside proxies, like `Reflect.ownKeys(obj)`, which lists **all** keys — strings *and* symbols.

:::quiz
You want to stop anyone from setting a product's `price` to a negative number. Which trap should you use?

- [ ] `get`
- [x] `set`
- [ ] `has`
- [ ] `deleteProperty`
---
Setting a property (`product.price = -5`) is a **write**, so the `set` trap intercepts it. There you can check the value and throw an error, or call `Reflect.set(...)` to let valid values through. `get` only sees reads, `has` only sees the `in` operator, and `deleteProperty` only sees `delete`.
:::

## In the real world: reactivity

Now for the magic from the start of the lesson. Put a `set` trap together with a render function, and changing data **automatically** updates the page. Click the buttons — the click handlers only change `state`; they never touch the page:

```html run
<h2 id="display"></h2>
<button id="plus">+1</button>
<button id="rename">Switch name</button>

<script>
  function reactive(target, onChange) {
    return new Proxy(target, {
      set(obj, property, value, receiver) {
        const ok = Reflect.set(obj, property, value, receiver);
        onChange(); // something changed → tell the app
        return ok;
      }
    });
  }

  const state = reactive({ name: "Maya", count: 0 }, render);

  function render() {
    document.querySelector("#display").textContent = `${state.name} clicked ${state.count} times`;
  }
  render();

  // Just change the data. The page updates itself!
  document.querySelector("#plus").addEventListener("click", () => {
    state.count++;
  });
  document.querySelector("#rename").addEventListener("click", () => {
    state.name = state.name === "Maya" ? "Leo" : "Maya";
  });
</script>
```

This is a tiny version of what **Vue 3** does with its `reactive()` function. Vue's real version also uses a `get` trap to track *which* parts of the page read *which* properties, so it only updates the parts that need it.

:::realworld
- **Vue 3**, **MobX** and **Solid** use proxies to make data "reactive" — changing it updates the screen.
- **Immer** (used inside Redux Toolkit) hands you a proxy "draft": you write normal mutating code, and Immer records the changes to produce a new immutable copy.
- Validation and form libraries, API clients and testing tools ("mocks" that record every call) use proxies too.
- **React** marks every element it creates with a special symbol (made with `Symbol.for`). Data that arrives as JSON can't contain symbols, so React can tell real elements from fake look-alike data — a small security protection.
:::

:::warning Use proxies for tools, not everyday objects
Proxies are powerful but come with costs: every intercepted operation runs extra code (slower than a plain object), and "invisible" behavior can confuse other developers who don't know a proxy is involved. Reach for them when building tools and libraries — validation layers, reactive state, logging — not for ordinary data.
:::

## Practice time

Let's build some objects with superpowers!

:::exercise Hidden tags with a symbol
An online shop wants to tag products (like `"sale"` or `"new"`) without the tag showing up in `Object.keys` or in the JSON sent to the server. A symbol `TAG` is already created for you.

1. Write `tagItem(item, tag)`: store `tag` on `item` under the `TAG` symbol key, then return `item`.
2. Write `getTag(item)`: return the tag stored under `TAG` (or `undefined` if there is none).

Example:
```js
const lamp = tagItem({ name: "Lamp" }, "sale");
getTag(lamp); // "sale"
Object.keys(lamp); // ["name"]
```

```js starter
const TAG = Symbol("tag");

function tagItem(item, tag) {
  // your code here
}

function getTag(item) {
  // your code here
}
```

```js solution
const TAG = Symbol("tag");

function tagItem(item, tag) {
  item[TAG] = tag;
  return item;
}

function getTag(item) {
  return item[TAG];
}
```

```js tests
test("getTag returns the tag stored by tagItem", () => {
  const lamp = tagItem({ name: "Lamp" }, "sale");
  expect(getTag(lamp)).toBe("sale");
});
test("tagItem returns the same item", () => {
  const mug = { name: "Mug" };
  expect(tagItem(mug, "new")).toBe(mug);
});
test("the tag is stored under the TAG symbol", () => {
  const mug = tagItem({ name: "Mug" }, "new");
  expect(mug[TAG]).toBe("new");
});
test("the tag doesn't appear in Object.keys or JSON", () => {
  const lamp = tagItem({ name: "Lamp" }, "sale");
  expect(Object.keys(lamp)).toEqual(["name"]);
  expect(JSON.stringify(lamp)).toBe('{"name":"Lamp"}');
});
test("getTag returns undefined for an untagged item", () => {
  expect(getTag({ name: "Rug" })).toBeUndefined();
});
```

hint: Use the symbol with **bracket** notation: `item[TAG]` (not `item.TAG`, which would create a normal key called "TAG").
hint: `tagItem` needs two lines: `item[TAG] = tag;` and `return item;`
hint: `getTag` is one line: `return item[TAG];`
:::

:::exercise Default values with a get trap
Write `withDefault(target, defaultValue)`. It returns a **Proxy** around `target`:

- Reading a property that **exists** on the target returns its real value — even if that value is `0`, `""` or `false`.
- Reading a property that **doesn't exist** returns `defaultValue`.

Example:
```js
const stock = withDefault({ mugs: 4, lamps: 0 }, 0);
stock.mugs; // 4
stock.lamps; // 0
stock.chairs; // 0 (missing → default)
```

```js starter
function withDefault(target, defaultValue) {
  // return a new Proxy with a get trap
}
```

```js solution
function withDefault(target, defaultValue) {
  return new Proxy(target, {
    get(obj, property, receiver) {
      if (property in obj) {
        return Reflect.get(obj, property, receiver);
      }
      return defaultValue;
    }
  });
}
```

```js tests
test("existing properties return their real values", () => {
  const stock = withDefault({ mugs: 4 }, 0);
  expect(stock.mugs).toBe(4);
});
test("missing properties return the default value", () => {
  const stock = withDefault({ mugs: 4 }, 0);
  expect(stock.chairs).toBe(0);
  const labels = withDefault({}, "unknown");
  expect(labels.color).toBe("unknown");
});
test("falsy real values (0, '', false) are kept, not replaced", () => {
  const data = withDefault({ lamps: 0, note: "", active: false }, 99);
  expect(data.lamps).toBe(0);
  expect(data.note).toBe("");
  expect(data.active).toBe(false);
});
test("properties added later are read normally", () => {
  const stock = withDefault({}, 0);
  stock.rugs = 7;
  expect(stock.rugs).toBe(7);
});
test("uses a Proxy", () => {
  expect($code).toMatch(/new\s+Proxy/);
});
```

hint: Return `new Proxy(target, { get(obj, property) { ... } })`.
hint: Use the `in` operator to check whether the property exists: `property in obj`. Don't use `obj[property] || defaultValue` — that would replace `0` and `""`.
hint: If it exists, return `obj[property]` (or `Reflect.get(obj, property)`); otherwise return `defaultValue`.
:::

:::exercise A validating user
Write `createUser()`. It returns a **Proxy** around a new empty object, with a `set` trap that validates two properties:

- `age` must be a whole number from `0` to `150`. Otherwise, throw a `TypeError`.
- `email` must be a string that contains `"@"`. Otherwise, throw a `TypeError`.
- Any other property is stored normally.

When a value is valid, store it and **return `true`** from the trap.

Example:
```js
const user = createUser();
user.name = "Ana"; // fine
user.age = 34; // fine
user.age = -3; // ❌ throws a TypeError
user.email = "ana.example.com"; // ❌ throws a TypeError (no @)
```

```js starter
function createUser() {
  // return a new Proxy around {} with a set trap
}
```

```js solution
function createUser() {
  return new Proxy({}, {
    set(target, property, value, receiver) {
      if (property === "age" && !(Number.isInteger(value) && value >= 0 && value <= 150)) {
        throw new TypeError("age must be a whole number from 0 to 150");
      }
      if (property === "email" && !(typeof value === "string" && value.includes("@"))) {
        throw new TypeError("email must contain @");
      }
      return Reflect.set(target, property, value, receiver);
    }
  });
}
```

```js tests
test("valid values are stored", () => {
  const user = createUser();
  user.name = "Ana";
  user.age = 34;
  user.email = "ana@example.com";
  expect(user.name).toBe("Ana");
  expect(user.age).toBe(34);
  expect(user.email).toBe("ana@example.com");
});
test("an invalid age throws a TypeError", () => {
  const user = createUser();
  expect(() => { user.age = -3; }).toThrow(TypeError);
  expect(() => { user.age = 2.5; }).toThrow(TypeError);
  expect(() => { user.age = "34"; }).toThrow(TypeError);
  expect(() => { user.age = 200; }).toThrow(TypeError);
});
test("an email without @ throws a TypeError", () => {
  const user = createUser();
  expect(() => { user.email = "ana.example.com"; }).toThrow(TypeError);
});
test("a rejected value doesn't replace the old one", () => {
  const user = createUser();
  user.age = 20;
  try { user.age = -1; } catch (error) { /* expected */ }
  expect(user.age).toBe(20);
});
test("the set trap reports success by returning true", () => {
  const user = createUser();
  expect(Reflect.set(user, "city", "Oslo")).toBe(true);
});
```

hint: Start with `return new Proxy({}, { set(target, property, value) { ... } });`
hint: For age: `if (property === "age" && !(Number.isInteger(value) && value >= 0 && value <= 150)) { throw new TypeError("..."); }` — do the same idea for email with `typeof value === "string" && value.includes("@")`.
hint: At the end of the trap, store the value and return `true` — `return Reflect.set(target, property, value);` does both.
:::

## Recap

:::summary
- `Symbol("label")` creates a unique value: two symbols are never equal, even with the same description. Read the label with `.description`.
- Symbols as keys (`{ [mySymbol]: value }`) never clash with other keys and are skipped by `Object.keys`, `for...in` and `JSON.stringify` — hidden, but not private.
- **Well-known symbols** like `Symbol.iterator` and `Symbol.toPrimitive` let your objects plug into built-in language features.
- `new Proxy(target, handler)` wraps an object; the handler's **traps** (`get`, `set`, `has`, `deleteProperty`, ...) intercept operations on it.
- A `set` trap is ideal for validation: throw on bad values, store good ones, and **return `true`**.
- `Reflect.get/set/has/deleteProperty(...)` perform the default behavior — call them inside traps with the same arguments.
- Proxies power reactive frameworks like **Vue 3**: a `set` trap notices changes and re-renders the page.
:::

:::glossary
- **Symbol**: A primitive value that is guaranteed to be unique, often used as an object key that can't clash with others.
- **Well-known symbol**: A built-in symbol (like `Symbol.iterator`) that lets an object hook into a language feature.
- **Proxy**: A wrapper around an object that can intercept and customize operations like reading or writing properties.
- **Trap**: A method in a proxy's handler that intercepts one kind of operation, such as `get` or `set`.
- **Reflect**: A built-in object whose methods perform the normal, default version of each operation a proxy can trap.
- **Reactivity**: When changing data automatically updates everything that depends on it, such as the page.
:::

Next up: [How JavaScript Works Under the Hood](lesson:under-the-hood) — engines, memory, garbage collection, and how to avoid memory leaks.
