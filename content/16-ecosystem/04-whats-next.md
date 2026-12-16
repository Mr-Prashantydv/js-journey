---
id: whats-next
title: Where to Go From Here
subtitle: You know JavaScript. Now build the things you dream about.
minutes: 20
---

Take a moment and remember your very first lesson. You typed `console.log("Hello, world!")`, pressed Run, and watched two words appear. That's where you started. Since then you've learned variables, loops, functions, arrays, objects, classes, error handling, asynchronous code, the DOM, modules and the professional toolkit. **You now know JavaScript** — the same core language that developers at Google, Netflix, Spotify and countless startups use every day. This lesson is about what comes next: the paths you can take, the projects you can build, and the habits that will keep you growing.

:::goals
- Look back at everything you've learned — and see how it fits together
- Understand the main paths after JavaScript: frontend frameworks, TypeScript, backend, mobile, desktop, games and testing
- Pick project ideas that match your level
- Build habits that keep you learning long after this course
:::

## Look how far you've come

Run this — it's your journey so far:

```js run
const modules = [
  "Welcome to JavaScript",
  "Variables & Data",
  "Making Decisions",
  "Loops",
  "Functions",
  "Arrays",
  "Objects",
  "Strings, Numbers & Built-ins",
  "Modern JavaScript",
  "Functions Deep Dive",
  "Object-Oriented JavaScript",
  "Handling Errors",
  "Asynchronous JavaScript",
  "JavaScript in the Browser",
  "Advanced JavaScript",
  "Tools & The Ecosystem",
];

modules.forEach((name, index) => {
  console.log(`✅ ${String(index + 1).padStart(2, "0")} ${name}`);
});

console.log(`🎉 ${modules.length} modules completed. You know JavaScript!`);
```

Every line in that output is a skill you didn't have before. And notice that this little program uses an array, a callback, `forEach`, template literals and string methods — things that would have looked like a secret code on day one.

:::analogy
Finishing this course is like **getting your driver's license**. You know the rules of the road, how the car works, and how to handle tricky situations. But a license isn't the end — it's the beginning. Now you get to choose where to drive: the city, the mountains, a road trip across the country. And just like driving, you'll get truly confident by spending time on real roads — by **building real things**.
:::

Speaking of which: the next modules of this course are exactly that. In **Build Real Projects** you'll create five complete apps step by step, and **Coding Challenges** will sharpen your problem-solving like a job interview would. Do them before you jump to a new path — they turn knowledge into skill.

## Path 1: Frontend frameworks

**Frontend** means everything users see and interact with in the browser. You already know how to build interactive pages with the DOM. But as apps grow, keeping the page **in sync with your data** gets hard: every time the data changes, you must update exactly the right elements.

You may have already solved this with a pattern like "keep the data in one place, and re-draw the page from it":

```html run
<div id="app"></div>

<script>
  const state = { count: 0 };

  function render() {
    document.querySelector("#app").innerHTML = `
      <p>You clicked ${state.count} times</p>
      <button id="add">Click me</button>
    `;
    document.querySelector("#add").addEventListener("click", () => {
      state.count++;
      render();
    });
  }

  render();
</script>
```

**Frameworks** take this idea and do the hard parts for you: you describe what the page should look like for the current data, and the framework updates the page efficiently whenever the data changes. You build your interface out of reusable pieces called **components**. Here's the same counter in **React** (it uses JSX — HTML-like tags written inside JavaScript):

```js
// React component (JSX)
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  );
}
```

Look closely: destructuring, arrow functions, template-like expressions, modules — it's all JavaScript you already know.

| Framework | Known for |
| --- | --- |
| **React** (by Meta) | The most popular; huge job market and ecosystem |
| **Vue** | Friendly learning curve, great documentation |
| **Svelte** | Very little code, compiles away into fast plain JavaScript |
| **Angular** (by Google) | An all-in-one framework, popular in large companies |

:::tip Pick one and go deep
Don't try to learn all four. They share the same big ideas (components, state, rendering), so once you know one well, picking up another takes days, not months. If you're aiming for a job, **React** has the most openings. After React, many developers learn a "meta-framework" like **Next.js**, which adds routing and server features.
:::

## Path 2: TypeScript

Remember how JavaScript lets a variable hold any type — and how that causes bugs?

```js run
function calculateTotal(price, quantity) {
  return price * quantity;
}

console.log(calculateTotal(10, 3)); // 30
console.log(calculateTotal(10, "three")); // NaN — and no warning until the app shows it
```

