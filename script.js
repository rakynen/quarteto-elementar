// ===== Quarteto Elementar =====

/* =========================================================
   CRÉDITOS: troque aqui os nomes, funções, fotos e textos.
   Em "foto" vai a foto redonda da lista e em "fotoGrande" a foto maior do cartão.
   Deixe "" para mostrar o bonequinho no lugar da foto.
   ========================================================= */
const PESSOAS = [
  { nome: 'H787297', funcao: 'Karen', foto: 'img/pessoa-1.webp', fotoGrande: 'img/pessoa-1-grande.webp', fada: 'fogo', cor: '#f06e28',
    texto: 'Considero que tive uma participação bastante ativa no desenvolvimento do projeto, contribuindo em diferentes etapas, desde a criação das ilustrações até o desenvolvimento da dinâmica do jogo e das cartas de ação. Também participei da definição do estilo visual da caixa, buscando manter uma identidade visual coerente com a proposta do trabalho. Acredito que consegui colaborar bastante com o grupo, trazendo ideias, participando das decisões e ajudando na construção do resultado final. Avalio meu desempenho de forma positiva, pois me dediquei ao projeto e procurei contribuir com o desenvolvimento geral do trabalho.' },
  { nome: 'F3597G3', funcao: 'Kaio', foto: 'img/pessoa-2.webp', fotoGrande: 'img/pessoa-2-grande.webp', fada: 'agua', cor: '#5f96d7',
    texto: 'Minha participação no projeto foi voltada ao desenvolvimento do site do jogo Quarteto Elementar. Fiquei responsável pela parte da programação, organização das páginas e escolha e inserção de imagens. Busquei criar um site que representasse a identidade visual e a proposta do jogo, apresentando seu universo de fadas de forma atrativa e organizada. Acredito que contribuí de maneira para complementar o projeto, ampliando a experiência do jogo para além do tabuleiro.' },
  { nome: 'H7902E0', funcao: 'Viviane', foto: 'img/pessoa-3.webp', fotoGrande: 'img/pessoa-3-grande.webp', fada: 'ar', cor: '#be8ce1',
    texto: 'Considero minha participação no trabalho bastante ativa. Minhas atividades no projeto foram: desenvolvi a ideia e jogabilidade do jogo, atuei nas etapas da criação visual da embalagem, tabuleiro, manual de instruções e peões do jogo, auxiliei meus colegas na criação da arte visual dos cards e banner do PDV, realizei o contato direto com a gráfica e envio dos arquivos para impressão, também atuei na montagem do descritivo do PIM. Considero minha atuação relevante para a finalização do projeto.' },
  { nome: 'R8372A7', funcao: 'Rodrigo', foto: 'img/pessoa-4.webp', fotoGrande: 'img/pessoa-4-grande.webp', fada: 'terra', cor: '#7aa850',
    texto: 'Fiz minha parte do PIM e mostrei querer ajudar, embora não mereça nota maior por não ter feito as partes mais difíceis e ter ainda alguns problemas com a comunicação devido à pressa do cotidiano. O resultado da minha parte parece ter saído como planejado, porém, faltou mais participação e ajuda nas partes mais complicadas, ao meu ver.' },
];

/* =========================================================
   SOM: efeitos e música de fundo, criados no próprio navegador
   ========================================================= */
