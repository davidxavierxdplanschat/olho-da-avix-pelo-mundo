/* Olho da Avix pelo Mundo — introdução. Fecha sozinha; clique ou "Pular" encerra. */
(function () {
  var intro = document.getElementById('avix-intro');
  if (!intro) return;
  var done = false;
  function close() {
    if (done) return;
    done = true;
    intro.classList.add('avix-intro-out');
    setTimeout(function () { intro.remove(); }, 650);
  }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer = setTimeout(close, reduced ? 900 : 3400);
  intro.addEventListener('click', function () { clearTimeout(timer); close(); });
})();
