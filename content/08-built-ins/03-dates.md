---
id: dates
title: Working with Dates & Times
subtitle: Create, read, format and calculate with dates
minutes: 25
---

"Posted 3 hours ago." "Sale ends in 2 days." "Arrives Tuesday, July 8." "Your meeting starts at 10:30 AM (your time)." Dates and times are in almost every app, and they're famously tricky: months start at 0, time zones shift the clock, and some days have 23 hours! In this lesson you'll learn how JavaScript's `Date` works, how to format dates for people, how to do date math, and which traps to avoid.

:::goals
- Understand how JavaScript stores time (timestamps)
- Create dates for "now" and for specific moments
- Read the parts of a date with getters (and remember that months start at 0!)
- Format dates for people with `toLocaleDateString` and for computers with `toISOString`
- Add days to a date and count the days between two dates, and know why time zones make this tricky
:::

## How JavaScript keeps track of time

Inside the computer, a moment in time is stored as **one big number**: the number of **milliseconds** (thousandths of a second) since midnight on **1 January 1970, UTC**. That number is called a **timestamp**.

**UTC** (Coordinated Universal Time) is the world's reference clock. Every time zone is described as UTC plus or minus some hours, like New York (UTC−5 in winter) or India (UTC+5:30).

`Date.now()` gives you the current timestamp:

```js run
console.log(Date.now()); // e.g. 1760612400000 (changes every millisecond)
```

:::analogy
Imagine a giant **stopwatch** that someone started at midnight on 1 January 1970 (UTC), and that has been ticking ever since, counting milliseconds. Every moment in history and in the future is "what the stopwatch says at that moment". Moments before 1970 get negative numbers.
:::

Timestamps are perfect for measuring how long something takes:

```js run
const start = Date.now();

let total = 0;
for (let i = 0; i < 1000000; i++) {
  total += i;
}

const elapsed = Date.now() - start;
console.log(`The loop took ${elapsed} ms`); // e.g. The loop took 4 ms
```

A raw number like `1760612400000` isn't very friendly, though. So JavaScript wraps timestamps in **`Date` objects**, which come with handy methods. `new Date()` creates one for the current moment. (The `new` keyword creates a fresh object from a built-in blueprint; you'll see exactly how it works in the Classes lesson.)

```js run
const now = new Date();
console.log(now); // e.g. Fri Oct 16 2026 14:30:00 GMT+0200 (Central European Summer Time), depends on when and where you run it
```

:::realworld
- **Instagram and X** show "3h" or "2d" next to posts by comparing the post's timestamp with `Date.now()`.
- **Amazon** calculates "Arrives Tuesday" by adding delivery days to today's date.
- **Google Calendar** stores every event in UTC and shows it in each person's own time zone.
- **Banking apps** log you out after a few minutes of inactivity by comparing timestamps.
:::

## Creating specific dates

There are several ways to create a `Date`:

| Code | Creates |
| --- | --- |
| `new Date()` | Right now. |
| `new Date(2025, 6, 4)` | 4 **July** 2025 at 00:00, in *your* time zone. |
| `new Date(2025, 6, 4, 14, 30)` | 4 July 2025 at 14:30 (2:30 PM), in your time zone. |
| `new Date("2025-07-04T14:30:00Z")` | That exact moment in UTC (the `Z` at the end means UTC). |
| `new Date(0)` | Timestamp `0`: 1 January 1970, 00:00 UTC. |

:::warning Months start at 0!
When you pass numbers, the **month is zero-based**: January is `0`, February is `1`, ... December is `11`. So `new Date(2025, 6, 4)` is **July** 4th, not June 4th. Days of the month start at 1 as normal. This trips up *everyone*, so double-check every time.
:::

```js run
const launchDay = new Date(2025, 6, 4, 14, 30);

console.log(launchDay.getFullYear()); // 2025
console.log(launchDay.getMonth()); // 6 (July!)
console.log(launchDay.getDate()); // 4
console.log(launchDay.toDateString()); // Fri Jul 04 2025
```

A string in **ISO format** (`"YYYY-MM-DDTHH:mm:ssZ"`) is the most reliable way to create a date from text. It describes an exact moment, so it's the same everywhere in the world:

```js run
const moonLanding = new Date("1969-07-20T20:17:00Z");

console.log(moonLanding.getTime()); // -14182980000
console.log(moonLanding.toISOString()); // 1969-07-20T20:17:00.000Z
```

`getTime()` returns the timestamp. It's negative here, because the Moon landing happened *before* 1970.

