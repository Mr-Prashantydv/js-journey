---
id: event-delegation
title: Bubbling & Event Delegation
subtitle: One listener to handle a whole list, even future items
minutes: 30
---

Imagine a to-do app with 500 tasks, each with its own delete button. Do you really need 500 event listeners? And what about tasks added **later**: who listens to their buttons? The answer is one of the most useful tricks in front-end development, **event delegation**. It's built on a surprising fact: when you click a button, you're also clicking everything around it.

:::goals
- Understand how events **bubble** up from an element through its ancestors
- Tell `event.target` and `event.currentTarget` apart
- Handle many children (even ones added later) with **one** listener on their parent
- Use `closest()` to find the item that was really clicked
- Know about capturing, and when (rarely) to use `stopPropagation()`
:::

## A click travels upward: bubbling

When you click a button that sits inside a card, which sits inside a page, the click doesn't stay on the button. The event first happens on the button, then **bubbles up** to its parent, then the grandparent, and so on, all the way to `document`. Every listener along the way gets to run.

:::analogy
Picture a **bubble** rising in a glass of soda. It starts at the very bottom (the element you clicked) and rises through every layer until it reaches the surface (`document`). Each element it passes through can notice it.
:::

Press **Run**, then click the **Buy** button. After that, click the purple card **next to** the button:

```html run
<style>
  .layer { padding: 14px; border-radius: 12px; border: 2px dashed #94a3b8; }
  #page { background: #f1f5f9; }
  #card { background: #e0e7ff; margin-top: 6px; }
</style>

<div class="layer" id="page">
  page
  <div class="layer" id="card">
    card
    <button id="buy">Buy</button>
  </div>
</div>

<script>
  document.querySelector("#buy").addEventListener("click", () => console.log("1. button heard the click"));
  document.querySelector("#card").addEventListener("click", () => console.log("2. card heard the click"));
  document.querySelector("#page").addEventListener("click", () => console.log("3. page heard the click"));
  document.addEventListener("click", () => console.log("4. document heard the click"));
</script>
```

Clicking **Buy** prints all four lines, from the inside out. Clicking the card prints only lines 2, 3 and 4: the event starts at the card and bubbles up from there.

:::note Almost everything bubbles
`click`, `input`, `change`, `keydown` and `submit` all bubble. A few don't, such as `focus`, `blur`, `mouseenter` and `mouseleave`. (`focusin` and `focusout` are bubbling versions of focus and blur.)
:::

:::quiz
In the example above, you click the **page** area (the grey box), outside the card. Which lines are printed?

- [ ] Only `3. page heard the click`
- [x] `3. page heard the click` and `4. document heard the click`
- [ ] All four lines
- [ ] `2.`, `3.` and `4.`
---
The event starts where you clicked, the page box, and bubbles **up**: page, then document. It never travels **down** into the card or the button, because you didn't click them.
:::

## target vs currentTarget

Since one event visits several elements, the event object gives you two different elements:

| Property | Meaning | Changes during the trip? |
| --- | --- | --- |
| `event.target` | Where the event **started**: the deepest element that was actually clicked | No |
| `event.currentTarget` | The element whose listener is **running right now** | Yes, at every stop |

Here, **one** listener sits on the `<ul>`. Click the different menu items, including the bold word "Settings":

```html run
<style>
  #menu { list-style: none; padding: 8px; max-width: 220px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
  #menu li { padding: 6px 10px; border-radius: 8px; cursor: pointer; }
  #menu li:hover { background: #e0f2fe; }
</style>

<ul id="menu">
  <li>🏠 Home</li>
  <li>🔍 Search</li>
  <li>⚙️ <b>Settings</b></li>
</ul>

<script>
  document.querySelector("#menu").addEventListener("click", (event) => {
    console.log("target:", event.target);
    console.log("currentTarget:", event.currentTarget);
  });
</script>
```

Clicking "Home" logs `target: <li>🏠 Home</li>`, and clicking the bold word logs `target: <b>Settings</b>`. But `currentTarget` is **always** the `<ul>`, because that's where the listener lives.

:::analogy
Think of a letter that gets passed from office to office. `target` is the **sender's address** printed on the envelope: it never changes. `currentTarget` is **the office currently reading it**: it changes at every stop.
:::

