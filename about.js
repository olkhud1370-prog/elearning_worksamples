/* About section: select a stage of the design approach.
   Without JavaScript every stage's details are shown in order. */
(function () {
  'use strict';
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.stage-btn'));
  if (!buttons.length) return;

  function select(btn) {
    buttons.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      panel.classList.toggle('is-active', on);
      panel.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { select(b); });
  });
  select(buttons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || buttons[0]);
})();
