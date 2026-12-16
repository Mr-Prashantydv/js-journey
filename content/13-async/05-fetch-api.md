---
id: fetch-api
title: Fetching Data from the Internet
subtitle: Talking to real servers with fetch
minutes: 30
---

Open a weather app, and within a second it shows the temperature for your city. That number came from a **server** — a computer that might be on the other side of the world. Instagram posts, Spotify playlists and Google Maps directions all travel the same way. In this lesson you'll load **real data** from a real server with `fetch`, using everything you've learned about promises and `async/await`.

:::warning You need an internet connection
The examples in this lesson download real data, so they only work when you're online. If you're offline, they'll fail with a network error — that's expected. The practice exercises use a pretend server, so they work anywhere.
:::

:::goals
- Understand the basics of HTTP: requests, responses, methods and status codes
- Load JSON data from a server with `fetch` and `response.json()`
- Check `response.ok` and handle network errors properly
- Send data to a server with a POST request
- Show loading, success and error states
:::

## How apps talk to servers

Two kinds of computers take part in every exchange:

- The **client**: the app that asks for data — your browser, or an app on your phone.
- The **server**: a computer that stores data and answers questions about it.

They talk using **HTTP**, a set of rules for sending messages over the internet. Every conversation is **one request** and **one response**:

```text
  Your app (client)                              Server
        │                                           │
        │  ──── request: GET /users/1 ───────────►  │
        │                                           │  (looks up user 1)
        │  ◄─── response: 200 OK + the data ─────── │
        │                                           │
```

:::analogy Ordering at a restaurant
The server's **API** is like a restaurant **menu**: a list of things you're allowed to ask for. Your **request** is your order slip — *what* you want and *what to do* ("bring me the soup", "here's a new recipe for you"). The kitchen sends back a tray: a note on top saying how it went ("Here you go!" or "Sorry, we don't have that") — that's the **status code** — and the food itself, which is the data.
:::

Every request goes to a **URL** (a web address). Let's take one apart:

| Part | Example | Meaning |
| --- | --- | --- |
| Protocol | `https://` | How to talk (secure HTTP) |
| Domain | `jsonplaceholder.typicode.com` | Which server |
| Path | `/posts` | Which thing on that server |
| Query string | `?userId=1` | Extra options, like filters, search words or page numbers |

:::realworld
Open your browser's DevTools (<kbd>F12</kbd>), click the **Network** tab, and reload a site like YouTube. You'll see dozens of requests fly by — many of them returning JSON. Every like, search, and scroll to "load more" is another HTTP request.
:::

## Methods and status codes

Besides the URL, every request has a **method** — the kind of action you want:

| Method | Used to... | Real-life example |
| --- | --- | --- |
| `GET` | read data (the default) | load your feed |
| `POST` | create something new | publish a post |
| `PUT` / `PATCH` | change something | edit your profile |
| `DELETE` | remove something | delete a comment |

And every response comes with a **status code**, a number that says how it went:

| Code | Name | Meaning |
| --- | --- | --- |
| `200` | OK | Everything worked. |
| `201` | Created | Something new was created (after a POST). |
| `400` | Bad Request | The request was wrong, e.g. some info was missing. |
| `401` | Unauthorized | You need to log in first. |
| `404` | Not Found | That thing doesn't exist. |
| `500` | Internal Server Error | The server broke while handling the request. |

The quick rule: **2xx** means success, **4xx** means the *client* made a mistake, **5xx** means the *server* has a problem. The data itself usually travels as **JSON** text — you already know how to read that from the [JSON lesson](lesson:json).

:::quiz
Your app asks a server for a user that doesn't exist. Which status code do you expect in the response?

- [ ] 200
- [ ] 201
- [x] 404
- [ ] 500
---
`404 Not Found` means "the server understood you, but that thing doesn't exist". `500` would mean the server itself broke, and `200`/`201` mean success.
:::

## Your first fetch

We'll practice with **JSONPlaceholder**, a free fake API made for learning. It has pretend users, posts and to-do items. Here's how to load user number 1:

```js run
const response = await fetch("https://jsonplaceholder.typicode.com/users/1");
const user = await response.json();

console.log(user.name); // Leanne Graham
console.log(user.email); // Sincere@april.biz
console.log(user.address.city); // Gwenborough
```

You just downloaded data from the internet! 🎉 Notice that there are **two** `await`s:

1. `fetch(url)` returns a promise that fulfills with a **Response** object as soon as the server *starts* answering. At that point you know the status code, but the data may still be downloading.
2. `response.json()` reads the rest of the data and turns the JSON text into JavaScript objects. That takes time too, so it returns **another promise**.

It's like a parcel delivery: first the box arrives at your door, and you can read the label right away (the status). Then you still have to open it and unpack what's inside (`.json()`).

Here's what else a Response can tell you:

```js run
const response = await fetch("https://jsonplaceholder.typicode.com/todos/1");
console.log(response.status); // 200
console.log(response.ok); // true

const todo = await response.json();
console.log(todo); // { userId: 1, id: 1, title: "delectus aut autem", completed: false }
```

| Property / method | What it gives you |
| --- | --- |
| `response.status` | The status code, like `200` or `404`. |
| `response.ok` | `true` when the status is in the 200–299 range (success). |
| `response.json()` | A promise of the body, parsed from JSON into objects and arrays. |
| `response.text()` | A promise of the body as plain text. |

In a regular script (outside this app's editors), you'd put the `await`s inside an async function — and you can always use `.then` instead:

```js
async function loadUser(id) {
  const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
  return response.json();
}

// The same thing with .then:
fetch("https://jsonplaceholder.typicode.com/users/1")
  .then((response) => response.json())
  .then((user) => console.log(user.name));
```

:::quiz
What does `await fetch(url)` give you?

- [ ] The data, already turned into a JavaScript object
- [x] A Response object — you still need `await response.json()` to get the data
- [ ] The JSON text as a string
- [ ] `true` or `false`, depending on whether it worked
---
`fetch` fulfills with a **Response** as soon as the server starts answering. The body is read separately with `response.json()` (or `response.text()`), which returns another promise.
:::

## Working with real data

Data from an API is plain JavaScript once it's parsed — so all your array and object skills apply. Let's load the whole list of users:

```js run
const response = await fetch("https://jsonplaceholder.typicode.com/users");
const users = await response.json();

console.log(users.length); // 10

const names = users.map((user) => user.name);
console.log(names.slice(0, 3)); // ["Leanne Graham", "Ervin Howell", "Clementine Bauch"]
```

Many APIs let you **filter** with a query string. Here we ask only for the to-dos of user 1, then count the finished ones:

```js run
async function getTodos(userId) {
  const response = await fetch(`https://jsonplaceholder.typicode.com/todos?userId=${userId}`);
  return response.json();
}

const todos = await getTodos(1);
const done = todos.filter((todo) => todo.completed);
console.log(`User 1 finished ${done.length} of ${todos.length} tasks`); // User 1 finished 11 of 20 tasks
```

:::try
Change `userId=1` to `userId=3`, or swap the URL for `https://jsonplaceholder.typicode.com/posts/1/comments` and log how many comments post 1 has.
:::

`getTodos` returns `response.json()` — a promise — so whoever calls `getTodos` awaits the final data. This "small function per request" style keeps big apps tidy.

