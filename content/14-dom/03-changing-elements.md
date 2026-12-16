---
id: changing-elements
title: Changing Content, Attributes & Styles
subtitle: Text, looks and data: everything you can change on an element
minutes: 25
---

Selecting is only half the job. The fun part is **changing** things. A heart turns red when you like a post. A "Pay" button greys out while your payment is processing. A progress bar fills up as your video uploads. Each of these is JavaScript changing an element's **content**, **attributes**, **classes** or **styles**, and that's exactly what this lesson covers.

:::goals
- Change text with `textContent`, and know when `innerHTML` is OK (and when it's dangerous)
- Read and change attributes such as `href` and `disabled`
- Add, remove and toggle CSS classes with `classList`
- Change styles with `style`, and store extra data with `data-*` attributes
- Read and set the value of form inputs
:::

## textContent vs innerHTML

You already know `textContent`: it's the plain **text** of an element. Its sibling, **`innerHTML`**, is the **HTML** inside an element, as a string. The big difference shows when you assign to them:

- `textContent = "..."`: whatever you give it is shown **as text**, exactly as written. Tags appear on screen as `<` and `>` characters.
- `innerHTML = "..."`: the browser **reads your string as HTML** and builds real elements from it.

```html run
<style>
  .box { padding: 10px 14px; margin-bottom: 8px; border-radius: 10px; background: #f3f4f6; }
</style>

<div class="box" id="with-text"></div>
<div class="box" id="with-html"></div>

<script>
  const message = "<strong>Sale!</strong> Everything is 20% off";

  document.querySelector("#with-text").textContent = message;
  document.querySelector("#with-html").innerHTML = message;

  const htmlBox = document.querySelector("#with-html");
  console.log(htmlBox.innerHTML); // <strong>Sale!</strong> Everything is 20% off
  console.log(htmlBox.textContent); // Sale! Everything is 20% off
</script>
```

`innerHTML` looks more powerful, so why not use it everywhere? Because it will build **any** HTML into real elements, including HTML written by a stranger. Imagine a user signs up with this "name":

```html run
<p id="greeting"></p>

<script>
  // Imagine a stranger typed this as their name in a sign-up form:
  const userName = `<img src="nope.png" onerror="console.log('😈 Stranger code just ran on your page!')">`;

  document.querySelector("#greeting").innerHTML = `Welcome, ${userName}`;
</script>
```

The browser created a real `<img>`, the image failed to load, and its `onerror` attribute **ran the stranger's code**. Here it only logs a message, but a real attacker could steal your visitors' accounts. This attack is called **XSS** (cross-site scripting), and it's one of the most common security holes on the web.

You might have expected the attacker to use a `<script>` tag. A `<script>` added through `innerHTML` actually never runs, which fools some people into thinking `innerHTML` is safe. It isn't: event attributes like `onerror` still run, as you just saw.

Change `innerHTML` to `textContent` in that example and run it again: now the "name" is shown as harmless text.

:::warning The safety rule
- Use **`textContent`** for any text, especially anything that came from a user, a form, a URL or an API.
- Use **`innerHTML`** only with HTML **you wrote yourself** in your code.
:::

You may also see `innerText` in other people's code. It's similar to `textContent`, but it takes CSS into account (for example, it skips hidden text) and is slower. Prefer `textContent` unless you have a specific reason.

:::quiz
Users can write a short **bio** on their profile. You want to show each bio on their profile page. Which line is safe?

- [ ] `bioBox.innerHTML = user.bio;`
- [x] `bioBox.textContent = user.bio;`
- [ ] `bioBox.innerHTML = "<p>" + user.bio + "</p>";`
---
A bio is written by users, so it must never be read as HTML. `textContent` always shows it as plain text, so even `<img onerror=...>` is just harmless characters. Wrapping it in your own `<p>` (the last option) is still unsafe: the user's part is still read as HTML.
:::

## Attributes: href, disabled and friends

Attributes like `href`, `src`, `alt` and `disabled` control how elements behave. For the common ones, the element object has a **property with the same name**, which you can read and assign:

```js
link.href = "https://developer.mozilla.org";
photo.src = "cat.jpg";
photo.alt = "A sleepy cat";
button.disabled = true;
```

For **any** attribute (including ones without a matching property), there are four general methods:

| Method | What it does |
| --- | --- |
| `el.getAttribute("name")` | Reads the attribute's value (or `null` if it's missing) |
| `el.setAttribute("name", "value")` | Adds or changes the attribute |
| `el.hasAttribute("name")` | `true` / `false` |
| `el.removeAttribute("name")` | Deletes the attribute |

