---
id: project-tip-calculator
title: Project: Tip Calculator
subtitle: A form that does the math while you type
minutes: 40
---

Five friends, one restaurant bill, and everyone pulls out their phone to work out who owes what. A tip calculator solves that in seconds, and it's a perfect second project. It's a **form that calculates as you type**: the same idea behind checkout pages, loan calculators, currency converters and every "split the bill" app. Along the way you'll learn to turn messy user input into clean numbers, catch mistakes with friendly messages, and show money the way people expect to see it.

:::goals
- Separate an app into **read → validate → calculate → show** steps
- Write the math as a pure function you can test in the console
- Update results live with the `input` event
- Validate input and show friendly, inline error messages
- Format money properly with `Intl.NumberFormat`
:::

## What we're building

Our **Split the Bill** calculator will have:

- A **Bill** amount input
- **Tip** buttons for 10%, 15% and 20%, plus a **Custom** tip input
- A **People** input (how many ways to split)
- Live results: **tip per person** and **total per person**, updated on every keystroke
- **Friendly error messages** for impossible values (a negative bill, 0 people, 2.5 people…)
- Results shown as proper money, like `$1,234.50`
- A **Reset** button

We'll follow the same plan as the counter: **HTML structure → state → render → events → polish**. But this app has a new shape. Data flows through it like water through pipes:

```text
user types ──► read ──► validate ──► calculate ──► format ──► show
 (strings)    (numbers)  (errors?)    (numbers)    ("$7.50")
```

Each arrow will be its own small function. When something goes wrong, you'll know exactly which pipe to check.

:::analogy
Think of a kitchen scale. You don't press a "weigh" button — the moment you pour in more flour, the display changes. The scale also refuses to show nonsense: take everything off and it shows `0`, not an error. Our calculator works the same way: it re-calculates on every keystroke and calmly handles strange input.
:::

:::realworld
- Food delivery apps like Uber Eats show 10% / 15% / 20% tip buttons at checkout, with a custom option — exactly what we're building.
- Banking apps, mortgage calculators and currency converters are all "form → live calculation" apps.
- Apps like Splitwise exist only to split bills fairly between friends.
:::

## Step 1: The HTML form

As always, we start with what the user sees and no JavaScript. Look at the decisions in this HTML:

- Everything sits inside one **`<form>`**. Later, a single `input` listener on the form will hear every field, because `input` events bubble up.
- Each input has a **`<label for="...">`**. Clicking the label focuses the input, and screen readers read it aloud.
- **`type="number"`** shows a number keyboard on phones. Careful, though: its `.value` is **still a string**.
- The tip buttons are **`type="button"`**. Inside a form, a plain `<button>` is a *submit* button, and clicking it would submit (reload) the page.
- Each tip button stores its percent in **`data-tip`**, so JavaScript can read it later with `button.dataset.tip`.

```html run
<style>
  html { background: #e6f4f1; }
  .calc { max-width: 340px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(19, 78, 74, 0.15); }
  h1 { margin: 0 0 8px; font-size: 1.2rem; color: #134e4a; }
  label, .label { display: block; margin: 12px 0 4px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
  input { width: 100%; box-sizing: border-box; font-size: 1.1rem; text-align: right; }
  .tips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .tips button { padding: 8px 0; color: white; background: #134e4a; border: none; }
  .tips button:hover { background: #0f766e; }
  .tips button.active { color: #134e4a; background: #5eead4; font-weight: 700; }
  .tips input { font-size: 0.95rem; }
  .results { margin-top: 16px; padding: 16px; color: white; background: #134e4a; border-radius: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row strong { font-size: 1.6rem; color: #5eead4; }
</style>

<form id="tip-form" class="calc">
  <h1>Split the bill</h1>
  <label for="bill">Bill</label>
  <input id="bill" type="number" min="0" step="0.01" placeholder="0.00">

  <span class="label">Tip</span>
  <div class="tips">
    <button type="button" data-tip="10">10%</button>
    <button type="button" data-tip="15" class="active">15%</button>
    <button type="button" data-tip="20">20%</button>
    <input id="custom-tip" type="number" min="0" placeholder="Custom" aria-label="Custom tip percent">
  </div>

  <label for="people">People</label>
  <input id="people" type="number" min="1" step="1" value="1">

  <div class="results">
    <div class="row"><span>Tip / person</span><strong id="tip-each">$0.00</strong></div>
    <div class="row"><span>Total / person</span><strong id="total-each">$0.00</strong></div>
  </div>
</form>
```

You can type into the fields, but the results never change. The structure is ready; the brain comes next.

## Step 2: The math, as a pure function

Before touching the page, we solve the actual problem: **the math**. And we write it as a **pure function** — one that only takes inputs and returns an answer. It doesn't read inputs from the page, it doesn't write anything to the page, it doesn't log anything.

Why be so strict? Because a function that never touches the DOM can be tested right here in the console, and reused anywhere: in this page, in a phone app, on a server. If the results ever look wrong, you test this one function and know for sure whether the math or the page is to blame.

