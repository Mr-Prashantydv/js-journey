---
id: events
title: "Events: Making Pages React"
subtitle: Clicks, typing and key presses, and how your code responds
minutes: 30
---

A page that only changes itself once, when it loads, is like a TV without a remote. Real apps **wait for you**. They react when you click, type, hover or press a key. Those moments are called **events**, and listening for them is how every interactive website works, from the Like button on Instagram to the keyboard shortcuts on YouTube.

:::goals
- Understand what events and event listeners are
- React to clicks with `addEventListener`
- Use the event object: `type`, `target` and `key`
- Handle `input`, `change`, `keydown`, `mouseover` and `submit` events
- Stop default browser behavior with `preventDefault()`, and remove listeners
:::

## What is an event?

An **event** is something that happens on the page. Most come from the user: a click, a key press, typing in a box, moving the mouse, submitting a form. Some come from the browser itself, like "the page finished loading". The browser notices **all** of them. Your code can ask to be told about specific ones, on specific elements.

:::analogy
Think of a **doorbell**. You don't stand at the front door all day, checking whether someone has arrived. You install a doorbell and get on with your life. When someone presses it, you hear it and go open the door.

An **event listener** is your doorbell: "when *this* happens to *this element*, run *this function*". Your code sets it up once, and then the browser rings it every time the event happens.
:::

You've actually met this idea already. An event listener is a **callback**: a function you hand over to be called later. `setTimeout` calls its callback once, after a delay. An event listener's callback is called **whenever the event happens**: maybe never, maybe a hundred times.

:::realworld
- **Click**: Like buttons, "Add to cart", opening menus, playing a song on Spotify.
- **Typing**: Google suggesting searches as you type, a "password strength" meter.
- **Keys**: YouTube's <kbd>Space</kbd> to pause and <kbd>F</kbd> for full screen, <kbd>Esc</kbd> to close a popup.
- **Mouse**: Netflix playing a preview when you hover over a show.
- **Submit**: every login, sign-up and checkout form.
:::

## addEventListener: your first click

Here's how you attach a listener:

```js
likeButton.addEventListener("click", handleLike);
```

| Part | What it means |
| --- | --- |
| `likeButton` | The element to listen to |
| `addEventListener` | "Please tell me when something happens to this element." |
| `"click"` | The **event type**: which event, as a string |
| `handleLike` | The function to call each time. It's called the **listener** or **event handler**. |

Press **Run**, then click the button in the preview a few times:

```html run
<style>
  .like { font-size: 1.1em; padding: 8px 18px; border-radius: 999px; border: 1px solid #fecdd3; background: #fff1f2; }
  #likes { margin-left: 8px; color: #6b7280; }
</style>

<button class="like" id="like-btn">❤️ Like</button>
<span id="likes">12 likes</span>

<script>
  const likeButton = document.querySelector("#like-btn");
  const likesText = document.querySelector("#likes");
  let likes = 12;

  function handleLike() {
    likes = likes + 1;
    likesText.textContent = `${likes} likes`;
    console.log("Liked! Total:", likes);
  }

  likeButton.addEventListener("click", handleLike);
</script>
```

Each click logs a new line: `Liked! Total: 13`, `Liked! Total: 14`… The function runs once per click, and the `likes` variable remembers the count between clicks.

You can also write the listener directly as an arrow function. Here's a theme switch built with `classList.toggle` from the last lesson:

```html run
<style>
  .page { padding: 16px 20px; border-radius: 14px; background: #f9fafb; color: #111827; transition: background 0.3s, color 0.3s; }
  .page.dark { background: #111827; color: #f9fafb; }
  .page h2 { margin-top: 0; }
</style>

<div class="page" id="page">
  <h2>My Blog</h2>
  <p>Click the button to switch themes.</p>
  <button id="theme-btn">🌙 Dark mode</button>
</div>

<script>
  const page = document.querySelector("#page");
  const themeButton = document.querySelector("#theme-btn");

  themeButton.addEventListener("click", () => {
    const isDark = page.classList.toggle("dark");
    themeButton.textContent = isDark ? "☀️ Light mode" : "🌙 Dark mode";
  });
</script>
```

