/* Clínica Ranieri · versão C · Clínica
   O que a página faz sozinha: o topo marca quando a página rola, o menu do celular abre e fecha (Esc fecha),
   os blocos assentam quando chegam na tela, os filmes só tocam enquanto estão à vista, a visita desliza pelos
   botões, o player do médico troca de vídeo, a lista de serviços troca a foto, a visita guiada da clínica troca
   a imagem conforme a leitura, e o Instagram não repete o que o player já mostra. */
(function () {
  'use strict';

  var raiz = document.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia('(max-width: 860px)');
  var vigia = 'IntersectionObserver' in window;

  /* ---------- topo ---------- */
  var topo = document.querySelector('[data-topo]');
  if (topo) {
    var marcar = function () { topo.classList.toggle('rolado', window.scrollY > 8); };
    marcar();
    window.addEventListener('scroll', marcar, { passive: true });
  }

  /* ---------- menu ---------- */
  var abre = document.querySelector('[data-abre-menu]');
  var menu = document.querySelector('[data-menu]');
  if (abre && menu) {
    var fechar = function (voltarFoco) {
      raiz.classList.remove('menu-aberto');
      abre.setAttribute('aria-expanded', 'false');
      abre.querySelector('.abre-menu__rotulo').textContent = 'Menu';
      if (voltarFoco) abre.focus();
    };
    abre.addEventListener('click', function () {
      var aberto = raiz.classList.toggle('menu-aberto');
      abre.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      abre.querySelector('.abre-menu__rotulo').textContent = aberto ? 'Fechar' : 'Menu';
      if (aberto) {
        var primeiro = menu.querySelector('a');
        if (primeiro) setTimeout(function () { primeiro.focus(); }, 60);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && raiz.classList.contains('menu-aberto')) fechar(true);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1180) fechar(false); });
  }

  /* ---------- entrada dos blocos ---------- */
  var surgem = document.querySelectorAll('.surge');
  if (!vigia || calmo) {
    surgem.forEach(function (el) { el.classList.add('visto'); });
  } else {
    var ioSurge = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add('visto'); ioSurge.unobserve(it.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    surgem.forEach(function (el) { ioSurge.observe(el); });
  }

  /* ---------- filmes: tocam só à vista; com movimento reduzido fica o quadro parado ---------- */
  function fonteDo(video) {
    var pc = video.getAttribute('data-pc');
    var cel = video.getAttribute('data-cel');
    return (cel && celular.matches) ? cel : (pc || video.getAttribute('data-src'));
  }
  function carregar(video) {
    var f = fonteDo(video);
    if (f && video.getAttribute('src') !== f) { video.setAttribute('src', f); video.load(); }
  }
  function tocar(video) {
    if (calmo || video.dataset.parado === '1') return;
    carregar(video);
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  var filmes = document.querySelectorAll('video[data-filme]');
  filmes.forEach(function (v) {
    v.muted = true;
    v.addEventListener('playing', function () { v.classList.add('tocando'); });
  });
  if (vigia) {
    var ioFilme = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (it.isIntersecting) tocar(it.target); else if (!it.target.paused) it.target.pause();
      });
    }, { threshold: 0.2 });
    filmes.forEach(function (v) { ioFilme.observe(v); });
  } else {
    filmes.forEach(tocar);
  }
  celular.addEventListener && celular.addEventListener('change', function () {
    filmes.forEach(function (v) { if (v.getAttribute('data-cel')) { v.classList.remove('tocando'); if (!v.paused || v.getAttribute('src')) tocar(v); } });
  });

  /* botão de pausa do filme da capa */
  document.querySelectorAll('[data-pausa]').forEach(function (btn) {
    var alvo = document.getElementById(btn.getAttribute('aria-controls'));
    if (!alvo) return;
    if (calmo) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      var parar = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', parar ? 'true' : 'false');
      btn.querySelector('[data-pausa-rotulo]').textContent = parar ? 'Tocar o filme' : 'Pausar o filme';
      alvo.dataset.parado = parar ? '1' : '0';
      if (parar) alvo.pause(); else tocar(alvo);
    });
  });

  /* ---------- a visita: setas que deslizam um quadro ---------- */
  document.querySelectorAll('[data-visita]').forEach(function (bloco) {
    var trilho = bloco.querySelector('[data-visita-trilho]');
    var ant = bloco.querySelector('[data-visita-ant]');
    var prox = bloco.querySelector('[data-visita-prox]');
    if (!trilho || !ant || !prox) return;
    function passo() {
      var q = trilho.querySelector('.quadro');
      var gap = parseFloat(getComputedStyle(trilho).columnGap) || 0;
      return q ? q.getBoundingClientRect().width + gap : trilho.clientWidth * 0.8;
    }
    function estado() {
      var fim = trilho.scrollWidth - trilho.clientWidth - 2;
      ant.disabled = trilho.scrollLeft <= 2;
      prox.disabled = trilho.scrollLeft >= fim;
    }
    ant.addEventListener('click', function () { trilho.scrollBy({ left: -passo(), behavior: calmo ? 'auto' : 'smooth' }); });
    prox.addEventListener('click', function () { trilho.scrollBy({ left: passo(), behavior: calmo ? 'auto' : 'smooth' }); });
    trilho.addEventListener('scroll', estado, { passive: true });
    window.addEventListener('resize', estado);
    estado();
  });

  /* ---------- o médico responde: a lista troca o vídeo grande ---------- */
  document.querySelectorAll('[data-responde]').forEach(function (bloco) {
    var video = bloco.querySelector('[data-responde-video]');
    var legenda = bloco.querySelector('[data-responde-legenda]');
    var itens = bloco.querySelectorAll('[data-responde-item]');
    itens.forEach(function (item) {
      item.addEventListener('click', function () {
        itens.forEach(function (i) { i.setAttribute('aria-pressed', i === item ? 'true' : 'false'); });
        video.classList.remove('tocando');
        video.setAttribute('poster', item.getAttribute('data-poster'));
        video.setAttribute('data-src', item.getAttribute('data-src'));
        video.removeAttribute('src');
        video.load();
        if (legenda) legenda.textContent = item.textContent.trim();
        tocar(video);
      });
    });
  });

  /* ---------- serviços: a foto da frente acompanha o ponteiro e o foco ---------- */
  document.querySelectorAll('[data-indice]').forEach(function (bloco) {
    var fotos = bloco.querySelectorAll('[data-indice-foto]');
    var links = bloco.querySelectorAll('[data-indice-link]');
    function ativar(nome) {
      fotos.forEach(function (f) { f.classList.toggle('ativo', f.getAttribute('data-indice-foto') === nome); });
      links.forEach(function (l) { l.classList.toggle('ativo', l.getAttribute('data-indice-link') === nome); });
    }
    links.forEach(function (l) {
      var nome = l.getAttribute('data-indice-link');
      l.addEventListener('mouseenter', function () { ativar(nome); });
      l.addEventListener('focus', function () { ativar(nome); });
    });
  });

  /* ---------- a visita guiada da clínica: a imagem fixa troca conforme o passo lido ---------- */
  document.querySelectorAll('[data-jornada]').forEach(function (bloco) {
    var passos = bloco.querySelectorAll('[data-passo]');
    var palco = bloco.querySelectorAll('[data-palco]');
    if (!vigia) return;
    var io = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (!it.isIntersecting) return;
        var n = it.target.getAttribute('data-passo');
        palco.forEach(function (p) {
          var ativo = p.getAttribute('data-palco') === n;
          p.classList.toggle('ativo', ativo);
          var v = p.querySelector('video');
          if (v) { if (ativo) tocar(v); else v.pause(); }
        });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    passos.forEach(function (p) { io.observe(p); });
  });

  /* ---------- Instagram: sem repetir o que o player do site já mostra ---------- */
  function normal(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  }
  document.querySelectorAll('[data-instagram]').forEach(function (bloco) {
    var lista = bloco.querySelector('[data-instagram-lista]');
    var mostrar = parseInt(bloco.getAttribute('data-mostrar'), 10) || 8;
    if (!lista) return;
    var noSite = [];
    document.querySelectorAll('[data-responde-item]').forEach(function (i) { noSite.push(normal(i.textContent)); });
    function limpar() {
      var n = 0;
      Array.prototype.slice.call(lista.children).forEach(function (li) {
        var leg = li.querySelector('[data-legenda]');
        var repetido = leg && noSite.indexOf(normal(leg.textContent).replace(/\.+$/, '')) !== -1;
        if (repetido || n >= mostrar) li.remove(); else n++;
      });
    }
    if (lista.children.length) { limpar(); return; }
    new MutationObserver(function (m, obs) {
      if (lista.children.length) { obs.disconnect(); limpar(); }
    }).observe(lista, { childList: true });
  });
})();