:::quiz
In the menu above, you click on the **bold word "Settings"**. What is `event.target`?

- [ ] The `<ul id="menu">`
- [ ] The `<li>` that contains "Settings"
- [x] The `<b>` element
- [ ] `document`
---
`target` is the **deepest** element under the mouse: the `<b>`. That's a problem if your code expected an `<li>`! You'll fix it with `closest()` in a moment.
:::

## Event delegation: one listener for many children

Here's the problem delegation solves. This list attaches one listener to each task when the page loads. Click the two tasks (they toggle), then add a new task and click **it**:

```html run
<style>
  #tasks li { cursor: pointer; }
  .done { text-decoration: line-through; color: #9ca3af; }
</style>

<ul id="tasks">
  <li>Water the plants</li>
  <li>Read 10 pages</li>
</ul>
<button id="add">Add "Go for a run"</button>

<script>
  const tasks = document.querySelector("#tasks");

  // ❌ One listener per task, attached once when the page loads
  document.querySelectorAll("#tasks li").forEach((li) => {
    li.addEventListener("click", () => li.classList.toggle("done"));
  });

  document.querySelector("#add").addEventListener("click", () => {
    const li = document.createElement("li");
    li.textContent = "Go for a run";
    tasks.append(li);
  });
</script>
```

The new task ignores your clicks! It didn't exist when the listeners were attached, so it has none.

**Event delegation** fixes this: put **one** listener on the **parent**, and let bubbling bring every click to it. Inside, check `event.target` to see which child was clicked. The `matches(selector)` method helps: it returns `true` if an element matches a CSS selector.

```html run
<style>
  #tasks li { cursor: pointer; }
  .done { text-decoration: line-through; color: #9ca3af; }
</style>

<ul id="tasks">
  <li>Water the plants</li>
  <li>Read 10 pages</li>
</ul>
<button id="add">Add "Go for a run"</button>

<script>
  const tasks = document.querySelector("#tasks");

  // ✅ One listener on the parent handles every <li>, now and in the future
  tasks.addEventListener("click", (event) => {
    if (event.target.matches("li")) {
      event.target.classList.toggle("done");
    }
  });

  document.querySelector("#add").addEventListener("click", () => {
    const li = document.createElement("li");
    li.textContent = "Go for a run";
    tasks.append(li);
  });
</script>
```

Now new tasks work automatically. The `if` check matters: clicking the list's empty padding makes the `<ul>` itself the target, and we don't want to cross out the whole list.

:::analogy
Think of an office building's **reception desk**. Instead of 200 employees each waiting at the front door for their packages, one receptionist receives **every** delivery and reads the label to see who it's for. When a new employee joins, nothing needs to change: their packages are handled automatically.
:::

Delegation gives you three wins:

1. **One listener** instead of hundreds: less memory, less setup.
2. **Future elements work automatically**, which is perfect for lists drawn by a `render()` function.
3. You can redraw a list with `innerHTML` freely, without re-attaching listeners every time.

:::realworld
- **React** uses delegation under the hood: it attaches its listeners near the root of the app, not to each button.
- Gmail's inbox, Trello boards and Spotify playlists have long, changing lists where delegation shines.
- Older code with jQuery wrote it as `$("#tasks").on("click", "li", handler)`: same idea.
:::

## closest(): find the item that was really clicked

Real buttons often contain icons or extra tags: `<button class="delete"><span>🗑️</span> Delete</button>`. If the user clicks the **emoji**, `event.target` is the `<span>`, not the button, so `event.target.matches(".delete")` is `false` and the click gets ignored. 😬

The fix is `closest()` from the selecting lesson. It climbs **up** from whatever was clicked to the nearest matching element (checking the element itself first), or returns `null`:

```js
list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return; // the click wasn't on (or inside) a button
  }
  // ...handle the button
});
```

Combine it with `data-*` attributes, and one listener can handle **several actions** for **every row**. Here's a cart that's fully redrawn after each change, while one listener keeps working:

```html run
<style>
  .row { display: flex; align-items: center; gap: 8px; max-width: 320px; padding: 8px 10px; margin-bottom: 6px; border-radius: 10px; background: #f8fafc; }
  .row .name { flex: 1; }
  .row button { padding: 2px 10px; }
  #cart-total { font-weight: 700; }
</style>

<div id="cart"></div>
<p id="cart-total"></p>

<script>
  const cart = [
    { id: 1, name: "🍎 Apples", price: 3, qty: 2 },
    { id: 2, name: "🧀 Cheese", price: 6, qty: 1 },
    { id: 3, name: "🥖 Bread", price: 2.5, qty: 1 }
  ];
  const cartBox = document.querySelector("#cart");

  function render() {
    cartBox.innerHTML = cart.map((item) => `
      <div class="row">
        <span class="name">${item.name} × ${item.qty}</span>
        <button data-action="add" data-id="${item.id}">+</button>
        <button data-action="remove" data-id="${item.id}"><span>🗑️</span></button>
      </div>
    `).join("");
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.querySelector("#cart-total").textContent = `Total: $${total.toFixed(2)}`;
  }

  cartBox.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    const item = cart.find((cartItem) => cartItem.id === Number(button.dataset.id));
    if (button.dataset.action === "add") {
      item.qty += 1;
    } else if (button.dataset.action === "remove") {
      cart.splice(cart.indexOf(item), 1);
    }
    render();
  });

  render();
  console.log(document.querySelector("#cart-total").textContent); // Total: $14.50
</script>
```

Click **+** and 🗑️ a few times (aim right at the emoji, too). Every `render()` throws the old buttons away and creates new ones, yet the single listener on `#cart` handles them all. (Using `innerHTML` is fine here because all the data is our own.)

:::quiz
A list contains buttons like `<button class="like"><span>❤️</span> Like</button>`, and one listener sits on the list. The user clicks right on the ❤️. Which check correctly detects a Like-button click?

- [ ] `event.target.matches(".like")`
- [x] `event.target.closest(".like")`
- [ ] `event.currentTarget.matches(".like")`
- [ ] `event.target === ".like"`
---
The target is the `<span>`, so `matches(".like")` is `false`. `closest(".like")` climbs up from the span and finds the button. `currentTarget` is the list itself (where the listener lives), and comparing an element to a string is always `false`.
:::

## Capturing: the trip down

Bubbling is actually only half of an event's journey. The full trip has **three phases**:

```text
               window
                 │ ▲
              document
    1. capture   │ │   3. bubble
    (going down) │ │   (going up)
                div
                 │ │
               button   ← 2. target
```

1. **Capturing**: the event travels **down** from `window` to the target's parent.
2. **Target**: it arrives at the element that was clicked.
3. **Bubbling**: it travels back **up** to `window`.

Normal listeners run during bubbling. To run during capturing instead, pass `{ capture: true }` as the third argument:

```html run
<style>
  #outer { padding: 16px; border-radius: 12px; background: #f1f5f9; }
</style>

<div id="outer">
  <button id="inner">Click me</button>
</div>

<script>
  const outer = document.querySelector("#outer");
  const inner = document.querySelector("#inner");

  outer.addEventListener("click", () => console.log("outer: capturing (on the way down)"), { capture: true });
  inner.addEventListener("click", () => console.log("button: target"));
  outer.addEventListener("click", () => console.log("outer: bubbling (on the way up)"));
</script>
```

Clicking the button prints the capturing line first, then the button, then the bubbling line. You'll rarely need capturing. It's mainly for code that must see an event **before** anything else does, like some analytics tools.

## stopPropagation (use it rarely)

`event.stopPropagation()` stops the event from traveling any further: no more ancestors will hear it. The classic use case is a clickable card with a button inside it, where clicking the button should **not** also trigger the card:

```html run
<style>
  .product-card { max-width: 260px; padding: 14px; border-radius: 14px; border: 1px solid #e5e7eb; cursor: pointer; }
  .product-card h3 { margin: 0 0 8px; }
</style>

<div class="product-card" id="product-card">
  <h3>🎧 Wireless Headphones</h3>
  <button class="save">♡ Save</button>
</div>

<script>
  const productCard = document.querySelector("#product-card");
  const saveButton = productCard.querySelector(".save");

  productCard.addEventListener("click", () => {
    console.log("Opening the product page…");
  });

  saveButton.addEventListener("click", (event) => {
    event.stopPropagation();
    saveButton.textContent = "♥ Saved";
    console.log("Saved to wishlist (and the card did NOT open)");
  });
</script>
```

