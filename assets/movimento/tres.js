/* Clínica Ranieri · opção A · shader sobre as fotografias reais (só computador, carregado depois do conteúdo)
   Three.js com WebGPURenderer; onde não há WebGPU o próprio renderizador cai para WebGL 2. O shader é TSL,
   que roda nos dois. Não há objeto 3D: cada plano é uma fotografia do site, no lugar exato do <img>, que
   continua no HTML (com o texto alternativo) e volta a aparecer se isto aqui falhar ou for desligado (?3d=0).
   O que o shader faz: a foto cede um pouco com a velocidade da rolagem, abre com a mesma máscara da moldura
   e acompanha o ponteiro com um deslocamento curto. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.webgpu.min.js';
import { texture, uv, uniform, vec2, sin, abs, smoothstep, float } from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.tsl.min.js';

export async function iniciar(o) {
  const g = o.gsap;
  const figs = [...document.querySelectorAll('.problema .dupla__foto, .cumpre .dupla__foto, .quem__foto')].filter(f => f.querySelector('img'));
  if (!figs.length) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'tela3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGPURenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    await renderer.init();
  } catch (e) { return; }
  document.body.appendChild(canvas);
  const teto = o.nivel >= 3 ? 2 : 1.5;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
  function medir() {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, teto));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    cam.right = window.innerWidth; cam.bottom = -window.innerHeight; cam.updateProjectionMatrix();
  }
  medir();
  window.addEventListener('resize', medir);

  const uVel = uniform(0);
  const geo = new THREE.PlaneGeometry(1, 1);
  const itens = [];
  const carregador = new THREE.TextureLoader();

  function montar(fig) {
    const img = fig.querySelector('img');
    const item = { fig, img, mesh: null, pronto: false };
    itens.push(item);
    const fazer = () => {
      carregador.load(img.currentSrc || img.src, tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const uAbre = uniform(1), uCobre = uniform(new THREE.Vector2(1, 1)), uDesl = uniform(new THREE.Vector2(0, 0)), uPonto = uniform(new THREE.Vector2(0, 0)), uPerto = uniform(0.94);
        const p = uv();
        const cede = sin(p.x.mul(Math.PI)).mul(uVel);                       // a foto cede no meio, com a rolagem
        const q = vec2(p.x.add(uPonto.x), p.y.add(cede).add(uPonto.y)).sub(0.5).mul(uPerto).add(0.5);
        const mat = new THREE.MeshBasicNodeMaterial({ transparent: true });
        mat.colorNode = texture(tex, q.sub(0.5).mul(uCobre).add(0.5).add(uDesl));
        const de = (fig._mov && fig._mov.de) || 'baixo';
        const eixo = de === 'direita' ? float(1).sub(p.x) : de === 'centro' ? abs(p.x.sub(0.5)).mul(2) : p.y;   // a mesma máscara da moldura
        mat.opacityNode = float(1).sub(smoothstep(uAbre.sub(0.012), uAbre, eixo));
        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        scene.add(mesh);
        Object.assign(item, { mesh, tex, uAbre, uCobre, uDesl, uPonto, uPerto, px: 0, py: 0, pronto: true });
      }, undefined, () => {});
    };
    if (img.complete && img.naturalWidth) fazer(); else img.addEventListener('load', fazer, { once: true });
  }
  figs.forEach(montar);

  let px = -1, py = -1;
  window.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });

  let ultimoY = window.scrollY, vel = 0, desenhou = false, vivo = true;
  function quadro() {
    if (!vivo || document.hidden) return;
    const H = window.innerHeight;
    const dy = window.scrollY - ultimoY; ultimoY = window.scrollY;
    vel += (Math.max(-60, Math.min(60, dy)) - vel) * 0.12;
    uVel.value = vel * 0.0007;
    let algum = false;
    for (const it of itens) {
      if (!it.pronto) continue;
      const r = it.fig.getBoundingClientRect();
      const na = r.bottom > -40 && r.top < H + 40 && r.width > 2;
      it.mesh.visible = na;
      if (!na) continue;
      algum = true;
      it.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
      it.mesh.scale.set(r.width, r.height, 1);
      // o mesmo recorte do object-fit: cover, com o object-position do CSS
      const ai = it.img.naturalWidth / it.img.naturalHeight, ar = r.width / r.height;
      const sx = ai > ar ? ar / ai : 1, sy = ai > ar ? 1 : ai / ar;
      const op = getComputedStyle(it.img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const paralaxe = it.fig.classList.contains('quem__foto') ? ((r.top + r.height / 2) / H - 0.5) * 0.03 : 0;
      it.uCobre.value.set(sx, sy);
      it.uDesl.value.set(((isNaN(op[0]) ? 0.5 : op[0]) - 0.5) * (1 - sx), -((isNaN(op[1]) ? 0.5 : op[1]) - 0.5) * (1 - sy) + paralaxe);
      const m = it.fig._mov;
      it.uAbre.value = m ? m.r * 1.02 : 1.02;
      it.uPerto.value = 0.94 - (m ? (1 - m.r) * 0.08 : 0);
      const dentro = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
      const ax = dentro ? ((px - r.left) / r.width - 0.5) * -0.014 : 0, ay = dentro ? ((py - r.top) / r.height - 0.5) * 0.014 : 0;
      it.px += (ax - it.px) * 0.06; it.py += (ay - it.py) * 0.06;
      it.uPonto.value.set(it.px, it.py);
      if (!it.escondeu) { it.escondeu = true; it.img.style.opacity = '0'; }
    }
    if (!algum && !desenhou) return;   // nenhuma foto na tela: o canvas fica parado
    try { renderer.render(scene, cam); } catch (e) { parar(); }
    desenhou = algum;
  }
  function parar() {
    vivo = false;
    g.ticker.remove(quadro);
    itens.forEach(it => { it.img.style.opacity = ''; });
    canvas.remove();
  }
  g.ticker.add(quadro);
  window.__tres = { parar, backend: renderer.backend && renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2' };
}
