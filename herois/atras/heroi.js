/* Herói "Atrás dele": com mouse, o título desliza alguns pixels por trás do médico, acompanhando o ponteiro.
   A fotografia e a camada da frente não se mexem. Sem mouse, ou com movimento reduzido no sistema, nada acontece. */
(function () {
  var heroi = document.querySelector('.heroi');
  if (!heroi || !window.matchMedia) return;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var x = 0, y = 0, marcado = false;

  function aplica() {
    marcado = false;
    heroi.style.setProperty('--px', x.toFixed(3));
    heroi.style.setProperty('--py', y.toFixed(3));
  }
  function marca() { if (!marcado) { marcado = true; requestAnimationFrame(aplica); } }

  /* o ponteiro vale na primeira tela inteira, inclusive sobre o cabeçalho */
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !mouse.matches || calmo.matches) return;
    var r = heroi.getBoundingClientRect();
    if (r.bottom <= 0 || e.clientY > r.bottom) { if (x || y) { x = 0; y = 0; marca(); } return; }
    x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
    y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
    marca();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { x = 0; y = 0; marca(); });
})();