:::mistake Calling the function instead of passing it
Pass the function **itself**, without `()`:

```js
likeButton.addEventListener("click", handleLike()); // ❌ runs once right now, then clicks do nothing
likeButton.addEventListener("click", handleLike); // ✅ the browser calls it on each click
```

With `()`, JavaScript calls `handleLike` immediately and hands its **result** (`undefined`) to `addEventListener`. It's like giving someone your doorbell's sound instead of the doorbell.
:::

You may also see older ways of doing this: `button.onclick = handleLike;` or `<button onclick="handleLike()">` right in the HTML. They work, but `onclick` can only hold **one** function, and HTML attributes mix code into your markup. `addEventListener` is the modern standard.

:::quiz
Clicking this button does nothing, but `"Hi!"` was printed once when the page loaded. Why?

```js
function sayHi() {
  console.log("Hi!");
}
button.addEventListener("click", sayHi());
```

- [ ] `"click"` should be `"onclick"`
- [x] `sayHi()` runs immediately; the listener should be `sayHi` without parentheses
- [ ] Listeners must be arrow functions
- [ ] `console.log` doesn't work inside event listeners
---
`sayHi()` **calls** the function right away (that's the "Hi!" at load) and passes its return value, `undefined`, as the listener. Pass the function itself: `button.addEventListener("click", sayHi);`. The event type is `"click"`, without "on".
:::

## The event object

When the browser calls your listener, it passes one argument: an **event object** packed with details about what just happened. You can name it anything, but `event` (or the short `e`) is the convention.

| Property | What it tells you |
| --- | --- |
| `event.type` | Which event happened: `"click"`, `"keydown"`… |
| `event.target` | The element the event happened on (for example, the button that was clicked) |
| `event.key` | For keyboard events: which key, like `"Enter"` or `"a"` |

`event.target` is especially useful when **one** function listens to **several** elements:

```html run
<style>
  .sizes button.selected { background: #2563eb; color: white; border-color: #2563eb; }
</style>

<p>Pick a size:</p>
<div class="sizes">
  <button data-size="S">Small</button>
  <button data-size="M">Medium</button>
  <button data-size="L">Large</button>
</div>
<p id="choice">No size selected.</p>

<script>
  const sizeButtons = document.querySelectorAll(".sizes button");
  const choice = document.querySelector("#choice");

  function selectSize(event) {
    const clicked = event.target;
    console.log(event.type, clicked.dataset.size);

    sizeButtons.forEach((button) => button.classList.remove("selected"));
    clicked.classList.add("selected");
    choice.textContent = `You picked: ${clicked.textContent}`;
  }

  sizeButtons.forEach((button) => {
    button.addEventListener("click", selectSize);
  });
</script>
```

One function, three buttons: `event.target` tells it **which** button was clicked, and `dataset` tells it which size that button stands for.

:::quiz
In the size picker above, what is printed when you click **Large**?

- [ ] `click Large`
- [x] `click L`
- [ ] `L click`
- [ ] `click undefined`
---
The log prints `event.type` (`"click"`) and then `clicked.dataset.size`, which comes from the button's `data-size="L"` attribute. Its text, "Large", is only used for the message on the page.
:::

## Typing: input and change events

Form fields have two events for "the value changed":

| Event | When it fires | Great for |
| --- | --- | --- |
| `input` | On **every** change: each key typed, pasted or deleted | Live previews, character counters, search-as-you-type |
| `change` | When a change is **finished**: a text box when you leave it (or press <kbd>Enter</kbd>), a checkbox or dropdown right away | Dropdowns, checkboxes, saving a setting |

A live character counter, like on X (Twitter):

```html run
<style>
  textarea { width: 100%; max-width: 320px; height: 70px; box-sizing: border-box; }
  #counter { font-size: 0.9em; color: #6b7280; }
  #counter.warning { color: #dc2626; font-weight: 700; }
</style>

<p>What's happening?</p>
<textarea id="post" placeholder="Write a short post…"></textarea>
<p id="counter">0 / 50</p>

<script>
  const post = document.querySelector("#post");
  const counter = document.querySelector("#counter");
  const maxLength = 50;

  post.addEventListener("input", () => {
    const length = post.value.length;
    counter.textContent = `${length} / ${maxLength}`;
    counter.classList.toggle("warning", length > maxLength);
  });
</script>
```

And a dropdown (`<select>`) that updates a price when you pick another option:

```html run
<label>Shipping:
  <select id="shipping">
    <option value="0">Standard (free)</option>
    <option value="5">Express (+$5)</option>
    <option value="15">Overnight (+$15)</option>
  </select>
</label>
<p id="price">Total: $40</p>

<script>
  const shipping = document.querySelector("#shipping");
  const basePrice = 40;

  shipping.addEventListener("change", (event) => {
    const extra = Number(event.target.value);
    document.querySelector("#price").textContent = `Total: $${basePrice + extra}`;
    console.log("Shipping changed to", event.target.value);
  });
</script>
```

A `<select>`'s `.value` is the `value` attribute of the chosen `<option>`, as a string. That's why we convert it with `Number()`.

:::quiz
You're building a search box that filters a list of songs **while the user types each letter**. Which event should you listen for?

- [x] `input`
- [ ] `change`
- [ ] `click`
- [ ] `submit`
---
`input` fires on every keystroke, so the list updates instantly. `change` on a text box waits until the user is done (for example, when they leave the box), which would feel slow for live search.
:::

## Keyboard and mouse events

**Keyboard events** tell you about keys:

- `keydown`: a key was pressed (it repeats if the key is held down).
- `keyup`: a key was released.
- `event.key` says which key: `"a"`, `"A"`, `"Enter"`, `"Escape"`, `"ArrowUp"`, `" "` (space)…

To catch keyboard shortcuts **anywhere** on the page, put the listener on `document`. Click inside the preview first (so it receives your key presses), then use the arrow keys:

```html run
<style>
  .stage { position: relative; height: 140px; border-radius: 12px; background: #eff6ff; overflow: hidden; }
  #player { position: absolute; left: 20px; top: 50px; font-size: 32px; transition: left 0.1s, top 0.1s; }
</style>

<p>Click here, then use the <b>arrow keys</b>. Press <b>R</b> to reset.</p>
<div class="stage"><span id="player">🐢</span></div>

<script>
  const player = document.querySelector("#player");
  let x = 20;
  let y = 50;

  document.addEventListener("keydown", (event) => {
    switch (event.key) {
      case "ArrowRight":
        x += 20;
        break;
      case "ArrowLeft":
        x -= 20;
        break;
      case "ArrowDown":
        y += 20;
        break;
      case "ArrowUp":
        y -= 20;
        break;
      case "r":
      case "R":
        x = 20;
        y = 50;
        break;
    }
    player.style.left = `${x}px`;
    player.style.top = `${y}px`;
  });
</script>
```

**Mouse events** go beyond clicks:

| Event | When it fires |
| --- | --- |
| `dblclick` | A double-click |
| `mouseover` / `mouseout` | The pointer moves onto / off an element (also when it moves between the element's children) |
| `mouseenter` / `mouseleave` | Like the above, but ignore moves between children. Handy for hover effects on whole boxes |
| `mousemove` | The pointer moves. Fires *many* times per second |

A Facebook-style reaction picker. Hover over the emojis:

```html run
<style>
  .reactions span { font-size: 28px; cursor: pointer; display: inline-block; transition: transform 0.15s; }
  .reactions span:hover { transform: scale(1.3); }
  #reaction-label { color: #6b7280; }
</style>

<div class="reactions">
  <span data-label="Like">👍</span>
  <span data-label="Love">❤️</span>
  <span data-label="Haha">😂</span>
  <span data-label="Wow">😮</span>
</div>
<p id="reaction-label">Hover over a reaction</p>

<script>
  const reactionLabel = document.querySelector("#reaction-label");

  document.querySelectorAll(".reactions span").forEach((reaction) => {
    reaction.addEventListener("mouseover", () => {
      reactionLabel.textContent = reaction.dataset.label;
    });
    reaction.addEventListener("mouseout", () => {
      reactionLabel.textContent = "Hover over a reaction";
    });
  });
</script>
```

:::tip Phones can't hover
Touch screens have no mouse pointer, so hover effects don't really exist there. Use hover for nice extras, never for something important (like the only way to see a "Delete" button).
:::

## preventDefault: stopping the browser's default action

Some events come with a built-in browser behavior, called the **default action**:

- Clicking a link → the browser goes to its `href`.
- Submitting a form → the browser sends it and **reloads the page**.
- Pressing <kbd>Space</kbd> → the page scrolls down.

When you want to handle the event **yourself** instead, call **`event.preventDefault()`** inside the listener. The most common case by far is a form:

```html run
<style>
  form { display: flex; gap: 8px; }
</style>

<form id="search-form">
  <input id="query" placeholder="Search recipes…" value="pancakes">
  <button>Search</button>
</form>
<p id="results"></p>

<script>
  const searchForm = document.querySelector("#search-form");
  const query = document.querySelector("#query");

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#results").textContent = `Showing results for "${query.value}" 🥞`;
    console.log("Searched for:", query.value);
  });
</script>
```

A button inside a form submits that form when clicked, and so does pressing <kbd>Enter</kbd> in one of its inputs. That's why we listen for `submit` on the **form**, not `click` on the button: it catches both. (The [Forms](lesson:forms-input) lesson goes much deeper.)

:::mistake Forgetting preventDefault on a form
Without `event.preventDefault()`, a real browser reloads the page right after your code runs. Everything your code just showed disappears in a flash, and it looks like "nothing happened".

In this app's preview, pages never actually reload. Instead, you'll see a 📨 note in the console reminding you to call `event.preventDefault()`. Try deleting that line above and searching again.
:::

:::quiz
On a **real website**, a sign-up form's submit listener shows "Welcome!" on the page but forgets `event.preventDefault()`. What does the user experience?

- [ ] "Welcome!" stays on the page as expected
- [x] The page reloads right away, so "Welcome!" vanishes almost instantly
- [ ] The browser shows an error message
- [ ] The listener doesn't run at all
---
The listener **does** run and shows the message. Then the browser performs the default action, submitting the form and reloading the page, which rebuilds the DOM from the original HTML. No error appears, which is what makes this bug confusing.
:::

## Removing listeners, and listening once

Sometimes a listener should stop. For that, use **`removeEventListener`** with the **same event type and the exact same function** you added:

```js
trackButton.addEventListener("click", countClick);
trackButton.removeEventListener("click", countClick); // ✅ the same function
```

That's why listeners you plan to remove need a **name**. And if a listener should only ever run **once**, there's a shortcut: the option `{ once: true }` removes it automatically after the first call.

```html run
<button id="reward">🎁 Claim daily reward</button>
<p id="coins">Coins: 0</p>
<hr>
<button id="track-btn">Click me</button>
<button id="stop-btn">Stop counting</button>
<p id="clicks">Clicks counted: 0</p>

<script>
  let coins = 0;
  const rewardButton = document.querySelector("#reward");

  rewardButton.addEventListener("click", () => {
    coins += 100;
    document.querySelector("#coins").textContent = `Coins: ${coins}`;
    rewardButton.textContent = "✅ Come back tomorrow!";
  }, { once: true });

  let clicks = 0;
  function countClick() {
    clicks += 1;
    document.querySelector("#clicks").textContent = `Clicks counted: ${clicks}`;
  }

  const trackButton = document.querySelector("#track-btn");
  trackButton.addEventListener("click", countClick);

  document.querySelector("#stop-btn").addEventListener("click", () => {
    trackButton.removeEventListener("click", countClick);
    console.log("Stopped counting clicks.");
  });
</script>
```

Click the reward button twice: you only get 100 coins. Click "Click me" a few times, then "Stop counting", then "Click me" again: the count no longer changes.

:::mistake Removing an anonymous function
Two arrow functions that look identical are still **two different functions**, so this removes nothing:

```js
button.addEventListener("click", () => console.log("hi"));
button.removeEventListener("click", () => console.log("hi")); // ❌ a brand-new function

function sayHi() {
  console.log("hi");
}
button.addEventListener("click", sayHi);
button.removeEventListener("click", sayHi); // ✅ the same function
```
:::

## Practice time

Your pages can finally react! Remember: in the tests, the "user" clicks and types for you.

:::exercise Like counter
Make the Like button work, using `addEventListener`:

1. When `#like` is clicked, add 1 to the number shown in `#count` (it starts at `0`).
2. Also add the class `liked` to the button when it's clicked.

```html starter
<style>
  #like { font-size: 1.1em; padding: 8px 18px; border-radius: 999px; }
  #like.liked { background: #e11d48; color: white; border-color: #e11d48; }
  #count { margin-left: 8px; font-weight: 700; }
</style>

<button id="like">❤️ Like</button>
<span id="count">0</span>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #like { font-size: 1.1em; padding: 8px 18px; border-radius: 999px; }
  #like.liked { background: #e11d48; color: white; border-color: #e11d48; }
  #count { margin-left: 8px; font-weight: 700; }
</style>

<button id="like">❤️ Like</button>
<span id="count">0</span>

<script>
  const likeButton = document.querySelector("#like");
  const countText = document.querySelector("#count");
  let likeCount = 0;

  likeButton.addEventListener("click", () => {
    likeCount += 1;
    countText.textContent = likeCount;
    likeButton.classList.add("liked");
  });
</script>
```

```js tests
test("one click shows 1", () => {
  $click("#like");
  expect(document.querySelector("#count").textContent).toBe("1");
});
test("two more clicks show 3", () => {
  $click("#like");
  $click("#like");
  expect(document.querySelector("#count").textContent).toBe("3");
});
test("the button gets the class 'liked'", () => {
  expect(document.querySelector("#like").classList.contains("liked")).toBe(true);
});
test("uses addEventListener", () => {
  expect($code).toMatch(/addEventListener\(\s*["']click["']/);
});
```

hint: Keep the count in a variable outside the listener: `let likeCount = 0;`
hint: Inside `likeButton.addEventListener("click", () => { ... })`, add 1 to the variable, then put it into `#count` with `textContent`.
hint: `likeButton.classList.add("liked");`
:::

:::exercise Live greeting
As the user types their name into `#name`, update `#greeting` **on every keystroke** (use the `input` event):

- Show `"Hello, "` + the **trimmed** name + `"!"`. For example, typing `"Ana"` (or `"  Ana "`) shows `"Hello, Ana!"`.
- If the box is empty (or only spaces), show `"Hello, stranger!"`.

```html starter
<style>
  #greeting { font-size: 1.4em; font-weight: 700; color: #7c3aed; }
</style>

<label>Your name: <input id="name" placeholder="Type here…"></label>
<p id="greeting">Hello, stranger!</p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #greeting { font-size: 1.4em; font-weight: 700; color: #7c3aed; }
</style>

<label>Your name: <input id="name" placeholder="Type here…"></label>
<p id="greeting">Hello, stranger!</p>

<script>
  const nameInput = document.querySelector("#name");
  const greeting = document.querySelector("#greeting");

  nameInput.addEventListener("input", () => {
    const typedName = nameInput.value.trim();
    greeting.textContent = typedName ? `Hello, ${typedName}!` : "Hello, stranger!";
  });
</script>
```

```js tests
test("typing 'Ana' shows 'Hello, Ana!'", () => {
  $type("#name", "Ana");
  expect(document.querySelector("#greeting").textContent).toBe("Hello, Ana!");
});
test("extra spaces are trimmed: '  Leo ' shows 'Hello, Leo!'", () => {
  $type("#name", "  Leo ");
  expect(document.querySelector("#greeting").textContent).toBe("Hello, Leo!");
});
test("an empty box shows 'Hello, stranger!'", () => {
  $type("#name", "Mia");
  $type("#name", "");
  expect(document.querySelector("#greeting").textContent).toBe("Hello, stranger!");
});
test("listens for the 'input' event", () => {
  expect($code).toMatch(/addEventListener\(\s*["']input["']/);
});
```

hint: `nameInput.addEventListener("input", () => { ... })` runs on every keystroke.
hint: Read the text with `nameInput.value.trim()`. An empty string is falsy, so an `if` or a ternary can choose the message.
:::

:::exercise Escape closes the popup
Build the controls for a popup:

1. Clicking `#close` hides the popup by adding the class `hidden` to `#popup`.
2. Clicking `#open` shows it again by removing that class.
3. Pressing the <kbd>Escape</kbd> key **anywhere** also hides it. Listen for `keydown` on `document` and check `event.key === "Escape"`. Other keys must do nothing.

```html starter
<style>
  #popup { max-width: 260px; padding: 16px; border-radius: 14px; background: #fefce8; border: 1px solid #fde68a; }
  #popup.hidden { display: none; }
  #popup h3 { margin-top: 0; }
</style>

<button id="open">Show offer</button>
<div id="popup">
  <h3>🎉 Special offer!</h3>
  <p>Get 2 months free. Press Esc or click close.</p>
  <button id="close">Close</button>
</div>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #popup { max-width: 260px; padding: 16px; border-radius: 14px; background: #fefce8; border: 1px solid #fde68a; }
  #popup.hidden { display: none; }
  #popup h3 { margin-top: 0; }
</style>

<button id="open">Show offer</button>
<div id="popup">
  <h3>🎉 Special offer!</h3>
  <p>Get 2 months free. Press Esc or click close.</p>
  <button id="close">Close</button>
</div>

<script>
  const popup = document.querySelector("#popup");

  document.querySelector("#close").addEventListener("click", () => {
    popup.classList.add("hidden");
  });

  document.querySelector("#open").addEventListener("click", () => {
    popup.classList.remove("hidden");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      popup.classList.add("hidden");
    }
  });
</script>
```

```js tests
test("clicking #close hides the popup", () => {
  $click("#close");
  expect(document.querySelector("#popup").classList.contains("hidden")).toBe(true);
});
test("clicking #open shows it again", () => {
  $click("#open");
  expect(document.querySelector("#popup").classList.contains("hidden")).toBe(false);
});
test("pressing Escape hides the popup", () => {
  $click("#open");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  expect(document.querySelector("#popup").classList.contains("hidden")).toBe(true);
});
test("pressing another key (like 'a') does not hide it", () => {
  $click("#open");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
  expect(document.querySelector("#popup").classList.contains("hidden")).toBe(false);
});
```

hint: Grab the popup once: `const popup = document.querySelector("#popup");`. Then add one click listener to `#close` and one to `#open`.
hint: For the keyboard: `document.addEventListener("keydown", (event) => { ... })`.
hint: Inside it: `if (event.key === "Escape") { popup.classList.add("hidden"); }`
:::

## Recap

:::summary
- An **event** is something that happens on the page: a click, a key press, typing, a form submit.
- `element.addEventListener("click", handleClick)` runs `handleClick` every time the event happens. Pass the function, don't call it (no `()`).
- The listener receives an **event object**: `event.type`, `event.target` (the element it happened on), `event.key` (for keyboard events).
- `input` fires on every change to a field's value; `change` fires when the change is finished (instantly for checkboxes and dropdowns).
- Listen for `keydown` on `document` to catch keyboard shortcuts anywhere; check `event.key` (`"Enter"`, `"Escape"`, `"ArrowUp"`…).
- `event.preventDefault()` stops the browser's default action, like reloading the page when a form is submitted.
- `removeEventListener` needs the exact same function that was added; `{ once: true }` removes a listener after its first run.
:::

:::glossary
- **Event**: Something that happens on a page (a click, a key press, typing…) that your code can react to.
- **Event listener**: A function the browser calls every time a certain event happens on a certain element. Also called an event handler.
- **Event object**: The object passed to a listener, with details like `type`, `target` and `key`.
- **Default action**: What the browser does on its own for some events, like following a link or reloading the page on form submit.
:::

Next up: [Creating & Removing Elements](lesson:creating-elements): build brand-new elements with JavaScript, and turn arrays of data into whole lists on the page.
