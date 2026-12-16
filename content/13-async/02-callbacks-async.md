---
id: callbacks-async
title: Async Callbacks & Callback Hell
subtitle: Getting results back from slow work
minutes: 20
---

In the last lesson, timers ran your code later. But most slow work *produces something*: a user profile from a server, a file from a disk, a photo from the camera. How do you get that result back when it isn't ready yet? The classic answer is a **callback** — and in this lesson you'll learn how to use callbacks for async results, how to handle errors with them, and why too many of them turn into a mess known as *callback hell*.

:::goals
- Understand why a slow function can't `return` its result right away
- Get results later by passing a callback
- Handle failures with error-first callbacks
- Recognize callback hell and why JavaScript needed something better
:::

## The problem: results that arrive later

Let's pretend we're loading a user from a server. Servers take time to answer, so we fake the wait with `setTimeout`. Here is a first attempt — read it and guess what it prints:

```js run
function loadUser(id) {
  let user;
  setTimeout(() => {
    user = { id, name: "Maya" };
    console.log("(The server answered, 500 ms later)");
  }, 500);
  return user;
}

const user = loadUser(1);
console.log("Got:", user); // Got: undefined
```

We got `undefined`! Look at the timeline:

```text
t = 0ms     loadUser(1) starts a timer, then returns user → still undefined
t = 0ms     Got: undefined
t = 500ms   (The server answered, 500 ms later)  ← too late, nobody is listening
```

The function **returns at t = 0ms**, but the data only exists at **t = 500ms**. A function returns once, right away — it can't go back in time and return the data later.

:::analogy Leave your phone number
You order a custom birthday cake. The baker says: "It'll be ready in two days." You have two options:

- ❌ Stand at the counter for two days, waiting (that's *blocking*).
- ✅ Leave your **phone number** and say: "Call me when it's ready." Then go live your life.

A **callback** is that phone number. You hand the slow function *instructions for what to do when the result exists*, and it calls you back.
:::

## Passing a callback for the result

Let's fix `loadUser`. Instead of returning the user, it takes a second parameter, `onLoaded` — a function to call **when the user is ready**:

```js run
function loadUser(id, onLoaded) {
  setTimeout(() => {
    const user = { id, name: "Maya" };
    onLoaded(user); // "call back" with the result
  }, 500);
}

console.log("Loading user...");

loadUser(1, (user) => {
  console.log("Got user:", user.name);
});

console.log("The page is still responsive!");
```

```text
t = 0ms     Loading user...
t = 0ms     The page is still responsive!
t = 500ms   Got user: Maya
```

Now the result gets where it needs to go. The arrow function we passed is an **async callback**: a callback that is called **later**, when the slow work is done.

You've used callbacks before, with array methods like `forEach`. Those are **synchronous** callbacks — they run right away. Compare:

```js run
console.log("1. Before forEach");
["a", "b"].forEach((letter) => console.log("2. forEach:", letter));
console.log("3. After forEach");

setTimeout(() => console.log("5. Timer callback"), 0);
console.log("4. After setTimeout");
```

| | Synchronous callback | Asynchronous callback |
| --- | --- | --- |
| Example | `items.forEach((item) => ...)` | `setTimeout(() => ..., 500)` |
| When does it run? | Right now, before the next line | Later, after the current code has finished |
| Can you use its result on the next line? | Yes | No — use the result **inside** the callback |

:::quiz
What does this code print?

```js
function getScore(callback) {
  setTimeout(() => callback(42), 100);
}

let score = 0;
getScore((result) => {
  score = result;
});
console.log(score);
```

- [x] 0
- [ ] 42
- [ ] undefined
- [ ] An error
---
`console.log(score)` runs immediately, while the timer is still counting. At that moment `score` is still `0`. The callback sets it to `42` only 100 ms later — too late for that line. If you need the result, use it **inside** the callback.
:::

## When things go wrong: error-first callbacks

Real slow tasks can **fail**: no internet, server down, user not found. You learned to handle errors with `try/catch` — but watch what happens here:

```js run error
try {
  setTimeout(() => {
    throw new Error("Server is down");
  }, 100);
} catch (error) {
  console.log("Caught:", error.message); // never runs!
}
console.log("The try/catch has already finished");
```

The `catch` never runs. `try/catch` only protects code that runs **while it is running**. The timer callback throws its error 100 ms later — by then, the `try/catch` is long gone. It's like holding a safety net for one second and then walking away, while the acrobat jumps a minute later.

So async callbacks use a different system: the **error-first callback**. The callback always takes the error as its **first** parameter:

| Situation | How the slow function calls you back |
| --- | --- |
| ✅ Success | `callback(null, result)` — "no error (`null`), and here's the result" |
| ❌ Failure | `callback(error)` — "something went wrong, here's the error" |

```js run
const users = { 1: "Maya", 2: "Leo" };

function loadUser(id, callback) {
  setTimeout(() => {
    const name = users[id];
    if (name === undefined) {
      callback(new Error(`User ${id} not found`));
      return; // stop here, so we don't call back twice
    }
    callback(null, { id, name });
  }, 300);
}

function showUser(error, user) {
  if (error) {
    console.log("❌", error.message);
    return;
  }
  console.log("✅ Loaded:", user.name);
}

loadUser(1, showUser); // ✅ Loaded: Maya
loadUser(99, showUser); // ❌ User 99 not found
```

The person *using* `loadUser` checks `if (error)` first, every time. That's the deal both sides agree on.

:::realworld
Error-first callbacks are the classic style of **Node.js**, the program that runs JavaScript on servers (you'll meet it later in the course). Reading a file looks like this:

```js
fs.readFile("notes.txt", "utf8", (error, text) => {
  if (error) {
    console.log("Could not read the file:", error.message);
    return;
  }
  console.log(text);
});
```

Millions of lines of server code were written in this style, and you'll still see it in older projects and tutorials.
:::

:::quiz
In an error-first callback, what does `callback(null, data)` mean?

- [ ] The task failed, and `data` explains why
- [x] The task worked: there's no error, and `data` is the result
- [ ] The task hasn't finished yet
- [ ] The callback should ignore this call
---
The first argument is the error slot. `null` there means "no error", so the second argument is the successful result.
:::

## Steps that depend on each other

Real tasks often come in a sequence where each step needs the result of the one before. For a social app: **log in** → load your **profile** → load your **friends**. With callbacks, the next step has to go **inside** the previous step's callback, because that's the only place where the result exists:

```js run
function login(username, callback) {
  setTimeout(() => callback(null, { userId: 7, username }), 300);
}
function getProfile(userId, callback) {
  setTimeout(() => callback(null, { id: userId, name: "Maya Lopez" }), 300);
}
function getFriends(userId, callback) {
  setTimeout(() => callback(null, ["Leo", "Zoe", "Sam"]), 300);
}

login("maya", (error, session) => {
  console.log("1. Logged in as", session.username);
  getProfile(session.userId, (error, profile) => {
    console.log("2. Profile:", profile.name);
    getFriends(profile.id, (error, friends) => {
      console.log("3. Friends:", friends.join(", "));
    });
  });
});
```

```text
t = 300ms   1. Logged in as maya
t = 600ms   2. Profile: Maya Lopez
t = 900ms   3. Friends: Leo, Zoe, Sam
```

It works, and it's only three steps. But look closely: we **ignored every `error`**. Real code can't do that. Let's see what happens when we do it properly.

## Callback hell: the pyramid of doom

Here's the same flow with one more step (load the first friend's posts) **and** proper error handling at every level:

```js
login("maya", (error, session) => {
  if (error) {
    console.log("Login failed:", error.message);
    return;
  }
  getProfile(session.userId, (error, profile) => {
    if (error) {
      console.log("Profile failed:", error.message);
      return;
    }
    getFriends(profile.id, (error, friends) => {
      if (error) {
        console.log("Friends failed:", error.message);
        return;
      }
      getPosts(friends[0], (error, posts) => {
        if (error) {
          console.log("Posts failed:", error.message);
          return;
        }
        console.log(`${friends[0]}'s latest post: ${posts[0]}`);
      });
    });
  });
});
```

See the shape? The code keeps drifting to the right, then collapses into a staircase of `});`. Programmers call this **callback hell**, or the **pyramid of doom**. Its problems:

1. **Hard to read** — you follow the story by moving right and down, then counting brackets.
2. **Repeated error handling** — every level needs its own `if (error)`. Forget one, and errors vanish silently.
3. **Hard to change** — adding, removing or reordering a step means re-nesting everything.
4. **No `try/catch`** — the normal error tool can't help, as you saw.
5. **Trust problems** — you hand your callback to someone else's code and *hope* it gets called exactly once: not zero times, not twice.

:::mistake Calling back twice
Number 5 happens in your own code too. Forget a `return` after reporting an error, and the code keeps going:

```js run
function checkAge(age, callback) {
  if (age < 18) {
    callback(new Error("Too young to sign up"));
  }
  callback(null, "Welcome aboard!"); // runs too — no return above!
}

