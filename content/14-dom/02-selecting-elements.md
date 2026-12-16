---
id: selecting-elements
title: Selecting Elements
subtitle: Point at exactly the part of the page you want
minutes: 25
---

Before you can change anything on a page, you have to **grab** it. A real page like Amazon's has thousands of elements: prices, buttons, images, menus. To update the number on the cart icon, your code needs a precise way to say *"that one, right there"*. In this lesson you'll learn the tools for that, built on the same **selectors** that CSS uses.

:::goals
- Write CSS selectors that describe exactly which elements you want
- Grab one element with `getElementById` and `querySelector`
- Grab many elements with `querySelectorAll` and loop over them
- Handle "nothing found" (`null`) without crashing
- Move around the tree with `parentElement`, `children` and `closest`
:::

## getElementById: grab one element by its id

Every DOM change follows the same pattern: **select** an element, then **change** it. The most direct way to select is by `id`, since an id is unique on the page.

:::analogy
Imagine finding a person in a stadium. You could use their **ticket number**: exact and instant (that's an `id`). Or you could use a **description**: "the first person in a red jacket in row 3" (that's a CSS selector). Both work. A description is more flexible, a ticket number is more direct.
:::

`document.getElementById("...")` takes the id (without any `#`) and returns that element:

```html run
<style>
  .badge { display: inline-block; min-width: 24px; padding: 2px 8px; border-radius: 999px; background: #ef4444; color: white; text-align: center; font-weight: 700; }
</style>

<p>🛒 Cart <span class="badge" id="cart-count">0</span></p>

<script>
  const cartCount = document.getElementById("cart-count");
  console.log(cartCount.textContent); // 0

  cartCount.textContent = "3";
  console.log(cartCount.textContent); // 3
</script>
```

:::mistake Adding a # to getElementById
The method name already says "by id", so you pass the bare id. With a `#`, it searches for an element whose id is literally `#cart-count`, finds nothing, and returns `null`:

```js
document.getElementById("#cart-count"); // ❌ null
document.getElementById("cart-count"); // ✅ the element
```
:::

## A CSS selector refresher

A **selector** is a short pattern that describes which elements you mean. CSS uses selectors to decide what to style:

```css
.price {
  color: green;
}
```

This rule says: "every element with the class `price` gets green text". The part before `{` is the selector. Here are the selectors you'll use all the time:

| Selector | Matches |
| --- | --- |
| `p` | every `<p>` element (a **tag** selector) |
| `.price` | every element with the class `price` |
| `#total` | the element with the id `total` |
| `li.done` | `<li>` elements that have the class `done` |
| `.btn.primary` | elements that have **both** classes |
| `nav a` | `<a>` elements anywhere **inside** a `<nav>` (a descendant) |
| `ul > li` | `<li>` elements that are **direct children** of a `<ul>` |
| `h1, h2` | every `<h1>` **and** every `<h2>` |
| `input[type="email"]` | `<input>` elements whose `type` attribute is `"email"` |
| `li:first-child` | an `<li>` that is the first child of its parent |
| `li:nth-child(2)` | an `<li>` that is the second child of its parent |

Press **Run** and match each rule in `<style>` to what you see:

```html run
<style>
  li { padding: 4px 10px; border-radius: 6px; }
  li:first-child { font-weight: 700; }
  .done { text-decoration: line-through; color: #9ca3af; }
  #urgent { background: #fef3c7; }
  .card p { color: #7c3aed; }
  input[type="email"] { border: 2px solid #10b981; }
</style>

<ul>
  <li>Today's tasks</li>
  <li class="done">Buy milk</li>
  <li id="urgent">Pay the rent</li>
  <li>Call grandma</li>
</ul>
<div class="card">
  <p>I'm purple: a p inside .card</p>
</div>
<p>I'm not inside .card, so I stay normal.</p>
<input type="email" placeholder="Email">
<input type="text" placeholder="Name">
```

:::try
Change `.card p` to just `p` and run again. Now *both* paragraphs turn purple. Then try `li:nth-child(3)` instead of `#urgent`.
:::

The great news: **JavaScript understands exactly the same selectors.** Everything in this table works with the methods you'll learn next.

:::quiz
Which selector matches **only** the `<a>` elements that are inside a `<nav>`?

