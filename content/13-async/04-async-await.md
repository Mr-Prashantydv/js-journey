---
id: async-await
title: async & await
subtitle: Async code that reads like a story
minutes: 25
---

Promise chains are a big step up from callback hell — but all those `.then((x) => ...)` steps still look a bit like plumbing. In 2017, JavaScript added two keywords, **`async`** and **`await`**, that let you write promise code that reads like normal, top-to-bottom code. Under the hood it's still promises — everything you learned last lesson still applies. Today, this is how most real-world async JavaScript is written.

:::goals
- Write `async` functions and know that they always return a promise
- Use `await` to wait for a promise inside an async function
- Handle errors with `try/catch/finally`
- Choose between running tasks one after another or at the same time
- Avoid the classic mistakes: forgetting `await`, and `await` inside `forEach`
:::

## Promise chains that read like a story

Here's a two-step flow from the last lesson, written with `.then`:

```js
function showProfile() {
  return login("maya")
    .then((session) => {
      console.log("1. Logged in as", session.username);
      return getProfile(session.userId);
    })
    .then((profile) => {
      console.log("2. Profile:", profile.name);
    });
}
```

And here's the **same thing** with `async` and `await`. Run it:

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

async function showProfile() {
  const session = await login("maya");
  console.log("1. Logged in as", session.username);

  const profile = await getProfile(session.userId);
  console.log("2. Profile:", profile.name);
}

showProfile();
```

No `.then`, no nested arrow functions, no `return` gymnastics. Each line reads like a sentence: "wait for the login, *then* log it, wait for the profile, *then* log it". As a bonus, `session` and `profile` are normal variables that every later line can use.

Notice that the fake `login` and `getProfile` functions didn't change at all. `async/await` is a nicer way to **use** promises, not a replacement for them.

:::analogy A bookmark in a recipe
You're cooking from a recipe book. Step 4 says: "Let the dough rise for one hour." You don't stare at the dough for an hour. You put a **bookmark** on step 4, close the book, and go do other things. When the dough is ready, you open the book at the bookmark and carry on from **exactly** where you left off.

`await` is that bookmark. It pauses *this one function* and remembers where it stopped. Meanwhile JavaScript is free to do other work, and when the promise is ready, the function continues from the next line.
:::

## async functions always return a promise

Putting `async` in front of a function changes one big thing: the function **always returns a promise**, no matter what you return.

```js run
async function getGreeting() {
  return "Hello!";
}

const result = getGreeting();
console.log(result); // Promise {<fulfilled>: "Hello!"}

result.then((text) => console.log(text)); // Hello!
```

| Inside an async function, you... | The promise it returns... |
| --- | --- |
| `return value` | fulfills with `value` |
| `throw error` | rejects with `error` |
| reach the end without a `return` | fulfills with `undefined` |

That means a `throw` inside an async function doesn't crash anything right away — it becomes a **rejected promise** that the caller can `.catch`:

```js run
async function checkPassword(password) {
  if (password.length < 8) {
    throw new Error("Password too short");
  }
  return "Password OK";
}

checkPassword("abc").catch((error) => console.log("❌", error.message)); // ❌ Password too short
checkPassword("correct-horse").then((message) => console.log("✅", message)); // ✅ Password OK
```

`async` works with every kind of function you know:

```js
async function loadUser(id) { /* ... */ }        // function declaration
const loadPosts = async (userId) => { /* ... */ }; // arrow function

class Store {
  async loadProducts() { /* ... */ }             // method in a class
}
```

:::quiz
What is stored in `age`?

```js
async function getAge() {
  return 30;
}
const age = getAge();
```

- [ ] The number `30`
- [x] A promise that fulfills with `30`
- [ ] `undefined`
- [ ] An error, because `getAge` doesn't use `await`
---
An `async` function **always** returns a promise — even when it returns a plain value and never uses `await`. To get the `30` itself, you'd write `await getAge()` (inside an async function) or `getAge().then(...)`.
:::

## await: pause until the promise settles

`await` goes in front of a promise. It **pauses the async function** until that promise settles:

- If the promise **fulfills**, `await` gives you its value.
- If the promise **rejects**, `await` **throws** the error, right on that line.

Watch the order carefully in this example:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function makeTea() {
  console.log("1. Boiling water...");
  await delay(1000);
  console.log("3. Water boiled. Steeping the tea...");
  await delay(500);
  console.log("4. 🍵 Tea is ready!");
}

makeTea();
console.log("2. Meanwhile, you check your phone");
```

