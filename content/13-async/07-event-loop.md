---
id: event-loop
title: The Event Loop
subtitle: How one thread juggles everything
minutes: 25
---

In this module you've seen some puzzling things. `setTimeout(fn, 0)` runs *after* everything else. Promise callbacks seem to jump the queue ahead of timers. A long loop freezes everything. Time to open the hood! The **event loop** is the small, clever system that lets single-threaded JavaScript juggle timers, clicks, downloads and promises. Once you see how it works, "what order does this print in?" puzzles become something you can solve step by step — and you'll know why one slow loop can freeze a whole web page.

:::goals
- Describe the call stack, Web APIs, the task queue and the microtask queue
- Explain the steps of the event loop, in order
- Predict the output order of synchronous code, promises and timers
- Explain why long-running code freezes a page, and how to avoid it
:::

## The call stack: what's running right now

You met the **call stack** in the [recursion lesson](lesson:recursion): JavaScript's pile of function calls in progress. When a function is called, it goes on **top** of the stack. When it returns, it's taken **off**. Whatever is on top is what's running right now.

```js run
function getBread() {
  console.log("2. Getting bread");
}

function makeSandwich() {
  console.log("1. Making a sandwich");
  getBread();
  console.log("3. Sandwich done");
}

makeSandwich();
console.log("4. Eating");
```

Here's how the stack changes. We'll call the top-level script `main` — it's the first thing on the stack:

| Moment | Call stack (top on the right) | Prints |
| --- | --- | --- |
| `makeSandwich()` is called | `main → makeSandwich` | `1. Making a sandwich` |
| `getBread()` is called | `main → makeSandwich → getBread` | `2. Getting bread` |
| `getBread` returns | `main → makeSandwich` | `3. Sandwich done` |
| `makeSandwich` returns | `main` | `4. Eating` |
| the script ends | *(empty)* | |

The most important fact in this lesson: **there is only one call stack, and while it's busy, nothing else can run.** No timer callback, no click handler, no promise callback — they all have to wait until the stack is **empty**.

## Helpers outside JavaScript: Web APIs

If JavaScript can only do one thing at a time, who counts down your timers? Who downloads data for `fetch`? The answer: **the browser** (or Node.js, on a server). It gives JavaScript extra powers called **Web APIs** — timers, network requests, click and keyboard events and more — and does that work **outside** the call stack, in parallel.

Here's what really happens when you call `setTimeout(callback, 1000)`:

1. JavaScript hands the timer to the browser — and immediately moves on to the next line.
2. The browser counts 1000 ms, while JavaScript keeps running other code.
3. When the time is up, the browser puts `callback` into a **queue** (a waiting line).
4. When the call stack is empty, the **event loop** moves the callback onto the stack, and it runs.

```text
 ┌──────────────────────┐   hands over slow work   ┌─────────────────────────┐
 │      CALL STACK      │ ───────────────────────► │ WEB APIs (the browser)  │
 │   runs your code,    │                          │ timers, fetch, clicks…  │
 │  one thing at a time │                          └────────────┬────────────┘
 └──────────▲───────────┘                                       │ when done, the
            │                                                   │ callback waits here
            │   EVENT LOOP:                        ┌────────────▼────────────┐
            │   "Is the stack empty?               │ MICROTASK QUEUE (VIP)   │
            └──  Then move the next one in."  ◄─── │ TASK QUEUE              │
                                                   └─────────────────────────┘
```

:::analogy The restaurant kitchen
The **chef** is the call stack: one person who cooks one dish at a time. The **ovens, timers and delivery drivers** are the Web APIs: they work on their own, in parallel. When something is ready, its ticket goes onto the **order rail** — the queue. The **manager** is the event loop: they keep watching the chef, and the moment the chef's hands are free, they hand over the next ticket.

The chef never stops halfway through a dish to grab a new ticket — and that's exactly why a timer can't interrupt your code.
:::

## Two queues: tasks and microtasks

There isn't just one waiting line — there are **two**:

| Queue | What waits in it | Examples |
| --- | --- | --- |
| **Task queue** (also called the *macrotask* or *callback* queue) | Callbacks from timers and events | `setTimeout` and `setInterval` callbacks, clicks, key presses |
| **Microtask queue** | Promise reactions | `.then`, `.catch` and `.finally` callbacks, the rest of an async function after `await`, `queueMicrotask(fn)` |

The big difference: **the microtask queue is the VIP line.** Whenever the call stack becomes empty, the event loop runs **every** microtask — even new ones added while it's working through them — before it takes **one** single task.

:::analogy Express pass at a theme park
A ride has two lines: the regular line and the **express-pass** line. Every time a seat is free, **everyone** in the express line goes first. A regular rider only gets on when the express line is completely empty — and after that one regular rider, the staff check the express line again.
:::

`queueMicrotask(callback)` is a built-in function that puts a callback straight into the microtask queue. You'll rarely need it, but it makes the idea visible:

```js run
setTimeout(() => console.log("4. task: setTimeout callback"), 0);
queueMicrotask(() => console.log("2. microtask: queueMicrotask"));
Promise.resolve().then(() => console.log("3. microtask: promise .then"));
console.log("1. sync: normal code");
```

The timer was created **first** and has a delay of 0 — but it still runs **last**, because tasks wait until the microtask queue is empty.

:::quiz
Which of these wait in the **microtask** queue? (Select all that apply.)

- [x] A `.then` callback
- [ ] A `setTimeout` callback
- [x] The rest of an async function after an `await`
- [ ] A click handler
---
Promise reactions — `.then`/`.catch`/`.finally` callbacks and the code after `await` — are microtasks. Timer callbacks and event handlers like clicks are regular tasks.
:::

## The event loop, step by step

Now you know all the parts. Here's the loop itself:

1. Run the script until the call stack is **empty**.
2. Run **all** the microtasks, one by one, until the microtask queue is empty. (Microtasks added during this step run now too.)
3. The browser may update the screen.
4. Take the **one** oldest task from the task queue, and run it until the call stack is empty.
5. Go back to step 2 — forever. That's why it's called a **loop**.

Let's trace the most famous event loop puzzle. Guess the order first, then run it:

```js run
console.log("A: script start");

setTimeout(() => {
  console.log("E: timeout");
}, 0);

Promise.resolve()
  .then(() => console.log("C: promise 1"))
  .then(() => console.log("D: promise 2"));

console.log("B: script end");
```

| Loop step | What runs | Microtask queue after | Task queue after | Prints |
| --- | --- | --- | --- | --- |
| 1 | `console.log("A…")` | — | — | `A: script start` |
| 1 | `setTimeout(…, 0)` — the browser starts a 0 ms timer, which queues the callback almost at once | — | timeout | |
| 1 | `Promise.resolve().then(…)` — the promise is already fulfilled, so "promise 1" is queued | promise 1 | timeout | |
| 1 | `console.log("B…")` | promise 1 | timeout | `B: script end` |
| 2 | "promise 1" runs; its `.then` promise fulfills, so "promise 2" is queued | promise 2 | timeout | `C: promise 1` |
| 2 | "promise 2" runs | — | timeout | `D: promise 2` |
| 4 | the timeout callback runs | — | — | `E: timeout` |

Notice that "promise 2" was added to the microtask queue **during** step 2 — and it still ran before the timer. The VIP line is emptied completely before any task gets a turn.

## Predicting output order

For almost every puzzle, three rules are enough:

1. **Synchronous code first** — all of it, top to bottom.
2. Then **microtasks**: promise callbacks and code after `await`, in the order they were queued.
3. Then **tasks**: timer callbacks, **one at a time** — with all the microtasks running again after *each* task.

There's one twist with async functions: the code **before** the first `await` is ordinary synchronous code. Only the part *after* the `await` waits in the microtask queue:

```js run
async function brew() {
  console.log("B: start brewing (sync!)");
  await null;
  console.log("D: brewing done (microtask)");
}

console.log("A: before");
brew();
console.log("C: after");
```