```js run
function calculateTip(bill, tipPercent, people) {
  const tip = bill * tipPercent / 100;
  return {
    tipPerPerson: tip / people,
    totalPerPerson: (bill + tip) / people,
  };
}

console.log(calculateTip(100, 15, 1)); // { tipPerPerson: 15, totalPerPerson: 115 }
console.log(calculateTip(50, 15, 2)); // { tipPerPerson: 3.75, totalPerPerson: 28.75 }
console.log(calculateTip(100, 10, 3)); // { tipPerPerson: 3.3333333333333335, totalPerPerson: 36.666666666666664 }
```

The function returns an **object** with two named results, so the caller can pick what it needs. Look at the last line: `3.3333333333333335` is correct math, but nobody wants to see it on a receipt. We'll keep full precision for the math and only round when **showing** the number (Step 6). Rounding too early makes errors pile up.

:::quiz
What does `calculateTip(60, 20, 3)` return?

- [ ] `{ tipPerPerson: 12, totalPerPerson: 72 }`
- [x] `{ tipPerPerson: 4, totalPerPerson: 24 }`
- [ ] `{ tipPerPerson: 4, totalPerPerson: 20 }`
---
The tip is 20% of 60, which is `12`. Split between 3 people, that's `4` each. The total is `60 + 12 = 72`, split 3 ways: `24` each. The first option forgot to divide by the number of people; the third forgot to add the tip to the total.
:::

:::exercise The tip formula
Write the pure function `calculateTip(bill, tipPercent, people)`. It must **return** an object with two properties:

- `tipPerPerson` — the tip (`tipPercent` percent of `bill`) divided by `people`
- `totalPerPerson` — the bill plus the tip, divided by `people`

Example: `calculateTip(100, 15, 1)` → `{ tipPerPerson: 15, totalPerPerson: 115 }`

```js starter
function calculateTip(bill, tipPercent, people) {
  // your code here
}
```

```js solution
function calculateTip(bill, tipPercent, people) {
  const tip = bill * tipPercent / 100;
  return {
    tipPerPerson: tip / people,
    totalPerPerson: (bill + tip) / people,
  };
}
```

```js tests
test("calculateTip(100, 15, 1) returns { tipPerPerson: 15, totalPerPerson: 115 }", () => {
  const result = calculateTip(100, 15, 1);
  expect(result).toBeDefined();
  expect(result.tipPerPerson).toBeCloseTo(15);
  expect(result.totalPerPerson).toBeCloseTo(115);
});
test("splits between people: calculateTip(60, 20, 3) gives 4 and 24", () => {
  const result = calculateTip(60, 20, 3);
  expect(result.tipPerPerson).toBeCloseTo(4);
  expect(result.totalPerPerson).toBeCloseTo(24);
});
test("a 0% tip works: calculateTip(80, 0, 4) gives 0 and 20", () => {
  const result = calculateTip(80, 0, 4);
  expect(result.tipPerPerson).toBe(0);
  expect(result.totalPerPerson).toBeCloseTo(20);
});
test("works with decimals: calculateTip(45.5, 18, 2) gives about 4.095 and 26.845", () => {
  const result = calculateTip(45.5, 18, 2);
  expect(result.tipPerPerson).toBeCloseTo(4.095, 3);
  expect(result.totalPerPerson).toBeCloseTo(26.845, 3);
});
```

hint: First work out the whole tip: `const tip = bill * tipPercent / 100;`
hint: Then return an object: `return { tipPerPerson: ..., totalPerPerson: ... };`
hint: The total per person is `(bill + tip) / people` — the parentheses make the addition happen before the division.
:::

## Step 3: Live updates as you type

Now we connect the math to the page. First, a state question: **what does this app need to remember?**

- The bill and the number of people? The **inputs already remember them** — the browser keeps whatever the user typed. Copying them into variables would mean keeping two copies in sync, which is exactly the bug we avoided in the counter.
- The results? **Never stored.** They are **derived values**: we can always calculate them fresh from the inputs.
- The selected tip button? Buttons don't hold a value the way inputs do, so this one needs a variable: `let tipPercent = 15;`

So our state is "the form, plus `tipPercent`". Our `render()` function reads the inputs, runs the math and shows the result. A single `input` listener on the **form** calls it after every keystroke in any field:

```html run
<style>
  html { background: #e6f4f1; }
  .calc { max-width: 340px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(19, 78, 74, 0.15); }
  h1 { margin: 0 0 8px; font-size: 1.2rem; color: #134e4a; }
  label { display: block; margin: 12px 0 4px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
  input { width: 100%; box-sizing: border-box; font-size: 1.1rem; text-align: right; }
  .results { margin-top: 16px; padding: 16px; color: white; background: #134e4a; border-radius: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row strong { font-size: 1.6rem; color: #5eead4; }
</style>

<form id="tip-form" class="calc">
  <h1>Split the bill <small>(15% tip)</small></h1>
  <label for="bill">Bill</label>
  <input id="bill" type="number" min="0" step="0.01" placeholder="0.00">
  <label for="people">People</label>
  <input id="people" type="number" min="1" step="1" value="1">
  <div class="results">
    <div class="row"><span>Tip / person</span><strong id="tip-each">$0.00</strong></div>
    <div class="row"><span>Total / person</span><strong id="total-each">$0.00</strong></div>
  </div>
</form>

<script>
  const form = document.querySelector("#tip-form");
  const billInput = document.querySelector("#bill");
  const peopleInput = document.querySelector("#people");
  const tipEachEl = document.querySelector("#tip-each");
  const totalEachEl = document.querySelector("#total-each");

  let tipPercent = 15; // fixed for now: the buttons come in Step 4

  function calculateTip(bill, tipPercent, people) {
    const tip = bill * tipPercent / 100;
    return { tipPerPerson: tip / people, totalPerPerson: (bill + tip) / people };
  }

  function render() {
    const bill = Number(billInput.value);     // "" becomes 0
    const people = Number(peopleInput.value);
    const result = calculateTip(bill, tipPercent, people);
    tipEachEl.textContent = "$" + result.tipPerPerson.toFixed(2);
    totalEachEl.textContent = "$" + result.totalPerPerson.toFixed(2);
  }

  form.addEventListener("input", render);
  form.addEventListener("submit", (event) => event.preventDefault()); // safety net: never reload

  render();
</script>
```

Type a bill like `84` and change the people to `4` — the results follow every keystroke. Three details:

- **`input` vs `change`:** the `input` event fires on *every* keystroke; `change` fires only when you leave the field. For "live" apps, `input` is what you want.
- **`Number(...)`** turns the input's string into a number. An empty field gives `""`, and `Number("")` is `0`, which is a sensible "nothing typed yet" value for the bill.
- Many forms **submit** when you press <kbd>Enter</kbd> (for example, any form with a submit button), which reloads the page. Ours has no submit button, but we cancel the `submit` event anyway as a safety net, in case someone adds one later.

:::try
With a bill typed in, set **People** to `0`, or clear it completely. The results show `$Infinity` — dividing by zero! (With an empty bill you'd see `$NaN` instead, because `0 / 0` isn't a number.) Catching this is the job of validation, in Step 5.
:::

:::mistake Forgetting to convert the input to a number
Input values are **always strings**. Some math still "works" by accident, which makes this bug sneaky:

```js run
const bill = "50"; // what billInput.value gives you
const tip = bill * 0.15;
console.log(tip); // 7.5      (* converts the string to a number)
console.log(bill + tip); // 507.5    (+ glues text together!)
```

`*` and `/` convert strings to numbers automatically, but `+` joins text. Fix: convert once, right where you read the input: `const bill = Number(billInput.value);`
:::

:::quiz
A user types `40` into the bill input. What does this code show?

```js
const bill = billInput.value;
console.log(bill + 10);
```

- [ ] 50
- [x] 4010
- [ ] NaN
- [ ] An error
---
`billInput.value` is the **string** `"40"`. With a string on one side, `+` joins text, giving `"4010"`. Always convert input values with `Number()` before doing math.
:::

## Step 4: Choosing the tip

Now the tip buttons. When a button is clicked, we update the state (`tipPercent`) and call `render()` — the same rhythm as the counter. There are only three fixed buttons, so we can give each one its own listener with `forEach`. (Event delegation shines when items are created and removed over time, as in the to-do list project. For three buttons that never change, either approach is fine.)

There's also the **Custom** tip input. A little design decision: what if the user clicks 20% *and* types a custom tip? Only one can win, so:

- Clicking a button sets `tipPercent` and **clears** the custom input.
- Typing a custom tip sets `tipPercent` to that number. If the custom field is emptied again, we fall back to the default 15%.

And which button looks "active"? That depends only on the state, so it goes in `render()`: a button is active when its `data-tip` matches `tipPercent` and no custom tip is typed.