**TypeScript** is JavaScript with **types**: you write down what kind of value each variable and parameter should hold, and your editor checks it **while you type** — before the code ever runs:

```js
// TypeScript
function calculateTotal(price: number, quantity: number): number {
  return price * quantity;
}

calculateTotal(10, "three");
// ❌ Error in your editor: Argument of type 'string' is not assignable to parameter of type 'number'.
```

TypeScript was created by Microsoft in 2012. It's converted ("compiled") to plain JavaScript before it runs, so it works everywhere JavaScript works. Today a huge share of professional projects use it — VS Code itself is written in TypeScript. TypeScript understands all JavaScript syntax, so you can start with plain JavaScript and add types bit by bit. It's one of the most valuable next steps on **any** path.

:::quiz
When does TypeScript catch a mistake like passing `"three"` where a number is expected?

- [ ] Only when a user clicks the button that runs the code
- [x] While you're writing the code, before it runs
- [ ] Never — TypeScript only changes how the code looks
- [ ] Only in the browser's Network panel
---
TypeScript checks types **ahead of time**, in your editor and when building the project. That's its superpower: whole groups of bugs are caught before any user can ever see them.
:::

## Path 3: Backend and full-stack

The **backend** is the part of an app that runs on a server: it stores data in a **database**, checks passwords, processes payments, and answers requests from the frontend (like the `fetch` calls you wrote). With Node.js, you can build backends in JavaScript.

The core idea of a backend is simple: a request comes in, and your code decides what to send back. Here's a tiny simulation:

```js run
const routes = {
  "GET /products": () => ({ status: 200, body: [{ id: 1, name: "Mug" }] }),
  "GET /about": () => ({ status: 200, body: "We sell mugs!" }),
};

function handleRequest(method, path) {
  const handler = routes[`${method} ${path}`];
  if (!handler) {
    return { status: 404, body: "Not found" };
  }
  return handler();
}

console.log(handleRequest("GET", "/products")); // { status: 200, body: [{ id: 1, name: "Mug" }] }
console.log(handleRequest("GET", "/admin")); // { status: 404, body: "Not found" }
```

And here's what a real one looks like with **Express**, the classic Node web framework:

```js
// 📄 server.js
import express from "express";

const app = express();

app.get("/products", (request, response) => {
  response.json([{ id: 1, name: "Mug" }]);
});

app.listen(3000, () => console.log("API running on http://localhost:3000"));
```

On this path you'll learn about **databases** (like PostgreSQL, MongoDB or SQLite), designing **APIs**, **authentication** (logins), security, and **deploying** your app to the internet. Developers who build both the frontend and the backend are called **full-stack** developers — and frameworks like Next.js, Nuxt and SvelteKit let you do both in one project.

## More paths: testing, mobile, desktop and games

JavaScript runs almost everywhere, so there's a path for nearly every interest:

| If you'd love to… | Explore | Used for |
| --- | --- | --- |
| Make sure code keeps working | **Testing**: Vitest, Jest, Playwright | Automatic checks that run on every change (like the tests in this course's challenges!) |
| Build phone apps | **React Native** (with Expo) | iPhone and Android apps from one JavaScript codebase — used in parts of Instagram and Discord |
| Build desktop apps | **Electron**, Tauri | Apps like VS Code, Slack and Discord's desktop version |
| Make games | **Canvas API**, Phaser, Three.js (3D) | 2D and 3D games that run right in the browser |
| Visualize data | Chart.js, D3.js | Interactive charts and dashboards |
| Make art with code | p5.js | Generative art and creative experiments |

Games are a fun place to start, because you see results immediately. Here's a taste of the **Canvas API**, which lets you draw pixels with JavaScript (you don't need to understand every line yet — just enjoy it, then try changing the numbers and colors):

```html run
<canvas id="game" width="300" height="150" style="border: 1px solid #ccc"></canvas>

<script>
  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  let x = 40;
  let y = 40;
  let speedX = 2;
  let speedY = 1.5;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = "tomato";
    ctx.fill();

    x += speedX;
    y += speedY;
    if (x < 12 || x > canvas.width - 12) {
      speedX = -speedX;
    }
    if (y < 12 || y > canvas.height - 12) {
      speedY = -speedY;
    }
    requestAnimationFrame(draw); // ask the browser to call draw again for the next frame
  }

  draw();
</script>
```

:::try
Make the ball faster by changing `speedX` to `4`, make it bigger by changing the `12` in `ctx.arc` and every `12` in the two wall checks to `20`, or change `"tomato"` to `"royalblue"`. You just wrote your first animation!
:::

