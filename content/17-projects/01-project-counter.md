---
id: project-counter
title: Project: Click Counter
subtitle: Your first complete mini-app, built one feature at a time
minutes: 35
---

You've learned a *lot* of JavaScript: variables, functions, arrays, objects, events, the DOM, `localStorage`, even async code. Now it's time to put the pieces together and **build real things**. In this module you'll create five small but complete apps, step by step. We start with a click counter. It's small enough to finish in one sitting, but it uses the exact same pattern that powers apps like Instagram, Trello and Spotify: **state → render → events**. Learn that pattern here and every project after this one will feel familiar.

:::goals
- Plan an app before writing code: HTML structure → state → render → events → polish
- Keep the app's data in one place (the **state**) and draw the page from it with a `render()` function
- Send buttons *and* keyboard shortcuts through the same small function
- Remember the count between visits with `localStorage`
:::

## What we're building

Here is the feature list for our **Click Counter**:

- A big number in the middle that starts at `0`
- **+** and **−** buttons, plus a **Reset** button
- The number turns **green** above zero and **red** below zero
- Keyboard shortcuts: <kbd>↑</kbd> or <kbd>+</kbd> adds, <kbd>↓</kbd> or <kbd>-</kbd> subtracts, <kbd>R</kbd> resets
- It **remembers** the count, even after you refresh the page

When beginners build an app, they often start typing code at the top and hope for the best. Professionals plan first. Every project in this module follows the same five-stage plan:

| Stage | The question it answers | For our counter |
| --- | --- | --- |
| 1. **HTML structure** | What is on the screen? | A heading, a number, three buttons |
| 2. **State** | What does the app need to *remember*? | One number: `count` |
| 3. **Render** | How does the state become what you see? | Write `count` into the page, pick a color |
| 4. **Events** | What can the user *do*? | Click buttons, press keys |
| 5. **Polish** | What makes it pleasant? | Colors, shortcuts, saving |

:::analogy
Think of the scoreboard at a basketball game. The official **scorekeeper** writes every point in a notebook — that notebook is the truth. The giant **board** above the court only *shows* what the notebook says. When a team scores (an **event**), the scorekeeper first updates the notebook (the **state**), then updates the board (the **render**).

Nobody climbs up to the board to read the score and then do math on it. In our app, the variable `count` is the notebook, and the page is the board.
:::

:::realworld
- Counters are everywhere: the like count on a post, the `− 1 +` quantity picker in an Amazon cart, step counters in fitness apps, clickers that count people entering a concert.
- More importantly, the **state → render → events** loop is how modern apps work. Libraries like React, Vue and Svelte are, at their heart, very clever versions of the `render()` function you're about to write.
:::

## Step 1: The HTML skeleton

We start with what the user **sees**, with no JavaScript at all. This lets us get the layout right before thinking about behavior.

Three decisions worth noticing:

- Each element that JavaScript will touch gets an **`id`** (`count`, `plus`, `minus`, `reset`), so we can find it with `querySelector`.
- We use real **`<button>`** elements, not clickable `<div>`s. Buttons work with the keyboard (<kbd>Tab</kbd> + <kbd>Enter</kbd>) and with screen readers for free.
- `aria-label` gives the `−` and `+` buttons a readable name ("Subtract one") for people using screen readers, because a lone symbol isn't very descriptive.

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  h1 { margin: 0; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; }
  .count { margin: 8px 0 20px; font-size: 4.5rem; font-weight: 800; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
  .buttons button:hover { background: #4338ca; }
  .buttons .secondary { font-size: 1rem; color: #1f2430; background: #e5e7eb; }
  .buttons .secondary:hover { background: #d1d5db; }
</style>

<div class="counter">
  <h1>Click Counter</h1>
  <p id="count" class="count">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="reset" class="secondary">Reset</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
</div>
```

It already looks like an app! Click the buttons, though, and nothing happens. That's expected: we've built the board, but there is no scorekeeper yet.

:::tip Build in small, working steps
After every step in this project you'll have something that **runs**. That's a real professional habit: change a little, check it works, then move on. If something breaks, you know it was the last small change.
:::

## Step 2: State and a render() function

**State** is everything your app needs to remember in order to draw the screen. For the counter, that's a single number:

```js
let count = 0; // let, because it will change
```

Next we write a function whose **only job** is to make the page match the state. By tradition it's called `render` (to *render* means "to draw"):

```js
function render() {
  countEl.textContent = count;
}
```

`render()` never changes the state. It only reads the state and paints it onto the page. Here is the app with state and render connected. We start the count at `7` so you can see that the page really comes from the variable:

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  h1 { margin: 0; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; }
  .count { margin: 8px 0 20px; font-size: 4.5rem; font-weight: 800; }
</style>

<div class="counter">
  <h1>Click Counter</h1>
  <p id="count" class="count">0</p>
</div>

<script>
  const countEl = document.querySelector("#count");

  // State: what the app remembers
  let count = 7;

  // Render: make the page match the state
  function render() {
    countEl.textContent = count;
  }

  render();
  console.log("Rendered count:", count); // Rendered count: 7
</script>
```

Notice that the HTML still says `0`, yet the page shows `7`. The HTML is only the starting picture; once `render()` runs, the **state wins**.

:::try
Change `let count = 7;` to `let count = -42;` and run it again. Then delete the `render();` line and run once more. What do you see, and why?
:::

Why bother with a separate `render()` function instead of updating the text wherever we need it? Because soon *many* things will change the count: three buttons, several keys, and loading a saved value. If each of them updated the page in its own way, sooner or later one would forget something (like the color). With one `render()`, every change ends the same way, and the screen can never get out of sync with the state.

:::quiz
Your counter shows the number on the page. Where should the **real** value of the count live?

- [ ] In the `<p>` element's text — read it back whenever you need it
- [x] In a JavaScript variable (the state); the page only shows a copy
- [ ] In both places, updated separately by each button
---
The variable is the single source of truth, and the page is a display of it. Reading numbers back from the page is fragile: page text is always a **string**, and it might be formatted ("1,000") or changed by other code. Keeping two separate copies is even worse — sooner or later they disagree.
:::

## Step 3: Making the buttons work

Now the scorekeeper gets to work. Every interaction in our app follows the same three-beat rhythm:

1. An **event** happens (a click).
2. We **update the state** (`count = count + 1`).
3. We call **`render()`** so the page catches up.

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  h1 { margin: 0; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; }
  .count { margin: 8px 0 20px; font-size: 4.5rem; font-weight: 800; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
  .buttons button:hover { background: #4338ca; }
  .buttons .secondary { font-size: 1rem; color: #1f2430; background: #e5e7eb; }
  .buttons .secondary:hover { background: #d1d5db; }
</style>

<div class="counter">
  <h1>Click Counter</h1>
  <p id="count" class="count">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="reset" class="secondary">Reset</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
</div>

<script>
  const countEl = document.querySelector("#count");
  const plusBtn = document.querySelector("#plus");
  const minusBtn = document.querySelector("#minus");
  const resetBtn = document.querySelector("#reset");

  let count = 0;

  function render() {
    countEl.textContent = count;
  }

  plusBtn.addEventListener("click", () => {
    count = count + 1; // 1. update the state
    render();          // 2. redraw
  });

  minusBtn.addEventListener("click", () => {
    count = count - 1;
    render();
  });

  resetBtn.addEventListener("click", () => {
    count = 0;
    render();
  });

  render();
</script>
```

Click away — you have a working app! 🎉

:::mistake Reading the number back from the page
It's tempting to skip the state variable and do the math on the page text:

```js
countEl.textContent = countEl.textContent + 1; // ❌ "0" + 1 → "01" → "011"…
```

`textContent` is always a **string**, and `+` with a string glues text together. You can see the problem in the console:

```js run
const pageText = "0"; // what textContent gives you
console.log(pageText + 1); // 01
console.log(pageText + 1 + 1); // 011
```

Fix: keep the number in a variable (`count = count + 1;`) and let `render()` copy it onto the page.
:::

The other classic mistake is updating the state but **forgetting to call `render()`**. The variable changes, but the screen doesn't, so the app looks broken even though the number is right. If your page seems "frozen", check for a missing `render()` first.

:::quiz
What does the page show after clicking the button 3 times?

```js
let count = 0;
button.addEventListener("click", () => {
  count = count + 1;
});
function render() {
  countEl.textContent = count;
}
render();
```

- [ ] 3
- [x] 0
- [ ] 1
- [ ] Nothing — it throws an error
---
The click handler updates the state (`count` really does become 3), but it never calls `render()`. `render()` ran only once, at the start, when `count` was `0` — so the page still shows **0**.
:::

:::exercise Finish the buttons
The **+** button already works. Make the other two work, following the same pattern (update the state, then call `render()`):

1. Clicking `#minus` takes 1 away from `count`.
2. Clicking `#reset` sets `count` back to `0`.

The count is allowed to go below zero (`-1`, `-2`, …).

```html starter
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
  button { min-width: 56px; font-size: 1.2rem; }
</style>

<p id="count" class="count">0</p>
<button id="minus">−</button>
<button id="reset">Reset</button>
<button id="plus">+</button>

<script>
  const countEl = document.querySelector("#count");
  const plusBtn = document.querySelector("#plus");
  const minusBtn = document.querySelector("#minus");
  const resetBtn = document.querySelector("#reset");

  let count = 0;

  function render() {
    countEl.textContent = count;
  }

  plusBtn.addEventListener("click", () => {
    count = count + 1;
    render();
  });

  // 1. When minusBtn is clicked: take 1 away from count, then render

  // 2. When resetBtn is clicked: set count back to 0, then render

  render();
</script>
```

```html solution
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
  button { min-width: 56px; font-size: 1.2rem; }
</style>

<p id="count" class="count">0</p>
<button id="minus">−</button>
<button id="reset">Reset</button>
<button id="plus">+</button>

<script>
  const countEl = document.querySelector("#count");
  const plusBtn = document.querySelector("#plus");
  const minusBtn = document.querySelector("#minus");
  const resetBtn = document.querySelector("#reset");

  let count = 0;

  function render() {
    countEl.textContent = count;
  }

  plusBtn.addEventListener("click", () => {
    count = count + 1;
    render();
  });

  minusBtn.addEventListener("click", () => {
    count = count - 1;
    render();
  });

  resetBtn.addEventListener("click", () => {
    count = 0;
    render();
  });

  render();
</script>
```

```js tests
test("clicking + adds 1 (this one already works)", () => {
  const before = count;
  $click("#plus");
  expect(count).toBe(before + 1);
});
test("clicking − takes 1 away from count", () => {
  const before = count;
  $click("#minus");
  expect(count).toBe(before - 1);
});
test("the page shows the new number after clicking −", () => {
  $click("#minus");
  expect(document.querySelector("#count").textContent).toBe(String(count));
});
test("clicking Reset sets count back to 0 and shows 0", () => {
  $click("#plus");
  $click("#plus");
  $click("#reset");
  expect(count).toBe(0);
  expect(document.querySelector("#count").textContent).toBe("0");
});
test("the count can go below zero: − from 0 shows -1", () => {
  $click("#reset");
  $click("#minus");
  expect(count).toBe(-1);
  expect(document.querySelector("#count").textContent).toBe("-1");
});
```

hint: Copy the shape of the `plusBtn` listener: `minusBtn.addEventListener("click", () => { ... });`
hint: Inside, change the state first (`count = count - 1;`), then call `render();`.
hint: For reset, the state change is `count = 0;` — and don't forget `render();` afterwards.
:::

## Step 4: Red below zero, green above

Time for some polish: the number should be **red** when negative and **green** when positive. First, we describe the looks in CSS with two classes:

```css
.count.positive { color: #16a34a; }
.count.negative { color: #dc2626; }
```

Then the JavaScript only has to decide **which class** is on the element. Here's the important design decision: that decision goes **inside `render()`**, because the color depends only on the state. You could write it with `if`/`else`:

```js
if (count < 0) {
  countEl.classList.add("negative");
} else {
  countEl.classList.remove("negative");
}
```

`classList.toggle()` has a shorter form for exactly this situation. Give it a second argument, and it **adds** the class when that argument is `true` and **removes** it when it's `false`:

```js
countEl.classList.toggle("negative", count < 0);
countEl.classList.toggle("positive", count > 0);
```

At zero, both conditions are `false`, so both classes are removed and the number goes back to its normal dark color.

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  h1 { margin: 0; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; }
  .count { margin: 8px 0 20px; font-size: 4.5rem; font-weight: 800; transition: color 0.2s; }
  .count.positive { color: #16a34a; }
  .count.negative { color: #dc2626; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
  .buttons button:hover { background: #4338ca; }
  .buttons .secondary { font-size: 1rem; color: #1f2430; background: #e5e7eb; }
  .buttons .secondary:hover { background: #d1d5db; }
</style>

<div class="counter">
  <h1>Click Counter</h1>
  <p id="count" class="count">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="reset" class="secondary">Reset</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
</div>

<script>
  const countEl = document.querySelector("#count");
  let count = 0;

  function render() {
    countEl.textContent = count;
    countEl.classList.toggle("positive", count > 0);
    countEl.classList.toggle("negative", count < 0);
  }

  document.querySelector("#plus").addEventListener("click", () => {
    count = count + 1;
    render();
  });
  document.querySelector("#minus").addEventListener("click", () => {
    count = count - 1;
    render();
  });
  document.querySelector("#reset").addEventListener("click", () => {
    count = 0;
    render();
  });

  render();
</script>
```

Did you notice that we didn't touch a single click handler to add colors? We changed `render()`, and **every** button got the new behavior at once. That's the payoff of the pattern.

:::quiz
Maya put the color code inside the **− button's** click handler instead of in `render()`:

```js
minusBtn.addEventListener("click", () => {
  count = count - 1;
  if (count < 0) {
    countEl.classList.add("negative");
  }
  render();
});
```

Which bug will she see?

- [ ] The number never turns red
- [x] After going below zero, clicking + back up to 1 still shows a red number
- [ ] The − button stops working after the first click
---
Only the − handler ever touches the `negative` class, and it only *adds* it. Clicking + or Reset changes `count` but never removes the class, so the number stays red. Putting the color logic in `render()` fixes this for every button at once, because `render()` runs after **every** change.
:::

## Step 5: Keyboard shortcuts

Power users love shortcuts. We want <kbd>↑</kbd> / <kbd>+</kbd> to add, <kbd>↓</kbd> / <kbd>-</kbd> to subtract and <kbd>R</kbd> to reset.

Before adding them, look at what we'd be writing: the "add one" logic would live in two places (the button **and** the key). Two copies of the same logic means two places to fix every bug. So first we do a small **refactor** — we rearrange the code without changing what it does. All changes now go through one function:

```js
function setCount(newCount) {
  count = newCount;
  render();
}
```

Buttons and keys both call `setCount`, so the "update state, then render" rhythm lives in exactly one place.

For the keys, we listen for `keydown` on the whole **`document`**. Key presses go to whatever element has focus and then bubble up, so `document` hears them no matter what was clicked last. A `switch` with grouped `case`s maps several keys to the same action neatly:

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  .count { margin: 0 0 16px; font-size: 4.5rem; font-weight: 800; transition: color 0.2s; }
  .count.positive { color: #16a34a; }
  .count.negative { color: #dc2626; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
  .hint { margin: 16px 0 0; font-size: 0.85rem; color: #6b7280; }
</style>

<div class="counter">
  <p id="count" class="count">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
  <p class="hint">Click here first, then try <kbd>↑</kbd> <kbd>↓</kbd> <kbd>R</kbd></p>
</div>

<script>
  const countEl = document.querySelector("#count");
  let count = 0;

  function render() {
    countEl.textContent = count;
    countEl.classList.toggle("positive", count > 0);
    countEl.classList.toggle("negative", count < 0);
  }

  // The ONE way to change the count
  function setCount(newCount) {
    count = newCount;
    render();
  }

  document.querySelector("#plus").addEventListener("click", () => setCount(count + 1));
  document.querySelector("#minus").addEventListener("click", () => setCount(count - 1));

  document.addEventListener("keydown", (event) => {
    // Leave browser shortcuts like Ctrl+R (reload) and Ctrl+- (zoom) alone
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    switch (event.key) {
      case "ArrowUp":
      case "+":
        event.preventDefault(); // stop the arrow key from scrolling the page
        setCount(count + 1);
        break;
      case "ArrowDown":
      case "-":
        event.preventDefault();
        setCount(count - 1);
        break;
      case "r":
      case "R":
        setCount(0);
        break;
    }
  });

  render();
</script>
```

Keyboard events only reach a page that has **focus**. In this app, the preview is a small page inside the lesson, so click on it once before pressing keys.

Notice the guard at the top of the listener. `event.ctrlKey`, `event.metaKey` (the <kbd>⌘</kbd> key on a Mac) and `event.altKey` are `true` while those keys are held down. Without the guard, pressing <kbd>Ctrl</kbd> + <kbd>R</kbd> to reload the page would *also* count as an <kbd>R</kbd> press and reset the count to 0 — and once we save the count (next step), that 0 is what you'd see after the reload! <kbd>Ctrl</kbd> + <kbd>-</kbd> (zoom out) would subtract one, too. So any key combination with those modifier keys is left to the browser. (We don't check <kbd>Shift</kbd>: on many keyboards you need it to type `+`.)

:::tip Why `preventDefault()` for the arrows?
By default, <kbd>↑</kbd> and <kbd>↓</kbd> scroll the page. In an app where those keys mean "add" and "subtract", scrolling at the same time feels broken, so we cancel the default action. We don't do it for <kbd>R</kbd>, because <kbd>R</kbd> has no default action to stop.
:::

:::exercise Add keyboard shortcuts
The counter below has a `setCount(newCount)` function. Add a `keydown` listener on `document` so that:

- `"ArrowUp"` or `"+"` adds 1
- `"ArrowDown"` or `"-"` takes 1 away
- `"r"` or `"R"` resets the count to 0
- any other key does nothing

Use `setCount(...)` for every change, so the page always updates.

```html starter
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
</style>

<p id="count" class="count">0</p>
<p>Click here, then press ↑, ↓ or R</p>

<script>
  const countEl = document.querySelector("#count");
  let count = 0;

  function render() {
    countEl.textContent = count;
  }

  function setCount(newCount) {
    count = newCount;
    render();
  }

  // Listen for "keydown" on document and call setCount(...)

  render();
</script>
```

```html solution
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
</style>

<p id="count" class="count">0</p>
<p>Click here, then press ↑, ↓ or R</p>

<script>
  const countEl = document.querySelector("#count");
  let count = 0;

  function render() {
    countEl.textContent = count;
  }

  function setCount(newCount) {
    count = newCount;
    render();
  }

  document.addEventListener("keydown", (event) => {
    switch (event.key) {
      case "ArrowUp":
      case "+":
        setCount(count + 1);
        break;
      case "ArrowDown":
      case "-":
        setCount(count - 1);
        break;
      case "r":
      case "R":
        setCount(0);
        break;
    }
  });

  render();
</script>
```

```js tests
test("pressing ArrowUp adds 1", () => {
  const before = count;
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  expect(count).toBe(before + 1);
});
test("pressing + also adds 1", () => {
  const before = count;
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
  expect(count).toBe(before + 1);
});
test("pressing ArrowDown or - takes 1 away each time", () => {
  const before = count;
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "-", bubbles: true }));
  expect(count).toBe(before - 2);
});
test("pressing r resets to 0 and the page shows 0", () => {
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));
  expect(count).toBe(0);
  expect(document.querySelector("#count").textContent).toBe("0");
});
test("capital R resets too", () => {
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "R", bubbles: true }));
  expect(count).toBe(0);
});
test("other keys (like x) do nothing", () => {
  const before = count;
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true }));
  expect(count).toBe(before);
});
```

hint: Start with `document.addEventListener("keydown", (event) => { ... });` and look at `event.key`.
hint: A `switch (event.key)` lets you group cases: `case "ArrowUp": case "+": setCount(count + 1); break;`
hint: Don't forget `break;` after each group, or the code falls through into the next action.
:::

## Step 6: Remember the count

Refresh a normal web page and every variable starts over. To survive a refresh, we save the count in **`localStorage`** — a small storage area the browser keeps for each website.

Two facts about `localStorage` shape our code:

```js run
console.log(localStorage.getItem("never-saved-before")); // null

localStorage.setItem("demo-count", 5);
const saved = localStorage.getItem("demo-count");
console.log(saved); // 5
console.log(typeof saved); // string
console.log(Number("banana")); // NaN
```

1. `getItem` returns **`null`** when nothing has been saved yet (the very first visit).
2. Everything comes back as a **string**, so we must turn it back into a number. And if the saved text isn't a number (an old version of your app saved something else, or someone edited it in DevTools), `Number()` gives `NaN`.

So loading gets its own careful little function:

```js
const STORAGE_KEY = "click-counter:count";

function loadCount() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return 0; // first visit: nothing saved yet
  }
  const number = Number(saved);
  return Number.isNaN(number) ? 0 : number; // ignore junk
}

let count = loadCount(); // start from the saved value
```

And **saving**? Here our refactor pays off again. Every change already goes through `setCount()`, so saving there catches every button, every key and every reset — one line in one place:

```js
function setCount(newCount) {
  count = newCount;
  localStorage.setItem(STORAGE_KEY, String(count)); // save
  render();
}
```

:::warning Name your keys carefully
`localStorage` is shared by **every** script on the same website. A plain key like `"count"` could easily clash with another feature that also counts something. Prefixing the key with the app's name (`"click-counter:count"`) keeps your data separate.
:::

In this course, `localStorage` is simulated but it **survives re-runs**, so you can test saving right here in the lesson. In the next example, click **+** a few times, then press **Run** again: the number is still there.

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  .count { margin: 0 0 16px; font-size: 4.5rem; font-weight: 800; }
  .count.positive { color: #16a34a; }
  .count.negative { color: #dc2626; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
</style>

<div class="counter">
  <p id="count" class="count">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
</div>

<script>
  const countEl = document.querySelector("#count");
  const STORAGE_KEY = "click-counter:count";

  function loadCount() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return 0;
    }
    const number = Number(saved);
    return Number.isNaN(number) ? 0 : number;
  }

  let count = loadCount();
  console.log("Loaded count:", count);

  function render() {
    countEl.textContent = count;
    countEl.classList.toggle("positive", count > 0);
    countEl.classList.toggle("negative", count < 0);
  }

  function setCount(newCount) {
    count = newCount;
    localStorage.setItem(STORAGE_KEY, String(count));
    render();
  }

  document.querySelector("#plus").addEventListener("click", () => setCount(count + 1));
  document.querySelector("#minus").addEventListener("click", () => setCount(count - 1));

  render();
</script>
```

:::exercise Save and load the count
Make this counter remember its value under the storage key `"counter-practice"`:

1. Finish `loadCount()`. It should return the saved count **as a number**. If nothing is saved (`null`), or the saved text isn't a number, return `0`.
2. In `setCount()`, save the new count to `localStorage` (under `STORAGE_KEY`) before rendering.

Examples: saved `"12"` → `loadCount()` returns `12`. Saved `"banana"` → returns `0`.

```html starter
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
  button { min-width: 56px; font-size: 1.2rem; }
</style>

<p id="count" class="count">0</p>
<button id="minus">−</button>
<button id="plus">+</button>

<script>
  const countEl = document.querySelector("#count");
  const STORAGE_KEY = "counter-practice";

  // 1. Return the saved count as a number (or 0)
  function loadCount() {
    // your code here
    return 0;
  }

  let count = loadCount();

  function render() {
    countEl.textContent = count;
  }

  function setCount(newCount) {
    count = newCount;
    // 2. Save count to localStorage here
    render();
  }

  document.querySelector("#plus").addEventListener("click", () => setCount(count + 1));
  document.querySelector("#minus").addEventListener("click", () => setCount(count - 1));

  render();
</script>
```

```html solution
<style>
  .count { font-size: 3rem; font-weight: 800; margin: 8px 0; }
  button { min-width: 56px; font-size: 1.2rem; }
</style>

<p id="count" class="count">0</p>
<button id="minus">−</button>
<button id="plus">+</button>

<script>
  const countEl = document.querySelector("#count");
  const STORAGE_KEY = "counter-practice";

  function loadCount() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return 0;
    }
    const number = Number(saved);
    return Number.isNaN(number) ? 0 : number;
  }

  let count = loadCount();

  function render() {
    countEl.textContent = count;
  }

  function setCount(newCount) {
    count = newCount;
    localStorage.setItem(STORAGE_KEY, String(count));
    render();
  }

  document.querySelector("#plus").addEventListener("click", () => setCount(count + 1));
  document.querySelector("#minus").addEventListener("click", () => setCount(count - 1));

  render();
</script>
```

```js tests
test("loadCount() returns 0 when nothing is saved", () => {
  localStorage.removeItem("counter-practice");
  expect(loadCount()).toBe(0);
});
test("loadCount() returns the saved value as a number: '12' → 12", () => {
  localStorage.setItem("counter-practice", "12");
  expect(loadCount()).toBe(12);
});
test("loadCount() works with negative numbers: '-4' → -4", () => {
  localStorage.setItem("counter-practice", "-4");
  expect(loadCount()).toBe(-4);
});
test("loadCount() returns 0 when the saved text isn't a number", () => {
  localStorage.setItem("counter-practice", "banana");
  expect(loadCount()).toBe(0);
});
test("clicking + saves the new count under 'counter-practice'", () => {
  $click("#plus");
  expect(localStorage.getItem("counter-practice")).toBe(String(count));
});
test("clicking − saves too", () => {
  $click("#minus");
  $click("#minus");
  expect(localStorage.getItem("counter-practice")).toBe(String(count));
});
```

hint: Start `loadCount()` with `const saved = localStorage.getItem(STORAGE_KEY);` and return `0` if `saved === null`.
hint: Convert with `Number(saved)`, then use `Number.isNaN(...)` to fall back to `0` for junk.
hint: To save: `localStorage.setItem(STORAGE_KEY, String(count));` inside `setCount`, before `render();`.
:::

## The finished app

Here is the complete Click Counter with every feature and a little polish: a shortcut hint, smooth color changes, and `aria-live="polite"`, which asks screen readers to announce the new number whenever it changes. Read through it from top to bottom — you'll recognize every line, and notice how cleanly it splits into **elements → state → render → actions → events**.

```html run
<style>
  html { background: #eef1f7; }
  .counter { max-width: 300px; margin: 16px auto; padding: 24px; text-align: center; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(31, 36, 48, 0.12); }
  h1 { margin: 0; font-size: 0.9rem; color: #6b7280; text-transform: uppercase; letter-spacing: 0.08em; }
  .count { margin: 8px 0 20px; font-size: 4.5rem; font-weight: 800; transition: color 0.2s; }
  .count.positive { color: #16a34a; }
  .count.negative { color: #dc2626; }
  .buttons { display: flex; gap: 10px; justify-content: center; }
  .buttons button { min-width: 64px; padding: 10px 16px; font-size: 1.3rem; color: white; background: #4f46e5; border: none; border-radius: 12px; }
  .buttons button:hover { background: #4338ca; }
  .buttons .secondary { font-size: 1rem; color: #1f2430; background: #e5e7eb; }
  .buttons .secondary:hover { background: #d1d5db; }
  .hint { margin: 18px 0 0; font-size: 0.8rem; color: #6b7280; }
</style>

<div class="counter">
  <h1>Click Counter</h1>
  <p id="count" class="count" aria-live="polite">0</p>
  <div class="buttons">
    <button id="minus" aria-label="Subtract one">−</button>
    <button id="reset" class="secondary">Reset</button>
    <button id="plus" aria-label="Add one">+</button>
  </div>
  <p class="hint"><kbd>↑</kbd> add · <kbd>↓</kbd> subtract · <kbd>R</kbd> reset</p>
</div>

<script>
  // ---- Elements ----
  const countEl = document.querySelector("#count");
  const STORAGE_KEY = "click-counter:count";

  // ---- State ----
  function loadCount() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return 0;
    }
    const number = Number(saved);
    return Number.isNaN(number) ? 0 : number;
  }

  let count = loadCount();

  // ---- Render: make the page match the state ----
  function render() {
    countEl.textContent = count;
    countEl.classList.toggle("positive", count > 0);
    countEl.classList.toggle("negative", count < 0);
  }

  // ---- Actions: the one way to change the state ----
  function setCount(newCount) {
    count = newCount;
    localStorage.setItem(STORAGE_KEY, String(count));
    render();
  }

  // ---- Events ----
  document.querySelector("#plus").addEventListener("click", () => setCount(count + 1));
  document.querySelector("#minus").addEventListener("click", () => setCount(count - 1));
  document.querySelector("#reset").addEventListener("click", () => setCount(0));

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return; // leave browser shortcuts (Ctrl+R, Ctrl+-…) alone
    }
    switch (event.key) {
      case "ArrowUp":
      case "+":
        event.preventDefault();
        setCount(count + 1);
        break;
      case "ArrowDown":
      case "-":
        event.preventDefault();
        setCount(count - 1);
        break;
      case "r":
      case "R":
        setCount(0);
        break;
    }
  });

  render();
</script>
```

### Make it your own

The best way to really learn is to change things. Pick one or two of these ideas and try them in the editor above:

- **Step size:** add a number input so each click adds 1, 5 or 10. (Remember: input values are strings — convert them!)
- **Limits:** keep the count between 0 and 10. Make `setCount()` ignore values outside that range (one check covers buttons *and* keys!), and disable the − button at 0 inside `render()`.
- **Undo:** keep an array of previous counts in your state, push before every change, and pop to undo.
- **Goal bar:** set a goal (say 20) and show a progress bar whose width is `count / goal * 100` percent.
- **Many counters:** count coffees, glasses of water and push-ups at once. Your state becomes an **array of objects** — a perfect warm-up for the to-do list project.

:::try
Add the **Limits** idea: inside `render()`, set `document.querySelector("#minus").disabled = count <= 0;`. Then go to 0 and try clicking −. Notice you only changed `render()` — the pattern keeps paying off.
:::

## Recap

You built a complete, polished app from an empty page. More importantly, you learned the **shape** every app in this module will have.

:::summary
- Plan an app in five stages: **HTML structure → state → render → events → polish**.
- **State** is the data your app remembers (e.g. `let count = 0;`). It is the single source of truth; the page is only a display of it.
- A **`render()`** function makes the page match the state. Call it after every change, and put all display logic (text, colors, classes) inside it.
- Every interaction follows the same rhythm: **event → update state → `render()`**.
- Send every change through one function (like `setCount(newCount)`), so saving and rendering happen in exactly one place.
- `classList.toggle("negative", count < 0)` adds the class when the condition is `true` and removes it when `false`.
- `localStorage.getItem` returns `null` when nothing is saved and always returns strings — convert with `Number()` and guard against `NaN`.
:::

:::glossary
- **Single source of truth**: The rule that each piece of data lives in exactly one place, and everything else reads from there.
- **Refactor**: To rearrange code so it's cleaner or easier to extend, without changing what it does.
- **Screen reader**: Software that reads a page aloud for people who can't see the screen. Attributes like `aria-label` and `aria-live` help it describe your app.
:::

Next up: [Project: Tip Calculator](lesson:project-tip-calculator) — a form that calculates as you type, with validation and properly formatted money.
