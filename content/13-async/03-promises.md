---
id: promises
title: Promises
subtitle: A receipt for a value that's on its way
minutes: 25
---

Callback hell showed us that passing callbacks around gets messy fast. So in 2015, JavaScript got a better tool built right in: the **promise**. A promise is an object that stands for a value you'll get *later*. Almost every modern async feature hands you one — downloading data with `fetch`, copying text to the clipboard, asking for camera access, reading files on a server. Learn promises, and the rest of async JavaScript opens up.

:::goals
- Explain what a promise is and its three states
- Create your own promises with `new Promise`, `resolve` and `reject`
- React to results with `.then`, `.catch` and `.finally`
- Chain promises to run steps in order, with one place for errors
- Write a reusable `delay(ms)` helper
:::

## A receipt for a future value

:::analogy The restaurant buzzer
At a busy burger place, you order, pay, and the cashier hands you a **buzzer**. You don't have your burger yet — you have a *promise* of a burger. So you sit down and chat with your friends. Later, one of two things happens:

- 🔔 **It buzzes** → you pick up your burger. Success!
- 😞 **A staff member comes over**: "Sorry, we ran out of buns." Failure — but at least you know *why*.

Either way, it happens **once**. The buzzer never buzzes twice, and nobody comes back after you've eaten to say "actually, no burger".
:::

A **promise** is that buzzer: an object that represents a value you'll get later. At any moment, it's in one of three **states**:

| State | Meaning | Buzzer version |
| --- | --- | --- |
| `pending` | Still waiting — no result yet. | You're holding the buzzer. |
| `fulfilled` | It worked! It now has a **value**. | Buzz! Your burger is ready. |
| `rejected` | It failed. It now has a **reason** (usually an `Error`). | "Sorry, we ran out of buns." |

```text
                     resolve(value)
                 ┌──────────────────►  fulfilled  (has a value)
   pending  ─────┤
                 └──────────────────►  rejected   (has an error)
                     reject(error)
```

A promise that is fulfilled *or* rejected is called **settled**. Once a promise is settled, it **never changes again**.

Most of the time you *receive* promises from built-in functions and libraries — for example, `fetch(url)` gives you a promise of a server's response. But the best way to understand promises is to make a few yourself.

## Creating a promise

Here's the shape of a brand-new promise:

```js
const promise = new Promise((resolve, reject) => {
  // Start the slow work here.
  // When it succeeds, call: resolve(value)
  // When it fails, call:    reject(error)
});
```

| Part | What it does |
| --- | --- |
| `new Promise(...)` | Creates a new promise object. It starts out `pending`. |
| `(resolve, reject) => { ... }` | The **executor**: a function you write, which JavaScript runs **immediately**. The slow work goes in here. |
| `resolve(value)` | Call it when the work succeeds → the promise becomes `fulfilled` with `value`. |
| `reject(error)` | Call it when the work fails → the promise becomes `rejected` with `error`. |

JavaScript creates `resolve` and `reject` for you and hands them to your executor. Your job is to call the right one at the right time:

```js run
const pizzaPromise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("🍕 Margherita");
  }, 1000);
});

console.log(pizzaPromise); // Promise {<pending>}

setTimeout(() => {
  console.log(pizzaPromise); // Promise {<fulfilled>: "🍕 Margherita"}
}, 1500);
```

```text
t = 0ms      promise created → pending
t = 1000ms   resolve("🍕 Margherita") is called → fulfilled
t = 1500ms   we look again and see the value inside
```

In real code, you usually put the promise inside a function that **returns** it — like a shop that hands you a receipt for your order:

```js
function orderPizza(flavor) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (flavor === "pineapple") {
        reject(new Error("Sorry, no pineapple pizza here 🙅"));
      } else {
        resolve(`🍕 ${flavor} pizza`);
      }
    }, 500);
  });
}
```

:::tip Always reject with an Error
You *can* reject with anything (`reject("oops")`), but always use `reject(new Error("..."))`. An `Error` carries a `message` and a stack trace, and the code that handles failures will expect `error.message` to exist.
:::

:::quiz
What does this code print?

```js
console.log("A");
new Promise((resolve) => {
  console.log("B");
  resolve();
});
console.log("C");
```