```html run
<style>
  html { background: #e6f4f1; }
  .calc { max-width: 340px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(19, 78, 74, 0.15); }
  h1 { margin: 0 0 8px; font-size: 1.2rem; color: #134e4a; }
  label, .label { display: block; margin: 12px 0 4px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
  input { width: 100%; box-sizing: border-box; font-size: 1.1rem; text-align: right; }
  .tips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .tips button { padding: 8px 0; color: white; background: #134e4a; border: none; }
  .tips button:hover { background: #0f766e; }
  .tips button.active { color: #134e4a; background: #5eead4; font-weight: 700; }
  .tips input { font-size: 0.95rem; }
  .results { margin-top: 16px; padding: 16px; color: white; background: #134e4a; border-radius: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row strong { font-size: 1.6rem; color: #5eead4; }
</style>

<form id="tip-form" class="calc">
  <h1>Split the bill</h1>
  <label for="bill">Bill</label>
  <input id="bill" type="number" min="0" step="0.01" value="84">
  <span class="label">Tip</span>
  <div class="tips">
    <button type="button" data-tip="10">10%</button>
    <button type="button" data-tip="15">15%</button>
    <button type="button" data-tip="20">20%</button>
    <input id="custom-tip" type="number" min="0" placeholder="Custom" aria-label="Custom tip percent">
  </div>
  <label for="people">People</label>
  <input id="people" type="number" min="1" step="1" value="4">
  <div class="results">
    <div class="row"><span>Tip / person</span><strong id="tip-each">$0.00</strong></div>
    <div class="row"><span>Total / person</span><strong id="total-each">$0.00</strong></div>
  </div>
</form>

<script>
  const form = document.querySelector("#tip-form");
  const billInput = document.querySelector("#bill");
  const customTipInput = document.querySelector("#custom-tip");
  const peopleInput = document.querySelector("#people");
  const tipButtons = document.querySelectorAll(".tips button");

  const DEFAULT_TIP = 15;
  let tipPercent = DEFAULT_TIP;

  function calculateTip(bill, tipPercent, people) {
    const tip = bill * tipPercent / 100;
    return { tipPerPerson: tip / people, totalPerPerson: (bill + tip) / people };
  }

  function render() {
    tipButtons.forEach((button) => {
      const isSelected = customTipInput.value === "" && Number(button.dataset.tip) === tipPercent;
      button.classList.toggle("active", isSelected);
    });
    const result = calculateTip(Number(billInput.value), tipPercent, Number(peopleInput.value));
    document.querySelector("#tip-each").textContent = "$" + result.tipPerPerson.toFixed(2);
    document.querySelector("#total-each").textContent = "$" + result.totalPerPerson.toFixed(2);
  }

  tipButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tipPercent = Number(button.dataset.tip); // "20" → 20
      customTipInput.value = "";                // a button replaces any custom tip
      render();
    });
  });

  form.addEventListener("input", (event) => {
    if (event.target === customTipInput) {
      tipPercent = customTipInput.value === "" ? DEFAULT_TIP : Number(customTipInput.value);
    }
    render();
  });
  form.addEventListener("submit", (event) => event.preventDefault());

  render();
</script>
```

Notice `Number(button.dataset.tip)`. Like input values, **`dataset` values are always strings**. Without `Number()`, the check `"15" === 15` would be `false`, and no button would ever light up.

:::quiz
In the HTML, the tip buttons are written as `<button type="button" data-tip="10">`. What would happen if you left out `type="button"`?

- [ ] Nothing — `type="button"` is the default for buttons
- [x] Clicking a tip button would also submit the form
- [ ] The button couldn't be clicked at all
---
Inside a `<form>`, a `<button>` without a `type` is a **submit** button. Clicking it submits the form, which normally reloads the page and wipes what the user typed. Always write `type="button"` for buttons in a form that shouldn't submit it.
:::

:::exercise Make the tip buttons work
The bill is fixed at `$80`. Make the tip buttons work:

1. When a tip button is clicked, set `tipPercent` to its `data-tip` value **as a number**, then call `update()`.
2. Inside `update()`, give the `"active"` class to the selected button only (and remove it from the others). On page load, the 15% button should be active.

Example: clicking **20%** shows `$16.00` and highlights only the 20% button.

```html starter
<style>.tips .active { color: white; background: #134e4a; }</style>

<p>Bill: $80</p>
<div class="tips">
  <button type="button" data-tip="10">10%</button>
  <button type="button" data-tip="15">15%</button>
  <button type="button" data-tip="20">20%</button>
</div>
<p>Tip: <strong id="tip-total">$0.00</strong></p>

<script>
  const bill = 80;
  const tipButtons = document.querySelectorAll(".tips button");
  const tipTotalEl = document.querySelector("#tip-total");

  let tipPercent = 15;

  function update() {
    const tip = bill * tipPercent / 100;
    tipTotalEl.textContent = "$" + tip.toFixed(2);
    // 2. Give the "active" class to the selected button only
  }

  // 1. When a tip button is clicked: set tipPercent (as a number), then update()

  update();
</script>
```

```html solution
<style>.tips .active { color: white; background: #134e4a; }</style>

<p>Bill: $80</p>
<div class="tips">
  <button type="button" data-tip="10">10%</button>
  <button type="button" data-tip="15">15%</button>
  <button type="button" data-tip="20">20%</button>
</div>
<p>Tip: <strong id="tip-total">$0.00</strong></p>

<script>
  const bill = 80;
  const tipButtons = document.querySelectorAll(".tips button");
  const tipTotalEl = document.querySelector("#tip-total");

  let tipPercent = 15;

  function update() {
    const tip = bill * tipPercent / 100;
    tipTotalEl.textContent = "$" + tip.toFixed(2);
    tipButtons.forEach((button) => {
      button.classList.toggle("active", Number(button.dataset.tip) === tipPercent);
    });
  }

  tipButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tipPercent = Number(button.dataset.tip);
      update();
    });
  });

  update();
</script>
```

```js tests
test("on page load, only the 15% button is active", () => {
  expect(document.querySelector('[data-tip="15"]').classList.contains("active")).toBe(true);
  expect(document.querySelector('[data-tip="10"]').classList.contains("active")).toBe(false);
});
test("clicking 20% sets tipPercent to the number 20 (not the string \"20\")", () => {
  $click('[data-tip="20"]');
  expect(tipPercent).toBe(20);
});
test("after clicking 20%, the page shows $16.00", () => {
  $click('[data-tip="20"]');
  expect(document.querySelector("#tip-total").textContent).toBe("$16.00");
});
test("clicking 10% shows $8.00", () => {
  $click('[data-tip="10"]');
  expect(document.querySelector("#tip-total").textContent).toBe("$8.00");
});
test("only the clicked button has the 'active' class", () => {
  $click('[data-tip="10"]');
  expect(document.querySelector('[data-tip="10"]').classList.contains("active")).toBe(true);
  expect(document.querySelector('[data-tip="15"]').classList.contains("active")).toBe(false);
  expect(document.querySelector('[data-tip="20"]').classList.contains("active")).toBe(false);
});
```

