---
id: creating-elements
title: Creating & Removing Elements
subtitle: Build page content from data, piece by piece
minutes: 30
---

Your Instagram feed, your Gmail inbox, Amazon's search results: none of those posts, emails or products were typed into an HTML file by hand. They arrive as **data** (often from `fetch`), and JavaScript **builds the elements** on the fly. In this lesson you'll create brand-new elements, place them exactly where you want, remove them, and turn a whole array into a list on the page.

:::goals
- Create new elements with `document.createElement`
- Place them with `append`, `prepend`, `before` and `after`
- Delete elements with `remove()`
- Render a whole list from an array with a `render()` function
- Build HTML with template strings and `innerHTML`, and know when that's safe
:::

## Creating an element: create, fill, attach

Adding something new to a page always takes three moves:

```js
const item = document.createElement("li"); // 1. create a new <li>
item.textContent = "Buy milk"; // 2. fill it
list.append(item); // 3. attach it to the page
```

`document.createElement("li")` gives you a brand-new, empty `<li>` element object. You fill it with everything you already know: `textContent`, `classList`, `dataset`, `style`, attributes… But it **isn't on the page yet**. It only exists in memory until you attach it to an element that is.

:::analogy
Think of **LEGO**. `createElement` takes a new brick out of the box. Setting its text and classes is like choosing its color and putting a sticker on it. But as long as the brick is in your hand, it's not part of the castle. `append` is the moment you **snap it onto the build**.
:::

```html run
<style>
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #f59e0b; color: white; font-weight: 700; font-size: 0.85em; }
</style>

<h3 id="title">Summer Collection </h3>

<script>
  const badge = document.createElement("span");
  badge.textContent = "NEW";
  badge.classList.add("badge");

  console.log(badge); // <span class="badge">NEW</span>
  console.log(badge.isConnected); // false

  document.querySelector("#title").append(badge);
  console.log(badge.isConnected); // true
</script>
```

`isConnected` tells you whether an element is currently part of the page. Before `append` it's `false`, after it's `true`.

Combine this with an event and you get something that feels like a real app. Click the button a few times:

```html run
<style>
  #chat { list-style: none; padding: 0; max-width: 280px; }
  #chat li { padding: 8px 12px; margin-bottom: 6px; border-radius: 14px; background: #e0f2fe; width: fit-content; }
  #chat li.mine { margin-left: auto; background: #dcfce7; }
</style>

<ul id="chat">
  <li>Hey! Are you coming tonight?</li>
</ul>
<button id="reply">Send "Yes! 🎉"</button>

<script>
  const chat = document.querySelector("#chat");

  document.querySelector("#reply").addEventListener("click", () => {
    const message = document.createElement("li");
    message.textContent = "Yes! 🎉";
    message.classList.add("mine");
    chat.append(message);
    console.log("Messages:", chat.children.length);
  });
</script>
```

:::quiz
This code runs without errors, but nothing new appears on the page. Why?

```js
const note = document.createElement("p");
note.textContent = "Saved!";
note.classList.add("success");
```

- [ ] `createElement` needs `"<p>"` with angle brackets
- [x] The new element was never attached to the page (no `append` or similar)
- [ ] `textContent` doesn't work on new elements
- [ ] New elements stay hidden until you set `note.hidden = false`
---
The element exists, but only in memory, like a LEGO brick in your hand. Something like `document.body.append(note)` attaches it. And `createElement` takes the plain tag name, `"p"`, without angle brackets.
:::

## Choosing the spot: append, prepend, before, after

There are four methods for placing an element, relative to an element that's already on the page:

```text
              list.before(x)   → x goes here, just before the <ul>
<ul id="list">
              list.prepend(x)  → x becomes the FIRST child
  <li>…</li>
  <li>…</li>
              list.append(x)   → x becomes the LAST child
</ul>
              list.after(x)    → x goes here, just after the </ul>
```

- `append` and `prepend` put things **inside** the element (as children).
- `before` and `after` put things **next to** it (as siblings).
- All four accept several items at once, and even plain strings: `card.append(title, price, "in stock")`.

