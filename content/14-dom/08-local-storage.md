---
id: local-storage
title: Saving Data with localStorage
subtitle: Make your apps remember, even after a refresh
minutes: 30
---

Refresh a page and everything your JavaScript did is gone: the dark mode you switched on, the items in your list, your score. Yet YouTube remembers your volume, and lots of sites remember that you prefer dark mode. How? The browser gives every website a small storage space that survives refreshes and even restarts: **localStorage**. It's the last piece you need to build small apps that are actually useful.

:::goals
- Save, read and delete data with `setItem`, `getItem`, `removeItem` and `clear`
- Store arrays and objects with `JSON.stringify` and `JSON.parse`
- Make an app remember its state (a theme, a list) between visits
- Know when to use `sessionStorage`, and the limits and privacy rules of browser storage
:::

## Pages forget everything

Your variables live in the browser's memory. When the page is refreshed or closed, that memory is cleared and the page starts over from its HTML. Anything worth keeping has to be saved **somewhere else**.

**`localStorage`** is a small storage space that the browser keeps **for each website**. You store pieces of text under names (called **keys**), and they stay there until your code deletes them or the user clears their browser data. No expiry date.

:::analogy
Think of localStorage as a set of **labeled drawers** the browser keeps for your website. Each drawer has a label on the front (the **key**, like `"theme"`) and holds one note inside (the **value**, like `"dark"`). Close the browser, come back next week, and the drawers are still there. But only your website has the key to its drawers.
:::

Let's see it work. Press **Run** on this example, then press it again a few more times:

```html run
<style>
  .counter { display: inline-block; padding: 16px 22px; border-radius: 14px; background: #ecfeff; color: #0e7490; font-size: 1.2em; }
</style>

<div class="counter" id="visits"></div>

<script>
  const previousVisits = Number(localStorage.getItem("lessonVisits") ?? "0");
  const visits = previousVisits + 1;
  localStorage.setItem("lessonVisits", visits);

  document.querySelector("#visits").textContent = `👋 You've run this example ${visits} time(s).`;
  console.log("Saved lessonVisits =", localStorage.getItem("lessonVisits"));
</script>
```

The number goes up every time, even though every run starts a brand-new page. The page forgot, but localStorage remembered.

:::note localStorage in this course
In this app, `localStorage` is **simulated**, but it behaves like the real thing: what you save survives when you press **Run** again, and even when you reload the app. (Every example in the course shares the same storage, just like all the pages of one website do.)
:::

## The four methods

| Method | What it does |
| --- | --- |
| `localStorage.setItem("theme", "dark")` | Saves a value under a key (creates it, or overwrites the old value) |
| `localStorage.getItem("theme")` | Reads the value as a **string**, or `null` if the key doesn't exist |
| `localStorage.removeItem("theme")` | Deletes one key |
| `localStorage.clear()` | Deletes **everything** this website saved |

:::warning Careful with clear()
`localStorage.clear()` wipes every key your website saved, not only the ones you're thinking of. In real apps, prefer `removeItem` for specific keys. (In this course, `clear()` would also erase what the other examples saved.)
:::

On a real website, `localStorage` belongs to the page (it's a property of `window`), so you use it from your page's scripts. In this app, the simulated storage also works in console examples, which makes the basics quick to try:

```js run
localStorage.setItem("playerName", "Maya");
localStorage.setItem("playerLevel", 7);

console.log(localStorage.getItem("playerName")); // Maya
console.log(localStorage.getItem("playerLevel")); // 7
console.log(typeof localStorage.getItem("playerLevel")); // string
console.log(localStorage.getItem("unlockedSecretLevel")); // null