hint: Loop over the buttons with `tipButtons.forEach((button) => { button.addEventListener("click", () => { ... }); });`
hint: Inside the click handler: `tipPercent = Number(button.dataset.tip);` then `update();`
hint: In `update()`, loop again and use `button.classList.toggle("active", Number(button.dataset.tip) === tipPercent);`
:::

## Step 5: Validation with friendly messages

Right now, `0` people gives `$Infinity` and a negative bill gives negative tips. **Validation** means checking input before using it, and telling the user — kindly and specifically — what to fix.

We follow the "pipes" plan and make validation its own pure function. `validate()` takes the numbers and returns an **object of error messages**, one property per broken field. An empty object `{}` means "all good":

```js run
function validate({ bill, tipPercent, people }) {
  const errors = {};
  if (bill < 0) {
    errors.bill = "The bill can't be negative.";
  }
  if (tipPercent < 0 || tipPercent > 100) {
    errors.tip = "Choose a tip from 0% to 100%.";
  }
  if (people < 1) {
    errors.people = "At least 1 person has to pay.";
  } else if (!Number.isInteger(people)) {
    errors.people = "Whole people only, please 🙂";
  }
  return errors;
}

console.log(validate({ bill: 50, tipPercent: 15, people: 2 })); // {}
console.log(validate({ bill: -5, tipPercent: 15, people: 0 })); // { bill: "The bill can't be negative.", people: "At least 1 person has to pay." }
console.log(validate({ bill: 50, tipPercent: 15, people: 2.5 })); // { people: "Whole people only, please 🙂" }
```

Why return messages instead of `true`/`false`? Because "invalid" isn't helpful to a human. "At least 1 person has to pay" tells them exactly what to do. And keeping them in an object (`errors.people`) lets `render()` put each message right next to its own field.

In the page, each input gets a `<small>` element for its message, and a red `invalid` style. When there are errors, the results show a dash instead of a wrong number:

```html run
<style>
  html { background: #e6f4f1; }
  .calc { max-width: 340px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(19, 78, 74, 0.15); }
  label { display: block; margin: 12px 0 4px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
  input { width: 100%; box-sizing: border-box; font-size: 1.1rem; text-align: right; }
  input.invalid { border-color: #dc2626; background: #fef2f2; }
  .error { color: #dc2626; font-size: 0.8rem; }
  .results { margin-top: 16px; padding: 16px; color: white; background: #134e4a; border-radius: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row strong { font-size: 1.6rem; color: #5eead4; }
</style>

<form id="tip-form" class="calc" novalidate>
  <label for="bill">Bill</label>
  <input id="bill" type="number" min="0" step="0.01" value="-20">
  <small id="bill-error" class="error"></small>
  <label for="people">People</label>
  <input id="people" type="number" min="1" step="1" value="0">
  <small id="people-error" class="error"></small>
  <div class="results">
    <div class="row"><span>Total / person (15% tip)</span><strong id="total-each">$0.00</strong></div>
  </div>
</form>

<script>
  const form = document.querySelector("#tip-form");
  const billInput = document.querySelector("#bill");
  const peopleInput = document.querySelector("#people");
  const tipPercent = 15;

  function validate({ bill, tipPercent, people }) {
    const errors = {};
    if (bill < 0) {
      errors.bill = "The bill can't be negative.";
    }
    if (tipPercent < 0 || tipPercent > 100) {
      errors.tip = "Choose a tip from 0% to 100%.";
    }
    if (people < 1) {
      errors.people = "At least 1 person has to pay.";
    } else if (!Number.isInteger(people)) {
      errors.people = "Whole people only, please 🙂";
    }
    return errors;
  }

  // Show (or clear) one field's message. A missing message means "no error".
  function showError(input, errorEl, message = "") {
    errorEl.textContent = message;
    input.classList.toggle("invalid", message !== "");
  }

  function render() {
    const values = { bill: Number(billInput.value), tipPercent, people: Number(peopleInput.value) };
    const errors = validate(values);
    showError(billInput, document.querySelector("#bill-error"), errors.bill);
    showError(peopleInput, document.querySelector("#people-error"), errors.people);

    const totalEl = document.querySelector("#total-each");
    if (Object.keys(errors).length > 0) {
      totalEl.textContent = "—"; // don't show a number we know is wrong
      return;
    }
    const total = values.bill * (1 + tipPercent / 100) / values.people;
    totalEl.textContent = "$" + total.toFixed(2);
  }

  form.addEventListener("input", render);
  form.addEventListener("submit", (event) => event.preventDefault());
  render();
</script>
```

