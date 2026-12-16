/* Runs every code task given in window.CHECK_TASKS through the real app runner
   and POSTs a JSON report to /__results (used by tools/build.py --check). */
(function () {
  'use strict';
  var tasks = window.CHECK_TASKS || [];
  var results = new Array(tasks.length);
  var doneCount = 0;
  var stage = document.getElementById('stage');
  var status = document.getElementById('status');

  function post(path, data) {
    return fetch(path, { method: 'POST', body: JSON.stringify(data) }).catch(function () {});
  }

  function runTask(task, index) {
    return new Promise(function (resolve) {
      var events = [];
      var holder = document.createElement('div');
      stage.appendChild(holder);
      var isExercise = task.kind !== 'example';
      var ctl = Runner.run({
        code: task.code,
        tests: isExercise ? task.tests : '',
        mode: task.mode,
        preview: holder,
        limits: { sync: 4000, cap: isExercise ? 15000 : 8000, load: 12000 },
        onEvent: function (m) { events.push(m); }
      });
      var hardStop = setTimeout(function () { ctl.stop(); }, isExercise ? 25000 : 15000);
      ctl.finished.then(function (fin) {
        clearTimeout(hardStop);
        setTimeout(function () {
          // give late messages (e.g. tests after idle in iframes) a moment
          try { ctl.stop(); } catch (e) { /* ignore */ }
          if (holder.parentNode) holder.parentNode.removeChild(holder);
          resolve(evaluate(task, events, fin));
        }, task.mode === 'html' ? 150 : 0);
      });
    });
  }

  function isNetwork(m) {
    return /fetch|network|cors|load failed/i.test((m.name || '') + ' ' + (m.message || ''));
  }

  function evaluate(task, events, fin) {
    var problems = [];
    var add = function (level, msg) { problems.push({ level: level, msg: msg }); };
    var errors = events.filter(function (m) { return m.type === 'error'; });
    var tests = events.filter(function (m) { return m.type === 'tests'; })[0];
    var timedOut = events.some(function (m) { return m.type === 'timeout'; });
    var capped = events.some(function (m) { return m.type === 'cap'; });
    var errText = function (m) { return m.name + ': ' + m.message + (m.line ? ' (line ' + m.line + ' of the code block)' : ''); };

    if (timedOut) add('error', 'Timed out — the code never finished (infinite loop?).');

    if (task.kind === 'example') {
      if (task.expectError) {
        if (!errors.length && !timedOut) add('warn', "Marked 'error' but no error was thrown.");
      } else {
        errors.forEach(function (m) {
          add(isNetwork(m) ? 'warn' : 'error', 'Threw ' + errText(m));
        });
      }
      if (capped) add('warn', 'Still running after 8 seconds (an interval that is never cleared?).');
      events.forEach(function (m) {
        if (m.type === 'log' && m.level === 'warn' && m.parts && /Output stopped/.test(m.parts[0].v)) add('warn', 'Logged more than 500 lines.');
      });
    } else if (task.kind === 'solution') {
      errors.forEach(function (m) { add(isNetwork(m) ? 'warn' : 'error', 'Solution threw ' + errText(m)); });
      if (!tests) add('error', 'Tests never reported results (did the solution crash or hang?).');
      else if (tests.blocked) add('error', 'Solution has a syntax error, so tests could not run.');
      else {
        if (!tests.results.length) add('error', 'No tests ran.');
        tests.results.forEach(function (r) {
          if (!r.pass) add('error', 'Test "' + r.name + '" FAILED with the official solution: ' + String(r.message).replace(/\n/g, ' | '));
        });
      }
    } else if (task.kind === 'starter') {
      if (tests && tests.blocked) add('error', 'Starter code has a syntax error — learners would see an error before writing anything.');
      if (tests && !tests.blocked && tests.results.length && tests.results.every(function (r) { return r.pass; })) {
        add('warn', 'Starter code already passes every test — the exercise needs stricter tests.');
      }
    }
    return { problems: problems, reason: fin && fin.reason };
  }

  var next = 0;
  function worker() {
    if (next >= tasks.length) return Promise.resolve();
    var i = next++;
    return runTask(tasks[i], i).then(function (res) {
      res.index = i;
      results[i] = res;
      doneCount++;
      status.textContent = doneCount + ' / ' + tasks.length;
      if (doneCount % 5 === 0 || doneCount === tasks.length) post('/__progress', { done: doneCount, total: tasks.length });
      return worker();
    });
  }

  var POOL = 4;
  var runners = [];
  for (var p = 0; p < POOL; p++) runners.push(worker());
  Promise.all(runners).then(function () {
    status.textContent = 'done';
    post('/__results', { results: results.filter(Boolean) });
  });
})();
