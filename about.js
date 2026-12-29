/* About page: the wheel turns so the chosen stage points at its text.
   Without JavaScript every stage's text is shown in order. */
(function () {
  'use strict';
  var buttons = Array.from(document.querySelectorAll('.stage-btn'));
  var next = document.getElementById('next-stage');
  var wheel = document.querySelector('.wheel');
  if (!buttons.length) return;
  var current = 0, turn = 0;

  function select(i) {
    // Turn the shortest way round, so the last stage rolls on to the first.
    var step = (i - current + 4) % 4;
    turn -= (step === 3 ? -1 : step) * 90;
    current = i;
    wheel.style.setProperty('--turn', turn + 'deg');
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