The example starts with bad values, so you can see the messages straight away. Fix them one at a time and watch each message disappear.

Two details make this pleasant to use:

- `showError(input, errorEl, message = "")` uses a **default parameter**. When a field has no error, `errors.bill` is `undefined`, the default `""` kicks in, and the message is cleared. One function handles both cases.
- `novalidate` on the `<form>` tells the browser not to run its own checks (with its own pop-up bubbles) if the form is ever submitted, so our friendlier messages are the only ones the user sees.

:::warning Validation in the browser is for kindness, not security
Anyone can open DevTools and change your page's JavaScript. So browser validation is there to **help** honest users fix typos. Real shops and banks always validate again on their **server**, where users can't change the code.
:::

:::exercise Validate the inputs
Write the pure function `validate(values)`. It receives an object `{ bill, people }` (both numbers) and returns an **object of error messages**:

- If `bill` is negative → add a `bill` property with a message.
- If `people` is less than 1 → add a `people` property with a message.
- Otherwise, if `people` isn't a whole number → add a `people` property with a message.
- If everything is fine, return an empty object `{}`.

The message wording is up to you. The page code that shows the messages is already written.

```html starter
<style>.error { color: #dc2626; }</style>

<form id="tip-form" novalidate>
  <label for="bill">Bill</label>
  <input id="bill" type="number" value="50">
  <small id="bill-error" class="error"></small>
  <br>
  <label for="people">People</label>
  <input id="people" type="number" value="2">
  <small id="people-error" class="error"></small>
</form>

<script>
  const billInput = document.querySelector("#bill");
  const peopleInput = document.querySelector("#people");

  function validate(values) {
    const errors = {};
    // your code here
    return errors;
  }

  function render() {
    const errors = validate({ bill: Number(billInput.value), people: Number(peopleInput.value) });
    document.querySelector("#bill-error").textContent = errors.bill ?? "";
    document.querySelector("#people-error").textContent = errors.people ?? "";
  }

  document.querySelector("#tip-form").addEventListener("input", render);
  render();
</script>
```

```html solution
<style>.error { color: #dc2626; }</style>

<form id="tip-form" novalidate>
  <label for="bill">Bill</label>
  <input id="bill" type="number" value="50">
  <small id="bill-error" class="error"></small>
  <br>
  <label for="people">People</label>
  <input id="people" type="number" value="2">
  <small id="people-error" class="error"></small>
</form>

<script>
  const billInput = document.querySelector("#bill");
  const peopleInput = document.querySelector("#people");

  function validate(values) {
    const errors = {};
    if (values.bill < 0) {
      errors.bill = "The bill can't be negative.";
    }
    if (values.people < 1) {
      errors.people = "At least 1 person has to pay.";
    } else if (!Number.isInteger(values.people)) {
      errors.people = "Whole people only, please.";
    }
    return errors;
  }

  function render() {
    const errors = validate({ bill: Number(billInput.value), people: Number(peopleInput.value) });
    document.querySelector("#bill-error").textContent = errors.bill ?? "";
    document.querySelector("#people-error").textContent = errors.people ?? "";
  }

  document.querySelector("#tip-form").addEventListener("input", render);
  render();
</script>
```

```js tests
test("good values give an empty object: validate({ bill: 50, people: 2 }) → {}", () => {
  expect(validate({ bill: 50, people: 2 })).toEqual({});
});
test("a negative bill gives a bill message (and no people message)", () => {
  const errors = validate({ bill: -5, people: 2 });
  expect(typeof errors.bill).toBe("string");
  expect(errors.bill.length).toBeGreaterThan(0);
  expect(errors.people).toBeUndefined();
});
test("0 people gives a people message", () => {
  const errors = validate({ bill: 50, people: 0 });
  expect(typeof errors.people).toBe("string");
  expect(errors.people.length).toBeGreaterThan(0);
});
test("2.5 people gives a people message", () => {
  expect(typeof validate({ bill: 50, people: 2.5 }).people).toBe("string");
});
test("typing 0 into People shows a message on the page; typing 3 clears it", () => {
  $type("#people", "0");
  expect(document.querySelector("#people-error").textContent.length).toBeGreaterThan(0);
  $type("#people", "3");
  expect(document.querySelector("#people-error").textContent).toBe("");
});
```

hint: Each rule is an `if`: `if (values.bill < 0) { errors.bill = "The bill can't be negative."; }`
hint: For people, check `< 1` first, then use `else if (!Number.isInteger(values.people))` for decimals.
hint: Don't create a new `errors` object for each rule — add properties to the one at the top, and `return errors;` at the end.
:::

## Step 6: Formatting money & a Reset button

So far we've shown money with `"$" + value.toFixed(2)`. It works, but it has real limits:

```js run
const amount = 1234.5;

console.log("$" + amount.toFixed(2)); // $1234.50

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
console.log(money.format(amount)); // $1,234.50
console.log(money.format(7.5)); // $7.50

const euros = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
console.log(euros.format(amount)); // 1.234,50 €
```

`Intl.NumberFormat` is the built-in tool for this. It adds thousands separators, puts the symbol in the right place, and follows the rules of each country. Germany writes `1.234,50 €`, the US writes `$1,234.50`, and you don't have to remember any of it.