- [ ] `nav, a`
- [x] `nav a`
- [ ] `nav.a`
- [ ] `#nav a`
---
A space means "inside": `nav a` is any `<a>` somewhere within a `<nav>`. A comma means "and also", so `nav, a` matches every nav **and** every link. `nav.a` is a `<nav>` with the class `a`, and `#nav a` needs an element with the id `nav`.
:::

## querySelector: the first match for any selector

`document.querySelector(selector)` takes **any** CSS selector and returns the **first** element that matches, reading the page from top to bottom:

```html run
<style>
  .product { display: inline-block; width: 110px; margin: 4px; padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; text-align: center; }
  .product h3 { margin: 0 0 6px; }
  .price { color: #059669; font-weight: 700; margin: 0; }
</style>

<div class="product"><h3>Mug</h3><p class="price">8</p></div>
<div class="product" id="featured"><h3>Lamp</h3><p class="price">35</p></div>
<div class="product"><h3>Plant</h3><p class="price">15</p></div>

<script>
  const firstPrice = document.querySelector(".price");
  console.log(firstPrice.textContent); // 8

  const featuredName = document.querySelector("#featured h3");
  console.log(featuredName.textContent); // Lamp

  const featured = document.getElementById("featured");
  const featuredPrice = featured.querySelector(".price");
  console.log(featuredPrice.textContent); // 35
</script>
```

Look at the last part: `querySelector` also works **on any element**, not only on `document`. Then it searches only *inside* that element. That's very handy for cards, rows and forms: "find the price **in this card**".

**`getElementById` or `querySelector`?** Both are fine for ids: `getElementById("total")` and `querySelector("#total")` give the same element. Many developers use `querySelector` everywhere because it's one tool for every situation. Just remember: with `querySelector` you **do** need the `#` and the `.`.

And remember that `querySelector` always returns **one** element, even when five elements match. To get all of them, you need its big sibling.

## querySelectorAll: grab them all

`document.querySelectorAll(selector)` returns **every** match, packed in a list-like object called a **NodeList**. It has a `.length`, you can read items by index (`prices[0]`), and you can loop over it with `for...of` or `forEach`:

```html run
<style>
  .price { color: #059669; font-weight: 700; }
  #total { font-size: 1.2em; font-weight: 700; }
</style>

<ul>
  <li>Mug: <span class="price">8</span></li>
  <li>Lamp: <span class="price">35</span></li>
  <li>Plant: <span class="price">15</span></li>
</ul>
<p id="total"></p>

<script>
  const prices = document.querySelectorAll(".price");
  console.log(prices); // NodeList(3) [span.price, span.price, span.price]
  console.log(prices.length); // 3

  let total = 0;
  for (const price of prices) {
    total += Number(price.textContent);
  }
  console.log(total); // 58

  prices.forEach((price) => {
    price.textContent = `$${price.textContent}`;
  });
  document.getElementById("total").textContent = `Total: $${total}`;
</script>
```

A NodeList **looks** like an array, but it isn't one. It has `forEach`, but **not** `map`, `filter` or `reduce`. When you need those, turn it into a real array first with `Array.from()` (or spread: `[...items]`):

```html run
<ul>
  <li>Mango</li>
  <li>Kiwi</li>
  <li>Papaya</li>
</ul>

<script>
  const items = document.querySelectorAll("li");
  console.log(typeof items.map); // undefined

  const fruitNames = Array.from(items).map((item) => item.textContent);
  console.log(fruitNames); // ["Mango", "Kiwi", "Papaya"]

  const longNames = [...items].filter((item) => item.textContent.length > 4);
  console.log(longNames.length); // 2
</script>
```

:::mistake Treating a NodeList like one element
`querySelectorAll` gives you a **list**, even if only one element matches. Setting `textContent` on the list doesn't change any element. Worse, there's no error to warn you:

```js
const buttons = document.querySelectorAll(".buy");
buttons.textContent = "Sold out"; // ❌ silently does nothing to the buttons

buttons.forEach((button) => {
  button.textContent = "Sold out"; // ✅ changes each button
});
```
:::

You'll also see two older methods in existing code: `document.getElementsByClassName("price")` and `document.getElementsByTagName("li")`. They return an **HTMLCollection**, which updates itself automatically when the page changes and has no `forEach`. The NodeList from `querySelectorAll` is a **snapshot**: it doesn't change after you grab it. Modern code mostly uses `querySelector` and `querySelectorAll`.