const Som = (() => {
  let ctx = null, master, sfx, musica, eco, ligado = true, tocando = false, timer = null;
  try { ligado = localStorage.getItem('qe-som') !== 'off'; } catch (e) {}

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = ligado ? 1 : 0; master.connect(ctx.destination);
    // eco de "salão mágico"
    eco = ctx.createConvolver();
    const len = ctx.sampleRate * 2.8, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    eco.buffer = buf;
    const ecoVol = ctx.createGain(); ecoVol.gain.value = 0.45; eco.connect(ecoVol); ecoVol.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master); sfx.connect(eco);
    musica = ctx.createGain(); musica.gain.value = 0.55; musica.connect(master); musica.connect(eco);
  }

  // sino/celesta: fundamental + harmônico que some rápido
  function sino(freq, t, dur = 0.6, vol = 0.12, dest = sfx) {
    [[1, vol], [2.01, vol * 0.35], [3.98, vol * 0.12]].forEach(([m, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / m);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function pad(freq, t, dur, vol = 0.03) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 1.003;
    f.type = 'lowpass'; f.frequency.value = 1100;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(musica);
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  function chiado(t, dur = 0.25, vol = 0.05, freq = 6000) {
    const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(sfx); n.start(t);
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12); // nota MIDI -> frequência

  const efeitos = {
    clique() { const t = ctx.currentTime; sino(hz(88), t, 0.35, 0.09); sino(hz(95), t + 0.06, 0.45, 0.08); },
    passar() { sino(hz(100), ctx.currentTime, 0.18, 0.025); },
    abrir()  { const t = ctx.currentTime; [84, 88, 91, 96].forEach((n, i) => sino(hz(n), t + i * 0.05, 0.6, 0.07)); chiado(t, 0.3, 0.03); },
    fechar() { const t = ctx.currentTime; [91, 88, 84].forEach((n, i) => sino(hz(n), t + i * 0.05, 0.4, 0.05)); },
    virar()  { const t = ctx.currentTime; chiado(t, 0.12, 0.05, 3000); sino(hz(81), t + 0.02, 0.3, 0.05); },
    acerto() { const t = ctx.currentTime; [79, 84, 88, 91].forEach((n, i) => sino(hz(n), t + i * 0.07, 0.8, 0.09)); },
    erro()   { const t = ctx.currentTime; sino(hz(76), t, 0.3, 0.05); sino(hz(72), t + 0.12, 0.4, 0.05); },
    vitoria(){ const t = ctx.currentTime; [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => sino(hz(n), t + i * 0.09, 1.2, 0.09)); [72, 76, 79].forEach(n => pad(hz(n), t + 0.6, 2.4, 0.04)); },
    magia()  { const t = ctx.currentTime; [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100].forEach((n, i) => sino(hz(n), t + i * 0.035, 0.9, 0.06)); chiado(t, 1.1, 0.06, 7000); },
  };

  // ----- música de fundo: caixinha de música + harpa + pad suave -----
  const BPM = 76, COLCHEIA = 60 / BPM / 2;
  const ACORDES = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 66]]; // Cmaj7 Am7 Fmaj7 G
  const ESCALA = [72, 74, 76, 79, 81, 84, 86, 88];
  let semente = 7; const aleatorio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const frase = () => Array.from({ length: 16 }, (_, i) => (i % 4 === 0 || aleatorio() < 0.45) ? ESCALA[Math.floor(aleatorio() * ESCALA.length)] : null);
  const FRASES = [frase(), frase(), frase()]; const ORDEM = [0, 1, 0, 2];
  let passo = 0, proximo = 0;

  function agendar() {
    while (proximo < ctx.currentTime + 0.4) {
      const compasso = Math.floor(passo / 8) % 4, dentro = passo % 8, acorde = ACORDES[compasso];
      if (dentro === 0) acorde.forEach(n => pad(hz(n - 12), proximo, COLCHEIA * 8.5, 0.022));
      // harpa subindo pelo acorde
      const nh = acorde[dentro % 4] + (dentro >= 4 ? 12 : 0);
      sino(hz(nh), proximo, 1.0, 0.025, musica);
      // melodia da caixinha de música
      const f = FRASES[ORDEM[Math.floor(passo / 32) % 4]], nota = f[passo % 16];
      if (nota) sino(hz(nota), proximo + 0.005, 1.4, 0.04, musica);
      passo++; proximo += COLCHEIA;
    }
  }
  function tocarMusica() {
    if (!ctx || tocando) return;
    tocando = true; proximo = ctx.currentTime + 0.1;
    timer = setInterval(agendar, 120);
  }

  return {
    acordar() { iniciar(); if (ligado) tocarMusica(); },
    tocar(nome) { if (!ctx || !ligado) return; try { efeitos[nome](); } catch (e) {} },
    ligado: () => ligado,
    alternar() {
      ligado = !ligado; iniciar();
      try { localStorage.setItem('qe-som', ligado ? 'on' : 'off'); } catch (e) {}
      if (ctx) master.gain.setTargetAtTime(ligado ? 1 : 0, ctx.currentTime, 0.1);
      if (ligado) tocarMusica();
      return ligado;
    },
  };
})();