:::mistake Date-only strings
`new Date("2025-07-04")` (no time) is read as **midnight UTC**. In places whose clocks are behind UTC, such as the Americas, midnight UTC is still the evening of **July 3rd** locally!

```js run
const tricky = new Date("2025-07-04");

console.log(tricky.toISOString()); // 2025-07-04T00:00:00.000Z
console.log(tricky.getDate()); // 4 in London, Paris or Tokyo, but 3 in New York or São Paulo!
```

To mean "this day on the calendar, wherever I am", use numbers: `new Date(2025, 6, 4)`.
:::

:::quiz
Which date does `new Date(2024, 11, 25)` create?

- [ ] 25 November 2024
- [x] 25 December 2024
- [ ] 11 December 2024
- [ ] An error, because there is no month 11
---
Months are zero-based, so `11` is the **twelfth** month: December. The third number, `25`, is the day of the month, which starts at 1 as usual. Merry Christmas! 🎄
:::

## Reading the parts: getters

A `Date` has **getter** methods (methods whose names start with `get`) that pull out each part. Here they are for Friday, 4 July 2025, 14:30:

| Method | Returns | Example |
| --- | --- | --- |
| `getFullYear()` | The year | `2025` |
| `getMonth()` | The month, **0–11** | `6` (July) |
| `getDate()` | The day of the month, 1–31 | `4` |
| `getDay()` | The day of the **week**, 0 (Sunday) to 6 (Saturday) | `5` (Friday) |
| `getHours()` | The hour, 0–23 | `14` |
| `getMinutes()` | The minutes, 0–59 | `30` |
| `getSeconds()` | The seconds, 0–59 | `0` |
| `getTime()` | The timestamp in milliseconds | a big number |

The zero-based month and weekday actually fit nicely with **arrays**, since array indexes start at 0 too:

```js run
const date = new Date(2025, 6, 4, 14, 30);

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dayName = weekdays[date.getDay()];
const monthName = months[date.getMonth()];

console.log(`${dayName}, ${date.getDate()} ${monthName} ${date.getFullYear()}`); // Friday, 4 Jul 2025
```

These getters use **your local time zone** (except `getTime()`, which is the same everywhere). Each of the others also has a UTC version (`getUTCFullYear()`, `getUTCHours()`, ...) that reads the date as UTC instead.

:::mistake getMonth for display, and getDate vs getDay
Two classic bugs in one example:

```js run
const birthday = new Date(2025, 2, 9); // 9 March 2025

console.log(`${birthday.getDate()}/${birthday.getMonth()}`); // 9/2 ❌ looks like February!
console.log(`${birthday.getDate()}/${birthday.getMonth() + 1}`); // 9/3 ✅
console.log(birthday.getDay()); // 0 ← a Sunday, not the 9th!
```

- To **show** a month number to a person, add 1: `getMonth() + 1`.
- `getDate()` is the day of the **month**; `getDay()` is the day of the **week**.
:::

:::quiz
What does this code print?

```js
const date = new Date(2025, 0, 31);
console.log(date.getMonth(), date.getDate());
```

- [ ] `1 31`
- [x] `0 31`
- [ ] `31 0`
- [ ] `0 5`
---
Month `0` is January, and `getMonth()` gives it back as `0`. `getDate()` is the day of the month: `31`. If you picked `0 5`, you were thinking of `getDay()`, the day of the week (31 January 2025 was a Friday, day 5).
:::

## Formatting dates for people and computers

### For people: toLocaleDateString

Different countries write dates in different orders. `toLocaleDateString(locale)` handles that for you:

```js run
const date = new Date(2025, 6, 4, 14, 30);

console.log(date.toLocaleDateString("en-US")); // 7/4/2025
console.log(date.toLocaleDateString("en-GB")); // 04/07/2025
console.log(date.toLocaleDateString("de-DE")); // 4.7.2025
console.log(date.toLocaleDateString("ja-JP")); // 2025/7/4
```

Pass an **options object** to choose which parts to show, and how. `toLocaleTimeString` does the same for the time:

```js run
const date = new Date(2025, 6, 4, 14, 30);
const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };

console.log(date.toLocaleDateString("en-US", options)); // Friday, July 4, 2025
console.log(date.toLocaleDateString("fr-FR", options)); // vendredi 4 juillet 2025

console.log(date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })); // 2:30 PM
console.log(date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })); // 14:30
```

Notice that the French version even translates the day and month names. You get that for free!