It works, but use it sparingly. Other code may **depend** on bubbling: a dropdown menu that closes when you click anywhere on the page, or analytics that count every click. `stopPropagation` silently breaks them. Often there's a gentler way: let the card's listener ignore clicks that came from the button.

```js
productCard.addEventListener("click", (event) => {
  if (event.target.closest(".save")) {
    return; // the Save button handles its own clicks
  }
  console.log("Opening the product page…");
});
```

:::mistake Mixing up stopPropagation and preventDefault
They sound alike but do completely different things, and neither one does the other's job:

- `event.preventDefault()` cancels the browser's **default action** (following a link, reloading on submit). The event still bubbles.
- `event.stopPropagation()` stops the **trip up** to the ancestors. The default action still happens.
:::

:::quiz
Which statement is **true**?

- [ ] `preventDefault()` stops the event from bubbling to the parent elements
- [x] After `stopPropagation()` on a link click, the parents don't hear the click, but the browser still follows the link
- [ ] `stopPropagation()` and `preventDefault()` are two names for the same thing
- [ ] You must call both in every listener
---
They're independent. `stopPropagation()` only stops the trip through the ancestors, so the link is still followed. To stop the link from opening, you'd need `preventDefault()`. Most listeners need neither.
:::

## Practice time

Each exercise uses **one** listener on a parent. The tests will even add new elements to check that your delegation really works.

:::exercise Pick a color
The `#palette` contains color buttons, each with a `data-color` attribute. Add **one** click listener to `#palette` (and no other listeners) so that clicking a button:

1. Sets the background color of `#preview` to that color (`style.backgroundColor`).
2. Sets the text of `#preview` to the color's name.

Clicks on the palette's empty space must do nothing.

```html starter
<style>
  #palette { display: flex; gap: 8px; padding: 10px; border-radius: 12px; background: #f1f5f9; }
  #palette button { width: 40px; height: 40px; border-radius: 50%; border: 2px solid white; }
  #preview { margin-top: 12px; padding: 24px; border-radius: 14px; background: #94a3b8; text-align: center; font-weight: 700; color: white; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4); }
</style>

<div id="palette">
  <button data-color="tomato" style="background: tomato"></button>
  <button data-color="gold" style="background: gold"></button>
  <button data-color="seagreen" style="background: seagreen"></button>
  <button data-color="royalblue" style="background: royalblue"></button>
</div>
<div id="preview">Pick a color</div>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #palette { display: flex; gap: 8px; padding: 10px; border-radius: 12px; background: #f1f5f9; }
  #palette button { width: 40px; height: 40px; border-radius: 50%; border: 2px solid white; }
  #preview { margin-top: 12px; padding: 24px; border-radius: 14px; background: #94a3b8; text-align: center; font-weight: 700; color: white; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4); }
</style>

<div id="palette">
  <button data-color="tomato" style="background: tomato"></button>
  <button data-color="gold" style="background: gold"></button>
  <button data-color="seagreen" style="background: seagreen"></button>
  <button data-color="royalblue" style="background: royalblue"></button>
</div>
<div id="preview">Pick a color</div>

<script>
  const preview = document.querySelector("#preview");

  document.querySelector("#palette").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    const color = button.dataset.color;
    preview.style.backgroundColor = color;
    preview.textContent = color;
  });
</script>
```

```js tests
test("clicking the gold button makes #preview gold and says 'gold'", () => {
  $click("#palette button[data-color='gold']");
  const preview = document.querySelector("#preview");
  expect(preview.style.backgroundColor).toBe("gold");
  expect(preview.textContent).toBe("gold");
});
test("clicking the palette's empty space changes nothing", () => {
  $click("#palette");
  expect(document.querySelector("#preview").textContent).toBe("gold");
});
test("a button added later works too (delegation!)", () => {
  const newButton = document.createElement("button");
  newButton.dataset.color = "orchid";
  document.querySelector("#palette").append(newButton);
  $click(newButton);
  expect(document.querySelector("#preview").textContent).toBe("orchid");
});
test("uses only one addEventListener", () => {
  expect(($code.match(/addEventListener/g) || []).length).toBe(1);
});
```

