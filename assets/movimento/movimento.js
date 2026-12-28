/* Clínica Ranieri · opção A · camada de movimento
   Conceito: "Saúde por inteiro". O R da marca é feito de dois traços. Na abertura os traços aparecem soltos
   e se encaixam; um fio sai dele, desce pela margem ligando as seções e fecha no R do fim da página.
   Um relógio só: GSAP (ScrollTrigger, SplitText, CustomEase). A rolagem suave (Lenis) entra só com mouse.
   Nada aqui cria texto: todo o conteúdo continua no HTML. Sem a classe .mov no <html> este arquivo não faz nada. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var AQUI = (document.currentScript && document.currentScript.src) || '';   // de onde este arquivo veio, para achar o tres.js
  if (!raiz.classList.contains('mov')) return;
  var g = window.gsap;
  if (!g || !window.ScrollTrigger || !window.SplitText || !window.CustomEase) {
    raiz.classList.remove('mov', 'mov-abre');   // biblioteca não veio: o site volta a ser o de sempre
    return;
  }
  g.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create('calma', '.22,.7,.16,1');
  CustomEase.create('assenta', '.16,.86,.22,1');
  CustomEase.create('desliza', '.62,.04,.2,1');
  CustomEase.create('traco', '.45,.05,.15,1');
  g.defaults({ ease: 'assenta', duration: 1.1 });
  ScrollTrigger.config({ ignoreMobileResize: true });

  var NS = 'http://www.w3.org/2000/svg';
  var D_R = 'M17.6236 5.8507L52.8341 5.8507C69.8139 5.8507 83.7043 19.7416 83.7043 36.7211C83.7043 53.7004 69.8128 67.5901 52.8341 67.5901L37.6637 67.5901L59.8904 86.2129L69.0009 86.2129L53.9725 73.6220L58.1601 73.0539L58.9998 72.9213L59.8360 72.7682L60.6628 72.5975L61.4826 72.4076L62.2984 72.1981L63.1040 71.9725L63.9040 71.7279L64.6951 71.4665L65.4786 71.1867L66.2542 70.8900L67.0201 70.5773L67.7795 70.2454L68.5278 69.9001L69.2685 69.5358L69.9985 69.1571L70.7216 68.7611L71.4317 68.3518L72.1327 67.9263L72.8252 67.4841L73.5041 67.0295L74.1762 66.5575L74.8335 66.0742L75.4821 65.5753L76.1190 65.0611L76.7429 64.5355L77.3558 63.9955L77.9567 63.4425L78.5449 62.8753L79.1215 62.2967L79.6833 61.7060L80.2332 61.1016L80.7710 60.4851L81.2928 59.8595L81.8019 59.2197L82.2980 58.5683L82.7790 57.9078L83.2450 57.2369L83.6972 56.5526L84.1340 55.8595L84.5564 55.1565L84.9628 54.4433L85.3537 53.7219L85.7285 52.9892L86.0873 52.2490L86.4300 51.4984L86.7560 50.7402L87.0656 49.9708L87.3581 49.1978L87.6334 48.4143L87.8907 47.6240L88.1311 46.8235L88.3539 46.0193L88.5580 45.2049L88.7445 44.3852L88.9118 43.5606L89.0600 42.7260L89.1896 41.8887L89.2998 41.0431L89.3908 40.1936L89.4617 39.3361L89.5133 38.4758L89.5445 37.6092L89.5550 36.7206C89.5550 16.5246 73.0304 0.0000 52.8341 0.0000L11.7728 0.0000L11.7728 11.7729L0.0000 11.7729L0.0000 86.2129L5.8507 86.2129L5.8507 17.6236L11.7728 17.6236L11.7728 86.2129L17.6236 86.2129L17.6236 17.6236L52.8347 17.6236C63.3387 17.6236 71.9320 26.2168 71.9320 36.7206C71.9320 47.2181 63.3322 55.8173 52.8347 55.8179L24.1291 55.8190L30.6261 61.6686L52.8341 61.6686C66.5552 61.6686 77.7821 50.4417 77.7821 36.7206C77.7821 23.0009 66.5541 11.7729 52.8341 11.7729L17.6236 11.7729L17.6236 5.8507Z';   // o símbolo oficial (assets/marca/simbolo-champanhe.svg)
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var inicio = raiz.getAttribute('data-pagina') === 'inicio';
  var abre = raiz.classList.contains('mov-abre');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function largo() { return window.innerWidth > 860; }
  var cheio = window.matchMedia('(min-width: 861px) and (hover: hover)').matches;   // a mesma condição do CSS da primeira tela

  /* ---------- Título por linha (SplitText): cada linha sobe de dentro da própria máscara ---------- */
  function partir(el) {
    var alvos = $$(':scope > span', el);
    if (!alvos.length) alvos = [el];
    return SplitText.create(alvos, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' });
  }
  function titulo(el, o) {
    o = o || {};
    var sp = partir(el);
    g.from(sp.lines, {
      yPercent: 108, duration: o.d || 1.15, stagger: o.s || 0.11, ease: 'assenta',
      scrollTrigger: { trigger: el, start: o.em || 'top 84%', once: true },
      onComplete: function () { sp.revert(); }
    });
  }
  /* texto que só clareia, linha a linha, sem sair do lugar */
  function clareia(el, o) {
    o = o || {};
    var sp = SplitText.create(el, { type: 'lines', linesClass: 'lc', aria: 'none' });
    g.from(sp.lines, {
      opacity: 0, duration: o.d || 1.2, stagger: o.s || 0.09, ease: 'calma', delay: o.a || 0,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      onComplete: function () { sp.revert(); }
    });
  }
  function some(el, o) {
    o = o || {};
    g.from(el, {
      opacity: 0, duration: o.d || 1.2, delay: o.a || 0, ease: 'calma',
      scrollTrigger: { trigger: o.gatilho || el, start: o.em || 'top 86%', once: true }
    });
  }
  /* fotografia: a moldura abre como uma máscara, de um lado que muda de seção para seção */
  var CORTE = { baixo: 'inset(100% 0% 0% 0%)', direita: 'inset(0% 0% 0% 100%)', centro: 'inset(0% 50% 0% 50%)', cima: 'inset(0% 0% 100% 0%)' };
  function foto(fig, de, o) {
    o = o || {};
    var st = { trigger: fig, start: o.em || 'top 82%', once: true };
    g.fromTo(fig, { clipPath: CORTE[de] }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: o.d || 1.5, delay: o.a || 0, ease: 'desliza', scrollTrigger: st, clearProps: 'clipPath'
    });
    fig._mov = { r: 0, de: de };
    g.to(fig._mov, { r: 1, duration: o.d || 1.5, delay: o.a || 0, ease: 'desliza', scrollTrigger: st });
    var img = fig.querySelector('img');
    if (img && !o.semEscala) g.from(img, { scale: 1.12, duration: (o.d || 1.5) + 0.9, delay: o.a || 0, ease: 'calma', scrollTrigger: st });
  }
  /* lista com fio: o fio de cada linha é traçado e o texto chega logo atrás, em tempos desiguais */
  var PASSO = [0, 0.1, 0.17, 0.29, 0.36, 0.48];
  function lista(ul) {
    $$(':scope > li', ul).forEach(function (li, i) {
      var st = { trigger: ul, start: 'top 84%', once: true };
      var a = PASSO[i % PASSO.length];
      g.fromTo(li, { '--risca': 0 }, { '--risca': 1, duration: 1.25, delay: a, ease: 'traco', scrollTrigger: st });
      var dentro = li.firstElementChild;
      if (dentro) g.from(dentro, { opacity: 0, x: -12, duration: 1, delay: a + 0.18, ease: 'calma', scrollTrigger: st });
      else {
        var sp = SplitText.create(li, { type: 'lines', linesClass: 'lc', aria: 'none' });
        g.from(sp.lines, { opacity: 0, x: -12, duration: 1, delay: a + 0.18, ease: 'calma', scrollTrigger: st, onComplete: function () { sp.revert(); } });
      }
    });
  }

  /* ---------- O traço do R: os três fragmentos (traço de dentro, traço de fora, perna) ---------- */
  function construirR() {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'abre');
    svg.setAttribute('viewBox', '-20 -20 129.555 126.213');
    svg.setAttribute('aria-hidden', 'true');
    var caixa = 'maskUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="127"';
    var risco = 'pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"';
    svg.innerHTML =
      '<defs>' +
      '<mask id="abre-m1" ' + caixa + '><path ' + risco + ' stroke-width="7" d="M2.93 86.4V14.7H52.83A22.03 22.03 0 0 1 52.83 58.75H22"/></mask>' +
      '<mask id="abre-m2" ' + caixa + '><path ' + risco + ' stroke-width="7" d="M14.7 86.4V2.93H52.83A33.79 33.79 0 0 1 52.83 70.5H38"/></mask>' +
      '<mask id="abre-m3" ' + caixa + '><path ' + risco + ' stroke-width="9.5" d="M39.5 66L66.5 88.6"/></mask>' +
      '</defs>' +
      '<g class="abre__p"><g mask="url(#abre-m1)"><path d="' + D_R + '"/></g></g>' +
      '<g class="abre__p"><g mask="url(#abre-m2)"><path d="' + D_R + '"/></g></g>' +
      '<g class="abre__p"><g mask="url(#abre-m3)"><path d="' + D_R + '"/></g></g>';
    document.body.appendChild(svg);
    return svg;
  }

  /* ---------- O fio ---------- */
  function criarFio() {
    var main = $('main');
    var h1 = main && $('.capa .display, .entrada .display', main);
    if (!main || !h1) return null;
    var logo = $('.assinatura__logo', main);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fio');
    svg.setAttribute('aria-hidden', 'true');
    var a = document.createElementNS(NS, 'path');   // do alto até a porta do fecho
    var b = document.createElementNS(NS, 'path');   // o fecho: cruza a página e entra no R
    svg.appendChild(a); svg.appendChild(b);
    main.appendChild(svg);

    var S = { pts: [], total: 0, lb: 0, topo: 0, intro: abre ? 0 : 1, alvo: 0, atual: -1 };

    function medir() {
      var mr = main.getBoundingClientRect();
      var W = mr.width, H = main.offsetHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.style.height = H + 'px';
      var gr = $('.grade', main);
      var pad = gr ? parseFloat(getComputedStyle(gr).paddingLeft) : 24;
      var L = W > 860;
      var x0 = L ? Math.max(18, pad - 46) : 10, w = L ? 22 : 8, r = L ? 9 : 4, ini = L ? 30 : 11;
      var hr = h1.getBoundingClientRect();
      var yS = hr.top - mr.top - (L ? 34 : 22);
      var d = '', len = 0, cx = 0, cy = 0, pts = [];
      function mv(x, y) { d += 'M' + x + ' ' + y; cx = x; cy = y; pts.push([0, y]); }
      function hz(x) { d += 'H' + x; len += Math.abs(x - cx); cx = x; pts.push([len, cy]); }
      function vt(y) { if (y <= cy) return; d += 'V' + y; len += y - cy; cy = y; pts.push([len, cy]); }
      function ar(x, y, sw) { d += 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + x + ' ' + y; len += Math.PI * r / 2; cx = x; cy = y; pts.push([len, cy]); }
      mv(x0 + ini, yS); hz(x0 + r); ar(x0, yS + r, 0);
      // ao lado de cada título o fio dá um passo para dentro, com a curva do R
      $$('h2.display', main).forEach(function (h) {
        if (h.closest('.cena, .assinatura, .pin-spacer')) return;
        var s = h.querySelector('span') || h;
        var rc = s.getBoundingClientRect();
        if (!rc.height) return;
        var lh = parseFloat(getComputedStyle(h).lineHeight) || rc.height;
        var t = rc.top - mr.top + 3, bt = t + lh - 6;
        if (bt - t < 2 * r + 2 || t - r <= cy) return;
        vt(t - r); ar(x0 + r, t, 0); hz(x0 + w - r); ar(x0 + w, t + r, 1);
        vt(bt - r); ar(x0 + w - r, bt, 1); hz(x0 + r); ar(x0, bt + r, 0);
      });
      var db = '';
      if (logo) {
        var lr = logo.getBoundingClientRect();
        var xs = lr.left - mr.left + lr.width * (0.3079 + 0.4916 * 14.7 / 89.555);   // a haste do R dentro do logotipo
        var yE = lr.top - mr.top - (L ? 52 : 36);
        vt(yE - r);
        db = 'M' + x0 + ' ' + (yE - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (x0 + r) + ' ' + yE + 'H' + (xs - r) +
          'A' + r + ' ' + r + ' 0 0 1 ' + xs + ' ' + (yE + r) + 'V' + (lr.top - mr.top - 4);
      } else vt(H - 48);
      a.setAttribute('d', d);
      S.total = len; S.pts = pts;
      a.style.strokeDasharray = len + ' ' + (len + 40);
      if (db) {
        b.setAttribute('d', db);
        S.lb = b.getTotalLength();
        b.style.strokeDasharray = S.lb + ' ' + (S.lb + 20);
        if (b.style.strokeDashoffset === '') b.style.strokeDashoffset = S.lb;
      }
      S.topo = mr.top + window.scrollY;
      S.atual = -1;
      mirar();
    }
    function ate(y) {   // quanto do fio já passou da altura y
      var p = S.pts, lo = 0, hi = p.length - 1;
      if (hi < 1 || y <= p[0][1]) return 0;
      if (y >= p[hi][1]) return S.total;
      while (lo < hi) { var m = (lo + hi + 1) >> 1; if (p[m][1] <= y) lo = m; else hi = m - 1; }
      var p0 = p[lo], p1 = p[lo + 1];
      return p1[1] > p0[1] ? p0[0] + (p1[0] - p0[0]) * (y - p0[1]) / (p1[1] - p0[1]) : p0[0];
    }
    function mirar() { S.alvo = ate(window.scrollY + window.innerHeight * 0.62 - S.topo) * S.intro; }
    g.ticker.add(function () {
      if (Math.abs(S.alvo - S.atual) < 0.4) return;
      S.atual = S.atual < 0 ? S.alvo : S.atual + (S.alvo - S.atual) * 0.14;
      a.style.strokeDashoffset = S.total - S.atual;
    });
    ScrollTrigger.create({ trigger: main, start: 'top bottom', end: 'bottom top', onUpdate: mirar });

    medir();
    var espera;
    if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(espera); espera = setTimeout(medir, 180); }).observe(main);
    ScrollTrigger.addEventListener('refresh', medir);
    return { S: S, a: a, b: b, logo: logo, mirar: mirar };
  }

  /* ---------- Primeira tela ---------- */
  function primeiraTela(s, fio) {
    var h1 = $('.display', s), bloco = $('.bloco', s), fundo = $('.cena__fundo', s);
    var p = bloco ? $$(':scope > *:not(.acao)', bloco) : [], acao = bloco && $('.acao', bloco);
    var sp = h1 && cheio ? partir(h1) : { lines: [], revert: function () {} };
    if (!cheio) { p = []; acao = null; }
    if (p.length) g.set(p, { autoAlpha: 0 });
    if (acao) g.set(acao, { clipPath: 'inset(0% 100% 0% 0%)' });
    raiz.classList.add('mov-ok');

    var tl = g.timeline({ onComplete: function () { sp.revert(); } });
    var T = 0.2;
    if (abre && inicio) {
      var svg = construirR();
      var ps = $$('.abre__p', svg), ms = $$('mask path', svg);
      var vw = window.innerWidth, vh = window.innerHeight;
      var Rw = cheio ? Math.max(84, Math.min(150, Math.min(vw, vh) * 0.2)) : 76, k = Rw / 89.555, fora = 20 * k;
      svg.style.width = 129.555 * k + 'px'; svg.style.height = 126.213 * k + 'px';
      // no computador o R abre no meio da tela; no celular, logo abaixo do cabeçalho, acima do rosto dele
      g.set(svg, { x: (vw - Rw) / 2 - fora, y: (cheio ? vh * 0.44 - 43.1 * k : 58) - fora });
      g.set(ps[0], { x: -10, y: 7 }); g.set(ps[1], { x: 9, y: -8 }); g.set(ps[2], { x: 15, y: 10 });
      if (fundo) tl.fromTo(fundo, { opacity: 0.28 }, { opacity: 1, duration: 2.6, ease: 'calma' }, 0.5);
      tl.to(ms[0], { attr: { 'stroke-dashoffset': 0 }, duration: 1.25, ease: 'traco' }, 0.15)
        .to(ms[1], { attr: { 'stroke-dashoffset': 0 }, duration: 1.45, ease: 'traco' }, 0.3)
        .to(ms[2], { attr: { 'stroke-dashoffset': 0 }, duration: 0.6, ease: 'traco' }, 1.2)
        .to(ps, { x: 0, y: 0, duration: 1, ease: 'desliza', stagger: 0.06 }, 1.15);
      // o R inteiro sobe para o lugar dele no cabeçalho e vira a assinatura
      tl.add(function () {
        var lg = $('.topo__assinatura');
        if (!lg) return;
        var r = lg.getBoundingClientRect(), e = (r.width * 0.4916) / Rw;
        g.to(svg, { x: r.left + r.width * 0.3079 - fora * e, y: r.top - fora * e, scale: e, duration: 1.1, ease: 'desliza' });
        g.to($$('g > g > path', svg), { fill: '#F0EBE2', duration: 0.9, ease: 'calma' });
      }, 2.2);
      tl.add(function () { raiz.classList.add('mov-topo'); }, 3.2);
      tl.to(svg, { autoAlpha: 0, duration: 0.4, ease: 'calma', onComplete: function () { svg.remove(); } }, 3.32);
      try { sessionStorage.setItem('ranieri-abriu', '1'); } catch (e) {}
      T = 1.75;
      // quem começa a rolar não espera a abertura
      ScrollTrigger.create({ start: 60, once: true, onEnter: function () { tl.timeScale(2.6); } });
    }
    if (sp.lines.length) tl.from(sp.lines, { yPercent: 108, duration: 1.3, stagger: 0.17 }, T);
    if (p.length) tl.to(p, { autoAlpha: 1, duration: 1.3, ease: 'calma', stagger: 0.12 }, T + 0.7);
    if (acao) tl.to(acao, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'desliza', clearProps: 'clipPath' }, T + 1.05);
    if (fio) tl.to(fio.S, { intro: 1, duration: 1.6, ease: 'traco', onUpdate: fio.mirar }, T + 0.35);

    // o vídeo acompanha o ponteiro, bem pouco
    if (fino && fundo && s.classList.contains('capa')) {
      g.set(fundo, { scale: 1.035 });
      var mx = g.quickTo(fundo, 'x', { duration: 1.6, ease: 'calma' }), my = g.quickTo(fundo, 'y', { duration: 1.6, ease: 'calma' });
      s.addEventListener('pointermove', function (e) {
        mx((e.clientX / window.innerWidth - 0.5) * -16); my((e.clientY / window.innerHeight - 0.5) * -10);
      }, { passive: true });
    }
  }

  /* ---------- Método (home): trecho fixo. A foto abre de janela a tela cheia e só então o texto entra ---------- */
  function metodo(s) {
    var h = $('.display', s), bloco = $('.bloco', s), fundo = $('.cena__fundo', s);
    var mm = g.matchMedia();
    mm.add('(min-width: 861px)', function () {
      var sp = partir(h);
      var tl = g.timeline({ scrollTrigger: { trigger: s, start: 'top top', end: '+=90%', pin: true, scrub: 0.7, anticipatePin: 1 } });
      tl.fromTo(fundo, { clipPath: 'inset(17% 26% 17% 26%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
        .fromTo(s, { '--veu': 0 }, { '--veu': 1, ease: 'none', duration: 0.4 }, 0.55)
        .from(sp.lines, { yPercent: 108, ease: 'assenta', duration: 0.42, stagger: 0.09 }, 0.6)
        .from(bloco, { autoAlpha: 0, ease: 'none', duration: 0.3 }, 0.86);
      return function () { sp.revert(); };
    });
    mm.add('(max-width: 860px)', function () {
      titulo(h, { d: 1.3, s: 0.14, em: 'top 62%' });
      some(bloco, { a: 0.5, em: 'top 62%', gatilho: h });
    });
  }

  /* ---------- Fecho: o fio cruza a página, entra no R e a assinatura aparece ---------- */
  function fecho(s, fio) {
    var logo = $('.assinatura__logo', s), frase = $('.assinatura__frase, .fecho__titulo', s);
    var resto = $$(':scope > *', s).filter(function (el) { return el !== logo && el !== frase; });
    var gat = { trigger: logo || s, start: function () { return 'top ' + Math.round(window.innerHeight * 0.62 + (largo() ? 61 : 40)) + 'px'; } };
    if (fio && fio.logo && s.contains(fio.logo)) {
      g.fromTo(fio.b, { strokeDashoffset: function () { return fio.S.lb; } }, {
        strokeDashoffset: 0, ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: gat.trigger, start: gat.start, end: '+=' + (largo() ? 230 : 150), scrub: 0.8, invalidateOnRefresh: true }
      });
    }
    var tl = g.timeline({ scrollTrigger: { trigger: gat.trigger, start: function () { return 'top ' + Math.round(window.innerHeight * 0.62 - (largo() ? 130 : 90)) + 'px'; }, once: true } });
    if (logo) tl.fromTo(logo, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'traco', clearProps: 'clipPath' }, 0);
    if (frase) {
      var sp = SplitText.create(frase, { type: 'words', aria: 'none' });
      tl.from(sp.words, { opacity: 0, duration: 1.1, ease: 'calma', stagger: { each: 0.09, ease: 'power1.in' }, onComplete: function () { sp.revert(); } }, 0.55);
    }
    resto.forEach(function (el, i) {
      if (el.classList.contains('btn')) tl.fromTo(el, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'desliza', clearProps: 'clipPath' }, 1.25);
      else tl.from(el, { opacity: 0, duration: 1.2, ease: 'calma' }, 1.1 + i * 0.16);
    });
  }

  /* ---------- Cada seção tem a sua entrada ---------- */
  function secoes(fio) {
    var n = 0;
    $$('main > section').forEach(function (s) {
      var c = s.classList, h = $('.display', s), bloco = $('.bloco', s);
      if (c.contains('capa') || c.contains('entrada')) return primeiraTela(s, fio);
      if (c.contains('assinatura')) return fecho(s, fio);
      n++;
      if (inicio && c.contains('metodo')) return metodo(s);

      if (inicio && c.contains('problema')) {            // quatro linhas curtas, a foto sobe de baixo
        titulo(h, { d: 1.15, s: 0.12 });
        clareia($('.destaque', s), { a: 0.35 }); some($('.bloco p:not(.destaque)', s), { a: 0.3 });
        foto($('.dupla__foto', s), 'baixo');
      } else if (inicio && c.contains('cumpre')) {       // o título já está lá; quem entra é a lista, e a foto vem da direita
        lista($('.linhas', s));
        foto($('.dupla__foto', s), 'direita', { d: 1.7 });
      } else if (inicio && c.contains('quem')) {         // a foto larga abre do meio; a frase clareia; o nome já está lá
        foto($('.quem__foto', s), 'centro', { d: 1.8, semEscala: true });
        titulo(h, { d: 1.25, s: 0.16 });
        clareia($('.destaque', s), { a: 0.2, s: 0.12 });
      } else if (inicio && c.contains('espaco')) {       // o texto assenta primeiro; os quadros abrem um a um, cada qual de um lado e no seu tempo
        titulo(h, { d: 1.1, s: 0.12 });
        some(bloco, { a: 0.35, gatilho: h, em: 'top 84%' });
        var lado = ['baixo', 'cima', 'cima', 'baixo', 'cima'], vez = [0, 0.24, 0, 0.16, 0.31];
        $$('.espaco__foto', s).forEach(function (f, i) { foto(f, lado[i], { d: 1.5 + (i % 2) * 0.2, a: vez[i], semEscala: i > 0 }); });
      } else if (inicio && c.contains('videos')) {       // o trilho inteiro chega de uma vez, da direita
        titulo(h, { d: 1, s: 0.13 });
        g.from($('.trilho', s), { x: 90, opacity: 0, duration: 1.5, ease: 'assenta', scrollTrigger: { trigger: $('.trilho', s), start: 'top 88%', once: true } });
      } else if (inicio && c.contains('frentes')) {
        titulo(h, { d: 1.15, s: 0.1 });
        some(bloco, { a: 0.4, gatilho: h, em: 'top 84%' });
        lista($('.linhas', s));
      } else if (inicio && c.contains('insta')) {        // só o título; as capas já estão lá
        titulo(h, { d: 1.05, s: 0.12 });
      } else if (inicio && c.contains('faixa') && h) {   // "Para quem passou dos 40": as palavras acendem com a rolagem
        var sp = SplitText.create($$(':scope > span', h), { type: 'words', aria: 'none' });
        g.fromTo(sp.words, { opacity: 0.2 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 80%', end: 'bottom 48%', scrub: 0.6 } });
        some(bloco, { em: 'top 80%' });
      } else {
        // páginas internas: o título por linha, a fotografia presa abre uma vez, as listas traçam o fio
        $$('.display', s).forEach(function (t, i) {
          if (t.closest('.quatro')) return;
          titulo(t, { d: 1.05 + ((n + i) % 3) * 0.1, s: 0.1 + ((n + i) % 2) * 0.04 });
        });
        $$('.prancha, .metade__fotos, .indice__fundos, .pausa.moldura, .moldura', s).forEach(function (f, i) {
          if (f.closest('.prancha') && f !== f.closest('.prancha')) return;
          foto(f, (n + i) % 2 ? 'baixo' : 'cima', { semEscala: true, d: 1.6 });
        });
        $$('.linhas', s).forEach(lista);
      }
    });
  }

  /* ---------- Rolagem suave, só com mouse. No toque a rolagem é a do aparelho ---------- */
  function suave() {
    if (!fino) return;
    var el = document.createElement('script');
    el.src = new URL('lib/lenis.min.js', AQUI || location.href).href;
    el.onload = function () {
      if (!window.Lenis) return;
      var l = new window.Lenis({ lerp: 0.105, wheelMultiplier: 0.9, anchors: true });
      l.on('scroll', ScrollTrigger.update);
      g.ticker.add(function (t) { l.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
      new MutationObserver(function () {
        if (raiz.classList.contains('menu-aberto')) l.stop(); else l.start();
      }).observe(raiz, { attributes: true, attributeFilter: ['class'] });
      // no carrossel, o gesto de lado continua sendo do carrossel
      $$('[data-trilho]').forEach(function (t) {
        t.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });
      });
      window.__lenis = l;
    };
    document.head.appendChild(el);
  }

  /* ---------- 3D: só em aparelho forte, depois do conteúdo, e com chave para desligar (?3d=0) ---------- */
  function tres() {
    var desligado = /[?&]3d=0/.test(location.search);
    try { if (/[?&]3d=1/.test(location.search)) localStorage.removeItem('ranieri-3d'); if (desligado) localStorage.setItem('ranieri-3d', '0'); desligado = desligado || localStorage.getItem('ranieri-3d') === '0'; } catch (e) {}
    if (desligado || raiz.getAttribute('data-3d') === 'off' || !inicio) return;
    // níveis: 0 = sem 3D (toque, aparelho fraco, economia de dados); 2 = resolução até 1,5x; 3 = até 2x
    var nucleos = navigator.hardwareConcurrency || 4, memoria = navigator.deviceMemory || 4;
    var poupa = navigator.connection && navigator.connection.saveData;
    var nivel = (!fino || poupa || nucleos < 4 || window.innerWidth < 861) ? 0 : (nucleos >= 8 && memoria >= 8 ? 3 : 2);
    if (!nivel) return;
    var ir = function () { import(new URL('tres.js?v=30', AQUI || location.href).href).then(function (m) { m.iniciar({ nivel: nivel, gsap: g, ScrollTrigger: ScrollTrigger }); }).catch(function (e) { window.__tresErro = String(e); }); };
    if ('requestIdleCallback' in window) requestIdleCallback(ir, { timeout: 2500 }); else setTimeout(ir, 1200);
  }

  var feito = false;
  function iniciar() {
    if (feito) return; feito = true;
    var fio = criarFio();
    secoes(fio);
    suave();
    window.addEventListener('load', tres);
    if (document.readyState === 'complete') tres();
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(iniciar); setTimeout(iniciar, 900); }
  else iniciar();
})();
