/* Before You Prompt: learning experience.
   Progress is kept in localStorage only (nothing is sent to a server). The
   Progress object is the single place to swap in a SCORM adapter later. */
(function () {
  'use strict';

  var ORDER = ['video', 'kc1', 'kc2', 'revise', 'done'];
  var KEY = 'before-you-prompt:v2';

  var CHECKS = {
    kc1: {
      correct: 'c',
      feedback: {
        a: "Approval of an AI tool doesn't mean every detail can be shared with it. Check what your organization permits.",
        b: "More detail isn't always better. Include only what's permitted and what the task needs.",
        c: "First check that you're permitted to share the detail, then check that the tool needs it to complete the task."
      }
    },
    kc2: {
      correct: 'b',
      feedback: {
        a: "Asking a tool not to save a detail doesn't make that detail permitted to share.",
        b: 'A general description keeps the useful context without sharing the restricted detail.',
        c: 'This removes more than necessary. General context can still help the tool, if your organization permits it.'
      }
    }
  };

  var Progress = {
    load: function () {
      try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
    },
    save: function (data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
    },
    clear: function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ }
    }
  };

  var state = Object.assign({ screen: 'video', answers: {}, checked: {}, revision: '', compared: false, complete: false }, Progress.load());
  function persist() { Progress.save(state); }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Navigation ---------- */
  function go(name, focus) {
    if (ORDER.indexOf(name) < 0) name = 'video';
    var video = $('#video');
    if (name !== 'video' && video && !video.paused) video.pause();
    ORDER.forEach(function (n) { $('#screen-' + n).hidden = n !== name; });
    state.screen = name;
    document.body.setAttribute('data-screen', name); // the video page is navy, the rest are white
    if (name === 'done') state.complete = true;
    persist();
    var step = ORDER.indexOf(name) + 1;
    $('#progress').textContent = name === 'done' ? 'Complete' : 'Step ' + step + ' of 4';
    if (focus !== false) {
      var h = $('#screen-' + name + ' h1');
      if (h) h.focus();
      window.scrollTo(0, 0);
    }
  }
  $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-go')); }); });

  /* ---------- Captions in a separate region below the video ---------- */
  var video = $('#video'), region = $('#captionRegion'), toggle = $('#captionToggle');
  var showCaptions = state.captions !== false;
  function trackObj() { return video && video.textTracks && video.textTracks[0]; }
  function paintCaptions() {
    var tr = trackObj();
    if (!tr) return;
    tr.mode = 'hidden';
    var cues = tr.activeCues, text = '';
    if (cues) for (var i = 0; i < cues.length; i++) text += (i ? '\n' : '') + cues[i].text;
    region.textContent = text;
  }
  function applyCaptionSetting() {
    region.classList.toggle('off', !showCaptions);
    // the label says what the button will do, so no pressed state is announced
    toggle.textContent = showCaptions ? 'Turn captions off' : 'Turn captions on';
  }
  if (video) {
    var tr = trackObj();
    if (tr) { tr.mode = 'hidden'; tr.addEventListener('cuechange', paintCaptions); }
    $('#track').addEventListener('load', function () { var t = trackObj(); if (t) { t.mode = 'hidden'; t.addEventListener('cuechange', paintCaptions); } });
    video.addEventListener('timeupdate', paintCaptions);
    // The video ends on a "Put it into practice" card; the real control is here.
    video.addEventListener('ended', function () {
      $('#endedNote').textContent = 'Video complete. Start the two knowledge checks when you are ready.';
      $('#startChecks').focus();
    });
    video.addEventListener('play', function () { $('#endedNote').textContent = ''; });
    toggle.addEventListener('click', function () { showCaptions = !showCaptions; state.captions = showCaptions; persist(); applyCaptionSetting(); });
    applyCaptionSetting();
  }

  /* ---------- Knowledge checks ---------- */
  $$('form.check').forEach(function (form) {
    var id = form.getAttribute('data-check'), cfg = CHECKS[id];
    var fb = $('.feedback', form), next = $('[data-next]', form);
    function show(value) {
      var ok = value === cfg.correct;
      fb.className = 'feedback ' + (ok ? 'is-correct' : 'is-wrong');
      fb.innerHTML = '<strong>' + (ok ? 'Correct' : 'Not quite') + '</strong>' + cfg.feedback[value];
      next.hidden = false;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var picked = $('input[name="' + id + '"]:checked', form);
      if (!picked) {
        fb.className = 'feedback is-wrong';
        fb.innerHTML = '<strong>Choose an answer</strong>Select one option, then check your answer.';
        return;
      }
      state.answers[id] = picked.value;
      state.checked[id] = true;
      persist();
      show(picked.value);
    });
    $$('input[type="radio"]', form).forEach(function (r) {
      r.addEventListener('change', function () { state.answers[id] = r.value; persist(); });
      if (state.answers[id] === r.value) r.checked = true;
    });
    if (state.checked[id] && state.answers[id]) show(state.answers[id]);
  });

  /* ---------- Prompt revision ---------- */
  var ta = $('#revision'), btn = $('#compareBtn'), compare = $('#compare');
  function syncButton() { btn.disabled = !ta.value.trim(); }
  ta.value = state.revision || '';
  syncButton();
  ta.addEventListener('input', function () { state.revision = ta.value; persist(); syncButton(); });
  $('#reviseForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!ta.value.trim()) return;
    state.compared = true;
    persist();
    compare.hidden = false;
    $('#h-compare').focus();
  });
  if (state.compared) compare.hidden = false;
  var boxes = $$('.selfcheck input');
  boxes.forEach(function (b, i) {
    b.checked = !!(state.selfcheck && state.selfcheck[i]);
    b.addEventListener('change', function () { state.selfcheck = boxes.map(function (x) { return x.checked; }); persist(); });
  });

  /* ---------- Restart ---------- */
  $('#restart').addEventListener('click', function () {
    Progress.clear();
    state = { screen: 'video', answers: {}, checked: {}, revision: '', compared: false, complete: false, captions: showCaptions };
    $$('input[type="radio"], .selfcheck input').forEach(function (i) { i.checked = false; });
    $$('.feedback').forEach(function (f) { f.className = 'feedback'; f.innerHTML = ''; });
    $$('[data-next]').forEach(function (n) { n.hidden = true; });
    ta.value = ''; syncButton(); compare.hidden = true;
    if (video) video.currentTime = 0;
    go('video');
  });

  go(state.screen, false);
})();
