---
id: project-todo
title: Project: To-Do List
subtitle: A list you can add to, tick off, filter and keep
minutes: 45
---

The to-do list is the "Hello, world!" of real apps — and for a good reason. It's small, but it contains almost everything a big app needs: a **list of objects** as state, creating and deleting items, clicks on things that didn't exist when the page loaded, filtered views, and data that survives a refresh. Todoist, Trello and Apple Reminders are, at their core, very polished versions of what you're about to build. By the end of this project you'll have built one too.

:::goals
- Model app data as an **array of objects**, each with a unique `id`
- Draw the whole list from state with `render()` and safe `createElement` code
- Handle clicks on many changing items with **one** delegated listener
- Show filtered views and live counts without changing the stored data
- Save and load the list with `localStorage` and JSON
:::

## What we're building

Our **To-Do List** will let you:

- **Add** a to-do by typing and pressing <kbd>Enter</kbd> (or clicking **Add**)
- **Tick** a to-do as done (it gets crossed out), or untick it
- **Delete** a to-do with its ✕ button
- **Filter** the list: All / Active / Done
- See a live **count** like "2 items left", and **clear** all done items at once
- Keep everything after a refresh, thanks to **`localStorage`**

The plan is the same five stages as before — **HTML structure → state → render → events → polish** — but this time the state is much richer. Here's what it will look like:

```js
const state = {
  todos: [
    { id: 1, text: "Learn JavaScript", done: true },
    { id: 2, text: "Build a to-do app", done: false },
  ],
  filter: "all", // "all", "active" or "done"
};
```

Every feature in this lesson is either a function that **changes** this object, or code that **draws** it.

:::analogy
Imagine your to-do list is printed on paper. Every time something changes — you add a task, cross one off — you don't take an eraser to the old printout. You update the list in your notebook (the **state**) and **print a fresh copy** (the **render**). Because each printout comes straight from the notebook, it can never show something the notebook doesn't say.
:::

:::realworld
- Todoist, Trello, Google Keep and Apple Reminders all keep an array of task objects and draw the screen from it.
- Your email inbox is the same idea: one big list of messages, and "Inbox", "Starred" and "Sent" are **filters** over it — exactly like our All / Active / Done buttons.
- React's famous slogan is "UI is a function of state". The `render()` you write here is that slogan in plain JavaScript.
:::

## Step 1: The HTML skeleton

The page has three parts: a **form** to add to-dos, an empty **list** that JavaScript will fill, and a **footer** with the count, filters and a "Clear done" button.

