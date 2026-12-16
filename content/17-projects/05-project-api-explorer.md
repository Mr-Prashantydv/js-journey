---
id: project-api-explorer
title: Project: API Explorer
subtitle: Real data from the internet, with loading, errors, search and details
minutes: 45
---

Almost every app you use is a window onto data that lives somewhere else. Instagram's feed, the weather forecast, your bank balance and Spotify's search results all arrive from a server through an **API**. In this final project you'll build an app like that: a **User Explorer** that loads real people from the internet, shows them as cards, lets you search them, and opens a details page with their posts. The new challenge isn't the code — you know `fetch` and `async`/`await` already. It's that data from far away **takes time and can fail**, and a good app looks great while waiting and stays calm when things go wrong.

:::goals
- Load data from a real API with `fetch` and `async`/`await`, and check `response.ok`
- Model the waiting with a single `status` value: loading, error or ready
- Show a loading indicator, a friendly error with a **Try again** button, and the results
- Filter data you already have with a live search, without asking the server again
- Load more data on demand for a details view, and handle slow answers safely
:::

## What we're building

Our **User Explorer** will:

- Load a list of users from `https://jsonplaceholder.typicode.com` (a free practice API with fake data)
- Show a **spinner** while loading, and a friendly **error** with a **Try again** button if loading fails
- Show each user as a **card** with an avatar, name, email and company
- **Search** by name or email as you type ("Showing 2 of 10 users")
- Open a **details view** when you click a card, loading that user's **posts**, with a **Back** button

The plan gets one new stage. Data now arrives *later*, so before wiring up anything, we'll design what the app shows **while it waits**:

| Stage | For our explorer |
| --- | --- |
| 1. **The data** | What does the API send back? |
| 2. **HTML & state** | The layout, plus a `status` for loading / error / ready |
| 3. **Render** | One look for each status |
| 4. **Events & async actions** | Load users, search, open and close details |
| 5. **Polish** | Spinner, avatars, Try again, safe handling of slow answers |

The examples in this lesson need an **internet connection**, because they talk to a real server. The exercises use a pretend API that works offline, so they always behave the same way.

:::analogy
Think of ordering food at a restaurant. You order (**send a request**), and then there are three possible moments: you're **waiting** (a good waiter says "it's on its way!"), the food **arrives** (success), or the waiter comes back with "sorry, the kitchen is out of that" (an **error**). A great restaurant handles all three moments well. A bad one leaves you staring at an empty table with no idea what's happening. Your app is the waiter.
:::

:::realworld
- Every social feed, weather app and online shop is an "API explorer": fetch a list, show cards, search, open details.
- YouTube and LinkedIn show grey "skeleton" placeholders while loading, and many apps show "Something went wrong — Try again" when a request fails. Those are loading and error states, designed on purpose.
- Big apps load details **on demand**: a list of 50 products comes first, and each product's reviews only load when you open it. That's exactly how our posts will work.
:::

## Step 1: Meet the API

Before building anything, look at the data. Run this to fetch the users and peek at the first one:

```js run
try {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  console.log(response.ok, response.status); // true 200

  const users = await response.json();
  console.log(users.length); // 10
  console.log(users[0].name); // Leanne Graham
  console.log(users[0].email); // Sincere@april.biz
  console.log(users[0].address.city); // Gwenborough
  console.log(users[0].company.name); // Romaguera-Crona
} catch (error) {
  console.log("Couldn't connect:", error.message); // only if you're offline
}
```

We get an **array of 10 user objects**. Each has an `id`, `name`, `email`, `phone`, a nested `address` object, a nested `company` object, and more. The API has other "endpoints" (addresses for different data) too. The one we'll use for the details view is `/posts?userId=1`, which returns only the posts written by user 1.

Two `await`s are needed: `fetch` gives you the **response** (status, headers) as soon as it starts arriving, and `response.json()` then reads the body and turns the JSON text into objects. Both take time, so both return promises.

:::tip Let's pretend: a fake API for practice
Real servers can be slow, offline, or change their data. So in the exercises, you'll get a **fake API** — an object whose functions return promises that resolve after a short `setTimeout`, with the same shape of data:

```js
const fakeApi = {
  getUsers() {
    return new Promise((resolve) => {
      setTimeout(() => resolve([{ id: 1, name: "Leanne Graham", email: "Sincere@april.biz" }]), 300);
    });
  },
};
```

Your code calls `await fakeApi.getUsers()` exactly as it would call a real API function. Professional teams do this all the time, and it's called **mocking**: tests run fast, work offline, and give the same answer every time.
:::

:::quiz
What does this code print?

```js
async function countUsers() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  const users = response.json();
  console.log(users.length);
}
countUsers();
```

- [ ] 10
- [x] undefined
- [ ] An error: users is not defined
---
`response.json()` returns a **promise**, and without `await`, `users` is that promise, not the array. A promise has no `length` property, so it prints `undefined`. Fix: `const users = await response.json();`
:::

## Step 2: Design every state first

When the page opens, there are no users yet. For a moment, the app is **waiting**. Then it either has users, or it has an error. That's one piece of state with three possible values:

```js
const state = {
  status: "loading", // "loading" | "error" | "ready"
  users: [],
  error: "", // the error message, when status is "error"
};
```

Why one `status` string instead of booleans like `isLoading` and `hasError`? With two booleans, nothing stops a bug from setting **both** to `true` — and then what should the screen show? A single `status` can only be one thing at a time, so `render()` always knows exactly what to draw.

Professional teams often design all three looks **before** writing any fetching code. It's much easier to perfect the error message when you can switch to it with a click than when you have to break your internet to see it. This example does exactly that — the buttons under the app jump between states, using sample data shaped like the real API's:

```html run
<style>
  html { background: #eaf1fb; }
  .explorer { max-width: 560px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(30, 58, 138, 0.12); }
  h1 { margin: 0 0 8px; font-size: 1.3rem; color: #1e3a8a; }
  .status { margin: 8px 0; font-size: 0.9rem; color: #64748b; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .card { padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
  .demo { text-align: center; font-size: 0.85rem; color: #475569; }
</style>

<div class="explorer">
  <h1>👥 User Explorer</h1>
  <p id="status" class="status"></p>
  <div id="users" class="grid"></div>
</div>
<p class="demo">Preview a state:
  <button data-status="loading">loading</button>
  <button data-status="error">error</button>
  <button data-status="ready">ready</button>
</p>

<script>
  const sampleUsers = [
    { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" },
    { id: 2, name: "Ervin Howell", email: "Shanna@melissa.tv" },
  ];

  const state = { status: "loading", users: [], error: "" };

  function render() {
    const statusEl = document.querySelector("#status");
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
    } else if (state.status === "error") {
      statusEl.textContent = `😕 Couldn't load users. ${state.error}`;
    } else {
      statusEl.textContent = `${state.users.length} users`;
      for (const user of state.users) {
        const card = document.createElement("div");
        card.className = "card";
        card.textContent = user.name;
        usersEl.append(card);
      }
    }
  }

  // Demo only: jump between states to check that each one looks right
  document.querySelector(".demo").addEventListener("click", (event) => {
    const button = event.target.closest("[data-status]");
    if (button) {
      state.status = button.dataset.status;
      state.error = "Request failed with status 500";
      state.users = sampleUsers;
      render();
    }
  });

  render();
</script>
```

Click through the three states. Notice that `render()` never asks "did the fetch work?". It only looks at `state.status`. The fetching code (next step) will be in charge of *changing* the status, and `render()` is in charge of *showing* it. Each does one job. That's also why the **Try again** button you'll add next needs no display code of its own: it only changes the status, and `render()` takes care of the rest.

## Step 3: Loading users with async/await

Now the real thing. We split the work into two layers:

1. **The API layer** — the only code that knows about URLs. `getJSON(url)` fetches, checks `response.ok`, and returns the data. `api.getUsers()` is a tiny named wrapper around it.
2. **The action** — `loadUsers()` moves the state through its statuses: `loading` → (`ready` or `error`), rendering at each step.

```js
async function loadUsers() {
  state.status = "loading";
  render(); // show the loading state NOW, before we wait
  try {
    state.users = await api.getUsers();
    state.status = "ready";
  } catch (error) {
    state.error = error.message;
    state.status = "error";
  }
  render(); // show the result (or the error)
}
```

Each user becomes a **card**, created with `createElement` and `textContent` (the data comes from outside, so we treat it as plain text). The card is a `<button>`, so later it can be clicked or opened with the keyboard. As a finishing touch, each card gets a round avatar with the user's initials, colored by their id:

```html run
<style>
  html { background: #eaf1fb; }
  .explorer { max-width: 560px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(30, 58, 138, 0.12); }
  h1 { margin: 0 0 8px; font-size: 1.3rem; color: #1e3a8a; }
  .status { margin: 8px 0; font-size: 0.9rem; color: #64748b; }
  .status.loading::before { content: ""; display: inline-block; width: 12px; height: 12px; margin-right: 8px; vertical-align: -1px; border: 2px solid #bfdbfe; border-top-color: #2563eb; border-radius: 50%; animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .card { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px; text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
  .card:hover { background: #eff6ff; border-color: #2563eb; }
  .card small { color: #64748b; overflow-wrap: anywhere; }
  .avatar { display: grid; place-items: center; width: 34px; height: 34px; margin-bottom: 6px; color: white; font-size: 0.8rem; font-weight: 700; border-radius: 50%; }
</style>

<div class="explorer">
  <h1>👥 User Explorer</h1>
  <p id="status" class="status"></p>
  <button id="retry" hidden>Try again</button>
  <div id="users" class="grid"></div>
</div>

<script>
  // ---- API layer: the only code that knows about URLs ----
  const API_URL = "https://jsonplaceholder.typicode.com";

  async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  }

  const api = {
    getUsers: () => getJSON(`${API_URL}/users`),
  };

  // ---- State ----
  const state = { status: "loading", users: [], error: "" };

  // ---- Render ----
  function getInitials(name) {
    return name.split(" ").map((word) => word[0]).join("").slice(0, 2);
  }

  function createUserCard(user) {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.id = user.id;
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = getInitials(user.name);
    avatar.style.background = `hsl(${(user.id * 47) % 360}, 60%, 50%)`; // a color per user
    const name = document.createElement("strong");
    name.textContent = user.name;
    const details = document.createElement("small");
    details.textContent = `${user.email} · ${user.company.name}`;
    card.append(avatar, name, details);
    return card;
  }

  function render() {
    const statusEl = document.querySelector("#status");
    const usersEl = document.querySelector("#users");
    statusEl.classList.toggle("loading", state.status === "loading");
    document.querySelector("#retry").hidden = state.status !== "error";
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
    } else if (state.status === "error") {
      statusEl.textContent = `😕 Couldn't load users. ${state.error}`;
    } else {
      statusEl.textContent = `${state.users.length} users`;
      for (const user of state.users) {
        usersEl.append(createUserCard(user));
      }
    }
  }

  // ---- Actions ----
  async function loadUsers() {
    state.status = "loading";
    render();
    try {
      state.users = await api.getUsers();
      state.status = "ready";
    } catch (error) {
      state.error = error.message;
      state.status = "error";
    }
    render();
  }

  document.querySelector("#retry").addEventListener("click", loadUsers);
  loadUsers();
</script>
```

You might only see the spinner for a blink — this API is fast. The **Try again** button calls the very same `loadUsers()`, because "try again" means exactly "do the loading again from the start".

:::try
Break the URL on purpose: change `` `${API_URL}/users` `` to `` `${API_URL}/userz` `` and run. The server answers **404 Not Found**, our `response.ok` check throws, and you see the error state with a **Try again** button. Fix the URL and run again.
:::

:::quiz
Without the `if (!response.ok)` check in `getJSON`, what happens when the server answers `/userz` with **404 Not Found**?

- [ ] `fetch` throws an error, so the `catch` block runs anyway
- [x] `fetch` doesn't throw for a 404, so the code carries on and treats the error reply as if it were the user data
- [ ] The browser shows its own error page instead of your app
---
`fetch` only rejects when the request can't be made at all (no internet, blocked request). A **404** or **500** is still a *response*, so `fetch` resolves normally. Without checking `response.ok` (true for statuses 200–299), your app would try to use the server's error reply as data. That's why `getJSON` throws its own error for a bad status.
:::

:::mistake Forgetting to render before the await
If `loadUsers()` sets `state.status = "loading"` but doesn't call `render()` **before** `await api.getUsers()`, the screen doesn't change until the data arrives. On a slow connection, the user stares at a blank or stale page for seconds and wonders if the app is broken. Render the loading state first, then wait.
:::

:::exercise Load the users
The page below uses a **fake API**: `fakeApi.getUsers()` returns a promise that resolves with 3 users after 0.3 seconds — or rejects with `new Error("Server is down")` when `fakeApi.shouldFail` is `true`. `render()` is written for you.

Write `async function loadUsers()` so that it:

1. Sets `state.status` to `"loading"` and calls `render()` straight away.
2. Awaits `fakeApi.getUsers()` and stores the result in `state.users`, then sets `state.status` to `"ready"`.
3. If that fails, stores the error's `message` in `state.error` and sets `state.status` to `"error"`.
4. Calls `render()` at the end.

```html starter
<p id="status"></p>
<ul id="users"></ul>

<script>
  // A pretend API: works offline, answers after 0.3 seconds
  const fakeApi = {
    shouldFail: false,
    getUsers() {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (fakeApi.shouldFail) {
            reject(new Error("Server is down"));
          } else {
            resolve([
              { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" },
              { id: 2, name: "Ervin Howell", email: "Shanna@melissa.tv" },
              { id: 3, name: "Clementine Bauch", email: "Nathan@yesenia.net" },
            ]);
          }
        }, 300);
      });
    },
  };

  const state = { status: "idle", users: [], error: "" };

  function render() {
    const statusEl = document.querySelector("#status");
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
    } else if (state.status === "error") {
      statusEl.textContent = `Couldn't load users: ${state.error}`;
    } else if (state.status === "ready") {
      statusEl.textContent = `${state.users.length} users`;
      for (const user of state.users) {
        const li = document.createElement("li");
        li.textContent = `${user.name} (${user.email})`;
        usersEl.append(li);
      }
    } else {
      statusEl.textContent = "";
    }
  }

  async function loadUsers() {
    // your code here
  }

  loadUsers();
