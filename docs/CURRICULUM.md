# JS Journey — Curriculum

96 lessons in 18 modules, from "what is code?" to advanced JavaScript, real projects and interview-style challenges.
File names are `content/<module>/<file>`; ids are what you put in front-matter and in `[links](lesson:id)`.
The bullet points are the **minimum** each lesson must cover — add whatever else makes the topic click.

---

## Module 01 — Welcome to JavaScript (`01-welcome`)
*Learner knows: nothing.*

1. **`01-what-is-javascript.md`** — id `what-is-javascript` — *What Is JavaScript?*
   - What a program is (a recipe of precise instructions); what a programming language is.
   - HTML / CSS / JavaScript as structure / style / behavior (house analogy: walls, paint, electricity).
   - Where JS runs today: browsers, servers (Node.js), mobile/desktop apps, games, smart devices.
   - A tiny bit of history (1995, Brendan Eich, built in 10 days; not related to Java; ECMAScript = the official standard name).
   - Why learn it; what they'll be able to build by the end of this course; how this course works (steps, live code you can edit, quizzes, challenges, progress saves automatically).
   - Teaser runnable `console.log("Hello, world!")` (explained properly next lesson).
2. **`02-first-code.md`** — id `first-code` — *Your First Lines of Code*
   - `console.log()` in depth: printing text (in quotes), numbers, math results, several values separated by commas, several lines.
   - What "the console" is (a developer's notebook/scratchpad); how to open the real browser console (F12 / Ctrl+Shift+J / Cmd+Option+J) and type code there.
   - Using this app's editors: Run, Reset, Ctrl+Enter, you can't break anything.
   - JavaScript is case-sensitive (`Console.log` fails); quotes must match.
3. **`03-how-code-runs.md`** — id `how-code-runs` — *How Code Runs*
   - Statements; code runs top to bottom, one statement after another.
   - Semicolons (recommended; automatic semicolon insertion exists but don't rely on it).
   - Whitespace/indentation: ignored by JS, essential for humans.
   - Comments: `//` and `/* */` — explaining code and temporarily disabling code.
   - Expressions vs statements (lightly: an expression produces a value).
4. **`04-reading-errors.md`** — id `reading-errors` — *Errors Are Your Friends*
   - Errors are normal — professionals see them all day. The anatomy of an error: type, message, line number.
   - The big three: `SyntaxError` (grammar — missing quote/bracket), `ReferenceError` (unknown name, e.g. `consol.log`), `TypeError` (wrong kind of thing, e.g. `console.lgo(...)` is not a function).
   - How this app explains errors in plain English.
   - A debugging routine: read the message → go to the line → check spelling, quotes, brackets → change one thing → run again.
   - Exercises: fix broken code (starter contains bugs; tests check the output with `$logs`). Don't use variables yet.

## Module 02 — Variables & Data (`02-variables-and-data`)
*Learner knows: console.log, statements, comments, reading errors.*

1. **`01-variables.md`** — id `variables` — *Variables with let & const* — **ALREADY WRITTEN (the gold-standard sample).**
2. **`02-naming-and-var.md`** — id `naming-and-var` — *Naming Things (and the Old var)*
   - Rules: letters, digits, `_`, `$`; can't start with a digit; no spaces or dashes; case-sensitive; reserved words.
   - Conventions: camelCase, descriptive names, booleans like `isLoggedIn`, `UPPER_SNAKE_CASE` for fixed config constants.
   - Good vs bad names (table). Naming is a big part of writing readable code.
   - `var`: what it is, why modern code avoids it (can be re-declared, ignores blocks, hoisting surprises — explained lightly; full story in `hoisting` and `scope`).
   - Assigning without any keyword creates an accidental global — avoid.
3. **`03-data-types.md`** — id `data-types` — *Data Types: The Kinds of Values*
   - Why types exist (different kinds of info behave differently: `5 + 5` vs `"5" + "5"`).
   - The primitives: string, number, boolean, undefined, null, bigint, symbol (bigint/symbol just named); objects (arrays/objects/functions — preview only).
   - `typeof` operator; the `typeof null === "object"` historical bug.
   - Dynamic typing: a variable can hold any type and switch types (and why that can cause bugs).
4. **`04-numbers-and-math.md`** — id `numbers-and-math` — *Numbers & Math*
   - One number type for whole and decimal numbers. Operators `+ - * / % **`; operator precedence and parentheses.
   - Shortcuts: `+= -= *= /= ++ --`.
   - Remainder `%` uses (even/odd, every 3rd item, wrapping around).
   - `0.1 + 0.2` floating-point surprise (why; how to deal: round for display, work in cents for money).
   - `NaN`, `Infinity`, dividing by zero; `Number.MAX_SAFE_INTEGER` and `BigInt` mentioned briefly.
5. **`05-strings.md`** — id `strings` — *Strings: Working with Text*
   - Single vs double quotes (pick one; this course uses double), concatenation with `+`.
   - Template literals with backticks and `${}` (including expressions and multi-line strings).
   - Escape characters `\n`, `\"`, `\\`.
   - `.length`, character by index `[0]`, last character `[text.length - 1]`; strings can't be changed in place (immutable).
   - A first taste of methods: `toUpperCase()`, `toLowerCase()`, `includes()` (the full toolbox comes in `string-methods`).
6. **`06-booleans-null-undefined.md`** — id `booleans-null-undefined` — *Booleans, null & undefined*
   - `true` / `false`; comparisons produce booleans (preview `5 > 3`); boolean variable naming.
   - `undefined` (no value yet / missing) vs `null` (intentionally empty) — analogy: a box never filled vs. a box you emptied on purpose.
   - Where they show up; `typeof` results.
7. **`07-type-conversion.md`** — id `type-conversion` — *Type Conversion*
   - Explicit: `String()`, `Number()`, `Boolean()`, `parseInt()`, `parseFloat()`, `.toString()`.
   - `Number("abc")` → `NaN`; `Number("")` → `0`; `Number.isNaN()`.
   - Implicit coercion: `+` with a string concatenates; `- * /` convert to numbers; famous weird results (`"5" + 3`, `"5" - 3`, `true + 1`).
   - Why user input arrives as text (preview of forms) and why you convert it.

## Module 03 — Making Decisions (`03-decisions`)
*Learner knows: variables, all primitive types, operators, strings & template literals, type conversion.*

1. **`01-comparison-operators.md`** — id `comparison-operators` — *Comparing Values*
   - `> < >= <=`, `===` and `!==`; `==` vs `===` (loose equality pitfalls) → always use `===`.
   - Comparing strings (alphabetical, uppercase vs lowercase); results are booleans you can store.
2. **`02-logical-operators.md`** — id `logical-operators` — *Logical Operators: AND, OR, NOT*
   - `&&`, `||`, `!` with real-life rules ("ticket AND ID"); truth tables.
   - Combining comparisons, precedence and parentheses; short-circuit evaluation basics.
3. **`03-if-else.md`** — id `if-else` — *if, else if, else*
   - Blocks `{}`; `else if` chains; order matters (grade calculator); nested ifs and flattening them.
   - Mistake: `=` instead of `===`; always use braces.
4. **`04-truthy-falsy.md`** — id `truthy-falsy` — *Truthy & Falsy*
   - The falsy list (`false 0 -0 0n "" null undefined NaN`); everything else is truthy (`"0"`, `"false"`, `[]`, `{}`!).
   - `if (name)` checks; `||` for defaults; `&&` as a guard; `!!value`.
   - Pitfall: `0` and `""` being falsy (fixed later with `??` in `optional-chaining-nullish`).
5. **`05-ternary-and-switch.md`** — id `ternary-and-switch` — *The Ternary Operator & switch*
   - `condition ? a : b` — when it's great (simple choices, inside template literals) and when it hurts (nesting).
   - `switch`, `case`, `break`, `default`, grouping cases (fall-through); choosing switch vs if/else.

## Module 04 — Loops (`04-loops`)
*Learner knows: everything above + conditions.*

1. **`01-for-loop.md`** — id `for-loop` — *The for Loop*
   - Why loops; anatomy (start; condition; update) with a trace table; counting up/down/by 2.
   - Looping over a string's characters by index; accumulating a total; off-by-one errors; infinite loops (the app stops them).
2. **`02-while-loops.md`** — id `while-loops` — *while & do...while*
   - Repeat until something happens (unknown number of repetitions); `do...while` runs at least once.
   - Choosing for vs while; guaranteeing the loop ends.
3. **`03-break-continue-nested.md`** — id `break-continue-nested` — *break, continue & Nested Loops*
   - `break` (stop early when found), `continue` (skip), nested loops (multiplication table, star patterns), trace tables.
4. **`04-loop-patterns.md`** — id `loop-patterns` — *Classic Loop Patterns*
   - Counter, accumulator (sum/product), building a string, max/min, flag variable (`found`), counting matches, reversing a string.
   - How to "trace" a loop on paper. FizzBuzz as a capstone.

## Module 05 — Functions (`05-functions`)
*Learner knows: variables, types, conditions, loops.*

1. **`01-functions-intro.md`** — id `functions-intro` — *What Is a Function?*
   - Why (reuse, naming a task, DRY) — recipe/machine analogy; declaring vs calling (`greet` vs `greet()`); code inside runs only when called; naming with verbs; functions calling functions.
2. **`02-parameters-arguments.md`** — id `parameters-arguments` — *Parameters & Arguments*
   - Inputs: parameters (placeholders) vs arguments (actual values); several parameters; order matters; missing → `undefined`; extra ignored.
3. **`03-return-values.md`** — id `return-values` — *Return Values*
   - `return` hands a value back; **`console.log` vs `return`** (the #1 beginner confusion — explain thoroughly); using results in expressions; `return` ends the function; no return → `undefined`; early-return guards.
4. **`04-arrow-functions.md`** — id `arrow-functions` — *Function Expressions & Arrow Functions*
   - Functions are values (store in variables); function expressions; arrow syntax; implicit return; single parameter without parentheses; returning an object needs `({ })`; when to use which (the `this` difference comes later).
5. **`05-scope.md`** — id `scope` — *Scope: Where Variables Live*
   - Global, function and block scope; variables inside functions are private; `let`/`const` are block-scoped; shadowing; looking outward (scope chain); why to avoid globals.
6. **`06-default-params.md`** — id `default-params` — *Default Parameters & Good Function Habits*
   - Default parameter values; checking inputs; small functions that do one thing; good names; pure vs side-effect functions (lightly); documenting with comments (JSDoc style shown).
7. **`07-callbacks.md`** — id `callbacks` — *Functions as Values & Callbacks*
   - Passing a function into another function and calling it there; anonymous and arrow callbacks; examples like `repeat(n, action)`, `calculate(a, b, operation)`; preview: array methods, events and timers all use callbacks.

## Module 06 — Arrays (`06-arrays`)
*Learner knows: functions (incl. arrow functions and callbacks), scope.*

1. **`01-arrays-intro.md`** — id `arrays-intro` — *Arrays: Lists of Things*
   - Creating, zero-based index, `.length`, last item, `.at(-1)`, changing items, mixed types, nested arrays preview, `const` arrays can still change contents, `Array.isArray`.
2. **`02-array-add-remove.md`** — id `array-add-remove` — *Adding & Removing Items*
   - `push/pop` (stack), `unshift/shift` (queue), `splice` (remove/insert anywhere), `slice` (copy a part), `concat`; mutating vs non-mutating methods table.
3. **`03-array-looping.md`** — id `array-looping` — *Looping Over Arrays*
   - Classic `for` with index, `for...of`, `forEach(item, index)`; choosing between them; building new arrays in a loop.
4. **`04-array-searching.md`** — id `array-searching` — *Searching Arrays*
   - `indexOf`, `lastIndexOf`, `includes`, `find`, `findIndex`, `findLast`, `some`, `every` (with arrow callbacks).
5. **`05-map-filter.md`** — id `map-filter` — *Transforming Arrays: map & filter*
   - `map` (transform each item → new array), `filter` (keep matches), chaining, real examples; don't use `map` just for side effects.
6. **`06-reduce.md`** — id `reduce` — *reduce: Boiling a List Down to One Value*
   - Accumulator idea with a trace table; sum/product/max/count; building an object; the initial value and why to always pass one; when a simple loop is clearer.
7. **`07-array-sort-more.md`** — id `array-sort-more` — *Sorting & Other Handy Array Tools*
   - `sort` (default string sorting bug with numbers; compare functions `a - b`; `localeCompare`; sort mutates → `toSorted` or copy first), `reverse`, `join`, `split` (string → array), `flat`, `fill`, `Array.from`.

## Module 07 — Objects (`07-objects`)
*Learner knows: arrays and all array methods.*

1. **`01-objects-intro.md`** — id `objects-intro` — *Objects: Grouping Related Data*
   - Key/value pairs; dot vs bracket notation (dynamic keys); add/change/delete properties; nested objects; missing keys → `undefined`; `in` and `Object.hasOwn`.
2. **`02-object-methods-this.md`** — id `object-methods-this` — *Methods & this*
   - Functions inside objects; shorthand method syntax; `this` means "the object before the dot" (basic); arrow functions don't get their own `this` (full story in `this-call-apply-bind`).
3. **`03-object-looping.md`** — id `object-looping` — *Looping Through Objects*
   - `for...in`, `Object.keys/values/entries` + `for...of`; counting things with an object (frequency map); `Object.fromEntries`.
4. **`04-arrays-of-objects.md`** — id `arrays-of-objects` — *Arrays of Objects: Real Data*
   - Real data shapes (products, users, orders); `map/filter/find/reduce/sort` on them; totals; looks like API data.
5. **`05-destructuring.md`** — id `destructuring` — *Destructuring*
   - Object and array destructuring; defaults; renaming; nested; in function parameters; swapping variables.
6. **`06-spread-rest.md`** — id `spread-rest` — *Spread & Rest (...)*
   - Spread for copying/merging arrays and objects and passing array items as arguments; rest in destructuring; **rest parameters** `(...numbers)` for any number of arguments; immutable-style updates.
7. **`07-values-vs-references.md`** — id `values-vs-references` — *Values vs References*
   - Primitives are copied; objects are shared by reference (two labels, one box); comparing objects with `===`; shallow copy (spread) vs deep copy (`structuredClone`); `const` objects can change inside; functions that mutate arguments.

## Module 08 — Strings, Numbers & Built-ins (`08-built-ins`)
*Learner knows: all fundamentals (variables → objects).*

1. **`01-string-methods.md`** — id `string-methods` — *String Methods Toolbox*
   - `slice`, `substring`, `indexOf`, `includes`, `startsWith/endsWith`, case methods, `trim`, `padStart/padEnd`, `repeat`, `replace/replaceAll`, `split/join`, `at`, chaining.
2. **`02-math-and-numbers.md`** — id `math-and-numbers` — *Math & Number Helpers*
   - `Math.round/floor/ceil/trunc/abs/min/max/pow/sqrt`, `Math.random` and the random-integer-in-a-range formula, `toFixed` (returns a string!), `Number.isInteger`, `toLocaleString` / `Intl.NumberFormat` for currency.
3. **`03-dates.md`** — id `dates` — *Working with Dates & Times*
   - `new Date()`, `Date.now()`, getters (`getMonth` is 0-based!), creating specific dates, formatting with `toLocaleDateString`, `toISOString`, date math (days between, add days), time zones warning.
4. **`04-json.md`** — id `json` — *JSON: Data as Text*
   - What JSON is and where it's used (APIs, config, saving); `JSON.stringify` (with indentation), `JSON.parse`; rules; what gets lost (functions, undefined, Dates); invalid JSON throws (try/catch preview).
5. **`05-regex-basics.md`** — id `regex-basics` — *Regular Expressions Basics*
   - Patterns for text; `/…/flags`; `test`, `match`, `replace`; `\d \w \s .`, `+ * ? {n,m}`, `^ $`, `[abc]`, groups, `g` and `i` flags; practical: validate a simple email shape, extract numbers, clean up spaces.

## Module 09 — Modern JavaScript (`09-modern-js`)
*Learner knows: everything through built-ins.*

1. **`01-optional-chaining-nullish.md`** — id `optional-chaining-nullish` — *Optional Chaining (?.) & Nullish Coalescing (??)*
   - `?.` for properties, methods and array items; `??` vs `||` (when `0` or `""` are valid); `??=`; safely reading API data with missing fields.
2. **`02-map-and-set.md`** — id `map-and-set` — *Map & Set*
   - `Map` (any key type, `size`, `get/set/has/delete`, iterating; Map vs object), `Set` (unique values, removing duplicates with `[...new Set(arr)]`, `add/has/delete`).
3. **`03-modern-shortcuts.md`** — id `modern-shortcuts` — *Handy Modern Shortcuts*
   - Shorthand properties, computed property names, logical assignment `||= &&= ??=`, numeric separators, `Object.groupBy`, `structuredClone`, non-mutating array methods `toSorted/toReversed/with`, `replaceAll`, `at`.

## Module 10 — Functions Deep Dive (`10-functions-deep-dive`)
*Learner knows: all of the above.*

1. **`01-hoisting.md`** — id `hoisting` — *Hoisting & the Temporal Dead Zone*
   - Function declarations are hoisted; `var` is hoisted as `undefined`; `let/const` are in the TDZ; function expressions aren't hoisted; practical rules; `"use strict"` mention.
2. **`02-closures.md`** — id `closures` — *Closures*
   - Functions remember where they were born; counter factory; private variables; the classic loop bug (`var` vs `let`); real uses (once, memoize, event handlers).
3. **`03-higher-order-functions.md`** — id `higher-order-functions` — *Higher-Order Functions*
   - Functions that take/return functions; build your own `map`/`filter`; function factories; composing small functions (`compose`/`pipe`).
4. **`04-recursion.md`** — id `recursion` — *Recursion*
   - Base case + recursive case; call-stack trace; factorial, countdown, sum; walking nested data (deep flatten/count); recursion vs loops; stack overflow.
5. **`05-this-call-apply-bind.md`** — id `this-call-apply-bind` — *this, call, apply & bind*
   - The rules for `this` (method call, plain call, arrow functions, `new`); losing `this` when passing methods as callbacks; fixing with `bind` or arrows; `call` and `apply`.

## Module 11 — Object-Oriented JavaScript (`11-oop`)
*Learner knows: all of the above.*

1. **`01-classes.md`** — id `classes` — *Classes: Blueprints for Objects*
   - Why (cookie cutter analogy); `class`, `constructor`, properties, methods, `new`; many instances; `instanceof`; class vs object literal.
2. **`02-inheritance.md`** — id `inheritance` — *Inheritance with extends & super*
   - `extends`, `super()` in constructor, `super.method()`, overriding; "is-a" relationships; prefer composition when inheritance gets deep.
3. **`03-getters-setters-static-private.md`** — id `getters-setters-static-private` — *Getters, Setters, Static & Private*
   - `get`/`set` (computed values, validation), `static` methods/properties, private `#fields` and `#methods`, encapsulation.
4. **`04-prototypes.md`** — id `prototypes` — *Prototypes: How Objects Really Work*
   - Every object has a prototype; the prototype chain; classes are built on prototypes; `Object.create`; constructor functions with `new` (the old way); where built-in methods live (`Array.prototype.map`); don't modify built-in prototypes.

## Module 12 — Handling Errors (`12-errors`)
*Learner knows: all of the above including classes.*

1. **`01-try-catch.md`** — id `try-catch` — *try, catch & finally*
   - Exceptions; `try/catch/finally`; the error object (`name`, `message`, `stack`); catching `JSON.parse` errors; optional catch binding; don't silently swallow errors.
2. **`02-throwing-errors.md`** — id `throwing-errors` — *Throwing Your Own Errors*
   - `throw new Error(...)`; validating inputs; built-in error types; custom error classes (`class ValidationError extends Error`); re-throwing; fail fast.
3. **`03-debugging.md`** — id `debugging` — *Debugging Like a Pro*
   - The scientific method for bugs; strategic `console.log`; `console.table/dir/group/time/count/assert`; reading stack traces; browser DevTools breakpoints, the `debugger` statement, stepping, watch; rubber-duck debugging; checklist of common bug causes.

## Module 13 — Asynchronous JavaScript (`13-async`)
*Learner knows: all of the above.*

1. **`01-async-intro.md`** — id `async-intro` — *Sync vs Async & Timers*
   - Restaurant-waiter analogy; single thread, non-blocking; `setTimeout`, `setInterval`, `clearTimeout/clearInterval`; output order puzzles with `setTimeout(…, 0)`.
2. **`02-callbacks-async.md`** — id `callbacks-async` — *Async Callbacks & Callback Hell*
   - Getting results later via callbacks (simulate loading with `setTimeout`); error-first callbacks; the pyramid of doom; why we needed something better.
3. **`03-promises.md`** — id `promises` — *Promises*
   - A promise as a receipt/IOU (pending, fulfilled, rejected); `new Promise((resolve, reject) => …)`; `.then/.catch/.finally`; chaining and returning values; error propagation; `Promise.resolve/reject`; a `delay(ms)` helper.
4. **`04-async-await.md`** — id `async-await` — *async & await*
   - `async` functions return promises; `await` pauses inside them; `try/catch` with await; sequential vs parallel awaits; mistakes (forgetting `await`, `await` inside `forEach`).
5. **`05-fetch-api.md`** — id `fetch-api` — *Fetching Data from the Internet*
   - HTTP basics (request/response, URL, GET/POST, status codes, JSON); `fetch(url)` → `response.json()`; checking `response.ok`; error handling; POST with body and headers; loading states. Use `https://jsonplaceholder.typicode.com`. Mention internet is required.
6. **`06-promise-combinators.md`** — id `promise-combinators` — *Running Promises Together*
   - `Promise.all`, `Promise.allSettled`, `Promise.race` (timeouts), `Promise.any`, with realistic examples.
7. **`07-event-loop.md`** — id `event-loop` — *The Event Loop*
   - Call stack, browser APIs, task queue, microtask queue, the loop algorithm; predicting output order (sync → microtasks → timers); why long loops freeze pages.

## Module 14 — JavaScript in the Browser (`14-dom`)
*Learner knows: all of the above. From here, most examples are `html run`.*

1. **`01-dom-intro.md`** — id `dom-intro` — *What Is the DOM?*
   - The page as a tree of objects (family-tree analogy); `document`; nodes vs elements; how scripts connect to HTML (`<script>`, placement, `defer`); first changes (`document.title`, `textContent`).
2. **`02-selecting-elements.md`** — id `selecting-elements` — *Selecting Elements*
   - `getElementById`, `querySelector`, `querySelectorAll` (CSS selector refresher), NodeList looping, `null` when not found, `closest`, `parentElement`, `children`.
3. **`03-changing-elements.md`** — id `changing-elements` — *Changing Content, Attributes & Styles*
   - `textContent` vs `innerHTML` (and the security risk), attributes, `classList` (`add/remove/toggle/contains`), `style`, `dataset`, input `.value`.
4. **`04-events.md`** — id `events` — *Events: Making Pages React*
   - `addEventListener`; the event object (`target`, `type`); click, input, change, keydown (`e.key`), mouseover, submit; `preventDefault`; removing listeners.
5. **`05-creating-elements.md`** — id `creating-elements` — *Creating & Removing Elements*
   - `createElement`, `append/prepend/before/after`, `remove`; rendering lists from arrays (a `render()` function); template strings with `innerHTML` (when it's safe).
6. **`06-forms-input.md`** — id `forms-input` — *Forms & User Input*
   - Reading values (they are strings!), submit + `preventDefault`, validation with friendly error messages, checkboxes/radios/selects, `FormData`, live updates with `input` events.
7. **`07-event-delegation.md`** — id `event-delegation` — *Bubbling & Event Delegation*
   - Bubbling and capturing; `target` vs `currentTarget`; `stopPropagation` (rarely); one listener on a parent for dynamic lists; `closest()` with delegation.
8. **`08-local-storage.md`** — id `local-storage` — *Saving Data with localStorage*
   - `setItem/getItem/removeItem/clear`; strings only → `JSON.stringify/parse`; saving app state (theme, lists); `sessionStorage`; limits and privacy. (In this app the storage is simulated but survives re-runs.)

## Module 15 — Advanced JavaScript (`15-advanced`)
*Learner knows: all of the above.*

1. **`01-iterators-generators.md`** — id `iterators-generators` — *Iterators & Generators*
   - The iteration protocol (`Symbol.iterator`, `next()` → `{ value, done }`); making objects iterable; `function*` and `yield`; infinite sequences with a `take` helper; uses (ID generators, pagination).
2. **`02-functional-programming.md`** — id `functional-programming` — *Functional Programming*
   - Pure functions, side effects, immutability (`Object.freeze`, copying), declarative vs imperative, currying, `compose/pipe`, why it makes code easier to test.
3. **`03-design-patterns.md`** — id `design-patterns` — *Design Patterns in JavaScript*
   - Module pattern (closures/IIFE), factory functions, singleton, observer/pub-sub (build a tiny event emitter), strategy (object of functions instead of a big switch).
4. **`04-debounce-throttle.md`** — id `debounce-throttle` — *Performance Patterns: Debounce, Throttle & Memoize*
   - The problem (search-as-you-type, scroll, resize); implement `debounce` and `throttle` with closures + timers; `memoize` (caching results); `html run` demos.
5. **`05-symbols-proxy-reflect.md`** — id `symbols-proxy-reflect` — *Symbols, Proxy & Reflect*
   - Symbols (unique keys, `description`, well-known symbols like `Symbol.iterator`), `Proxy` traps (validation, logging, defaults), `Reflect`, real uses (Vue's reactivity).
6. **`06-under-the-hood.md`** — id `under-the-hood` — *How JavaScript Works Under the Hood*
   - Engines (V8): parse → bytecode → JIT; call stack and memory heap; garbage collection (reachability, mark-and-sweep); memory leaks (timers, listeners, growing arrays); `WeakMap/WeakSet/WeakRef`; practical performance tips.

## Module 16 — Tools & The Ecosystem (`16-ecosystem`)
*Learner knows: the whole language.*

1. **`01-modules.md`** — id `modules` — *Modules: import & export*
   - Why split code into files; named vs default exports; importing (rename, namespace); `<script type="module">`; module scope; dynamic `import()`; how real projects are organized. (Examples are mostly static ```js blocks because the in-app runner is single-file — explain that; you can still write runnable examples that simulate the idea.)
2. **`02-node-npm.md`** — id `node-npm` — *Node.js & npm*
   - What Node.js is; installing it; `node file.js`; the REPL; npm, `package.json`, installing packages, `node_modules`, `npx`, scripts, semantic versioning; CommonJS `require` vs ES modules.
3. **`03-dev-tools.md`** — id `dev-tools` — *Your Developer Toolkit*
   - VS Code + extensions (Prettier, ESLint), formatting & linting, browser DevTools tour (Elements, Console, Sources, Network, Application), Git & GitHub basics, reading MDN docs, searching errors, using AI assistants wisely.
4. **`04-whats-next.md`** — id `whats-next` — *Where to Go From Here*
   - Paths: frontend frameworks (React/Vue/Svelte), TypeScript, backend (Node + Express + databases), testing, mobile (React Native), desktop (Electron), games (Canvas); project ideas by difficulty; habits for continued learning; a warm "you did it" ending.

## Module 17 — Build Real Projects (`17-projects`)
*Learner knows: everything. Each project is a guided build: every step adds one feature with an `html run` example; exercises (`html starter/solution`) let the learner build parts themselves; the last step shows the complete finished app.*

1. **`01-project-counter.md`** — id `project-counter` — *Project: Click Counter* — +/−/reset buttons, display, color when negative, keyboard shortcuts, saved with localStorage.
2. **`02-project-tip-calculator.md`** — id `project-tip-calculator` — *Project: Tip Calculator* — bill/tip%/people inputs, live `input` updates, validation, money formatting.
3. **`03-project-todo.md`** — id `project-todo` — *Project: To-Do List* — state array → `render()`, add, toggle done, delete (delegation), filters, counts, localStorage persistence.
4. **`04-project-quiz-game.md`** — id `project-quiz-game` — *Project: Quiz Game* — questions data, render question/answers, scoring, next, results screen, restart, countdown timer.
5. **`05-project-api-explorer.md`** — id `project-api-explorer` — *Project: API Explorer* — fetch users/posts from jsonplaceholder with async/await, loading & error states, render cards, search filter, details view.

## Module 18 — Coding Challenges (`18-challenges`)
*Learner knows: everything. Each lesson: a short "how to think about it" section, then 5–7 exercises (easy → hard), each with a short explanation of the approach in the prompt or hints.*

1. **`01-challenges-warmup.md`** — id `challenges-warmup` — *Warm-up Challenges* — starts with "How to solve any coding problem" (understand → examples → plan in plain words → code → test → improve). Sum, max, count occurrences, reverse a string, temperature converter, etc.
2. **`02-challenges-strings.md`** — id `challenges-strings` — *String Challenges* — palindrome, count vowels, capitalize words, anagrams, longest word, character frequency.
3. **`03-challenges-arrays.md`** — id `challenges-arrays` — *Array Challenges* — remove duplicates, chunk, deep flatten, second largest, intersection, rotate, zip.
4. **`04-challenges-classic.md`** — id `challenges-classic` — *Classic Interview Problems* — FizzBuzz, Fibonacci, prime check, two-sum (with a Map), valid parentheses (stack), binary search; mention Big-O informally.
5. **`05-challenges-boss.md`** — id `challenges-boss` — *Boss Level* — implement `myMap/myFilter/myReduce`, `debounce` (async test with `$wait`), `deepClone`, `memoize`, `curry`, a tiny event emitter, a promise-based `retry`.