- [ ] A, C, B
- [x] A, B, C
- [ ] B, A, C
---
The executor runs **immediately**, while the promise is being created — so `B` prints right after `A`. What happens *after* `resolve` (reacting to the result) is the async part, and that's next.
:::

## Using the result: then, catch and finally

Holding a promise is like holding the buzzer: you also need to say **what to do** when it buzzes. Promises have three methods for that:

| Method | Its callback runs when... | The callback receives |
| --- | --- | --- |
| `.then(callback)` | the promise is **fulfilled** | the value |
| `.catch(callback)` | the promise is **rejected** | the error |
| `.finally(callback)` | the promise is **settled** either way | nothing |

```js run
function orderPizza(flavor) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (flavor === "pineapple") {
        reject(new Error("Sorry, no pineapple pizza here 🙅"));
      } else {
        resolve(`🍕 ${flavor} pizza`);
      }
    }, 500);
  });
}

orderPizza("margherita")
  .then((pizza) => console.log("Got:", pizza)) // Got: 🍕 margherita pizza
  .catch((error) => console.log("Problem:", error.message))
  .finally(() => console.log("Done waiting at the counter")); // Done waiting at the counter
```

:::try
Change `"margherita"` to `"pineapple"` and run it again. Now `.then` is skipped and `.catch` runs instead. `.finally` runs both times — which makes it perfect for clean-up that must always happen, like hiding a "Loading…" spinner.
:::

One more important detail: `.then` and `.catch` callbacks **always** run asynchronously — after the current code has finished — even if the promise is already settled. You'll see exactly why in [the event loop lesson](lesson:event-loop).

:::quiz
What does this code print?

```js
const promise = new Promise((resolve) => {
  resolve("first");
  resolve("second");
});

promise.then((value) => console.log(value));
```

- [x] first
- [ ] second
- [ ] first, then second
- [ ] An error
---
A promise settles **only once**. The first `resolve("first")` fulfills it; the second call is silently ignored. Like the buzzer: it never buzzes twice.
:::

## Chaining: one step after another

Here's where promises shine. Every `.then()` returns a **new promise**, so you can attach another `.then()` to it — and another, and another. This is called a **promise chain**. Whatever your callback **returns** becomes the value passed to the next step:

```js run
const prices = { book: 20, pen: 2 };

function getPrice(item) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(prices[item]), 300);
  });
}

getPrice("book")
  .then((price) => {
    console.log("Price:", price); // Price: 20
    return price * 2; // buying two books
  })
  .then((subtotal) => {
    console.log("Subtotal:", subtotal); // Subtotal: 40
    return subtotal + 5; // add shipping
  })
  .then((total) => {
    console.log("Total:", total); // Total: 45
  });
```

And here's the best part: if your callback returns a **promise**, the chain **waits** for that promise before moving on. That's how you run async steps in order — without nesting! Here's the pyramid from last lesson, rebuilt with promises:

```js run
function login(username) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ userId: 7, username }), 300);
  });
}
function getProfile(userId) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id: userId, name: "Maya Lopez" }), 300);
  });
}
function getFriends(userId) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(["Leo", "Zoe", "Sam"]), 300);
  });
}

login("maya")
  .then((session) => {
    console.log("1. Logged in as", session.username);
    return getProfile(session.userId); // return the next promise!
  })
  .then((profile) => {
    console.log("2. Profile:", profile.name);
    return getFriends(profile.id);
  })
  .then((friends) => {
    console.log("3. Friends:", friends.join(", "));
  })
  .catch((error) => {
    console.log("Something failed:", error.message);
  });
```

| Callbacks | Promises |
| --- | --- |
| Each step is nested **inside** the previous one | Each step is the next `.then` in a **flat** list |
| An `if (error)` check at every level | **One** `.catch` at the end |
| You hand over your function and hope it's called once | You get a promise back, and it settles exactly once |

:::mistake Forgetting to return
If you start the next async step but don't **return** its promise, the chain doesn't wait for it — and the next `.then` receives `undefined`:

```js run
function getUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id, name: "Maya" }), 300);
  });
}
function getOrders(user) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(["Shoes", "Hat"]), 300);
  });
}

getUser(1)
  .then((user) => {
    getOrders(user); // ❌ forgot "return"
  })
  .then((orders) => {
    console.log("Orders:", orders); // Orders: undefined
  });
```

Fix: `return getOrders(user);` — or use an arrow function without braces, which returns automatically: `.then((user) => getOrders(user))`.
:::

:::quiz
`getNumber()` returns a promise that fulfills with `5`. What does this print?

```js
getNumber()
  .then((n) => n + 1)
  .then((n) => {
    n * 2;
  })
  .then((n) => console.log(n));
```

- [ ] 12
- [ ] 6
- [x] undefined
- [ ] 5
---
The first step returns `6` (an arrow function without braces returns automatically). The second step uses **braces** but has no `return`, so it returns `undefined` — and that's what the last step receives.
:::

## Errors fall through to catch

If any step **rejects** — or **throws** an error inside a `.then` — the chain jumps straight to the next `.catch`, and the `.then` steps on the way are skipped. It's like a lift that goes straight to the help desk, skipping every floor in between.

```js run
function getPrice(item) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(20), 300);
  });
}

getPrice("book")
  .then((price) => {
    console.log("Step 1: the price is", price);
    throw new Error("Coupon expired"); // something goes wrong!
  })
  .then(() => {
    console.log("Step 2: apply the discount"); // skipped
  })
  .then(() => {
    console.log("Step 3: pay"); // skipped
  })
  .catch((error) => {
    console.log("Caught:", error.message); // Caught: Coupon expired
  })
  .finally(() => {
    console.log("Checkout finished");
  });
```

| Step | Runs? | Why |
| --- | --- | --- |
| Step 1 | ✅ | `getPrice` fulfilled with `20` |
| Step 2 | ❌ skipped | the step before it threw an error |
| Step 3 | ❌ skipped | still looking for a `.catch` |
| `.catch` | ✅ | handles the error |
| `.finally` | ✅ | always runs |

Notice that a plain `throw` inside `.then` becomes a rejection. So the `try/catch` idea you already know now works **across time**: errors from any step land in one `.catch`.

After a `.catch`, the chain carries on as normal. If the `.catch` callback returns a value, the next `.then` receives it — handy for a **fallback**:

```js
getWeather("Atlantis")
  .catch(() => "Weather not available") // turn the failure into a fallback value
  .then((text) => console.log(text));
```

:::warning Always end with a catch
If a promise rejects and **nothing** catches it, you get an "Uncaught (in promise)" error:

```js run error
const failing = new Promise((resolve, reject) => {
  reject(new Error("Nobody caught me 😱"));
});
```

In real apps, an uncaught rejection can leave a page stuck on "Loading…" forever, or even crash a Node.js server. Rule of thumb: every chain ends with a `.catch`.
:::

:::quiz
`doTask()` returns a promise that **rejects**. What does this print?

```js
doTask()
  .then(() => console.log("A"))
  .catch(() => console.log("B"))
  .then(() => console.log("C"));
```

- [ ] A, B, C
- [x] B, C
- [ ] B
- [ ] A, C
---
The rejection skips the first `.then` (no `A`) and lands in `.catch` (prints `B`). The `.catch` handled the problem, so the chain continues normally and the last `.then` prints `C`.
:::

## Shortcuts: Promise.resolve, Promise.reject and delay()

Two shortcuts create promises that are **already settled**:

```js run
const ready = Promise.resolve(42);
const failed = Promise.reject(new Error("Nope"));

console.log(ready); // Promise {<fulfilled>: 42}

ready.then((value) => console.log("Value:", value)); // Value: 42
failed.catch((error) => console.log("Error:", error.message)); // Error: Nope
```

They're useful when a function must always return a promise, but sometimes already knows the answer — for example, when it's saved in a **cache** (a stored copy of earlier results):

```js
const weatherCache = {};

function getWeather(city) {
  if (weatherCache[city]) {
    return Promise.resolve(weatherCache[city]); // instant answer, still a promise
  }
  return downloadWeather(city); // the slow way
}
```

Code that calls `getWeather` doesn't need to care which way the answer came: it always gets a promise and uses `.then`.

