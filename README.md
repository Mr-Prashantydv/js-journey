# JS Journey 🚀 — Learn JavaScript from Zero to Master

### 👉 [Start learning now: mr-prashantydv.github.io/js-journey](https://mr-prashantydv.github.io/js-journey/)

JS Journey is a free learning platform I created so that anyone can learn JavaScript **and
actually enjoy it**. There are no boring walls of text. You learn one small step at a time,
run real code right on the page, answer quick questions, solve challenges, and earn XP as you
level up from 🌱 Newbie to 👑 JavaScript Master.

It takes you from "what is code?" all the way to closures, async/await, the DOM, design
patterns, real projects and interview-style challenges: **96 lessons in 18 modules**, written
so that a complete beginner can follow every step.

## ▶ How to start

- **Online (easiest):** open **[mr-prashantydv.github.io/js-journey](https://mr-prashantydv.github.io/js-journey/)**
  on any computer or phone. No installs, no sign-up.
- **Offline:** download this repo and double-click `index.html`. Internet is only needed for
  the few lessons that fetch live data from the web.

> Your progress is saved automatically in your browser. The website and a downloaded copy keep
> separate progress; use ⚙️ Settings → export/import to move it between them.

## ✨ What's inside

| Feature | What it does |
| --- | --- |
| 🪜 **Step-by-step lessons** | Each lesson is split into short steps. Read one, press **Continue**, the next appears. |
| ▶️ **Live code everywhere** | Every example is editable. Change it, press **Run** (or <kbd>Ctrl</kbd>+<kbd>Enter</kbd>) and see the result instantly. |
| 🌐 **Live web pages** | DOM lessons show a real page preview next to your code. |
| 🐛 **Friendly errors** | Errors point to the exact line and explain what went wrong in plain English. Infinite loops are stopped safely. |
| ❓ **Quick checks** | Small quizzes after each idea, with explanations. |
| 🎯 **Auto-graded challenges** | Write code, press **Run tests**, get instant feedback. Progressive hints and solutions when you're stuck. |
| ⭐ **XP, levels & streaks** | Earn XP for lessons, challenges and quizzes. Level up from 🌱 Newbie to 👑 JavaScript Master. |
| 🧪 **Playground** | A full code editor for free experiments (JavaScript or full web pages). |
| 📌 **Cheat Sheet** | Every lesson's key takeaways in one searchable page. |
| 📖 **Glossary** | Every programming term, explained simply. |
| 🔁 **Review** | Random quiz rounds from lessons you've finished — the best way to remember. |
| 📝 **Notes** | Personal notes for each lesson. |
| 🔍 **Search** | <kbd>Ctrl</kbd>+<kbd>K</kbd> searches every lesson and term. |
| 🌙 **Dark mode & text size** | In ⚙️ Settings. Also export/import your progress as a backup. |

## 🗺️ The path

1. **Welcome to JavaScript** — what code is, your first lines, reading errors
2. **Variables & Data** — let/const, numbers, strings, booleans, type conversion
3. **Making Decisions** — comparisons, logic, if/else, truthy/falsy, switch
4. **Loops** — for, while, break/continue, classic loop patterns
5. **Functions** — parameters, return, arrow functions, scope, callbacks
6. **Arrays** — add/remove, looping, searching, map/filter/reduce, sorting
7. **Objects** — methods, looping, real data, destructuring, spread, references
8. **Strings, Numbers & Built-ins** — string methods, Math, dates, JSON, regex
9. **Modern JavaScript** — `?.`, `??`, Map & Set, handy shortcuts
10. **Functions Deep Dive** — hoisting, closures, higher-order functions, recursion, `this`
11. **Object-Oriented JavaScript** — classes, inheritance, getters/setters, prototypes
12. **Handling Errors** — try/catch, throwing errors, debugging like a pro
13. **Asynchronous JavaScript** — timers, callbacks, promises, async/await, fetch, the event loop
14. **JavaScript in the Browser** — the DOM, events, forms, delegation, localStorage
15. **Advanced JavaScript** — generators, functional programming, design patterns, performance, Proxy, under the hood
16. **Tools & the Ecosystem** — modules, Node.js & npm, developer tools, what to learn next
17. **Build Real Projects** — counter, tip calculator, to-do list, quiz game, API explorer
18. **Coding Challenges** — warm-ups, strings, arrays, classic interview problems, boss level

## 🛠️ For developers (editing the course)

The lessons live in `content/` as Markdown files with a few extras (quizzes, challenges, callouts).
The format is documented in [`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md) and the full syllabus is in
[`docs/CURRICULUM.md`](docs/CURRICULUM.md).

After editing lessons, rebuild the data file the app loads (needs Python 3):

```bash
python tools/build.py
```

To verify everything — every runnable example and every challenge solution is executed in a
headless Edge/Chrome browser:

```bash
python tools/build.py --check
```

You can also open `index.html#/selftest` in a browser to run every challenge solution in-app.

```
js-journey/
├── index.html            ← open this
├── app/
│   ├── css/styles.css    ← all styling (light + dark themes)
│   └── js/
│       ├── app.js        ← the app: pages, lessons, quizzes, challenges, progress
│       ├── editor.js     ← the code editor
│       ├── highlight.js  ← syntax highlighting
│       ├── runner.js     ← runs code safely (Web Worker / sandboxed iframe)
│       ├── runtime.js    ← console, test framework & helpers inside the sandbox
│       └── course-data.js← generated from content/ (don't edit by hand)
├── content/              ← the 96 lessons (Markdown)
├── docs/                 ← writing guide + curriculum
└── tools/                ← build.py (builder/checker), headless runner, check page
```

Made with 💛 by [Mr-Prashantydv](https://github.com/Mr-Prashantydv). Happy coding!