```text
t = 0ms      1. Boiling water...                  ← makeTea runs until the first await
t = 0ms      2. Meanwhile, you check your phone   ← makeTea is paused, so the next line runs
t = 1000ms   3. Water boiled. Steeping the tea...
t = 1500ms   4. 🍵 Tea is ready!
```

This is the most important thing to understand about `await`: **it pauses only the async function it's in — not the whole program.** When `makeTea` hits its first `await`, it hands back a pending promise right away, and the code after `makeTea()` keeps running.

:::note await at the top level
`await` normally only works **inside an `async` function**. There's one exception: at the very top level of a JavaScript **module** (you'll meet modules later in the course). The editors in this app allow top-level `await` too, so you'll see it in some examples. In a regular script, wrap your code in an `async` function.
:::

Using `await` inside a normal function (without `async`) is a syntax error:

```js run error
function loadData() {
  const data = await fetchSomething(); // ❌ await is only valid in async functions
}
```

The fix: write `async function loadData() { ... }`.

:::quiz
`delay(ms)` returns a promise that fulfills after `ms` milliseconds. In what order are the letters printed?

```js
async function greet() {
  console.log("B");
  await delay(100);
  console.log("D");
}

console.log("A");
greet();
console.log("C");
```

- [ ] A, B, D, C
- [x] A, B, C, D
- [ ] A, C, B, D
- [ ] B, D, A, C
---
`A` prints first. Calling `greet()` runs its code **right away** up to the first `await`, so `B` prints. At the `await`, `greet` pauses and returns, so `C` prints. 100 ms later, `greet` continues and prints `D`.
:::

## Handling errors with try/catch

Remember how `try/catch` couldn't catch errors from callbacks? With `await`, it finally can! When an awaited promise rejects, `await` throws the error on that line — so a normal `try/catch` around it works:

```js run
const users = { 1: "Maya", 2: "Leo" };

function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (users[id] === undefined) {
        reject(new Error(`User ${id} not found`));
      } else {
        resolve({ id, name: users[id] });
      }
    }, 300);
  });
}

async function showProfile(id) {
  console.log(`⏳ Loading user ${id}...`);
  try {
    const user = await getUser(id);
    console.log("👋 Hello,", user.name);
  } catch (error) {
    console.log("❌ Couldn't load profile:", error.message);
  } finally {
    console.log("Hiding the loading spinner");
  }
}

await showProfile(1);
await showProfile(99);
```

Everything you know about promises maps neatly onto `async/await`:

| Promise chain | async/await |
| --- | --- |
| `.then((value) => ...)` | `const value = await promise;` |
| `.catch((error) => ...)` | `try { ... } catch (error) { ... }` |
| `.finally(() => ...)` | `finally { ... }` |

:::mistake Forgetting to handle errors
If you `await` a promise that rejects and there's no `try/catch`, the error escapes your async function — its promise rejects. If nobody catches *that*, you get an "Uncaught (in promise)" error and your page may get stuck on "Loading…". Make sure every async task you start has a `try/catch` somewhere around it (or a `.catch` on the call).
:::

## One after another, or at the same time?

Every `await` waits for its promise before moving on. Sometimes that's what you want — and sometimes it wastes time. Compare these two ways to make breakfast:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function makeCoffee() {
  await delay(500);
  return "☕ coffee";
}
async function makeToast() {
  await delay(500);
  return "🍞 toast";
}

