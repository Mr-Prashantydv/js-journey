---
id: forms-input
title: Forms & User Input
subtitle: Read what people type, check it, and respond kindly
minutes: 30
---

Logging in, signing up, searching, checking out, posting a comment: almost everything users **give** to an app goes through a **form**. Forms are where your page stops talking and starts listening. In this lesson you'll read every kind of form field, check that the input makes sense, show friendly error messages, and grab a whole form in one go.

:::goals
- Build a form and handle its `submit` event with `preventDefault()`
- Read text, number, checkbox, radio and dropdown fields (and remember they give you strings)
- Validate input and show friendly, helpful error messages
- Collect a whole form at once with `FormData`
- Update the page live while the user types
:::

## Anatomy of a form

Here's the HTML of a small form, piece by piece:

```html
<form id="signup-form">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" placeholder="you@example.com">

  <label for="plan">Plan</label>
  <select id="plan" name="plan">
    <option value="free">Free</option>
    <option value="pro">Pro</option>
  </select>

  <button type="submit">Sign up</button>
</form>
```

| Part | What it does |
| --- | --- |
| `<form>` | Wraps all the fields so they can be submitted together |
| `<label for="email">` | The field's visible name. Clicking it puts the cursor in the field whose `id` matches, and screen readers read it aloud |
| `<input type="...">` | A field. The `type` changes it: `text`, `email`, `password`, `number`, `date`, `checkbox`, `radio`… |
| `name="email"` | The field's **key** when the form's data is collected (you'll need it for `FormData`) |
| `<select>` + `<option>` | A dropdown. Each option has a `value` |
| `<textarea>` | A multi-line text box |
| `<button type="submit">` | Submits the form. (Inside a form, a button submits by default) |

Press **Run** to see the most common field types in action:

```html run
<style>
  .zoo { display: grid; gap: 10px; max-width: 320px; padding: 16px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; }
  .zoo label { display: grid; gap: 4px; font-size: 0.9em; color: #475569; }
  .zoo .inline { display: flex; gap: 6px; align-items: center; }
</style>

<form class="zoo">
  <label>Text <input type="text" placeholder="Your name"></label>
  <label>Password <input type="password" value="secret123"></label>
  <label>Number <input type="number" value="3" min="1"></label>
  <label>Date <input type="date"></label>
  <label>Dropdown
    <select>
      <option>Pick up</option>
      <option>Delivery</option>
    </select>
  </label>
  <label>Message <textarea rows="2">Hello!</textarea></label>
  <label class="inline"><input type="checkbox" checked> Remember me</label>
</form>
```

:::analogy
Think of a paper form at a doctor's office: labeled boxes you fill in, then hand to the receptionist. Your JavaScript is that **receptionist**. It reads the form, checks that nothing important is missing, and if something is wrong, hands it back with a kind note: "Please fill in your date of birth." Only a complete, sensible form gets passed on.
:::

## Handling submit

You met this in the events lesson. Here's the full routine for handling a form:

1. Listen for **`submit` on the form** (it fires for a button click **and** for <kbd>Enter</kbd> in a field).
2. Call **`event.preventDefault()`** so the page doesn't reload.
3. Read the fields' **`.value`**s and do something with them.
4. Optionally reset all fields with **`form.reset()`**. It puts every field back to its **starting** value from the HTML (empty, unless the HTML gave it a `value` or `checked`).

```html run
<style>
  .newsletter { max-width: 320px; padding: 16px; border-radius: 14px; background: #f0f9ff; }
  .newsletter input { width: 100%; box-sizing: border-box; margin: 6px 0 10px; }
  #thanks { color: #047857; font-weight: 600; }
</style>

<form class="newsletter" id="newsletter">
  <label for="email">Get our weekly recipes 🍝</label>
  <input id="email" name="email" type="email" placeholder="you@example.com">
  <button type="submit">Subscribe</button>
</form>
<p id="thanks"></p>

<script>
  const newsletter = document.querySelector("#newsletter");
  const emailInput = document.querySelector("#email");

  newsletter.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    document.querySelector("#thanks").textContent = `Thanks! Check ${email} for a welcome email.`;
    console.log("New subscriber:", email);
    newsletter.reset();
  });
</script>
```

Type an email and press <kbd>Enter</kbd> or click Subscribe. Now try submitting it **empty**: it happily thanks nobody. We'll fix that with validation in a moment.

:::quiz
Why do we listen for `submit` on the **form** instead of `click` on the button?

- [ ] Buttons inside forms can't have click listeners
- [x] `submit` also fires when the user presses Enter in a field, so it catches every way of sending the form
- [ ] `click` events don't have `preventDefault()`
- [ ] `submit` is faster than `click`
---
Users submit forms in more than one way: clicking the button, or pressing <kbd>Enter</kbd> while typing. The form's `submit` event covers all of them. A click listener on the button would miss the Enter key.
:::

## Every value is a string

This catches everyone at first: **`.value` is always a string**. Even in a `type="number"` field, `5` arrives as `"5"`. And an empty field gives you `""`.

```html run
<form id="age-form">
  <label>Your age: <input id="age" type="number" value="29"></label>
  <button>Calculate</button>
</form>
<p id="result"></p>

<script>
  const ageInput = document.querySelector("#age");

  console.log(typeof ageInput.value); // string
  console.log(ageInput.value + 1); // 291
  console.log(Number(ageInput.value) + 1); // 30
  console.log(Number("")); // 0

  document.querySelector("#age-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const rawAge = ageInput.value.trim();
    const age = Number(rawAge);
    const result = document.querySelector("#result");

    if (rawAge === "" || Number.isNaN(age)) {
      result.textContent = "Please type your age.";
      return;
    }
    result.textContent = `Next year you'll be ${age + 1}. 🎂`;
  });