</script>
```

```html solution
<p id="status"></p>
<ul id="users"></ul>

<script>
  // A pretend API: works offline, answers after 0.3 seconds
  const fakeApi = {
    shouldFail: false,
    getUsers() {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (fakeApi.shouldFail) {
            reject(new Error("Server is down"));
          } else {
            resolve([
              { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" },
              { id: 2, name: "Ervin Howell", email: "Shanna@melissa.tv" },
              { id: 3, name: "Clementine Bauch", email: "Nathan@yesenia.net" },
            ]);
          }
        }, 300);
      });
    },
  };

  const state = { status: "idle", users: [], error: "" };

  function render() {
    const statusEl = document.querySelector("#status");
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
    } else if (state.status === "error") {
      statusEl.textContent = `Couldn't load users: ${state.error}`;
    } else if (state.status === "ready") {
      statusEl.textContent = `${state.users.length} users`;
      for (const user of state.users) {
        const li = document.createElement("li");
        li.textContent = `${user.name} (${user.email})`;
        usersEl.append(li);
      }
    } else {
      statusEl.textContent = "";
    }
  }

  async function loadUsers() {
    state.status = "loading";
    render();
    try {
      state.users = await fakeApi.getUsers();
      state.status = "ready";
    } catch (error) {
      state.error = error.message;
      state.status = "error";
    }
    render();
  }

  loadUsers();