localStorage.removeItem("playerName");
console.log(localStorage.getItem("playerName")); // null
```

Look closely at the `typeof` line: we saved the **number** `7`, but got back the **string** `"7"`. localStorage stores **only strings**. Anything else is converted to text on the way in.

:::mistake Doing math with a stored number
```js
const level = localStorage.getItem("playerLevel"); // "7" (a string!)
console.log(level + 1); // ❌ "71"
console.log(Number(level) + 1); // ✅ 8
```
Convert with `Number()` after reading, just like with input values.
:::

:::quiz
What does this print?

```js
localStorage.setItem("coins", 10);
const coins = localStorage.getItem("coins");
console.log(coins + 5);
```

- [ ] `15`
- [x] `105`
- [ ] `NaN`
- [ ] `null`
---
`10` was stored as the string `"10"`. `"10" + 5` joins the text: `"105"`. Use `Number(coins) + 5` to get `15`.
:::

## Saving arrays and objects with JSON

Since localStorage only stores strings, objects need special care. Saving one directly loses all its data:

```js run
const settings = { theme: "dark", fontSize: 18, notifications: true };

localStorage.setItem("brokenSettings", settings);
console.log(localStorage.getItem("brokenSettings")); // [object Object]

localStorage.setItem("appSettings", JSON.stringify(settings));
console.log(localStorage.getItem("appSettings")); // {"theme":"dark","fontSize":18,"notifications":true}

const loaded = JSON.parse(localStorage.getItem("appSettings"));
console.log(loaded.fontSize + 2); // 20
console.log(loaded); // { theme: "dark", fontSize: 18, notifications: true }

localStorage.removeItem("brokenSettings");
```

The recipe, which you'll use all the time:

- **Saving**: `localStorage.setItem(key, JSON.stringify(value))`
- **Loading**: `JSON.parse(localStorage.getItem(key))`

Two things can go wrong when loading:

1. **Nothing was saved yet.** `getItem` returns `null`, and `JSON.parse(null)` gives back `null`. Use `??` to fall back to a default.
2. **The saved text is broken** (edited by hand in DevTools, or saved by an older version of your app). `JSON.parse` throws an error, so wrap it in `try/catch`.

Two small helpers handle both cases:

```js run
function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

saveJSON("recentSearches", ["pizza", "tacos"]);
console.log(loadJSON("recentSearches", [])); // ["pizza", "tacos"]
console.log(loadJSON("neverSavedKey", [])); // []

localStorage.setItem("corruptedData", "{oops");
console.log(loadJSON("corruptedData", [])); // []
```

:::quiz
What gets stored by this line?

```js
localStorage.setItem("cart", ["apple", "pear"]);
```

- [ ] The JSON text `["apple","pear"]`
- [x] The string `"apple,pear"`
- [ ] The string `"[object Array]"`
- [ ] Nothing: it throws an error
---
Without `JSON.stringify`, the array is turned into a string the default way: its items joined with commas, `"apple,pear"`. It looks OK, but you can't reliably turn it back into the original array (what if an item contained a comma?). Always use `JSON.stringify` for arrays and objects.
:::

## Remembering a theme

Saving a setting always follows the same two-part pattern:

1. **When the page loads**: read the saved value (with a default), and apply it.
2. **When the user changes it**: apply the new value **and save it**.

Switch the theme below, then press **Run** again:

```html run
<style>
  .app { padding: 18px 20px; border-radius: 14px; background: #f9fafb; color: #111827; transition: background 0.3s, color 0.3s; }
  .app.dark { background: #0f172a; color: #e2e8f0; }
  .app h2 { margin-top: 0; }
</style>

<div class="app" id="app">
  <h2>📓 My Notes</h2>
  <p>Switch the theme, then press Run again. It remembers!</p>
  <button id="theme-toggle"></button>
</div>

<script>
  const app = document.querySelector("#app");
  const themeToggle = document.querySelector("#theme-toggle");

  function applyTheme(theme) {
    app.classList.toggle("dark", theme === "dark");
    themeToggle.textContent = theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode";
  }

  let theme = localStorage.getItem("notesTheme") ?? "light";
  applyTheme(theme);
  console.log("Loaded theme:", theme);

  themeToggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    localStorage.setItem("notesTheme", theme);
    applyTheme(theme);
  });
