/* Avenor application assessment: render, validate, score and give feedback.
   Client-side only. No storage, no network requests, no learner data. */
(function () {
  'use strict';

  var data = window.AVENOR_ASSESSMENT;
  if (!data) return;

  var form = document.getElementById('assessment');
  var list = document.getElementById('questions');
  var errorSummary = document.getElementById('error-summary');
  var errorList = document.getElementById('error-list');
  var results = document.getElementById('results');
  var submitBtn = document.getElementById('submit-btn');
  var retryBtn = document.getElementById('retry-btn');
  var returnBtn = document.getElementById('return-btn');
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

  /* ---------- Render ---------- */
  document.getElementById('instructions').textContent = data.instructions;
  document.getElementById('duration').textContent = data.duration;
  document.getElementById('scoring-note').textContent =
    'No passing score applies. This is an application check, not certification of job proficiency.';

  data.questions.forEach(function (q, i) {
    var n = i + 1;
    var numLabel = 'Question ' + n + ' of ' + total + (q.type === 'written' ? ' · Written response' : '');
    var promptId = 'q' + q.id + '-prompt';
    var errorId = 'q' + q.id + '-error';

    if (q.type === 'single_choice') {
      var fs = el('fieldset', { className: 'av-question', id: 'q' + q.id, 'aria-describedby': promptId });
      var legend = el('legend');
      legend.appendChild(el('span', { className: 'av-q-num' }, numLabel));
      legend.appendChild(el('span', { className: 'av-q-title' }, q.title));
      fs.appendChild(legend);
      fs.appendChild(el('p', { className: 'av-q-scenario', id: promptId }, q.prompt));
      var err = el('p', { className: 'av-q-error', id: errorId, hidden: '' });
      fs.appendChild(err);

      var opts = el('div', { className: 'av-options' });
      q.options.forEach(function (o) {
        var inputId = 'q' + q.id + '-' + o.id;
        var label = el('label', { className: 'av-option', for: inputId });
        var input = el('input', { type: 'radio', name: 'q' + q.id, id: inputId, value: o.id });
        label.appendChild(input);
        label.appendChild(el('span', { className: 'av-option-letter', 'aria-hidden': 'true' }, o.id));
        var txt = el('span', { className: 'av-option-text' });
        txt.appendChild(el('span', { className: 'visually-hidden' }, o.id + '. '));
        txt.appendChild(document.createTextNode(o.text));
        label.appendChild(txt);
        opts.appendChild(label);
      });
      fs.appendChild(opts);
      fs.appendChild(el('div', { className: 'av-feedback-slot' }));
      list.appendChild(fs);
    } else {
      var box = el('div', { className: 'av-question', id: 'q' + q.id, role: 'group', 'aria-labelledby': 'q' + q.id + '-title' });
      var head = el('div', { id: 'q' + q.id + '-title' });
      head.appendChild(el('span', { className: 'av-q-num' }, numLabel));
      head.appendChild(el('span', { className: 'av-q-title' }, q.title));
      box.appendChild(head);
      box.appendChild(el('p', { className: 'av-q-scenario', id: promptId }, q.prompt));
      box.appendChild(el('p', { className: 'av-q-error', id: errorId, hidden: '' }));
      var lab = el('label', { className: 'av-written-label', for: 'q' + q.id + '-text' }, 'Your project update');
      lab.appendChild(el('span', { className: 'av-written-hint' }, 'Two or three sentences.'));
      box.appendChild(lab);
      box.appendChild(el('textarea', {
        className: 'av-textarea', id: 'q' + q.id + '-text', name: 'q' + q.id, rows: '5',
        'aria-describedby': promptId
      }));
      box.appendChild(el('div', { className: 'av-feedback-slot' }));
      list.appendChild(box);
    }
  });

  /* ---------- Helpers ---------- */
  function chosen(q) {
    var c = form.querySelector('input[name="q' + q.id + '"]:checked');
    return c ? c.value : null;
  }
  function written(q) {
    return document.getElementById('q' + q.id + '-text').value.trim();
  }
  function firstControl(q) {
    return q.type === 'written'
      ? document.getElementById('q' + q.id + '-text')
      : form.querySelector('input[name="q' + q.id + '"]');
  }
  function setError(q, message) {
    var err = document.getElementById('q' + q.id + '-error');
    var control = firstControl(q);
    var describer = q.type === 'written'
      ? document.getElementById('q' + q.id + '-text')
      : document.getElementById('q' + q.id);
    var base = 'q' + q.id + '-prompt';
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

  /* Clear a question's error as soon as it is answered */
  form.addEventListener('change', function (e) {
    if (submitted || !e.target.name) return;
    var q = data.questions.filter(function (x) { return 'q' + x.id === e.target.name; })[0];
    if (q) setError(q, null);
  });
  form.addEventListener('input', function (e) {
    if (submitted || e.target.tagName !== 'TEXTAREA') return;
    var q = data.questions.filter(function (x) { return 'q' + x.id === e.target.name; })[0];
    if (q && e.target.value.trim()) setError(q, null);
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
        setError(q, q.type === 'written' ? 'Write your project update before submitting.' : 'Choose an answer for this question.');
      }
    });

    if (missing.length) {
      errorList.innerHTML = '';
      missing.forEach(function (q) {
        var li = el('li');
        var a = el('a', { href: '#' + firstControl(q).id },
          'Question ' + questionNumber(q) + ': ' + (q.type === 'written' ? 'write your project update' : 'choose an answer'));
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          firstControl(q).focus();
        });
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

  function splitFeedback(q) {
    var opt = q.options.filter(function (o) { return o.id === q.correctOption; })[0];
    var prefix = q.correctOption + ': ' + opt.text;
    var explanation = q.feedback.indexOf(prefix) === 0 ? q.feedback.slice(prefix.length).trim() : q.feedback;
    return { answer: q.correctOption + '. ' + opt.text, explanation: explanation };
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

      var parts = splitFeedback(q);
      var fb = el('div', { className: 'av-feedback ' + (correct ? 'av-feedback--correct' : 'av-feedback--incorrect') });
      var head = el('p', { className: 'av-feedback-head', html: correct ? ICON_OK : ICON_NO });
      head.appendChild(document.createTextNode(correct ? 'Correct' : 'Incorrect: you chose ' + pick + '.'));
      fb.appendChild(head);
      var best = el('p');
      best.appendChild(el('strong', null, 'Best answer: '));
      best.appendChild(document.createTextNode(parts.answer));
      fb.appendChild(best);
      fb.appendChild(el('p', null, parts.explanation));
      document.getElementById('q' + q.id).querySelector('.av-feedback-slot').appendChild(fb);
    });

    data.questions.filter(function (q) { return q.type === 'written'; }).forEach(function (q) {
      document.getElementById('q' + q.id + '-text').readOnly = true;
      var panel = el('div', { className: 'av-selfreview' });
      panel.appendChild(el('p', { className: 'av-selfreview-tag' }, 'Self-review, not automatically scored'));
      panel.appendChild(el('h3', null, 'Sample response'));
      panel.appendChild(el('blockquote', null, q.sampleResponse));
      panel.appendChild(el('h3', null, 'Review criteria'));
      var ul = el('ul', { className: 'av-criteria' });
      q.reviewCriteria.forEach(function (c) { ul.appendChild(el('li', null, c)); });
      panel.appendChild(ul);
      panel.appendChild(el('p', null, q.feedbackNote));
      document.getElementById('q' + q.id).querySelector('.av-feedback-slot').appendChild(panel);
    });

    document.getElementById('score').innerHTML = '';
    var s = document.getElementById('score');
    s.appendChild(document.createTextNode('You answered '));
    s.appendChild(el('strong', null, score + ' of ' + choiceItems.length));
    s.appendChild(document.createTextNode(' multiple-choice questions correctly.'));

    results.hidden = false;
    submitBtn.hidden = true;
    retryBtn.hidden = false;
    returnBtn.hidden = false;
    document.getElementById('results-title').focus();
    results.scrollIntoView({ block: 'start' });
  }

  /* ---------- Try again ---------- */
  retryBtn.addEventListener('click', function () {
    if (!window.confirm('Clear your answers and feedback and start the assessment again?')) return;
    submitted = false;
    form.reset();
    form.querySelectorAll('.av-feedback-slot').forEach(function (slot) { slot.innerHTML = ''; });
    form.querySelectorAll('.av-option-tag').forEach(function (t) { t.remove(); });
    form.querySelectorAll('.av-option').forEach(function (l) {
      l.classList.remove('is-locked', 'is-correct-answer', 'is-wrong-choice');
    });
    form.querySelectorAll('input[type="radio"]').forEach(function (i) { i.disabled = false; });
    form.querySelectorAll('textarea').forEach(function (t) { t.readOnly = false; });
    data.questions.forEach(function (q) { setError(q, null); });
    results.hidden = true;
    errorSummary.hidden = true;
    submitBtn.hidden = false;
    retryBtn.hidden = true;
    returnBtn.hidden = true;
    window.scrollTo(0, 0);
    document.getElementById('page-title').focus();
  });
})();
