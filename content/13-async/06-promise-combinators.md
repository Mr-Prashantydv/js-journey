---
id: promise-combinators
title: Running Promises Together
subtitle: all, allSettled, race and any
minutes: 25
---

A dashboard app shows the weather, the news and your calendar. Loading them one after another wastes time, and starting each one by hand gets messy when there are ten or a hundred of them. JavaScript has four built-in tools for juggling many promises at once: `Promise.all`, `Promise.allSettled`, `Promise.race` and `Promise.any`. Each one answers a different question: *Did everything work? How did each one go? What finished first? What succeeded first?*

:::goals
- Run many promises at the same time and wait for all of them with `Promise.all`
- Get every result, success or failure, with `Promise.allSettled`
- Add a timeout with `Promise.race`
- Take the first success with `Promise.any`
- Pick the right tool for a job
:::

## Many promises at once

:::analogy The food court
You and three friends are hungry at a food court. Instead of queuing at the pizza stall, *then* the noodle stall, *then* the taco stall, you split up: each friend goes to a different stall **at the same time**. Then you wait at the table until **everyone** is back. Lunch arrives after the *slowest* stall, not after all of them added together.
:::

That's exactly what these four functions do. Each one takes an **array of promises** and gives you back **one new promise**. They're often called promise **combinators**, because they combine many promises into one:

| Combinator | Waits until... | Fulfills with... | Rejects when... |
| --- | --- | --- | --- |
| `Promise.all` | all fulfill (or one rejects) | an array of all the values | **any** promise rejects |
| `Promise.allSettled` | all have settled | an array describing each result | never |
| `Promise.race` | the first one settles | that first value | the first one to settle rejects |
| `Promise.any` | the first one fulfills | that first value | **all** of them reject |

Here's the time difference in action:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function getWeather() {
  await delay(400);
  return "☀️ 22°C";
}
async function getNews() {
  await delay(400);
  return "📰 New JS course launched";
}
async function getEvents() {
  await delay(400);
  return "📅 Dentist at 3pm";
}

console.time("one by one");
await getWeather();
await getNews();
await getEvents();
console.timeEnd("one by one"); // one by one: about 1200 ms

console.time("all together");
const results = await Promise.all([getWeather(), getNews(), getEvents()]);
console.timeEnd("all together"); // all together: about 400 ms
console.log(results); // ["☀️ 22°C", "📰 New JS course launched", "📅 Dentist at 3pm"]
```

One detail matters a lot: the work **starts** when you *call* `getWeather()`, `getNews()` and `getEvents()` while building the array. `Promise.all` doesn't run anything itself — it only **waits** for promises that are already on their way.

## Promise.all: wait for everything

Use `Promise.all` when you need **all** the results before you can continue. Combined with array destructuring, it reads beautifully:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function loadProfile() {
  await delay(300);
  return { name: "Maya" };
}
async function loadSettings() {
  await delay(100);
  return { theme: "dark" };
}
async function loadAvatar() {
  await delay(200);
  return "maya.png";
}

const [profile, settings, avatar] = await Promise.all([
  loadProfile(),
  loadSettings(),
  loadAvatar(),
]);

console.log(profile.name); // Maya
console.log(settings.theme); // dark
console.log(avatar); // maya.png
```

The settings finished **first**, but they're still in the **second** position. `Promise.all` always gives the results in the same order as the array you passed in — never in the order they finished.

### One failure fails everything

`Promise.all` is all-or-nothing. If **any** promise rejects, the whole thing rejects right away with that error — it doesn't wait for the others. This is called **failing fast**:

```js run
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function loadProfile() {
  await delay(300);
  return { name: "Maya" };
}
async function loadSettings() {
  await delay(100);
  throw new Error("Settings server is down");
}

try {
  const [profile, settings] = await Promise.all([loadProfile(), loadSettings()]);
  console.log(profile, settings);
} catch (error) {
  console.log("❌ Page failed to load:", error.message); // ❌ Page failed to load: Settings server is down
}
```