:::tip Look before you code
When you use a new API, start with `console.log(data)` and study its **shape**: is it an array or an object? What are the property names? Most API bugs come from guessing a property name wrong (`user.fullName` when it's really `user.name`).
:::

## When things go wrong

There are **two** very different ways a request can fail:

1. **Network failure** — no internet, the domain doesn't exist, the server can't be reached. There's **no answer at all**, so `fetch` **rejects**.
2. **HTTP error** — the server *did* answer, but with an error status like `404` or `500`. That's still an answer, so `fetch` **fulfills**!

That second one surprises a lot of people. Watch:

```js run
const response = await fetch("https://jsonplaceholder.typicode.com/users/999");
console.log(response.status); // 404
console.log(response.ok); // false
```

No error was thrown. So it's **your job** to check `response.ok` and throw an error yourself. A small helper does that for every request:

```js run
async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

try {
  const user = await getJson("https://jsonplaceholder.typicode.com/users/999");
  console.log(user.name);
} catch (error) {
  console.log("😢", error.message); // 😢 Request failed with status 404
}
```

And here's a network failure. The `.invalid` domain ending is reserved, so this address can never exist:

```js run
try {
  await fetch("https://this-site-does-not-exist.invalid/data");
} catch (error) {
  console.log(error.name); // TypeError
  console.log(error.message); // Failed to fetch
}
```

(The exact message depends on the browser: Chrome says "Failed to fetch", Firefox and Safari use slightly different words.)

:::mistake Trusting fetch to catch everything
```js
try {
  const response = await fetch(url);
  const user = await response.json(); // ❌ a 404 sails straight through here
  showUser(user);
} catch (error) {
  showError(error);
}
```

A `404` or `500` doesn't make `fetch` reject, so it doesn't jump to the `catch`. Your code carries on and calls `showUser` with the error's data instead of a user — or, if the error page isn't JSON, `response.json()` fails with a confusing message that hides the real problem. Always check `if (!response.ok)` and `throw` — like the `getJson` helper above.
:::

:::quiz
Which of these make `fetch` **reject**? (Select all that apply.)

- [ ] The server answers with status `404`
- [x] There's no internet connection
- [ ] The server answers with status `500`
- [x] The domain name doesn't exist
---
`fetch` only rejects when it gets **no answer at all** — like no internet or an unknown domain. A `404` or `500` is still an answer from the server, so `fetch` fulfills, and you must check `response.ok` yourself.
:::

## Sending data with POST

So far we've only *read* data with `GET`. To **create** something — publish a post, send a message, place an order — you use `POST` and send the data in the request's **body**. You do that with a second argument to `fetch`, an options object:

```js run
const newPost = {
  title: "Hello world",
  body: "My first post!",
  userId: 1,
};

const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(newPost),
});

console.log(response.status); // 201
const savedPost = await response.json();
console.log(savedPost); // { title: "Hello world", body: "My first post!", userId: 1, id: 101 }
```

| Option | What it means |
| --- | --- |
| `method: "POST"` | What to do. Without it, `fetch` uses `GET`. |
| `headers` | Extra information about the request. `"Content-Type": "application/json"` tells the server "the body is JSON". |
| `body` | The data you're sending. `fetch` won't turn an object into JSON for you, so turn it into JSON **text** with `JSON.stringify`. |

The server answered `201 Created` and sent the post back with a new `id`. (JSONPlaceholder only *pretends* to save it — a real server would store it in a database.) Updating and deleting look the same, with `method: "PUT"`, `"PATCH"` or `"DELETE"`.

:::warning Never put secrets in front-end code
Many APIs need a **key** or a **login token**, usually sent in a header like `Authorization`. Anything in your page's JavaScript can be read by anyone with DevTools — so secret keys belong on your own server, never in browser code.
:::

:::quiz
What's wrong with this request?

```js
fetch("https://example.com/api/posts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: newPost,
});
```

- [x] `body` can't be a plain object — it should be `JSON.stringify(newPost)`
- [ ] POST requests can't have headers
- [ ] The method should be `"GET"` to send data
- [ ] Nothing, it's correct
---
`fetch` doesn't turn objects into JSON for you. Passing the object directly would send the useless text `"[object Object]"`. Use `JSON.stringify(newPost)` to turn it into proper JSON text.
:::

## Loading, success and error states

Requests take time and can fail, so a good app always shows the user **what's going on**:

| State | What the user sees |
| --- | --- |
| ⏳ Loading | A spinner, or grey "skeleton" boxes where content will appear |
| ✅ Success | The data |
| 📭 Empty | A friendly "nothing here yet" message, when the list is empty |
| ❌ Error | A friendly message, often with a "Try again" button |

Here's the pattern, using `try/catch/finally`:

```js run
async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

async function showPosts(userId) {
  console.log(`⏳ Loading posts for user ${userId}...`);
  try {
    const posts = await getJson(`https://jsonplaceholder.typicode.com/posts?userId=${userId}`);
    if (posts.length === 0) {
      console.log("📭 This user hasn't posted anything yet.");
      return;
    }
    console.log(`✅ Found ${posts.length} posts. The first one is: "${posts[0].title}"`);
  } catch (error) {
    console.log("❌ Sorry, we couldn't load the posts:", error.message);
  } finally {
    console.log("(spinner hidden)");
  }
}