</script>
```

```js tests
test("right after loadUsers() starts, status is 'loading' and the page says so", async () => {
  const done = loadUsers();
  expect(state.status).toBe("loading");
  expect(document.querySelector("#status").textContent).toMatch(/loading/i);
  await done;
});
test("after loading, state.users holds the 3 users and status is 'ready'", async () => {
  await loadUsers();
  expect(state.status).toBe("ready");
  expect(state.users).toHaveLength(3);
  expect(state.users[0].name).toBe("Leanne Graham");
});
test("one <li> appears on the page for each user", async () => {
  await loadUsers();
  expect(document.querySelectorAll("#users li").length).toBe(3);
});
test("if the API fails, status becomes 'error' and the message is shown", async () => {
  fakeApi.shouldFail = true;
  await loadUsers();
  fakeApi.shouldFail = false;
  expect(state.status).toBe("error");
  expect(state.error).toBe("Server is down");
  expect(document.querySelector("#status").textContent).toContain("Server is down");
});
```

hint: Begin with `state.status = "loading";` and `render();` — before any `await`.
hint: Wrap the waiting part in `try { state.users = await fakeApi.getUsers(); state.status = "ready"; } catch (error) { ... }`.
hint: In the `catch`: `state.error = error.message;` and `state.status = "error";` — then `render();` after the whole `try/catch`.
:::

## Step 4: Live search

With users loaded, let's add a search box. Here's an important design decision: **do we ask the server again on every keystroke?** No! We already have all the users in `state.users`. Searching is a **view** of that data, like the filters in the to-do list. We keep the search text in state (`state.query`) and filter while rendering:

```js
function getVisibleUsers() {
  const query = state.query.trim().toLowerCase();
  return state.users.filter((user) =>
    user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
  );
}
```

- `toLowerCase()` on **both** sides makes the search case-insensitive: "ERVIN" finds "Ervin".
- `trim()` ignores accidental spaces.
- Any string `.includes("")` is `true`, so an **empty** search returns every user. No special case needed!

The status line also gets smarter: "Showing 2 of 10 users", or a helpful message when nothing matches.

```html run
<style>
  html { background: #eaf1fb; }
  .explorer { max-width: 560px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(30, 58, 138, 0.12); }
  h1 { margin: 0 0 12px; font-size: 1.3rem; color: #1e3a8a; }
  .search { width: 100%; box-sizing: border-box; }
  .status { margin: 8px 0; font-size: 0.9rem; color: #64748b; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .card { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px; text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
  .card small { color: #64748b; overflow-wrap: anywhere; }
</style>

<div class="explorer">
  <h1>👥 User Explorer</h1>
  <input id="search" class="search" type="search" placeholder="Search by name or email…" aria-label="Search users">
  <p id="status" class="status"></p>
  <div id="users" class="grid"></div>
</div>

<script>
  const API_URL = "https://jsonplaceholder.typicode.com";

  async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  }

  const api = { getUsers: () => getJSON(`${API_URL}/users`) };
  const state = { status: "loading", users: [], error: "", query: "" };

  function getVisibleUsers() {
    const query = state.query.trim().toLowerCase();
    return state.users.filter((user) =>
      user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    );
  }

  function createUserCard(user) {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.id = user.id;
    const name = document.createElement("strong");
    name.textContent = user.name;
    const details = document.createElement("small");
    details.textContent = user.email;
    card.append(name, details);
    return card;
  }

  function render() {
    const statusEl = document.querySelector("#status");
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
      return;
    }
    if (state.status === "error") {
      statusEl.textContent = `😕 Couldn't load users. ${state.error}`;
      return;
    }
    const visible = getVisibleUsers();
    statusEl.textContent = visible.length === 0
      ? `No users match "${state.query.trim()}".`
      : `Showing ${visible.length} of ${state.users.length} users`;
    for (const user of visible) {
      usersEl.append(createUserCard(user));
    }
  }

  async function loadUsers() {
    state.status = "loading";
    render();
    try {
      state.users = await api.getUsers();
      state.status = "ready";
    } catch (error) {
      state.error = error.message;
      state.status = "error";
    }
    render();
  }

  document.querySelector("#search").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });

  loadUsers();
</script>
```

Type "clem", then "BIZ" (part of an email), then clear the box. The results change instantly, because nothing has to travel across the internet.

:::quiz
Why does the search filter `state.users` instead of calling the API on every keystroke?

- [ ] Because `fetch` can't be called inside an `input` event listener
- [x] Because the app already has all the users, so filtering them locally is instant, works offline and doesn't load the server
- [ ] Because the API doesn't send email addresses
---
We already downloaded all 10 users. Filtering an array in memory takes microseconds; a network request takes tens or hundreds of milliseconds, and typing "clementine" would send 10 of them. Server-side search makes sense when the data is too big to download (like searching all of YouTube), and then apps usually **debounce** it — wait until the user stops typing before sending a request.
:::

:::exercise Search the users
The users load from a fake API (0.2 seconds). The cards and the "No users found" message are rendered for you. Finish the search:

1. `getVisibleUsers()` — return the users whose **name or email** contains `state.query`, ignoring upper/lower case and ignoring spaces around the search text. An empty search returns everyone.
2. Add an `input` listener on `#search` that stores the box's value in `state.query` and calls `render()`.

Example: searching `"ERVIN"` keeps only Ervin Howell; `"yesenia"` matches Clementine's email `Nathan@yesenia.net`.

```html starter
<input id="search" type="search" placeholder="Search…">
<p id="status"></p>
<div id="users"></div>

<script>
  const fakeApi = {
    getUsers() {
      return new Promise((resolve) => {
        setTimeout(() => resolve([
          { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" },
          { id: 2, name: "Ervin Howell", email: "Shanna@melissa.tv" },
          { id: 3, name: "Clementine Bauch", email: "Nathan@yesenia.net" },
        ]), 200);
      });
    },
  };

  const state = { status: "loading", users: [], query: "" };

  function getVisibleUsers() {
    // 1. your code here
    return state.users;
  }

  function render() {
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    const visible = getVisibleUsers();
    document.querySelector("#status").textContent =
      state.status === "loading" ? "Loading…" : visible.length === 0 ? "No users found." : `${visible.length} users`;
    for (const user of visible) {
      const card = document.createElement("button");
      card.className = "card";
      card.textContent = `${user.name} · ${user.email}`;
      usersEl.append(card);
    }
  }

  async function loadUsers() {
    state.status = "loading";
    render();
    state.users = await fakeApi.getUsers();
    state.status = "ready";
    render();
  }

  // 2. Listen for "input" on #search here

  loadUsers();
</script>
```