:::quiz
`const items = document.querySelectorAll("li");` Which line causes **`TypeError: items.map is not a function`**?

- [ ] `items.forEach((item) => console.log(item.textContent));`
- [ ] `Array.from(items).map((item) => item.textContent);`
- [x] `items.map((item) => item.textContent);`
- [ ] `console.log(items.length);`
---
A NodeList has `forEach` and `length`, but no `map`. Convert it first with `Array.from(items)` or `[...items]`, and then every array method works.
:::

## When nothing matches

What if your selector doesn't match anything?

- `getElementById` and `querySelector` return **`null`**.
- `querySelectorAll` returns an **empty NodeList** (length `0`). Looping over it does nothing, and nothing crashes.

`null` on its own is harmless. The crash comes when you use it as if it were an element. One small typo is enough:

```html run error
<p class="price">$12</p>

<script>
  const price = document.querySelector(".prise"); // typo!
  console.log(price); // null
  console.log(price.textContent); // ❌ TypeError: Cannot read properties of null
</script>
```

When an element might legitimately be missing (for example, a sale banner that only appears on some pages), check first:

```html run
<p>Welcome to the shop!</p>

<script>
  const banner = document.querySelector(".sale-banner");

  if (banner) {
    banner.textContent = "50% off today!";
  } else {
    console.log("No banner on this page, skipping."); // No banner on this page, skipping.
  }

  console.log(document.querySelector(".sale-banner")?.textContent); // undefined
  console.log(document.querySelectorAll(".sale-banner").length); // 0
</script>
```

Optional chaining (`?.`) is great for **reading**. But you can't **assign** through it: `banner?.textContent = "Hi"` is a `SyntaxError`. Use an `if` for changes.

:::mistake Forgetting the dot or the hash
Without `.` or `#`, a selector means a **tag name**. `querySelector("price")` looks for a `<price>` element, which doesn't exist:

```js
document.querySelector("price"); // ❌ looks for a <price> tag → null
document.querySelector(".price"); // ✅ class "price"
document.querySelector("#price"); // ✅ id "price"
```
:::

:::quiz
`document.querySelector(".total").textContent = "$40";` crashes with **"Cannot set properties of null"**. Select **all** the likely causes:

- [x] The element's class is actually `total-price`, so `.total` matches nothing
- [x] The script runs before the element exists (it's placed above it in the HTML)
- [ ] The element also has a second class, like `class="total big"`
- [x] The element has `id="total"`, not a class, so it needed `#total`
---
`null` means "no match **at the moment the script ran**": a wrong class name, the wrong symbol (`.` vs `#`), or a script that runs too early. Extra classes don't matter: `.total` still matches `class="total big"`.
:::

## Walking the family tree

Once you have one element, you can move to its relatives, using the family-tree words from the last lesson:

| Property / method | Gives you |
| --- | --- |
| `el.parentElement` | The parent element |
| `el.children` | All child elements |
| `el.firstElementChild` / `el.lastElementChild` | The first / last child element |
| `el.nextElementSibling` / `el.previousElementSibling` | The next / previous sibling element |
| `el.closest(selector)` | The nearest **ancestor** matching the selector (it checks the element itself first) |

`closest` is the star. It walks **up** the tree, parent by parent, until it finds a match (or returns `null` when it reaches the top).

```html run
<style>
  .card { padding: 12px 16px; margin-bottom: 8px; border: 1px solid #e5e7eb; border-radius: 12px; }
  .card h3 { margin: 0 0 4px; }
</style>

<div class="card" id="laptop-card">
  <h3>Laptop</h3>
  <p>Price: <strong class="price">$999</strong></p>
</div>
<div class="card" id="headphones-card">
  <h3>Headphones</h3>
  <p>Price: <strong class="price">$59</strong></p>
</div>

<script>
  const price = document.querySelector(".price");
  console.log(price.parentElement); // <p>Price: <strong class="price">$999</strong></p>

  const card = price.closest(".card");
  console.log(card.id); // laptop-card
  console.log(card.children.length); // 2
  console.log(card.firstElementChild.textContent); // Laptop

  const nextCard = card.nextElementSibling;
  console.log(nextCard.querySelector("h3").textContent); // Headphones
</script>
```

:::realworld
`closest` is everywhere in real apps. In a shopping cart, each row has a "Remove" button. When it's clicked, the code calls `button.closest(".cart-row")` to find **which row** the button belongs to, then removes that row. You'll do exactly that once you learn about events.
:::

:::quiz
```html
<ul class="menu">
  <li class="item"><a href="/" id="home-link">Home</a></li>
</ul>
```

What does `document.getElementById("home-link").closest("ul")` give you?

- [ ] `null`, because the `<ul>` is not the link's direct parent
- [ ] The `<li class="item">` element
- [x] The `<ul class="menu">` element
- [ ] The link itself
---
`closest` keeps climbing: the link itself doesn't match `ul`, its parent `<li>` doesn't either, but the grandparent `<ul class="menu">` does. It doesn't have to be the direct parent.
:::

## Practice time

Time to point at elements yourself. Each exercise has a page, a script to finish and tests to pass ✅.

:::exercise Who's logged in?
The page shows a profile. Using `document.getElementById`:

1. Grab the element with the id `username`.
2. Store its text in a `const` called `currentUser`.
3. Print `"Logged in as "` followed by the name, e.g. `Logged in as maya_codes`.

```html starter
<div class="profile">
  <p>👤 <span id="username">maya_codes</span></p>
  <p>Level <span id="level">7</span></p>
</div>

<script>
  // Your code here

</script>
```

```html solution
<div class="profile">
  <p>👤 <span id="username">maya_codes</span></p>
  <p>Level <span id="level">7</span></p>
</div>

<script>
  const usernameElement = document.getElementById("username");
  const currentUser = usernameElement.textContent;
  console.log(`Logged in as ${currentUser}`);
</script>
```

```js tests
test("currentUser holds the text 'maya_codes'", () => {
  expect(currentUser).toBe("maya_codes");
});
test("prints 'Logged in as maya_codes'", () => {
  expect($logs).toContain("Logged in as maya_codes");
});
test("uses getElementById", () => {
  expect($code).toMatch(/getElementById\(\s*["']username["']\s*\)/);
});
```

hint: `document.getElementById("username")` gives you the element. No `#` needed!
hint: The text is in its `.textContent`: `const currentUser = document.getElementById("username").textContent;`
:::

:::exercise Count the tasks
The page has a to-do list. Some tasks have the class `done`.

1. Create a `const` called `totalTasks`: the number of elements with the class `task`.
2. Create a `const` called `doneTasks`: the number of elements that have **both** classes `task` and `done`.
3. Set the text of `#progress` to `"2 of 5 tasks done"`, built from your two variables (not typed by hand).

```html starter
<style>
  .done { text-decoration: line-through; color: #9ca3af; }
  #progress { font-weight: 700; color: #2563eb; }
</style>

<ul>
  <li class="task done">Wake up</li>
  <li class="task">Learn selectors</li>
  <li class="task done">Drink water</li>
  <li class="task">Walk the dog</li>
  <li class="task">Call mom</li>
</ul>
<p id="progress">Counting…</p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  .done { text-decoration: line-through; color: #9ca3af; }
  #progress { font-weight: 700; color: #2563eb; }
</style>

<ul>
  <li class="task done">Wake up</li>
  <li class="task">Learn selectors</li>
  <li class="task done">Drink water</li>
  <li class="task">Walk the dog</li>
  <li class="task">Call mom</li>
</ul>
<p id="progress">Counting…</p>

<script>
  const totalTasks = document.querySelectorAll(".task").length;
  const doneTasks = document.querySelectorAll(".task.done").length;

  const progress = document.querySelector("#progress");
  progress.textContent = `${doneTasks} of ${totalTasks} tasks done`;
</script>
```

```js tests
test("totalTasks is 5", () => {
  expect(totalTasks).toBe(5);
});
test("doneTasks is 2", () => {
  expect(doneTasks).toBe(2);
});
test("#progress says '2 of 5 tasks done'", () => {
  expect(document.querySelector("#progress").textContent).toBe("2 of 5 tasks done");
});
test("uses querySelectorAll to count", () => {
  expect($code).toMatch(/querySelectorAll/);
});
```

hint: `document.querySelectorAll(".task")` returns a NodeList, and NodeLists have a `.length`.
hint: To match elements with two classes, write them together with no space: `".task.done"`.
hint: Use a template literal: `` `${doneTasks} of ${totalTasks} tasks done` ``.
:::

:::exercise Find today's deal
Somewhere inside one of the product cards there's a tag with the id `sale-tag`. Find out **which product** it belongs to:

1. Grab `#sale-tag`.
2. Use `closest(".product")` to climb up to its card.
3. Inside that card, find the `h3` and store its text in a `const` called `saleProduct`.
4. Set the text of `#announcement` to `"Today's deal: "` followed by the product name.

```html starter
<style>
  .product { display: inline-block; width: 120px; margin: 4px; padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; vertical-align: top; }
  .product h3 { margin: 0 0 6px; font-size: 1em; }
  #sale-tag { color: #dc2626; font-weight: 700; font-style: normal; }
  #announcement { font-weight: 700; }
</style>

<p id="announcement">Looking for the deal…</p>
<div class="product"><h3>Keyboard</h3><p>$49</p></div>
<div class="product">
  <h3>Headphones</h3>
  <p>$59 <em id="sale-tag">SALE</em></p>
</div>
<div class="product"><h3>Webcam</h3><p>$35</p></div>

<script>
  // Your code here

</script>
```

```html solution
<style>
  .product { display: inline-block; width: 120px; margin: 4px; padding: 12px; border: 1px solid #e5e7eb; border-radius: 12px; vertical-align: top; }
  .product h3 { margin: 0 0 6px; font-size: 1em; }
  #sale-tag { color: #dc2626; font-weight: 700; font-style: normal; }
  #announcement { font-weight: 700; }
</style>

<p id="announcement">Looking for the deal…</p>
<div class="product"><h3>Keyboard</h3><p>$49</p></div>
<div class="product">
  <h3>Headphones</h3>
  <p>$59 <em id="sale-tag">SALE</em></p>
</div>
<div class="product"><h3>Webcam</h3><p>$35</p></div>

<script>
  const saleTag = document.querySelector("#sale-tag");
  const card = saleTag.closest(".product");
  const saleProduct = card.querySelector("h3").textContent;

  document.querySelector("#announcement").textContent = `Today's deal: ${saleProduct}`;
</script>
```

```js tests
test("saleProduct is 'Headphones'", () => {
  expect(saleProduct).toBe("Headphones");
});
test("#announcement says \"Today's deal: Headphones\"", () => {
  expect(document.querySelector("#announcement").textContent).toBe("Today's deal: Headphones");
});
test("uses closest() to find the card", () => {
  expect($code).toMatch(/\.closest\(/);
});
```

hint: Start with `const saleTag = document.querySelector("#sale-tag");`
hint: `saleTag.closest(".product")` climbs up to the card. Then call `querySelector("h3")` **on the card**, not on `document`.
hint: Remember `.textContent` to get the text out of the `h3` element.
:::

## Recap

:::summary
- A **CSS selector** describes elements: `p` (tag), `.price` (class), `#total` (id), `nav a` (inside), `ul > li` (direct child), `.btn.primary` (both classes).
- `document.getElementById("total")` finds the element with that id. No `#` in the argument!
- `document.querySelector(selector)` returns the **first** match, or `null` if nothing matches.
- `document.querySelectorAll(selector)` returns a **NodeList** of all matches (empty if none). Loop it with `for...of` or `forEach`.
- A NodeList has no `map`/`filter`/`reduce`. Convert it first: `Array.from(list)` or `[...list]`.
- `element.querySelector(...)` searches only **inside** that element.
- `null` + a property = `TypeError: Cannot read properties of null`. Check for typos, the right `.`/`#`, and script placement.
- Move around with `parentElement`, `children`, `nextElementSibling` and `closest(selector)`, which climbs up to the nearest matching ancestor.
:::

:::glossary
- **Selector**: A short pattern, like `.price` or `#total`, that describes which elements you mean. Used by CSS and by `querySelector`.
- **NodeList**: A list-like collection of nodes returned by `querySelectorAll`. It has `length` and `forEach`, but it isn't a real array.
- **Ancestor**: Any element above another one in the tree: its parent, grandparent, and so on.
- **Descendant**: Any element below another one in the tree: its children, grandchildren, and so on.
- **Sibling**: Elements that share the same parent.
:::

Next up: [Changing Content, Attributes & Styles](lesson:changing-elements): now that you can grab any element, let's change its text, look and behavior.
