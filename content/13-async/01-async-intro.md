---
id: async-intro
title: Sync vs Async & Timers
subtitle: How JavaScript waits without freezing
minutes: 20
---

Until now, every line of your code ran instantly, one after another. But real apps spend a lot of their time **waiting**: for a server to answer, for a timer to finish, for you to tap a button. If JavaScript stopped everything while it waited, your page would freeze. In this lesson you'll learn how JavaScript waits *without* freezing — and you'll write your first code that runs **later**.

Async is the topic where many learners feel lost at first. That's completely normal! We'll go slowly, with timelines that show exactly what happens and when.

:::goals
- Explain the difference between synchronous and asynchronous code
- Run code later with `setTimeout` and repeatedly with `setInterval`
- Cancel timers with `clearTimeout` and `clearInterval`
- Predict the order of the output when timers are involved
:::

## One line at a time

All the code you've written so far is **synchronous** (often shortened to *sync*). That means each line runs **in order**, and the next line waits until the previous one is completely finished:

```js run
console.log("1. Wake up");
console.log("2. Brush teeth");
console.log("3. Eat breakfast");
```

That's perfect when every step is instant. But what happens when one step is slow? Let's fake a slow step. The loop below keeps checking the clock until 1 second has passed (`Date.now()` gives the current time in milliseconds):

```js run
console.log("Start downloading photo...");

const start = Date.now();
while (Date.now() - start < 1000) {
  // Do nothing — only wait until 1 second has passed
}

console.log("Photo downloaded!");
console.log("Now you can click buttons again");
```

Run it and notice the pause. During that second, JavaScript couldn't do **anything else**. On a real web page, buttons wouldn't respond, scrolling would freeze, and animations would stop. Code like this is called **blocking** code.

Why does it block? Because JavaScript is **single-threaded**: it has only **one** "worker" that runs your code, so it can only do one thing at a time.

:::analogy The restaurant with one waiter
Imagine a restaurant with only **one waiter**. That waiter is JavaScript.

- ❌ **A blocking waiter** takes your order, walks to the kitchen, and *stands there watching the chef* for 20 minutes until your food is ready. Every other table waits. Nobody even gets water.
- ✅ **A smart waiter** takes your order, hands it to the kitchen, and goes off to serve other tables. When your food is ready, the kitchen **rings a bell**, and the waiter brings it over.

The smart waiter is still one person doing one thing at a time — but they never stand around waiting. That's **asynchronous** JavaScript.
:::

**Asynchronous** (*async*) code starts a slow job and then **moves on** right away. When the slow job finishes, JavaScript comes back and runs the code that handles the result. We say JavaScript is **non-blocking**: it hands slow work (like timers and downloads) to the browser and keeps going.

:::realworld
Async code is everywhere in the apps you use:
- **Instagram** loads new posts while you keep scrolling through the old ones.
- **Google Maps** downloads new map pieces in the background as you drag the map.
- **WhatsApp** shows new messages the moment they arrive, without you pressing anything.
- **Google Docs** auto-saves a few seconds after you stop typing.
:::

## setTimeout: run code later

The simplest async tool is `setTimeout`. It asks JavaScript to run a function **later**, after a delay:

```js
setTimeout(callback, delayInMs);
```

| Part | What it means |
| --- | --- |
| `setTimeout` | A built-in function: "please run something later". |
| `callback` | The function to run later. Remember [callbacks](lesson:callbacks)? You hand over the function, and it gets called for you. |
| `delayInMs` | How long to wait, in **milliseconds** (ms). 1000 ms = 1 second. |

Before you press Run, try to guess the order of the three lines:

```js run
console.log("Ordering pizza...");

setTimeout(() => {
  console.log("🍕 Pizza is ready!");
}, 1000);

console.log("Setting the table while we wait");
```

Here is what happened, as a **timeline**:

```text
t = 0ms      Ordering pizza...
t = 0ms      Setting the table while we wait
t = 1000ms   🍕 Pizza is ready!
```

