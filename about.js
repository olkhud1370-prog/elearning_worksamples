/* About section: choose a stage on the loop, or step through with the
   button. Without JavaScript every stage's details are shown in order. */
(function () {
  'use strict';
  var buttons = Array.from(document.querySelectorAll('.stage-btn'));
  var next = document.getElementById('next-stage');
  var map = document.querySelector('.map');
  if (!buttons.length) return;
  var current = 0, turn = 0;

  function select(i) {
    // Turn the shortest way round, so stage 4 to stage 1 keeps moving forward.
    var step = (i - current + 4) % 4;
    turn += (step === 3 ? -1 : step) * 90;
    current = i;
    map.style.setProperty('--turn', turn + 'deg');
    buttons.forEach(function (b, n) {
      b.setAttribute('aria-pressed', String(n === i));
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('is-active', n === i);
    });
    next.querySelector('span').textContent =
      buttons[(i + 1) % buttons.length].querySelector('.stage-name').textContent;
  }

  buttons.forEach(function (b, i) { b.addEventListener('click', function () { select(i); }); });
  next.addEventListener('click', function () { select((current + 1) % buttons.length); });
  select(0);
})();