// A música só pode começar depois do primeiro toque do visitante (regra dos navegadores)
['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => Som.acordar(), { once: false, passive: true }));

const botaoSom = document.getElementById('som');
function pintarSom() {
  botaoSom.classList.toggle('mudo', !Som.ligado());
  botaoSom.setAttribute('aria-label', Som.ligado() ? 'Desligar o som' : 'Ligar o som');
}
botaoSom.addEventListener('click', () => { Som.alternar(); pintarSom(); Som.tocar('clique'); });
pintarSom();

// Som de clique em todos os botões
document.addEventListener('click', e => {
  const b = e.target.closest('button, summary, a');
  if (b && !b.matches('.carta, .pessoa, #som, [data-open], .fechar, [data-close], #logo-centro, #logo-volta')) Som.tocar('clique');
});

/* =========================================================
   MENU com destaque deslizante
   ========================================================= */
const menu = document.getElementById('menu');
const indicador = document.getElementById('indicador');
const menuItens = [...document.querySelectorAll('.menu-item')];

function moverIndicador(item) {
  if (!item) return;
  indicador.style.left = item.offsetLeft + 'px';
  indicador.style.width = item.offsetWidth + 'px';
}
const itemAtivo = () => menuItens.find(b => b.classList.contains('ativo'));
menuItens.forEach(b => b.addEventListener('mouseenter', () => { moverIndicador(b); Som.tocar('passar'); }));
menu.addEventListener('mouseleave', () => moverIndicador(itemAtivo()));
window.addEventListener('resize', () => moverIndicador(itemAtivo()));
document.fonts && document.fonts.ready.then(() => moverIndicador(itemAtivo()));
moverIndicador(itemAtivo());

/* =========================================================
   POP-UPS
   ========================================================= */
const overlays = document.querySelectorAll('.overlay');

function marcarMenu(id) {
  menuItens.forEach(b => b.classList.toggle('ativo', id ? b.dataset.open === id : b.hasAttribute('data-home')));
  moverIndicador(itemAtivo());
}
function abrir(id) {
  overlays.forEach(o => o.classList.toggle('aberto', o.id === id));
  marcarMenu(id);
  Som.tocar('abrir');
  if (id === 'quebra-cabeca' && !jogoIniciado) novoJogo();
}
function fecharTudo(comSom = true) {
  const algumAberto = [...overlays].some(o => o.classList.contains('aberto'));
  overlays.forEach(o => o.classList.remove('aberto'));
  fecharPerfil();
  marcarMenu(null);
  if (comSom && algumAberto) Som.tocar('fechar');
}

document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.open)));
document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); fecharTudo(); if (document.body.classList.contains('na-cena')) trocarCena(false);
}));
document.querySelectorAll('.overlay > .painel > .fechar, [data-close]').forEach(b => b.addEventListener('click', () => fecharTudo()));
overlays.forEach(o => o.addEventListener('click', e => { if (e.target === o) fecharTudo(); }));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!perfil.hidden) fecharPerfil(); else fecharTudo();
});

// FAQ: só uma pergunta aberta por vez
document.querySelectorAll('.pergunta').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.pergunta').forEach(o => { if (o !== d) o.open = false; });
}));

/* =========================================================
   LOGO: troca para a cena das fadas reunidas
   ========================================================= */
const logoCentro = document.getElementById('logo-centro');
const flash = document.getElementById('flash');
let trocando = false;

function trocarCena(paraCena) {
  if (trocando) return; trocando = true;
  Som.tocar('magia');
  if (paraCena) logoCentro.classList.add('virando');
  flash.classList.remove('ativo'); void flash.offsetWidth; flash.classList.add('ativo');
  setTimeout(() => {
    document.body.classList.toggle('na-cena', paraCena);
    document.getElementById('cena').setAttribute('aria-hidden', String(!paraCena));
  }, 480);
  setTimeout(() => { logoCentro.classList.remove('virando'); trocando = false; }, 1150);
}
logoCentro.addEventListener('click', () => trocarCena(true));
document.getElementById('logo-volta').addEventListener('click', () => trocarCena(false));

// brilhinhos subindo na cena
const brilhos = document.getElementById('brilhos');
for (let i = 0; i < 28; i++) {
  const s = document.createElement('span');
  s.className = 'brilho';
  s.style.left = Math.random() * 100 + '%';
  s.style.top = 20 + Math.random() * 80 + '%';
  s.style.setProperty('--t', 6 + Math.random() * 10 + 'px');
  s.style.setProperty('--d', 4 + Math.random() * 5 + 's');
  s.style.setProperty('--a', -Math.random() * 8 + 's');
  brilhos.appendChild(s);
}

/* =========================================================
   CRÉDITOS: lista e cartão com balão
   ========================================================= */
const listaCreditos = document.getElementById('creditos');
const perfil = document.getElementById('perfil');
const escapar = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

listaCreditos.innerHTML = PESSOAS.map((p, i) => `
  <button class="pessoa" data-i="${i}" style="--cor:${escapar(p.cor)}">
    <span class="foto${p.foto ? ' tem-foto' : ''}" ${p.foto ? `style="--img:url('${escapar(p.foto)}')"` : ''}></span>
    <strong>${escapar(p.nome)}</strong><span class="tag">${escapar(p.funcao)}</span>
  </button>`).join('');

