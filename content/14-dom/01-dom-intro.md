---
id: dom-intro
title: What Is the DOM?
subtitle: How JavaScript sees, and changes, a web page
minutes: 25
---

So far, all your code has lived in the console. That's a great place to learn, but it's not what people see. Every button that reacts, every "like" counter that goes up, every menu that slides open is JavaScript **changing a web page**. In this module your code finally gets a face. It all starts with one idea: the **DOM**.

:::goals
- Read basic HTML: tags, attributes, nesting, `id` and `class`
- Understand the DOM as a tree of objects that JavaScript can read and change
- Know how a `<script>` connects to a page, and why its position (and `defer`) matters
- Make your first real changes with `textContent` and `document.title`
:::

## From the console to a real page

Here is what happens every time you open a website:

1. The browser downloads an **HTML** file, which is plain text describing the page.
2. It reads that text and builds a live **model** of the page in memory. That model is called the **DOM**.
3. It draws the DOM on your screen.
4. JavaScript can **change the DOM** at any time, and the browser redraws the screen to match.

Let's see it happen. This example is a little different from the ones you know. Press **Run**, and you'll get a **live page preview** above the console:

```html run
<h1>Hello from HTML</h1>
<p>This text was written in HTML.</p>

<script>
  const heading = document.querySelector("h1");
  heading.textContent = "Hello from JavaScript! 👋";
  console.log("I just changed the heading.");
</script>
```

The HTML said "Hello from HTML", but the preview shows "Hello from JavaScript!". The script ran, found the heading, and replaced its text. Don't worry about the details yet; by the end of this lesson you'll understand every line.

:::analogy
Remember the house from the first lesson of the course? **HTML** is the walls, **CSS** is the paint, and **JavaScript** is the electricity that makes things *do* stuff.

Now add one more detail. The HTML file is the **architect's drawing**. The browser uses the drawing to build the real house: the **DOM**. JavaScript is a renovation crew that can move walls, repaint rooms and add doors *while you live in the house*. The drawing on paper never changes, only the house does.
:::

## A quick HTML refresher

To change a page, you need to read HTML. Here's the friendly version of everything you need.

An **element** is one piece of a page: a heading, a paragraph, a button. You write it with **tags**:

```html
<p class="role">Web developer</p>
```

| Part | What it means |
| --- | --- |
| `<p ...>` | The **opening tag**. `p` means "paragraph". |
| `class="role"` | An **attribute**: extra information, written as `name="value"`. |
| `Web developer` | The **content**: what's inside the element. |
| `</p>` | The **closing tag**: same name, with a `/`. |

Elements go **inside** other elements. This is called **nesting**, like boxes inside boxes. Indenting the inner ones makes the structure clear at a glance. Press **Run** to see this page:

```html run
<style>
  .card { max-width: 280px; padding: 16px 20px; border-radius: 14px; background: #f5f3ff; border: 1px solid #ddd6fe; }
  .role { color: #6d28d9; margin-top: 0; }
</style>

<div class="card" id="profile">
  <h2>Maya Lopez</h2>
  <p class="role">Web developer</p>
  <ul>
    <li>JavaScript</li>
    <li>HTML &amp; CSS</li>
  </ul>
  <a href="https://developer.mozilla.org">My favorite docs</a>
</div>
```

The tags you'll meet most often:

| Tag | What it is |
| --- | --- |
| `<h1>` … `<h6>` | Headings, from biggest to smallest |
| `<p>` | A paragraph of text |
| `<button>` | A clickable button |
| `<a href="...">` | A link to another page |
| `<ul>` + `<li>` | A bullet list and its list items |
| `<div>` / `<span>` | Plain containers for grouping: `div` is a block, `span` sits inside a line of text |
| `<input>` / `<img>` | A text box / an image. These have **no closing tag** and no content. |

Two attributes are extra important for JavaScript:

- **`id`**: a unique name for **one** element, like a passport number. No two elements on a page should share an id: `<div id="profile">`.
- **`class`**: a group label that **many** elements can share, like a team jersey. One element can wear several classes, separated by spaces: `<button class="btn primary">`.

The `<style>` block at the top is **CSS**. It says how things look: `.card { ... }` styles every element with the class `card`. You'll get a full CSS selector refresher in the next lesson.

:::quiz
Which line is **correctly nested**?

- [ ] `<p>Hello <b>world</p></b>`
- [x] `<p>Hello <b>world</b></p>`
- [ ] `<p>Hello <b>world</p>`
---
Tags close in the **reverse** order they opened, like closing boxes: the inner `<b>` must close before the outer `<p>`. The first option closes them in the wrong order, and the last one never closes `<b>` at all.
:::

## The DOM: your page as a family tree

When the browser reads HTML, it turns every element into a **JavaScript object** and connects them in a **tree**. That tree is the **DOM**, short for **Document Object Model**:

- **Document**: the web page.
- **Object**: each part of the page becomes an object with properties and methods, just like the objects you already know.
- **Model**: a structured copy of the page that code can work with.

Take this HTML:

```html
<html>
  <head>
    <title>My Shop</title>
  </head>
  <body>
    <h1>My Shop</h1>
    <ul>
      <li>Apples</li>
      <li>Bread</li>
    </ul>
  </body>
</html>
```

The browser builds this tree from it:

```text
document
└── html
    ├── head
    │   └── title
    └── body
        ├── h1  "My Shop"
        └── ul
            ├── li  "Apples"
            └── li  "Bread"
```

:::analogy
Read the DOM like a **family tree**. `body` is the **parent** of `h1` and `ul`. The two `li` elements are **children** of `ul`, and they are **siblings** of each other. `body` is an **ancestor** of every `li` (like a grandparent), and the `li`s are its **descendants**. You'll use exactly these words when you move around the page with code.
:::

At the very top sits **`document`**: a ready-made object that represents the whole page. It's your front door to the DOM. Everything starts with `document.something`:

```html run
<h1>My Shop</h1>
<ul>
  <li>Apples</li>
  <li>Bread</li>
</ul>

<script>
  console.log(typeof document); // object
  console.log(document.body.children); // HTMLCollection(3) [h1, ul, script]

  const list = document.body.children[1];
  console.log(list.children.length); // 2
  console.log(list.children[0].textContent); // Apples
</script>
```

`document.body` is the `<body>` element, and `.children` lists its child elements. Notice the `<script>` itself shows up: it's an element on the page too!

:::warning The DOM is not your HTML file
JavaScript changes the **DOM**, which lives in the browser's memory. It never edits the HTML file itself. Refresh the page, and the browser rebuilds the DOM from the untouched file, so all your changes are gone. (Saving changes is what the last lesson of this module, [localStorage](lesson:local-storage), is about.)
:::

:::quiz
A script changes a heading from "Hello" to "Goodbye". Then the user **refreshes** the page. What do they see?

- [ ] "Goodbye", because the change was saved to the HTML file
- [x] "Hello" at first, then "Goodbye" once the script runs again
- [ ] An empty heading
---
The script only changed the DOM in memory. A refresh rebuilds the DOM from the original HTML ("Hello"). Then the script runs again and changes it again. The HTML file itself never changed.
:::

## Nodes vs elements

Every item in the DOM tree is called a **node**. There are a few kinds:

| Node type | Example | Notes |
| --- | --- | --- |
| **Element node** | `<p>`, `<li>`, `<button>` | The tags. This is what you'll work with 95% of the time. |
| **Text node** | `"Hello "` | The actual text inside elements, even spaces and line breaks. |
| **Comment node** | `<!-- note -->` | HTML comments. |

So every element is a node, but not every node is an element. That explains why there are two similar-looking properties:

- `.childNodes` gives **all** child nodes, including text.
- `.children` gives **only** child elements.

```html run
<p>Hello <b>world</b>!</p>

<script>
  const paragraph = document.querySelector("p");

  console.log(paragraph.childNodes); // NodeList(3) ["Hello ", b, "!"]
  console.log(paragraph.children); // HTMLCollection(1) [b]
</script>
```

The paragraph has three nodes inside it: the text `"Hello "`, the `<b>` element, and the text `"!"`. Only one of them is an element.