This is the key idea of the whole module: **`setTimeout` does not pause your code.** It *schedules* the function — like setting a kitchen timer — and returns right away. So the last line runs immediately. One second later, the timer goes off and the callback runs.

You can also pass a **named** function. Any extra values after the delay are handed to your function as arguments:

```js run
function remind(task) {
  console.log(`⏰ Reminder: ${task}`);
}

setTimeout(remind, 500, "Drink water");
setTimeout(remind, 1000, "Stretch your legs");
console.log("Reminders scheduled!");
```

:::mistake Calling the function instead of passing it
```js
setTimeout(remind(), 1000); // ❌ runs remind RIGHT NOW
setTimeout(remind, 1000);   // ✅ hands remind over, so it runs later
```

With `()`, you *call* the function immediately and give its **result** (`undefined`) to `setTimeout`. Without `()`, you give `setTimeout` the **function itself**. If your function needs arguments, wrap it in an arrow function: `setTimeout(() => remind("Stretch"), 1000);`
:::

:::quiz
In what order are the letters printed?

```js
console.log("A");
setTimeout(() => console.log("B"), 1000);
console.log("C");
```

- [ ] A, B, C
- [x] A, C, B
- [ ] B, A, C
- [ ] A, C — and B is never printed
---
`setTimeout` only *schedules* `B` for later and returns straight away, so `C` prints immediately after `A`. One second later the timer goes off and `B` prints.
:::

## Several timers at once

What if you start several timers? They all count down **at the same time**, and each callback runs when its own timer finishes. The order in your code doesn't decide the order of the output — the **delays** do:

```js run
console.log("Start cooking");

setTimeout(() => console.log("🍝 Pasta done"), 1500);
setTimeout(() => console.log("🥚 Eggs done"), 500);
setTimeout(() => console.log("🍞 Toast done"), 1000);

console.log("All timers started");
```

| Time | What happens |
| --- | --- |
| t = 0ms | `Start cooking` → three timers start → `All timers started` |
| t = 500ms | `🥚 Eggs done` |
| t = 1000ms | `🍞 Toast done` |
| t = 1500ms | `🍝 Pasta done` |

Notice that the whole thing takes about **1.5 seconds**, not 3 seconds (500 + 1000 + 1500). The timers run side by side, like three kitchen timers on the counter. JavaScript doesn't count the time itself — the **browser** keeps track of the timers and tells JavaScript when each one goes off.

One more detail: the delay is a **minimum**, not an exact time. `setTimeout(fn, 1000)` really means "run `fn` after **at least** 1000 ms". If JavaScript is busy running other code when the timer goes off, the callback has to wait its turn. Usually that's only a few milliseconds, so you won't notice. You'll see exactly why in [the event loop lesson](lesson:event-loop).

:::try
Change the toast delay from `1000` to `200` and run again. Which dish is ready first now? Then give two timers the **same** delay. When delays are equal, the timers fire in the order they were created.
:::

:::quiz
What does this code print?

```js
setTimeout(() => console.log("slow"), 800);
setTimeout(() => console.log("fast"), 200);
console.log("now");
```

- [ ] slow, fast, now
- [ ] now, slow, fast
- [x] now, fast, slow
- [ ] fast, now, slow
---
`now` is normal synchronous code, so it prints first. Then the timers fire by delay: `fast` (200 ms) before `slow` (800 ms) — even though `slow` was written first.
:::

## setInterval: repeat on a schedule

`setInterval` looks like `setTimeout`, but it runs the function **again and again**, every `delay` milliseconds, until you tell it to stop.