```html solution
<input id="search" type="search" placeholder="Search…">
<p id="status"></p>
<div id="users"></div>

<script>
  const fakeApi = {
    getUsers() {
      return new Promise((resolve) => {
        setTimeout(() => resolve([
          { id: 1, name: "Leanne Graham", email: "Sincere@april.biz" },
          { id: 2, name: "Ervin Howell", email: "Shanna@melissa.tv" },
          { id: 3, name: "Clementine Bauch", email: "Nathan@yesenia.net" },
        ]), 200);
      });
    },
  };

  const state = { status: "loading", users: [], query: "" };

  function getVisibleUsers() {
    const query = state.query.trim().toLowerCase();
    return state.users.filter((user) =>
      user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    );
  }

  function render() {
    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    const visible = getVisibleUsers();
    document.querySelector("#status").textContent =
      state.status === "loading" ? "Loading…" : visible.length === 0 ? "No users found." : `${visible.length} users`;
    for (const user of visible) {
      const card = document.createElement("button");
      card.className = "card";
      card.textContent = `${user.name} · ${user.email}`;
      usersEl.append(card);
    }
  }

  async function loadUsers() {
    state.status = "loading";
    render();
    state.users = await fakeApi.getUsers();
    state.status = "ready";
    render();
  }

  document.querySelector("#search").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });

  loadUsers();
</script>
```

```js tests
test("with an empty search, getVisibleUsers() returns all 3 users", async () => {
  await loadUsers();
  state.query = "";
  expect(getVisibleUsers()).toHaveLength(3);
});
test("matches names, ignoring upper/lower case: 'ERVIN' finds Ervin Howell", () => {
  state.query = "ERVIN";
  const visible = getVisibleUsers();
  expect(visible).toHaveLength(1);
  expect(visible[0].name).toBe("Ervin Howell");
});
test("matches emails too: 'yesenia' finds Clementine", () => {
  state.query = "yesenia";
  expect(getVisibleUsers().map((user) => user.id)).toEqual([3]);
});
test("ignores spaces around the search text", () => {
  state.query = "  leanne  ";
  expect(getVisibleUsers()).toHaveLength(1);
});
test("typing in the search box updates state.query and the cards", () => {
  $type("#search", "clem");
  expect(state.query).toBe("clem");
  expect(document.querySelectorAll("#users .card").length).toBe(1);
});
test("a search with no matches shows no cards and the 'No users found' message", () => {
  $type("#search", "zzz");
  expect(document.querySelectorAll("#users .card").length).toBe(0);
  expect(document.querySelector("#status").textContent).toMatch(/no users/i);
});
```

hint: Prepare the search text once: `const query = state.query.trim().toLowerCase();`
hint: Then `return state.users.filter((user) => user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query));`
hint: For the listener: `document.querySelector("#search").addEventListener("input", (event) => { state.query = event.target.value; render(); });`
:::

## Step 5: The details view

Clicking a card opens that user's details and loads their **posts**. Posts are loaded **on demand**: only when someone asks for them, and only for that user. That's how real apps stay fast. Imagine downloading every post of every user up front, in case someone looks!

The state grows three new properties, and `render()` shows either the list or the details depending on `selectedId`:

```js
const state = {
  // …status, users, error, query as before…
  selectedId: null,    // the open user's id, or null for the list view
  posts: [],
  postsStatus: "idle", // "idle" (nothing asked yet) | "loading" | "error" | "ready"
};
```

Notice that the posts get their **own** status. The users loaded fine; the posts might still be loading or might fail. Each async request deserves its own loading / error / ready story.

Opening a user follows the same rhythm as `loadUsers()`, with one extra safety check:

```js
async function openUser(id) {
  state.selectedId = id;
  state.posts = [];
  state.postsStatus = "loading";
  render(); // switch to the details view right away, with "Loading posts…"
  try {
    const posts = await api.getPosts(id);
    if (state.selectedId !== id) {
      return; // the user moved on while we were waiting — ignore this old answer
    }
    state.posts = posts;
    state.postsStatus = "ready";
  } catch (error) {
    if (state.selectedId !== id) {
      return;
    }
    state.postsStatus = "error";
  }
  render();
}

function closeUser() {
  state.selectedId = null;
  render();
}
```

Clicks on the cards use **event delegation** on the grid (the cards are re-created on every render), and `Number(card.dataset.id)` turns the id back into a number. You can try all of this in the finished app below.

:::quiz
Imagine `openUser` **without** the `if (state.selectedId !== id)` check. You click Leanne, immediately click **Back**, then click Ervin. Ervin's posts arrive first; Leanne's (slower) posts arrive a moment later. What does the screen end up showing?

- [ ] Ervin's posts, because his request was the newest
- [x] Leanne's posts under Ervin's name
- [ ] An error, because two requests can't run at the same time
---
Both requests run at the same time, and they can finish in **any** order. Without the check, whichever answer arrives *last* wins — here, Leanne's posts overwrite Ervin's. This bug is called a **race condition**. The check compares the id we asked for with the id that's open *now*, and throws away answers nobody is waiting for anymore.
:::

:::exercise Open a user's details
The list of users is loaded and rendered as `.card` buttons, each with a `data-id`. The details view and the **Back** button are done. Write the code that opens a user:

1. `async function openUser(id)` — set `state.selectedId` to `id`, `state.posts` to `[]` and `state.postsStatus` to `"loading"`, then `render()`. Then await `fakeApi.getPosts(id)`, store the result in `state.posts`, set `state.postsStatus` to `"ready"` and `render()` again.
2. **One** click listener on `#users` that finds the clicked `.card` and calls `openUser` with its `data-id` **as a number**.