Finally, here's one of the most famous little helpers in JavaScript — `delay(ms)`, a promise that fulfills after a pause:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

console.log("Ready...");
delay(500)
  .then(() => {
    console.log("Set...");
    return delay(500);
  })
  .then(() => console.log("Go! 🏁"));
```

`setTimeout(resolve, ms)` passes `resolve` itself as the timer's callback, so when the timer goes off, the promise is fulfilled. Developers use `delay` to wait before **retrying** a failed request, to space out requests so a server doesn't block them, and to make tests wait.

:::realworld
Promises are the foundation of modern JavaScript:
- `fetch(url)` — downloading data from a server — returns a promise. (You'll use it two lessons from now!)
- `navigator.clipboard.writeText("Hi")` — the "Copy" buttons on sites like GitHub — returns a promise.
- `navigator.mediaDevices.getUserMedia({ video: true })` — Zoom or Google Meet asking for your camera — returns a promise that fulfills if you click **Allow** and rejects if you click **Block**.
- On servers, Node.js file functions and database libraries return promises too.
:::

## Practice time

Your turn to make and chain promises. The tests wait for your promises to settle.

:::exercise Build delay(ms)
Write the famous `delay(ms)` helper: a function that **returns a promise** which fulfills after `ms` milliseconds.

Example: `delay(1000).then(() => console.log("1 second later!"));`

```js starter
function delay(ms) {
  // Return a new Promise that resolves after ms milliseconds
}
```

```js solution
function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
```

```js tests
test("delay(100) returns a promise", () => {
  expect(delay(100)).toBeInstanceOf(Promise);
});
test("delay(100) waits about 100 ms before resolving", async () => {
  const start = Date.now();
  await delay(100);
  expect(Date.now() - start).toBeGreaterThanOrEqual(90);
});
test("delay(150) is still pending after 30 ms, and done after 300 ms", async () => {
  let done = false;
  delay(150).then(() => {
    done = true;
  });
  await $wait(30);
  expect(done).toBe(false);
  await $wait(270);
  expect(done).toBe(true);
});
```

hint: Start with `return new Promise((resolve) => { ... });`
hint: Inside the executor, start a timer that calls `resolve` after `ms` milliseconds.
hint: `setTimeout(resolve, ms);` — you can pass `resolve` straight to `setTimeout`.
:::

:::exercise Place an order
Write `placeOrder(quantity)` that **returns a promise**. After 100 ms:

- If `quantity` is at least `1`, it **fulfills** with `"Order placed: <quantity> items"`.
- Otherwise, it **rejects** with `new Error("Quantity must be at least 1")`.

Examples: `placeOrder(3)` → fulfills with `"Order placed: 3 items"`; `placeOrder(0)` → rejects.

```js starter
function placeOrder(quantity) {
  // your code here
}

// Try it (remove the // to run it):
// placeOrder(3).then((message) => console.log(message));
```

```js solution
function placeOrder(quantity) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (quantity >= 1) {
        resolve(`Order placed: ${quantity} items`);
      } else {
        reject(new Error("Quantity must be at least 1"));
      }
    }, 100);
  });
}
```

```js tests
test("placeOrder(1) returns a promise", () => {
  expect(placeOrder(1)).toBeInstanceOf(Promise);
});
test("placeOrder(3) fulfills with 'Order placed: 3 items'", async () => {
  await expect(placeOrder(3)).resolves.toBe("Order placed: 3 items");
});
test("placeOrder(0) rejects with 'Quantity must be at least 1'", async () => {
  await expect(placeOrder(0)).rejects.toThrow("Quantity must be at least 1");
});
test("placeOrder(-2) rejects with a real Error object", async () => {
  await expect(placeOrder(-2)).rejects.toBeInstanceOf(Error);
});
```

hint: Return `new Promise((resolve, reject) => { ... })` and put a `setTimeout(..., 100)` inside it.
hint: In the timer: `if (quantity >= 1)` call `resolve(...)` with a template literal, `else` call `reject(new Error(...))`.
:::

:::exercise Latest post, with a fallback
Two fake server functions are ready for you, and both return promises:

- `getUser(id)` — fulfills with `{ id, name }`, or rejects if there's no such user.
- `getPosts(userId)` — fulfills with an array of post titles, oldest first.

Write `getLatestPost(id)` that **returns a promise chain** which:

1. gets the user,
2. then gets their posts,
3. then fulfills with `"Latest post: <title of the last post>"`.
4. If anything fails, it fulfills with `"Could not load posts"` instead (use `.catch` to return a fallback).

Example: `getLatestPost(1)` → fulfills with `"Latest post: Pizza day"`

```js starter
const users = { 1: "Maya", 2: "Leo" };
const posts = { 1: ["Hello!", "My cat", "Pizza day"], 2: ["First post"] };