</script>
```

:::realworld
- **Dark mode**: MDN and many other sites remember your theme exactly like this.
- **Video players**: YouTube remembers your volume and playback speed.
- **Shops**: a guest's shopping cart survives a refresh.
- **Games**: browser games like Wordle keep your stats and streak.
- **Popups**: "Don't show this again" is a saved `true`.
:::

Curious what real websites keep in your browser? Have a look:

:::try
Open DevTools on any website you use (<kbd>F12</kbd>), go to the **Application** tab (called **Storage** in Firefox) and click **Local Storage**. You'll see exactly what that site saved in your browser: themes, IDs, timestamps, cached data…
:::

## A list that survives a refresh

Now combine everything from this module. The **state → render** pattern gets one extra step:

```text
page loads      → load the array from localStorage → render()
user changes it → update the array → save it to localStorage → render()
```

Add a few notes, delete one, then press **Run** again:

```html run
<style>
  #notes { list-style: none; padding: 0; max-width: 320px; }
  #notes li { display: flex; justify-content: space-between; padding: 8px 12px; margin-bottom: 6px; border-radius: 10px; background: #fefce8; }
  #notes button { border: none; background: transparent; }
</style>

<form id="note-form">
  <input id="note-input" placeholder="Write a note…">
  <button>Add</button>
</form>
<ul id="notes"></ul>

<script>
  const notesList = document.querySelector("#notes");
  const noteInput = document.querySelector("#note-input");
  const notes = JSON.parse(localStorage.getItem("stickyNotes")) ?? [];

  function render() {
    notesList.replaceChildren();
    notes.forEach((note, index) => {
      const li = document.createElement("li");
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "✕";
      deleteButton.dataset.index = index;
      li.append(note, deleteButton);
      notesList.append(li);
    });
  }

  function saveAndRender() {
    localStorage.setItem("stickyNotes", JSON.stringify(notes));
    render();
  }

  document.querySelector("#note-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = noteInput.value.trim();
    if (text) {
      notes.push(text);
      noteInput.value = "";
      saveAndRender();
    }
  });

  notesList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) {
      notes.splice(Number(button.dataset.index), 1);
      saveAndRender();
    }
  });

  render();
</script>
```

Everything you learned is here: selecting, creating elements, a form with `preventDefault`, event delegation with `closest` and `dataset`, the state → render pattern, and now saving. You'll build a full to-do app this way in the [projects module](lesson:project-todo).

:::mistake Forgetting to save after every change
If an app saves when you **add** an item but not when you **delete** one, the deleted item comes back after a refresh, like a ghost. 👻 Every change to the state must be followed by a save. A single `saveAndRender()` function, called after every change, makes that hard to forget.
:::

:::quiz
A to-do app saves the list to localStorage when you add a task, but **not** when you delete one. The saved list already contains "Laundry". You add "Gym", delete "Laundry", then refresh. What do you see?

- [ ] The list without "Laundry", with "Gym"
- [x] Both "Gym" and "Laundry"
- [ ] An empty list
- [ ] Only "Laundry"
---
The last save happened when "Gym" was added, and at that moment "Laundry" was still in the list. The delete only changed the array in memory, which a refresh throws away. So the saved list still contains both.
:::

## sessionStorage, limits and privacy

**`sessionStorage`** has exactly the same methods as localStorage, but it only lives as long as the **browser tab**. Close the tab and it's gone, and each tab gets its own separate copy. It's useful for temporary things: the progress of a multi-step form, or a message that should only show once per visit. (In this app, sessionStorage starts empty on every run, like a new tab.)

| | localStorage | sessionStorage |
| --- | --- | --- |
| Survives a refresh | ✅ | ✅ |
| Survives closing the tab or browser | ✅ | ❌ |
| Shared between tabs of the same site | ✅ | ❌ (one per tab) |
| Methods | `setItem`, `getItem`, `removeItem`, `clear` | the same |

**The limits:**

- **Strings only**: use JSON for everything else.
- **Small**: about 5 MB per website (the exact amount depends on the browser). Perfect for settings and lists; not for photos or videos.
- **Synchronous**: reading and writing briefly pauses your code, so keep the data small.
- **Per website**: each site (more precisely, each **origin**: protocol + domain + port) has its own storage. Other websites can't read yours.
- **One device only**: data saved on your laptop isn't on your phone. Syncing across devices (like Spotify playlists) needs a server and a database.

**Privacy and security:**

- It's stored as plain text on the user's computer. Anyone with access can read it in DevTools.
- **Any** JavaScript running on your page can read it, including code sneaked in through an XSS attack. So **never** store passwords, credit card numbers or other secrets in it.
- Users can **edit** it. Never trust it for important decisions, like `isAdmin = true` or prices.
- Users can clear it at any time, and private/incognito windows wipe it when closed. Your app must always work with the default values.

:::quiz
Which of these should you **never** store in localStorage? Select **all** that apply.

- [x] The user's password
- [ ] The user's preferred language
- [x] A credit card number
- [ ] Whether the user chose dark mode
---
localStorage is plain text that any script on the page (and anyone using the computer) can read. Preferences like language or theme are harmless and exactly what it's made for. Secrets like passwords and card numbers must never go there.
:::

## Practice time

Last practice of the module! In these tests, your functions are called directly and the "user" clicks and types. The tests also change localStorage themselves, so your code must really read from it.

:::exercise Remember my name
1. When `#save` is clicked, save the **trimmed** value of `#name` in localStorage under the key `"username"`, and set `#status` to `"Saved: Sam"` (with the real name).
2. Write a function `loadName()` that reads `"username"` from localStorage and puts it into the `#name` input. If nothing is saved, put `""` in the input.
3. Call `loadName()` when the page loads, so the name is there after a refresh.

