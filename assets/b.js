/* Clínica Ranieri · opção B (Clara) · comportamento próprio desta versão
   (o que é comum às três opções fica em site.js) */
(function () {
  if (!('IntersectionObserver' in window)) return;

  // 1 · No celular, o botão de agendar fica preso ao pé da tela depois que a abertura sai de vista,
  //     e some de novo quando o fechamento da página (que já tem o botão) entra.
  var fixo = document.querySelector('[data-agendar-fixo]');
  var abre = document.querySelector('main > :first-child');
  var fecho = document.querySelector('[data-fecho]');
  if (fixo && abre) {
    var naTela = { abre: true, fecho: false };
    var atualizar = function () {
      var mostra = !naTela.abre && !naTela.fecho;
      fixo.classList.toggle('mostra', mostra);
      fixo.setAttribute('aria-hidden', String(!mostra));
      fixo.tabIndex = mostra ? 0 : -1;
    };
    var olhar = new IntersectionObserver(function (es) {
      es.forEach(function (e) { naTela[e.target === abre ? 'abre' : 'fecho'] = e.isIntersecting; });
      atualizar();
    });
    olhar.observe(abre);
    if (fecho) olhar.observe(fecho);
    atualizar();
  }

  // 2 · Índice da página de serviço: marca a parte que está sendo lida
  var indice = document.querySelector('[data-indice]');
  if (indice) {
    var links = Array.prototype.slice.call(indice.querySelectorAll('a[href^="#"]'));
    var partes = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    var marcar = function (id) {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var leitura = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) marcar(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    partes.forEach(function (p) { leitura.observe(p); });
    if (partes[0]) marcar(partes[0].id);
  }
})();