// 1) One after another (sequential)
console.time("sequential");
const coffee = await makeCoffee();
const toast = await makeToast();
console.timeEnd("sequential"); // sequential: about 1000 ms

// 2) At the same time (parallel): start both, THEN wait
console.time("parallel");
const coffeePromise = makeCoffee();
const toastPromise = makeToast();
const coffee2 = await coffeePromise;
const toast2 = await toastPromise;
console.timeEnd("parallel"); // parallel: about 500 ms

console.log("Breakfast:", coffee2, "and", toast2);
```

In version 2, both timers are started before we wait for anything, so their waiting **overlaps**. JavaScript still runs one thing at a time — but the slow parts (timers, downloads) happen side by side. It's like making real breakfast: you don't stand next to the coffee machine before putting bread in the toaster. You start both, then wait.

How to choose:

- **Sequential** (`await` one by one) when a step **needs** the result of the previous one. Example: log in → *then* load the profile, because you need the user's ID.
- **Parallel** (start all first, then `await`) when the tasks are **independent**. Example: weather, news and calendar for a dashboard.

In two lessons you'll meet [`Promise.all`](lesson:promise-combinators), a tidier way to wait for many promises at once — it also handles errors better.

:::quiz
`getUser`, `getWeather` and `getNews` each take about 1 second and don't depend on each other. How long does `loadPage` take?

```js
async function loadPage() {
  const user = await getUser();
  const weather = await getWeather();
  const news = await getNews();
}
```

- [ ] About 1 second — the awaits all run at the same time
- [x] About 3 seconds — each `await` waits for the one before; starting all three first would take about 1 second
- [ ] About 3 seconds, and there's no way to make it faster
- [ ] It never finishes
---
Each `await` pauses until its promise is done before the next request even **starts**: 1 + 1 + 1 = 3 seconds. Because the three tasks are independent, you could start all three first and then await them, so their waiting overlaps (about 1 second).
:::

## Common mistakes

### Mistake 1: forgetting await

Without `await`, you get the **promise**, not the value inside it:

```js run
async function getUser(id) {
  return { id, name: "Maya" };
}

async function showName() {
  const user = getUser(1); // ❌ forgot await — user is a Promise!
  console.log(user.name); // undefined

  const realUser = await getUser(1); // ✅
  console.log(realUser.name); // Maya
}

showName();
```

A promise object has no `name` property, so you get `undefined` — no error message to warn you. If you ever see `undefined` or `[object Promise]` where you expected real data, check for a missing `await`.

### Mistake 2: await inside forEach

This one surprises almost everyone:

```js run
function getUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id, name: `User ${id}` }), 200);
  });
}

const ids = [1, 2, 3];

ids.forEach(async (id) => {
  const user = await getUser(id);
  console.log("Loaded", user.name);
});

console.log("✅ All users loaded!"); // ❌ prints FIRST
```

`forEach` calls your async callback three times. Each call hits `await`, pauses, and returns a promise — and `forEach` **ignores** those promises. It doesn't wait for anything, so the "All loaded" line runs before any user has loaded.

The fix is a `for...of` loop, where `await` really pauses the loop:

```js run
function getUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id, name: `User ${id}` }), 200);
  });
}

const ids = [1, 2, 3];

for (const id of ids) {
  const user = await getUser(id);
  console.log("Loaded", user.name);
}