```html starter
<div id="list-view">
  <div id="users"></div>
</div>
<section id="details" hidden>
  <button id="back">← All users</button>
  <h3 id="details-name"></h3>
  <p id="posts-status"></p>
  <ul id="posts"></ul>
</section>

<script>
  const fakePosts = [
    { userId: 1, id: 1, title: "Hello from Leanne" },
    { userId: 1, id: 2, title: "Leanne's second post" },
    { userId: 2, id: 3, title: "Ervin says hi" },
  ];
  const fakeApi = {
    getUsers() {
      return new Promise((resolve) => {
        setTimeout(() => resolve([
          { id: 1, name: "Leanne Graham" },
          { id: 2, name: "Ervin Howell" },
        ]), 200);
      });
    },
    getPosts(userId) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(fakePosts.filter((post) => post.userId === userId)), 300);
      });
    },
  };

  const state = { users: [], selectedId: null, posts: [], postsStatus: "idle" };

  function render() {
    const inDetails = state.selectedId !== null;
    document.querySelector("#list-view").hidden = inDetails;
    document.querySelector("#details").hidden = !inDetails;

    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    for (const user of state.users) {
      const card = document.createElement("button");
      card.className = "card";
      card.dataset.id = user.id;
      card.textContent = user.name;
      usersEl.append(card);
    }

    if (inDetails) {
      const user = state.users.find((item) => item.id === state.selectedId);
      document.querySelector("#details-name").textContent = user ? user.name : "";
      document.querySelector("#posts-status").textContent =
        state.postsStatus === "loading" ? "Loading posts…" : `${state.posts.length} posts`;
      const postsEl = document.querySelector("#posts");
      postsEl.innerHTML = "";
      for (const post of state.posts) {
        const li = document.createElement("li");
        li.textContent = post.title;
        postsEl.append(li);
      }
    }
  }

  async function loadUsers() {
    state.users = await fakeApi.getUsers();
    render();
  }

  async function openUser(id) {
    // 1. your code here
  }

  function closeUser() {
    state.selectedId = null;
    render();
  }

  // 2. One click listener on #users here

  document.querySelector("#back").addEventListener("click", closeUser);
  loadUsers();
</script>
```

```html solution
<div id="list-view">
  <div id="users"></div>
</div>
<section id="details" hidden>
  <button id="back">← All users</button>
  <h3 id="details-name"></h3>
  <p id="posts-status"></p>
  <ul id="posts"></ul>
</section>

<script>
  const fakePosts = [
    { userId: 1, id: 1, title: "Hello from Leanne" },
    { userId: 1, id: 2, title: "Leanne's second post" },
    { userId: 2, id: 3, title: "Ervin says hi" },
  ];
  const fakeApi = {
    getUsers() {
      return new Promise((resolve) => {
        setTimeout(() => resolve([
          { id: 1, name: "Leanne Graham" },
          { id: 2, name: "Ervin Howell" },
        ]), 200);
      });
    },
    getPosts(userId) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(fakePosts.filter((post) => post.userId === userId)), 300);
      });
    },
  };

  const state = { users: [], selectedId: null, posts: [], postsStatus: "idle" };

  function render() {
    const inDetails = state.selectedId !== null;
    document.querySelector("#list-view").hidden = inDetails;
    document.querySelector("#details").hidden = !inDetails;

    const usersEl = document.querySelector("#users");
    usersEl.innerHTML = "";
    for (const user of state.users) {
      const card = document.createElement("button");
      card.className = "card";
      card.dataset.id = user.id;
      card.textContent = user.name;
      usersEl.append(card);
    }

    if (inDetails) {
      const user = state.users.find((item) => item.id === state.selectedId);
      document.querySelector("#details-name").textContent = user ? user.name : "";
      document.querySelector("#posts-status").textContent =
        state.postsStatus === "loading" ? "Loading posts…" : `${state.posts.length} posts`;
      const postsEl = document.querySelector("#posts");
      postsEl.innerHTML = "";
      for (const post of state.posts) {
        const li = document.createElement("li");
        li.textContent = post.title;
        postsEl.append(li);
      }
    }
  }

  async function loadUsers() {
    state.users = await fakeApi.getUsers();
    render();
  }

  async function openUser(id) {
    state.selectedId = id;
    state.posts = [];
    state.postsStatus = "loading";
    render();
    state.posts = await fakeApi.getPosts(id);
    state.postsStatus = "ready";
    render();
  }

  function closeUser() {
    state.selectedId = null;
    render();
  }

  document.querySelector("#users").addEventListener("click", (event) => {
    const card = event.target.closest(".card");
    if (card) {
      openUser(Number(card.dataset.id));
    }
  });

  document.querySelector("#back").addEventListener("click", closeUser);
  loadUsers();
</script>
```

```js tests
test("clicking Ervin's card opens his details (selectedId is the number 2)", async () => {
  await loadUsers();
  $click('#users .card[data-id="2"]');
  expect(state.selectedId).toBe(2);
  expect(document.querySelector("#details").hidden).toBe(false);
  expect(document.querySelector("#list-view").hidden).toBe(true);
});
test("while the posts load, the details say 'Loading posts…'", () => {
  expect(state.postsStatus).toBe("loading");
  expect(document.querySelector("#posts-status").textContent).toMatch(/loading/i);
});
test("then Ervin's posts appear", async () => {
  await $wait(600);
  expect(state.postsStatus).toBe("ready");
  expect(state.posts.map((post) => post.title)).toEqual(["Ervin says hi"]);
  expect(document.querySelectorAll("#posts li").length).toBe(1);
});
test("openUser(1) loads Leanne's two posts", async () => {
  await openUser(1);
  expect(state.selectedId).toBe(1);
  expect(state.posts).toHaveLength(2);
  expect(document.querySelectorAll("#posts li").length).toBe(2);
});
test("the Back button returns to the list", () => {
  $click("#back");
  expect(state.selectedId).toBeNull();
  expect(document.querySelector("#details").hidden).toBe(true);
});
```