In practice, prefer `.children` (and the other "Element" properties you'll meet next lesson). Text nodes include the invisible spaces and line breaks from your indentation, which leads to confusing results.

:::quiz
How many **elements** are inside this `<div>`? (Count only its direct children.)

```html
<div>
  Shopping list:
  <span>Milk</span>
  <span>Eggs</span>
</div>
```

- [ ] 1
- [x] 2
- [ ] 3
- [ ] 5
---
`div.children.length` is **2**: the two `<span>` elements. The text "Shopping list:" and the line breaks are **text nodes**, not elements, so they only show up in `.childNodes`.
:::

## Connecting JavaScript to a page

JavaScript joins a page through a **`<script>`** tag. You can write code right inside it (as in this course), or load it from a separate file, which is what real projects do:

```html
<script src="app.js"></script>
```

Here's the key fact: **the browser reads HTML from top to bottom, and runs each script the moment it reaches it.** If the script comes *before* the element it needs, that element doesn't exist yet. Watch:

```html run error
<script>
  const heading = document.querySelector("h1");
  heading.textContent = "Changed!"; // ❌ TypeError: Cannot set properties of null
</script>

<h1>Original title</h1>
```

When the script ran, the browser hadn't read the `<h1>` yet, so `querySelector` found nothing and gave back `null`. And you can't set `.textContent` on nothing.

There are two classic fixes:

1. **Put your scripts at the end** of the page, after all the HTML. This is what every example in this course does.
2. **Use `defer`** on an external script in the `<head>`. It tells the browser: "download this file now, but run it only after the whole page has been read."

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My Shop</title>
    <link rel="stylesheet" href="styles.css">
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>My Shop</h1>
  </body>
</html>
```

:::mistake defer on inline code
`defer` only works for scripts loaded with `src`. On a script with code written directly inside it, `defer` is silently ignored:

```html
<script defer>
  // ❌ defer does nothing here. This still runs immediately.
</script>
```

Fix: move the code into a file (`<script src="app.js" defer>`), or place the script at the end of the page.
:::

Real websites use exactly these two fixes. Open any big site, press <kbd>Ctrl</kbd> + <kbd>U</kbd> (view source) and search for `<script`: you'll find scripts with `defer` (or its cousin `async`, explained in the deep dive below) in the `<head>`, or scripts at the end of `<body>`. That's how sites like Wikipedia or GitHub load their JavaScript without blocking the page.

:::deep defer vs async vs modules
- `<script src="a.js">` with nothing else: the browser **stops** reading the HTML, downloads the file, runs it, then continues. Slow, and the elements below don't exist yet.
- `defer`: downloads in the background, runs after the HTML is fully read, and keeps the order of several deferred scripts.
- `async`: downloads in the background, runs **as soon as it arrives**, in any order. Good for independent scripts such as analytics.
- `<script type="module">` is deferred automatically. You'll meet modules in [Modules: import & export](lesson:modules).
:::

:::quiz
Select **all** the setups where the script can safely change the `<h1>`:

- [x] An inline `<script>` placed after the `<h1>`, at the end of the page
- [ ] An inline `<script>` placed in the `<head>`
- [x] `<script src="app.js" defer>` placed in the `<head>`
- [ ] `<script defer>` with code inside it, placed in the `<head>`
---
A script can only use elements that already exist when it runs. Placing it at the end works, and so does `defer` on an **external** file. An inline script in the head runs too early, and `defer` is ignored on inline scripts.
:::

## Your first changes

Now you can read the first example properly. Changing a page is always two moves: **find** the element, then **change** it.

```js
const heading = document.querySelector("h1"); // 1. find the first <h1>
heading.textContent = "New title"; // 2. change its text
```

- `document.querySelector("h1")` finds the first `<h1>` on the page and gives you its element object. (The next lesson covers finding elements in depth.)
- **`textContent`** is a property holding the element's text. Read it to get the text, assign to it to replace the text.

Because the elements are objects, you can keep them in variables and change them whenever you like, even later with a timer. Run this and watch the preview for a moment:

```html run
<style>
  .notice { padding: 12px 16px; border-radius: 10px; background: #eef4ff; color: #1d4ed8; font-weight: 600; }
</style>

<h1>Dashboard</h1>
<p class="notice">Loading your messages…</p>

<script>
  const heading = document.querySelector("h1");
  const notice = document.querySelector(".notice");

  console.log(heading.textContent); // Dashboard
  heading.textContent = "Welcome back, Maya! 👋";

  setTimeout(() => {
    notice.textContent = "You have 3 new messages.";
  }, 1500);
</script>
```

The `document` object has handy properties of its own. **`document.title`** is the text shown in the browser **tab**:

```html run
<h1>Inbox</h1>

<script>
  document.title = "Inbox (3) – MyMail";
  console.log(document.title); // Inbox (3) – MyMail
</script>
```

(The preview has no tab, so we log the title to see it.)

:::realworld
- Gmail, WhatsApp Web and Slack change `document.title` to show your **unread count** in the tab: "Inbox (3)".
- Every site that shows "Hi, Maya!" after you log in sets an element's text with JavaScript.
- Live scores, prices and notification badges are all elements whose `textContent` is updated over and over.
:::

You can even try this on real websites, safely:

:::try Change any website
Open any website in a real browser, press <kbd>F12</kbd> and click the **Console** tab. Type:

```js
document.body.style.background = "pink";
```

The page background turns pink (on most sites)! Then open the **Elements** tab: that's the live DOM tree. Don't worry, you only changed *your copy* in memory. Refresh, and it's back to normal.
:::

## Practice time

Time to change some pages yourself! Each challenge shows a live preview. Write your code, press **Run tests**, and aim for all green ✅. Stuck? Use the hints.

:::exercise Change the headline
The page has a heading that says "Hello, world". Using JavaScript (not by editing the HTML!):

1. Find the `<h1>` with `document.querySelector("h1")`.
2. Change its `textContent` to `"Welcome to my page!"`.

```html starter
<h1>Hello, world</h1>
<p>This page is about to change.</p>

<script>
  // 1. Find the <h1>

  // 2. Change its text to "Welcome to my page!"

</script>
```

```html solution
<h1>Hello, world</h1>
<p>This page is about to change.</p>

<script>
  const heading = document.querySelector("h1");
  heading.textContent = "Welcome to my page!";
</script>
```

```js tests
test("the heading now says 'Welcome to my page!'", () => {
  expect(document.querySelector("h1").textContent).toBe("Welcome to my page!");
});
test("the HTML itself still says 'Hello, world' (the change happens in JavaScript)", () => {
  expect($code).toContain("<h1>Hello, world</h1>");
});
test("uses textContent", () => {
  expect($code).toMatch(/\.textContent\s*=/);
});
```

hint: Store the element in a variable: `const heading = document.querySelector("h1");`
hint: Then assign new text: `heading.textContent = "Welcome to my page!";`
:::

:::exercise Name the tab
Make the browser tab show a nice title:

1. Set `document.title` to `"My First DOM App"`.
2. Print `document.title` with `console.log`.

```html starter
<h1>My First DOM App</h1>
<p>Look up at the tab (well, the console)!</p>

<script>
  // 1. Set the tab title

  // 2. Print it

</script>
```

```html solution
<h1>My First DOM App</h1>
<p>Look up at the tab (well, the console)!</p>

<script>
  document.title = "My First DOM App";
  console.log(document.title);
</script>
```

```js tests
test("document.title is 'My First DOM App'", () => {
  expect(document.title).toBe("My First DOM App");
});
test("sets the title with JavaScript (document.title = ...)", () => {
  expect($code).toMatch(/document\.title\s*=/);
});
test("prints the title", () => {
  expect($logs).toContain("My First DOM App");
});
```

hint: `document.title` works like a variable: assign to it with `=`.
hint: `document.title = "My First DOM App";` then `console.log(document.title);`
:::

:::exercise Fix the broken page
This page crashes with `TypeError` because the script runs **too early**. Fix it by moving the whole `<script>...</script>` block so it comes **after** the `<h1>` and `<p>`. Don't change the code inside the script.

When it works, the heading says "Ready!" and the paragraph says "The script found both elements."

```html starter
<script>
  const title = document.querySelector("h1");
  const message = document.querySelector("p");
  title.textContent = "Ready!";
  message.textContent = "The script found both elements.";
</script>

<h1>Not ready yet…</h1>
<p>Waiting for JavaScript.</p>
```

```html solution
<h1>Not ready yet…</h1>
<p>Waiting for JavaScript.</p>

<script>
  const title = document.querySelector("h1");
  const message = document.querySelector("p");
  title.textContent = "Ready!";
  message.textContent = "The script found both elements.";
</script>
```

```js tests
test("the heading says 'Ready!'", () => {
  expect(document.querySelector("h1").textContent).toBe("Ready!");
});
test("the paragraph says 'The script found both elements.'", () => {
  expect(document.querySelector("p").textContent).toBe("The script found both elements.");
});
test("the script now comes after the HTML elements", () => {
  expect($code.indexOf("<script")).toBeGreaterThan($code.indexOf("<p>"));
});
```

hint: The browser reads the page from top to bottom. When the script runs, the `<h1>` must already exist.
hint: Cut the whole `<script>` … `</script>` block and paste it below the `<p>` line.
:::

## Recap

:::summary
- The browser reads HTML and builds the **DOM**: a live tree of objects that JavaScript can read and change. The screen is redrawn to match.
- JavaScript changes the DOM in memory, never the HTML file. A refresh rebuilds the page from the original HTML.
- HTML elements are written with tags: `<p class="note">Text</p>`. An `id` names one unique element; a `class` can be shared by many.
- `document` is the object that represents the whole page; `document.body` is the `<body>` element.
- Every item in the tree is a **node**. Elements are nodes, and so is text. `.children` lists only child elements, `.childNodes` lists all nodes.
- Scripts run as soon as the browser reaches them, so place them at the end of the page, or load files with `<script src="app.js" defer>` in the head.
- `element.textContent` reads or replaces an element's text; `document.title` is the text in the browser tab.
:::

:::glossary
- **HTML element**: One piece of a web page, like a heading, paragraph or button, written with tags such as `<p>…</p>`.
- **Attribute**: Extra information inside an opening tag, written `name="value"`, like `id="profile"` or `href="…"`.
- **DOM (Document Object Model)**: The browser's live, tree-shaped model of a page, made of objects that JavaScript can change.
- **Node**: Any item in the DOM tree: an element, a piece of text, or a comment.
- **`document`**: The built-in object that represents the whole page; the starting point for working with the DOM.
- **`defer`**: A `<script>` attribute that downloads a file in the background and runs it only after the whole page has been read.
:::

Next up: [Selecting Elements](lesson:selecting-elements): how to grab exactly the element you want, using CSS selectors.
