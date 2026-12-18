/* Instagram do Dr. Ranieri na home.
   O site lê o feed do perfil por um serviço de feed (Behold, Elfsight ou parecido) e mostra os posts mais
   recentes. Assim a home fica sempre atualizada com o que ele publica, sem ninguém mexer no site.

   Marcação esperada (cada versão desenha o seu bloco; o script só preenche a lista):
     <div data-instagram
          data-feed="https://feeds.behold.so/SEU-ID"      ← endereço do feed; vazio = usa o exemplo
          data-exemplo="../assets/instagram/exemplo.json"
          data-quantos="6"
          data-excluir="https://www.instagram.com/reel/AAA/ https://www.instagram.com/reel/BBB/">
       <ul data-instagram-lista></ul>
       <template data-instagram-modelo>
         <li><a data-link><img data-foto alt=""><span data-legenda></span></a></li>
       </template>
     </div>

   data-excluir recebe os links dos vídeos que já tocam no próprio site, para o mesmo vídeo não aparecer
   duas vezes na home. Enquanto o feed não estiver ligado, o bloco usa as capas dos Reels aprovados como exemplo. */
(function () {
  'use strict';

  function primeiraLinha(texto, limite) {
    var t = String(texto || '').split('\n')[0].replace(/#\S+/g, '').trim();
    return t.length > limite ? t.slice(0, limite - 1).replace(/\s+\S*$/, '') + '…' : t;
  }

  function imagem(post, base) {
    var url = post.thumbnailUrl || post.mediaUrl || '';
    if (post.sizes && post.sizes.medium && post.sizes.medium.mediaUrl) url = post.sizes.medium.mediaUrl;
    if (!/^https?:/.test(url) && base) url = base + url;
    return url;
  }

  function montar(bloco, dados, base) {
    var lista = bloco.querySelector('[data-instagram-lista]');
    var modelo = bloco.querySelector('[data-instagram-modelo]');
    if (!lista || !modelo || !dados || !dados.posts) return;
    var excluir = (bloco.getAttribute('data-excluir') || '').split(/\s+/).filter(Boolean);
    var quantos = parseInt(bloco.getAttribute('data-quantos'), 10) || 6;
    var posts = dados.posts.filter(function (p) {
      return excluir.indexOf(p.permalink) === -1;
    }).slice(0, quantos);
    lista.textContent = '';
    posts.forEach(function (p) {
      var item = modelo.content.firstElementChild.cloneNode(true);
      var link = item.querySelector('[data-link]') || item.querySelector('a');
      var foto = item.querySelector('[data-foto]');
      var legenda = item.querySelector('[data-legenda]');
      var texto = primeiraLinha(p.caption || p.prunedCaption, 90);
      if (link) {
        link.href = p.permalink;
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', (texto ? texto + ' · ' : '') + 'abrir no Instagram');
      }
      if (foto) {
        foto.src = imagem(p, base);
        foto.alt = texto;
        foto.loading = 'lazy';
        foto.decoding = 'async';
      }
      if (legenda) legenda.textContent = texto;
      if (p.mediaType === 'VIDEO' || p.isReel) item.classList.add('e-video');
      lista.appendChild(item);
    });
    bloco.classList.add('carregado');
    if (dados.exemplo) bloco.setAttribute('data-instagram-exemplo', '');
  }

  function carregar(url) {
    return fetch(url, { credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error('feed ' + r.status);
      return r.json();
    });
  }

  document.querySelectorAll('[data-instagram]').forEach(function (bloco) {
    var feed = bloco.getAttribute('data-feed');
    var exemplo = bloco.getAttribute('data-exemplo');
    var baseExemplo = exemplo ? exemplo.replace(/[^/]*$/, '') : '';
    function usarExemplo() {
      if (exemplo) carregar(exemplo).then(function (d) { montar(bloco, d, baseExemplo); }).catch(function () {});
    }
    if (feed) carregar(feed).then(function (d) { montar(bloco, d, ''); }).catch(usarExemplo);
    else usarExemplo();
  });
})();