Some attributes are **on/off switches**: `disabled`, `checked` and `hidden`. Their properties are booleans, so you set them to `true` or `false`:

```html run
<style>
  a { color: #2563eb; }
  button:disabled { opacity: 0.5; cursor: not-allowed; }
</style>

<p><a id="docs-link" href="https://example.com">Read the docs</a></p>
<button id="pay">Pay now</button>
<p id="note" hidden>Processing your payment…</p>

<script>
  const link = document.querySelector("#docs-link");
  console.log(link.getAttribute("href")); // https://example.com
  link.href = "https://developer.mozilla.org";
  link.textContent = "Read the MDN docs";
  link.setAttribute("target", "_blank");
  console.log(link.hasAttribute("target")); // true

  const payButton = document.querySelector("#pay");
  payButton.disabled = true;
  payButton.textContent = "Please wait…";
  console.log(payButton.disabled); // true

  document.querySelector("#note").hidden = false;
</script>
```

:::realworld
- Checkout pages (Amazon, Uber Eats…) **disable** the "Place order" button right after the first click, so an impatient double-click doesn't charge you twice.
- When you pick another color of a product, the shop swaps the photo's `src`.
- `target="_blank"` on a link makes it open in a new tab.
:::

## classList: switch looks on and off

The best way to change how something **looks** is to prepare the looks in CSS as **classes**, then use JavaScript to switch those classes on and off. Every element has a **`classList`** for that:

| Method | What it does |
| --- | --- |
| `el.classList.add("active")` | Adds the class (no duplicates if it's already there). You can add several: `add("a", "b")` |
| `el.classList.remove("active")` | Removes it (no error if it wasn't there) |
| `el.classList.toggle("active")` | Adds it if missing, removes it if present. Returns `true` if it's now on |
| `el.classList.contains("active")` | `true` / `false` |
| `el.classList.replace("old", "new")` | Swaps one class for another |

:::analogy
Think of CSS classes as **outfits** hanging in a wardrobe. The designer (CSS) prepares them in advance: a "success" outfit in green, a "hidden" outfit that makes you invisible. JavaScript is the person getting dressed: it never sews anything, it only says "wear the `success` outfit now". The look stays in CSS, the logic stays in JavaScript.
:::

Run this and watch the box for a moment:

```html run
<style>
  .alert { padding: 12px 16px; border-radius: 10px; background: #f3f4f6; transition: all 0.4s; }
  .success { background: #dcfce7; color: #166534; }
  .big { font-size: 1.3em; font-weight: 700; }
  .hidden { display: none; }
</style>

<div class="alert" id="save-alert">Saving your photo…</div>
<p id="tip">Tip: you can keep browsing while we save.</p>

<script>
  const alertBox = document.querySelector("#save-alert");
  const tip = document.querySelector("#tip");

  console.log(alertBox.classList.contains("success")); // false

  setTimeout(() => {
    alertBox.textContent = "Photo saved! ✅";
    alertBox.classList.add("success", "big");
    tip.classList.add("hidden");
    console.log(alertBox.className); // alert success big
  }, 1200);
</script>
```

`toggle` is perfect for things that flip between two states, like a dark mode switch or a menu that opens and closes. You can also pass a second argument to force it: `toggle("dark", true)` always adds, `toggle("dark", false)` always removes.

:::mistake Dots in classList, and overwriting className
The dot belongs to CSS **selectors**, not to class names:

```js
card.classList.add(".active"); // ❌ adds a class literally named ".active"
card.classList.add("active"); // ✅
```

And avoid assigning `className`. It **replaces every class** the element had:

```js
card.className = "active"; // ❌ "card" and any other classes are gone
card.classList.add("active"); // ✅ keeps the other classes
```
:::

:::quiz
`<nav id="menu" class="open">` What does this print?

```js
const menu = document.querySelector("#menu");
menu.classList.toggle("open");
menu.classList.toggle("open");
menu.classList.toggle("open");
console.log(menu.classList.contains("open"));
```

- [ ] true
- [x] false
- [ ] undefined
---
The menu starts **with** `open`. Each toggle flips it: off → on → off. After three toggles it's off, so `contains("open")` is `false`.
:::

## style: changing CSS directly

Every element has a **`style`** property for setting CSS directly on it (called an **inline style**). Two rules to remember:

1. CSS names with dashes become **camelCase**: `background-color` → `backgroundColor`, `font-size` → `fontSize`.
2. Values are **strings with units**, just like in CSS: `"200px"`, `"50%"`, `"1.5em"`.

```html run
<style>
  .track { height: 18px; border-radius: 999px; background: #e5e7eb; overflow: hidden; }
  .fill { height: 100%; width: 0; background: #8b5cf6; transition: width 0.8s, background-color 0.8s; }
</style>

<p>Uploading video…</p>
<div class="track"><div class="fill" id="bar"></div></div>
<p id="label">0%</p>

<script>
  const bar = document.querySelector("#bar");
  const label = document.querySelector("#label");
  const percent = 72;

  setTimeout(() => {
    bar.style.width = `${percent}%`;
    label.textContent = `${percent}%`;
    if (percent > 50) {
      bar.style.backgroundColor = "#10b981";
    }
    console.log(bar.style.width); // 72%
  }, 300);
</script>
```

:::mistake Forgetting units or camelCase
```js
bar.style.width = 72; // ❌ ignored: CSS needs a unit
bar.style.width = "72%"; // ✅

bar.style.background-color = "red"; // ❌ SyntaxError: the dash is read as a minus sign
bar.style.backgroundColor = "red"; // ✅
```
:::

So when should you use `style`, and when `classList`?

- **`classList`** for looks you can design in advance: active, hidden, error, dark mode. This covers most cases.
- **`style`** for values your code **calculates**: a progress bar's width, a position, a color the user picked.

:::deep Reading styles
`el.style.color` only tells you about **inline** styles set on that element. It returns `""` for styles that come from a `<style>` block. To read the style the browser actually uses, call `getComputedStyle(el).color`. It returns the final value, for example `"rgb(22, 101, 52)"`.
:::

## Custom data with data-* attributes

Sometimes an element needs to carry **extra information** for your code: a product's id, its price, how many are in stock. HTML has a special kind of attribute for that: any attribute whose name starts with **`data-`**. JavaScript reads them through **`el.dataset`**:

- `data-price="19.99"` → `el.dataset.price`
- `data-product-id="101"` → `el.dataset.productId` (dashes become camelCase)
- Values are **always strings**, so convert numbers with `Number()`.
- Assigning `el.dataset.status = "sold-out"` adds the attribute `data-status="sold-out"`.

```html run
<style>
  .product { display: flex; justify-content: space-between; max-width: 260px; padding: 8px 12px; margin-bottom: 6px; border: 1px solid #e5e7eb; border-radius: 10px; }
  [data-stock="0"] { opacity: 0.5; }
</style>

<div class="product" data-product-id="101" data-price="19.99" data-stock="4">Socks <span>🧦</span></div>
<div class="product" data-product-id="102" data-price="45" data-stock="0">Sneakers <span>👟</span></div>

<script>
  const products = document.querySelectorAll(".product");

  for (const product of products) {
    const price = Number(product.dataset.price);
    console.log(product.dataset.productId, typeof product.dataset.price, price);
  }
  // 101 string 19.99
  // 102 string 45

  products[1].dataset.status = "sold-out";
  console.log(products[1].getAttribute("data-status")); // sold-out
</script>
```

Notice that CSS can select on data attributes too: `[data-stock="0"]` fades out the sneakers.

This is a very common pattern in real shops: every "Add to cart" button carries a `data-product-id`. Then a single piece of JavaScript works for **all** products: it reads the id from the button that was clicked and adds that product to the cart. You'll build exactly this in the next lessons.

:::quiz
An element is written as `<li data-user-id="7">Sam</li>`. How do you read `7` in JavaScript?

- [ ] `li.dataset.user-id`
- [x] `li.dataset.userId`
- [ ] `li.data.userId`
- [ ] `li.dataset.UserId`
---
`data-` is dropped and the dashes turn into camelCase: `data-user-id` → `dataset.userId`. (And remember, the value is the **string** `"7"`.) `li.dataset.user-id` would be read as `li.dataset.user` minus `id`.
:::

## Reading and setting input values

Form fields are special. What the user typed into an `<input>` or `<textarea>`, or picked in a `<select>`, is not in `textContent`: it's in **`.value`**. And for checkboxes, `.checked` tells you whether the box is ticked.

```html run
<style>
  label { display: block; margin-bottom: 8px; }
</style>

<label>Name <input id="customer" value="  Maya  "></label>
<label>Quantity <input id="qty" type="number" value="2"></label>
<label><input id="gift" type="checkbox" checked> Gift wrap</label>
<p id="summary"></p>

<script>
  const customerInput = document.querySelector("#customer");
  const qtyInput = document.querySelector("#qty");
  const giftBox = document.querySelector("#gift");

  console.log(qtyInput.value + 1); // 21
  console.log(Number(qtyInput.value) + 1); // 3
  console.log(giftBox.checked); // true

  const customerName = customerInput.value.trim();
  document.querySelector("#summary").textContent = `${customerName} ordered ${qtyInput.value} item(s).`;

  qtyInput.value = 5;
</script>
```

Two things to notice:

- `.value` is **always a string**, even in a `type="number"` input. `"2" + 1` glues text together into `"21"`. Convert first with `Number()`.
- `.trim()` removes the extra spaces users often type by accident.

You can also **set** `.value` (the last line puts `5` in the box). That's how apps pre-fill forms or clear a field after sending a message: `messageInput.value = "";`.

:::mistake Using textContent on an input
```js
const email = emailInput.textContent; // ❌ always "" for inputs
const email = emailInput.value; // ✅ what the user typed
```
:::

One more thing: this script reads the inputs only **once**, when the page loads. Type something new in the preview's Name box: nothing updates, because nothing is **listening** yet. Making pages react to the user is exactly what the next lesson is about.

## Practice time

Your turn to change some pages! Each exercise has a live preview. Aim for all green ✅.

:::exercise Sold out!
The last item just sold. Update the product card:

1. Change the text of `#status` to `"Sold out"`.
2. Add the class `sold-out` to the card `#product` (keep its existing `card` class!).
3. Disable the `#buy` button.

```html starter
<style>
  .card { max-width: 240px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 14px; }
  .card h3 { margin-top: 0; }
  .sold-out { filter: grayscale(1); opacity: 0.6; }
  button:disabled { cursor: not-allowed; }
</style>

<div class="card" id="product">
  <h3>🎧 Studio Headphones</h3>
  <p>$59 · <span id="status">In stock</span></p>
  <button id="buy">Add to cart</button>
</div>

<script>
  // Your code here

</script>
```

```html solution
<style>
  .card { max-width: 240px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 14px; }
  .card h3 { margin-top: 0; }
  .sold-out { filter: grayscale(1); opacity: 0.6; }
  button:disabled { cursor: not-allowed; }
</style>

<div class="card" id="product">
  <h3>🎧 Studio Headphones</h3>
  <p>$59 · <span id="status">In stock</span></p>
  <button id="buy">Add to cart</button>
</div>

<script>
  document.querySelector("#status").textContent = "Sold out";
  document.querySelector("#product").classList.add("sold-out");
  document.querySelector("#buy").disabled = true;
</script>
```

```js tests
test("#status says 'Sold out'", () => {
  expect(document.querySelector("#status").textContent).toBe("Sold out");
});
test("the card has the class 'sold-out'", () => {
  expect(document.querySelector("#product").classList.contains("sold-out")).toBe(true);
});
test("the card still has its 'card' class", () => {
  expect(document.querySelector("#product").classList.contains("card")).toBe(true);
});
test("the #buy button is disabled", () => {
  expect(document.querySelector("#buy").disabled).toBe(true);
});
```

hint: Text: `document.querySelector("#status").textContent = "Sold out";`
hint: Use `classList.add("sold-out")` (no dot!) so the `card` class stays.
hint: `disabled` is an on/off property: set it to `true`.
:::

:::exercise Fill the progress bar
A course page shows your progress. The starter gives you a variable `percent`. Using it (don't type `65` yourself):

1. Set the width of `#bar` to `percent` percent, e.g. `"65%"`.
2. Set the text of `#label` to `"65% complete"`.

```html starter
<style>
  .track { height: 16px; border-radius: 999px; background: #e5e7eb; overflow: hidden; }
  #bar { height: 100%; width: 0; background: linear-gradient(90deg, #6366f1, #ec4899); }
  #label { font-weight: 700; }
</style>

<p>JavaScript course</p>
<div class="track"><div id="bar"></div></div>
<p id="label">0% complete</p>

<script>
  const percent = 65;

  // Your code here

</script>
```

```html solution
<style>
  .track { height: 16px; border-radius: 999px; background: #e5e7eb; overflow: hidden; }
  #bar { height: 100%; width: 0; background: linear-gradient(90deg, #6366f1, #ec4899); }
  #label { font-weight: 700; }
</style>

<p>JavaScript course</p>
<div class="track"><div id="bar"></div></div>
<p id="label">0% complete</p>

<script>
  const percent = 65;

  document.querySelector("#bar").style.width = `${percent}%`;
  document.querySelector("#label").textContent = `${percent}% complete`;
</script>
```

```js tests
test("#bar is 65% wide", () => {
  expect(document.querySelector("#bar").style.width).toBe("65%");
});
test("#label says '65% complete'", () => {
  expect(document.querySelector("#label").textContent).toBe("65% complete");
});
test("uses the percent variable (doesn't type 65 by hand)", () => {
  expect($code).not.toMatch(/["'`]65/);
});
```

hint: `style.width` needs a string with a unit, like `"65%"`.
hint: Build it with a template literal: `` `${percent}%` ``.
hint: `` document.querySelector("#bar").style.width = `${percent}%`; ``
:::

:::exercise Price tags from data
Each item in the cart stores its price and quantity in `data-price` and `data-qty`. For **each** `.item`:

1. Work out its line total: price × quantity.
2. Put it in the item's `.price` span as dollars with 2 decimals, e.g. `"$13.50"` (use `toFixed(2)`).
3. If the line total is **more than 50**, add the class `expensive` to the item.

Finally, set `#total` to the sum of all line totals, like `"Total: $105.98"`.