console.log("✅ All users loaded!"); // ✅ prints last
```

This loads the users one after another (about 600 ms). To load them all at the same time, you'll use `Promise.all` with `map` in [Running Promises Together](lesson:promise-combinators).

:::realworld
`async/await` is how most modern JavaScript is written. A typical **Node.js** server route looks like this:

```js
// When someone visits /users, load them from the database and send them back
app.get("/users", async (request, response) => {
  const users = await database.findAllUsers();
  response.json(users);
});
```

**React** and **Vue** apps load data in async functions when a page opens, and test tools, build scripts and command-line programs use `await` at almost every step.
:::

:::quiz
You need to save 3 files **one after another**, and print `"All saved!"` only after the last one is saved. `save(file)` returns a promise. Which code is correct?

- [ ] `files.forEach(async (file) => { await save(file); }); console.log("All saved!");`
- [x] `for (const file of files) { await save(file); } console.log("All saved!");`
- [ ] `files.forEach((file) => save(file)); console.log("All saved!");`
---
Only `for...of` pauses at each `await`, so every save finishes before the next one starts, and the message prints at the very end. `forEach` doesn't wait for promises, so in both other versions `"All saved!"` prints before any file is saved.
:::

## Practice time

All of these use fake "server" functions that return promises, so they work without an internet connection.

:::exercise Welcome back
`fetchUserName(id)` is a fake server call that returns a promise of a user's name. Write the async function `welcome(id)` that **awaits** the name and returns `"Welcome back, <name>!"`.

Example: `await welcome(1)` → `"Welcome back, Maya!"`

```js starter
const userNames = { 1: "Maya", 2: "Leo" };

// Fake server call: returns a promise of a user's name
function fetchUserName(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (userNames[id] === undefined) {
        reject(new Error(`User ${id} not found`));
      } else {
        resolve(userNames[id]);
      }
    }, 100);
  });
}

async function welcome(id) {
  // your code here
}
```

```js solution
const userNames = { 1: "Maya", 2: "Leo" };

// Fake server call: returns a promise of a user's name
function fetchUserName(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (userNames[id] === undefined) {
        reject(new Error(`User ${id} not found`));
      } else {
        resolve(userNames[id]);
      }
    }, 100);
  });
}

async function welcome(id) {
  const name = await fetchUserName(id);
  return `Welcome back, ${name}!`;
}
```

```js tests
test("welcome(1) fulfills with 'Welcome back, Maya!'", async () => {
  await expect(welcome(1)).resolves.toBe("Welcome back, Maya!");
});
test("welcome(2) fulfills with 'Welcome back, Leo!'", async () => {
  await expect(welcome(2)).resolves.toBe("Welcome back, Leo!");
});
test("returns a promise", () => {
  expect(welcome(1)).toBeInstanceOf(Promise);
});
test("uses await", () => {
  expect($code).toMatch(/await\s+fetchUserName/);
});
```

hint: Get the name with `const name = await fetchUserName(id);`
hint: Then `return` a template literal: `` `Welcome back, ${name}!` ``
:::

:::exercise Safe score loader
`fetchScore(player)` returns a promise of a player's score — or rejects if the player doesn't exist. Write the async function `loadScore(player)` that:

1. **awaits** `fetchScore(player)` and returns the score;
2. if that fails, prints `"Could not load score: <error message>"` and returns `0` instead.

`loadScore` should **never** reject. Use `try/catch`.

Examples: `await loadScore("alice")` → `120`; `await loadScore("zoe")` → prints `Could not load score: No player called zoe` and gives `0`.

```js starter
const scores = { alice: 120, bob: 85 };

// Fake server call: returns a promise of a player's score
function fetchScore(player) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (scores[player] === undefined) {
        reject(new Error(`No player called ${player}`));
      } else {
        resolve(scores[player]);
      }
    }, 100);
  });
}

async function loadScore(player) {
  // your code here
}
```

```js solution
const scores = { alice: 120, bob: 85 };

// Fake server call: returns a promise of a player's score
function fetchScore(player) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (scores[player] === undefined) {
        reject(new Error(`No player called ${player}`));
      } else {
        resolve(scores[player]);
      }
    }, 100);
  });
}