```html starter
<style>
  .card { max-width: 300px; padding: 16px; border-radius: 14px; background: #f5f3ff; }
  #status { color: #6d28d9; font-weight: 600; }
</style>

<div class="card">
  <label>Your name: <input id="name" placeholder="Type your name"></label>
  <button id="save">Save</button>
  <p id="status"></p>
</div>

<script>
  function loadName() {
    // your code here
  }

  // Save when #save is clicked

  // Load the saved name when the page starts

</script>
```

```html solution
<style>
  .card { max-width: 300px; padding: 16px; border-radius: 14px; background: #f5f3ff; }
  #status { color: #6d28d9; font-weight: 600; }
</style>

<div class="card">
  <label>Your name: <input id="name" placeholder="Type your name"></label>
  <button id="save">Save</button>
  <p id="status"></p>
</div>

<script>
  const nameInput = document.querySelector("#name");

  function loadName() {
    nameInput.value = localStorage.getItem("username") ?? "";
  }

  document.querySelector("#save").addEventListener("click", () => {
    const savedName = nameInput.value.trim();
    localStorage.setItem("username", savedName);
    document.querySelector("#status").textContent = `Saved: ${savedName}`;
  });

  loadName();
</script>
```

```js tests
test("clicking Save stores the trimmed name under 'username'", () => {
  localStorage.removeItem("username");
  $type("#name", "  Sam ");
  $click("#save");
  expect(localStorage.getItem("username")).toBe("Sam");
});
test("#status says 'Saved: Sam'", () => {
  expect(document.querySelector("#status").textContent).toBe("Saved: Sam");
});
test("loadName() puts the saved name into the input", () => {
  localStorage.setItem("username", "Lee");
  document.querySelector("#name").value = "";
  loadName();
  expect(document.querySelector("#name").value).toBe("Lee");
});
test("loadName() puts '' in the input when nothing is saved", () => {
  localStorage.removeItem("username");
  loadName();
  expect(document.querySelector("#name").value).toBe("");
});
test("calls loadName() when the page starts", () => {
  expect(($code.match(/loadName\(/g) || []).length).toBeGreaterThanOrEqual(2);
});
```

hint: Saving: `localStorage.setItem("username", nameInput.value.trim());` inside the click listener.
hint: `getItem` returns `null` when nothing is saved. `localStorage.getItem("username") ?? ""` turns that into an empty string.
hint: Don't forget the plain `loadName();` call at the end of the script.
:::

:::exercise Keep the high score
The Play button is already wired up: it gives you a random score and calls `saveScore(score)`. Write the two functions:

1. `getHighScore()` returns the high score saved under the key `"highScore"` as a **number**, or `0` if nothing is saved.
2. `saveScore(score)` saves `score` under `"highScore"` **only if it's higher** than the current high score. Either way, it sets `#best` to `"Best: 50"` (the current high score) and **returns** the high score as a number.