Notice that we create the formatter **once** and reuse it with `money.format(...)`. Creating a formatter does a fair amount of setup work, so making a new one on every keystroke would be wasteful.

:::quiz
What is the value of `price`?

```js
const price = (19.5).toFixed(2);
```

- [ ] The number `19.5`
- [ ] The number `19.50`
- [x] The string `"19.50"`
---
`toFixed()` always returns a **string**. That's fine for showing on a page, but if you do more math with it, `+` will join text instead of adding. Do all the math with numbers first, and format at the very end, right before showing the value.
:::

The last feature is a **Reset** button. A form has a built-in `form.reset()` method that puts every input back to the value written in the HTML (`value="1"` for people, empty for the bill). But `tipPercent` lives in our JavaScript, and the browser knows nothing about it, so we reset it ourselves and render again:

```js
resetBtn.addEventListener("click", () => {
  form.reset();             // inputs go back to their HTML values
  tipPercent = DEFAULT_TIP; // our own state goes back too
  render();
  billInput.focus();        // put the cursor in the first field, ready to type
});
```

`form.reset()` doesn't fire an `input` event, which is why we call `render()` ourselves.

:::deep Where did the cent go?
Split `$100` with a 0% tip between 3 people: each pays `$33.33`, but `3 × $33.33 = $99.99`. A cent disappears! It's not a bug in JavaScript — you can't split 100 cents into three equal whole cents. Real apps choose a rule: round each share **up** to the next cent (so the table pays a cent extra), or let one person pay the leftover cent.

Rounding up is safest in whole **cents**: `Math.ceil(Math.round(total * 100) / people) / 100` turns `$100` into `10000` cents, splits it 3 ways (`3333.33…`), rounds up to `3334` and gives `$33.34`. The shortcut `Math.ceil(share * 100) / 100` looks simpler but is buggy: `1.1 * 100` is `110.00000000000001` in floating point, so a share of exactly `$1.10` would be "rounded up" to `$1.11`. Payment companies like Stripe work in whole cents (integers) for exactly this reason.
:::

## The finished app

Here's the complete calculator. Read it top to bottom and notice how each "pipe" from the plan is its own small function: `readValues` → `validate` → `calculateTip` → `money.format` → `render`.

```html run
<style>
  html { background: #e6f4f1; }
  .calc { max-width: 340px; margin: 12px auto; padding: 22px; background: white; border-radius: 18px; box-shadow: 0 10px 30px rgba(19, 78, 74, 0.15); }
  h1 { margin: 0 0 8px; font-size: 1.2rem; color: #134e4a; }
  label, .label { display: block; margin: 12px 0 4px; font-size: 0.85rem; font-weight: 600; color: #4b5563; }
  input { width: 100%; box-sizing: border-box; font-size: 1.1rem; text-align: right; }
  input.invalid { border-color: #dc2626; background: #fef2f2; }
  .error { color: #dc2626; font-size: 0.8rem; }
  .tips { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .tips button { padding: 8px 0; color: white; background: #134e4a; border: none; }
  .tips button:hover { background: #0f766e; }
  .tips button.active { color: #134e4a; background: #5eead4; font-weight: 700; }
  .tips input { font-size: 0.95rem; }
  .results { margin-top: 16px; padding: 16px; color: white; background: #134e4a; border-radius: 14px; }
  .row { display: flex; justify-content: space-between; align-items: center; }
  .row strong { font-size: 1.6rem; color: #5eead4; }
  #reset { width: 100%; margin-top: 10px; font-weight: 700; color: #134e4a; background: #5eead4; border: none; }
  #reset:hover { background: #99f6e4; }
</style>

<form id="tip-form" class="calc" novalidate>
  <h1>Split the bill</h1>
  <label for="bill">Bill</label>
  <input id="bill" type="number" min="0" step="0.01" placeholder="0.00">
  <small id="bill-error" class="error"></small>

  <span class="label">Tip</span>
  <div class="tips">
    <button type="button" data-tip="10">10%</button>
    <button type="button" data-tip="15">15%</button>
    <button type="button" data-tip="20">20%</button>
    <input id="custom-tip" type="number" min="0" max="100" placeholder="Custom" aria-label="Custom tip percent">
  </div>
  <small id="tip-error" class="error"></small>

  <label for="people">People</label>
  <input id="people" type="number" min="1" step="1" value="1">
  <small id="people-error" class="error"></small>

  <div class="results" aria-live="polite">
    <div class="row"><span>Tip / person</span><strong id="tip-each">$0.00</strong></div>
    <div class="row"><span>Total / person</span><strong id="total-each">$0.00</strong></div>
    <button type="button" id="reset">Reset</button>
  </div>
</form>

<script>
  // ---- Elements ----
  const form = document.querySelector("#tip-form");
  const billInput = document.querySelector("#bill");
  const customTipInput = document.querySelector("#custom-tip");
  const peopleInput = document.querySelector("#people");
  const tipButtons = document.querySelectorAll(".tips button");
  const tipEachEl = document.querySelector("#tip-each");
  const totalEachEl = document.querySelector("#total-each");

  // ---- State (the inputs hold the rest) ----
  const DEFAULT_TIP = 15;
  let tipPercent = DEFAULT_TIP;

  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  // ---- Pure logic: no DOM in here ----
  function calculateTip(bill, tipPercent, people) {
    const tip = bill * tipPercent / 100;
    return { tipPerPerson: tip / people, totalPerPerson: (bill + tip) / people };
  }

  function validate({ bill, tipPercent, people }) {
    const errors = {};
    if (bill < 0) {
      errors.bill = "The bill can't be negative.";
    }
    if (tipPercent < 0 || tipPercent > 100) {
      errors.tip = "Choose a tip from 0% to 100%.";
    }
    if (people < 1) {
      errors.people = "At least 1 person has to pay.";
    } else if (!Number.isInteger(people)) {
      errors.people = "Whole people only, please 🙂";
    }
    return errors;
  }

  // ---- Read: strings from the page → numbers ----
  function readValues() {
    return { bill: Number(billInput.value), tipPercent, people: Number(peopleInput.value) };
  }

  // ---- Render ----
  function showError(input, errorEl, message = "") {
    errorEl.textContent = message;
    input.classList.toggle("invalid", message !== "");
  }

  function render() {
    const values = readValues();
    const errors = validate(values);
    showError(billInput, document.querySelector("#bill-error"), errors.bill);
    showError(customTipInput, document.querySelector("#tip-error"), errors.tip);
    showError(peopleInput, document.querySelector("#people-error"), errors.people);

    tipButtons.forEach((button) => {
      const isSelected = customTipInput.value === "" && Number(button.dataset.tip) === tipPercent;
      button.classList.toggle("active", isSelected);
    });

    if (Object.keys(errors).length > 0) {
      tipEachEl.textContent = "—";
      totalEachEl.textContent = "—";
      return;
    }
    const { tipPerPerson, totalPerPerson } = calculateTip(values.bill, values.tipPercent, values.people);
    tipEachEl.textContent = money.format(tipPerPerson);
    totalEachEl.textContent = money.format(totalPerPerson);
  }

  // ---- Events ----
  tipButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tipPercent = Number(button.dataset.tip);
      customTipInput.value = "";
      render();
    });
  });

  form.addEventListener("input", (event) => {
    if (event.target === customTipInput) {
      tipPercent = customTipInput.value === "" ? DEFAULT_TIP : Number(customTipInput.value);
    }
    render();
  });

  form.addEventListener("submit", (event) => event.preventDefault());

  document.querySelector("#reset").addEventListener("click", () => {
    form.reset();
    tipPercent = DEFAULT_TIP;
    render();
    billInput.focus();
  });

  render();
</script>
```