</script>
```

:::mistake Number("") is 0
Converting an empty field gives `0`, not an error and not `NaN`. So an empty "price" or "age" box would silently count as zero:

```js
const age = Number(ageInput.value); // "" → 0 😬
if (age < 13) { /* an empty box lands here, with a confusing message */ }
```

Fix: check for an empty string **first** (`rawAge === ""`), then convert.
:::

:::quiz
A quantity field `qty` contains `3`. What does this print?

```js
console.log(qty.value * 2, qty.value + 2);
```

- [ ] `6 5`
- [x] `6 32`
- [ ] `33 32`
- [ ] `NaN 32`
---
`qty.value` is the string `"3"`. The `*` operator only works with numbers, so JavaScript converts: `6`. But `+` with a string **joins text**: `"3" + 2` → `"32"`. Always convert with `Number()` before doing math.
:::

## Checkboxes, radio buttons and dropdowns

Each kind of field stores its answer a little differently:

| Field | How to read it |
| --- | --- |
| Checkbox | `.checked` → `true` / `false` |
| Radio buttons | A group shares the same `name`; only one can be chosen. Find the chosen one with the selector `input[name='size']:checked`, then read its `.value` |
| Dropdown (`<select>`) | `.value` → the `value` of the chosen `<option>` |

```html run
<style>
  #pizza-form { max-width: 320px; padding: 14px 16px; border-radius: 14px; background: #fff7ed; }
  fieldset { border: none; padding: 0; margin: 0 0 10px; }
  legend { font-weight: 700; margin-bottom: 4px; }
  #order-summary { font-weight: 600; color: #c2410c; }
</style>

<form id="pizza-form">
  <fieldset>
    <legend>Size</legend>
    <label><input type="radio" name="size" value="Small"> Small</label>
    <label><input type="radio" name="size" value="Medium" checked> Medium</label>
    <label><input type="radio" name="size" value="Large"> Large</label>
  </fieldset>
  <label><input type="checkbox" id="extra-cheese"> Extra cheese</label>
  <p>
    <label>Crust:
      <select id="crust">
        <option value="classic">Classic</option>
        <option value="thin">Thin</option>
        <option value="stuffed">Stuffed</option>
      </select>
    </label>
    <button>Order</button>
  </p>