The error arrives after about 100 ms, without waiting for the profile. That's perfect when the page is useless without every piece — and too harsh when it isn't (that's what `allSettled` is for).

### The map + Promise.all pattern

Remember how `await` inside `forEach` didn't wait? Here's the professional way to load a whole list **at the same time**: `map` each item to a promise, then wait for all of them:

```js run
function getUser(id) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id, name: `User ${id}` }), 300);
  });
}

const ids = [1, 2, 3, 4, 5];
const users = await Promise.all(ids.map((id) => getUser(id)));

console.log(users.map((user) => user.name)); // ["User 1", "User 2", "User 3", "User 4", "User 5"]
```

Five users in about 300 ms instead of 1500 ms. You'll see this pattern in real code everywhere. (And with an empty array, `Promise.all([])` fulfills right away with `[]`.)

:::quiz
`delayedValue(value, ms)` returns a promise that fulfills with `value` after `ms` milliseconds. What does this print?

```js
const results = await Promise.all([
  delayedValue("slow", 300),
  delayedValue("fast", 100),
]);
console.log(results);
```

- [ ] ["fast", "slow"]
- [x] ["slow", "fast"]
- [ ] ["fast"]
- [ ] ["slow"]
---
`Promise.all` keeps the results in the **same order as the input array**, no matter which promise finished first. `"fast"` finishes first but stays in position 2.
:::

## Promise.allSettled: every result, no matter what

Sometimes partial success is fine. If you send a newsletter to 1,000 people and 3 addresses are broken, you don't want to stop everything — you want a **report**. That's `Promise.allSettled`: it waits for **every** promise to settle and **never rejects**.

Each item in its result array is an object describing what happened:

- `{ status: "fulfilled", value: ... }` — this one worked.
- `{ status: "rejected", reason: ... }` — this one failed; `reason` is the error.

```js run
function sendEmail(address) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (address.includes("@")) {
        resolve(`Sent to ${address}`);
      } else {
        reject(new Error(`Invalid address: ${address}`));
      }
    }, 200);
  });
}

const addresses = ["maya@mail.com", "leo-at-mail", "zoe@mail.com"];
const results = await Promise.allSettled(addresses.map((address) => sendEmail(address)));

console.log(results[0]); // { status: "fulfilled", value: "Sent to maya@mail.com" }
console.log(results[1].status, "-", results[1].reason.message); // rejected - Invalid address: leo-at-mail

const sentCount = results.filter((result) => result.status === "fulfilled").length;
console.log(`${sentCount} of ${results.length} emails sent`); // 2 of 3 emails sent
```

:::realworld
- **Photo uploads** in apps like Google Photos: "12 photos uploaded, 2 failed — retry?"
- **Dashboards** with independent widgets: if the weather box fails, the news and calendar should still appear.
- **Notifications**: sending a push message to all of a user's devices, and cleaning up the ones that failed.
:::

## Promise.race: first to finish wins

`Promise.race` settles as soon as the **first** promise settles — whether that's a success **or** a failure — and copies its result. The classic use is a **timeout**: race the real work against a timer that rejects.

```js run
function timeout(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error(`Timed out after ${ms} ms`)), ms);
  });
}

function slowServer() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("📦 Here's your data"), 1500);
  });
}

try {
  const data = await Promise.race([slowServer(), timeout(500)]);
  console.log(data);
} catch (error) {
  console.log("⏰", error.message); // ⏰ Timed out after 500 ms
}
```

It's like a quiz show buzzer with a countdown clock: if nobody answers before the clock runs out, the round ends without an answer. Users would rather see "This is taking too long — try again?" than a spinner that spins forever.

:::try
Change `timeout(500)` to `timeout(2000)` and run again. Now the server wins the race and you get the data.
:::

Note that the loser **keeps running**: `Promise.race` doesn't stop the slower promises — the slow server keeps working in the background, and its result is ignored. (For real `fetch` requests, modern browsers can cancel the request too: `fetch(url, { signal: AbortSignal.timeout(5000) })` gives up after 5 seconds.)

:::quiz
`delayedValue` fulfills after a delay, and `delayedError` rejects after a delay. What happens here?

```js
const winner = await Promise.race([
  delayedValue("tortoise", 500),
  delayedError("The hare tripped", 100),
]);
```

- [ ] `winner` is `"tortoise"`, because race skips errors
- [x] The race rejects with the "The hare tripped" error, because it settled first
- [ ] It waits for both and gives `["tortoise", error]`
- [ ] `winner` is `undefined`
---
`Promise.race` copies whatever happens **first** — success or failure. The rejection at 100 ms comes first, so the whole race rejects. If you want to skip failures and wait for the first *success*, that's `Promise.any`.
:::

## Promise.any: first success wins

`Promise.any` waits for the **first promise that fulfills**, ignoring rejections along the way. It only rejects if **every** promise rejects — and then it rejects with an **`AggregateError`**, a special error that holds all the individual errors in its `errors` array.

:::analogy Calling pizza places
You call three pizza places at once. The first one that says "Yes, we deliver!" gets your order. The ones that say "Sorry, we're closed" don't matter — unless *all three* are closed, and then you know it's a cereal night.
:::

```js run
function askServer(name, ms, isWorking) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (isWorking) {
        resolve(`✅ Video loaded from ${name}`);
      } else {
        reject(new Error(`${name} is down`));
      }
    }, ms);
  });
}

const video = await Promise.any([
  askServer("Server A (Europe)", 100, false),
  askServer("Server B (USA)", 300, true),
  askServer("Server C (Asia)", 500, true),
]);
console.log(video); // ✅ Video loaded from Server B (USA)
```

Server A answered first, but with a failure, so `any` ignored it and took Server B's success. When everything fails, you get the `AggregateError`:

```js run
function askServer(name, ms, isWorking) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (isWorking) {
        resolve(`✅ Video loaded from ${name}`);
      } else {
        reject(new Error(`${name} is down`));
      }
    }, ms);
  });
}

try {
  await Promise.any([askServer("Server A", 100, false), askServer("Server B", 200, false)]);
} catch (error) {
  console.log(error.name); // AggregateError
  console.log(error.errors.map((err) => err.message)); // ["Server A is down", "Server B is down"]
}
```

Big websites keep copies of the same files on many servers around the world (called **mirrors**). Asking several and taking the first good answer makes downloads fast *and* reliable.

## Choosing the right tool

| You want... | Use |
| --- | --- |
| Every result, and the whole task fails if any part fails | `Promise.all` |
| Every result, even if some of them fail | `Promise.allSettled` |
| Whatever happens first — usually for a timeout | `Promise.race` |
| The first success; failures only matter if *everything* fails | `Promise.any` |

:::mistake Passing functions instead of promises
The combinators need **promises** — so call your functions, with `()`:

```js run
async function getUser() {
  return "Maya";
}
async function getPosts() {
  return ["Hello!"];
}

const results = await Promise.all([getUser, getPosts]); // ❌ forgot the ()
console.log(results); // [[Function: getUser], [Function: getPosts]]
```

Values that aren't promises are treated as "already done", so you get the functions themselves back — and nothing ever ran. The fix: `Promise.all([getUser(), getPosts()])`.
:::

Another common mistake is using `Promise.all` where `Promise.allSettled` fits better: then one small failure (say, a broken avatar image) blanks out a whole page that could have shown everything else.

:::quiz
You're sending a birthday message to 50 friends, and afterwards you want a list of which messages failed. Which should you use?

- [ ] `Promise.all`
- [x] `Promise.allSettled`
- [ ] `Promise.race`
- [ ] `Promise.any`
---
You want **every** outcome, including failures, and one failed message shouldn't stop the report. `Promise.allSettled` never rejects and tells you the status of each one. `Promise.all` would reject at the first failure and lose the other results.
:::

:::quiz
A checkout page needs the cart, the shipping price and the delivery address. Without **any one** of them, the page can't be shown. Which should you use?

- [x] `Promise.all`
- [ ] `Promise.allSettled`
- [ ] `Promise.race`
- [ ] `Promise.any`
---
You need **all three**, and one failure means the page can't work anyway — exactly `Promise.all`'s all-or-nothing behavior. It also fails fast, so you can show an error message sooner.
:::

## Practice time

:::exercise Shopping total
`fetchPrice(item)` is a fake server call that takes 100 ms and returns a promise of an item's price. Write the async function `getTotal(items)` that fetches **all** the prices **at the same time** with `Promise.all`, and returns their sum.

Example: `await getTotal(["apple", "bread", "milk"])` → `6.5`

```js starter
const priceList = { apple: 1.5, bread: 3, milk: 2, cheese: 6 };

// Fake server call: returns a promise of an item's price (takes 100 ms)
function fetchPrice(item) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(priceList[item] ?? 0), 100);
  });
}

async function getTotal(items) {
  // your code here
}
```

```js solution
const priceList = { apple: 1.5, bread: 3, milk: 2, cheese: 6 };

// Fake server call: returns a promise of an item's price (takes 100 ms)
function fetchPrice(item) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(priceList[item] ?? 0), 100);
  });
}

async function getTotal(items) {
  const prices = await Promise.all(items.map((item) => fetchPrice(item)));
  return prices.reduce((sum, price) => sum + price, 0);
}
```

```js tests
test("getTotal(['apple', 'bread', 'milk']) gives 6.5", async () => {
  await expect(getTotal(["apple", "bread", "milk"])).resolves.toBe(6.5);
});
test("getTotal([]) gives 0", async () => {
  await expect(getTotal([])).resolves.toBe(0);
});
test("loads 4 prices at the same time (in less than 300 ms)", async () => {
  const start = Date.now();
  const total = await getTotal(["apple", "bread", "milk", "cheese"]);
  expect(total).toBe(12.5);
  expect(Date.now() - start).toBeLessThan(300);
});
test("uses Promise.all", () => {
  expect($code).toMatch(/Promise\.all\s*\(/);
});
```

hint: Turn the items into promises with `items.map((item) => fetchPrice(item))`.
hint: `const prices = await Promise.all(...)` gives you an array of numbers.
hint: Add them up with `prices.reduce((sum, price) => sum + price, 0)` — the `0` makes the empty list work.
:::

:::exercise Invite report
`sendInvite(email)` is a fake server call that fails for addresses without an `"@"`. Write the async function `sendAllInvites(emails)` that sends **all** the invites at the same time and returns a report object:

```js
{ sent: [/* emails that worked */], failed: [/* emails that failed */] }
```

Keep the emails in their original order. `sendAllInvites` must **never** reject — use `Promise.allSettled`.

Example: `await sendAllInvites(["maya@mail.com", "oops", "leo@mail.com"])` → `{ sent: ["maya@mail.com", "leo@mail.com"], failed: ["oops"] }`

```js starter
// Fake server call: "sends" an invite. Fails for addresses without "@".
function sendInvite(email) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.includes("@")) {
        resolve(email);
      } else {
        reject(new Error(`Bad address: ${email}`));
      }
    }, 100);
  });
}

async function sendAllInvites(emails) {
  // your code here
}
```

```js solution
// Fake server call: "sends" an invite. Fails for addresses without "@".
function sendInvite(email) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.includes("@")) {
        resolve(email);
      } else {
        reject(new Error(`Bad address: ${email}`));
      }
    }, 100);
  });
}

async function sendAllInvites(emails) {
  const results = await Promise.allSettled(emails.map((email) => sendInvite(email)));
  const sent = emails.filter((email, index) => results[index].status === "fulfilled");
  const failed = emails.filter((email, index) => results[index].status === "rejected");
  return { sent, failed };
}
```

```js tests
test("a mix of good and bad addresses gives the right report", async () => {
  const report = await sendAllInvites(["maya@mail.com", "oops", "leo@mail.com"]);
  expect(report).toEqual({ sent: ["maya@mail.com", "leo@mail.com"], failed: ["oops"] });
});
test("when every address is good, failed is empty", async () => {
  const report = await sendAllInvites(["a@b.com", "c@d.com"]);
  expect(report).toEqual({ sent: ["a@b.com", "c@d.com"], failed: [] });
});
test("never rejects, even when every invite fails", async () => {
  await expect(sendAllInvites(["nope", "nah"])).resolves.toEqual({ sent: [], failed: ["nope", "nah"] });
});
test("uses Promise.allSettled", () => {
  expect($code).toMatch(/Promise\.allSettled\s*\(/);
});
```

hint: `const results = await Promise.allSettled(emails.map((email) => sendInvite(email)));`
hint: `results[i]` belongs to `emails[i]`. Each result has a `status`: `"fulfilled"` or `"rejected"`.
hint: `filter` gives you the index as its second parameter: `emails.filter((email, index) => results[index].status === "fulfilled")`
:::

:::exercise Add a timeout
Write a reusable helper `withTimeout(promise, ms)`. It returns a promise that:

- settles **like `promise`** (same value, or same error) if `promise` settles within `ms` milliseconds;
- otherwise **rejects** with `new Error("Timed out")` after `ms` milliseconds.

Use `Promise.race`.

Example: `withTimeout(delay(1000), 200)` → rejects with `"Timed out"` after about 200 ms.

```js starter
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout(promise, ms) {
  // your code here
}

// Try it (remove the // to run it):
// withTimeout(delay(1000), 200).catch((error) => console.log(error.message));
```

```js solution
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout(promise, ms) {
  const timer = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("Timed out")), ms);
  });
  return Promise.race([promise, timer]);
}
```

```js tests
test("a fast promise wins: gives its value ('done')", async () => {
  const fast = delay(50).then(() => "done");
  await expect(withTimeout(fast, 300)).resolves.toBe("done");
});
test("a slow promise loses: rejects with 'Timed out' (without waiting for it)", async () => {
  const slow = delay(600).then(() => "too late");
  const start = Date.now();
  await expect(withTimeout(slow, 100)).rejects.toThrow("Timed out");
  expect(Date.now() - start).toBeLessThan(400);
});
test("if the promise itself fails first, its error passes through", async () => {
  const failing = delay(50).then(() => {
    throw new Error("Server error");
  });
  failing.catch(() => {});
  await expect(withTimeout(failing, 300)).rejects.toThrow("Server error");
});
test("uses Promise.race", () => {
  expect($code).toMatch(/Promise\.race\s*\(/);
});
```

hint: Make a second promise that only ever rejects: `new Promise((resolve, reject) => { setTimeout(() => reject(new Error("Timed out")), ms); })`
hint: Race the two: `return Promise.race([promise, timer]);`
:::

## Recap

:::summary
- Promise combinators take an **array of promises** and return **one** promise. Call your functions first (so the work starts), then let the combinator wait.
- `Promise.all([...])` fulfills with an array of all the values, in the **same order as the input**, and rejects as soon as **any** promise rejects.
- `await Promise.all(items.map((item) => load(item)))` loads a whole list at the same time.
- `Promise.allSettled([...])` waits for every promise and never rejects; each result is `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.
- `Promise.race([...])` copies the **first** promise to settle, success or failure — great for timeouts.
- `Promise.any([...])` fulfills with the **first success**, and rejects with an `AggregateError` only if every promise rejects.
- Combinators don't cancel the slower promises: those keep running, and their results are ignored.
:::

:::glossary
- **Promise combinator**: A function that combines several promises into one, like `Promise.all` or `Promise.race`.
- **Timeout**: A time limit. If something takes longer than the limit, you stop waiting and treat it as a failure.
- **AggregateError**: An error that bundles several errors together in its `errors` array. `Promise.any` rejects with one when every promise fails.
:::

Next up: [The event loop](lesson:event-loop) — look under the hood and learn exactly *when* each piece of async code runs.