```html run
<style>
  .feed { list-style: none; padding: 0; max-width: 300px; margin: 0; }
  .feed li { padding: 8px 12px; margin-bottom: 6px; border-radius: 10px; background: #f3f4f6; }
  .feed li.new { background: #fef3c7; }
  .note { color: #6b7280; font-size: 0.9em; }
</style>

<ul class="feed" id="feed">
  <li>Sam liked your photo</li>
  <li>Ana started following you</li>
</ul>

<script>
  const feed = document.querySelector("#feed");

  const newest = document.createElement("li");
  newest.textContent = "Leo commented on your photo";
  newest.classList.add("new");
  feed.prepend(newest);

  const oldest = document.createElement("li");
  oldest.textContent = "Welcome to Photogram!";
  feed.append(oldest);

  const heading = document.createElement("h3");
  heading.textContent = "🔔 Notifications";
  feed.before(heading);

  const footer = document.createElement("p");
  footer.textContent = "You're all caught up.";
  footer.classList.add("note");
  feed.after(footer);

  console.log(feed.firstElementChild.textContent); // Leo commented on your photo
  console.log(feed.children.length); // 4
</script>
```

One surprising rule: **an element can only be in one place at a time.** If you `append` an element that's already on the page, it **moves** there; it isn't copied. Click the button below a few times:

```html run
<ol id="queue">
  <li>Song A</li>
  <li>Song B</li>
  <li>Song C</li>
</ol>
<button id="move">Move the last song to the top</button>

<script>
  const queue = document.querySelector("#queue");

  document.querySelector("#move").addEventListener("click", () => {
    const lastSong = queue.lastElementChild;
    queue.prepend(lastSong);
    console.log("Songs in queue:", queue.children.length);
  });
</script>
```

The count stays at 3: songs move around, but never multiply. (If you really need a copy, `element.cloneNode(true)` makes one.)

:::note Older methods
In older code you'll see `parent.appendChild(child)` (like `append`, but only one element and no strings) and `parent.insertBefore(newItem, existingItem)`. They still work, but the four methods above are shorter and easier to read.
:::

## Removing elements

To delete an element from the page, call **`remove()`** on it. To empty a container completely, call `replaceChildren()` with nothing inside the parentheses (or assign `innerHTML = ""`).

Here, each notification gets its own close button. Click a few ✕, then "Clear all":

```html run
<style>
  .toast { display: flex; justify-content: space-between; align-items: center; max-width: 300px; padding: 8px 12px; margin-bottom: 6px; border-radius: 10px; background: #eef2ff; }
  .toast button { border: none; background: transparent; padding: 2px 6px; }
</style>

<div id="toasts"></div>
<button id="clear-all">Clear all</button>

<script>
  const toasts = document.querySelector("#toasts");
  const messages = ["Photo uploaded", "Profile updated", "2 new followers"];

  for (const text of messages) {
    const toast = document.createElement("div");
    toast.classList.add("toast");

    const closeButton = document.createElement("button");
    closeButton.textContent = "✕";
    closeButton.addEventListener("click", () => {
      toast.remove();
    });

    toast.append(text, closeButton);
    toasts.append(toast);
  }

  document.querySelector("#clear-all").addEventListener("click", () => {
    toasts.replaceChildren();
  });
</script>
```

Notice how each close button knows **which** toast to remove: its listener is a **closure** that remembers the `toast` variable from its own trip through the loop.

:::mistake Passing the element to remove()
`remove()` removes the element you **call it on**. It ignores any argument:

```js
list.remove(item); // ❌ removes the whole list!
item.remove(); // ✅ removes only the item
```
:::

## Rendering a list from an array

Adding and removing elements one by one gets messy as an app grows. Professionals use a simple, powerful pattern instead:

1. Keep your data in an array (or object). This is the app's **state**.
2. Write one **`render()`** function that clears the list and rebuilds it **from the state**.
3. Whenever something changes: **update the state, then call `render()`**.