If you format many dates the same way, you can create a formatter once with `new Intl.DateTimeFormat("en-US", options)` and call its `.format(date)` method. It's the same pattern as `Intl.NumberFormat` from the [previous lesson](lesson:math-and-numbers).

### For computers: toISOString

When you **save** a date or **send** it to a server, use `toISOString()`. It always gives the moment in UTC, in an international standard format called **ISO 8601** that every programming language understands:

```js run
const orderTime = new Date(Date.UTC(2025, 6, 4, 14, 30));
console.log(orderTime.toISOString()); // 2025-07-04T14:30:00.000Z
```

(`Date.UTC(...)` works like the number version of `new Date(...)`, but treats the numbers as UTC time. It returns a timestamp, which `new Date` turns into a `Date`.)

| Part | Meaning |
| --- | --- |
| `2025-07-04` | Year-month-day, biggest unit first (with a normal 1-based month!) |
| `T` | Separates the date from the time |
| `14:30:00.000` | Hours, minutes, seconds and milliseconds |
| `Z` | "Zulu" time, meaning UTC |

:::realworld
Almost every database and web API (Stripe, GitHub, Google, ...) sends dates as ISO strings like `"2025-07-04T14:30:00.000Z"`. The app receives that string, turns it into a `Date`, and then shows it to each user in their own local format.
:::

## Date math: adding days and counting days between

### How many days between two dates?

When you subtract one `Date` from another, JavaScript subtracts their timestamps, giving you the difference in **milliseconds**. Divide by the number of milliseconds in a day to get days:

```js run
const start = new Date(2025, 0, 1);
const end = new Date(2025, 0, 31);

const diffMs = end - start;
console.log(diffMs); // 2592000000

const MS_PER_DAY = 1000 * 60 * 60 * 24; // ms × seconds × minutes × hours
console.log(diffMs / MS_PER_DAY); // 30
```

A countdown works the same way. Here "today" is a fixed date so the result is predictable; in a real app you'd use `new Date()`:

```js run
const MS_PER_DAY = 1000 * 60 * 60 * 24;
const today = new Date(2025, 11, 1);
const newYear = new Date(2026, 0, 1);

const daysLeft = Math.round((newYear - today) / MS_PER_DAY);
console.log(`${daysLeft} days until New Year! 🎆`); // 31 days until New Year! 🎆
```

### Adding days

To move a date forward or backward, use the **setter** methods (`setDate`, `setMonth`, `setFullYear`, `setHours`, ...). The best part: they **roll over** automatically. Day 35 of January becomes 4 February:

```js run
const orderDate = new Date(2025, 0, 30); // 30 January 2025

const delivery = new Date(orderDate); // make a copy first!
delivery.setDate(delivery.getDate() + 5);

console.log(delivery.toDateString()); // Tue Feb 04 2025
console.log(orderDate.toDateString()); // Thu Jan 30 2025
```

Setters **change** the `Date` object they're called on. Since a `Date` is an object, `const delivery = orderDate` would only create a second name for the *same* object (see [Values vs References](lesson:values-vs-references)), and changing one would change "both". `new Date(orderDate)` creates a real, separate copy.

### Comparing dates

`<` and `>` compare dates correctly (they compare the timestamps). But `===` checks whether two variables point to the **same object**, so two separate `Date` objects for the same moment are not `===`. Compare their timestamps instead:

```js run
const a = new Date(2025, 6, 4);
const b = new Date(2025, 6, 4);

console.log(a === b); // false ❌ two different objects
console.log(a.getTime() === b.getTime()); // true ✅
console.log(a < new Date(2025, 11, 25)); // true
```

:::quiz
What does this code print?

```js
const day = new Date(2025, 1, 28); // 28 February 2025
day.setDate(day.getDate() + 1);
console.log(day.getMonth(), day.getDate());
```

- [ ] `1 29`
- [x] `2 1`
- [ ] `1 1`
- [ ] `3 1`
---
February 2025 has only 28 days, so "day 29 of February" rolls over to **1 March**. `getMonth()` returns `2` for March (zero-based!) and `getDate()` returns `1`.
:::

## Time zones and other traps

The same **moment** shows a different clock time in each part of the world. The `timeZone` option lets you display a moment in any zone:

```js run
const meeting = new Date("2025-07-04T14:30:00Z");

console.log(meeting.toLocaleString("en-US", { timeZone: "America/New_York" })); // 7/4/2025, 10:30:00 AM
console.log(meeting.toLocaleString("en-GB", { timeZone: "Europe/London" })); // 04/07/2025, 15:30:00
console.log(meeting.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })); // 4/7/2025, 8:00:00 pm
console.log(meeting.toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })); // 2025/7/4 23:30:00
```