checkAge(15, (error, message) => {
  if (error) {
    console.log("❌", error.message);
    return;
  }
  console.log("✅", message);
});
```

Both lines print! The fix: write `return;` right after `callback(new Error(...));`, so the function stops there.
:::

:::quiz
Which of these are real problems with deeply nested callbacks? (Select all that apply.)

- [x] The code drifts to the right and gets hard to read
- [x] You have to handle errors separately at every level
- [ ] Callbacks make JavaScript freeze while it waits
- [x] A normal `try/catch` around the whole thing doesn't catch the async errors
---
Callbacks don't freeze anything — not blocking is exactly what they're good at. Their problems are about **organizing** code: deep nesting, error checks repeated at every level, and `try/catch` not working across time.
:::

## Escaping the pyramid

One trick helps a little: give each step a **name** instead of nesting anonymous functions:

```js
function showError(error) {
  console.log("Something went wrong:", error.message);
}

function handleLogin(error, session) {
  if (error) {
    showError(error);
    return;
  }
  getProfile(session.userId, handleProfile);
}

function handleProfile(error, profile) {
  if (error) {
    showError(error);
    return;
  }
  getFriends(profile.id, handleFriends);
}

function handleFriends(error, friends) {
  if (error) {
    showError(error);
    return;
  }
  console.log("Friends:", friends.join(", "));
}

login("maya", handleLogin);
```

It's flatter — but now the story is scattered across functions, and you still repeat the error check at every step. What we *really* want is:

- a slow function that hands back **something right away** — a placeholder for the result that's coming,
- a way to write steps as a **flat list**: "do this, *then* this, *then* this",
- **one** place to catch an error from *any* step.

That's exactly what **promises** give you. Here's a sneak peek of the same flow with promises (don't worry about how it works yet — that's the next lesson):

```js
login("maya")
  .then((session) => getProfile(session.userId))
  .then((profile) => getFriends(profile.id))
  .then((friends) => console.log("Friends:", friends.join(", ")))
  .catch((error) => console.log("Something went wrong:", error.message));