hint: `document.querySelector("#palette").addEventListener("click", (event) => { ... })` is your only listener.
hint: Inside, find the button: `const button = event.target.closest("button");` and `return` early when it's `null`.
hint: The color is in `button.dataset.color`. Use it for both `preview.style.backgroundColor` and `preview.textContent`.
:::

:::exercise Delete with delegation
Each task has a ✕ button with the class `delete` (with the ✕ inside a `<span>`). Add **one** click listener to `#tasks` so that:

1. Clicking a `.delete` button (or the ✕ inside it) removes that task's whole `<li>`.
2. Clicking the task's text does **not** remove anything.
3. After a removal, `#count` shows the number of tasks left, like `"2 tasks left"`.

```html starter
<style>
  #tasks { list-style: none; padding: 0; max-width: 280px; }
  #tasks li { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; margin-bottom: 6px; border-radius: 10px; background: #f8fafc; }
  .delete { border: none; background: #fee2e2; color: #b91c1c; border-radius: 50%; width: 28px; height: 28px; padding: 0; }
</style>

<ul id="tasks">
  <li><span>Buy milk</span> <button class="delete"><span>✕</span></button></li>
  <li><span>Call the dentist</span> <button class="delete"><span>✕</span></button></li>
  <li><span>Finish the DOM module</span> <button class="delete"><span>✕</span></button></li>
</ul>
<p id="count">3 tasks left</p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #tasks { list-style: none; padding: 0; max-width: 280px; }
  #tasks li { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; margin-bottom: 6px; border-radius: 10px; background: #f8fafc; }
  .delete { border: none; background: #fee2e2; color: #b91c1c; border-radius: 50%; width: 28px; height: 28px; padding: 0; }
</style>

<ul id="tasks">
  <li><span>Buy milk</span> <button class="delete"><span>✕</span></button></li>
  <li><span>Call the dentist</span> <button class="delete"><span>✕</span></button></li>
  <li><span>Finish the DOM module</span> <button class="delete"><span>✕</span></button></li>
</ul>
<p id="count">3 tasks left</p>

<script>
  const taskList = document.querySelector("#tasks");

  taskList.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(".delete");
    if (!deleteButton) {
      return;
    }
    deleteButton.closest("li").remove();
    document.querySelector("#count").textContent = `${taskList.children.length} tasks left`;
  });
</script>
```

```js tests
test("clicking the ✕ of 'Buy milk' removes that task", () => {
  $click("#tasks li:first-child .delete span");
  const texts = [...document.querySelectorAll("#tasks li > span")].map((el) => el.textContent);
  expect(texts).toEqual(["Call the dentist", "Finish the DOM module"]);
});
test("#count says '2 tasks left'", () => {
  expect(document.querySelector("#count").textContent).toBe("2 tasks left");
});
test("clicking a task's text does not remove it", () => {
  $click("#tasks li:first-child > span");
  expect(document.querySelectorAll("#tasks li").length).toBe(2);
});
test("a task added later can be deleted too", () => {
  const li = document.createElement("li");
  li.innerHTML = "<span>New task</span> <button class='delete'><span>✕</span></button>";
  document.querySelector("#tasks").append(li);
  $click("#tasks li:last-child .delete");
  expect(document.querySelectorAll("#tasks li").length).toBe(2);
  expect(document.querySelector("#count").textContent).toBe("2 tasks left");
});
test("uses only one addEventListener", () => {
  expect(($code.match(/addEventListener/g) || []).length).toBe(1);
});
```

hint: In the listener on `#tasks`: `const deleteButton = event.target.closest(".delete");` then `return` if it's `null`.
hint: The button's whole task is `deleteButton.closest("li")`. Call `.remove()` on it.
hint: The number of tasks left is `taskList.children.length`.
:::

:::exercise Star rating
Build a 5-star rating with **one** listener on `#rating`. Each star is a button with `data-value` from `1` to `5`, and the ★ is inside a `<span>`. When the user clicks star number N:

1. Stars 1 to N get the class `on`; the others must **not** have it.
2. `#rating-text` shows `"You rated 4 / 5"` (with the real N).