One meeting, four different clock times, and they're all correct. Some practical rules that save a lot of pain:

1. **Store and send dates in UTC**, as ISO strings or timestamps.
2. **Convert to local time only when showing** a date to a person.
3. **Avoid date-only strings** like `"2025-07-04"` with `new Date`; they're read as UTC.
4. **Some days aren't 24 hours long.** Where clocks change for **daylight saving time** (summer time), one day a year has 23 hours and another has 25. So use `Math.round` when converting a difference to days, and `setDate` (not "add 24 hours") to add days.

:::info Help is on the way
JavaScript's `Date` is old (it was copied from Java in 1995), and its quirks are well known. Big projects often use libraries like **date-fns** or **Day.js**, and a modern built-in replacement called **`Temporal`** is arriving in browsers to fix many of these problems. The ideas in this lesson apply to all of them.
:::

For "3 hours ago" style labels, there's even a built-in formatter:

```js run
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

console.log(rtf.format(-3, "hour")); // 3 hours ago
console.log(rtf.format(-1, "day")); // yesterday
console.log(rtf.format(2, "week")); // in 2 weeks
```

:::quiz
Your app has users all over the world. What's the best way to save the moment a post was created?

- [ ] As text in the server's local time, like `"7/4/2025, 10:30 AM"`
- [x] As a UTC timestamp or ISO string, formatted into local time only when shown
- [ ] As text in the user's local time, so it looks right to them
- [ ] Only the date, like `"2025-07-04"`, because times cause problems
---
A UTC timestamp or ISO string describes one exact moment that every computer agrees on. Each user's app can then show it in **their** time zone and language. Local-time text is ambiguous (whose 10:30?), and a date without a time loses information.
:::

## Practice time

Three date helpers that real apps need. The tests pass specific dates into your functions, so the results don't depend on today's date.

:::exercise Year-month-day
Write a function `formatDate(date)` that returns the date as a string in the format `"YYYY-MM-DD"`, using the date's **local** year, month and day. The month and day must always have **2 digits**.

Examples:

- `formatDate(new Date(2025, 0, 5))` → `"2025-01-05"`
- `formatDate(new Date(2024, 11, 31))` → `"2024-12-31"`

```js starter
function formatDate(date) {
  // your code here
}
```

```js solution
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
```

```js tests
test('formatDate(new Date(2025, 0, 5)) returns "2025-01-05"', () => {
  expect(formatDate(new Date(2025, 0, 5))).toBe("2025-01-05");
});
test('formatDate(new Date(2024, 11, 31)) returns "2024-12-31"', () => {
  expect(formatDate(new Date(2024, 11, 31))).toBe("2024-12-31");
});
test('ignores the time of day: formatDate(new Date(2025, 9, 10, 23, 59)) returns "2025-10-10"', () => {
  expect(formatDate(new Date(2025, 9, 10, 23, 59))).toBe("2025-10-10");
});
test("returns a string", () => {
  expect(typeof formatDate(new Date(2025, 5, 15))).toBe("string");
});
```

hint: Use `getFullYear()`, `getMonth()` and `getDate()`. Remember that `getMonth()` starts at 0, so add 1.
hint: To get 2 digits, turn the number into a string and pad it: `String(day).padStart(2, "0")`.
hint: Glue the parts together with a template literal: `` `${year}-${month}-${day}` ``
:::

:::exercise Add days
Write a function `addDays(date, days)` that returns a **new** `Date` that is `days` days after `date` (or before it, if `days` is negative). The original date must **not** change.

Example: `addDays(new Date(2025, 0, 30), 5)` → a date for 4 February 2025

```js starter
function addDays(date, days) {
  // your code here
}
```

```js solution
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
```

```js tests
test("addDays(new Date(2025, 0, 30), 5) returns 4 February 2025", () => {
  const result = addDays(new Date(2025, 0, 30), 5);
  expect(result.getFullYear()).toBe(2025);
  expect(result.getMonth()).toBe(1);
  expect(result.getDate()).toBe(4);
});
test("rolls into the next year: 31 December 2024 + 1 day is 1 January 2025", () => {
  const result = addDays(new Date(2024, 11, 31), 1);
  expect(result.getFullYear()).toBe(2025);
  expect(result.getMonth()).toBe(0);
  expect(result.getDate()).toBe(1);
});
test("works backwards: 1 March 2025 - 1 day is 28 February 2025", () => {
  const result = addDays(new Date(2025, 2, 1), -1);
  expect(result.getMonth()).toBe(1);
  expect(result.getDate()).toBe(28);
});
test("does not change the original date", () => {
  const original = new Date(2025, 0, 30);
  addDays(original, 5);
  expect(original.getDate()).toBe(30);
});
test("returns a Date object", () => {
  expect(addDays(new Date(2025, 0, 1), 1)).toBeInstanceOf(Date);
});
```