```html starter
<style>
  .item { display: flex; justify-content: space-between; max-width: 280px; padding: 8px 12px; margin-bottom: 6px; border-radius: 10px; background: #f9fafb; }
  .expensive { background: #fef3c7; }
  #total { font-weight: 700; font-size: 1.1em; }
</style>

<div class="item" data-price="4.5" data-qty="3">Notebook × 3 <span class="price">?</span></div>
<div class="item" data-price="39.99" data-qty="2">Backpack × 2 <span class="price">?</span></div>
<div class="item" data-price="1.25" data-qty="10">Pens × 10 <span class="price">?</span></div>
<p id="total">Total: ?</p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  .item { display: flex; justify-content: space-between; max-width: 280px; padding: 8px 12px; margin-bottom: 6px; border-radius: 10px; background: #f9fafb; }
  .expensive { background: #fef3c7; }
  #total { font-weight: 700; font-size: 1.1em; }
</style>

<div class="item" data-price="4.5" data-qty="3">Notebook × 3 <span class="price">?</span></div>
<div class="item" data-price="39.99" data-qty="2">Backpack × 2 <span class="price">?</span></div>
<div class="item" data-price="1.25" data-qty="10">Pens × 10 <span class="price">?</span></div>
<p id="total">Total: ?</p>

<script>
  const items = document.querySelectorAll(".item");
  let total = 0;

  for (const item of items) {
    const lineTotal = Number(item.dataset.price) * Number(item.dataset.qty);
    item.querySelector(".price").textContent = `$${lineTotal.toFixed(2)}`;
    if (lineTotal > 50) {
      item.classList.add("expensive");
    }
    total += lineTotal;
  }

  document.querySelector("#total").textContent = `Total: $${total.toFixed(2)}`;
</script>
```