- The input and **Add** button live in a `<form>`. That gives us <kbd>Enter</kbd>-to-add for free: pressing <kbd>Enter</kbd> in a form input submits the form.
- The `<ul id="list">` starts **empty**. The to-dos are data, so JavaScript will create the `<li>` elements from the state.
- `autocomplete="off"` stops the browser from offering old entries in a drop-down while you type.

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  h1 { margin: 0 0 14px; font-size: 1.4rem; color: #7c2d12; }
  .add-form { display: flex; gap: 8px; }
  .add-form input { flex: 1; }
  .add-form button { color: white; background: #ea580c; border: none; font-weight: 600; }
  .list { min-height: 40px; margin: 12px 0 0; padding: 0; list-style: none; }
  .footer { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; font-size: 0.85rem; color: #78716c; }
  .footer button { padding: 3px 9px; font-size: 0.85rem; background: none; border: 1px solid transparent; }
  .filters button.active { color: #ea580c; border-color: #ea580c; }
</style>

<div class="todo-app">
  <h1>My To-Dos</h1>
  <form id="todo-form" class="add-form">
    <input id="new-todo" placeholder="What needs doing?" autocomplete="off" aria-label="New to-do">
    <button>Add</button>
  </form>
  <ul id="list" class="list"></ul>
  <div class="footer">
    <span id="count">0 items left</span>
    <div class="filters">
      <button data-filter="all" class="active">All</button>
      <button data-filter="active">Active</button>
      <button data-filter="done">Done</button>
    </div>
    <button id="clear-done">Clear done</button>
  </div>
</div>
```

## Step 2: State and render()

Let's look closer at the shape of a single to-do:

```js
{ id: 2, text: "Build a to-do app", done: false }
```

- `text` is what the user typed.
- `done` is a boolean — ticked or not.
- `id` is a number that belongs to this to-do **forever**. When the user clicks ✕ on a to-do, the `id` is how we'll know exactly which one they meant.

Why not use the item's **position** in the array instead? Because positions change. Delete the first to-do, and every other to-do moves up one place. Switch to the "Done" filter, and the third item on screen might be the seventh in the array. An `id` never changes, no matter how the list is sorted, filtered or trimmed.

Now `render()`. It clears the list and builds one `<li>` per to-do. We put the "build one `<li>`" part in its own function, `createTodoElement(todo)`, so `render()` stays short and readable:

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  h1 { margin: 0 0 14px; font-size: 1.4rem; color: #7c2d12; }
  .list { margin: 0; padding: 0; list-style: none; }
  .todo { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #f5e6d8; }
  .todo span { flex: 1; }
  .todo.done span { color: #a8a29e; text-decoration: line-through; }
  .toggle { width: 18px; height: 18px; accent-color: #ea580c; }
  .delete { padding: 2px 8px; color: #a8a29e; background: none; border: none; }
</style>

<div class="todo-app">
  <h1>My To-Dos</h1>
  <ul id="list" class="list"></ul>
</div>

<script>
  const list = document.querySelector("#list");

  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Celebrate 🎉", done: false },
    ],
  };

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = todo.done ? "todo done" : "todo";
    li.dataset.id = todo.id; // remember which to-do this <li> shows

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = todo.done;

    const text = document.createElement("span");
    text.textContent = todo.text; // textContent: safe for anything the user types

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "✕";

    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    list.innerHTML = ""; // throw away the old printout…
    for (const todo of state.todos) {
      list.append(createTodoElement(todo)); // …and print a fresh one
    }
  }

  render();
</script>
```

Three to-dos appear, and the done one is crossed out — all drawn from the array. Each `<li>` carries its to-do's id in `data-id`, which will matter a lot in Step 4.

:::warning Never put user text into innerHTML
It might look shorter to write `` li.innerHTML = `<span>${todo.text}</span>` ``. But `todo.text` comes from the user. If someone types `<img src=x onerror="alert('hacked')">` as a to-do, `innerHTML` would turn it into a real element and **run their code**. This attack is called **XSS** (cross-site scripting) — you met it in [Changing Content, Attributes & Styles](lesson:changing-elements) — and it's one of the most common security bugs on the web. `textContent` always treats text as plain text, so it's safe.

Clearing with `list.innerHTML = ""` is fine, because there's no user text in an empty string.
:::

:::quiz
Why does each to-do have an `id`, instead of being identified by its position in the array?

- [ ] Because arrays can't hold objects without ids
- [x] Because positions change when items are deleted or filtered, but an id always points to the same to-do
- [ ] Because `localStorage` requires every object to have an id
---
Delete the first to-do and every other one moves up a position. Show only "Done" items and the position on screen no longer matches the position in the array. An id stays attached to its to-do no matter what happens to the list, so "delete to-do #7" always means the same to-do.
:::

## Step 3: Adding to-dos

To add a to-do, we listen for the form's **`submit`** event rather than a click on the button. A form submits both when you click **Add** and when you press <kbd>Enter</kbd> in the input, so one listener covers both.

The handler follows the usual rhythm, with a little care around the input:

1. `event.preventDefault()` — stop the browser from reloading the page.
2. Read the text and **`trim()`** the spaces off both ends, so `"  milk "` becomes `"milk"`.
3. If nothing is left, stop. An empty to-do is a mistake, not a task.
4. **Update the state**: push a new object into `state.todos`.
5. Clear the input and put the cursor back in it, ready for the next to-do.
6. **`render()`**.

For new ids, we take the biggest id in the list and add 1. `reduce` walks through the to-dos keeping the largest id it has seen, starting from `0`, so an empty list gives id `1`:

```js
function nextId() {
  return state.todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
}
```

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  h1 { margin: 0 0 14px; font-size: 1.4rem; color: #7c2d12; }
  .add-form { display: flex; gap: 8px; }
  .add-form input { flex: 1; }
  .add-form button { color: white; background: #ea580c; border: none; font-weight: 600; }
  .list { margin: 12px 0 0; padding: 0; list-style: none; }
  .todo { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #f5e6d8; }
  .todo span { flex: 1; }
  .todo.done span { color: #a8a29e; text-decoration: line-through; }
  .toggle { width: 18px; height: 18px; accent-color: #ea580c; }
  .delete { padding: 2px 8px; color: #a8a29e; background: none; border: none; }
</style>

<div class="todo-app">
  <h1>My To-Dos</h1>
  <form id="todo-form" class="add-form">
    <input id="new-todo" placeholder="What needs doing?" autocomplete="off" aria-label="New to-do">
    <button>Add</button>
  </form>
  <ul id="list" class="list"></ul>
</div>

<script>
  const form = document.querySelector("#todo-form");
  const input = document.querySelector("#new-todo");
  const list = document.querySelector("#list");

  const state = {
    todos: [{ id: 1, text: "Learn JavaScript", done: true }],
  };

  function nextId() {
    return state.todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = todo.done ? "todo done" : "todo";
    li.dataset.id = todo.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = todo.done;
    const text = document.createElement("span");
    text.textContent = todo.text;
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "✕";
    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      list.append(createTodoElement(todo));
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === "") {
      return; // nothing to add
    }
    state.todos.push({ id: nextId(), text, done: false });
    input.value = "";
    input.focus();
    render();
    console.log("Todos now:", state.todos.length);
  });

  render();
</script>
```

Add a few to-dos and press <kbd>Enter</kbd> after each. Try adding one that's only spaces — nothing happens, as planned.

:::mistake Forgetting preventDefault()
Without `event.preventDefault()`, a real browser submits the form the old-fashioned way: it **reloads the page**. Your new to-do flashes on screen for a split second, then everything starts over. If your app seems to "forget" things the moment you press <kbd>Enter</kbd>, look for a missing `preventDefault()`. (The previews in this course don't really reload; you'll see a note in the console instead.)
:::

:::exercise Add a to-do
Write the `submit` listener for the form so new to-dos get added:

1. Stop the page from reloading.
2. Read the input's text and trim it. If it's empty, do nothing.
3. Push `{ id: nextId(), text, done: false }` into `state.todos`.
4. Clear the input, then call `render()`.

Example: typing `"  Buy milk "` and submitting adds `{ id: 3, text: "Buy milk", done: false }`.

```html starter
<form id="todo-form">
  <input id="new-todo" placeholder="What needs doing?" autocomplete="off">
  <button>Add</button>
</form>
<ul id="list"></ul>

<script>
  const form = document.querySelector("#todo-form");
  const input = document.querySelector("#new-todo");
  const list = document.querySelector("#list");

  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
    ],
  };

  function nextId() {
    return state.todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      const li = document.createElement("li");
      li.textContent = todo.text;
      list.append(li);
    }
  }

  // Listen for "submit" on the form and add the new to-do here

  render();
</script>
```

```html solution
<form id="todo-form">
  <input id="new-todo" placeholder="What needs doing?" autocomplete="off">
  <button>Add</button>
</form>
<ul id="list"></ul>

<script>
  const form = document.querySelector("#todo-form");
  const input = document.querySelector("#new-todo");
  const list = document.querySelector("#list");

  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
    ],
  };

  function nextId() {
    return state.todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      const li = document.createElement("li");
      li.textContent = todo.text;
      list.append(li);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === "") {
      return;
    }
    state.todos.push({ id: nextId(), text, done: false });
    input.value = "";
    render();
  });

  render();
</script>
```

```js tests
test("submitting 'Buy milk' adds a not-done to-do to state.todos", () => {
  const before = state.todos.length;
  $type("#new-todo", "Buy milk");
  $submit("#todo-form");
  expect(state.todos.length).toBe(before + 1);
  expect(state.todos.at(-1).text).toBe("Buy milk");
  expect(state.todos.at(-1).done).toBe(false);
});
test("the new to-do appears on the page", () => {
  $type("#new-todo", "Walk the dog");
  $submit("#todo-form");
  const items = document.querySelectorAll("#list li");
  expect(items.length).toBe(state.todos.length);
  expect(items[items.length - 1].textContent).toContain("Walk the dog");
});
test("spaces around the text are trimmed", () => {
  $type("#new-todo", "   Call Grandma   ");
  $submit("#todo-form");
  expect(state.todos.at(-1).text).toBe("Call Grandma");
});
test("blank text (only spaces) is not added", () => {
  const before = state.todos.length;
  $type("#new-todo", "    ");
  $submit("#todo-form");
  expect(state.todos.length).toBe(before);
});
test("the input is cleared after adding", () => {
  $type("#new-todo", "Water the plants");
  $submit("#todo-form");
  expect(document.querySelector("#new-todo").value).toBe("");
});
test("every to-do has its own unique id", () => {
  const ids = state.todos.map((todo) => todo.id);
  expect(new Set(ids).size).toBe(ids.length);
});
```

hint: Start with `form.addEventListener("submit", (event) => { event.preventDefault(); ... });`
hint: `const text = input.value.trim();` then `if (text === "") { return; }` to skip empty input.
hint: `state.todos.push({ id: nextId(), text, done: false });` — then `input.value = "";` and `render();`.
:::

## Step 4: Done & delete with event delegation

Every to-do has a checkbox and a ✕ button. How do we listen to them? The first idea is usually "add a listener to each button inside `createTodoElement`". But think about what `render()` does: it **throws away every `<li>`** and builds new ones, every single time. Listeners attached to the old buttons are thrown away with them, and new to-dos need listeners too. It gets messy fast.

**Event delegation** is the clean answer. Clicks **bubble up**: a click on a ✕ button also counts as a click on its `<li>`, and on the `<ul>` around it. So we put **one listener on the `<ul>`**, which never gets replaced, and ask two questions about each click:

1. **Which to-do?** `event.target.closest(".todo")` walks up from the clicked element to its `<li>`, and `li.dataset.id` tells us the id.
2. **Which action?** Check what was clicked: the checkbox (class `toggle`) or the ✕ (class `delete`).

```js
list.addEventListener("click", (event) => {
  const li = event.target.closest(".todo");
  if (!li) {
    return; // the click wasn't on a to-do
  }
  const id = Number(li.dataset.id); // dataset values are strings!
  if (event.target.classList.contains("toggle")) {
    toggleTodo(id);
  } else if (event.target.classList.contains("delete")) {
    deleteTodo(id);
  }
});
```

The changes themselves become small **action functions** with clear names. Each one changes the state, then renders:

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  .list { margin: 0; padding: 0; list-style: none; }
  .todo { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #f5e6d8; }
  .todo span { flex: 1; }
  .todo.done span { color: #a8a29e; text-decoration: line-through; }
  .toggle { width: 18px; height: 18px; accent-color: #ea580c; }
  .delete { padding: 2px 8px; color: #a8a29e; background: none; border: none; }
  .delete:hover { color: #dc2626; background: #fef2f2; }
</style>

<div class="todo-app">
  <ul id="list" class="list"></ul>
</div>

<script>
  const list = document.querySelector("#list");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Celebrate 🎉", done: false },
    ],
  };

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = todo.done ? "todo done" : "todo";
    li.dataset.id = todo.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = todo.done;
    const text = document.createElement("span");
    text.textContent = todo.text;
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "✕";
    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      list.append(createTodoElement(todo));
    }
  }

  // ---- Actions ----
  function toggleTodo(id) {
    const todo = state.todos.find((item) => item.id === id);
    todo.done = !todo.done;
    render();
  }

  function deleteTodo(id) {
    state.todos = state.todos.filter((item) => item.id !== id);
    render();
  }

  // ---- One listener for every to-do, now and in the future ----
  list.addEventListener("click", (event) => {
    const li = event.target.closest(".todo");
    if (!li) {
      return;
    }
    const id = Number(li.dataset.id);
    if (event.target.classList.contains("toggle")) {
      toggleTodo(id);
    } else if (event.target.classList.contains("delete")) {
      deleteTodo(id);
    }
    console.log(state.todos.map((item) => `${item.id}:${item.done ? "✔" : "·"}`).join(" "));
  });

  render();
</script>
```

Tick, untick and delete to-dos, and watch the console log the state after every click. Notice `deleteTodo` doesn't remove the `<li>` itself. It removes the to-do from the **state**, and `render()` makes the page agree.

:::analogy Event delegation
A big office building could put a guard at every office door. But offices open and close all the time, and each new one needs a new guard. Instead, there's **one receptionist at the front desk**, who asks every visitor "which office?" and sends them the right way. Our `<ul>` listener is that receptionist: one listener, which asks each click "which to-do, and which button?"
:::

:::quiz
Clicking ✕ on any to-do does **nothing** with this code. Why?

```js
const id = li.dataset.id;
state.todos = state.todos.filter((todo) => todo.id !== id);
render();
```

- [ ] `filter` can't be used to delete items
- [ ] `render()` should be called before `filter`
- [x] `dataset.id` is a string, so `todo.id !== id` is always `true`
---
`li.dataset.id` gives the **string** `"2"`, but the ids in the state are **numbers**. With strict equality, `2 !== "2"` is `true` for every to-do, so `filter` keeps them all. Fix: `const id = Number(li.dataset.id);`
:::

:::exercise Tick and delete
The to-dos below already render with a checkbox (class `toggle`) and a ✕ button (class `delete`), and each `<li>` has a `data-id`. Add **one** click listener on `list` (event delegation) that:

1. Finds the clicked to-do's `<li>` with `closest(".todo")`, and its id as a **number**.
2. If the checkbox was clicked, flips that to-do's `done` (`true` ↔ `false`).
3. If ✕ was clicked, removes that to-do from `state.todos`.
4. Calls `render()` afterwards.

```html starter
<style>.done span { text-decoration: line-through; color: gray; }</style>

<ul id="list"></ul>

<script>
  const list = document.querySelector("#list");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Walk the dog", done: false },
      { id: 4, text: "Celebrate", done: false },
    ],
  };

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      const li = document.createElement("li");
      li.className = todo.done ? "todo done" : "todo";
      li.dataset.id = todo.id;
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "toggle";
      checkbox.checked = todo.done;
      const text = document.createElement("span");
      text.textContent = todo.text;
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete";
      deleteBtn.textContent = "✕";
      li.append(checkbox, text, deleteBtn);
      list.append(li);
    }
  }

  // Add ONE click listener on list here

  render();
</script>
```

```html solution
<style>.done span { text-decoration: line-through; color: gray; }</style>

<ul id="list"></ul>

<script>
  const list = document.querySelector("#list");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Walk the dog", done: false },
      { id: 4, text: "Celebrate", done: false },
    ],
  };

  function render() {
    list.innerHTML = "";
    for (const todo of state.todos) {
      const li = document.createElement("li");
      li.className = todo.done ? "todo done" : "todo";
      li.dataset.id = todo.id;
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "toggle";
      checkbox.checked = todo.done;
      const text = document.createElement("span");
      text.textContent = todo.text;
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete";
      deleteBtn.textContent = "✕";
      li.append(checkbox, text, deleteBtn);
      list.append(li);
    }
  }

  list.addEventListener("click", (event) => {
    const li = event.target.closest(".todo");
    if (!li) {
      return;
    }
    const id = Number(li.dataset.id);
    if (event.target.classList.contains("toggle")) {
      const todo = state.todos.find((item) => item.id === id);
      todo.done = !todo.done;
    } else if (event.target.classList.contains("delete")) {
      state.todos = state.todos.filter((item) => item.id !== id);
    }
    render();
  });

  render();
</script>
```

```js tests
test("clicking a to-do's checkbox marks it done", () => {
  const target = state.todos.find((todo) => !todo.done);
  $click(`#list li[data-id="${target.id}"] .toggle`);
  expect(state.todos.find((todo) => todo.id === target.id).done).toBe(true);
});
test("clicking the checkbox again marks it not done", () => {
  const target = state.todos.find((todo) => todo.done);
  $click(`#list li[data-id="${target.id}"] .toggle`);
  expect(state.todos.find((todo) => todo.id === target.id).done).toBe(false);
});
test("the page updates: a ticked to-do's <li> gets the 'done' class", () => {
  const target = state.todos.find((todo) => !todo.done);
  $click(`#list li[data-id="${target.id}"] .toggle`);
  expect(document.querySelector(`#list li[data-id="${target.id}"]`).classList.contains("done")).toBe(true);
});
test("clicking ✕ removes that to-do from state.todos", () => {
  const target = state.todos[0];
  const before = state.todos.length;
  $click(`#list li[data-id="${target.id}"] .delete`);
  expect(state.todos.length).toBe(before - 1);
  expect(state.todos.some((todo) => todo.id === target.id)).toBe(false);
});
test("the deleted to-do disappears from the page", () => {
  const target = state.todos[0];
  $click(`#list li[data-id="${target.id}"] .delete`);
  expect(document.querySelector(`#list li[data-id="${target.id}"]`)).toBeNull();
  expect(document.querySelectorAll("#list li").length).toBe(state.todos.length);
});
test("uses one click listener on the whole list (event delegation)", () => {
  expect($code).toMatch(/list\.addEventListener\(\s*["']click["']/);
});
```

hint: Start with `list.addEventListener("click", (event) => { const li = event.target.closest(".todo"); ... });` and `return` early if `li` is `null`.
hint: `const id = Number(li.dataset.id);` — without `Number`, comparing with `===` never matches.
hint: Use `event.target.classList.contains("toggle")` / `"delete"`. To delete: `state.todos = state.todos.filter((item) => item.id !== id);`
:::

## Step 5: Filters and counts

Filters are a great example of a key idea: **showing less is not the same as deleting**. When you pick "Active", the done to-dos are still in `state.todos` — we choose not to *draw* them. So the filter is one more piece of state, `state.filter`, and a helper picks which to-dos to show:

```js
function getVisibleTodos() {
  if (state.filter === "active") {
    return state.todos.filter((todo) => !todo.done);
  }
  if (state.filter === "done") {
    return state.todos.filter((todo) => todo.done);
  }
  return state.todos; // "all"
}
```

`render()` now draws `getVisibleTodos()` instead of `state.todos`, and gains three more jobs, all **derived** from the state:

- The **count**: how many to-dos aren't done, with "item" vs "items" chosen correctly.
- The **active filter button**: the one whose `data-filter` matches `state.filter`.
- An **empty message** when there's nothing to show, using the `hidden` property (`element.hidden = true` hides an element).

"Clear done" is one more action: keep only the to-dos that aren't done.

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  .list { margin: 0; padding: 0; list-style: none; }
  .todo { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #f5e6d8; }
  .todo span { flex: 1; }
  .todo.done span { color: #a8a29e; text-decoration: line-through; }
  .toggle { width: 18px; height: 18px; accent-color: #ea580c; }
  .delete { padding: 2px 8px; color: #a8a29e; background: none; border: none; }
  .empty { margin: 16px 0 4px; text-align: center; color: #a8a29e; }
  .footer { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 0.85rem; color: #78716c; }
  .footer button { padding: 3px 9px; font-size: 0.85rem; background: none; border: 1px solid transparent; }
  .filters button.active { color: #ea580c; border-color: #ea580c; }
</style>

<div class="todo-app">
  <ul id="list" class="list"></ul>
  <p id="empty" class="empty" hidden>Nothing to show here ✨</p>
  <div class="footer">
    <span id="count"></span>
    <div class="filters">
      <button data-filter="all">All</button>
      <button data-filter="active">Active</button>
      <button data-filter="done">Done</button>
    </div>
    <button id="clear-done">Clear done</button>
  </div>
</div>

<script>
  const list = document.querySelector("#list");
  const filtersEl = document.querySelector(".filters");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Celebrate 🎉", done: false },
    ],
    filter: "all",
  };

  function getVisibleTodos() {
    if (state.filter === "active") {
      return state.todos.filter((todo) => !todo.done);
    }
    if (state.filter === "done") {
      return state.todos.filter((todo) => todo.done);
    }
    return state.todos;
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = todo.done ? "todo done" : "todo";
    li.dataset.id = todo.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = todo.done;
    const text = document.createElement("span");
    text.textContent = todo.text;
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "✕";
    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    const visible = getVisibleTodos();
    list.innerHTML = "";
    for (const todo of visible) {
      list.append(createTodoElement(todo));
    }
    document.querySelector("#empty").hidden = visible.length > 0;

    const left = state.todos.filter((todo) => !todo.done).length;
    document.querySelector("#count").textContent = `${left} ${left === 1 ? "item" : "items"} left`;

    filtersEl.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.filter === state.filter);
    });
  }

  list.addEventListener("click", (event) => {
    const li = event.target.closest(".todo");
    if (!li) {
      return;
    }
    const id = Number(li.dataset.id);
    if (event.target.classList.contains("toggle")) {
      const todo = state.todos.find((item) => item.id === id);
      todo.done = !todo.done;
    } else if (event.target.classList.contains("delete")) {
      state.todos = state.todos.filter((item) => item.id !== id);
    }
    render();
  });

  filtersEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) {
      state.filter = button.dataset.filter;
      render();
    }
  });

  document.querySelector("#clear-done").addEventListener("click", () => {
    state.todos = state.todos.filter((todo) => !todo.done);
    render();
  });

  render();
</script>
```

Switch to **Active**, then tick a to-do: it vanishes from the view (it's done now) but the count updates and it's still there under **All**. One state, many views.

:::quiz
The state holds 5 to-dos: 2 done and 3 not done. `state.filter` is `"done"`. What does the footer count say?

- [ ] 2 items left
- [x] 3 items left
- [ ] 5 items left
---
The count is calculated from **all** of `state.todos`, not from the visible ones: 3 to-dos aren't done yet, so "3 items left". The filter only changes which `<li>` elements are drawn; it never changes the data.
:::

:::exercise Filters and a live count
The filter buttons already set `state.filter` and call `render()`. Finish two things:

1. `getVisibleTodos()` — return all to-dos for `"all"`, only the not-done ones for `"active"`, and only the done ones for `"done"`.
2. In `render()`, set the text of `#count` to the number of not-done to-dos: `"2 items left"`, but `"1 item left"` for exactly one.

```html starter
<ul id="list"></ul>
<p id="count"></p>
<div class="filters">
  <button data-filter="all">All</button>
  <button data-filter="active">Active</button>
  <button data-filter="done">Done</button>
</div>

<script>
  const list = document.querySelector("#list");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Walk the dog", done: true },
      { id: 4, text: "Celebrate", done: false },
    ],
    filter: "all",
  };

  function getVisibleTodos() {
    // 1. your code here
    return state.todos;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of getVisibleTodos()) {
      const li = document.createElement("li");
      li.textContent = todo.done ? `✔ ${todo.text}` : todo.text;
      list.append(li);
    }
    // 2. Show "N items left" (or "1 item left") in #count
  }

  document.querySelector(".filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) {
      state.filter = button.dataset.filter;
      render();
    }
  });

  render();
</script>
```

```html solution
<ul id="list"></ul>
<p id="count"></p>
<div class="filters">
  <button data-filter="all">All</button>
  <button data-filter="active">Active</button>
  <button data-filter="done">Done</button>
</div>

<script>
  const list = document.querySelector("#list");
  const state = {
    todos: [
      { id: 1, text: "Learn JavaScript", done: true },
      { id: 2, text: "Build a to-do app", done: false },
      { id: 3, text: "Walk the dog", done: true },
      { id: 4, text: "Celebrate", done: false },
    ],
    filter: "all",
  };

  function getVisibleTodos() {
    if (state.filter === "active") {
      return state.todos.filter((todo) => !todo.done);
    }
    if (state.filter === "done") {
      return state.todos.filter((todo) => todo.done);
    }
    return state.todos;
  }

  function render() {
    list.innerHTML = "";
    for (const todo of getVisibleTodos()) {
      const li = document.createElement("li");
      li.textContent = todo.done ? `✔ ${todo.text}` : todo.text;
      list.append(li);
    }
    const left = state.todos.filter((todo) => !todo.done).length;
    document.querySelector("#count").textContent = `${left} ${left === 1 ? "item" : "items"} left`;
  }

  document.querySelector(".filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) {
      state.filter = button.dataset.filter;
      render();
    }
  });

  render();
</script>
```

```js tests
test("with filter 'active', getVisibleTodos() returns only the not-done to-dos", () => {
  state.filter = "active";
  const visible = getVisibleTodos();
  expect(visible).toHaveLength(2);
  expect(visible.every((todo) => !todo.done)).toBe(true);
});
test("with filter 'done', getVisibleTodos() returns only the done to-dos", () => {
  state.filter = "done";
  const visible = getVisibleTodos();
  expect(visible).toHaveLength(2);
  expect(visible.every((todo) => todo.done)).toBe(true);
});
test("with filter 'all', getVisibleTodos() returns every to-do", () => {
  state.filter = "all";
  expect(getVisibleTodos()).toHaveLength(4);
});
test("clicking the Active button shows only not-done to-dos on the page", () => {
  $click('[data-filter="active"]');
  expect(document.querySelectorAll("#list li").length).toBe(2);
  $click('[data-filter="all"]');
});
test("the count says '2 items left'", () => {
  render();
  expect(document.querySelector("#count").textContent).toBe("2 items left");
});
test("with one to-do left it says '1 item left'", () => {
  state.todos.find((todo) => !todo.done).done = true;
  render();
  expect(document.querySelector("#count").textContent).toBe("1 item left");
});
```

hint: In `getVisibleTodos()`, use `if (state.filter === "active") { return state.todos.filter((todo) => !todo.done); }` and a similar check for `"done"`.
hint: For the count, filter **all** the to-dos (not only the visible ones): `const left = state.todos.filter((todo) => !todo.done).length;`
hint: Choose the word with a ternary: `` `${left} ${left === 1 ? "item" : "items"} left` ``.
:::

## Step 6: Saving with localStorage

Refresh the page and the to-dos are gone. Let's fix that. `localStorage` only stores **strings**, so we turn the array into JSON text when saving, and back into an array when loading:

```js run
const todos = [{ id: 1, text: "Learn JavaScript", done: true }];

localStorage.setItem("todo-demo", JSON.stringify(todos));
console.log(localStorage.getItem("todo-demo")); // [{"id":1,"text":"Learn JavaScript","done":true}]

const loaded = JSON.parse(localStorage.getItem("todo-demo"));
console.log(loaded[0].text); // Learn JavaScript
console.log(JSON.parse(localStorage.getItem("nothing-saved"))); // null
```

Loading needs to be careful. On the first visit nothing is saved (`getItem` gives `null`, and `JSON.parse(null)` gives `null`). And saved text could be broken, which makes `JSON.parse` **throw**. In both cases we want an empty list, not a crashed app:

```js
const STORAGE_KEY = "todo-app:todos";

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : []; // null or junk → empty list
  } catch {
    return []; // broken JSON → start fresh instead of crashing
  }
}

const state = {
  todos: loadTodos(),
  filter: "all",
};
```

**Where** to save is the real design question. We need to save after **every** change to `state.todos`: add, toggle, delete and clear. Rather than sprinkle `setItem` calls around, every action ends by calling one function:

```js
function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
  render();
}
```

Why not save inside `render()` itself? Because `render()` has one job, drawing, and it also runs when only the *view* changes (like switching filters), where there's nothing new to save. Keeping "save" next to "change the data" keeps each function honest about what it does.

:::quiz
Which approach makes sure every change to the to-dos gets saved?

- [ ] Call `localStorage.setItem` once, when the page loads
- [x] End every action that changes `state.todos` with one shared `saveAndRender()` function
- [ ] Save only in the `submit` handler, since that's where to-dos are created
---
To-dos change when they're added, toggled, deleted and cleared. Saving only on load or only on add would lose the other changes. Funneling every data change through one `saveAndRender()` means no action can forget to save, and if you ever add a new action, it gets saving for free.
:::

## The finished app

Here's the complete To-Do List, with saving built in and the code organized into **elements → state → helpers → render → actions → events**. Add a few to-dos, tick some off, then press **Run** again: everything is still there.

```html run
<style>
  html { background: #fff4e6; }
  .todo-app { max-width: 380px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(124, 45, 18, 0.12); }
  h1 { margin: 0 0 14px; font-size: 1.4rem; color: #7c2d12; }
  .add-form { display: flex; gap: 8px; }
  .add-form input { flex: 1; }
  .add-form button { color: white; background: #ea580c; border: none; font-weight: 600; }
  .add-form button:hover { background: #c2410c; }
  .list { margin: 12px 0 0; padding: 0; list-style: none; }
  .todo { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #f5e6d8; }
  .todo span { flex: 1; }
  .todo.done span { color: #a8a29e; text-decoration: line-through; }
  .toggle { width: 18px; height: 18px; accent-color: #ea580c; }
  .delete { padding: 2px 8px; color: #a8a29e; background: none; border: none; }
  .delete:hover { color: #dc2626; background: #fef2f2; }
  .empty { margin: 16px 0 4px; text-align: center; color: #a8a29e; }
  .footer { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 0.85rem; color: #78716c; }
  .footer button { padding: 3px 9px; font-size: 0.85rem; background: none; border: 1px solid transparent; }
  .footer button:hover { background: #fff4e6; }
  .filters button.active { color: #ea580c; border-color: #ea580c; }
</style>

<div class="todo-app">
  <h1>My To-Dos</h1>
  <form id="todo-form" class="add-form">
    <input id="new-todo" placeholder="What needs doing?" autocomplete="off" aria-label="New to-do">
    <button>Add</button>
  </form>
  <ul id="list" class="list"></ul>
  <p id="empty" class="empty" hidden>Nothing to show here ✨</p>
  <div class="footer">
    <span id="count"></span>
    <div class="filters">
      <button data-filter="all">All</button>
      <button data-filter="active">Active</button>
      <button data-filter="done">Done</button>
    </div>
    <button id="clear-done">Clear done</button>
  </div>
</div>

<script>
  // ---- Elements ----
  const form = document.querySelector("#todo-form");
  const input = document.querySelector("#new-todo");
  const list = document.querySelector("#list");
  const filtersEl = document.querySelector(".filters");

  // ---- State ----
  const STORAGE_KEY = "todo-app:todos";

  function loadTodos() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  const state = {
    todos: loadTodos(),
    filter: "all", // "all" | "active" | "done"
  };

  // ---- Helpers that read the state ----
  function nextId() {
    return state.todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
  }

  function getVisibleTodos() {
    if (state.filter === "active") {
      return state.todos.filter((todo) => !todo.done);
    }
    if (state.filter === "done") {
      return state.todos.filter((todo) => todo.done);
    }
    return state.todos;
  }

  // ---- Render ----
  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = todo.done ? "todo done" : "todo";
    li.dataset.id = todo.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "toggle";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", `Done: ${todo.text}`);
    const text = document.createElement("span");
    text.textContent = todo.text;
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "✕";
    deleteBtn.setAttribute("aria-label", `Delete "${todo.text}"`);
    li.append(checkbox, text, deleteBtn);
    return li;
  }

  function render() {
    const visible = getVisibleTodos();
    list.innerHTML = "";
    for (const todo of visible) {
      list.append(createTodoElement(todo));
    }
    document.querySelector("#empty").hidden = visible.length > 0;

    const left = state.todos.filter((todo) => !todo.done).length;
    document.querySelector("#count").textContent = `${left} ${left === 1 ? "item" : "items"} left`;

    filtersEl.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.filter === state.filter);
    });
  }

  // ---- Actions: change the data, then save and render ----
  function saveAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
    render();
  }

  function addTodo(text) {
    state.todos.push({ id: nextId(), text, done: false });
    saveAndRender();
  }

  function toggleTodo(id) {
    const todo = state.todos.find((item) => item.id === id);
    todo.done = !todo.done;
    saveAndRender();
  }

  function deleteTodo(id) {
    state.todos = state.todos.filter((item) => item.id !== id);
    saveAndRender();
  }

  function clearDone() {
    state.todos = state.todos.filter((todo) => !todo.done);
    saveAndRender();
  }

  function setFilter(filter) {
    state.filter = filter;
    render(); // only the view changed: nothing new to save
  }

  // ---- Events ----
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text === "") {
      return;
    }
    addTodo(text);
    input.value = "";
    input.focus();
  });

  list.addEventListener("click", (event) => {
    const li = event.target.closest(".todo");
    if (!li) {
      return;
    }
    const id = Number(li.dataset.id);
    if (event.target.classList.contains("toggle")) {
      toggleTodo(id);
    } else if (event.target.classList.contains("delete")) {
      deleteTodo(id);
    }
  });

  filtersEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) {
      setFilter(button.dataset.filter);
    }
  });

  document.querySelector("#clear-done").addEventListener("click", clearDone);

  render();
</script>
```

Look at the **Events** section: the listeners don't change the state themselves anymore. They figure out *what the user wants* and call a named action (`addTodo`, `deleteTodo`…). That makes the code read almost like the feature list from the start of this lesson.

:::deep Isn't redrawing the whole list slow?
For a to-do list, no: building a few hundred `<li>` elements takes only a few milliseconds. With tens of thousands of items, or complex items, rebuilding everything can become noticeable. That's one of the problems libraries like React solve: you still write "draw everything from state", but React compares the new picture with the old one and only touches the elements that actually changed. You've now written the simple version of the idea they are built on.
:::

### Make it your own

- **Edit in place:** double-click a to-do's text to edit it (listen for `dblclick` on the list, swap the `<span>` for an `<input>`, and save on <kbd>Enter</kbd>).
- **Undo delete:** keep the last deleted to-do in your state and show an "Undo" button for a few seconds with `setTimeout`. (Careful: if you deleted the to-do with the biggest id, `nextId()` will hand that same id to the next new to-do. Before restoring, check that the id isn't already taken.)
- **Due dates:** add a date input to the form, store `due` on each to-do, and highlight overdue ones in red.
- **Sort:** add a "Sort A–Z" button that sorts a *copy* of the visible to-dos with `toSorted` and `localeCompare`.
- **Remember the filter:** save `state.filter` too, so the app opens on the view you used last.

:::try
Add a "**Mark all done**" button. You need one new action — `state.todos.forEach((todo) => { todo.done = true; });` followed by `saveAndRender();` — plus a listener. Notice how little code each new feature needs now that the structure is in place.
:::

## Recap

You built a real, persistent, filterable list app — the same skeleton that sits under task managers, shopping lists, inboxes and playlists.

:::summary
- Store list data as an **array of objects** (`{ id, text, done }`) and give each item a unique `id` that never changes. Positions change when items are deleted or filtered; ids don't.
- A `render()` function can clear the list and rebuild every element from state. It's simple, always correct, and fast enough for most lists.
- Put user-typed text on the page with `textContent`, never `innerHTML`, to prevent XSS attacks.
- **Event delegation**: one listener on the parent `<ul>` handles clicks on every item, even items added later. Use `event.target.closest(".todo")` to find the item and `dataset.id` to identify it.
- `dataset` values are strings. Convert with `Number(li.dataset.id)` before comparing with `===`.
- Filters change what's **shown**, not what's **stored**: keep a `filter` in state and compute the visible items with `.filter()` inside `render()`.
- Save arrays with `localStorage.setItem(key, JSON.stringify(todos))`; load with `JSON.parse` inside `try/catch` and fall back to `[]`.
- Route every data change through one function such as `saveAndRender()` so no action can forget to save.
:::

:::glossary
- **Unique id**: A value (often a number) that belongs to exactly one item and never changes, so code can always find that exact item.
- **Action function**: A small, well-named function (like `deleteTodo(id)`) that makes one specific change to the state and then updates the page.
- **View**: One particular way of showing the same data, like "only the done to-dos". Changing the view doesn't change the data.
- **Empty state**: The friendly message an app shows when a list has nothing in it, instead of a blank space.
:::

Next up: [Project: Quiz Game](lesson:project-quiz-game) — screens, scoring and a ticking countdown timer, all driven by one state object.