Both functions give you back a **timer ID** — in browsers, a number that identifies the timer, like a ticket number at the deli counter. To stop an interval, pass its ID to `clearInterval`. (We use 500 ms instead of a full second below, so you don't wait too long.)

```js run
let secondsLeft = 3;

const timerId = setInterval(() => {
  console.log(secondsLeft);
  secondsLeft--;

  if (secondsLeft === 0) {
    clearInterval(timerId);
    console.log("🚀 Liftoff!");
  }
}, 500);

console.log("Countdown started");
```

Let's trace it:

| Time | `secondsLeft` at start | Prints | `secondsLeft` after |
| --- | --- | --- | --- |
| t = 0ms | 3 | `Countdown started` | 3 |
| t = 500ms | 3 | `3` | 2 |
| t = 1000ms | 2 | `2` | 1 |
| t = 1500ms | 1 | `1`, then `🚀 Liftoff!` | 0 → interval stopped |

The callback is an arrow function that can see `timerId` and `secondsLeft` from outside — that's the [closures](lesson:closures) idea at work. It remembers those variables between runs.

:::mistake Forgetting to stop an interval
An interval **never stops on its own**. Without `clearInterval`, it keeps running until the page is closed — wasting battery and causing strange bugs, like a countdown that keeps going: `0`, `-1`, `-2`... Always store the ID and clear the interval when you're done. (If you forget in this app, don't worry: the app stops programs that run for too long.)
:::

Where you'll meet `setInterval` in real apps:

- A **sale countdown** ("Offer ends in 04:59") updates every second.
- A **slideshow** on a shop's home page moves to the next photo every 5 seconds.
- **Games** use intervals to tick a clock, spawn enemies or refill energy.
- Older **chat apps** asked the server "any new messages?" every few seconds (this is called *polling*).

## Cancelling a timer with clearTimeout

`setTimeout` returns a timer ID too. Pass it to `clearTimeout` to cancel the timer **before** it goes off — then the callback never runs at all.

Gmail's **"Undo send"** button works exactly like this: when you click Send, Gmail waits a few seconds before really sending. Clicking **Undo** cancels the timer.

```js run
console.log("📤 Sending email in 2 seconds... (Undo?)");

const sendTimerId = setTimeout(() => {
  console.log("✅ Email sent!");
}, 2000);

// Pretend the user clicks "Undo" after half a second
setTimeout(() => {
  clearTimeout(sendTimerId);
  console.log("↩️ Undo clicked: the email was NOT sent");
}, 500);
```

:::try
Change the Undo delay from `500` to `2500`. Now the user is too slow — what happens? (Calling `clearTimeout` on a timer that has already finished does nothing, and it doesn't cause an error.)
:::

Other places you'll see `clearTimeout` in real apps: **auto-logout** timers that restart every time you move the mouse, **tooltips** that are cancelled if your mouse leaves before they appear, and **search boxes** that wait until you stop typing before searching (you'll build that in the [debounce lesson](lesson:debounce-throttle)).

:::quiz
What does this code print?

```js
const timerId = setTimeout(() => console.log("Ding!"), 1000);
console.log("Timer set");
clearTimeout(timerId);
console.log("Timer cleared");
```

- [ ] Timer set, Timer cleared, Ding!
- [x] Timer set, Timer cleared
- [ ] Ding!, Timer set, Timer cleared
- [ ] An error, because the timer hasn't finished yet
---
The timer is cancelled long before its 1000 ms are up, so `Ding!` never prints. Cancelling an unfinished timer is exactly what `clearTimeout` is for — no error.
:::

## The setTimeout(…, 0) puzzle

What if the delay is `0`? Surely the callback runs immediately... Let's test it:

```js run
console.log("First");

setTimeout(() => {
  console.log("Third (from a 0 ms timer)");
}, 0);

console.log("Second");
```

Surprise: the timer callback still runs **last**. Even with a delay of 0, a timer callback runs only **after all the current code has finished**.

Here's why. When a timer finishes, its callback doesn't jump in right away. It goes into a **waiting line** (programmers call it a *queue*). JavaScript only looks at that line when it has finished the code it is running right now — every last line of it.

:::analogy The bell rings mid-sentence
The kitchen bell rings (the timer is done), but the waiter is in the middle of taking another table's order. A good waiter finishes taking that order **first**, and only then goes to pick up the food. They never walk away in the middle of a sentence.
:::

So the rule for this lesson is:

1. All the normal (synchronous) code runs first, top to bottom.
2. Then the timer callbacks run, as their timers finish. Timers that finish at the same moment run in the order they were created.

