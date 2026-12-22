/* Avenor Module 02: Your Role and Responsibilities.
   Seven state-based screens, role explorer, worked-example reveal,
   scenario practice and a two-item knowledge check.
   Session-only state: nothing is stored or sent. */
(function () {
  'use strict';

  var TOTAL = 7;
  var $ = function (id) { return document.getElementById(id); };

  var ACTIONS = [
    { id: 'act', text: 'Act within your assignment' },
    { id: 'clarify', text: 'Seek clarification' },
    { id: 'refer', text: 'Refer for an authorized decision' }
  ];

  var PRACTICE = [
    {
      text: 'You maintain the assigned inspection register. A signed inspection record confirms completion for the correct item, but the register still says “Under review.”',
      correct: 'act',
      feedback: 'Update the assigned register using the verified record and cite its source. You are not making a new inspection or approval decision.'
    },
    {
      text: 'The site team needs a status update on a review. The assigned project record does not contain a current response. You can check records and request clarification, but another team owns the review.',
      correct: 'clarify',
      feedback: 'Contact the review owner, document that confirmation is pending and give the site team an accurate interim update.'
    },
    {
      text: 'A colleague asks you to approve a change to an equipment layout to avoid a delay. Proposed technical changes require authorization by the designated lead engineer.',
      correct: 'refer',
      feedback: 'Document the request, route it to the lead engineer and keep affected people informed. Do not authorize the change yourself.'
    },
    {
      text: 'Two time-sensitive assignments cannot both be completed by their deadlines. Your project manager is responsible for resolving competing priorities.',
      correct: 'refer',
      feedback: 'Inform the manager and affected owners early, explain the competing dependencies and request a priority decision. Keep coordinating until the priority is resolved.'
    }
  ];

  var CHECK = [
    {
      text: 'You are asked to prepare a project status summary by the end of the day, but the requester has not specified which activities to include or who needs the summary. You are responsible for organizing routine assignments and clarifying unfamiliar requests.',
      question: 'What should you do first?',
      options: [
        { id: 'A', text: 'Prepare a summary based on your assumptions.' },
        { id: 'B', text: 'Clarify the requested output, recipient, due time and any dependencies with the requester.' },
        { id: 'C', text: 'Ask the project manager to complete the summary.' },
        { id: 'D', text: 'Wait until the requester provides more details.' }
      ],
      correct: 'B',
      feedback: 'Taking ownership means clarifying the work and its requirements before starting, rather than making assumptions or handing routine responsibilities to another person.'
    },
    {
      text: 'A procurement coordinator asks you to authorize a purchase so a delivery date can be secured. The project procedures state that only the designated procurement owner can authorize purchases.',
      question: 'What should you do?',
      options: [
        { id: 'A', text: 'Authorize the purchase to protect the delivery date.' },
        { id: 'B', text: 'Ignore the request because procurement owns it.' },
        { id: 'C', text: 'Send the request and relevant timing information to the authorized owner and follow up.' },
        { id: 'D', text: 'Tell the coordinator the purchase has been approved.' }
      ],
      correct: 'C',
      feedback: 'You can support the decision by sharing accurate information and coordinating follow-up. The authorized procurement owner makes the purchase decision.'
    }
  ];

  var ICON_OK = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>';
  var ICON_NO = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>';

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Screens ---------- */
  var screens = Array.prototype.slice.call(document.querySelectorAll('.m2-screen'));
  var nav = $('m2-nav'), prevBtn = $('prev-btn'), nextBtn = $('next-btn'),
      finishBtn = $('finish-btn'), restartBtn = $('restart-btn');
  var progress = $('progress'), progressText = $('progress-text');
  var bars = Array.prototype.slice.call(document.querySelectorAll('.m2-progress-bar li'));
  var current = 1;

  function show(n, moveFocus) {
    current = n;
    screens.forEach(function (s) { s.hidden = Number(s.dataset.screen) !== n; });
    progressText.textContent = 'Screen ' + n + ' of ' + TOTAL;
    bars.forEach(function (b, i) {
      b.className = i < n - 1 ? 'is-done' : (i === n - 1 ? 'is-current' : '');
    });
    prevBtn.hidden = n === 1;
    nextBtn.innerHTML = n === 1 ? 'Start module <span aria-hidden="true">→</span>' : 'Next <span aria-hidden="true">→</span>';
    nextBtn.hidden = n === TOTAL;
    finishBtn.hidden = n !== TOTAL;
    restartBtn.hidden = n !== TOTAL;
    $('check-gate').hidden = true;
    if (moveFocus) {
      window.scrollTo(0, 0);
      $('s' + n + '-title').focus();
    }
  }

  prevBtn.addEventListener('click', function () { if (current > 1) show(current - 1, true); });
  nextBtn.addEventListener('click', function () {
    if (current === 6) {
      var open = CHECK.map(function (q, i) { return checkState.done[i] ? null : i; }).filter(function (i) { return i !== null; });
      if (open.length) {
        var gate = $('check-gate');
        gate.textContent = 'Submit an answer to ' + (open.length === 2 ? 'both questions' : 'Question ' + (open[0] + 1)) + ' before you continue. Any answer is fine; there is no passing score.';
        gate.hidden = false;
        checkState.go(open[0]);
        return;
      }
    }
    if (current < TOTAL) show(current + 1, true);
  });

  /* ---------- Screen 2: role explorer (one panel open; current always visible) ---------- */
  var roleBtns = Array.prototype.slice.call(document.querySelectorAll('.m2-role-btn'));
  function selectRole(btn) {
    roleBtns.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      $(b.getAttribute('aria-controls')).hidden = !on;
    });
  }
  roleBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectRole(b); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, j = null;
      if (k === 'ArrowDown') j = (i + 1) % roleBtns.length;
      else if (k === 'ArrowUp') j = (i - 1 + roleBtns.length) % roleBtns.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = roleBtns.length - 1;
      if (j !== null) { e.preventDefault(); roleBtns[j].focus(); }
    });
  });
  selectRole(roleBtns[0]);

  /* ---------- Screen 4: reveal ---------- */
  var revealBtn = $('reveal-btn'), reveal = $('reveal');
  revealBtn.addEventListener('click', function () {
    var open = revealBtn.getAttribute('aria-expanded') === 'true';
    revealBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    reveal.hidden = open;
    revealBtn.textContent = open ? 'See how to respond' : 'Hide the response';
  });

  /* ---------- Shared one-item-at-a-time quiz ---------- */
  function buildQuiz(root, items, opts) {
    var state = { index: 0, picks: [], done: [] };

    var counter = el('p', { className: 'm2-counter' });
    var card = el('fieldset', { className: 'm2-card' });
    var legend = el('legend', { className: 'visually-hidden' });
    var scenario = el('div', { className: 'm2-scenario' });
    var stem = el('p', { className: 'm2-stem' });
    var options = el('div', { className: 'm2-options' });
    var error = el('p', { className: 'm2-error', hidden: '' });
    var feedback = el('div', { className: 'm2-feedback-region', 'aria-live': 'polite' });
    var actions = el('div', { className: 'm2-quiz-actions' });
    var checkBtn = el('button', { type: 'button', className: 'av-btn' }, opts.checkLabel);
    var retryBtn = el('button', { type: 'button', className: 'av-btn av-btn--secondary', hidden: '' }, 'Try again');
    var prevItem = el('button', { type: 'button', className: 'av-btn av-btn--secondary m2-item-prev' });
    var nextItem = el('button', { type: 'button', className: 'av-btn av-btn--secondary', hidden: '' });

    card.appendChild(legend);
    card.appendChild(scenario);
    card.appendChild(stem);
    card.appendChild(error);
    card.appendChild(options);
    actions.appendChild(checkBtn);
    actions.appendChild(retryBtn);
    actions.appendChild(nextItem);
    actions.appendChild(prevItem);
    root.appendChild(counter);
    root.appendChild(card);
    root.appendChild(actions);
    root.appendChild(feedback);

    function optionsFor(item) { return item.options || ACTIONS; }
    function name() { return root.id + '-choice'; }

    function render(focus) {
      var i = state.index, item = items[i];
      counter.textContent = opts.noun + ' ' + (i + 1) + ' of ' + items.length;
      legend.textContent = opts.noun + ' ' + (i + 1) + ' of ' + items.length + ': ' + (item.question || 'Choose your next action.');
      scenario.textContent = item.text;
      stem.textContent = item.question || 'Choose your next action.';
      options.innerHTML = '';
      optionsFor(item).forEach(function (o) {
        var id = root.id + '-' + i + '-' + o.id;
        var label = el('label', { className: 'm2-option', for: id });
        var input = el('input', { type: 'radio', name: name(), id: id, value: o.id });
        if (state.picks[i] === o.id) input.checked = true;
        label.appendChild(input);
        if (item.options) label.appendChild(el('span', { className: 'm2-option-letter', 'aria-hidden': 'true' }, o.id));
        var t = el('span', { className: 'm2-option-text' });
        if (item.options) t.appendChild(el('span', { className: 'visually-hidden' }, o.id + '. '));
        t.appendChild(document.createTextNode(o.text));
        label.appendChild(t);
        options.appendChild(label);
      });
      error.hidden = true;
      feedback.innerHTML = '';
      if (state.done[i]) showFeedback(false); else setLocked(false);
      prevItem.hidden = i === 0;
      prevItem.textContent = 'Previous ' + opts.noun.toLowerCase();
      if (focus) counter.focus();
    }

    function setLocked(locked) {
      options.querySelectorAll('input').forEach(function (inp) { inp.disabled = locked; });
      options.querySelectorAll('.m2-option').forEach(function (l) { l.classList.toggle('is-locked', locked); });
      checkBtn.hidden = locked;
      retryBtn.hidden = !locked;
      var last = state.index === items.length - 1;
      nextItem.hidden = !locked || last;
      nextItem.textContent = 'Next ' + opts.noun.toLowerCase();
    }

    function showFeedback(announce) {
      var i = state.index, item = items[i], pick = state.picks[i];
      var ok = pick === item.correct;
      setLocked(true);
      options.querySelectorAll('.m2-option').forEach(function (l) {
        var v = l.querySelector('input').value;
        l.classList.remove('is-right', 'is-wrong');
        var old = l.querySelector('.m2-option-tag'); if (old) old.remove();
        if (v === pick) {
          l.classList.add(ok ? 'is-right' : 'is-wrong');
          l.appendChild(el('span', { className: 'm2-option-tag' }, ok ? 'Your answer · Correct' : 'Your answer · Not the best choice'));
        }
      });
      var best = optionsFor(item).filter(function (o) { return o.id === item.correct; })[0];
      var box = el('div', { className: 'm2-feedback ' + (ok ? 'is-right' : 'is-wrong') });
      var head = el('p', { className: 'm2-feedback-head', html: ok ? ICON_OK : ICON_NO });
      head.appendChild(el('strong', null, ok ? 'Correct' : 'Not quite'));
      box.appendChild(head);
      if (!ok) {
        var b = el('p');
        b.appendChild(el('strong', null, 'Best response: '));
        var bt = best.text;
        if (!/[.?!]$/.test(bt)) bt += '.';
        b.appendChild(document.createTextNode((item.options ? best.id + '. ' : '') + bt));
        box.appendChild(b);
      }
      box.appendChild(el('p', null, item.feedback));
      if (opts.reviewLink) {
        var a = el('button', { type: 'button', className: 'm2-linkbtn' }, 'Review decision boundaries');
        a.addEventListener('click', function () { show(3, true); });
        box.appendChild(a);
      }
      feedback.innerHTML = '';
      if (announce) feedback.appendChild(box);
      else { feedback.setAttribute('aria-live', 'off'); feedback.appendChild(box); setTimeout(function () { feedback.setAttribute('aria-live', 'polite'); }, 0); }
    }

    checkBtn.addEventListener('click', function () {
      var sel = options.querySelector('input:checked');
      if (!sel) {
        error.innerHTML = '';
        error.appendChild(document.createTextNode('Choose a response before you check your answer.'));
        error.hidden = false;
        options.querySelector('input').focus();
        return;
      }
      state.picks[state.index] = sel.value;
      state.done[state.index] = true;
      showFeedback(true);
      retryBtn.focus();
    });
    options.addEventListener('change', function () { error.hidden = true; });
    retryBtn.addEventListener('click', function () {
      var i = state.index;
      state.picks[i] = undefined;
      state.done[i] = false;
      render(false);
      options.querySelector('input').focus();
    });
    nextItem.addEventListener('click', function () { state.index++; render(true); });
    prevItem.addEventListener('click', function () { state.index--; render(true); });
    counter.setAttribute('tabindex', '-1');

    state.go = function (i) { state.index = i; render(true); };
    state.reset = function () { state.index = 0; state.picks = []; state.done = []; render(false); };
    render(false);
    return state;
  }

  var practiceState = buildQuiz($('practice'), PRACTICE, { noun: 'Scenario', checkLabel: 'Check answer' });
  var checkState = buildQuiz($('check'), CHECK, { noun: 'Question', checkLabel: 'Submit answer', reviewLink: true });

  /* ---------- Restart ---------- */
  restartBtn.addEventListener('click', function () {
    if (!window.confirm('Restart the module? Your practice and knowledge check answers will be cleared.')) return;
    practiceState.reset();
    checkState.reset();
    selectRole(roleBtns[0]);
    revealBtn.setAttribute('aria-expanded', 'false');
    revealBtn.textContent = 'See how to respond';
    reveal.hidden = true;
    show(1, true);
  });

  /* ---------- Start ---------- */
  nav.hidden = false;
  progress.hidden = false;
  show(1, false);
})();
