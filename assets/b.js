/* Clínica Ranieri · opção B (Clara) · comportamento próprio desta versão
   (o que é comum às três opções fica em site.js) */
(function () {
  // O que acompanha a rolagem nas páginas internas (a troca da fotografia e a marca do índice)
  // é conferido uma vez por quadro, num ouvinte só. A home não tem nenhum dos dois.
  var aoRolar = [];
  var pedido = false;
  var conferir = function () { pedido = false; aoRolar.forEach(function (f) { f(); }); };
  var pedir = function () { if (!pedido) { pedido = true; window.requestAnimationFrame(conferir); } };

  // 0 · A fotografia presa ao lado do texto troca conforme o capítulo que está sendo lido.
  //     Cada foto diz a partir de que ponto da página ela vale (data-prancha="id"); a primeira vale desde o alto.
  //     Só a opacidade muda (a troca está no CSS); a foto não se mexe.
  var grupos = Array.prototype.slice.call(document.querySelectorAll('[data-pranchas]')).map(function (grupo) {
    var fotos = Array.prototype.slice.call(grupo.querySelectorAll('[data-prancha]'));
    return {
      fotos: fotos,
      marcos: fotos.map(function (f) { var id = f.getAttribute('data-prancha'); return id ? document.getElementById(id) : null; }),
      atual: 0
    };
  }).filter(function (g) { return g.fotos.length > 1; });
  if (grupos.length) {
    aoRolar.push(function () {
      var linha = window.innerHeight * 0.55;   // o capítulo "começa" quando o título dele passa do meio da tela
      grupos.forEach(function (g) {
        var qual = 0;
        g.marcos.forEach(function (m, i) { if (m && m.getBoundingClientRect().top < linha) qual = i; });
        if (qual === g.atual) return;
        g.atual = qual;
        g.fotos.forEach(function (f, i) { f.classList.toggle('ativa', i === qual); });
      });
    });
  }

  // 1 · Índice da página de serviço: marca a parte que está sendo lida, que é a última cujo título
  //     já passou do alto da tela. Quem chega por um link do índice encontra o título logo abaixo do
  //     cabeçalho, acima dessa linha, e vê marcado o link em que clicou.
  var indice = document.querySelector('[data-indice]');
  if (indice) {
    var pares = Array.prototype.slice.call(indice.querySelectorAll('a[href^="#"]')).map(function (a) {
      var parte = document.getElementById(a.getAttribute('href').slice(1));
      return parte ? { link: a, titulo: parte.querySelector('h2') || parte } : null;
    }).filter(Boolean);
    var marcada = -1;
    if (pares.length) {
      aoRolar.push(function () {
        var linha = 280, qual = 0;
        pares.forEach(function (p, i) { if (p.titulo.getBoundingClientRect().top < linha) qual = i; });
        if (qual === marcada) return;
        marcada = qual;
        pares.forEach(function (p, i) {
          if (i === qual) p.link.setAttribute('aria-current', 'true');
          else p.link.removeAttribute('aria-current');
        });
      });
    }
  }

  if (aoRolar.length) {
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    conferir();
  }

  if (!('IntersectionObserver' in window)) return;

  // 2 · No celular, o botão de agendar fica preso ao pé da tela depois que a abertura sai de vista,
  //     e some de novo quando o fechamento da página (que já tem o botão) entra.
  //     A abertura é o que estiver marcado com data-abre (título e foto); sem a marca, é a primeira seção.
  var fixo = document.querySelector('[data-agendar-fixo]');
  var abres = Array.prototype.slice.call(document.querySelectorAll('[data-abre]'));
  if (!abres.length) {
    var primeira = document.querySelector('main > :first-child');
    if (primeira) abres = [primeira];
  }
  var fecho = document.querySelector('[data-fecho]');
  if (fixo && abres.length) {
    var abreNaTela = abres.map(function () { return true; });
    var fechoNaTela = false;
    var atualizar = function () {
      var mostra = abreNaTela.indexOf(true) === -1 && !fechoNaTela;
      fixo.classList.toggle('mostra', mostra);
      fixo.setAttribute('aria-hidden', String(!mostra));
      fixo.tabIndex = mostra ? 0 : -1;
    };
    var olhar = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = abres.indexOf(e.target);
        if (i > -1) abreNaTela[i] = e.isIntersecting;
        else fechoNaTela = e.isIntersecting;
      });
      atualizar();
    });
    abres.forEach(function (a) { olhar.observe(a); });
    if (fecho) olhar.observe(fecho);
    atualizar();
  }
})();