```

Flat, readable, and a single `.catch` handles errors from every step. 🎉

:::note Callbacks aren't bad
Callbacks themselves are everywhere and perfectly fine: array methods, timers, and click handlers on web pages all use them. The trouble starts only when you **nest** many *async* callbacks to run steps in order. For that job, modern JavaScript uses promises.
:::

## Practice time

These challenges use fake "slow" functions built with `setTimeout`. The tests wait for your callbacks, so give them a moment to run.

:::exercise Slow calculator
Write a function `addLater(a, b, callback)` that waits **100 ms** and then calls `callback` with the sum `a + b`.

Example:

```js
addLater(2, 3, (result) => console.log(result)); // after 100 ms, prints 5
```

```js starter
function addLater(a, b, callback) {
  // your code here
}
```

```js solution
function addLater(a, b, callback) {
  setTimeout(() => {
    callback(a + b);
  }, 100);
}
```

```js tests
test("addLater(2, 3, callback) calls the callback with 5", async () => {
  let received;
  addLater(2, 3, (result) => {
    received = result;
  });
  await $wait(250);
  expect(received).toBe(5);
});
test("the callback is not called right away", () => {
  let called = false;
  addLater(1, 1, () => {
    called = true;
  });
  expect(called).toBe(false);
});
test("waits about 100 ms before calling back", async () => {
  let received;
  addLater(10, 20, (result) => {
    received = result;
  });
  await $wait(40);
  expect(received).toBeUndefined();
  await $wait(200);
  expect(received).toBe(30);
});
test("works with negative numbers: addLater(-4, 4) gives 0", async () => {
  let received;
  addLater(-4, 4, (result) => {
    received = result;
  });
  await $wait(250);
  expect(received).toBe(0);
});
```

hint: Use `setTimeout` with a delay of `100`.
hint: Inside the timer's arrow function, call `callback(a + b)`.
:::

:::exercise Price check
A shop keeps its prices in an object. Finish `getPrice(item, callback)` using an **error-first callback**. After 100 ms (the timer is already there):

- If the item has a price, call `callback(null, price)`.
- If not, call `callback(new Error("No price for <item>"))` — for example `"No price for pizza"`.

Make sure the callback is called **exactly once** every time.

Example: `getPrice("bread", callback)` → calls `callback(null, 3)`

```js starter
const prices = { apple: 1.5, bread: 3, milk: 2 };

function getPrice(item, callback) {
  setTimeout(() => {
    // your code here
  }, 100);
}
```

```js solution
const prices = { apple: 1.5, bread: 3, milk: 2 };

function getPrice(item, callback) {
  setTimeout(() => {
    const price = prices[item];
    if (price === undefined) {
      callback(new Error(`No price for ${item}`));
      return;
    }
    callback(null, price);
  }, 100);
}
```

```js tests
test("getPrice('bread') calls back with (null, 3)", async () => {
  let args;
  getPrice("bread", (...received) => {
    args = received;
  });
  await $wait(250);
  expect(args).toEqual([null, 3]);
});
test("getPrice('apple') calls back with (null, 1.5)", async () => {
  let args;
  getPrice("apple", (...received) => {
    args = received;
  });
  await $wait(250);
  expect(args).toEqual([null, 1.5]);
});
test("getPrice('pizza') calls back with an Error: 'No price for pizza'", async () => {
  let error;
  getPrice("pizza", (err) => {
    error = err;
  });
  await $wait(250);
  expect(error).toBeInstanceOf(Error);
  expect(error.message).toBe("No price for pizza");
});
test("calls the callback exactly once per call (even after an error)", async () => {
  let calls = 0;
  getPrice("pizza", () => {
    calls++;
  });
  getPrice("milk", () => {
    calls++;
  });
  await $wait(250);
  expect(calls).toBe(2);
});
```

hint: Look the price up first: `const price = prices[item];` — it's `undefined` when the item isn't in the object.
hint: In the error case, call `callback(new Error(...))` and then `return;` so the success line doesn't run too.
hint: Use a template literal for the message: `` `No price for ${item}` ``
:::

:::exercise Two steps in a row
Time to chain two async steps. Two fake server functions are ready for you:

- `getUser(id, callback)` — finds a user, or calls back with an error like `"User 9 not found"`.
- `getOrders(user, callback)` — calls back with an array of order amounts for that user.

Write `getUserSummary(id, callback)` that:

1. Calls `getUser(id, ...)`. If it fails, passes the error on with `callback(error)` and stops.
2. Otherwise calls `getOrders(user, ...)`, adds up the amounts, and calls back with `callback(null, "<name> spent $<total>")`.

Example: `getUserSummary(1, callback)` → `callback(null, "Maya spent $45")`

```js starter
const users = {
  1: { id: 1, name: "Maya" },
  2: { id: 2, name: "Leo" },
};
const orders = {
  1: [20, 25],
  2: [10],
};