listaCreditos.addEventListener('click', e => {
  const b = e.target.closest('.pessoa'); if (!b) return;
  const p = PESSOAS[+b.dataset.i];
  const foto = document.getElementById('perfil-foto');
  perfil.querySelector('.perfil').style.setProperty('--cor', p.cor);
  const grande = p.fotoGrande || p.foto;
  foto.classList.toggle('tem-foto', !!grande);
  foto.style.setProperty('--img', grande ? `url('${grande}')` : 'none');
  const fada = document.getElementById('fada-atras');
  if (p.fada) { fada.src = `img/fada-${p.fada}.webp`; fada.hidden = false; } else { fada.hidden = true; }
  document.getElementById('bolha-area').dataset.fada = p.fada || '';
  document.getElementById('perfil-nome').textContent = p.nome;
  document.getElementById('perfil-funcao').textContent = p.funcao;
  document.getElementById('perfil-texto').textContent = p.texto;
  perfil.hidden = false;
  Som.tocar('abrir');
});
function fecharPerfil() { if (perfil && !perfil.hidden) { perfil.hidden = true; Som.tocar('fechar'); } }
perfil.querySelector('.fechar-perfil').addEventListener('click', fecharPerfil);
perfil.addEventListener('click', e => { if (e.target === perfil) fecharPerfil(); });

/* =========================================================
   JOGO DA MEMÓRIA
   ========================================================= */
const FADAS = {
  fogo:  { nome: 'Fira', cor: '#e85f28' },
  agua:  { nome: 'Umi',  cor: '#4696d2' },
  ar:    { nome: 'Aura', cor: '#9b6fd0' },
  terra: { nome: 'Gaia', cor: '#46a55a' },
};
const ELEMENTOS = Object.keys(FADAS);
const tabuleiro = document.getElementById('tabuleiro');
const elJogadas = document.getElementById('jogadas');
const elPares = document.getElementById('pares');
const elTempo = document.getElementById('tempo');
const vitoria = document.getElementById('vitoria');

let jogoIniciado = false, primeira = null, travado = false;
let jogadas = 0, pares = 0, segundos = 0, relogio = null;

const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const formatar = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function novoJogo() {
  jogoIniciado = true; primeira = null; travado = false;
  jogadas = 0; pares = 0; segundos = 0;
  clearInterval(relogio); relogio = null;
  atualizarHud(); vitoria.hidden = true;

  // 4 fadas x 4 cartas = 8 pares. O verso é sorteado, para não entregar a fada.
  const deck = embaralhar(ELEMENTOS.flatMap(e => [e, e, e, e]));
  const versos = embaralhar(ELEMENTOS.flatMap(e => [e, e, e, e]));
  tabuleiro.innerHTML = '';
  deck.forEach((fada, i) => {
    const f = FADAS[fada];
    const carta = document.createElement('button');
    carta.className = 'carta';
    carta.dataset.fada = fada;
    carta.style.setProperty('--cor', f.cor);
    carta.setAttribute('aria-label', 'Carta virada para baixo');
    carta.innerHTML = `
      <div class="lado verso"><img src="img/carta-${versos[i]}.webp" alt=""></div>
      <div class="lado frente">
        <img src="img/carta-${fada}.webp" alt="">
        <span class="creme"></span>
        <img class="fada-mini" src="img/fada-${fada}.webp" alt="${f.nome}">
        <span class="nome">${f.nome.toUpperCase()}</span>
      </div>`;
    carta.addEventListener('click', () => virar(carta));
    tabuleiro.appendChild(carta);
  });
}

function atualizarHud() {
  elJogadas.textContent = jogadas;
  elPares.textContent = `${pares}/8`;
  elTempo.textContent = formatar(segundos);
}

function virar(carta) {
  if (travado || carta.classList.contains('virada')) return;
  if (!relogio) relogio = setInterval(() => { segundos++; atualizarHud(); }, 1000);

  carta.classList.add('virada');
  Som.tocar('virar');
  carta.setAttribute('aria-label', FADAS[carta.dataset.fada].nome);
  if (!primeira) { primeira = carta; return; }

  jogadas++;
  const segunda = carta;
  if (primeira.dataset.fada === segunda.dataset.fada) {
    primeira.classList.add('par'); segunda.classList.add('par');
    pares++; primeira = null; atualizarHud();
    setTimeout(() => Som.tocar('acerto'), 250);
    if (pares === 8) fimDeJogo();
  } else {
    travado = true; atualizarHud();
    const a = primeira; primeira = null;
    setTimeout(() => { a.classList.add('errou'); segunda.classList.add('errou'); Som.tocar('erro'); }, 450);
    setTimeout(() => {
      [a, segunda].forEach(c => { c.classList.remove('virada', 'errou'); c.setAttribute('aria-label', 'Carta virada para baixo'); });
      travado = false;
    }, 1100);
  }
}

function fimDeJogo() {
  clearInterval(relogio); relogio = null;
  document.getElementById('vitoria-texto').textContent =
    `Você encontrou todos os pares em ${jogadas} jogadas e ${formatar(segundos)}.`;
  setTimeout(() => { vitoria.hidden = false; Som.tocar('vitoria'); }, 600);
}

document.getElementById('reiniciar').addEventListener('click', novoJogo);
document.getElementById('jogar-de-novo').addEventListener('click', novoJogo);