await showPosts(1);
await showPosts(999);
```

Notice that `finally` runs even after the `return` inside `try` — so the spinner is **always** hidden, whatever happened.

You see this pattern in real apps every day. YouTube and Facebook show grey placeholder boxes while your feed loads. Gmail shows "Loading…" and, if your connection drops, offers to try again. Behind each of those is code shaped like `showPosts` above. In the [API Explorer project](lesson:project-api-explorer) later in the course, you'll build a whole page like this.

### About the practice exercises

Network requests in exercises would be fragile: they'd fail whenever you're offline or the server is slow. So the exercises use `fakeFetch(url)` — a pretend server that behaves like `fetch`. It returns a promise of a response with `ok`, `status` and a `json()` method, exactly the parts you've used in this lesson. Code that works with `fakeFetch` works with the real `fetch` too.

## Practice time

:::exercise Where does the user live?
Write the async function `getCity(userId)`. It should:

1. `await` a call to `fakeFetch` with the URL `/users/<userId>` (for example `/users/1`),
2. read the data with `.json()`,
3. return the user's `city`.

Example: `await getCity(1)` → `"Lisbon"`

```js starter
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function getCity(userId) {
  // your code here
}
```

```js solution
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function getCity(userId) {
  const response = await fakeFetch(`/users/${userId}`);
  const user = await response.json();
  return user.city;
}
```

```js tests
test("getCity(1) gives 'Lisbon'", async () => {
  await expect(getCity(1)).resolves.toBe("Lisbon");
});
test("getCity(2) gives 'Oslo'", async () => {
  await expect(getCity(2)).resolves.toBe("Oslo");
});
test("awaits fakeFetch and reads the data with .json()", () => {
  expect($code).toMatch(/await\s+fakeFetch\s*\(/);
  expect($code).toMatch(/\.json\(\)/);
});
```

hint: Build the URL with a template literal: `` fakeFetch(`/users/${userId}`) `` — and `await` it to get the response.
hint: Then `const user = await response.json();`
hint: Finally, `return user.city;`
:::

:::exercise Check response.ok
Write the async function `getJson(url)` — the helper every real app needs:

- Call `fakeFetch(url)`.
- If `response.ok` is `false`, **throw** `new Error("Request failed: <status>")`, for example `"Request failed: 404"`.
- Otherwise, return the parsed data from `response.json()`.

Examples: `await getJson("/users/1")` → `{ id: 1, name: "Maya", city: "Lisbon" }`; `getJson("/users/99")` → rejects with `"Request failed: 404"`.

```js starter
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function getJson(url) {
  // your code here
}
```

```js solution
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function getJson(url) {
  const response = await fakeFetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}
```

```js tests
test("getJson('/users/1') gives Maya's data", async () => {
  await expect(getJson("/users/1")).resolves.toEqual({ id: 1, name: "Maya", city: "Lisbon" });
});
test("getJson('/users/2') gives Leo's data", async () => {
  await expect(getJson("/users/2")).resolves.toEqual({ id: 2, name: "Leo", city: "Oslo" });
});
test("getJson('/users/99') rejects with 'Request failed: 404'", async () => {
  await expect(getJson("/users/99")).rejects.toThrow("Request failed: 404");
});
test("the rejection is a real Error object", async () => {
  await expect(getJson("/nope")).rejects.toBeInstanceOf(Error);
});
```

hint: Start with `const response = await fakeFetch(url);`
hint: Check `if (!response.ok) { throw new Error(...); }` — use `response.status` in a template literal for the message.
hint: After the check, `return response.json();`
:::

:::exercise Loading states
Write the async function `showUser(userId)` that shows the user what's happening, by printing:

1. `"Loading..."` — right away, before the request.
2. Then, on success: `"Hello, <name> from <city>!"`
3. Or, if the response is not ok (or anything else fails): `"Something went wrong"`
4. And always, at the very end: `"Done"`

Use the URL `/users/<userId>`, and `try/catch/finally`.

Example: `await showUser(1)` prints `Loading...`, `Hello, Maya from Lisbon!`, `Done`.

```js starter
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function showUser(userId) {
  // your code here
}
```

```js solution
// A pretend server, so this exercise works offline.
// fakeFetch(url) works like fetch(url): it returns a promise of a response.
const fakeServer = {
  "/users/1": { id: 1, name: "Maya", city: "Lisbon" },
  "/users/2": { id: 2, name: "Leo", city: "Oslo" },
};

function fakeFetch(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = fakeServer[url];
      resolve({
        ok: data !== undefined,
        status: data !== undefined ? 200 : 404,
        json: () => Promise.resolve(data ?? { error: "Not found" }),
      });
    }, 50);
  });
}