// Fake server call: fulfills with { id, name } or rejects
function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (users[id] === undefined) {
        reject(new Error(`User ${id} not found`));
      } else {
        resolve({ id, name: users[id] });
      }
    }, 50);
  });
}

// Fake server call: fulfills with an array of post titles
function getPosts(userId) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(posts[userId] ?? []), 50);
  });
}

function getLatestPost(id) {
  // your code here
}
```

```js solution
const users = { 1: "Maya", 2: "Leo" };
const posts = { 1: ["Hello!", "My cat", "Pizza day"], 2: ["First post"] };

// Fake server call: fulfills with { id, name } or rejects
function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (users[id] === undefined) {
        reject(new Error(`User ${id} not found`));
      } else {
        resolve({ id, name: users[id] });
      }
    }, 50);
  });
}

// Fake server call: fulfills with an array of post titles
function getPosts(userId) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(posts[userId] ?? []), 50);
  });
}

function getLatestPost(id) {
  return getUser(id)
    .then((user) => getPosts(user.id))
    .then((titles) => `Latest post: ${titles.at(-1)}`)
    .catch(() => "Could not load posts");
}
```

```js tests
test("getLatestPost(1) returns a promise", () => {
  expect(getLatestPost(1)).toBeInstanceOf(Promise);
});
test("getLatestPost(1) fulfills with 'Latest post: Pizza day'", async () => {
  await expect(getLatestPost(1)).resolves.toBe("Latest post: Pizza day");
});
test("getLatestPost(2) fulfills with 'Latest post: First post'", async () => {
  await expect(getLatestPost(2)).resolves.toBe("Latest post: First post");
});
test("an unknown user gives 'Could not load posts' (it never rejects)", async () => {
  await expect(getLatestPost(99)).resolves.toBe("Could not load posts");
});
```

hint: Start the chain with `return getUser(id)` — the `return` matters, so the caller gets the promise.
hint: Add `.then((user) => getPosts(user.id))` and then a `.then` that turns the titles array into the message. `titles.at(-1)` is the last title.
hint: End with `.catch(() => "Could not load posts")` — returning a value from `.catch` makes the chain fulfill with it.
:::

## Recap

:::summary
- A **promise** is an object that stands for a value you'll get later — like a receipt or a restaurant buzzer.
- A promise starts `pending`, then becomes `fulfilled` (with a value) or `rejected` (with an error). Once settled, it never changes.
- Create one with `new Promise((resolve, reject) => { ... })`: call `resolve(value)` on success and `reject(new Error("..."))` on failure.
- `.then(fn)` runs on success, `.catch(fn)` on failure, and `.finally(fn)` either way.
- `.then` returns a new promise: return a value to pass it on, or return a promise to make the chain wait for it.
- A rejection or `throw` jumps straight to the next `.catch`, skipping every `.then` step in between.
- End every chain with `.catch`, or a failure becomes an "Uncaught (in promise)" error.
- `delay(ms)` helper: `new Promise((resolve) => setTimeout(resolve, ms))`.
:::

:::glossary
- **Promise**: An object that represents a value that will be ready in the future — or an error, if the work fails.
- **Pending**: The state of a promise that is still waiting and has no result yet.
- **Fulfilled**: The state of a promise that finished successfully and now has a value.
- **Rejected**: The state of a promise that failed and now has a reason, usually an `Error`.
- **Settled**: Finished — a promise that is either fulfilled or rejected.
- **Promise chain**: Several `.then`/`.catch` calls in a row, where each step receives the result of the step before.
:::

Next up: [async & await](lesson:async-await) — write promise code that reads like normal, top-to-bottom code.