hint: Set the three properties and call `render()` **before** you `await`, so the loading message shows straight away.
hint: `state.posts = await fakeApi.getPosts(id);` then `state.postsStatus = "ready";` and `render();`.
hint: For the listener: `const card = event.target.closest(".card");` and `openUser(Number(card.dataset.id));` — `fakeApi.getPosts` compares ids with `===`, so a string id finds no posts.
:::

## The finished app

Here's the complete User Explorer: real data, a spinner, friendly errors with **Try again**, avatars, live search, and a details view with on-demand posts and race-condition protection. Click around, search, open a few users and go back.

```html run
<style>
  html { background: #eaf1fb; }
  .explorer { max-width: 560px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(30, 58, 138, 0.12); }
  h1 { margin: 0 0 12px; font-size: 1.3rem; color: #1e3a8a; }
  h2 { margin: 4px 0; font-size: 1.2rem; color: #1e3a8a; }
  h3 { margin: 14px 0 0; font-size: 1rem; }
  .search { width: 100%; box-sizing: border-box; }
  .status { margin: 8px 0; font-size: 0.9rem; color: #64748b; }
  .status.loading::before { content: ""; display: inline-block; width: 12px; height: 12px; margin-right: 8px; vertical-align: -1px; border: 2px solid #bfdbfe; border-top-color: #2563eb; border-radius: 50%; animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .card { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px; text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
  .card:hover { background: #eff6ff; border-color: #2563eb; }
  .card small, .muted { color: #64748b; overflow-wrap: anywhere; }
  .avatar { display: grid; place-items: center; width: 34px; height: 34px; margin-bottom: 6px; color: white; font-size: 0.8rem; font-weight: 700; border-radius: 50%; }
  .back { padding: 0; color: #2563eb; background: none; border: none; }
  .back:hover { background: none; text-decoration: underline; }
  .posts { max-height: 240px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
  .posts li { padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
  .posts p { margin: 4px 0 0; font-size: 0.85rem; color: #64748b; }
</style>

<div class="explorer">
  <div id="list-view">
    <h1>👥 User Explorer</h1>
    <input id="search" class="search" type="search" placeholder="Search by name or email…" aria-label="Search users">
    <p id="status" class="status" aria-live="polite"></p>
    <button id="retry" hidden>Try again</button>
    <div id="users" class="grid"></div>
  </div>

  <section id="details" hidden>
    <button id="back" class="back">← All users</button>
    <h2 id="details-name"></h2>
    <p id="details-info" class="muted"></p>
    <h3>Posts</h3>
    <p id="posts-status" class="status"></p>
    <ul id="posts" class="posts"></ul>
  </section>
</div>

<script>
  // ---- API layer: the only code that knows about URLs ----
  const API_URL = "https://jsonplaceholder.typicode.com";

  async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  }

  const api = {
    getUsers: () => getJSON(`${API_URL}/users`),
    getPosts: (userId) => getJSON(`${API_URL}/posts?userId=${userId}`),
  };

  // ---- Elements ----
  const searchInput = document.querySelector("#search");
  const statusEl = document.querySelector("#status");
  const retryBtn = document.querySelector("#retry");
  const usersEl = document.querySelector("#users");

  // ---- State ----
  const state = {
    status: "loading", // "loading" | "error" | "ready"
    users: [],
    error: "",
    query: "",
    selectedId: null, // the open user's id, or null for the list view
    posts: [],
    postsStatus: "idle", // "idle" | "loading" | "error" | "ready"
  };

  // ---- Helpers ----
  function getVisibleUsers() {
    const query = state.query.trim().toLowerCase();
    return state.users.filter((user) =>
      user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
    );
  }

  function getInitials(name) {
    return name.split(" ").map((word) => word[0]).join("").slice(0, 2);
  }

  // ---- Render ----
  function createUserCard(user) {
    const card = document.createElement("button");
    card.className = "card";
    card.dataset.id = user.id;
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = getInitials(user.name);
    avatar.style.background = `hsl(${(user.id * 47) % 360}, 60%, 50%)`;
    const name = document.createElement("strong");
    name.textContent = user.name;
    const details = document.createElement("small");
    details.textContent = `${user.email} · ${user.company.name}`;
    card.append(avatar, name, details);
    return card;
  }

  function renderList() {
    statusEl.classList.toggle("loading", state.status === "loading");
    retryBtn.hidden = state.status !== "error";
    usersEl.innerHTML = "";
    if (state.status === "loading") {
      statusEl.textContent = "Loading users…";
      return;
    }
    if (state.status === "error") {
      statusEl.textContent = `😕 Couldn't load users. ${state.error}`;
      return;
    }
    const visible = getVisibleUsers();
    statusEl.textContent = visible.length === 0
      ? `No users match "${state.query.trim()}".`
      : `Showing ${visible.length} of ${state.users.length} users`;
    for (const user of visible) {
      usersEl.append(createUserCard(user));
    }
  }

  function renderDetails() {
    const user = state.users.find((item) => item.id === state.selectedId);
    document.querySelector("#details-name").textContent = user.name;
    document.querySelector("#details-info").textContent = `${user.email} · ${user.phone} · ${user.address.city}`;

    const postsStatusEl = document.querySelector("#posts-status");
    const postsEl = document.querySelector("#posts");
    postsStatusEl.classList.toggle("loading", state.postsStatus === "loading");
    postsEl.innerHTML = "";
    if (state.postsStatus === "loading") {
      postsStatusEl.textContent = "Loading posts…";
      return;
    }
    if (state.postsStatus === "error") {
      postsStatusEl.textContent = "😕 Couldn't load the posts. Go back and try again.";
      return;
    }
    postsStatusEl.textContent = `${state.posts.length} posts`;
    for (const post of state.posts) {
      const li = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = post.title;
      const body = document.createElement("p");
      body.textContent = post.body;
      li.append(title, body);
      postsEl.append(li);
    }
  }

  function render() {
    const inDetails = state.selectedId !== null;
    document.querySelector("#list-view").hidden = inDetails;
    document.querySelector("#details").hidden = !inDetails;
    if (inDetails) {
      renderDetails();
    } else {
      renderList();
    }
  }

  // ---- Actions ----
  async function loadUsers() {
    state.status = "loading";
    render();
    try {
      state.users = await api.getUsers();
      state.status = "ready";
    } catch (error) {
      state.error = error.message;
      state.status = "error";
    }
    render();
  }

  async function openUser(id) {
    state.selectedId = id;
    state.posts = [];
    state.postsStatus = "loading";
    render();
    try {
      const posts = await api.getPosts(id);
      if (state.selectedId !== id) {
        return; // the user moved on while we were waiting
      }
      state.posts = posts;
      state.postsStatus = "ready";
    } catch (error) {
      if (state.selectedId !== id) {
        return;
      }
      state.postsStatus = "error";
    }
    render();
  }

  function closeUser() {
    state.selectedId = null;
    render();
  }

  // ---- Events ----
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    render();
  });

  usersEl.addEventListener("click", (event) => {
    const card = event.target.closest(".card");
    if (card) {
      openUser(Number(card.dataset.id));
    }
  });

  document.querySelector("#back").addEventListener("click", closeUser);
  retryBtn.addEventListener("click", loadUsers);

  loadUsers();