async function loadScore(player) {
  try {
    const score = await fetchScore(player);
    return score;
  } catch (error) {
    console.log(`Could not load score: ${error.message}`);
    return 0;
  }
}
```

```js tests
test("loadScore('alice') gives 120", async () => {
  await expect(loadScore("alice")).resolves.toBe(120);
});
test("loadScore('bob') gives 85", async () => {
  await expect(loadScore("bob")).resolves.toBe(85);
});
test("loadScore('zoe') gives 0 instead of rejecting", async () => {
  await expect(loadScore("zoe")).resolves.toBe(0);
});
test("prints 'Could not load score: No player called zoe'", async () => {
  await loadScore("zoe");
  expect($logs).toContain("Could not load score: No player called zoe");
});
test("uses try and catch", () => {
  expect($code).toMatch(/try\s*\{/);
  expect($code).toMatch(/catch\s*\(/);
});
```

hint: Put the `await fetchScore(player)` line inside `try { ... }` and return the score from there.
hint: In `catch (error) { ... }`, log the message with a template literal using `error.message`, then `return 0;`
:::

:::exercise Dashboard in parallel
A dashboard needs the weather **and** the news. Each fake function takes 300 ms. Write the async function `getDashboard()` that runs them **at the same time** and returns an object `{ weather, news }`.

It must finish in well under 600 ms — so don't wait for one before starting the other!

Example: `await getDashboard()` → `{ weather: "☀️ Sunny", news: "📰 JS is fun" }`

```js starter
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Each of these takes 300 ms
async function getWeather() {
  await delay(300);
  return "☀️ Sunny";
}
async function getNews() {
  await delay(300);
  return "📰 JS is fun";
}

async function getDashboard() {
  // 1. Start both (don't await yet!)
  // 2. Await both
  // 3. Return { weather, news }
}
```

```js solution
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Each of these takes 300 ms
async function getWeather() {
  await delay(300);
  return "☀️ Sunny";
}
async function getNews() {
  await delay(300);
  return "📰 JS is fun";
}

async function getDashboard() {
  const weatherPromise = getWeather();
  const newsPromise = getNews();
  const weather = await weatherPromise;
  const news = await newsPromise;
  return { weather, news };
}
```

```js tests
test("getDashboard() gives { weather: '☀️ Sunny', news: '📰 JS is fun' }", async () => {
  await expect(getDashboard()).resolves.toEqual({ weather: "☀️ Sunny", news: "📰 JS is fun" });
});
test("runs both at the same time: finishes in less than 500 ms", async () => {
  const start = Date.now();
  const result = await getDashboard();
  const elapsed = Date.now() - start;
  expect(result).toEqual({ weather: "☀️ Sunny", news: "📰 JS is fun" });
  expect(elapsed).toBeLessThan(500);
});
test("really waits for the data (takes at least 250 ms)", async () => {
  const start = Date.now();
  await getDashboard();
  expect(Date.now() - start).toBeGreaterThanOrEqual(250);
});
```

hint: Calling an async function **starts** it right away and gives you a promise: `const weatherPromise = getWeather();`
hint: Start both first, then `await` each promise: `const weather = await weatherPromise;`
hint: Return `{ weather, news }` — shorthand for `{ weather: weather, news: news }`.
:::

## Recap

:::summary
- An `async` function **always returns a promise**: `return value` fulfills it, `throw error` rejects it.
- `await promise` pauses the async function — not the whole program — until the promise settles, then gives you its value.
- `await` only works inside `async` functions (and at the top level of modules).
- If an awaited promise rejects, `await` throws: handle it with `try { ... } catch (error) { ... } finally { ... }`.
- Code before the first `await` runs immediately; the rest runs later.
- **Sequential**: `await` tasks one by one when each needs the previous result. **Parallel**: start independent tasks first, then `await` them.
- Forgetting `await` gives you a Promise instead of the value (often showing up as `undefined`).
- `forEach` doesn't wait for async callbacks — use `for...of` with `await` instead.
:::

:::glossary
- **async function**: A function marked with `async`. It always returns a promise and can use `await` inside.
- **await**: A keyword that pauses an async function until a promise settles, then gives back its value (or throws its error).
- **Sequential**: One after another — each task starts only after the previous one has finished.
- **Parallel**: Started together, so their waiting overlaps. JavaScript still runs one piece of code at a time, but the slow parts (timers, downloads) happen side by side.
:::

Next up: [Fetching data from the internet](lesson:fetch-api) — use `fetch` and `async/await` to load real data from a real server.