```html starter
<style>
  #rating { display: inline-flex; gap: 4px; }
  #rating button { border: none; background: none; font-size: 30px; padding: 0 2px; color: #d1d5db; transition: transform 0.1s; }
  #rating button:hover { transform: scale(1.15); }
  #rating button.on { color: #f59e0b; }
  #rating-text { color: #6b7280; }
</style>

<div id="rating">
  <button data-value="1"><span>★</span></button>
  <button data-value="2"><span>★</span></button>
  <button data-value="3"><span>★</span></button>
  <button data-value="4"><span>★</span></button>
  <button data-value="5"><span>★</span></button>
</div>
<p id="rating-text">Rate this recipe!</p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #rating { display: inline-flex; gap: 4px; }
  #rating button { border: none; background: none; font-size: 30px; padding: 0 2px; color: #d1d5db; transition: transform 0.1s; }
  #rating button:hover { transform: scale(1.15); }
  #rating button.on { color: #f59e0b; }
  #rating-text { color: #6b7280; }
</style>

<div id="rating">
  <button data-value="1"><span>★</span></button>
  <button data-value="2"><span>★</span></button>
  <button data-value="3"><span>★</span></button>
  <button data-value="4"><span>★</span></button>
  <button data-value="5"><span>★</span></button>
</div>
<p id="rating-text">Rate this recipe!</p>

<script>
  const rating = document.querySelector("#rating");

  rating.addEventListener("click", (event) => {
    const star = event.target.closest("button");
    if (!star) {
      return;
    }
    const value = Number(star.dataset.value);

    rating.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("on", Number(button.dataset.value) <= value);
    });
    document.querySelector("#rating-text").textContent = `You rated ${value} / 5`;
  });
</script>
```

```js tests
test("clicking star 4 lights up stars 1–4 only", () => {
  $click("#rating button[data-value='4'] span");
  const lit = [...document.querySelectorAll("#rating button")].map((b) => b.classList.contains("on"));
  expect(lit).toEqual([true, true, true, true, false]);
});
test("#rating-text says 'You rated 4 / 5'", () => {
  expect(document.querySelector("#rating-text").textContent).toBe("You rated 4 / 5");
});
test("clicking star 2 afterwards turns stars 3 and 4 off again", () => {
  $click("#rating button[data-value='2']");
  const lit = [...document.querySelectorAll("#rating button")].map((b) => b.classList.contains("on"));
  expect(lit).toEqual([true, true, false, false, false]);
  expect(document.querySelector("#rating-text").textContent).toBe("You rated 2 / 5");
});
test("uses only one addEventListener", () => {
  expect(($code.match(/addEventListener/g) || []).length).toBe(1);
});
```

hint: Find the clicked star with `event.target.closest("button")`, and read its number with `Number(star.dataset.value)`.
hint: Then loop over **all** the star buttons and decide for each one whether it should be on.
hint: `classList.toggle("on", condition)` adds the class when the condition is `true` and removes it when it's `false`: `button.classList.toggle("on", Number(button.dataset.value) <= value);`
:::

## Recap

:::summary
- Events **bubble**: after happening on an element, they travel up through every ancestor to `document`, and each listener on the way runs.
- `event.target` is where the event started (the deepest element clicked); `event.currentTarget` is the element whose listener is running now.
- **Event delegation**: put one listener on a parent and check `event.target` to see which child was clicked. It works for elements added later, too.
- Use `event.target.closest(selector)` in delegated listeners, so clicks on icons or text **inside** a button still find the button. Return early when it gives `null`.
- `data-*` attributes (like `data-action` and `data-id`) let one listener handle several actions for every row.
- An event's full journey is capture (down) → target → bubble (up). `{ capture: true }` runs a listener on the way down.
- `event.stopPropagation()` stops the trip up; use it rarely. It's different from `preventDefault()`, which cancels the browser's default action.
:::

:::glossary
- **Bubbling**: The way an event travels up from the element where it happened through all its ancestors.
- **Capturing**: The first part of an event's journey, traveling down from the window to the target. Rarely used.
- **Event delegation**: Handling events for many child elements with one listener on their shared parent.
- **Propagation**: The event's journey through the elements of the page (capturing and bubbling together).
:::

Next up: [Saving Data with localStorage](lesson:local-storage): make your apps remember things, even after the page is refreshed.
