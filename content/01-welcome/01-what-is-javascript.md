---
id: what-is-javascript
title: What Is JavaScript?
subtitle: The language that brings the web (and much more) to life
minutes: 12
---

Every time you tap ❤️ on a photo, drag a map with your finger, or watch a video start playing without the page reloading, a little program is running behind the scenes. Very often, that program is written in **JavaScript**. By the end of this course, you'll be able to write programs like that yourself — and it all starts right here, with zero experience needed. Welcome! 🎉

:::goals
- Understand what a program and a programming language are
- See how HTML, CSS and JavaScript work together on a website
- Discover where JavaScript runs today (spoiler: almost everywhere)
- Run your very first line of code
- Know how this course works and how to get the most out of it
:::

## What is a program?

A **program** is a list of instructions that a computer follows, one after another. That's it. Every app on your phone, every website, every video game is "just" a very long list of instructions.

:::analogy
Think of a **recipe**. A recipe is a list of steps: *"Crack 2 eggs into a bowl. Add 100 g of flour. Stir for 1 minute."* If you follow the steps in order, you get a cake.

A program is a recipe for a computer. There is one big difference, though: **a computer follows the steps exactly as written.** It never guesses what you *meant*. If a recipe said "add some flour", a human would make a sensible choice. A computer would get stuck — "How much is *some*?"
:::

That's why programs must be **precise**. Computers are incredibly fast and never get tired, but they have zero common sense. Your job as a programmer is to give them clear, exact instructions.

### What is a programming language?

Computers, deep down, only understand long strings of 1s and 0s. Humans are terrible at writing those. So we invented **programming languages**: languages with words and symbols that people can read and write, and that can be translated into something the computer understands.

A programming language is a bit like English or Spanish, but with **very strict rules** and a much smaller vocabulary. There are hundreds of programming languages (Python, Java, C++, Swift…). In this course you'll learn one of the most popular and useful of them all: **JavaScript**.

:::quiz
You are writing instructions for a robot that makes toast. Which instruction would work best for a computer?

- [ ] "Make the toast nice and crispy."
- [ ] "Toast the bread for a while."
- [x] "Toast the bread for 2 minutes at power level 4."
- [ ] "Toast it the way I usually like it."
---
Computers need **exact** instructions. "Nice and crispy", "a while" and "the way I like it" all need human judgment. "2 minutes at power level 4" leaves nothing to guess.
:::

## HTML, CSS and JavaScript: a team of three

Every website you visit is built from three languages working together. Each one has its own job:

| Language | Its job | Example |
| --- | --- | --- |
| **HTML** | The **structure** — what is on the page | A heading, a paragraph, a button, an image |
| **CSS** | The **style** — how it looks | Colors, fonts, sizes, spacing, layout |
| **JavaScript** | The **behavior** — what it *does* | Clicking a button, playing a video, showing a message |

:::analogy Think of a house
- **HTML** is the walls, doors and rooms — the structure of the house.
- **CSS** is the paint, wallpaper and furniture — what makes it look nice.
- **JavaScript** is the electricity — it makes things *happen*. Flip a switch and the lights turn on, the doorbell rings, the oven heats up.

A house without electricity can still look beautiful, but nothing in it works. A website without JavaScript is similar: it can show text and pictures, but it can't really *react* to you.
:::

Here is a tiny web page with all three parts. **You are not expected to understand this code yet** — by Module 14 you'll write pages like this yourself. For now, press **Run**, then click the button in the preview:

```html run
<!-- HTML: the structure (what is on the page) -->
<h2>Sunset at the beach 🌅</h2>
<button id="like-button">❤️ Like</button>
<p id="message">Be the first to like this photo.</p>

<!-- CSS: the style (how it looks) -->
<style>
  h2 { color: darkorange; }
  button { font-size: 18px; padding: 8px 18px; border-radius: 999px; cursor: pointer; }
</style>

<!-- JavaScript: the behavior (what happens when you click) -->
<script>
  document.querySelector("#like-button").addEventListener("click", () => {
    document.querySelector("#message").textContent = "You liked this photo! 🎉";
  });
</script>
```

The HTML put a heading, a button and a sentence on the page. The CSS made them orange and rounded. But it was **JavaScript** that noticed your click and changed the message. That "noticing and reacting" is what JavaScript is all about.

:::quiz
On a music website, you click ▶ Play and a song starts while the button changes to ⏸ Pause. Which language makes that happen?

- [ ] HTML
- [ ] CSS
- [x] JavaScript
---
HTML puts the button on the page and CSS makes it look nice, but **reacting to your click** (starting the song and changing the button) is behavior — and behavior is JavaScript's job.
:::

## Where does JavaScript run?

JavaScript started life inside web browsers, but today it runs almost everywhere:

| Where | What it does there | Real examples |
| --- | --- | --- |
| **Web browsers** | Makes web pages interactive | Every browser (Chrome, Safari, Firefox, Edge) can run JavaScript |
| **Servers** | Runs the "back end" that stores data and answers requests | **Node.js** lets JavaScript run outside the browser |
| **Mobile apps** | Builds apps for iPhone and Android | Tools like React Native |
| **Desktop apps** | Builds programs for Windows, Mac and Linux | VS Code, Discord and Slack's desktop apps are built with JavaScript tools |
| **Games** | Powers games that run in the browser | Puzzle games, card games, even 3D games |
| **Smart devices** | Runs on TVs, watches and small electronics boards | Many smart-TV apps are built with web technologies |

:::realworld
- **Google Maps** uses JavaScript so you can drag, zoom and search without the page reloading.
- **Gmail, YouTube and Netflix** use JavaScript for almost everything you click on their websites.
- Companies like **Netflix, PayPal and LinkedIn** have used **Node.js** (JavaScript on the server) to run parts of their systems.
- **Visual Studio Code**, one of the most popular code editors in the world, is itself built with JavaScript technologies.
:::

So when you learn JavaScript, you're not learning a "website-only" skill. You're learning a language that can take you into web development, servers, mobile apps, desktop apps and games.

## A tiny bit of history

JavaScript has a fun origin story:

- **1995**: A programmer named **Brendan Eich**, working at a company called Netscape (they made a popular web browser), created the first version of JavaScript in about **10 days**.
- It was first called *Mocha*, then *LiveScript*, and finally **JavaScript**.
- The name "JavaScript" was mostly a **marketing choice**. Another language called **Java** was very popular at the time, and the name was meant to ride that wave.

:::warning JavaScript is NOT Java
Despite the name, JavaScript and Java are **completely different languages**, made by different people for different purposes. Programmers like to say: *"Java is to JavaScript what car is to carpet."* If someone asks for a "Java developer", they don't mean you — yet! 😄
:::

- **1997**: JavaScript became an official **standard** — a public rulebook that says exactly how the language must work, so that every browser runs it the same way. The official name of that standard is **ECMAScript** (after Ecma International, the organization that publishes it).
- **2015**: A huge update called **ES6** (also known as ES2015) added many modern features you'll learn in this course.
- **Today**: A new version comes out **every year**, adding small improvements. The language keeps growing, but old code keeps working.

:::quiz
Which statement is true?

- [ ] JavaScript is a newer, lighter version of Java.
- [x] JavaScript and Java are different languages that just have similar names.
- [ ] JavaScript only works if Java is installed on your computer.
---
The similar name was a marketing decision back in 1995. JavaScript and Java are separate languages with different rules and different uses — and JavaScript doesn't need Java at all.
:::

:::deep Why "ECMAScript"?
Browser makers needed to agree on how JavaScript works, otherwise a website could behave differently in every browser. So the language was handed to a standards organization, **Ecma International**, which wrote down the official rules as a document called **ECMA-262**. The language described in that document is called *ECMAScript*. A group of experts (called **TC39**) meets regularly to decide which new features get added each year. "JavaScript" is the name everyone actually uses day to day.
:::

## Your very first line of code

Enough reading — let's run some code! Below is a **live code editor**. Press the **Run** button and watch the area under the code (that's the **console**):

```js run
console.log("Hello, world!"); // Hello, world!
```

🎉 **You just ran your first JavaScript program!** The computer followed your instruction: "show the message *Hello, world!*". Printing "Hello, world!" is a tradition that goes back to the 1970s — almost every programmer in the world started exactly where you are right now.

Don't worry about the exact meaning of `console.log` yet — the [next lesson](lesson:first-code) explains every piece of it. For now, notice the shape: `console.log(` then your message **inside quotes**, then `);`.

:::try
Change the text between the quotes to your own name, like `"Hello, Priya!"`, and press **Run** again. Keep the quotes! Then try a message with an emoji in it. 🚀
:::

Programs can have more than one instruction. The computer runs them **one after another, from top to bottom**:

```js run
console.log("Welcome to JS Journey!"); // Welcome to JS Journey!
console.log("Today is a great day to learn."); // Today is a great day to learn.
console.log("Let's go! 🚀"); // Let's go! 🚀
```

And here's a sneak peek of something computers are *really* good at — math. Notice that there are **no quotes** this time:

```js run
console.log(2 + 3); // 5
console.log(365 * 24); // 8760
```

JavaScript worked out the answers for you: there are 8,760 hours in a year! You'll learn exactly why quotes make a difference in the next lesson.

## Why learn JavaScript?

There are many programming languages, so why start with this one?

- **It's everywhere.** Every web browser on Earth runs it, so your programs work on any computer or phone with nothing to install.
- **It's in demand.** For more than ten years in a row, JavaScript has been the most commonly used programming language in Stack Overflow's huge yearly developer survey. Companies everywhere hire JavaScript developers.
- **You see results instantly.** Write a few lines, press Run, and something happens. That makes learning fun.
- **One language, many paths.** Websites, servers, apps, games — you can go in almost any direction.

### What you'll be able to build

This course takes you from "What is code?" all the way to professional-level JavaScript. Along the way you'll learn to store information, make decisions, repeat actions, organize your code, work with real data, load information from the internet and build interactive web pages.