</form>
<p id="order-summary"></p>

<script>
  document.querySelector("#pizza-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const size = document.querySelector("input[name='size']:checked").value;
    const hasCheese = document.querySelector("#extra-cheese").checked;
    const crust = document.querySelector("#crust").value;

    const summary = `${size} pizza, ${crust} crust${hasCheese ? ", extra cheese" : ""}`;
    document.querySelector("#order-summary").textContent = `🍕 ${summary}`;
    console.log(summary);
  });
</script>
```

Click **Order** without changing anything and you'll get `Medium pizza, classic crust`. Then pick other options and order again.

Notice that each radio button and checkbox sits **inside** its `<label>`. That makes the text clickable too, which is a big help on phones, where tiny boxes are hard to hit.

:::mistake Reading .value on a checkbox
A checkbox's `.value` is `"on"` by default, whether it's ticked or not. To know if it's ticked, read `.checked`:

```js
if (newsletterBox.value) { } // ❌ "on" is always truthy
if (newsletterBox.checked) { } // ✅ true only when ticked
```
:::

## Validation: friendly error messages

**Validation** means checking input before you use it. Good validation messages:

- say **what's wrong and how to fix it**: "Password needs at least 8 characters" (not "Invalid input"),
- appear **next to the field** they're about,
- disappear once the problem is fixed.

Try submitting this form empty, then with some fields filled in:

```html run
<style>
  #signup { max-width: 300px; }
  .field { margin-bottom: 8px; }
  .field input { width: 100%; box-sizing: border-box; }
  .field.invalid input { border-color: #dc2626; background: #fef2f2; }
  .error { color: #dc2626; font-size: 0.85em; margin: 2px 0 0; }
  #welcome { color: #047857; font-weight: 700; }
</style>

<form id="signup" novalidate>
  <div class="field"><input id="username" placeholder="Username"><p class="error"></p></div>
  <div class="field"><input id="email" type="email" placeholder="Email"><p class="error"></p></div>
  <div class="field"><input id="password" type="password" placeholder="Password"><p class="error"></p></div>
  <button>Create account</button>
</form>
<p id="welcome"></p>

<script>
  const usernameInput = document.querySelector("#username");
  const emailInput = document.querySelector("#email");
  const passwordInput = document.querySelector("#password");

  function check(input, isOk, message) {
    const field = input.closest(".field");
    field.querySelector(".error").textContent = isOk ? "" : message;
    field.classList.toggle("invalid", !isOk);
    return isOk;
  }

  document.querySelector("#signup").addEventListener("submit", (event) => {
    event.preventDefault();
    const usernameOk = check(usernameInput, usernameInput.value.trim().length >= 3, "Username needs at least 3 characters.");
    const emailOk = check(emailInput, emailInput.value.includes("@"), "Please enter an email like sam@example.com.");
    const passwordOk = check(passwordInput, passwordInput.value.length >= 8, "Password needs at least 8 characters.");

    if (usernameOk && emailOk && passwordOk) {
      document.querySelector("#welcome").textContent = `Welcome aboard, ${usernameInput.value.trim()}! 🎉`;
    }
  });
</script>
```

How it works:

- `check(input, isOk, message)` shows or clears one field's message, toggles the red `invalid` style, and returns whether the field is OK.
- All three checks run **first**, and only then are the results combined with `&&`. That way the user sees **every** problem at once, not one at a time.
- `novalidate` on the `<form>` turns off the browser's own built-in error bubbles, so our friendly messages are shown instead.

HTML can also validate on its own, with attributes like `required`, `minlength="8"`, `type="email"` and `min="1"`. Without `novalidate`, the browser blocks the submit and shows its own little bubble. That's a quick first line of defense, while JavaScript validation gives you full control over the wording and the look.

:::warning Always validate on the server too
Browser-side checks are for the user's **comfort**, not for **security**. Anyone can turn them off with DevTools or send data to your server directly. Real apps check everything again on the server before saving it.
:::

:::quiz
Both fields are empty. How many error messages appear?

```js
if (check(nameInput, nameInput.value !== "", "Name is required.") &&
    check(emailInput, emailInput.value !== "", "Email is required.")) {
  submitForm();
}
```

- [x] 1
- [ ] 2
- [ ] 0
---
`&&` **short-circuits**: the first `check` returns `false`, so JavaScript never even calls the second one. Only "Name is required." appears. That's why the example above runs every check into its own variable first, then combines them.
:::

## FormData: the whole form at once

Reading fields one by one gets tedious on big forms. **`new FormData(form)`** collects every field that has a **`name`** in one go:

| Code | What you get |
| --- | --- |
| `formData.get("nickname")` | The value of the field named `nickname` (or `null`) |
| `formData.getAll("topics")` | An array of **all** values with that name: perfect for several checkboxes |
| `Object.fromEntries(formData)` | A plain object, `{ name: value, … }` |

Checkboxes are only included when they're **ticked**, and then they give their `value` attribute.

```html run
<style>
  #survey { max-width: 300px; display: grid; gap: 8px; }
</style>

<form id="survey">
  <input name="nickname" placeholder="Nickname" value="Sam">
  <select name="language">
    <option value="js" selected>JavaScript</option>
    <option value="py">Python</option>
  </select>
  <label><input type="checkbox" name="topics" value="dom" checked> DOM</label>
  <label><input type="checkbox" name="topics" value="async" checked> Async</label>
  <label><input type="checkbox" name="topics" value="css"> CSS</label>
  <button>Send</button>
</form>

<script>
  const survey = document.querySelector("#survey");

  function readSurvey() {
    const formData = new FormData(survey);
    console.log(formData.get("nickname")); // Sam
    console.log(formData.getAll("topics")); // ["dom", "async"]
    console.log(Object.fromEntries(formData)); // { nickname: "Sam", language: "js", topics: "async" }
  }

  readSurvey();
  survey.addEventListener("submit", (event) => {
    event.preventDefault();
    readSurvey();
  });
</script>
```

Look at the last line: `Object.fromEntries` keeps only the **last** `topics` value. For fields that can have several values, use `getAll`.

:::realworld
After collecting the data, apps usually send it to a server, exactly as you did in the [fetch lesson](lesson:fetch-api):

```js
const data = Object.fromEntries(new FormData(form));
await fetch("https://api.example.com/signup", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data)
});
```
:::

:::quiz
A field is written as `<input id="phone" placeholder="Phone">`. What does `new FormData(form).get("phone")` return?

- [ ] The phone number the user typed
- [x] `null`
- [ ] `""`
- [ ] It throws an error
---
`FormData` uses the **`name`** attribute, not the `id`. This field has no `name`, so it isn't collected at all, and `get` returns `null`. Fix: `<input id="phone" name="phone">`.
:::

## Live updates while typing

Not everything should wait for a submit. With the **`input`** event, the page can respond on every keystroke: filtering a list, checking a password's strength, updating a total.

```html run
<style>
  #search { width: 100%; max-width: 280px; box-sizing: border-box; margin-bottom: 8px; }
  #no-results { color: #9ca3af; }