Example: with nothing saved, `saveScore(50)` returns `50`; then `saveScore(20)` still returns `50`.

```html starter
<style>
  .game { max-width: 260px; padding: 16px; border-radius: 14px; background: #ecfdf5; text-align: center; }
  #best { font-size: 1.3em; font-weight: 700; color: #047857; }
</style>

<div class="game">
  <p id="best">Best: 0</p>
  <button id="play">🎲 Play</button>
  <p id="last"></p>
</div>

<script>
  function getHighScore() {
    // your code here
  }

  function saveScore(score) {
    // your code here
  }

  // Already done for you:
  document.querySelector("#play").addEventListener("click", () => {
    const score = Math.floor(Math.random() * 101);
    document.querySelector("#last").textContent = `You scored ${score}!`;
    saveScore(score);
  });
</script>
```

```html solution
<style>
  .game { max-width: 260px; padding: 16px; border-radius: 14px; background: #ecfdf5; text-align: center; }
  #best { font-size: 1.3em; font-weight: 700; color: #047857; }
</style>

<div class="game">
  <p id="best">Best: 0</p>
  <button id="play">🎲 Play</button>
  <p id="last"></p>
</div>

<script>
  function getHighScore() {
    return Number(localStorage.getItem("highScore") ?? 0);
  }

  function saveScore(score) {
    if (score > getHighScore()) {
      localStorage.setItem("highScore", score);
    }
    const best = getHighScore();
    document.querySelector("#best").textContent = `Best: ${best}`;
    return best;
  }

  // Already done for you:
  document.querySelector("#play").addEventListener("click", () => {
    const score = Math.floor(Math.random() * 101);
    document.querySelector("#last").textContent = `You scored ${score}!`;
    saveScore(score);
  });
</script>
```

```js tests
test("getHighScore() returns 0 when nothing is saved", () => {
  localStorage.removeItem("highScore");
  expect(getHighScore()).toBe(0);
});
test("saveScore(50) saves '50' and returns 50", () => {
  expect(saveScore(50)).toBe(50);
  expect(localStorage.getItem("highScore")).toBe("50");
  expect(document.querySelector("#best").textContent).toBe("Best: 50");
});
test("a lower score doesn't replace it: saveScore(20) returns 50", () => {
  expect(saveScore(20)).toBe(50);
  expect(localStorage.getItem("highScore")).toBe("50");
});
test("a higher score replaces it: saveScore(120) returns 120", () => {
  expect(saveScore(120)).toBe(120);
  expect(document.querySelector("#best").textContent).toBe("Best: 120");
});
test("getHighScore() returns a number, not a string", () => {
  expect(getHighScore()).toBeTypeOf("number");
});
```

hint: `getItem` gives a string or `null`. `Number(localStorage.getItem("highScore") ?? 0)` handles both.
hint: In `saveScore`, compare with `if (score > getHighScore()) { ... }` and only then call `setItem`.
hint: After the `if`, read the high score again, put it in `#best`, and `return` it.
:::

:::exercise A grocery list that remembers
Make this grocery list survive a refresh:

1. Write `loadItems()`: it returns the array saved as JSON under the key `"groceryList"`, or `[]` if nothing is saved.
2. The starter creates `let items = loadItems();`. Write `render()`: it empties `#list` and adds one `<li>` per item.
3. When `#add` is clicked: read the trimmed value of `#item`. If it isn't empty, add it to `items`, save the **whole array** as JSON under `"groceryList"`, call `render()`, and clear the input.

```html starter
<style>
  .box { max-width: 300px; padding: 16px; border-radius: 14px; background: #f0fdf4; }
  #list li { padding: 2px 0; }
</style>

<div class="box">
  <h3>🛒 Groceries</h3>
  <input id="item" placeholder="Add an item…">
  <button id="add">Add</button>
  <ul id="list"></ul>
</div>

<script>
  function loadItems() {
    // your code here
  }

  let items = loadItems();

  function render() {
    // your code here
  }

  // Listen for clicks on #add here

  render();
</script>
```

