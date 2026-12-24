/* About section: select a stage of the design approach.
   On wide screens the detail panel sits below the diagram; on phones it
   moves directly beneath the selected stage. Without JavaScript every
   stage's details are shown in order. */
(function () {
  'use strict';
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.stage-btn'));
  var panel = document.querySelector('.approach-panel');
  var home = document.querySelector('.approach-map');
  if (!buttons.length || !panel || !home) return;
  var phone = window.matchMedia('(max-width: 720px)');
  var current = null;

  function place() {
    if (phone.matches) current.parentNode.appendChild(panel);
    else if (panel.previousElementSibling !== home) home.after(panel);
  }

  function select(btn, keepInView) {
    current = btn;
    var before = keepInView ? btn.getBoundingClientRect().top : 0;
    buttons.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var d = document.getElementById(b.getAttribute('aria-controls'));
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    place();
    // Keep the selected stage where it was on screen when the panel moves.
    if (keepInView) {
      var shift = btn.getBoundingClientRect().top - before;
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
    }
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { select(b, true); });
  });
  (phone.addEventListener ? phone.addEventListener('change', place) : phone.addListener(place));
  select(buttons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || buttons[0], false);
})();