</style>

<input id="search" placeholder="🔎 Filter countries…">
<ul id="countries">
  <li>Brazil</li>
  <li>Canada</li>
  <li>India</li>
  <li>Japan</li>
  <li>Kenya</li>
  <li>Spain</li>
</ul>
<p id="no-results" hidden>No matches.</p>

<script>
  const search = document.querySelector("#search");
  const countries = document.querySelectorAll("#countries li");

  search.addEventListener("input", () => {
    const term = search.value.trim().toLowerCase();
    let visibleCount = 0;

    countries.forEach((country) => {
      const matches = country.textContent.toLowerCase().includes(term);
      country.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    });

    document.querySelector("#no-results").hidden = visibleCount > 0;
  });
</script>
```

Type `an` and watch: only Canada and Japan stay. Type `zz` and the "No matches." note appears. Setting `.hidden = true` hides an element without removing it from the page.

:::realworld
- Google, Amazon and Spotify update suggestions with every letter you type.
- Sign-up forms tick off password rules ("✓ 8 characters", "✓ a number") live.
- When each keystroke triggers something expensive, like a request to a server, apps wait until you pause typing. That trick is called **debouncing**, and you'll build it in the [Debounce & Throttle](lesson:debounce-throttle) lesson.
:::

## Practice time

Three forms to wire up. In the tests, the "user" types with `$type` and submits with `$submit`.

:::exercise Nice to meet you
When `#greet-form` is submitted:

1. Stop the page from reloading.
2. Read the **trimmed** value of `#name`.
3. If it's not empty, set `#output` to `"Nice to meet you, Sam!"` (with the real name). If it's empty, set `#output` to `"Please tell me your name."`.

```html starter
<style>
  #greet-form { display: flex; gap: 8px; }
  #output { font-size: 1.2em; font-weight: 700; color: #0f766e; }
</style>

<form id="greet-form">
  <input id="name" placeholder="Your name">
  <button>Say hi</button>
</form>
<p id="output"></p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #greet-form { display: flex; gap: 8px; }
  #output { font-size: 1.2em; font-weight: 700; color: #0f766e; }
</style>

<form id="greet-form">
  <input id="name" placeholder="Your name">
  <button>Say hi</button>
</form>
<p id="output"></p>

<script>
  const greetForm = document.querySelector("#greet-form");
  const nameInput = document.querySelector("#name");
  const output = document.querySelector("#output");

  greetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const visitorName = nameInput.value.trim();
    if (visitorName === "") {
      output.textContent = "Please tell me your name.";
    } else {
      output.textContent = `Nice to meet you, ${visitorName}!`;
    }
  });
</script>
```

```js tests
test("submitting 'Sam' shows 'Nice to meet you, Sam!'", () => {
  $type("#name", "Sam");
  $submit("#greet-form");
  expect(document.querySelector("#output").textContent).toBe("Nice to meet you, Sam!");
});
test("the name is trimmed: '  Ana  ' shows 'Nice to meet you, Ana!'", () => {
  $type("#name", "  Ana  ");
  $submit("#greet-form");
  expect(document.querySelector("#output").textContent).toBe("Nice to meet you, Ana!");
});
test("an empty name shows 'Please tell me your name.'", () => {
  $type("#name", "   ");
  $submit("#greet-form");
  expect(document.querySelector("#output").textContent).toBe("Please tell me your name.");
});
test("calls event.preventDefault() so the page doesn't reload", () => {
  expect($logs.some((line) => line.includes("📨"))).toBe(false);
});
```

hint: `greetForm.addEventListener("submit", (event) => { event.preventDefault(); ... })`
hint: `const visitorName = nameInput.value.trim();` An empty string means the user typed nothing (or only spaces).
hint: Use `if (visitorName === "") { ... } else { ... }` to choose the message.
:::

