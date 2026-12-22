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

  // Qual trecho está valendo: o último cujo topo já passou do meio da tela (-1 enquanto nenhum passou).
  // Olha a posição, e não a passagem, para a foto ficar certa também quando a rolagem pula
  // (tecla de página, link interno, barra de rolagem).
  function ultimoNoMeio(alvos, aoMudar) {
    var passou = [];
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { passou[Array.prototype.indexOf.call(alvos, e.target)] = e.isIntersecting; });
      var n = -1;
      for (var i = 0; i < alvos.length; i++) if (passou[i]) n = i;
      aoMudar(n);
    }, { rootMargin: '100000px 0px -50% 0px' });
    alvos.forEach(function (a) { obs.observe(a); });
  }

  // O médico: "Eu pergunto. Eu peço. Eu explico. Eu acompanho." acendem uma de cada vez.
  // Sem observador, com "reduzir movimento" ou na miniatura, as quatro ficam acesas desde o início.
  // No computador, a prancha ao lado mostra a foto da frase que acabou de acender.
  document.querySelectorAll('[data-quatro]').forEach(function (bloco) {
    var linhas = bloco.querySelectorAll('[data-linha]');
    var marcos = bloco.querySelectorAll('[data-marco]');
    var fotos = bloco.querySelectorAll('[data-foto]');
    if (calmo || !temObservador || miniatura) return;
    bloco.classList.add('anima');
    ultimoNoMeio(marcos, function (n) {
      linhas.forEach(function (l, i) { l.classList.toggle('acesa', i <= n); });
      fotos.forEach(function (f, i) { f.classList.toggle('ativa', i === Math.max(n, 0)); });
    });
  });

  // Serviços, no computador: a prancha mostra a foto da frente que está no meio da tela.
  // O cursor e o foco continuam trocando a foto (site.js).
  var vitrine = document.querySelector('.indice[data-vitrine]');
  if (vitrine && temObservador && window.matchMedia && window.matchMedia('(min-width: 861px)').matches) {
    var elos = vitrine.querySelectorAll('[data-troca]');
    var quadros = vitrine.querySelectorAll('[data-quadro]');
    ultimoNoMeio(elos, function (n) {
      n = Math.max(n, 0);
      var alvo = elos[n].getAttribute('data-troca');
      quadros.forEach(function (q) { q.classList.toggle('ativa', q.getAttribute('data-quadro') === alvo); });
      elos.forEach(function (o, i) { o.classList.toggle('ativa', i === n); });
    });
  }

  // Leitura com prancha: a foto presa à direita troca quando o texto da parte seguinte chega ao meio da tela.
  // Sem observador, fica a primeira foto.
  document.querySelectorAll('[data-prancha]').forEach(function (secao) {
    var fotos = secao.querySelectorAll('[data-foto]');
    var partes = secao.querySelectorAll('[data-mostra]');
    if (fotos.length < 2 || !partes.length || !temObservador) return;
    ultimoNoMeio(partes, function (n) {
      var nome = partes[Math.max(n, 0)].getAttribute('data-mostra');
      fotos.forEach(function (f) { f.classList.toggle('ativa', f.getAttribute('data-foto') === nome); });
    });
  });
})();