:::analogy
Think of a stadium **scoreboard**. The official score lives in the referee's notebook (the state). The scoreboard (the page) is just a picture of that notebook. When a goal is scored, nobody climbs up to edit the scoreboard by hand: the referee updates the notebook, and the scoreboard is redrawn from it.
:::

Add some items, remove some:

```html run
<style>
  form { display: flex; gap: 8px; margin-bottom: 10px; }
  #items li { margin-bottom: 4px; }
  #items button { margin-left: 8px; padding: 0 8px; font-size: 0.85em; }
  #summary { color: #6b7280; }
</style>

<form id="add-form">
  <input id="new-item" placeholder="Add an item…">
  <button>Add</button>
</form>
<ul id="items"></ul>
<p id="summary"></p>

<script>
  const shoppingList = ["Bread", "Eggs"];
  const itemsList = document.querySelector("#items");
  const newItemInput = document.querySelector("#new-item");

  function render() {
    itemsList.replaceChildren();
    shoppingList.forEach((item, index) => {
      const li = document.createElement("li");
      const removeButton = document.createElement("button");
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", () => {
        shoppingList.splice(index, 1);
        render();
      });
      li.append(item, removeButton);
      itemsList.append(li);
    });
    document.querySelector("#summary").textContent = `${shoppingList.length} item(s)`;
  }

  document.querySelector("#add-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = newItemInput.value.trim();
    if (text) {
      shoppingList.push(text);
      newItemInput.value = "";
      render();
    }
  });

  render();
  console.log(itemsList.children.length); // 2
</script>
```

Here's how the state and the page move together:

| What happens | `shoppingList` (state) | What `render()` draws |
| --- | --- | --- |
| Page loads | `["Bread", "Eggs"]` | 2 items |
| You add "Milk" | `["Bread", "Eggs", "Milk"]` | 3 items |
| You remove "Bread" | `["Eggs", "Milk"]` | 2 items |

The list on screen is **never** edited directly. It's always redrawn from the array, so the two can't get out of sync.

:::realworld
This "state → render" idea is the heart of **React**, **Vue** and **Svelte**, the tools behind Facebook, Netflix, Airbnb and countless other apps. You describe how the page should look for the current data, and the framework redraws it whenever the data changes (cleverly updating only the parts that changed).
:::

:::quiz
A `render()` function appends one `<li>` per array item, but **forgets to clear** the list first. The array has 2 items, and `render()` is called 3 times. How many `<li>` elements end up on the page?

- [ ] 2
- [ ] 3
- [x] 6
- [ ] 5
---
Each call **adds** 2 new items on top of whatever is already there: 2, then 4, then 6. That's why `render()` must start by emptying the container (`replaceChildren()`), so each call draws a fresh picture of the state.
:::

## Template strings with innerHTML (when it's safe)

For bigger pieces of HTML, like a product card with several parts, `createElement` gets long. A popular shortcut is to write the HTML as a **template literal** and hand it to `innerHTML`. For arrays, `map` each item to an HTML string, then `join("")` them into one string:

```html run
<style>
  .grid { display: flex; gap: 10px; flex-wrap: wrap; }
  .card { width: 110px; padding: 12px; border-radius: 12px; border: 1px solid #e5e7eb; text-align: center; }
  .card .emoji { font-size: 36px; }
  .card h4 { margin: 6px 0 2px; }
  .card .price { color: #059669; font-weight: 700; }
</style>

<div class="grid" id="products"></div>

<script>
  const products = [
    { name: "Coffee", emoji: "☕", price: 4.5 },
    { name: "Croissant", emoji: "🥐", price: 3.25 },
    { name: "Juice", emoji: "🧃", price: 5 }
  ];

  const cardsHtml = products.map((product) => `
    <div class="card">
      <div class="emoji">${product.emoji}</div>
      <h4>${product.name}</h4>
      <div class="price">$${product.price.toFixed(2)}</div>
    </div>
  `).join("");

  document.querySelector("#products").innerHTML = cardsHtml;
  console.log(document.querySelectorAll(".card").length); // 3
</script>
```