:::exercise Check the age
A sign-up form asks for an age. When `#age-form` is submitted (don't forget `preventDefault`), read `#age` and set the text of `#message`:

| Input | `#message` text | `#message` class `error`? |
| --- | --- | --- |
| Empty, or not a number (like `"abc"`) | `"Please enter your age as a number."` | added |
| A number below 13 | `"Sorry, you must be at least 13."` | added |
| 13 or more | `"Welcome! 🎉"` | removed |

```html starter
<style>
  #age-form { display: flex; gap: 8px; }
  #message { font-weight: 600; color: #047857; }
  #message.error { color: #dc2626; }
</style>

<form id="age-form" novalidate>
  <input id="age" placeholder="Your age">
  <button>Join</button>
</form>
<p id="message"></p>

<script>
  // Your code here

</script>
```

```html solution
<style>
  #age-form { display: flex; gap: 8px; }
  #message { font-weight: 600; color: #047857; }
  #message.error { color: #dc2626; }
</style>

<form id="age-form" novalidate>
  <input id="age" placeholder="Your age">
  <button>Join</button>
</form>
<p id="message"></p>

<script>
  const ageInput = document.querySelector("#age");
  const message = document.querySelector("#message");

  document.querySelector("#age-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const rawAge = ageInput.value.trim();
    const age = Number(rawAge);

    if (rawAge === "" || Number.isNaN(age)) {
      message.textContent = "Please enter your age as a number.";
      message.classList.add("error");
    } else if (age < 13) {
      message.textContent = "Sorry, you must be at least 13.";
      message.classList.add("error");
    } else {
      message.textContent = "Welcome! 🎉";
      message.classList.remove("error");
    }
  });
</script>
```

```js tests
test("an empty age asks for a number (with the 'error' class)", () => {
  $type("#age", "");
  $submit("#age-form");
  const message = document.querySelector("#message");
  expect(message.textContent).toBe("Please enter your age as a number.");
  expect(message.classList.contains("error")).toBe(true);
});
test("'abc' asks for a number", () => {
  $type("#age", "abc");
  $submit("#age-form");
  expect(document.querySelector("#message").textContent).toBe("Please enter your age as a number.");
});
test("'9' says 'Sorry, you must be at least 13.'", () => {
  $type("#age", "9");
  $submit("#age-form");
  const message = document.querySelector("#message");
  expect(message.textContent).toBe("Sorry, you must be at least 13.");
  expect(message.classList.contains("error")).toBe(true);
});
test("'13' says 'Welcome! 🎉' and removes the 'error' class", () => {
  $type("#age", "13");
  $submit("#age-form");
  const message = document.querySelector("#message");
  expect(message.textContent).toBe("Welcome! 🎉");
  expect(message.classList.contains("error")).toBe(false);
});
```

hint: Read the raw text first: `const rawAge = ageInput.value.trim();` then `const age = Number(rawAge);`
hint: Check the empty case **before** anything else, because `Number("")` is `0`. `Number.isNaN(age)` catches text like `"abc"`.
hint: Use an `if / else if / else` chain, and `classList.add("error")` / `classList.remove("error")`.
:::

:::exercise Pizza order with FormData
When `#order-form` is submitted (with `preventDefault`):

1. Create `new FormData(form)` and read the chosen `size` with `get`, and all ticked toppings with `getAll("topping")`.
2. Store the order in the variable `lastOrder` as an object: `{ size: "Large", toppings: ["cheese", "olives"] }`.
3. Set `#summary` to `"Large pizza with cheese, olives"`, or `"Medium pizza with no toppings"` when nothing is ticked.

```html starter
<style>
  #order-form { max-width: 300px; padding: 14px 16px; border-radius: 14px; background: #fff7ed; }
  #order-form p { margin: 6px 0; }
  #summary { font-weight: 700; color: #c2410c; }
</style>

<form id="order-form">
  <p>
    <label><input type="radio" name="size" value="Small"> Small</label>
    <label><input type="radio" name="size" value="Medium" checked> Medium</label>
    <label><input type="radio" name="size" value="Large"> Large</label>
  </p>
  <p>
    <label><input type="checkbox" name="topping" value="cheese"> Cheese</label>
    <label><input type="checkbox" name="topping" value="mushrooms"> Mushrooms</label>
    <label><input type="checkbox" name="topping" value="olives"> Olives</label>
  </p>
  <button>Order 🍕</button>
</form>
<p id="summary"></p>

<script>
  let lastOrder = null;

  // Your code here

</script>
```

```html solution
<style>
  #order-form { max-width: 300px; padding: 14px 16px; border-radius: 14px; background: #fff7ed; }
  #order-form p { margin: 6px 0; }
  #summary { font-weight: 700; color: #c2410c; }
</style>

<form id="order-form">
  <p>
    <label><input type="radio" name="size" value="Small"> Small</label>
    <label><input type="radio" name="size" value="Medium" checked> Medium</label>
    <label><input type="radio" name="size" value="Large"> Large</label>
  </p>
  <p>
    <label><input type="checkbox" name="topping" value="cheese"> Cheese</label>
    <label><input type="checkbox" name="topping" value="mushrooms"> Mushrooms</label>
    <label><input type="checkbox" name="topping" value="olives"> Olives</label>
  </p>
  <button>Order 🍕</button>
</form>
<p id="summary"></p>

<script>
  let lastOrder = null;

  const orderForm = document.querySelector("#order-form");

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(orderForm);
    const size = formData.get("size");
    const toppings = formData.getAll("topping");

    lastOrder = { size, toppings };

    const toppingText = toppings.length > 0 ? toppings.join(", ") : "no toppings";
    document.querySelector("#summary").textContent = `${size} pizza with ${toppingText}`;
  });
</script>
```

```js tests
test("ordering without changes shows 'Medium pizza with no toppings'", () => {
  $submit("#order-form");
  expect(document.querySelector("#summary").textContent).toBe("Medium pizza with no toppings");
});
test("lastOrder is { size: 'Medium', toppings: [] }", () => {
  expect(lastOrder).toEqual({ size: "Medium", toppings: [] });
});
test("Large + cheese + olives shows 'Large pizza with cheese, olives'", () => {
  $click("input[value='Large']");
  $click("input[value='cheese']");
  $click("input[value='olives']");
  $submit("#order-form");
  expect(document.querySelector("#summary").textContent).toBe("Large pizza with cheese, olives");
  expect(lastOrder).toEqual({ size: "Large", toppings: ["cheese", "olives"] });
});
test("uses FormData", () => {
  expect($code).toMatch(/new FormData\(/);
});
```

hint: Inside the submit listener: `const formData = new FormData(orderForm);` (grab the form with `querySelector` first).
hint: `formData.get("size")` gives one value; `formData.getAll("topping")` gives an array of the ticked ones.
hint: Shorthand properties build the object: `lastOrder = { size, toppings };`. For the text, `toppings.join(", ")`, or `"no toppings"` when the array is empty.
:::

## Recap

:::summary
- Handle forms with `form.addEventListener("submit", (event) => { event.preventDefault(); … })`. It catches both button clicks and the Enter key.
- `input.value` is **always a string**. Convert with `Number()`, and check for `""` first, because `Number("")` is `0`.
- Checkboxes: `.checked`. Radio buttons: `querySelector("input[name='size']:checked").value`. Dropdowns: `select.value`.
- Validate before using input. Show specific messages next to the field, run all checks so every problem shows at once, and always validate again on the server.
- `new FormData(form)` collects every field with a `name`: `get(name)`, `getAll(name)` for multiple values, `Object.fromEntries(formData)` for a plain object.
- Use the `input` event for live feedback, like filtering a list as the user types.
- `form.reset()` puts every field back to its starting value from the HTML; `element.hidden = true` hides an element.
:::

:::glossary
- **Form**: A group of input fields (`<form>`) that the user fills in and submits together.
- **Validation**: Checking that input makes sense (not empty, long enough, a real number…) before using it.
- **FormData**: A built-in object that collects all named fields of a form, with `get` and `getAll` to read them.
- **Radio buttons**: A group of options sharing the same `name`, where only one can be chosen at a time.
:::

Next up: [Bubbling & Event Delegation](lesson:event-delegation): discover how events travel up the page, and handle hundreds of buttons with a single listener.