hint: First make a copy so you don't change the original: `const result = new Date(date);`
hint: `setDate` rolls over months and years for you, so you only need `getDate()` plus `days`.
hint: `result.setDate(result.getDate() + days);` then `return result;`
:::

:::exercise Days between
Write a function `daysBetween(start, end)` that returns the number of **whole days** from `start` to `end`. If `end` is before `start`, the result is negative.

Use `Math.round` on your result, so that daylight-saving days (23 or 25 hours long) still count as whole days.

Example: `daysBetween(new Date(2025, 0, 1), new Date(2025, 0, 31))` → `30`

```js starter
function daysBetween(start, end) {
  // your code here
}
```

```js solution
function daysBetween(start, end) {
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  return Math.round((end - start) / MS_PER_DAY);
}
```

```js tests
test("daysBetween(1 Jan 2025, 31 Jan 2025) returns 30", () => {
  expect(daysBetween(new Date(2025, 0, 1), new Date(2025, 0, 31))).toBe(30);
});
test("the same day gives 0", () => {
  expect(daysBetween(new Date(2025, 6, 4), new Date(2025, 6, 4))).toBe(0);
});
test("an end date before the start gives a negative number: -30", () => {
  expect(daysBetween(new Date(2025, 0, 31), new Date(2025, 0, 1))).toBe(-30);
});
test("counts leap years: 1 Feb 2024 to 1 Mar 2024 is 29 days", () => {
  expect(daysBetween(new Date(2024, 1, 1), new Date(2024, 2, 1))).toBe(29);
});
test("works across a daylight-saving change: 1 Mar 2025 to 1 Apr 2025 is 31 days", () => {
  expect(daysBetween(new Date(2025, 2, 1), new Date(2025, 3, 1))).toBe(31);
});
```

hint: Subtracting two dates (`end - start`) gives the difference in milliseconds.
hint: One day is `1000 * 60 * 60 * 24` milliseconds. Divide by that to get days.
hint: `return Math.round((end - start) / MS_PER_DAY);`
:::

## Recap

:::summary
- JavaScript stores time as a **timestamp**: milliseconds since 1 January 1970 UTC. `Date.now()` gives the current one.
- `new Date()` is now; `new Date(2025, 6, 4)` is 4 **July** 2025 in local time, because **months start at 0**.
- `new Date("2025-07-04T14:30:00Z")` creates an exact UTC moment; date-only strings like `"2025-07-04"` are read as UTC midnight.
- Getters: `getFullYear()`, `getMonth()` (0–11), `getDate()` (day of month), `getDay()` (day of week, 0 = Sunday), `getHours()`, `getTime()`.
- `date.toLocaleDateString("en-US", options)` formats for people; `date.toISOString()` gives a UTC string for computers.
- Subtracting dates gives milliseconds: days = `Math.round((end - start) / (1000 * 60 * 60 * 24))`.
- Add days with a copy and `setDate`: `const d = new Date(date); d.setDate(d.getDate() + 7);` (it rolls over months automatically).
- Compare dates with `<`, `>` or `getTime()`, never with `===`. Store dates in UTC and convert to local time only for display.
:::

:::glossary
- **Timestamp**: A moment in time stored as one number: the milliseconds since 1 January 1970 (UTC).
- **UTC**: Coordinated Universal Time, the world's reference clock that all time zones are measured from.
- **Time zone**: A region that uses the same clock time, like "America/New_York" (UTC−5 in winter) or "Asia/Kolkata" (UTC+5:30).
- **ISO 8601**: The international standard date format, like `2025-07-04T14:30:00.000Z`, used to store and send dates.
- **Daylight saving time**: Moving clocks forward an hour in summer and back in autumn, which makes some days 23 or 25 hours long.
- **Getter / setter**: Methods that read (`getMonth()`) or change (`setDate()`) one part of an object, like a date.
:::

Next up: [JSON: data as text](lesson:json) — the format apps use to send data across the internet and save it for later.