// Fake server call #1: finds a user by id
function getUser(id, callback) {
  setTimeout(() => {
    const user = users[id];
    if (user === undefined) {
      callback(new Error(`User ${id} not found`));
      return;
    }
    callback(null, user);
  }, 50);
}

// Fake server call #2: gets a user's order amounts
function getOrders(user, callback) {
  setTimeout(() => {
    callback(null, orders[user.id] ?? []);
  }, 50);
}

function getUserSummary(id, callback) {
  // your code here
}
```

```js solution
const users = {
  1: { id: 1, name: "Maya" },
  2: { id: 2, name: "Leo" },
};
const orders = {
  1: [20, 25],
  2: [10],
};

// Fake server call #1: finds a user by id
function getUser(id, callback) {
  setTimeout(() => {
    const user = users[id];
    if (user === undefined) {
      callback(new Error(`User ${id} not found`));
      return;
    }
    callback(null, user);
  }, 50);
}

// Fake server call #2: gets a user's order amounts
function getOrders(user, callback) {
  setTimeout(() => {
    callback(null, orders[user.id] ?? []);
  }, 50);
}

function getUserSummary(id, callback) {
  getUser(id, (error, user) => {
    if (error) {
      callback(error);
      return;
    }
    getOrders(user, (error, amounts) => {
      if (error) {
        callback(error);
        return;
      }
      const total = amounts.reduce((sum, amount) => sum + amount, 0);
      callback(null, `${user.name} spent $${total}`);
    });
  });
}
```

```js tests
test("getUserSummary(1) calls back with (null, 'Maya spent $45')", async () => {
  let args;
  getUserSummary(1, (...received) => {
    args = received;
  });
  await $wait(300);
  expect(args).toEqual([null, "Maya spent $45"]);
});
test("getUserSummary(2) calls back with (null, 'Leo spent $10')", async () => {
  let args;
  getUserSummary(2, (...received) => {
    args = received;
  });
  await $wait(300);
  expect(args).toEqual([null, "Leo spent $10"]);
});
test("an unknown user passes the error along: 'User 9 not found'", async () => {
  let error;
  getUserSummary(9, (err) => {
    error = err;
  });
  await $wait(300);
  expect(error).toBeInstanceOf(Error);
  expect(error.message).toBe("User 9 not found");
});
test("calls the callback exactly once for an unknown user", async () => {
  let calls = 0;
  getUserSummary(9, () => {
    calls++;
  });
  await $wait(300);
  expect(calls).toBe(1);
});
```

hint: Start with `getUser(id, (error, user) => { ... });` and handle `if (error)` first: `callback(error); return;`
hint: Inside that callback, call `getOrders(user, (error, amounts) => { ... });` — this is the nesting you learned about.
hint: Add the amounts with `amounts.reduce((sum, amount) => sum + amount, 0)`, then call back with `` callback(null, `${user.name} spent $${total}`) ``.
:::

## Recap

:::summary
- A function can't `return` a result that arrives later — it has already returned by the time the result exists.
- An **async callback** is a function you pass in that gets called later, when the result is ready: `loadUser(1, (user) => { ... })`.
- Code written after an async call runs **before** its callback; use the result **inside** the callback.
- **Error-first callbacks** look like `(error, result)`: `callback(null, data)` means success, `callback(new Error("..."))` means failure.
- After calling back with an error, `return` — so the callback is never called twice.
- `try/catch` can't catch an error thrown later inside a timer callback.
- Nesting callbacks for step-by-step async tasks creates **callback hell** (the pyramid of doom): hard to read, repeated error checks, hard to change.
- **Promises** solve these problems with flat `.then()` steps and a single `.catch()`.
:::

:::glossary
- **Async callback**: A function you give to slow code, which calls it later when the result (or an error) is ready.
- **Error-first callback**: A callback whose first parameter is an error (or `null` if everything went well) and whose second parameter is the result.
- **Callback hell**: Many async callbacks nested inside each other, making code drift right and become hard to read and change. Also called the *pyramid of doom*.
:::

Next up: [Promises](lesson:promises) — a "receipt" for a future value that turns the pyramid of doom into a neat, flat list of steps.
