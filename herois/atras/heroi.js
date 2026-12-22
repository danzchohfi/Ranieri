/* Herói "Atrás dele": com mouse, o título desliza alguns pixels por trás do médico enquanto o ponteiro anda,
   no sentido contrário ao do movimento. Quando o ponteiro para, o título volta sozinho ao lugar, alinhado na
   margem. A fotografia e a camada da frente não se mexem. Movimento pequeno do mouse quase não mexe nada.
   Sem mouse, ou com movimento reduzido no sistema, nada acontece. */
(function () {
  var heroi = document.querySelector('.heroi');
  if (!heroi || !window.matchMedia) return;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var x = 0, y = 0, ux = null, uy = null, marcado = false, volta = 0;

  function limita(v) { return Math.max(-1, Math.min(1, v)); }
  function aplica() {
    marcado = false;
    heroi.style.setProperty('--px', x.toFixed(3));
    heroi.style.setProperty('--py', y.toFixed(3));
  }
  function marca() { if (!marcado) { marcado = true; requestAnimationFrame(aplica); } }
  function solta() { clearTimeout(volta); if (x || y) { x = 0; y = 0; marca(); } }

  /* o ponteiro vale na primeira tela inteira, inclusive sobre o cabeçalho; atravessar um terço da tela
     leva o título ao fim do curso */
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !mouse.matches || calmo.matches) return;
    var r = heroi.getBoundingClientRect();
    if (r.bottom <= 0 || e.clientY > r.bottom) { ux = uy = null; solta(); return; }
    if (ux !== null) {
      x = limita(x + (e.clientX - ux) / r.width * 3);
      y = limita(y + (e.clientY - uy) / r.height * 3);
      marca();
    }
    ux = e.clientX; uy = e.clientY;
    clearTimeout(volta);
    volta = setTimeout(solta, 900);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { ux = uy = null; solta(); });
})();
