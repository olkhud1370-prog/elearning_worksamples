/* Avenor individual assessment: start screen, render, validate, score and give feedback.
   Client-side only. No storage, no network requests, no learner data. */
(function () {
  'use strict';

  var data = window.AVENOR_ASSESSMENT;
  if (!data) return;

  var $ = function (id) { return document.getElementById(id); };
  var form = $('assessment');
  var list = $('questions');
  var start = $('start');
  var errorSummary = $('error-summary');
  var errorList = $('error-list');
  var results = $('results');
  var submitBtn = $('submit-btn');
  var retryBtn = $('retry-btn');
  var returnBtn = $('return-btn');
  var total = data.questions.length;
  var choiceItems = data.questions.filter(function (q) { return q.type === 'single_choice'; });
  var submitted = false;

  var ICON_OK = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  var ICON_NO = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var ICON_ALERT = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>';

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') node.className = attrs[k];
      else if (k === 'html') node.innerHTML = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    if (text != null) node.textContent = text;
    return node;
  }
  function rulesList() {
    var ul = el('ul', { className: 'av-rules-list' });
    data.rules.forEach(function (r) { ul.appendChild(el('li', null, r)); });
    return ul;
  }

  /* ---------- Start screen ---------- */
  $('page-title').textContent = data.title;
  $('intro').textContent = data.intro;
  $('role').textContent = data.role;
  data.rules.forEach(function (r) { $('rules').appendChild(el('li', null, r)); });
  start.hidden = false;

  $('start-btn').addEventListener('click', function () {
    start.hidden = true;
    form.hidden = false;
    var first = $('q1');
    first.setAttribute('tabindex', '-1');
    first.focus();
    first.scrollIntoView({ block: 'start' });
  });

  /* ---------- Scenario box: paragraphs, labelled details, table ---------- */
  function scenarioBox(q, id) {
    var box = el('div', { className: 'av-q-scenario', id: id });
    q.scenario.forEach(function (t) { box.appendChild(el('p', null, t)); });
    if (q.details) {
      var ul = el('ul', { className: 'av-q-details' });
      q.details.forEach(function (d) {
        var li = el('li');
        li.appendChild(el('strong', null, d.label + ': '));
        li.appendChild(document.createTextNode(d.text));
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    if (q.table) {
      var wrap = el('div', { className: 'av-q-table-wrap' });
      var table = el('table', { className: 'av-q-table' });
      table.appendChild(el('caption', { className: 'visually-hidden' }, q.table.caption));
      var tr = el('tr');
      q.table.headers.forEach(function (h) { tr.appendChild(el('th', { scope: 'col' }, h)); });
      var thead = el('thead'); thead.appendChild(tr); table.appendChild(thead);
      var tbody = el('tbody');
      q.table.rows.forEach(function (r) {
        var row = el('tr');
        r.forEach(function (c, ci) { row.appendChild(el(ci === 0 ? 'th' : 'td', ci === 0 ? { scope: 'row' } : null, c)); });
        tbody.appendChild(row);
      });
      table.appendChild(tbody); wrap.appendChild(table); box.appendChild(wrap);
    }
    return box;
  }
  function rulesDisclosure() {
    var d = el('details', { className: 'av-q-rules' });
    d.appendChild(el('summary', null, 'Project rules'));
    var body = el('div', { className: 'av-q-rules-body' });
    body.appendChild(rulesList());
    d.appendChild(body);
    return d;
  }
  function describedBy(q) { return 'q' + q.id + '-prompt q' + q.id + '-stem'; }

  /* ---------- Render questions ---------- */
  data.questions.forEach(function (q, i) {
    var n = i + 1;
    var numLabel = 'Question ' + n + ' of ' + total + (q.type === 'written' ? ' · Written response' : '');
    var promptId = 'q' + q.id + '-prompt';
    var errorId = 'q' + q.id + '-error';
    var wrap;

    if (q.type === 'single_choice') {
      wrap = el('fieldset', { className: 'av-question', id: 'q' + q.id, 'aria-describedby': describedBy(q) });
      var legend = el('legend');
      legend.appendChild(el('span', { className: 'av-q-num' }, numLabel));
      wrap.appendChild(legend);
      wrap.appendChild(rulesDisclosure());
      wrap.appendChild(scenarioBox(q, promptId));
      wrap.appendChild(el('p', { className: 'av-q-stem', id: 'q' + q.id + '-stem' }, q.question));
      wrap.appendChild(el('p', { className: 'av-q-error', id: errorId, hidden: '' }));
      var opts = el('div', { className: 'av-options' });
      q.options.forEach(function (o) {
        var inputId = 'q' + q.id + '-' + o.id;
        var label = el('label', { className: 'av-option', for: inputId });
        label.appendChild(el('input', { type: 'radio', name: 'q' + q.id, id: inputId, value: o.id }));
        label.appendChild(el('span', { className: 'av-option-letter', 'aria-hidden': 'true' }, o.id));
        var txt = el('span', { className: 'av-option-text' });
        txt.appendChild(el('span', { className: 'visually-hidden' }, o.id + '. '));
        txt.appendChild(document.createTextNode(o.text));
        label.appendChild(txt);
        opts.appendChild(label);
      });
      wrap.appendChild(opts);
      if (q.followUp) {
        var fu = el('div', { className: 'av-followup' });
        var fl = el('label', { className: 'av-written-label', for: 'q' + q.id + '-why' }, q.followUp.label);
        fl.appendChild(el('span', { className: 'av-written-hint' }, 'Not scored.'));
        fu.appendChild(fl);
        fu.appendChild(el('textarea', { className: 'av-textarea av-textarea--short', id: 'q' + q.id + '-why', name: 'q' + q.id + '-why', rows: '2' }));
        wrap.appendChild(fu);
      }
    } else {
      wrap = el('div', { className: 'av-question', id: 'q' + q.id, role: 'group', 'aria-labelledby': 'q' + q.id + '-title' });
      wrap.appendChild(el('p', { className: 'av-q-num', id: 'q' + q.id + '-title' }, numLabel));
      wrap.appendChild(rulesDisclosure());
      wrap.appendChild(scenarioBox(q, promptId));
      wrap.appendChild(el('p', { className: 'av-q-stem', id: 'q' + q.id + '-stem' }, q.question));
      wrap.appendChild(el('p', { className: 'av-q-error', id: errorId, hidden: '' }));
      var compose = el('div', { className: 'av-compose' });
      var dl = el('dl', { className: 'av-compose-head' });
      [['To', q.to], ['Cc', q.cc]].forEach(function (p) { dl.appendChild(el('dt', null, p[0] + ':')); dl.appendChild(el('dd', null, p[1])); });
      compose.appendChild(dl);
      compose.appendChild(el('label', { className: 'av-written-label', for: 'q' + q.id + '-text' }, 'Your update'));
      compose.appendChild(el('textarea', { className: 'av-textarea', id: 'q' + q.id + '-text', name: 'q' + q.id, rows: '5', 'aria-describedby': describedBy(q) }));
      wrap.appendChild(compose);
    }
    wrap.appendChild(el('div', { className: 'av-feedback-slot' }));
    list.appendChild(wrap);
  });

  /* ---------- Helpers ---------- */
  function chosen(q) {
    var c = form.querySelector('input[name="q' + q.id + '"]:checked');
    return c ? c.value : null;
  }
  function written(q) { return $('q' + q.id + '-text').value.trim(); }
  function firstControl(q) {
    return q.type === 'written' ? $('q' + q.id + '-text') : form.querySelector('input[name="q' + q.id + '"]');
  }
  function setError(q, message) {
    var err = $('q' + q.id + '-error');
    var control = firstControl(q);
    var describer = q.type === 'written' ? control : $('q' + q.id);
    var base = describedBy(q);
    if (message) {
      err.innerHTML = ICON_ALERT;
      err.appendChild(document.createTextNode(message));
      err.hidden = false;
      describer.setAttribute('aria-describedby', err.id + ' ' + base);
      if (q.type === 'written') control.setAttribute('aria-invalid', 'true');
    } else {
      err.hidden = true;
      err.textContent = '';
      describer.setAttribute('aria-describedby', base);
      if (q.type === 'written') control.removeAttribute('aria-invalid');
    }
  }
  function questionNumber(q) { return data.questions.indexOf(q) + 1; }
  function findQ(name) { return data.questions.filter(function (x) { return 'q' + x.id === name; })[0]; }

  form.addEventListener('change', function (e) {
    if (submitted || !e.target.name) return;
    var q = findQ(e.target.name);
    if (q && q.type === 'single_choice') setError(q, null);
  });
  form.addEventListener('input', function (e) {
    if (submitted) return;
    var q = findQ(e.target.name);
    if (q && q.type === 'written' && e.target.value.trim()) setError(q, null);
  });

  /* ---------- Submit ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitted) return;
    var missing = [];
    data.questions.forEach(function (q) {
      var answered = q.type === 'written' ? written(q) !== '' : chosen(q) !== null;
      if (answered) setError(q, null);
      else {
        missing.push(q);
        setError(q, q.type === 'written' ? 'Write your update before submitting.' : 'Choose an answer for this question.');
      }
    });
    if (missing.length) {
      errorList.innerHTML = '';
      missing.forEach(function (q) {
        var li = el('li');
        var a = el('a', { href: '#' + firstControl(q).id },
          'Question ' + questionNumber(q) + ': ' + (q.type === 'written' ? 'write your update' : 'choose an answer'));
        a.addEventListener('click', function (ev) { ev.preventDefault(); firstControl(q).focus(); });
        li.appendChild(a);
        errorList.appendChild(li);
      });
      errorSummary.hidden = false;
      firstControl(missing[0]).focus();
      return;
    }
    errorSummary.hidden = true;
    showResults();
  });

  function feedbackBlock(correct, text) {
    var fb = el('div', { className: 'av-feedback ' + (correct ? 'av-feedback--correct' : 'av-feedback--incorrect') });
    var lead = correct ? "That's right." : 'Not quite.';
    var p = el('p', { className: 'av-feedback-head', html: correct ? ICON_OK : ICON_NO });
    var rest = text.indexOf(lead) === 0 ? text.slice(lead.length).trim() : text;
    p.appendChild(el('strong', null, text.indexOf(lead) === 0 ? lead : (correct ? 'Correct.' : 'Incorrect.')));
    fb.appendChild(p);
    fb.appendChild(el('p', null, rest));
    return fb;
  }

  function showResults() {
    submitted = true;
    var score = 0;

    choiceItems.forEach(function (q) {
      var pick = chosen(q);
      var correct = pick === q.correctOption;
      if (correct) score++;
      form.querySelectorAll('input[name="q' + q.id + '"]').forEach(function (input) {
        input.disabled = true;
        var label = input.closest('.av-option');
        label.classList.add('is-locked');
        var tag = null;
        if (input.value === q.correctOption) {
          label.classList.add('is-correct-answer');
          tag = input.value === pick ? 'Your answer · Correct' : 'Correct answer';
        } else if (input.value === pick) {
          label.classList.add('is-wrong-choice');
          tag = 'Your answer · Incorrect';
        }
        if (tag) label.appendChild(el('span', { className: 'av-option-tag' }, tag));
      });
      var slot = $('q' + q.id).querySelector('.av-feedback-slot');
      slot.appendChild(feedbackBlock(correct, correct ? q.feedbackCorrect : q.feedbackIncorrect));
      if (q.followUp) {
        var why = $('q' + q.id + '-why');
        why.readOnly = true;
        var cmp = el('div', { className: 'av-selfreview av-selfreview--compact' });
        cmp.appendChild(el('p', { className: 'av-selfreview-tag' }, 'Self-review, not scored'));
        cmp.appendChild(el('p', { className: 'av-selfreview-intro' }, q.followUp.sampleIntro));
        cmp.appendChild(el('blockquote', null, '“' + q.followUp.sample + '”'));
        slot.appendChild(cmp);
      }
    });

    data.questions.filter(function (q) { return q.type === 'written'; }).forEach(function (q) {
      $('q' + q.id + '-text').readOnly = true;
      var panel = el('div', { className: 'av-selfreview' });
      panel.appendChild(el('p', { className: 'av-selfreview-tag' }, 'Self-review, not automatically scored'));
      panel.appendChild(el('p', { className: 'av-selfreview-intro' }, q.sampleIntro));
      var mail = el('div', { className: 'av-sample-mail' });
      var dl = el('dl');
      [['To', q.to], ['Cc', q.cc]].forEach(function (p) { dl.appendChild(el('dt', null, p[0])); dl.appendChild(el('dd', null, p[1])); });
      mail.appendChild(dl);
      mail.appendChild(el('p', null, q.sampleResponse));
      panel.appendChild(mail);
      panel.appendChild(el('h3', null, q.checklistIntro));
      var ul = el('ul', { className: 'av-criteria' });
      q.checklist.forEach(function (c) { ul.appendChild(el('li', null, c)); });
      panel.appendChild(ul);
      $('q' + q.id).querySelector('.av-feedback-slot').appendChild(panel);
    });

    var s = $('score');
    s.innerHTML = '';
    s.appendChild(document.createTextNode('You answered '));
    s.appendChild(el('strong', null, score + ' of ' + choiceItems.length));
    s.appendChild(document.createTextNode(' multiple-choice questions correctly.'));

    results.hidden = false;
    submitBtn.hidden = true;
    retryBtn.hidden = false;
    returnBtn.hidden = false;
    $('results-title').focus();
    results.scrollIntoView({ block: 'start' });
  }

  /* ---------- Try again: back to the start screen ---------- */
  retryBtn.addEventListener('click', function () {
    if (!window.confirm('Clear your answers and feedback and start the assessment again?')) return;
    submitted = false;
    form.reset();
    form.querySelectorAll('.av-feedback-slot').forEach(function (slot) { slot.innerHTML = ''; });
    form.querySelectorAll('.av-option-tag').forEach(function (t) { t.remove(); });
    form.querySelectorAll('.av-option').forEach(function (l) { l.classList.remove('is-locked', 'is-correct-answer', 'is-wrong-choice'); });
    form.querySelectorAll('input[type="radio"]').forEach(function (i) { i.disabled = false; });
    form.querySelectorAll('textarea').forEach(function (t) { t.readOnly = false; });
    form.querySelectorAll('details').forEach(function (d) { d.open = false; });
    data.questions.forEach(function (q) { setError(q, null); });
    results.hidden = true;
    errorSummary.hidden = true;
    submitBtn.hidden = false;
    retryBtn.hidden = true;
    returnBtn.hidden = true;
    form.hidden = true;
    start.hidden = false;
    window.scrollTo(0, 0);
    $('page-title').focus();
  });
})();