Short and readable! But remember the XSS lesson: `innerHTML` turns any HTML inside the string into real elements, including a stranger's `<img onerror=...>` trick. So:

- ✅ **Safe** when every value comes from **your own code**, like the `products` array above.
- ❌ **Unsafe** when any value comes from **users** or outside sources: names, comments, search text, data from an API you don't control. Build those with `createElement` + `textContent`.

Also, elements created through `innerHTML` have no event listeners yet. You'll add them afterwards, or use the neat trick from the [event delegation](lesson:event-delegation) lesson.

:::mistake Forgetting join(""), and using innerHTML +=
`map` returns an **array**. When you assign an array to `innerHTML`, JavaScript turns it into a string with **commas** between the items, and those commas show up on the page:

```js
list.innerHTML = names.map((name) => `<li>${name}</li>`); // ❌ stray commas appear
list.innerHTML = names.map((name) => `<li>${name}</li>`).join(""); // ✅
```

And avoid `innerHTML +=` in a loop. Each `+=` throws away **everything** inside the element and rebuilds it from text: it's slow, and it destroys listeners and anything the user typed. Build the full string first, then assign it once.
:::

:::quiz
Which values are safe to put inside a template string that goes into `innerHTML`? Select **all** that apply.

- [x] Product names from a constant array written in your own code
- [ ] A comment typed by a visitor
- [ ] The text a user typed into the search box
- [x] An emoji icon you chose yourself, like `"🔔"`
---
Anything you wrote yourself is safe. Anything typed by a visitor could contain HTML like `<img onerror=...>`, so it must go through `textContent` instead (create the element, then set its text).
:::

## Practice time

Time to build pages from scratch. In these tests, your functions get called directly, and the "user" clicks and types.

:::exercise Send a message
Finish the chat:

1. Write a function `addMessage(text)` that creates an `<li>` with the class `message`, puts `text` in it **as text** (use `textContent`, it's user input!), and appends it to `#messages`.
2. When `#send` is clicked, read the trimmed value of `#message-input`. If it's not empty, call `addMessage` with it and clear the input.

```html starter
<style>
  #messages { list-style: none; padding: 0; max-width: 280px; }
  .message { padding: 8px 12px; margin-bottom: 6px; border-radius: 14px; background: #dcfce7; width: fit-content; }
</style>

<ul id="messages"></ul>
<input id="message-input" placeholder="Type a message…">
<button id="send">Send</button>

<script>
  function addMessage(text) {
    // your code here
  }

  // Listen for clicks on #send here

</script>
```

```html solution
<style>
  #messages { list-style: none; padding: 0; max-width: 280px; }
  .message { padding: 8px 12px; margin-bottom: 6px; border-radius: 14px; background: #dcfce7; width: fit-content; }
</style>

<ul id="messages"></ul>
<input id="message-input" placeholder="Type a message…">
<button id="send">Send</button>

<script>
  const messagesList = document.querySelector("#messages");
  const messageInput = document.querySelector("#message-input");

  function addMessage(text) {
    const message = document.createElement("li");
    message.classList.add("message");
    message.textContent = text;
    messagesList.append(message);
  }

  document.querySelector("#send").addEventListener("click", () => {
    const text = messageInput.value.trim();
    if (text) {
      addMessage(text);
      messageInput.value = "";
    }
  });
</script>
```

```js tests
test("addMessage('Hi!') adds an <li class='message'> with the text 'Hi!'", () => {
  addMessage("Hi!");
  const last = document.querySelector("#messages").lastElementChild;
  expect(last.tagName).toBe("LI");
  expect(last.textContent).toBe("Hi!");
  expect(last.classList.contains("message")).toBe(true);
});
test("each call adds one more message", () => {
  const before = document.querySelectorAll("#messages li").length;
  addMessage("One");
  addMessage("Two");
  expect(document.querySelectorAll("#messages li").length).toBe(before + 2);
});
test("text is added safely as text, not HTML", () => {
  addMessage("<b>bold?</b>");
  const last = document.querySelector("#messages").lastElementChild;
  expect(last.textContent).toBe("<b>bold?</b>");
  expect(last.querySelector("b")).toBeNull();
});
test("typing 'See you soon' and clicking Send adds it and clears the input", () => {
  $type("#message-input", "  See you soon ");
  $click("#send");
  expect(document.querySelector("#messages").lastElementChild.textContent).toBe("See you soon");
  expect(document.querySelector("#message-input").value).toBe("");
});
test("clicking Send with an empty box adds nothing", () => {
  const before = document.querySelectorAll("#messages li").length;
  $type("#message-input", "   ");
  $click("#send");
  expect(document.querySelectorAll("#messages li").length).toBe(before);
});
```

hint: Inside `addMessage`: `const message = document.createElement("li");`, then set `classList` and `textContent`, then append it to `#messages`.
hint: In the click listener, read `messageInput.value.trim()`. Only call `addMessage` when the text isn't empty.
hint: Clear the box afterwards with `messageInput.value = "";`
:::

:::exercise Render the playlist
The `songs` array is the playlist's state. Write a function `renderSongs()` that:

1. Empties `#playlist`.
2. Adds one `<li>` per song, with the text `"Title by Artist"`, e.g. `"Sunrise Drive by The Neon Owls"`.

The starter already calls `renderSongs()` once. The tests will also add a song to the array and call `renderSongs()` again, so make sure the list doesn't get duplicates!

```html starter
<style>
  #playlist { padding-left: 22px; }
  #playlist li { padding: 4px 0; }
</style>

<h3>🎵 Road Trip Mix</h3>
<ol id="playlist"></ol>

<script>
  const songs = [
    { title: "Sunrise Drive", artist: "The Neon Owls" },
    { title: "Paper Planes", artist: "Mila Ray" },
    { title: "Open Road", artist: "Kit & The Foxes" }
  ];

  function renderSongs() {
    // your code here
  }

  renderSongs();
</script>
```

```html solution
<style>
  #playlist { padding-left: 22px; }
  #playlist li { padding: 4px 0; }
</style>

<h3>🎵 Road Trip Mix</h3>
<ol id="playlist"></ol>

<script>
  const songs = [
    { title: "Sunrise Drive", artist: "The Neon Owls" },
    { title: "Paper Planes", artist: "Mila Ray" },
    { title: "Open Road", artist: "Kit & The Foxes" }
  ];

  function renderSongs() {
    const playlist = document.querySelector("#playlist");
    playlist.replaceChildren();
    for (const song of songs) {
      const li = document.createElement("li");
      li.textContent = `${song.title} by ${song.artist}`;
      playlist.append(li);
    }
  }

  renderSongs();
</script>
```

```js tests
test("shows 3 songs after the page loads", () => {
  expect(document.querySelectorAll("#playlist li").length).toBe(3);
});
test("each song reads 'Title by Artist'", () => {
  const texts = [...document.querySelectorAll("#playlist li")].map((li) => li.textContent);
  expect(texts).toEqual(["Sunrise Drive by The Neon Owls", "Paper Planes by Mila Ray", "Open Road by Kit & The Foxes"]);
});
test("after adding a 4th song and rendering again, there are exactly 4 items (no duplicates)", () => {
  songs.push({ title: "Night Bus", artist: "Lo & Behold" });
  renderSongs();
  const items = document.querySelectorAll("#playlist li");
  expect(items.length).toBe(4);
  expect(items[3].textContent).toBe("Night Bus by Lo & Behold");
});
```

hint: Start `renderSongs` by emptying the list: `playlist.replaceChildren();`
hint: Loop with `for (const song of songs)`, create an `li` for each one and `append` it.
hint: The text: `` `${song.title} by ${song.artist}` ``
:::

:::exercise Removable tags
A blog post has tags. The `tags` array is the state. Write `renderTags()` so that it:

1. Empties `#tags`, then for each tag adds a `<span class="tag">` containing the tag's text followed by a `<button>` with the text `"✕"`.
2. When a tag's ✕ button is clicked, that tag is removed from the `tags` array and `renderTags()` runs again.
3. Sets `#count` to `"Tags: 3"` (the current number of tags).

```html starter
<style>
  .tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 6px 4px 12px; margin: 0 6px 6px 0; border-radius: 999px; background: #ede9fe; color: #5b21b6; }
  .tag button { border: none; background: transparent; padding: 0 6px; color: inherit; }
  #count { color: #6b7280; }
</style>

<div id="tags"></div>
<p id="count"></p>

<script>
  const tags = ["javascript", "css", "html"];

  function renderTags() {
    // your code here
  }

  renderTags();
</script>
```

```html solution
<style>
  .tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 6px 4px 12px; margin: 0 6px 6px 0; border-radius: 999px; background: #ede9fe; color: #5b21b6; }
  .tag button { border: none; background: transparent; padding: 0 6px; color: inherit; }
  #count { color: #6b7280; }
</style>

<div id="tags"></div>
<p id="count"></p>

<script>
  const tags = ["javascript", "css", "html"];

  function renderTags() {
    const tagsBox = document.querySelector("#tags");
    tagsBox.replaceChildren();

    tags.forEach((tag, index) => {
      const tagElement = document.createElement("span");
      tagElement.classList.add("tag");

      const removeButton = document.createElement("button");
      removeButton.textContent = "✕";
      removeButton.addEventListener("click", () => {
        tags.splice(index, 1);
        renderTags();
      });

      tagElement.append(tag, removeButton);
      tagsBox.append(tagElement);
    });

    document.querySelector("#count").textContent = `Tags: ${tags.length}`;
  }

  renderTags();
</script>
```

```js tests
test("shows 3 tags, each with a ✕ button", () => {
  const tagElements = document.querySelectorAll("#tags .tag");
  expect(tagElements.length).toBe(3);
  expect(tagElements[0].textContent).toContain("javascript");
  expect(tagElements[0].querySelector("button").textContent).toBe("✕");
});
test("#count says 'Tags: 3'", () => {
  expect(document.querySelector("#count").textContent).toBe("Tags: 3");
});
test("clicking the ✕ next to 'css' removes it from the array and the page", () => {
  $click("#tags .tag:nth-child(2) button");
  expect(tags).toEqual(["javascript", "html"]);
  expect(document.querySelectorAll("#tags .tag").length).toBe(2);
  expect(document.querySelector("#count").textContent).toBe("Tags: 2");
});
test("the buttons still work after re-rendering", () => {
  $click("#tags .tag:nth-child(1) button");
  expect(tags).toEqual(["html"]);
  expect(document.querySelector("#tags .tag").textContent).toContain("html");
});
```

hint: Use `tags.forEach((tag, index) => { ... })` so each button knows its tag's `index`.
hint: `append` accepts text and elements together: `tagElement.append(tag, removeButton);`
hint: In the button's click listener: `tags.splice(index, 1);` and then `renderTags();`
:::

## Recap

:::summary
- `document.createElement("li")` creates a new, empty element. It isn't on the page until you attach it.
- `parent.append(x)` adds `x` as the last child, `prepend` as the first; `el.before(x)` / `el.after(x)` place it next to `el`. They all accept several items and plain strings.
- An element can only be in one place: appending an existing element **moves** it. Use `cloneNode(true)` for a copy.
- `el.remove()` deletes an element; `container.replaceChildren()` empties a container.
- The **state → render** pattern: keep data in an array, write a `render()` that clears and rebuilds the list from it, and call it after every change.
- Building HTML with `items.map(...).join("")` + `innerHTML` is fine for your own data, never for user input. Don't forget `.join("")`, or commas will appear.
:::

:::glossary
- **State**: The data that describes what your app currently looks like, for example the array of items in a shopping list.
- **Render**: To draw (or redraw) part of the page from the current state.
- **Container**: An element whose job is to hold other elements, like a `<ul>` holding `<li>`s or a `<div>` holding cards.
:::

Next up: [Forms & User Input](lesson:forms-input): read what users type, validate it with friendly messages, and handle whole forms at once.