async function showUser(userId) {
  console.log("Loading...");
  try {
    const response = await fakeFetch(`/users/${userId}`);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    const user = await response.json();
    console.log(`Hello, ${user.name} from ${user.city}!`);
  } catch (error) {
    console.log("Something went wrong");
  } finally {
    console.log("Done");
  }
}
```

```js tests
test("showUser(1) prints Loading..., Hello, Maya from Lisbon!, Done", async () => {
  const before = $logs.length;
  await showUser(1);
  expect($logs.slice(before)).toEqual(["Loading...", "Hello, Maya from Lisbon!", "Done"]);
});
test("showUser(99) prints Loading..., Something went wrong, Done", async () => {
  const before = $logs.length;
  await showUser(99);
  expect($logs.slice(before)).toEqual(["Loading...", "Something went wrong", "Done"]);
});
test("prints 'Loading...' right away, before the data arrives", async () => {
  const before = $logs.length;
  const finished = showUser(2);
  expect($logs.slice(before)).toEqual(["Loading..."]);
  await finished;
  expect($logs.slice(before)).toEqual(["Loading...", "Hello, Leo from Oslo!", "Done"]);
});
```

hint: The first line of the function is `console.log("Loading...");` — before any `await`.
hint: Inside `try`: await `fakeFetch`, then `if (!response.ok)` throw an error, then await `.json()` and print the greeting.
hint: Print `"Something went wrong"` in `catch (error) { ... }` and `"Done"` in `finally { ... }`.
:::

## Recap

:::summary
- Apps talk to servers with **HTTP**: the client sends a **request** (method + URL + sometimes a body), and the server sends back a **response** (status code + body).
- Methods: `GET` reads, `POST` creates, `PUT`/`PATCH` update, `DELETE` removes. Status codes: **2xx** success, **4xx** client mistake, **5xx** server problem.
- Load JSON with two awaits: `const response = await fetch(url);` then `const data = await response.json();`
- `fetch` only rejects on **network failures**. For HTTP errors like `404` it still fulfills — always check `response.ok` and throw.
- Send JSON with `fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })`.
- Good apps show **loading**, **success**, **empty** and **error** states — `try/catch/finally` fits this perfectly.
- The real `fetch` needs an internet connection; never put secret API keys in browser code.
:::

:::glossary
- **HTTP**: The set of rules browsers and servers use to send requests and responses to each other.
- **Request**: A message from a client asking a server for something. It has a method, a URL, and sometimes a body.
- **Response**: A server's answer to a request: a status code, headers, and a body (often JSON).
- **Status code**: A number in a response that says how the request went, like `200` (OK) or `404` (Not Found).
- **Header**: An extra piece of information sent along with a request or response, such as `Content-Type`.
:::

Next up: [Running promises together](lesson:promise-combinators) — load lots of things at once with `Promise.all` and friends.