</script>
```

Look back at the shape of this code: **API layer → elements → state → helpers → render → actions → events**. It's the same skeleton as the click counter from the start of this module, only with more of each part. That's the real lesson of these five projects: once you know the shape, bigger apps are mostly *more of the same*.

:::deep Going further with requests
- **Cancelling requests:** instead of ignoring old answers, you can cancel the request itself with an `AbortController`. Search MDN for "AbortController" when you're ready.
- **Caching:** opening the same user twice downloads their posts twice. A `Map` from user id to posts (checked before fetching) would make the second visit instant.
- **Loading in parallel:** if a page needs users *and* posts *and* comments, `Promise.all` loads them at the same time instead of one after another.
:::

### Make it your own

- **Remember the last search:** save `state.query` in `localStorage` and put it back into the search box on load.
- **Sort:** add a `<select>` to sort the cards by name or by company, using `toSorted` and `localeCompare` inside `getVisibleUsers()`.
- **Cache posts:** keep a `Map` of posts you've already loaded, so opening a user a second time needs no request.
- **More data:** each post has comments at `/comments?postId=1`. Let users click a post to load and show its comments, with its own loading state.
- **Another API:** swap in a different free API — for example the Open-Meteo weather API or the Open Library books API — and adapt `getJSON`, the state and the cards.

:::try
Show each user's city on their card: in `createUserCard`, add `user.address.city` to the `details` text and run. Now search for a city like "Gwenborough" — nothing matches! That's because *showing* and *filtering* are separate jobs. Add a city check to `getVisibleUsers()` too, and the search works.
:::

## Recap

You built an app that talks to a real server, stays friendly while waiting, recovers from failures, and loads more data only when it's needed. You've also finished the projects module — five complete apps, all built on one pattern. 🎉

:::summary
- Data from an API arrives later and can fail, so give it a **status** in state: `"loading"`, `"error"` or `"ready"`. One status value can't be in two states at once, unlike separate booleans.
- An async action follows a rhythm: set `"loading"` and `render()` **before** awaiting, then set `"ready"` (with the data) or `"error"` (with the message) in `try/catch`, then `render()` again.
- `fetch` only rejects when the request can't be made. Check `response.ok` and throw your own error for statuses like 404 or 500.
- Keep URLs in a small **API layer** (`getJSON`, `api.getUsers()`), so the rest of the app doesn't care where data comes from — and can use a **fake API** in tests.
- Filter data you already have (like a search box) locally inside `render()`. Don't send a request on every keystroke.
- Load extra data **on demand** (like a user's posts) and give each request its own status.
- When answers can arrive in any order, check that the answer still matters (`if (state.selectedId !== id) return;`) to avoid **race conditions**.
- Put data from an API on the page with `textContent`, and use event delegation for cards that are re-created on every render.
:::

:::glossary
- **Endpoint**: One specific address of an API that returns one kind of data, like `/users` or `/posts?userId=1`.
- **Loading state**: What an app shows while it waits for data, such as a spinner or a "Loading…" message.
- **Mocking**: Replacing a real service (like an API) with a fake one that behaves the same way, so code can be tested quickly, offline and predictably.
- **Race condition**: A bug where the result depends on which of several slow operations finishes first.
- **On-demand loading**: Fetching data only when the user actually asks for it, instead of everything up front.
:::

Next up: [Warm-up Challenges](lesson:challenges-warmup) — time to sharpen your problem-solving skills with a series of bite-sized coding challenges.