:::quiz
Maya wants to build an app for both iPhone and Android, using the JavaScript skills she already has. Which path fits best?

- [ ] Electron
- [x] React Native
- [ ] Express
- [ ] The Canvas API
---
**React Native** builds real mobile apps for iPhone and Android from one JavaScript codebase. Electron is for **desktop** apps, Express is for **servers**, and Canvas is for drawing graphics in the browser.
:::

## Project ideas by difficulty

The best way to learn is to build things — ideally things **you** would actually use. Here are ideas that grow with you:

| Level | Project ideas | You'll practice |
| --- | --- | --- |
| 🌱 Beginner | Tip calculator, unit converter, random quote generator, digital clock, dice roller | DOM, events, functions, `Math` |
| 🌿 Beginner+ | To-do list with saving, quiz game, habit tracker, memory card game | Arrays of objects, `render()`, `localStorage` |
| 🌳 Intermediate | Weather app, movie search, recipe finder (using free public APIs), expense tracker with charts | `fetch`, `async/await`, error handling, loading states |
| 🌲 Advanced | Notes app with a backend and database, real-time chat, a browser game with levels and a high-score board, a full-stack blog | Node, databases, modules, classes, project structure |

Some advice for every project:

- **Start tiny.** Build the smallest version that works (a to-do list that only *adds* items). Then add one feature at a time.
- **Finish and ship it.** Put it on GitHub and publish it with GitHub Pages. A finished small project beats an unfinished huge one.
- **Then make it yours.** Add a feature no tutorial showed you. That's where the deepest learning happens.

:::realworld
Many developers got their first job with a portfolio of 3–5 projects they built themselves — not with certificates. Interviewers love hearing *"I built this because I needed it, here's a problem I got stuck on, and here's how I solved it."* Your projects tell that story better than any résumé line.
:::

## Habits that keep you growing

Technology keeps changing — JavaScript itself gets new features every year. The developers who thrive aren't the ones who know everything; they're the ones who keep learning. These habits will carry you far:

- **Build more than you watch.** Watching tutorials feels productive, but you only truly learn by writing code yourself. Getting stuck in an endless loop of tutorials without building anything has a name: **tutorial hell**. The way out: close the video and build something small on your own, looking things up as you go.
- **A little, often.** 30 minutes every day beats 6 hours once a month. Your brain needs time to connect the ideas.
- **Read other people's code.** Open-source projects on GitHub show you how experienced developers organize real apps.
- **Share and teach.** Post your projects, write a short blog post about something you learned, help someone who's one step behind you. Explaining is the fastest way to understand.
- **Ask good questions.** Explain what you're trying to do, what you expected, what happened instead, and what you've already tried. You'll often find the answer while writing the question!
- **Be kind to yourself.** Every developer feels like they don't know enough sometimes — even seniors with 20 years of experience. That feeling has a name too (*imposter syndrome*), and it's normal. Compare yourself to who you were yesterday, not to others.

:::quiz
Sam finished a 12-hour video course but feels unable to build anything alone. What's the best next step?

- [ ] Watch another, longer video course to fill the gaps
- [x] Build a small project on their own, looking things up whenever they get stuck
- [ ] Wait until they feel 100% ready before writing code
- [ ] Memorize the MDN documentation
---
Sam is close to "tutorial hell". The way out is **building** something small without step-by-step instructions. Getting stuck and figuring things out — with MDN, search and a little help — is exactly how real skill grows. Nobody ever feels 100% ready.
:::

## Practice time

One last challenge — a graduation exercise that brings together classes, private fields, getters, `Set`, method chaining and template literals. Show what you've got! 🎓

:::exercise Graduation: the Developer class
Create a class `Developer`:

1. The constructor takes a `name` and stores it as a public property.
2. Skills are stored in a **private** field `#skills` that holds a `Set` (so the same skill is never stored twice).
3. `learn(skill)` adds a skill and **returns `this`**, so calls can be chained: `dev.learn("Git").learn("React")`.
4. `knows(skill)` returns `true` or `false`.
5. A getter `skillCount` returns how many different skills the developer has.
6. `introduce()` returns:
   - `"Hi, I'm Maya and I'm just getting started!"` when there are no skills,
   - otherwise `"Hi, I'm Maya and I know 3 skills: JavaScript, Git, React"` — skills in the order they were learned, joined with `", "`. Use `"1 skill"` (no "s") when there's exactly one.

Example:

```js
const maya = new Developer("Maya");
maya.learn("JavaScript").learn("Git").learn("JavaScript");
maya.skillCount; // 2
maya.introduce(); // "Hi, I'm Maya and I know 2 skills: JavaScript, Git"
```