```js tests
test("each .price shows its line total: $13.50, $79.98, $12.50", () => {
  const prices = [...document.querySelectorAll(".item .price")].map((el) => el.textContent);
  expect(prices).toEqual(["$13.50", "$79.98", "$12.50"]);
});
test("#total says 'Total: $105.98'", () => {
  expect(document.querySelector("#total").textContent).toBe("Total: $105.98");
});
test("only the backpack (over $50) gets the 'expensive' class", () => {
  const flags = [...document.querySelectorAll(".item")].map((el) => el.classList.contains("expensive"));
  expect(flags).toEqual([false, true, false]);
});
```

hint: Loop with `for (const item of document.querySelectorAll(".item"))`, and keep a `let total = 0;` outside the loop.
hint: `dataset` values are strings: `Number(item.dataset.price) * Number(item.dataset.qty)`.
hint: Search **inside** the item with `item.querySelector(".price")`, and format the number with `lineTotal.toFixed(2)`. The `$` sign goes in front: `` `$${lineTotal.toFixed(2)}` ``.
:::

## Recap

:::summary
- `el.textContent = "..."` shows text exactly as written. It's the safe choice for anything typed by users.
- `el.innerHTML = "..."` reads the string as HTML and builds elements. Only use it with HTML you wrote yourself, never with user input (risk of XSS).
- Many attributes are properties: `link.href`, `img.src`, `button.disabled = true`. For any attribute, use `getAttribute`, `setAttribute`, `hasAttribute`, `removeAttribute`.
- `el.classList.add / remove / toggle / contains("name")` switches CSS classes. Class names have no dot here.
- `el.style.backgroundColor = "gold"` sets an inline style: camelCase names, string values with units (`"50%"`, `"20px"`).
- `data-*` attributes store custom data: `data-product-id="7"` is read as `el.dataset.productId`, always as a string.
- Form fields keep their content in `.value` (always a string; convert with `Number()`), and checkboxes in `.checked`.
:::

:::glossary
- **innerHTML**: A property holding the HTML inside an element as a string; assigning to it makes the browser build new elements.
- **XSS (cross-site scripting)**: An attack where someone sneaks their own code into your page, often through text shown with `innerHTML`.
- **classList**: An element's list of CSS classes, with methods like `add`, `remove` and `toggle`.
- **Inline style**: CSS set directly on one element (through `el.style` or the `style="..."` attribute).
- **Data attribute**: A custom attribute starting with `data-` that stores extra information for your code, read through `el.dataset`.
:::

Next up: [Events: Making Pages React](lesson:events): clicks, typing and key presses, so your page can respond to the user.
