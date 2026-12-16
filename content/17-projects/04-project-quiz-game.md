---
id: project-quiz-game
title: Project: Quiz Game
subtitle: Screens, scoring and a ticking clock — all from one state object
minutes: 45
---

Quizzes are everywhere: Kahoot in classrooms, Duolingo lessons, driving-theory apps, the "Which pizza are you?" pages people share. In this project you'll build a polished multiple-choice quiz with a start screen, colored right/wrong answers, a score, a results screen and a **countdown timer** that adds real pressure. It's the biggest app so far, but you won't need anything new from the language. What's new is **organizing** it: the questions live in data, the game lives in one state object, and the whole screen is drawn from that state.

:::goals
- Store content as **data** (an array of question objects) and write code that works for any number of questions
- Use a `screen` value in state to switch between start, question and results screens
- Lock answers after a choice, color them right or wrong, and keep score
- Run a countdown with `setInterval` — and stop it reliably with `clearInterval`
:::

## What we're building

Our **JavaScript Quiz** will have:

- A **start screen** with a "Start quiz" button
- One question at a time with **progress** ("Question 2 of 5") and a progress bar
- Answer buttons that **lock** after you choose, showing the right answer in green and your wrong pick in red
- A **score** that goes up for each correct answer, and a **Next** button
- A **results screen** with your score, a percentage and a message, plus **Play again**
- A **10-second timer** per question. If it reaches zero, the question counts as wrong.

The plan, as always: **HTML structure → state → render → events → polish**. This time "polish" includes a timer, which brings its own challenge: timers keep running in the background until *you* stop them.

:::analogy
Picture a TV quiz show host holding a stack of **cue cards**. The cards are the **data**: the questions never change during the show. The host keeps track of three things: which card they're on, the contestant's score, and whether the current question has been answered yet. That's our **state**. And the host follows the same routine for every card — read the question, read the options, reveal the answer — which is our **render** function. To run a show with more questions, you add cards. The routine stays the same.
:::

:::realworld
- Kahoot, Quizlet and Duolingo are quiz engines: the same code shows millions of different questions, because the questions are data.
- The "screens" idea is used far beyond games. A checkout flow (cart → shipping → payment → done) or a sign-up wizard is the same pattern: one value in state says which step you're on.
- Countdown timers appear in auctions, flash sales, exam apps and the "resend code in 30s" button in login screens.
:::

## Step 1: Questions as data

Before any HTML, let's decide how a question looks as **data**. Each one is an object with the question `text`, an array of `answers`, and the **index** of the correct answer:

```js run
const questions = [
  {
    text: "Which keyword creates a variable that can't be reassigned?",
    answers: ["let", "var", "const", "static"],
    correct: 2,
  },
  {
    text: "What does [1, 2, 3].length give?",
    answers: ["2", "3", "4", "undefined"],
    correct: 1,
  },
];

console.log(questions.length); // 2
console.log(questions[0].text); // Which keyword creates a variable that can't be reassigned?
console.log(questions[0].answers[questions[0].correct]); // const
```

Why store `correct: 2` (a position) instead of `correct: "const"` (the text)? Because the buttons on screen will be created from the `answers` array in order, and each button will know its index. Checking an answer then becomes a quick number comparison: `clickedIndex === question.correct`. It also means you could fix a typo in an answer's text without breaking the check.

Keeping questions as data, separate from the logic, is a big deal:

- **Adding a question** means adding an object. No logic changes.
- The questions could later come from a **JSON file or an API**, and the game code wouldn't change at all.
- Every question goes through the **same** code, so if it works for one question, it works for a hundred.

:::quiz
What does this print?

```js
const question = {
  text: "Which method adds to the end of an array?",
  answers: ["pop", "shift", "push", "slice"],
  correct: 2,
};
console.log(question.answers[question.correct]);
```

- [ ] 2
- [ ] shift
- [x] push
- [ ] slice
---
`question.correct` is `2`, so this reads `question.answers[2]`. Arrays start counting at `0`: index 0 is `"pop"`, 1 is `"shift"` and 2 is `"push"`.
:::

## Step 2: Screens, state and render

The game has three **screens**: start, question and results. In the HTML, each is a `<section>`, and only one is visible at a time.

Which one is visible? That's state. Instead of three separate booleans (`showStart`, `showQuestion`, `showResults`), we keep **one** value:

```js
const state = {
  screen: "start", // "start" | "question" | "results"
  current: 0,      // index of the question being shown
  score: 0,
  selected: null,  // index of the chosen answer, or null if not answered yet
};
```

With three booleans, a bug could set two of them to `true` and show two screens at once — an **impossible state**. With one `screen` string, the app is always on exactly one screen. Designing state so that bad combinations *can't even be written down* prevents a whole family of bugs.

`render()` hides every section except the current screen, using the **`hidden`** property (`element.hidden = true` hides an element, like the `hidden` attribute in HTML). Then it fills in the visible screen. Answer buttons are created from the data, each storing its index in `data-index`:

```html run
<style>
  html { background: linear-gradient(135deg, #4338ca, #7c3aed); }
  .quiz { max-width: 400px; margin: 12px auto; padding: 24px; background: white; border-radius: 20px; box-shadow: 0 16px 40px rgba(30, 27, 75, 0.35); }
  .center { text-align: center; }
  .progress { margin: 0 0 6px; font-size: 0.85rem; color: #6b7280; }
  h2 { margin: 0 0 16px; font-size: 1.2rem; }
  .answers { display: grid; gap: 8px; }
  .answer { padding: 10px 14px; text-align: left; background: #f5f3ff; border: 2px solid #ede9fe; border-radius: 12px; }
  .primary { width: 100%; margin-top: 16px; padding: 10px; color: white; font-weight: 700; background: #7c3aed; border: none; border-radius: 12px; }
</style>

<div class="quiz">
  <section id="start-screen" class="center">
    <h2>JavaScript Quiz 🧠</h2>
    <p>3 quick questions. Ready?</p>
    <button id="start-btn" class="primary">Start quiz</button>
  </section>
  <section id="question-screen" hidden>
    <p id="progress" class="progress"></p>
    <h2 id="question"></h2>
    <div id="answers" class="answers"></div>
  </section>
</div>

<script>
  const questions = [
    { text: "Which keyword makes a constant?", answers: ["let", "var", "const"], correct: 2 },
    { text: "What does [1, 2, 3].length give?", answers: ["2", "3", "4"], correct: 1 },
    { text: "Which method adds to the end of an array?", answers: ["push", "pop", "shift"], correct: 0 },
  ];

  const state = { screen: "start", current: 0, score: 0, selected: null };

  function renderQuestion() {
    const question = questions[state.current];
    document.querySelector("#progress").textContent = `Question ${state.current + 1} of ${questions.length}`;
    document.querySelector("#question").textContent = question.text;

    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      answersEl.append(button);
    });
  }

  function render() {
    document.querySelector("#start-screen").hidden = state.screen !== "start";
    document.querySelector("#question-screen").hidden = state.screen !== "question";
    if (state.screen === "question") {
      renderQuestion();
    }
  }

  document.querySelector("#start-btn").addEventListener("click", () => {
    state.screen = "question";
    render();
  });

  render();
</script>
```

Click **Start quiz** and the first question appears. The answers don't respond yet — that's the next step.

:::warning When `hidden` doesn't hide
`hidden` works by giving the element `display: none`. If your CSS gives that same element another `display` (for example `section { display: flex; }`), your CSS wins and the element **stays visible**. A common fix is one extra CSS rule that makes `hidden` always win: `[hidden] { display: none !important; }` (`!important` tells the browser this rule beats the others).
:::

:::quiz
Why does the state use one `screen: "start"` value instead of three booleans like `showStart`, `showQuestion` and `showResults`?

- [ ] Strings use less memory than booleans
- [x] With one value, the app can never be on two screens at once
- [ ] `render()` can't read boolean values
---
Three booleans allow combinations that make no sense, like `showStart` and `showResults` both being `true`. A single `screen` value can only hold one screen name at a time, so that bug becomes impossible to write.
:::

## Step 3: Answering and scoring

Clicking an answer should:

1. **Ignore** the click if this question is already answered (one try per question!).
2. Remember the choice in `state.selected`.
3. Add 1 to `state.score` if it was correct.
4. `render()` — which now **locks** the buttons, colors the correct one green and a wrong pick red, and shows feedback.

Answer buttons are re-created for every question, so we use **event delegation**: one listener on the `#answers` container, then `closest(".answer")` to find the button and `Number(button.dataset.index)` to get its index.

A tiny helper, `isAnswered()`, answers the question "is this question finished?". Both `chooseAnswer` and `render` need to ask it, so writing it once keeps them in agreement:

```html run
<style>
  html { background: linear-gradient(135deg, #4338ca, #7c3aed); }
  .quiz { max-width: 400px; margin: 12px auto; padding: 24px; background: white; border-radius: 20px; box-shadow: 0 16px 40px rgba(30, 27, 75, 0.35); }
  .top { display: flex; justify-content: space-between; font-size: 0.85rem; color: #6b7280; }
  h2 { margin: 8px 0 16px; font-size: 1.2rem; }
  .answers { display: grid; gap: 8px; }
  .answer { padding: 10px 14px; text-align: left; background: #f5f3ff; border: 2px solid #ede9fe; border-radius: 12px; }
  .answer:hover:enabled { border-color: #7c3aed; }
  .answer.correct { color: #14532d; background: #dcfce7; border-color: #16a34a; }
  .answer.wrong { color: #7f1d1d; background: #fee2e2; border-color: #dc2626; }
  .feedback { min-height: 1.5em; margin: 12px 0 0; font-weight: 600; }
</style>

<div class="quiz">
  <div class="top"><span id="progress"></span><span id="score"></span></div>
  <h2 id="question"></h2>
  <div id="answers" class="answers"></div>
  <p id="feedback" class="feedback"></p>
</div>

<script>
  const questions = [
    { text: "Which keyword makes a constant?", answers: ["let", "var", "const"], correct: 2 },
    { text: "What does [1, 2, 3].length give?", answers: ["2", "3", "4"], correct: 1 },
  ];

  const state = { screen: "question", current: 0, score: 0, selected: null };

  function isAnswered() {
    return state.selected !== null;
  }

  function render() {
    const question = questions[state.current];
    const answered = isAnswered();
    document.querySelector("#progress").textContent = `Question ${state.current + 1} of ${questions.length}`;
    document.querySelector("#score").textContent = `Score: ${state.score}`;
    document.querySelector("#question").textContent = question.text;

    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      if (answered) {
        button.disabled = true; // lock every answer
        if (index === question.correct) {
          button.classList.add("correct");
        } else if (index === state.selected) {
          button.classList.add("wrong");
        }
      }
      answersEl.append(button);
    });

    let feedback = "";
    if (answered) {
      feedback = state.selected === question.correct ? "✅ Correct!" : "❌ Not quite.";
    }
    document.querySelector("#feedback").textContent = feedback;
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return; // one try per question
    }
    state.selected = index;
    if (index === questions[state.current].correct) {
      state.score++;
    }
    render();
  }

  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  render();
</script>
```

Pick a wrong answer and you'll see both colors: red for your choice, green for the right one. Notice that `render()` decides the colors entirely from `state.selected` and `question.correct`. The click handler never touches a class.