Near the end, you'll build complete projects, including:

- 🔢 a **click counter** that remembers its number even after you reload the page
- 💸 a **tip calculator** that updates as you type
- ✅ a **to-do list** where you can add, check off and delete tasks
- 🧠 a **quiz game** with a score and a countdown timer
- 🌐 an **API explorer** that loads real data from the internet

Every big app started as someone's first `console.log`. Today was yours.

## How this course works

Here's how to get the most out of JS Journey:

- **Lessons come in steps.** You see one step at a time. Press **Continue** when you're ready for the next one.
- **Code examples are live.** Every example with a **Run** button is a real editor. You can change anything and run it again — **you can't break anything**, so experiment freely!
- **Quizzes check your understanding.** Some steps end with a quick question. Answer it to continue — and read the explanation, even when you get it right.
- **Challenges let you write real code.** In each **Practice time** step, you write code, press **Run tests**, and the app checks your answer automatically. Stuck? Use the **hints**, and if you're really stuck, you can peek at the solution.
- **Your progress saves automatically.** Close the tab, come back tomorrow, and pick up where you left off.
- **Cheat Sheet and Glossary.** The key points and new words from every lesson are collected for you, so you can look things up anytime.

:::tip Type the code yourself
When you see an example, try **typing it out yourself** instead of only reading it. Your fingers learn too! Small typos will happen — and fixing them is one of the best ways to learn. (There's a whole lesson on that coming up.)
:::

Go at your own pace. Some lessons will click instantly; others may need a second read. That's completely normal — every professional developer once stared at their first `console.log` wondering how it worked.

## Practice time

Your first coding challenge! Write your code in the editor, then press **Run tests**. Each test that turns green ✅ means you got that part right. Hints are there if you need them.

:::exercise Hello, world!
Make the console show exactly this message:

`Hello, world!`

Use `console.log` like in the examples above. Watch the details: a capital **H**, a comma, a space, a lowercase **w**, and an exclamation mark at the end.

```js starter
// Type your code on the line below, then press "Run tests"

```

```js solution
console.log("Hello, world!");
```

```js tests
test("uses console.log to print something", () => {
  expect($code).toMatch(/console\.log\(/);
});
test("prints exactly: Hello, world!", () => {
  expect($logs).toContain("Hello, world!");
});
```

hint: Look at the "Your very first line of code" step: the shape is `console.log("your message");`
hint: Put the message **inside double quotes** inside the parentheses.
hint: The full line is `console.log("Hello, world!");` — check every character matches.
:::

:::exercise Introduce yourself
Print **two** lines to the console:

1. A line that starts with `My name is ` followed by your name, e.g. `My name is Priya`
2. The line `I am learning JavaScript!`

Each line needs its own `console.log`.

```js starter
// Line 1: My name is ...

// Line 2: I am learning JavaScript!

```

```js solution
console.log("My name is Priya");
console.log("I am learning JavaScript!");
```

```js tests
test("prints a line that starts with 'My name is ' followed by a name", () => {
  expect($logs.some((line) => line.startsWith("My name is ") && line.trim().length > 10)).toBe(true);
});
test("prints exactly: I am learning JavaScript!", () => {
  expect($logs).toContain("I am learning JavaScript!");
});
test("prints at least two lines", () => {
  expect($logs.length).toBeGreaterThanOrEqual(2);
});
```

hint: Write two separate lines of code, each starting with `console.log(`.
hint: The first one could be `console.log("My name is Priya");` — with your own name instead of Priya.
hint: Don't forget the exclamation mark in `"I am learning JavaScript!"`.
:::

## Recap

Amazing start! You now know what programming is, what JavaScript does, and you've already written real code. 🎉

:::summary
- A **program** is a list of precise instructions that a computer follows exactly, step by step.
- A **programming language** is a language with strict rules that humans use to write instructions for computers.
- On websites, **HTML** is the structure, **CSS** is the style, and **JavaScript** is the behavior (what happens when you click, type or scroll).
- JavaScript runs in every web browser, on servers (with **Node.js**), in mobile and desktop apps, in games and on smart devices.
- JavaScript was created by Brendan Eich in 1995 in about 10 days. It is **not** related to Java. Its official standard is called **ECMAScript**.
- `console.log("Hello, world!");` shows the message *Hello, world!* in the console.
:::

:::glossary
- **Program**: A list of precise instructions that a computer follows, one after another.
- **Programming language**: A language with strict rules that people use to write instructions for computers, such as JavaScript or Python.
- **JavaScript**: The programming language of the web. It makes pages interactive and also runs on servers, phones, desktops and more.
- **Browser**: The app you use to visit websites, like Chrome, Safari, Firefox or Edge. Every browser can run JavaScript.
- **Node.js**: A tool that lets JavaScript run outside the browser — for example, on servers.
- **ECMAScript**: The official name of the JavaScript standard — the rulebook that says exactly how the language works.
:::

Next up: [Your First Lines of Code](lesson:first-code) — what `console.log` really does, and how to print text, numbers and math like a pro.