:::quiz
What does this code print?

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
setTimeout(() => console.log("D"), 0);
console.log("E");
```

- [ ] A, B, C, D, E
- [x] A, C, E, B, D
- [ ] A, C, E, D, B
- [ ] B, D, A, C, E
---
All the synchronous lines run first: `A`, `C`, `E`. Only then do the waiting timer callbacks run, in the order they were created: `B`, then `D`.
:::

That waiting line has a real name — the **task queue** — and the part of JavaScript that keeps checking it is called the **event loop**. There's even a second, "VIP" line used by promises. You'll see exactly how it all fits together in [The Event Loop](lesson:event-loop), the last lesson of this module. For now, remember: *current code first, timers after*.

## Practice time

Time to write your own async code! These tests **wait** for your timers, so each test run takes a moment. Aim for all green ✅.

:::exercise Greet me later
Write a function `greetLater(name, delay)` that waits `delay` milliseconds and then prints `Hello, <name>!` with `console.log`.

Example: `greetLater("Maya", 1000)` → after 1 second, prints `Hello, Maya!`

```js starter
function greetLater(name, delay) {
  // your code here
}

// Try it (remove the // to run it):
// greetLater("Maya", 1000);
```

```js solution
function greetLater(name, delay) {
  setTimeout(() => {
    console.log(`Hello, ${name}!`);
  }, delay);
}
```

```js tests
test("greetLater('Sam', 100) prints 'Hello, Sam!' after the delay", async () => {
  greetLater("Sam", 100);
  await $wait(250);
  expect($logs).toContain("Hello, Sam!");
});
test("doesn't print right away — it waits first", () => {
  greetLater("Leo", 200);
  expect($logs).not.toContain("Hello, Leo!");
});
test("waits the full delay: greetLater('Ana', 300) hasn't printed after 100 ms", async () => {
  greetLater("Ana", 300);
  await $wait(100);
  expect($logs).not.toContain("Hello, Ana!");
  await $wait(350);
  expect($logs).toContain("Hello, Ana!");
});
test("uses setTimeout", () => {
  expect($code).toMatch(/setTimeout\s*\(/);
});
```

hint: Inside the function, call `setTimeout` with two things: an arrow function, and the `delay`.
hint: The arrow function should do the printing: `() => { console.log(...) }`.
hint: Use a template literal for the message: `` `Hello, ${name}!` ``
:::

:::exercise Undo send
Build a tiny "Undo send" feature with two functions:

1. `scheduleMessage(text, delay)` — after `delay` ms, prints `Sent: <text>`. It must **return the timer ID**.
2. `cancelMessage(timerId)` — cancels that timer and prints `Cancelled`.

Example:

```js
const id = scheduleMessage("Hi Mom", 1000);
cancelMessage(id); // prints "Cancelled", and "Sent: Hi Mom" never appears
```

```js starter
function scheduleMessage(text, delay) {
  // 1. Start a timer that prints "Sent: <text>"
  // 2. Return the timer ID
}

function cancelMessage(timerId) {
  // Cancel the timer, then print "Cancelled"
}
```

```js solution
function scheduleMessage(text, delay) {
  const timerId = setTimeout(() => {
    console.log(`Sent: ${text}`);
  }, delay);
  return timerId;
}

function cancelMessage(timerId) {
  clearTimeout(timerId);
  console.log("Cancelled");
}
```

```js tests
test("scheduleMessage('Hello', 100) prints 'Sent: Hello' after the delay", async () => {
  scheduleMessage("Hello", 100);
  await $wait(250);
  expect($logs).toContain("Sent: Hello");
});
test("scheduleMessage returns the timer ID", () => {
  const id = scheduleMessage("Test", 50);
  expect(id).toBeDefined();
  clearTimeout(id);
});
test("cancelMessage prints 'Cancelled'", () => {
  const id = scheduleMessage("Oops", 100);
  cancelMessage(id);
  expect($logs).toContain("Cancelled");
});
test("after cancelMessage, the message is never sent", async () => {
  const id = scheduleMessage("Secret", 100);
  cancelMessage(id);
  await $wait(250);
  expect($logs).not.toContain("Sent: Secret");
});
```

hint: `setTimeout(...)` gives back an ID. Store it in a variable: `const timerId = setTimeout(...);` and then `return timerId;`
hint: In `cancelMessage`, pass the ID to `clearTimeout(timerId)` and then log `"Cancelled"`.
:::

:::exercise Rocket countdown
Write a function `countdown(from)` that uses `setInterval` to print the numbers from `from` down to `1`, **one every 100 ms**. After printing `1`, it prints `"Liftoff!"` and **stops the interval**.

Example: `countdown(3)` prints `3`, `2`, `1`, `Liftoff!` — and then nothing else, ever.

```js starter
function countdown(from) {
  let current = from;
  // Use setInterval to print current every 100 ms,
  // then stop it with clearInterval after printing 1
}
```

```js solution
function countdown(from) {
  let current = from;
  const timerId = setInterval(() => {
    console.log(current);
    current--;
    if (current === 0) {
      clearInterval(timerId);
      console.log("Liftoff!");
    }
  }, 100);
}
```

```js tests
test("countdown(3) prints 3, 2, 1, Liftoff!", async () => {
  const before = $logs.length;
  countdown(3);
  await $wait(700);
  expect($logs.slice(before)).toEqual(["3", "2", "1", "Liftoff!"]);
});
test("countdown(1) prints 1, Liftoff!", async () => {
  const before = $logs.length;
  countdown(1);
  await $wait(500);
  expect($logs.slice(before)).toEqual(["1", "Liftoff!"]);
});
test("the interval stops: nothing else is printed afterwards", async () => {
  const before = $logs.length;
  countdown(2);
  await $wait(900);
  expect($logs.slice(before)).toHaveLength(3);
});
test("uses setInterval and clearInterval", () => {
  expect($code).toMatch(/setInterval\s*\(/);
  expect($code).toMatch(/clearInterval\s*\(/);
});
```

hint: Save the ID: `const timerId = setInterval(() => { ... }, 100);`
hint: Inside the callback: print `current`, then subtract 1 from it.
hint: After subtracting, check `if (current === 0)` — if so, call `clearInterval(timerId)` and print `"Liftoff!"`.
:::

## Recap

:::summary
- **Synchronous** code runs line by line, and each line waits for the one before it. Slow synchronous code **blocks** everything else.
- **Asynchronous** code starts a slow job and moves on; the result is handled later, when it's ready.
- JavaScript is **single-threaded** (one thing at a time) but **non-blocking**: the browser handles timers and downloads while your code keeps running.
- `setTimeout(fn, ms)` runs `fn` once, after **at least** `ms` milliseconds, and returns a timer ID.
- `setInterval(fn, ms)` runs `fn` every `ms` milliseconds until you call `clearInterval(id)`.
- `clearTimeout(id)` cancels a timer before it goes off; the callback never runs.
- Timer callbacks always run **after** the current code has finished — even `setTimeout(fn, 0)`.
- Pass the function itself (`setTimeout(greet, 500)`), not its result (`setTimeout(greet(), 500)`).
:::

:::glossary
- **Synchronous**: Code that runs one step at a time, where each step must finish before the next one starts.
- **Asynchronous**: Code that starts a slow task and keeps going; the result is handled later, when it's ready.
- **Blocking**: When slow code stops everything else from happening until it's done, so the page freezes.
- **Single-threaded**: Having only one *thread* — one "worker" that runs code — so only one thing can happen at a time. JavaScript runs your code on a single thread.
- **Timer ID**: The value (a number, in browsers) returned by `setTimeout` or `setInterval`, used to cancel that timer later.
- **Millisecond (ms)**: One thousandth of a second. 1000 ms = 1 second.
:::

Next up: [Async callbacks & callback hell](lesson:callbacks-async) — how to get a *result* back from slow work, and why nesting callbacks gets messy fast.