```html solution
<style>
  .box { max-width: 300px; padding: 16px; border-radius: 14px; background: #f0fdf4; }
  #list li { padding: 2px 0; }
</style>

<div class="box">
  <h3>🛒 Groceries</h3>
  <input id="item" placeholder="Add an item…">
  <button id="add">Add</button>
  <ul id="list"></ul>
</div>

<script>
  function loadItems() {
    return JSON.parse(localStorage.getItem("groceryList")) ?? [];
  }

  let items = loadItems();
  const list = document.querySelector("#list");
  const itemInput = document.querySelector("#item");

  function render() {
    list.replaceChildren();
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item;
      list.append(li);
    }
  }

  document.querySelector("#add").addEventListener("click", () => {
    const text = itemInput.value.trim();
    if (text) {
      items.push(text);
      localStorage.setItem("groceryList", JSON.stringify(items));
      render();
      itemInput.value = "";
    }
  });

  render();
</script>
```

```js tests
test("loadItems() returns the saved array", () => {
  localStorage.setItem("groceryList", JSON.stringify(["milk", "eggs"]));
  expect(loadItems()).toEqual(["milk", "eggs"]);
});
test("loadItems() returns [] when nothing is saved", () => {
  localStorage.removeItem("groceryList");
  expect(loadItems()).toEqual([]);
});
test("adding 'Bananas' saves the whole list as JSON", () => {
  $type("#item", " Bananas ");
  $click("#add");
  const saved = JSON.parse(localStorage.getItem("groceryList"));
  expect(saved[saved.length - 1]).toBe("Bananas");
  expect(saved).toEqual(items);
});
test("the page shows every item, ending with 'Bananas', and the input is cleared", () => {
  const listItems = document.querySelectorAll("#list li");
  expect(listItems.length).toBe(items.length);
  expect(listItems[listItems.length - 1].textContent).toBe("Bananas");
  expect(document.querySelector("#item").value).toBe("");
});
test("an empty input adds nothing", () => {
  const before = items.length;
  $type("#item", "   ");
  $click("#add");
  expect(items.length).toBe(before);
});
```

hint: Loading: `JSON.parse(localStorage.getItem("groceryList")) ?? []`. Remember, `JSON.parse(null)` gives `null`.
hint: In `render()`, start with `list.replaceChildren();`, then loop over `items` and append an `li` for each.
hint: Saving: `localStorage.setItem("groceryList", JSON.stringify(items));` right after `items.push(text);`.
:::

## Recap

:::summary
- `localStorage` keeps data in the browser for each website, even after a refresh or restart: `setItem(key, value)`, `getItem(key)`, `removeItem(key)`, `clear()`.
- `getItem` returns a **string**, or `null` if the key doesn't exist. Convert numbers with `Number()`.
- Store arrays and objects as JSON: `setItem(key, JSON.stringify(data))` and `JSON.parse(getItem(key)) ?? defaultValue`. Wrap `JSON.parse` in `try/catch` if the data might be broken.
- Pattern for settings: on load, read and apply (with a default); on change, apply and save.
- Pattern for lists: load the array on start → after every change, save it and `render()`.
- `sessionStorage` has the same methods, but its data disappears when the tab is closed.
- Storage is small (about 5 MB), plain text, per website and per device. Never store passwords or other secrets in it, and never trust it for important decisions.
:::

:::glossary
- **localStorage**: Browser storage that keeps text data for a website with no expiry date, even after the browser is closed.
- **sessionStorage**: Like localStorage, but the data only lasts until the browser tab is closed.
- **Key**: The name you store a value under, like the label on a drawer (`"theme"`, `"highScore"`).
- **Persist**: To keep data after the program or page stops, so it's still there next time.
- **Origin**: A website's address as the browser sees it: protocol + domain + port, like `https://example.com`. Each origin has its own storage.
:::

🎉 **Module complete!** You can now select, change, create and remove elements, react to any user action, handle forms, and make your apps remember. That's everything needed to build real interactive web apps.

Next up: [Iterators & Generators](lesson:iterators-generators): the start of the Advanced JavaScript module, where you'll learn how `for...of` really works and write functions that can pause.