```js starter
class Developer {
  // your code here
}
```

```js solution
class Developer {
  #skills = new Set();

  constructor(name) {
    this.name = name;
  }

  learn(skill) {
    this.#skills.add(skill);
    return this;
  }

  knows(skill) {
    return this.#skills.has(skill);
  }

  get skillCount() {
    return this.#skills.size;
  }

  introduce() {
    if (this.skillCount === 0) {
      return `Hi, I'm ${this.name} and I'm just getting started!`;
    }
    const label = this.skillCount === 1 ? "skill" : "skills";
    const list = [...this.#skills].join(", ");
    return `Hi, I'm ${this.name} and I know ${this.skillCount} ${label}: ${list}`;
  }
}
```

```js tests
test("a new Developer has a name and no skills", () => {
  const dev = new Developer("Maya");
  expect(dev.name).toBe("Maya");
  expect(dev.skillCount).toBe(0);
});
test("learn() can be chained and duplicates are ignored", () => {
  const dev = new Developer("Maya");
  dev.learn("JavaScript").learn("Git").learn("JavaScript");
  expect(dev.skillCount).toBe(2);
});
test("knows() returns true or false", () => {
  const dev = new Developer("Leo");
  dev.learn("React");
  expect(dev.knows("React")).toBe(true);
  expect(dev.knows("Python")).toBe(false);
});
test("introduce() with no skills says 'just getting started'", () => {
  expect(new Developer("Sam").introduce()).toBe("Hi, I'm Sam and I'm just getting started!");
});
test("introduce() lists the skills in order", () => {
  const dev = new Developer("Maya").learn("JavaScript").learn("Git").learn("React");
  expect(dev.introduce()).toBe("Hi, I'm Maya and I know 3 skills: JavaScript, Git, React");
});
test("introduce() says '1 skill' for exactly one skill, and skills are private", () => {
  const dev = new Developer("Ana").learn("CSS");
  expect(dev.introduce()).toBe("Hi, I'm Ana and I know 1 skill: CSS");
  expect($code).toMatch(/#skills/);
  expect(Object.keys(dev)).toEqual(["name"]);
});
```

hint: Start with the private field `#skills = new Set();` and a constructor that stores `this.name`.
hint: `learn` adds with `this.#skills.add(skill)` and ends with `return this;`. The getter uses `this.#skills.size`.
hint: To list the skills, turn the Set into an array and join it: `[...this.#skills].join(", ")`.
:::

## Recap

:::summary
- After learning JavaScript, the main paths are: **frontend frameworks** (React, Vue, Svelte, Angular), **TypeScript**, **backend** (Node + Express + databases), and **full-stack** (both).
- Frameworks keep the page in sync with your data and let you build interfaces from reusable **components** — the "data → `render()`" idea, done for you.
- **TypeScript** adds types to JavaScript and catches mistakes in your editor before the code runs; it compiles to plain JavaScript.
- JavaScript also builds **mobile apps** (React Native), **desktop apps** (Electron), **games** (Canvas, Phaser, Three.js) and **tests** (Vitest, Jest, Playwright).
- Learn by building: start tiny, finish and publish, then add your own features. A few finished projects make a strong portfolio.
- Avoid **tutorial hell**: build more than you watch, code a little every day, read others' code, share and teach, and ask good questions.
:::

:::glossary
- **Framework**: A ready-made structure of code and rules (like React or Vue) that handles common hard parts so you can build apps faster.
- **Component**: A reusable, self-contained piece of a user interface, like a button, a product card or a whole page section.
- **TypeScript**: A version of JavaScript with types, which checks your code for mistakes before it runs.
- **Backend**: The part of an app that runs on a server: storing data, handling logins and answering requests.
- **Full-stack developer**: A developer who builds both the frontend (what users see) and the backend (the server side).
- **Tutorial hell**: Getting stuck watching tutorial after tutorial without building things on your own.
:::

### 🎓 You did it!

You started this course not knowing what a variable was. Now you can read and write real JavaScript, structure programs with functions, classes and modules, handle errors like a professional, talk to servers, build interactive pages, and use the same tools as working developers. That took real effort and real persistence — be proud of it.

Remember: every expert you admire was once exactly where you are now, staring at an error message and wondering if they were cut out for this. They were. **So are you.** Keep building, keep breaking things, keep fixing them. The best part of your journey starts now.

Next up: [Project: Click Counter](lesson:project-counter) — put everything together and build your first complete app, step by step.
