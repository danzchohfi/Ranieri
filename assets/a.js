/* Clínica Ranieri · opção A · o que as páginas da opção A fazem além de site.js */
(function () {
  'use strict';
  var temObservador = 'IntersectionObserver' in window;
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var miniatura = /[?&]miniatura/.test(location.search);

  // Celular: o botão de agendar fica preso ao pé da tela depois da primeira cena,
  // e sai quando o fecho da página (que já tem o botão) ou o rodapé entram na tela.
  var fixo = document.querySelector('[data-agendar-fixo]');
  var entrada = document.querySelector('main > section');
  if (fixo && entrada && temObservador && !miniatura) {
    var naEntrada = true, fins = [];
    var aplicar = function () { fixo.classList.toggle('visivel', !naEntrada && fins.length === 0); };
    new IntersectionObserver(function (e) { naEntrada = e[0].isIntersecting; aplicar(); }).observe(entrada);
    var olhaFim = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = fins.indexOf(e.target);
        if (e.isIntersecting && i < 0) fins.push(e.target);
        if (!e.isIntersecting && i > -1) fins.splice(i, 1);
      });
      aplicar();
    });
    document.querySelectorAll('.assinatura, .rodape').forEach(function (el) { olhaFim.observe(el); });
  }

  // O médico: "Eu pergunto. Eu peço. Eu explico. Eu acompanho." acendem uma de cada vez.
  // Sem observador, com "reduzir movimento" ou na miniatura, as quatro ficam acesas desde o início.
  document.querySelectorAll('[data-quatro]').forEach(function (bloco) {
    var linhas = bloco.querySelectorAll('[data-linha]');
    var marcos = bloco.querySelectorAll('[data-marco]');
    if (calmo || !temObservador || miniatura) return;
    bloco.classList.add('anima');
    var meio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = Number(e.target.getAttribute('data-marco'));
        linhas.forEach(function (l, i) { l.classList.toggle('acesa', i <= n); });
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    marcos.forEach(function (m) { meio.observe(m); });
  });
})();