### Make it your own

- **Grand total:** add a third result row showing the whole bill including tip. (It's one more property in `calculateTip`'s returned object.)
- **Round up:** add a checkbox that rounds each person's share up to the next whole dollar with `Math.ceil`.
- **Currency picker:** add a `<select>` with USD, EUR and GBP, and create the formatter from the chosen currency.
- **Remember the tip:** save `tipPercent` in `localStorage` so the calculator remembers your usual tip.
- **Gentler errors:** only show a field's message after the user leaves it (the `change` or `blur` event), so they don't see "At least 1 person" while they're still typing.

:::try
Try the **Grand total** idea in the editor above. Add `total: bill + tip` to the object `calculateTip` returns, add a new `<div class="row">` with an id in the HTML, and set its text in `render()`. Notice how each change lands in exactly one "pipe".
:::

## Recap

You built a calculator that handles real, messy human input — and you organized it so each part has one clear job.

:::summary
- Split a form app into small steps: **read → validate → calculate → format → show**. Each step is its own function.
- Write the core math as a **pure function** (inputs in, result out, no DOM). You can test it in the console and reuse it anywhere.
- Don't store **derived values** (like results) in state. Calculate them fresh from the inputs every time you render.
- Input `.value` and `dataset` values are **always strings**. Convert them with `Number()` before doing math, because `"50" + 7.5` gives `"507.5"`.
- Listen for the `input` event on the `<form>` to update live on every keystroke in any field (`change` only fires when leaving a field).
- Inside a `<form>`, a `<button>` without a type is a **submit** button. Use `type="button"` for buttons that shouldn't submit.
- A `validate()` function that returns an object of messages (`{ people: "At least 1 person…" }`) lets you show each error next to its field; `{}` means valid.
- Format money with `new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`. Create it once and reuse `.format(amount)`. `toFixed()` returns a string.
:::

:::glossary
- **Derived value**: A value you can always calculate from other data (like a total), so you work it out when needed instead of storing it.
- **Separation of concerns**: Organizing code so each function has one job (reading, checking, calculating or showing) and doesn't mix in the others.
- **Live update**: Recalculating and redrawing results on every change (like every keystroke), instead of waiting for the user to press a button.
- **Inline error message**: A short, specific message shown right next to the field it's about, telling the user exactly what to fix.
:::

Next up: [Project: To-Do List](lesson:project-todo) — your first app whose state is a whole list of objects, with adding, deleting, filtering and saving.