(`await null` waits for a value that's ready immediately — but the rest of the function still has to wait its turn in the microtask queue.)

And here's rule 3 in action — microtasks run **between** tasks:

```js run
setTimeout(() => {
  console.log("1. timeout 1");
  Promise.resolve().then(() => console.log("2. promise queued inside timeout 1"));
}, 0);

setTimeout(() => console.log("3. timeout 2"), 0);
```

After the first timer's callback finishes, the event loop goes back to step 2 and empties the microtask queue — so the promise callback runs **before** the second timer.

:::mistake Using a timer to "wait" for async work
Once you know timers run late, it's tempting to use them to wait for data:

```js
let user;
getUser(1).then((result) => {
  user = result;
});
setTimeout(() => console.log(user.name), 1000); // ❌ hoping 1 second is "long enough"
```

Sometimes the data arrives in 50 ms; on a slow phone connection it might take 5 seconds. Guessing a delay creates bugs that only happen *sometimes* — the hardest kind to find. Use the result where it actually arrives: inside `.then`, or after `await`.
:::

Time to test your event loop instincts!

:::quiz
What does this print?

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
```

- [ ] 1, 2, 3, 4
- [ ] 1, 4, 2, 3
- [x] 1, 4, 3, 2
- [ ] 1, 3, 4, 2
---
Synchronous code first: `1`, `4`. Then the microtask (the `.then` callback): `3`. Finally the task (the timer callback): `2`.
:::

:::quiz
What does this print?

```js
async function run() {
  console.log("A");
  await null;
  console.log("B");
}

setTimeout(() => console.log("C"), 0);
run();
console.log("D");
```

- [ ] A, B, C, D
- [x] A, D, B, C
- [ ] D, A, B, C
- [ ] A, D, C, B
---
`run()` prints `A` synchronously and pauses at `await`. Then `D` prints (still synchronous). Now the stack is empty: the microtask (the rest of `run`) prints `B`. Only then does the timer task print `C`.
:::

## Why long code freezes the page

While the call stack is busy, the event loop is **stuck** — it can't run timers, handle clicks, or update the screen. Watch a timer that asked for 100 ms:

```js run
const start = Date.now();

setTimeout(() => {
  console.log(`⏰ Timer fired after ${Date.now() - start} ms`); // about 1000, not 100!
}, 100);

// Heavy work that keeps the call stack busy for about 1 second
let count = 0;
while (Date.now() - start < 1000) {
  count++;
}
console.log("Heavy work finished"); // prints first
```

The browser's timer finished at 100 ms and put the callback in the task queue on time. But the callback had to wait there until the loop was done and the call stack was empty — about 900 ms late.

On a real web page, the same thing means: buttons don't respond, typing lags, animations freeze, and eventually the browser shows a "Page Unresponsive" warning. Screens update about **60 times a second** — roughly every 16 ms. When your code runs longer than that in one go, animations stutter. Developers call that **jank**.

Microtasks can freeze a page too: since **all** microtasks run before anything else, a promise chain that keeps adding new microtasks forever would block timers, clicks and screen updates just like an infinite loop.

:::quiz
Does `setTimeout(fn, 100)` guarantee that `fn` runs after exactly 100 ms?

- [ ] Yes, timers are exact
- [x] No — 100 ms is the minimum; if the call stack is busy, the callback waits longer
- [ ] No — it can run earlier than 100 ms if JavaScript has nothing else to do
---
The browser puts the callback in the task queue after 100 ms, but it only runs once the call stack is empty and all microtasks are done. Busy code makes it late; it is never early.
:::

## Keeping the page smooth

The goal: never keep the call stack busy for long, so the event loop gets a turn often. Three habits help:

1. **Keep each piece of work short.**
2. **Split big jobs into chunks**, and between chunks hand control back to the event loop with a 0 ms timer, so clicks and screen updates get a turn.
3. For really heavy work (photo filters, huge calculations), use a **Web Worker** — a separate background thread that has its own call stack. Fun fact: the console examples in this app run inside a Web Worker, which is how an infinite loop can be stopped without freezing the lesson page!

Here's the chunking trick in action:

```js run
function pause() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function processOrders(total) {
  for (let i = 1; i <= total; i++) {
    // ...the real work for order number i would go here...
    if (i % 1000 === 0) {
      console.log(`Processed ${i} orders, pausing so the page can breathe`);
      await pause();
    }
  }
  console.log("✅ All orders processed");
}

setTimeout(() => console.log("👆 A click was handled in between!"), 0);
processOrders(3000);
```

Each `await pause()` puts the rest of the work **behind** anything already waiting in the task queue — so the "click" gets handled in the middle of the job instead of after it.

Why a **timer**, and not something quicker like `await null`? Because `await null` only queues a *microtask* — and the event loop runs all microtasks before any click or screen update. To really let the page breathe, the rest of your work has to wait in the **task** queue.

:::realworld
- **Google Docs**, **Figma** and online games must keep every piece of work tiny, so typing and animation stay smooth at 60 frames per second.
- **Node.js servers** run on an event loop too. One slow calculation blocks *every* user's request at once — which is why server code uses async functions for files, databases and network calls.
- When a site feels "stuck" for a second after you click, a long task is usually hogging the call stack. The **Performance** tab in DevTools marks these long tasks in red.
:::

## Practice time

:::exercise Predict the order
Read this code **without running it** and work out the order in which the six labels are printed:

```js
async function task() {
  console.log("async start");
  await null;
  console.log("async end");
}

console.log("start");
setTimeout(() => console.log("timeout"), 0);
task();
Promise.resolve().then(() => console.log("promise"));
console.log("end");
```

Fill the array `order` with the six labels, in the order they're printed.

```js starter
// Put the six labels in the order they are printed:
// "start", "end", "timeout", "promise", "async start", "async end"
const order = [];
```

```js solution
const order = ["start", "async start", "end", "async end", "promise", "timeout"];
```

```js tests
test("order has all 6 labels", () => {
  expect(order).toHaveLength(6);
});
test("synchronous code comes first: start, async start, end", () => {
  expect(order.slice(0, 3)).toEqual(["start", "async start", "end"]);
});
test("then the microtasks, in the order they were queued: async end, promise", () => {
  expect(order.slice(3, 5)).toEqual(["async end", "promise"]);
});
test("the timer task comes last", () => {
  expect(order[5]).toBe("timeout");
});
```

hint: Step 1: list only the synchronous logs. Remember that `task()` runs right away up to its `await`.
hint: Step 2: microtasks run in the order they were queued. `task()` reached its `await` before the `Promise.resolve().then(...)` line ran.
hint: Step 3: the timer callback is a task, so it runs after all the microtasks.
:::

:::exercise Microtask or task?
Write a function `scheduleBoth(microJob, taskJob)` that schedules two functions without running them right away:

- `microJob` as a **microtask** — use `queueMicrotask(microJob)` or `Promise.resolve().then(microJob)`.
- `taskJob` as a **task** — use `setTimeout(taskJob, 0)`.

If it works, `microJob` always runs before `taskJob` — and even before timers that were set earlier!

```js starter
function scheduleBoth(microJob, taskJob) {
  // your code here
}

// Try it (remove the // to run it):
// scheduleBoth(() => console.log("micro"), () => console.log("task"));
```

```js solution
function scheduleBoth(microJob, taskJob) {
  setTimeout(taskJob, 0);
  queueMicrotask(microJob);
}
```

```js tests
test("neither job runs right away", () => {
  const calls = [];
  scheduleBoth(() => calls.push("micro"), () => calls.push("task"));
  expect(calls).toEqual([]);
});
test("the microtask runs before the task", async () => {
  const calls = [];
  scheduleBoth(() => calls.push("micro"), () => calls.push("task"));
  await $wait(50);
  expect(calls).toEqual(["micro", "task"]);
});
test("the microtask even beats a timer that was set earlier", async () => {
  const calls = [];
  setTimeout(() => calls.push("earlier timer"), 0);
  scheduleBoth(() => calls.push("micro"), () => calls.push("task"));
  await $wait(50);
  expect(calls).toEqual(["micro", "earlier timer", "task"]);
});
```

hint: Pass the functions themselves — no `()` after their names: `setTimeout(taskJob, 0);`
hint: For the microtask: `queueMicrotask(microJob);`
:::

:::exercise Don't freeze the page
Adding up a huge list in one go would block the event loop. Write the async function `sumInChunks(numbers, chunkSize)` that:

1. adds up all the `numbers`,
2. but after every `chunkSize` numbers, runs `await pause();` to give the event loop a turn,
3. and returns the total.

The `pause` helper is ready for you.

Example: `await sumInChunks([1, 2, 3, 4, 5], 2)` → `15` (pausing after the 2nd and 4th numbers).

```js starter
// Gives the event loop a chance to run other tasks
function pause() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function sumInChunks(numbers, chunkSize) {
  let total = 0;
  // your code here
  return total;
}
```

```js solution
// Gives the event loop a chance to run other tasks
function pause() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function sumInChunks(numbers, chunkSize) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
    if ((i + 1) % chunkSize === 0) {
      await pause();
    }
  }
  return total;
}
```

```js tests
test("sumInChunks([1, 2, 3, 4, 5], 2) gives 15", async () => {
  await expect(sumInChunks([1, 2, 3, 4, 5], 2)).resolves.toBe(15);
});
test("works when chunkSize is bigger than the list: sumInChunks([5, 5], 10) gives 10", async () => {
  await expect(sumInChunks([5, 5], 10)).resolves.toBe(10);
});
test("lets other tasks run in between: a waiting timer runs before the sum is finished", async () => {
  const numbers = [];
  for (let n = 1; n <= 100; n++) {
    numbers.push(n);
  }
  let timerRan = false;
  setTimeout(() => {
    timerRan = true;
  }, 0);
  const total = await sumInChunks(numbers, 10);
  expect(total).toBe(5050);
  expect(timerRan).toBe(true);
});
test("uses await pause()", () => {
  expect($code).toMatch(/await\s+pause\(\)/);
});
```

hint: Loop over the numbers with a classic `for` loop and add each one to `total`.
hint: You've added `i + 1` numbers so far. When `(i + 1) % chunkSize === 0`, it's time for a break.
hint: Inside that `if`, write `await pause();`
:::

## Recap

:::summary
- JavaScript runs code on a single **call stack**: one function at a time, and nothing else runs until the stack is empty.
- Slow work like timers, `fetch` and clicks is handled by the browser's **Web APIs**; when it's done, its callback waits in a queue.
- The **task queue** holds timer and event callbacks. The **microtask queue** holds promise callbacks (`.then/.catch/.finally`) and the code after `await`.
- The **event loop**: run the script → run **all** microtasks → (update the screen) → run **one** task → run all microtasks again → and so on, forever.
- Output order rule of thumb: **synchronous code → microtasks (promises, `await`) → tasks (timers)**.
- The code in an async function **before** its first `await` runs synchronously.
- Long-running code blocks the event loop: timers fire late, clicks wait and the page freezes. Split big jobs into chunks with `await` on a 0 ms timer, or move them to a Web Worker.
:::

:::glossary
- **Event loop**: The never-ending process that moves waiting callbacks onto the call stack whenever it's empty — all microtasks first, then one task.
- **Task queue**: The waiting line for callbacks from timers and events like clicks. Also called the macrotask or callback queue.
- **Microtask queue**: The high-priority waiting line for promise callbacks and code after `await`. It's emptied completely before the next task runs.
- **Web APIs**: Extra features the browser gives JavaScript — like timers, `fetch` and events — which do their work outside the call stack.
- **Web Worker**: A separate background thread where heavy JavaScript can run without freezing the page.
:::

Next up: [What Is the DOM?](lesson:dom-intro) — step into the browser and start bringing web pages to life with JavaScript.
