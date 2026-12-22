/* Clínica Ranieri · herói "Sobreposto"
   Duas coisas só: o menu do celular e o filme da placa.
   O filme não tem som nem controle. Com "reduzir movimento" ligado ele não toca: fica a fotografia. */
(function () {
  var raiz = document.documentElement;

  // ---------- Menu do celular ----------
  var botao = document.querySelector('[data-menu]');
  var menu = document.getElementById('menu');
  function definir(aberto) {
    raiz.classList.toggle('menu-aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.textContent = aberto ? 'Fechar' : 'Menu';
    menu.setAttribute('aria-hidden', String(!aberto));
    menu.inert = !aberto;
  }
  if (botao && menu) {
    botao.addEventListener('click', function () { definir(!raiz.classList.contains('menu-aberto')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) definir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') definir(false); });
  }

  // ---------- Filme ----------
  var placa = document.querySelector('[data-placa]');
  var filme = document.querySelector('[data-filme]');
  if (!placa || !filme || !window.matchMedia) return;

  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var estreito = window.matchMedia('(max-width: 960px)');
  var naTela = true;
  var atual = '';                             // o arquivo pedido para esta largura de tela
  var memoria = '';                           // o endereço do filme guardado na memória

  function tocar() {
    var p = filme.play();
    if (p && p.catch) p.catch(function () {});
  }
  function soltar(endereco) { if (endereco) URL.revokeObjectURL(endereco); }
  function por(arquivo, fonte) {
    if (atual !== arquivo) return;            // a tela mudou enquanto o arquivo vinha
    filme.muted = true;
    filme.src = fonte;
    if (naTela) tocar();
  }
  function ligar() {
    if (calmo.matches) {                      // sem movimento: só a fotografia, e o filme nem é pedido
      atual = '';
      placa.classList.remove('viva');
      filme.pause();
      if (filme.getAttribute('src')) { filme.removeAttribute('src'); filme.load(); }
      soltar(memoria); memoria = '';
      return;
    }
    var arquivo = estreito.matches ? filme.dataset.cel : filme.dataset.pc;
    if (atual === arquivo) {
      if (naTela && filme.getAttribute('src')) tocar();
      return;
    }
    atual = arquivo;
    placa.classList.remove('viva');
    // O filme (menos de 1 MB) vem inteiro para a memória antes de tocar. Assim ele dá a volta sem pedir
    // nada à rede, e toca também em servidor que não entrega o arquivo em partes, coisa que o Safari exige.
    if (!window.fetch || !window.URL || !URL.createObjectURL) { por(arquivo, arquivo); return; }
    fetch(arquivo)
      .then(function (r) { if (!r.ok) throw new Error('filme'); return r.blob(); })
      .then(function (b) {
        if (atual !== arquivo) return;
        var antigo = memoria;
        memoria = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }));
        por(arquivo, memoria);
        soltar(antigo);
      })
      .catch(function () { por(arquivo, arquivo); });   // sem rede para o fetch (arquivo aberto do disco): endereço direto
  }
  // o filme só aparece quando já está andando; até lá fica a fotografia, que é o primeiro quadro dele
  filme.addEventListener('playing', function () { placa.classList.add('viva'); });

  function ouvir(consulta) {
    if (consulta.addEventListener) consulta.addEventListener('change', ligar);
    else if (consulta.addListener) consulta.addListener(ligar);
  }
  ouvir(calmo);
  ouvir(estreito);

  // fora da tela o filme descansa
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      naTela = entradas[0].isIntersecting;
      if (calmo.matches || !filme.getAttribute('src')) return;
      if (naTela) tocar(); else filme.pause();
    }).observe(placa);
  }

  ligar();
})();
