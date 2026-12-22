/* Clínica Ranieri · comportamento compartilhado pelas três opções (A, B e C) */
(function () {
  var raiz = document.documentElement;
  var miniatura = /[?&]miniatura/.test(location.search);
  var temObservador = 'IntersectionObserver' in window;

  var CHEGA = '.moldura, .cena';   // fotografias que chegam quando entram na tela
  function revelarTudo() {
    document.querySelectorAll(CHEGA).forEach(function (el) { el.classList.add('visto'); });
  }

  // Rede de segurança: se a entrada da primeira tela não rodar (aba em segundo plano),
  // o conteúdo aparece mesmo assim. Nas miniaturas da apresentação, tudo já nasce visível.
  if (miniatura) { raiz.classList.add('pronto'); revelarTudo(); }
  else { setTimeout(function () { raiz.classList.add('pronto'); }, 2800); }

  // Cabeçalho: depois de rolar, a assinatura completa dá lugar ao símbolo isolado
  // (manual, p. 6: abaixo de 120 px usa-se o símbolo, e só onde o nome já foi apresentado).
  var topo = document.querySelector('[data-topo]');
  if (topo && temObservador) {
    var marco = document.createElement('div');
    marco.setAttribute('aria-hidden', 'true');
    marco.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:96px;pointer-events:none';
    document.body.insertBefore(marco, document.body.firstChild);
    new IntersectionObserver(function (e) {
      topo.classList.toggle('is-rolado', !e[0].isIntersecting);
    }).observe(marco);
  }

  // Menu em tela cheia
  var botoes = document.querySelectorAll('[data-menu]');
  var menu = document.getElementById('menu');
  function definir(aberto) {
    raiz.classList.toggle('menu-aberto', aberto);
    botoes.forEach(function (b) { b.setAttribute('aria-expanded', String(aberto)); });
    if (menu) menu.setAttribute('aria-hidden', String(!aberto));
  }
  botoes.forEach(function (b) {
    b.addEventListener('click', function () { definir(!raiz.classList.contains('menu-aberto')); });
  });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) definir(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') definir(false); });

  // A fotografia chega uma vez, quando entra na tela
  var cortinas = document.querySelectorAll(CHEGA);
  if (!miniatura && cortinas.length) {
    if (temObservador) {
      var ver = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('visto'); ver.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      cortinas.forEach(function (el) { ver.observe(el); });
      setTimeout(function () {   // aba em segundo plano: nada fica escondido para sempre
        if (document.hidden) { revelarTudo(); return; }
        // o que já está na tela ao abrir aparece mesmo que o observador ainda não tenha respondido
        cortinas.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visto');
        });
      }, 1600);
    } else { revelarTudo(); }
  }

  // Opção C: a fotografia fixa troca quando o texto ao lado cruza o meio da tela
  document.querySelectorAll('.metade').forEach(function (bloco) {
    var fotos = bloco.querySelectorAll('[data-foto]');
    var passos = bloco.querySelectorAll('[data-mostra]');
    if (!fotos.length || !temObservador) return;
    var meio = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        var nome = e.target.getAttribute('data-mostra');
        fotos.forEach(function (f) { f.classList.toggle('ativa', f.getAttribute('data-foto') === nome); });
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    passos.forEach(function (p) { meio.observe(p); });
  });

  // Opção 1: cada frente mostra a sua imagem na janela ao lado
  document.querySelectorAll('[data-troca]').forEach(function (elo) {
    function ativar() {
      var vitrine = elo.closest('[data-vitrine]');
      if (!vitrine) return;
      var alvo = elo.getAttribute('data-troca');
      vitrine.querySelectorAll('[data-quadro]').forEach(function (q) {
        q.classList.toggle('ativa', q.getAttribute('data-quadro') === alvo);
      });
      vitrine.querySelectorAll('[data-troca]').forEach(function (o) { o.classList.toggle('ativa', o === elo); });
    }
    elo.addEventListener('mouseenter', ativar);
    elo.addEventListener('focus', ativar);
  });

  // Opção A: vídeo de fundo. O arquivo é escolhido pelo formato da tela (deitado ou em pé). Não há controle
  // na tela: o vídeo é mudo, toca sozinho e para quando a capa sai da tela. Com "reduzir movimento" ligado
  // no aparelho fica só o quadro parado.
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tocarVideo(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var fundo = document.querySelector('video[data-fundo]');
  if (fundo) {
    var emPe = window.matchMedia('(max-width: 860px) and (orientation: portrait)').matches;
    if (emPe && fundo.getAttribute('data-cartaz-alto')) fundo.poster = fundo.getAttribute('data-cartaz-alto');
    // O arquivo vem no HTML (<source>) e o navegador inicia sozinho (autoplay). O que segue é rede de segurança.
    if (!fundo.querySelector('source') && !fundo.getAttribute('src')) {
      fundo.src = fundo.getAttribute(emPe ? 'data-alto' : 'data-largo');
    }
    fundo.muted = true;
    fundo.defaultMuted = true;
    if (calmo) {
      fundo.removeAttribute('autoplay');
      fundo.pause();
    } else {
      var fundoNaTela = true;
      var tentarFundo = function () {
        if (fundoNaTela && fundo.paused && !document.hidden) tocarVideo(fundo);
      };
      ['loadedmetadata', 'loadeddata', 'canplay', 'suspend', 'stalled'].forEach(function (ev) {
        fundo.addEventListener(ev, tentarFundo);
      });
      document.addEventListener('visibilitychange', tentarFundo);
      window.addEventListener('pageshow', tentarFundo);
      window.addEventListener('focus', tentarFundo);
      ['pointerdown', 'pointermove', 'keydown', 'touchstart'].forEach(function (ev) {
        window.addEventListener(ev, tentarFundo, { passive: true });
      });
      [300, 1200, 3000, 6000].forEach(function (ms) { setTimeout(tentarFundo, ms); });
      tentarFundo();
      if ('IntersectionObserver' in window && !miniatura) {
        new IntersectionObserver(function (itens) {
          fundoNaTela = itens[0].isIntersecting;
          if (fundoNaTela) tentarFundo(); else fundo.pause();
        }, { threshold: 0.05 }).observe(fundo);
      }
    }
  }

  // Opção A: carrossel de vídeos. Um cartão toca por vez: o que está sob o cursor, o que recebeu
  // o foco ou o toque e, no celular, o que parou no começo da trilha.
  var trilho = document.querySelector('[data-trilho]');
  if (trilho) {
    var cartoes = Array.prototype.slice.call(trilho.querySelectorAll('[data-cartao]'));
    var ativo = cartoes[0], naTela = false;
    function ativar(c) {
      ativo = c;
      cartoes.forEach(function (o) {
        o.classList.toggle('ativo', o === c);
        var v = o.querySelector('video');
        if (o === c && naTela && !calmo) tocarVideo(v); else v.pause();
      });
    }
    cartoes.forEach(function (c) {
      c.addEventListener('mouseenter', function () { ativar(c); });
      c.addEventListener('focus', function () { ativar(c); });
      c.addEventListener('click', function () { ativar(c); if (calmo) tocarVideo(c.querySelector('video')); });
    });
    if (temObservador && !miniatura) {
      new IntersectionObserver(function (e) { naTela = e[0].isIntersecting; ativar(ativo); }, { threshold: 0.3 }).observe(trilho);
      if (window.matchMedia('(hover: none)').matches) {
        var noComeco = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) ativar(e.target); });
        }, { root: trilho, rootMargin: '0px -55% 0px 0px', threshold: 0.6 });
        cartoes.forEach(function (c) { noComeco.observe(c); });
      }
    } else { ativar(ativo); }

    var setas = document.querySelectorAll('[data-seta]');
    function passo() { return cartoes.length > 1 ? cartoes[1].offsetLeft - cartoes[0].offsetLeft : trilho.clientWidth; }
    function pontas() {
      var fim = trilho.scrollWidth - trilho.clientWidth - 2;
      setas.forEach(function (b) {
        b.disabled = b.getAttribute('data-seta') === '-1' ? trilho.scrollLeft <= 2 : trilho.scrollLeft >= fim;
      });
    }
    setas.forEach(function (b) {
      b.addEventListener('click', function () {
        trilho.scrollBy({ left: passo() * Number(b.getAttribute('data-seta')), behavior: calmo ? 'auto' : 'smooth' });
      });
    });
    trilho.addEventListener('scroll', pontas, { passive: true });
    pontas();
  }

  // Opções B e C: o vídeo dentro da página toca e pausa no clique
  document.querySelectorAll('[data-filme]').forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('[data-tocar]');
    if (!v || !b) return;
    b.addEventListener('click', function () { if (v.paused) tocarVideo(v); else v.pause(); });
    v.addEventListener('play', function () { f.classList.add('tocando'); b.setAttribute('aria-label', 'Pausar o vídeo'); });
    v.addEventListener('pause', function () { f.classList.remove('tocando'); b.setAttribute('aria-label', 'Tocar o vídeo'); });
  });

})();