:::tip Why check `isAnswered()` if the buttons are disabled?
Disabled buttons can't be clicked, so it might look like double protection. But `chooseAnswer` might later be called from somewhere else — a keyboard shortcut, or the timer you'll add soon. The check inside the function protects the **rules of the game** no matter who calls it. The disabled buttons are for the user; the check is for the code.
:::

:::exercise Choose an answer
`render()` is already written (it locks and colors the buttons when `state.selected` isn't `null`). Write the logic:

1. Finish `chooseAnswer(index)`: do nothing if `isAnswered()`; otherwise set `state.selected` to `index`, add 1 to `state.score` if `index` is the correct one, then call `render()`.
2. Add **one** click listener on `#answers` that finds the clicked `.answer` button and calls `chooseAnswer` with its `data-index` **as a number**.

```html starter
<style>
  .correct { background: #dcfce7; }
  .wrong { background: #fee2e2; }
</style>

<p id="question"></p>
<div id="answers"></div>
<p>Score: <span id="score">0</span></p>

<script>
  const questions = [
    { text: "2 + 2 = ?", answers: ["3", "4", "5"], correct: 1 },
    { text: "Which is a string?", answers: ["42", "\"42\"", "true"], correct: 1 },
  ];
  const state = { screen: "question", current: 0, score: 0, selected: null };

  function isAnswered() {
    return state.selected !== null;
  }

  function render() {
    const question = questions[state.current];
    document.querySelector("#question").textContent = question.text;
    document.querySelector("#score").textContent = state.score;
    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      if (isAnswered()) {
        button.disabled = true;
        if (index === question.correct) {
          button.classList.add("correct");
        } else if (index === state.selected) {
          button.classList.add("wrong");
        }
      }
      answersEl.append(button);
    });
  }

  function chooseAnswer(index) {
    // 1. your code here
  }

  // 2. One click listener on #answers here

  render();
</script>
```

```html solution
<style>
  .correct { background: #dcfce7; }
  .wrong { background: #fee2e2; }
</style>

<p id="question"></p>
<div id="answers"></div>
<p>Score: <span id="score">0</span></p>

<script>
  const questions = [
    { text: "2 + 2 = ?", answers: ["3", "4", "5"], correct: 1 },
    { text: "Which is a string?", answers: ["42", "\"42\"", "true"], correct: 1 },
  ];
  const state = { screen: "question", current: 0, score: 0, selected: null };

  function isAnswered() {
    return state.selected !== null;
  }

  function render() {
    const question = questions[state.current];
    document.querySelector("#question").textContent = question.text;
    document.querySelector("#score").textContent = state.score;
    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      if (isAnswered()) {
        button.disabled = true;
        if (index === question.correct) {
          button.classList.add("correct");
        } else if (index === state.selected) {
          button.classList.add("wrong");
        }
      }
      answersEl.append(button);
    });
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return;
    }
    state.selected = index;
    if (index === questions[state.current].correct) {
      state.score++;
    }
    render();
  }

  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  render();
</script>
```

```js tests
test("clicking the correct answer adds 1 to the score", () => {
  const before = state.score;
  const correct = questions[state.current].correct;
  $click(`#answers [data-index="${correct}"]`);
  expect(state.score).toBe(before + 1);
});
test("state.selected holds the clicked index as a number", () => {
  expect(state.selected).toBe(questions[state.current].correct);
});
test("the correct answer gets the 'correct' class", () => {
  const correct = questions[state.current].correct;
  expect(document.querySelector(`#answers [data-index="${correct}"]`).classList.contains("correct")).toBe(true);
});
test("you can't answer the same question twice", () => {
  const before = state.score;
  chooseAnswer(questions[state.current].correct);
  expect(state.score).toBe(before);
});
test("a wrong answer doesn't change the score and is marked 'wrong'", () => {
  state.current = 1;
  state.selected = null;
  render();
  const before = state.score;
  $click('#answers [data-index="0"]');
  expect(state.score).toBe(before);
  expect(state.selected).toBe(0);
  expect(document.querySelector('#answers [data-index="0"]').classList.contains("wrong")).toBe(true);
});
```

hint: Guard first: `if (isAnswered()) { return; }` — then `state.selected = index;`.
hint: Compare with the current question: `if (index === questions[state.current].correct) { state.score++; }` — and finish with `render();`.
hint: For the listener: `const button = event.target.closest(".answer");` then `chooseAnswer(Number(button.dataset.index));` (check that `button` isn't `null` first).
:::

## Step 4: Next question & the results screen

Once a question is answered, a **Next** button appears. Clicking it either moves to the next question or, after the last one, switches to the **results** screen:

```js
function nextQuestion() {
  if (state.current < questions.length - 1) {
    state.current++;
    state.selected = null; // the new question starts unanswered
  } else {
    state.screen = "results";
  }
  render();
}
```

**Play again** resets the state to how a fresh game begins. We call the same function from the start screen too, so there's exactly one definition of "a new game":

```js
function startGame() {
  state.screen = "question";
  state.current = 0;
  state.score = 0;
  state.selected = null;
  render();
}
```

The results screen turns the score into a percentage and picks a message with a small pure function. Look at how it works for **any** number of questions, because it never assumes there are 3 or 5:

```html run
<style>
  html { background: linear-gradient(135deg, #4338ca, #7c3aed); }
  .quiz { max-width: 400px; margin: 12px auto; padding: 24px; background: white; border-radius: 20px; box-shadow: 0 16px 40px rgba(30, 27, 75, 0.35); }
  .center { text-align: center; }
  .top { display: flex; justify-content: space-between; font-size: 0.85rem; color: #6b7280; }
  h2 { margin: 8px 0 16px; font-size: 1.2rem; }
  .answers { display: grid; gap: 8px; }
  .answer { padding: 10px 14px; text-align: left; background: #f5f3ff; border: 2px solid #ede9fe; border-radius: 12px; }
  .answer.correct { color: #14532d; background: #dcfce7; border-color: #16a34a; }
  .answer.wrong { color: #7f1d1d; background: #fee2e2; border-color: #dc2626; }
  .primary { width: 100%; margin-top: 16px; padding: 10px; color: white; font-weight: 700; background: #7c3aed; border: none; border-radius: 12px; }
  .big { margin: 0; font-size: 3rem; }
</style>

<div class="quiz">
  <section id="start-screen" class="center">
    <h2>JavaScript Quiz 🧠</h2>
    <button id="start-btn" class="primary">Start quiz</button>
  </section>
  <section id="question-screen" hidden>
    <div class="top"><span id="progress"></span><span id="score"></span></div>
    <h2 id="question"></h2>
    <div id="answers" class="answers"></div>
    <button id="next-btn" class="primary" hidden>Next</button>
  </section>
  <section id="results-screen" class="center" hidden>
    <p id="result-emoji" class="big"></p>
    <h2 id="result-score"></h2>
    <p id="result-message"></p>
    <button id="restart-btn" class="primary">Play again</button>
  </section>
</div>

<script>
  const questions = [
    { text: "Which keyword makes a constant?", answers: ["let", "var", "const"], correct: 2 },
    { text: "What does [1, 2, 3].length give?", answers: ["2", "3", "4"], correct: 1 },
    { text: "Which method adds to the end of an array?", answers: ["push", "pop", "shift"], correct: 0 },
  ];
  const state = { screen: "start", current: 0, score: 0, selected: null };

  function isAnswered() {
    return state.selected !== null;
  }

  function getResult(score, total) {
    const percent = Math.round((score / total) * 100);
    if (percent === 100) {
      return { percent, emoji: "🏆", message: "Perfect score!" };
    }
    if (percent >= 60) {
      return { percent, emoji: "🎉", message: "Great job!" };
    }
    return { percent, emoji: "💪", message: "Good effort — try again!" };
  }

  function renderQuestion() {
    const question = questions[state.current];
    const isLast = state.current === questions.length - 1;
    document.querySelector("#progress").textContent = `Question ${state.current + 1} of ${questions.length}`;
    document.querySelector("#score").textContent = `Score: ${state.score}`;
    document.querySelector("#question").textContent = question.text;
    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      if (isAnswered()) {
        button.disabled = true;
        if (index === question.correct) {
          button.classList.add("correct");
        } else if (index === state.selected) {
          button.classList.add("wrong");
        }
      }
      answersEl.append(button);
    });
    const nextBtn = document.querySelector("#next-btn");
    nextBtn.hidden = !isAnswered();
    nextBtn.textContent = isLast ? "See results" : "Next question";
  }

  function renderResults() {
    const result = getResult(state.score, questions.length);
    document.querySelector("#result-emoji").textContent = result.emoji;
    document.querySelector("#result-score").textContent = `You scored ${state.score} / ${questions.length} (${result.percent}%)`;
    document.querySelector("#result-message").textContent = result.message;
  }

  function render() {
    document.querySelector("#start-screen").hidden = state.screen !== "start";
    document.querySelector("#question-screen").hidden = state.screen !== "question";
    document.querySelector("#results-screen").hidden = state.screen !== "results";
    if (state.screen === "question") {
      renderQuestion();
    } else if (state.screen === "results") {
      renderResults();
    }
  }

  // ---- Actions ----
  function startGame() {
    state.screen = "question";
    state.current = 0;
    state.score = 0;
    state.selected = null;
    render();
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return;
    }
    state.selected = index;
    if (index === questions[state.current].correct) {
      state.score++;
    }
    render();
  }

  function nextQuestion() {
    if (state.current < questions.length - 1) {
      state.current++;
      state.selected = null;
    } else {
      state.screen = "results";
    }
    render();
  }

  // ---- Events ----
  document.querySelector("#start-btn").addEventListener("click", startGame);
  document.querySelector("#restart-btn").addEventListener("click", startGame);
  document.querySelector("#next-btn").addEventListener("click", nextQuestion);
  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  render();
</script>
```

Play it through to the end, then press **Play again**. That's a complete game! The Next button even says "See results" on the last question, because `renderQuestion()` checks `isLast`.

:::mistake Forgetting to reset `selected`
If `nextQuestion()` moves to the next question but forgets `state.selected = null`, the new question is drawn as **already answered**: buttons locked, Next showing, no way to choose. Whenever you move to a new "round", ask yourself: *which parts of the state belong to the old round and need resetting?* Here, `selected` does; `score` doesn't (it carries across the whole game).
:::

:::exercise Next and Play again
The screens and rendering are done. Write the two actions:

1. `nextQuestion()` — if there's another question, add 1 to `state.current` and set `state.selected` back to `null`. If this was the last question, set `state.screen` to `"results"`. Then `render()`.
2. `restart()` — put the state back to the beginning of a game: `screen` `"question"`, `current` `0`, `score` `0`, `selected` `null`. Then `render()`.

The **Next** and **Play again** buttons already call these functions.

```html starter
<section id="question-screen">
  <p id="question"></p>
  <button id="next-btn">Next</button>
</section>
<section id="results-screen" hidden>
  <p id="result"></p>
  <button id="restart-btn">Play again</button>
</section>

<script>
  const questions = [
    { text: "2 + 2 = ?", answers: ["3", "4", "5"], correct: 1 },
    { text: "Which is a boolean?", answers: ["true", "\"true\"", "1"], correct: 0 },
    { text: "What is 10 % 3?", answers: ["1", "3", "0"], correct: 0 },
  ];
  const state = { screen: "question", current: 0, score: 0, selected: 1 };

  function render() {
    document.querySelector("#question-screen").hidden = state.screen !== "question";
    document.querySelector("#results-screen").hidden = state.screen !== "results";
    document.querySelector("#question").textContent = questions[state.current].text;
    document.querySelector("#result").textContent = `You scored ${state.score} / ${questions.length}`;
  }

  function nextQuestion() {
    // 1. your code here
  }

  function restart() {
    // 2. your code here
  }

  document.querySelector("#next-btn").addEventListener("click", nextQuestion);
  document.querySelector("#restart-btn").addEventListener("click", restart);
  render();
</script>
```

```html solution
<section id="question-screen">
  <p id="question"></p>
  <button id="next-btn">Next</button>
</section>
<section id="results-screen" hidden>
  <p id="result"></p>
  <button id="restart-btn">Play again</button>
</section>

<script>
  const questions = [
    { text: "2 + 2 = ?", answers: ["3", "4", "5"], correct: 1 },
    { text: "Which is a boolean?", answers: ["true", "\"true\"", "1"], correct: 0 },
    { text: "What is 10 % 3?", answers: ["1", "3", "0"], correct: 0 },
  ];
  const state = { screen: "question", current: 0, score: 0, selected: 1 };

  function render() {
    document.querySelector("#question-screen").hidden = state.screen !== "question";
    document.querySelector("#results-screen").hidden = state.screen !== "results";
    document.querySelector("#question").textContent = questions[state.current].text;
    document.querySelector("#result").textContent = `You scored ${state.score} / ${questions.length}`;
  }

  function nextQuestion() {
    if (state.current < questions.length - 1) {
      state.current++;
      state.selected = null;
    } else {
      state.screen = "results";
    }
    render();
  }

  function restart() {
    state.screen = "question";
    state.current = 0;
    state.score = 0;
    state.selected = null;
    render();
  }

  document.querySelector("#next-btn").addEventListener("click", nextQuestion);
  document.querySelector("#restart-btn").addEventListener("click", restart);
  render();
</script>
```

```js tests
test("nextQuestion() moves to the next question and clears the selected answer", () => {
  state.current = 0;
  state.selected = 2;
  nextQuestion();
  expect(state.current).toBe(1);
  expect(state.selected).toBeNull();
});
test("clicking Next shows the next question's text on the page", () => {
  $click("#next-btn");
  expect(state.current).toBe(2);
  expect(document.querySelector("#question").textContent).toBe(questions[2].text);
});
test("after the last question, nextQuestion() switches to the results screen", () => {
  state.current = questions.length - 1;
  nextQuestion();
  expect(state.screen).toBe("results");
  expect(state.current).toBe(questions.length - 1);
  expect(document.querySelector("#results-screen").hidden).toBe(false);
  expect(document.querySelector("#question-screen").hidden).toBe(true);
});
test("clicking Play again resets the game to question 1 with a score of 0", () => {
  state.score = 2;
  state.selected = 1;
  $click("#restart-btn");
  expect(state.screen).toBe("question");
  expect(state.current).toBe(0);
  expect(state.score).toBe(0);
  expect(state.selected).toBeNull();
});
test("after Play again, the first question is visible again", () => {
  expect(document.querySelector("#question-screen").hidden).toBe(false);
  expect(document.querySelector("#question").textContent).toBe(questions[0].text);
});
```

hint: "Is there another question?" in code: `if (state.current < questions.length - 1) { ... } else { ... }`
hint: In the `if` branch: `state.current++;` and `state.selected = null;`. In the `else` branch: `state.screen = "results";`. Call `render();` at the end.
hint: `restart()` sets four properties of `state` and then calls `render();`.
:::

## Step 5: The countdown timer

Now for pressure: **10 seconds per question**. A timer needs three functions:

- **`startTimer()`** — set `state.timeLeft` to 10 and start a `setInterval` that calls `tick` every second.
- **`tick()`** — take one second off. At zero, stop the timer: time's up, and the question counts as answered (wrong).
- **`stopTimer()`** — `clearInterval` the timer, so it stops ticking.

`setInterval` returns an **ID number**, and that ID is the *only* way to stop the timer later. So we keep it in a variable, `timerId`. It isn't part of `state`, because nothing on screen is drawn from it. It's a handle we keep for one reason only: stopping the timer.

Here's the trap that catches almost everyone. Try this demo: click **Start (buggy)** three times quickly and watch the clock.

```html run
<style>
  .clock { margin: 0 0 12px; font-size: 3rem; font-weight: 800; color: #7c3aed; }
</style>

<p id="clock" class="clock">10</p>
<button id="buggy">Start (buggy)</button>
<button id="fixed">Start (fixed)</button>

<script>
  const clock = document.querySelector("#clock");
  let timeLeft = 10;
  let timerId = null;

  function tick() {
    timeLeft--;
    if (timeLeft <= 0) {
      timeLeft = 0;
      clearInterval(timerId);
    }
    clock.textContent = timeLeft;
  }

  // ❌ Starts a NEW interval on every click and forgets the old one
  document.querySelector("#buggy").addEventListener("click", () => {
    timeLeft = 10;
    timerId = setInterval(tick, 1000);
  });

  // ✅ Stops the old interval first, so only one ever runs
  document.querySelector("#fixed").addEventListener("click", () => {
    clearInterval(timerId);
    timeLeft = 10;
    timerId = setInterval(tick, 1000);
  });
</script>
```

Three clicks start **three** intervals, so the clock drops 3 seconds every second. Worse, `timerId` only remembers the *last* one: the other two become **orphaned timers** — still running, but nothing can stop them anymore (press **Run** to clear them). The fix is a rule worth memorizing: **always stop the old timer before starting a new one.** That's why our `startTimer()` begins by calling `stopTimer()`:

```js
const SECONDS_PER_QUESTION = 10;
let timerId = null;

function startTimer() {
  stopTimer(); // never run two timers at once
  state.timeLeft = SECONDS_PER_QUESTION;
  timerId = setInterval(tick, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function tick() {
  state.timeLeft--;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    stopTimer(); // time's up
  }
  render();
}
```

Then three small changes connect the timer to the game:

- `isAnswered()` becomes `state.selected !== null || state.timeLeft === 0`. A question is finished when you've chosen **or** time ran out. Because `render()` and `chooseAnswer()` both ask `isAnswered()`, this one change locks the buttons and shows Next when time runs out — for free.
- `startGame()` and `nextQuestion()` call `startTimer()` when a new question appears.
- `chooseAnswer()` calls `stopTimer()`, so the clock freezes once you've answered.

:::quiz
This version of `startTimer()` forgets to stop the old timer, and it gets called twice in a row. What happens?

```js
function startTimer() {
  state.timeLeft = 10;
  timerId = setInterval(tick, 1000);
}

startTimer();
startTimer();
```

- [ ] The second call replaces the first timer, so it counts down normally
- [x] The clock drops 2 seconds every second, and `stopTimer()` can only stop one of the two timers
- [ ] JavaScript throws an error, because only one interval can run at a time
---
Every `setInterval` call creates a **separate** timer. Storing the second ID in `timerId` doesn't stop the first timer — it only forgets the first timer's ID. Now two timers call `tick` every second, and `stopTimer()` can only clear the one whose ID it still has. Calling `stopTimer()` at the start of `startTimer()` rules this out on every path, without you having to think through each one.
:::

:::exercise Make the clock tick
`stopTimer()`, `isAnswered()`, `chooseAnswer()` and `render()` are written for you. Write the other two timer functions:

1. `tick()` — take 1 off `state.timeLeft`. If it reaches `0` (or less), set it to exactly `0` and call `stopTimer()`. Then call `render()`.
2. `startTimer()` — first call `stopTimer()`, then set `state.timeLeft` to `SECONDS_PER_QUESTION`, then start `setInterval(tick, 1000)` and store its ID in `timerId`.

The tests wait for real seconds to pass, so they take a few moments to run.

```html starter
<p>⏱ <span id="timer"></span></p>
<p id="question"></p>
<div id="answers"></div>
<button id="next-btn" hidden>Next</button>

<script>
  const SECONDS_PER_QUESTION = 10;
  const questions = [{ text: "3 * 3 = ?", answers: ["6", "9", "33"], correct: 1 }];
  const state = { screen: "question", current: 0, score: 0, selected: null, timeLeft: SECONDS_PER_QUESTION };
  let timerId = null;

  function isAnswered() {
    return state.selected !== null || state.timeLeft === 0;
  }

  function render() {
    const question = questions[state.current];
    document.querySelector("#timer").textContent = `${state.timeLeft}s`;
    document.querySelector("#question").textContent = question.text;
    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      button.disabled = isAnswered();
      answersEl.append(button);
    });
    document.querySelector("#next-btn").hidden = !isAnswered();
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function tick() {
    // 1. your code here
  }

  function startTimer() {
    // 2. your code here
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return;
    }
    state.selected = index;
    stopTimer();
    render();
  }

  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  startTimer();
  render();
</script>
```

```html solution
<p>⏱ <span id="timer"></span></p>
<p id="question"></p>
<div id="answers"></div>
<button id="next-btn" hidden>Next</button>

<script>
  const SECONDS_PER_QUESTION = 10;
  const questions = [{ text: "3 * 3 = ?", answers: ["6", "9", "33"], correct: 1 }];
  const state = { screen: "question", current: 0, score: 0, selected: null, timeLeft: SECONDS_PER_QUESTION };
  let timerId = null;

  function isAnswered() {
    return state.selected !== null || state.timeLeft === 0;
  }

  function render() {
    const question = questions[state.current];
    document.querySelector("#timer").textContent = `${state.timeLeft}s`;
    document.querySelector("#question").textContent = question.text;
    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      button.disabled = isAnswered();
      answersEl.append(button);
    });
    document.querySelector("#next-btn").hidden = !isAnswered();
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function tick() {
    state.timeLeft--;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      stopTimer();
    }
    render();
  }

  function startTimer() {
    stopTimer();
    state.timeLeft = SECONDS_PER_QUESTION;
    timerId = setInterval(tick, 1000);
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return;
    }
    state.selected = index;
    stopTimer();
    render();
  }

  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  startTimer();
  render();
</script>
```

```js tests
test("tick() takes 1 second off timeLeft and shows it on the page", () => {
  stopTimer();
  state.selected = null;
  state.timeLeft = 5;
  tick();
  expect(state.timeLeft).toBe(4);
  expect(document.querySelector("#timer").textContent).toContain("4");
});
test("when the time reaches 0, the question counts as answered", () => {
  state.timeLeft = 1;
  tick();
  expect(state.timeLeft).toBe(0);
  expect(isAnswered()).toBe(true);
  expect(document.querySelector("#next-btn").hidden).toBe(false);
});
test("startTimer() resets the clock and counts down once per second", async () => {
  startTimer();
  expect(state.timeLeft).toBe(SECONDS_PER_QUESTION);
  await $wait(1400);
  expect(state.timeLeft).toBe(SECONDS_PER_QUESTION - 1);
  stopTimer();
});
test("calling startTimer() twice still counts only one second per second", async () => {
  startTimer();
  startTimer();
  await $wait(1400);
  expect(state.timeLeft).toBe(SECONDS_PER_QUESTION - 1);
  stopTimer();
});
test("answering a question freezes the clock", async () => {
  state.selected = null;
  startTimer();
  render();
  $click("#answers .answer");
  const frozen = state.timeLeft;
  await $wait(1400);
  expect(state.timeLeft).toBe(frozen);
  stopTimer();
});
```

hint: `tick()`: `state.timeLeft--;` then `if (state.timeLeft <= 0) { state.timeLeft = 0; stopTimer(); }` and finally `render();`.
hint: `startTimer()` starts with `stopTimer();` — that line is what keeps two timers from running at once.
hint: Store the ID: `timerId = setInterval(tick, 1000);` — without it, `stopTimer()` has nothing to stop.
:::

## The finished app

Here's the complete quiz with five questions, the timer, a progress bar, feedback text and the results screen. The timer turns red for the last 3 seconds. Let it run out on a question to see "Time's up!".

```html run
<style>
  html { background: linear-gradient(135deg, #4338ca, #7c3aed); }
  .quiz { max-width: 400px; margin: 12px auto; padding: 24px; background: white; border-radius: 20px; box-shadow: 0 16px 40px rgba(30, 27, 75, 0.35); }
  .center { text-align: center; }
  .top { display: flex; justify-content: space-between; font-size: 0.85rem; color: #6b7280; }
  .timer { font-weight: 700; color: #7c3aed; }
  .timer.urgent { color: #dc2626; }
  .bar { height: 6px; margin: 8px 0 14px; background: #ede9fe; border-radius: 3px; overflow: hidden; }
  .bar-fill { height: 100%; background: #7c3aed; transition: width 0.3s; }
  h2 { margin: 0 0 16px; font-size: 1.2rem; }
  .answers { display: grid; gap: 8px; }
  .answer { padding: 10px 14px; text-align: left; background: #f5f3ff; border: 2px solid #ede9fe; border-radius: 12px; }
  .answer:hover:enabled { border-color: #7c3aed; }
  .answer.correct { color: #14532d; background: #dcfce7; border-color: #16a34a; }
  .answer.wrong { color: #7f1d1d; background: #fee2e2; border-color: #dc2626; }
  .feedback { min-height: 1.5em; margin: 12px 0 0; font-weight: 600; }
  .primary { width: 100%; margin-top: 12px; padding: 10px; color: white; font-weight: 700; background: #7c3aed; border: none; border-radius: 12px; }
  .primary:hover { background: #6d28d9; }
  .big { margin: 0; font-size: 3rem; }
</style>

<div class="quiz">
  <section id="start-screen" class="center">
    <h2>JavaScript Quiz 🧠</h2>
    <p id="intro"></p>
    <button id="start-btn" class="primary">Start quiz</button>
  </section>

  <section id="question-screen" hidden>
    <div class="top"><span id="progress"></span><span id="timer" class="timer"></span></div>
    <div class="bar"><div id="bar-fill" class="bar-fill"></div></div>
    <h2 id="question"></h2>
    <div id="answers" class="answers"></div>
    <p id="feedback" class="feedback"></p>
    <button id="next-btn" class="primary" hidden>Next</button>
  </section>

  <section id="results-screen" class="center" hidden>
    <p id="result-emoji" class="big"></p>
    <h2 id="result-score"></h2>
    <p id="result-message"></p>
    <button id="restart-btn" class="primary">Play again</button>
  </section>
</div>

<script>
  // ---- Data ----
  const questions = [
    { text: "Which keyword creates a variable that can't be reassigned?", answers: ["let", "var", "const", "static"], correct: 2 },
    { text: "What does [1, 2, 3].length give?", answers: ["2", "3", "4", "undefined"], correct: 1 },
    { text: "Which array method adds an item to the end?", answers: ["push", "pop", "shift", "slice"], correct: 0 },
    { text: "What does typeof null give?", answers: ["null", "undefined", "object", "number"], correct: 2 },
    { text: "Which event fires when a form is sent?", answers: ["click", "submit", "send", "input"], correct: 1 },
  ];
  const SECONDS_PER_QUESTION = 10;

  // ---- State ----
  const state = {
    screen: "start", // "start" | "question" | "results"
    current: 0,
    score: 0,
    selected: null,
    timeLeft: SECONDS_PER_QUESTION,
  };
  let timerId = null;

  // ---- Helpers ----
  function isAnswered() {
    return state.selected !== null || state.timeLeft === 0;
  }

  function getResult(score, total) {
    const percent = Math.round((score / total) * 100);
    if (percent === 100) {
      return { percent, emoji: "🏆", message: "Perfect score! You're a JavaScript wizard." };
    }
    if (percent >= 60) {
      return { percent, emoji: "🎉", message: "Great job — you really know your stuff!" };
    }
    return { percent, emoji: "💪", message: "Good effort! Review the lessons and try again." };
  }

  // ---- Render ----
  function renderTimer() {
    const timerEl = document.querySelector("#timer");
    timerEl.textContent = `⏱ ${state.timeLeft}s`;
    timerEl.classList.toggle("urgent", state.timeLeft <= 3);
  }

  function renderQuestion() {
    const question = questions[state.current];
    const answered = isAnswered();
    const isLast = state.current === questions.length - 1;

    document.querySelector("#progress").textContent = `Question ${state.current + 1} of ${questions.length}`;
    const done = state.current + (answered ? 1 : 0);
    document.querySelector("#bar-fill").style.width = `${(done / questions.length) * 100}%`;
    renderTimer();
    document.querySelector("#question").textContent = question.text;

    const answersEl = document.querySelector("#answers");
    answersEl.innerHTML = "";
    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.textContent = answer;
      button.dataset.index = index;
      if (answered) {
        button.disabled = true;
        if (index === question.correct) {
          button.classList.add("correct");
        } else if (index === state.selected) {
          button.classList.add("wrong");
        }
      }
      answersEl.append(button);
    });

    let feedback = "";
    if (state.selected === question.correct) {
      feedback = "✅ Correct!";
    } else if (state.selected !== null) {
      feedback = `❌ The answer was "${question.answers[question.correct]}".`;
    } else if (state.timeLeft === 0) {
      feedback = "⏰ Time's up!";
    }
    document.querySelector("#feedback").textContent = feedback;

    const nextBtn = document.querySelector("#next-btn");
    nextBtn.hidden = !answered;
    nextBtn.textContent = isLast ? "See results" : "Next question";
  }

  function renderResults() {
    const result = getResult(state.score, questions.length);
    document.querySelector("#result-emoji").textContent = result.emoji;
    document.querySelector("#result-score").textContent = `You scored ${state.score} / ${questions.length} (${result.percent}%)`;
    document.querySelector("#result-message").textContent = result.message;
  }

  function render() {
    document.querySelector("#start-screen").hidden = state.screen !== "start";
    document.querySelector("#question-screen").hidden = state.screen !== "question";
    document.querySelector("#results-screen").hidden = state.screen !== "results";
    if (state.screen === "start") {
      document.querySelector("#intro").textContent = `${questions.length} questions · ${SECONDS_PER_QUESTION} seconds each`;
    } else if (state.screen === "question") {
      renderQuestion();
    } else if (state.screen === "results") {
      renderResults();
    }
  }

  // ---- Timer ----
  function startTimer() {
    stopTimer();
    state.timeLeft = SECONDS_PER_QUESTION;
    timerId = setInterval(tick, 1000);
  }

  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
  }

  function tick() {
    state.timeLeft--;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      stopTimer();
      render(); // time's up: lock the answers and show Next
    } else {
      renderTimer(); // only the clock changed: don't rebuild the buttons
    }
  }

  // ---- Actions ----
  function startGame() {
    state.screen = "question";
    state.current = 0;
    state.score = 0;
    state.selected = null;
    startTimer();
    render();
  }

  function chooseAnswer(index) {
    if (isAnswered()) {
      return;
    }
    state.selected = index;
    if (index === questions[state.current].correct) {
      state.score++;
    }
    stopTimer();
    render();
  }

  function nextQuestion() {
    if (state.current < questions.length - 1) {
      state.current++;
      state.selected = null;
      startTimer();
    } else {
      stopTimer();
      state.screen = "results";
    }
    render();
  }

  // ---- Events ----
  document.querySelector("#start-btn").addEventListener("click", startGame);
  document.querySelector("#restart-btn").addEventListener("click", startGame);
  document.querySelector("#next-btn").addEventListener("click", nextQuestion);
  document.querySelector("#answers").addEventListener("click", (event) => {
    const button = event.target.closest(".answer");
    if (button) {
      chooseAnswer(Number(button.dataset.index));
    }
  });

  render();
</script>
```

Notice that the quiz only starts its timer when you press **Start quiz**. A timer that started the moment the page loaded would already be counting while the player reads the start screen. The start screen's "5 questions · 10 seconds each" line is drawn from the data too, so it can never disagree with the real quiz.

One more change from Step 5: while time is left, `tick()` now redraws **only the clock** (`renderTimer()`). A full `render()` rebuilds the answer buttons, and doing that every second has two nasty side effects. A keyboard user who pressed <kbd>Tab</kbd> to reach an answer loses their place, because the focused button is thrown away. And a click that happens just as the clock ticks can get lost, because the button you pressed down on is replaced before you let go. When time runs out, the whole question really does change (locked buttons, feedback, Next), so `tick()` calls the full `render()` then.

### Make it your own

- **More questions:** add your own objects to `questions`. Nothing else needs to change — that's the reward for keeping content as data.
- **Shuffle:** shuffle the questions at the start of each game, so every round feels new. (Search for the "Fisher–Yates shuffle".)
- **High score:** save the best score in `localStorage` and show "New high score!" on the results screen.
- **Keyboard play:** let keys <kbd>1</kbd>–<kbd>4</kbd> choose answers with a `keydown` listener that calls `chooseAnswer(Number(event.key) - 1)` (first check that the question screen is showing and the number is in range!).
- **Questions from the internet:** the free Open Trivia Database API returns questions as JSON. With `fetch` and a little reshaping, your game can have thousands of questions. (The next project is all about `fetch`.)

:::try
Add a sixth question to the `questions` array in the finished app — for example `{ text: "What does 2 ** 3 give?", answers: ["6", "8", "9"], correct: 1 }` — and run it. The start screen, progress text, progress bar, "See results" button and score percentage all adjust by themselves.
:::

## Recap

You built a full game with multiple screens, scoring and a timer, and kept it manageable by putting content in data and the game in one state object.

:::summary
- Store content as **data**: an array of objects like `{ text, answers, correct }`. Code that loops over data works for any number of items, and new content needs no code changes.
- Store the correct answer as an **index** (`correct: 2`), then check with `clickedIndex === question.correct`.
- Use one `screen` value in state (`"start"`, `"question"`, `"results"`) instead of several booleans, so the app can never show two screens at once.
- Hide and show elements with `element.hidden = true/false`. A CSS `display` rule on the same element can override `hidden`.
- A helper like `isAnswered()` keeps every part of the app in agreement about a rule. Change the helper, and every place that uses it follows.
- When moving to a new round, reset the round-specific state (like `selected`) but keep game-wide state (like `score`).
- Keep the ID from `setInterval` in a variable and stop it with `clearInterval(timerId)`. Always stop the old timer before starting a new one, or the timers pile up.
:::

:::glossary
- **Data-driven**: Code that gets its content (questions, products, levels) from data instead of having it written into the logic.
- **Impossible state**: A combination of values that should never happen, like being on two screens at once. Good state design makes it impossible to even store.
- **Screen (view state)**: A value in state that says which "page" of a single-page app is showing, such as `"start"` or `"results"`.
- **Orphaned timer**: A timer that keeps running after your code has lost its ID, so nothing can stop it anymore.
:::

Next up: [Project: API Explorer](lesson:project-api-explorer) — load real data from the internet with `fetch`, handle loading and errors gracefully, and build a searchable directory.
