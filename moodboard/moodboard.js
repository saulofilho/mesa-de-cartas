import { Pix, C, HEX, pinta, rng, largura } from '../js/pix.js';
import { bicho, FIGURA, NOME } from '../js/bichos.js';
import { carta, verso, tampinha, LC, AC } from '../js/cartas.js';
import * as M from '../js/mesas.js';
import * as T from '../js/truco.js';
import * as P from '../js/paciencia.js';
import { toca, mudo } from '../js/som.js';

const $ = (i) => document.getElementById(i);
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const espera = (ms) => new Promise((r) => setTimeout(r, calmo.matches ? ms * 0.6 : ms));
const dpr = () => window.devicePixelRatio || 1;
const NR = { 1: 'ás', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 11: 'valete', 12: 'dama', 13: 'rei' }, NS = ['espadas', 'copas', 'ouros', 'paus'];
const art = (r) => (r === 12 ? 'a ' : 'o ') + NR[r];
const nome = (c) => `${NR[c.r]} de ${NS[c.s]}`;
const por = (p, s, x, y, d = 3) => p.sombra(s, x + d - 1, y + d).blit(s, x, y);
// escala em pixels inteiros do aparelho
const encaixa = (cv, W, H, s) => { cv.style.width = `${W * s}px`; cv.style.height = `${H * s}px`; };
const escala = (alvo) => Math.max(1, Math.floor(alvo * dpr())) / dpr();

// ---------- truco ----------
const rnd = rng(Date.now());
const QUEM = [null, 'coruja', 'caramelo', 'jacare'];
let L, fundo, g, giro = 0, quadro = 0, sobre = -1;
const pontos = [4, 7];
function medidas() {
  const cw = document.documentElement.clientWidth, ch = Math.max(520, Math.min(innerHeight - 74, 900)), s = escala(Math.min(cw / 210, ch / 246)), W = Math.ceil(cw / s), H = Math.ceil(ch / s);
  const f = M.boteco(W, H), t = f.T, cx = W >> 1, larg = W < 330;
  fundo = f.p;
  const my = larg ? t + 14 : t + 8;
  L = { s, W, H, T: t, cx, larg, mao: [0, 1, 2].map((i) => [cx - 69 + i * 48, H - AC - 5]), vaza: [[cx - 21, my + 36], [cx + 25, my + 18], [cx - 21, my], [cx - 67, my + 18]], vira: larg ? [cx - 4, my + 104] : [Math.round(W * 0.735), t + 12], boca: [null, [larg ? W - 34 : Math.round(W * 0.74), t], [cx, t], [larg ? 34 : Math.round(W * 0.26), t]] };
  encaixa($('truco'), W, H, s); $('cena').style.height = `${ch}px`;
  botoes.forEach((b, i) => Object.assign(b.style, { left: `${L.mao[i][0] * s}px`, top: `${L.mao[i][1] * s}px`, width: `${LC * s}px`, height: `${AC * s}px` }));
  desenha();
}
function balao(txt) {
  const w = largura(txt, { gordo: true }) + 13, p = new Pix(w, 24).placa(1, 6, w - 2, 17, C.white, 2).poly([[w / 2 - 4, 7], [w / 2, 1], [w / 2 + 4, 7]], C.white);
  return p.texto(txt, 7, 11, C.red, { gordo: true }).contorno();
}
function desenha() {
  if (!L || !g) return;
  const p = fundo.copia();
  [3, 2, 1].forEach((j) => { const b = bicho(QUEM[j]), [x, y] = L.boca[j], sobe = !calmo.matches && (quadro + j * 2) % 7 === 0 ? 1 : 0; for (let v = 0; v < 47 - sobe; v++) for (let u = 0; u < 42; u++) { const c = b.d[v * 42 + u]; if (c && y - 46 + v + sobe < L.T) p.set(x - 21 + u, y - 46 + v + sobe, c); } });
  const [vx, vy] = L.vira; [0, 1, 2].forEach((i) => por(p, verso(), vx - 30 - i, vy - i, i ? 1 : 3)); por(p, carta(g.vira.r, g.vira.s), vx, vy + 4);
  [[M.milho, 0, 'NOS'], [M.feijao, 1, 'ELES']].forEach(([f, d, t]) => { const x = d ? (L.larg ? L.W - 34 : Math.round(L.W * 0.79)) : L.larg ? 4 : Math.round(L.W * 0.13), y = L.H - 46; p.texto(t, x + (d ? 2 : 6), y - 10, C.ink); for (let i = 0; i < pontos[d]; i++) por(p, f(), x + (i % 3) * 10 + ((i * 7) % 3), y + Math.floor(i / 3) * 10 + ((i * 5) % 2), 1); });
  [...g.vaza].sort((a, b) => L.vaza[a.j][1] - L.vaza[b.j][1]).forEach((v) => { const [x, y] = L.vaza[v.j], [ox, oy] = v.j ? [L.boca[v.j][0] - 21, L.T] : v.de, k = v.k; por(p, carta(v.c.r, v.c.s), ox + (x - ox) * k, oy + (y - oy) * k, k < 1 ? 7 : 3); });
  g.maos[0].forEach((c, i) => { if (c) por(p, carta(c.r, c.s), L.mao[i][0], L.mao[i][1] - (sobre === i && minhaVez() ? 6 : 0), sobre === i ? 6 : 3); });
  if (g.balao) { const b = balao(g.balao.t), [x] = L.boca[g.balao.j] || [L.cx]; p.blit(b, Math.max(2, Math.min(L.W - b.w - 2, x - (b.w >> 1))), g.balao.j ? L.T - 6 : L.H - 96); }
  pinta(p, $('truco'));
}
const minhaVez = () => g && g.fase === 'joga' && g.vez === 0;
const fala = (t) => { $('fala').textContent = t; };
function estado() {
  botoes.forEach((b, i) => { const c = g.maos[0][i]; b.hidden = !c; b.disabled = !minhaVez(); if (c) b.setAttribute('aria-label', `Jogar ${nome(c)}`); });
  const pedido = g.fase === 'pedido';
  $('pede').textContent = pedido ? 'Aceitar' : 'Truco!'; $('pede').disabled = !(pedido || (minhaVez() && g.valor === 1 && Math.max(...pontos) < 11)); $('corre').hidden = !pedido;
  desenha();
}
async function diz(j, t, ms = 1100) { g.balao = { j, t }; desenha(); const eu = giro; await espera(ms); if (eu === giro) { g.balao = null; desenha(); } }
const vivas = (j) => g.maos[j].filter(Boolean);
const suaVez = () => fala(`Sua vez. A vira é ${art(g.vira.r)} de ${NS[g.vira.s]}: a manilha é ${art(T.manilha(g.vira))}. A mão vale ${g.valor}.`);
async function nova() {
  const eu = ++giro;
  if (Math.max(...pontos) >= 12) pontos.fill(0);
  const m = (g?.mesa ?? 3) + 1;
  g = { ...T.distribui(rnd), mesa: m, vaza: [], res: [], valor: 1, vez: m % 4, fase: 'joga' };
  estado(); await segue(eu);
}
async function joga(j, i) {
  const c = g.maos[j][i], v = { j, c, k: 0, de: [...L.mao[i]] }, eu = giro;
  g.maos[j][i] = null; g.vaza.push(v); g.fase = 'anda'; estado();
  for (const k of calmo.matches ? [1] : [0.35, 0.7, 0.92, 1]) { v.k = k; desenha(); await new Promise((r) => setTimeout(r, 38)); if (eu !== giro) return; }
  toca('lata'); g.vez = (j + 1) % 4; g.fase = 'joga';
}
async function acaba(d, eu, texto) {
  g.fase = 'fim';
  if (d >= 0) { pontos[d] = Math.min(12, pontos[d] + g.valor); toca('grao'); }
  estado(); const fim = Math.max(...pontos) >= 12;
  fala(texto + (fim ? (d === 0 ? ' Doze! Vocês fecharam o jogo.' : ' Doze! Eles fecharam o jogo.') : ` Está ${pontos[0]} a ${pontos[1]}.`));
  if (d === 0) await diz(2, 'AU!'); else if (d === 1) await diz(3, 'HE HE');
  void eu;
}
async function segue(eu) {
  while (eu === giro) {
    if (g.vaza.length === 4) {
      const w = T.vencedor(g.vaza, g.vira); g.fase = 'anda'; estado();
      fala(w.cangou ? 'Cangou: ninguém leva a vaza.' : w.j === 0 ? 'A vaza é sua.' : `${NOME[QUEM[w.j]]} leva a vaza com ${nome(g.vaza.find((v) => v.j === w.j).c)}.`);
      await espera(1400); if (eu !== giro) return;
      g.res.push(w.cangou ? -1 : w.j % 2); g.vez = w.cangou ? g.vaza[0].j : w.j; g.vaza = []; g.fase = 'joga';
      const f = T.fimDaMao(g.res);
      if (f !== null) return acaba(f, eu, f === 0 ? `Vocês levaram a mão: ${g.valor} ${g.valor > 1 ? 'milhos' : 'milho'}.` : f === 1 ? `Eles levaram a mão: ${g.valor} ${g.valor > 1 ? 'feijões' : 'feijão'}.` : 'Tudo cangado: ninguém leva a mão.');
    }
    if (g.vez === 0) { estado(); suaVez(); return; }
    const j = g.vez; estado(); fala(`Vez de ${NOME[QUEM[j]]}.`); await espera(620); if (eu !== giro) return;
    if (j % 2 && g.valor === 1 && Math.max(...pontos) < 11 && !g.pediu) {
      const m = Math.max(...vivas(j).map((c) => T.forca(c, g.vira)));
      if ((m >= 12 && rnd() < 0.6) || rnd() < (j === 3 ? 0.07 : 0.02)) { g.pediu = true; g.fase = 'pedido'; toca('murro'); estado(); fala(`${NOME[QUEM[j]]} pediu truco. Aceita valendo 3 ou corre e perde 1?`); g.balao = { j, t: 'TRUCO!' }; desenha(); return; }
    }
    const c = T.escolhe(vivas(j), g.vaza, g.vira, j); await joga(j, g.maos[j].indexOf(c));
  }
}
async function pede() {
  const eu = giro;
  if (g.fase === 'pedido') { g.valor = 3; g.fase = 'joga'; g.balao = null; await diz(0, 'DESCE!', 700); return eu === giro && segue(eu); }
  if (!minhaVez()) return;
  g.fase = 'anda'; g.pediu = true; toca('murro'); estado(); fala('Você pediu truco.'); await diz(0, 'TRUCO!', 1200); if (eu !== giro) return;
  const m = Math.max(...[1, 3].flatMap(vivas).concat(g.vaza.filter((v) => v.j % 2).map((v) => v.c)).map((c) => T.forca(c, g.vira)));
  if (m >= 9 || rnd() < 0.2) { g.valor = 3; await diz(rnd() < 0.5 ? 1 : 3, 'DESCE!'); if (eu !== giro) return; g.fase = 'joga'; estado(); suaVez(); }
  else { await diz(3, 'CORRO'); if (eu === giro) acaba(0, eu, 'Eles correram: 1 milho para vocês.'); }
}
const botoes = [0, 1, 2].map((i) => {
  const b = document.createElement('button'); b.className = 'c'; $('cena').append(b);
  for (const [e, v] of [['pointerenter', i], ['focus', i], ['pointerleave', -1], ['blur', -1]]) b.addEventListener(e, () => { sobre = v; desenha(); });
  b.addEventListener('click', async () => { if (!minhaVez()) return; const eu = giro; sobre = -1; await joga(0, i); if (eu === giro) segue(eu); });
  return b;
});
$('pede').onclick = pede; $('corre').onclick = () => { g.valor = 1; g.balao = null; acaba(1, giro, 'Vocês correram: 1 feijão para eles.'); };
$('nova').onclick = nova;
$('som').onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); e.target.textContent = `Som: ${on ? 'ligado' : 'desligado'}`; mudo(!on); };

// ---------- paciência ----------
let k, KL, nmov = 0;
const cc = (c) => carta(P.rankOf(c), P.suitOf(c));
function melhor() {
  for (const de of [...[0, 1, 2, 3, 4, 5, 6].map((i) => ['t', i]), ['w']]) {
    const pil = de[0] === 't' ? k.tableau[de[1]] : null, n = pil ? pil.filter((x) => x.up).length : 1;
    for (const q of n > 1 ? [1, n] : [1]) { const m = P.bestMove(k, de, q); if (m && (m.to[0] === 'f' || de[0] === 'w' || (q === n && pil.length > n))) return m; }
  }
  return P.legal(k, { t: 'draw' }) ? { t: 'draw' } : null;
}
function da(seed, passos) { k = P.deal(seed, 1); nmov = 0; for (let i = 0; i < passos; i++) { const m = melhor(); if (!m) break; P.apply(k, m); nmov++; } }
const passo = 14, alt = () => Math.max(236, ...k.tableau.map((p) => { const f = p.filter((x) => x.up).length; return 76 + (p.length - f) * 5 + Math.max(0, f - 1) * passo + AC + 10; }));
function medidas2() {
  const cw = document.documentElement.clientWidth, s = escala(Math.min(cw / 322, 3)), W = Math.ceil(cw / s), H = alt(), dx = W < 360 ? 45 : 50, x0 = (W - dx * 6 - LC) >> 1;
  KL = { s, W, H, dx, x0, y1: 8, y2: 76 }; encaixa($('pac'), W, H, s); $('cena2').style.height = `${H * s}px`; desenha2();
}
const posY = (p) => { const r = []; let y = KL.y2; p.forEach((x) => { r.push(y); y += x.up ? passo : 5; }); return r; };
function desenha2() {
  if (alt() !== KL.H) return medidas2();
  const { W, H, dx, x0, y1 } = KL, p = new Pix(W, H); M.chita(p, 0, 0, W, H);
  const vaga = (x, y) => p.placa(x, y, LC, AC, C.red2, 2).placa(x + 2, y + 2, LC - 4, AC - 4, C.red, 1);
  if (x0 > 60) { por(p, M.cartela(), x0 - 54, 24); por(p, new Pix(13, 13).ell(6.5, 6.5, 6, 6, C.tan2).ell(6.5, 6.5, 2, 2, C.cream).contorno(), x0 - 34, 74); }
  if (k.stock.length) [0, 1, 2].slice(0, Math.min(3, k.stock.length)).forEach((i) => por(p, verso(), x0 - i, y1 - i, i ? 1 : 3)); else vaga(x0, y1);
  k.waste.slice(-3).forEach((c, i) => por(p, cc(c), x0 + dx + i * 4, y1, i ? 1 : 3));
  k.found.forEach((f, i) => { const x = x0 + dx * (3 + i); if (f.length) por(p, cc(f.at(-1)), x, y1); else { vaga(x, y1); p.arte(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], x + 18, y1 + 27, C.pink); } });
  k.tableau.forEach((pil, i) => { const ys = posY(pil); if (!pil.length) vaga(x0 + i * dx, KL.y2); pil.forEach((c, j) => por(p, c.up ? cc(c.c) : verso(), x0 + i * dx, ys[j], j ? 1 : 3)); });
  pinta(p, $('pac'));
  $('vira').disabled = !P.legal(k, { t: 'draw' });
  $('fala2').textContent = P.won(k) ? `Fechou em ${nmov} jogadas.` : `Toque numa carta e ela vai para o melhor lugar. ${nmov} jogadas, ${k.found.reduce((a, f) => a + f.length, 0)} de 52 nas casas.`;
}
const faz = (m) => { if (!m) return toca('toalha'); P.apply(k, m); nmov++; toca('toalha'); desenha2(); };
$('pac').addEventListener('click', (e) => {
  const r = $('pac').getBoundingClientRect(), x = (e.clientX - r.left) / KL.s, y = (e.clientY - r.top) / KL.s, i = Math.floor((x - KL.x0) / KL.dx);
  if (i < 0 || i > 6 || (x - KL.x0) % KL.dx > LC + (i === 1 ? 8 : 0)) return;
  if (y < KL.y2 - 6) { if (i === 0) { if (P.legal(k, { t: 'draw' })) faz({ t: 'draw' }); } else if (i === 1 && k.waste.length) faz(P.bestMove(k, ['w'], 1)); return; }
  const pil = k.tableau[i], ys = posY(pil); let j = ys.length - 1; while (j >= 0 && y < ys[j]) j--;
  if (j < 0 || y > ys.at(-1) + AC || !pil[j].up) return;
  faz(P.bestMove(k, ['t', i], pil.length - j));
});
$('vira').onclick = () => faz({ t: 'draw' }); $('joga').onclick = () => { const m = melhor(); if (m) faz(m); }; $('outra').onclick = () => { da(Math.floor(rnd() * 1e6), 0); toca('toalha'); desenha2(); };

// ---------- pranchas ----------
const fig = (pai, s, html, w) => { const f = document.createElement('figure'), c = pinta(s); if (w) c.style.width = `${s.w * w}px`; f.append(c); const t = document.createElement('figcaption'); t.innerHTML = html; f.append(t); pai.append(f); return f; };
const TIT = ['Valete', 'Dama', 'Rei'];
for (const s of [1, 0, 3, 2]) FIGURA[s].forEach((b, i) => fig($('figuras'), carta(11 + i, s), `<b>${NOME[b]}</b><br>${TIT[i]} de ${NS[s]}`));
[[4, 3, 'Zap', 'O quatro de paus. No truco mineiro, a mais forte de todas.'], [7, 1, 'Sete copas', 'A segunda. Dá nome à cerveja pintada no tampo.'], [1, 0, 'Espadilha', 'O ás de espadas, a terceira.'], [7, 2, 'Pica-fumo', 'O sete de ouros, a quarta, ainda acesa.']].forEach(([r, s, n, t]) => fig($('respeito'), carta(r, s), `<h3>${n}</h3>${t}`));
[['Tampinha', tampinha(C.red, C.cream), 'tampinha', 4], ['Copo americano', M.copo(), 'copo', 4], ['Milho e feijão', new Pix(24, 18).blit(M.milho(), 0, 4).blit(M.feijao(), 11, 0).blit(M.milho(), 9, 10).blit(M.feijao(), 15, 8), 'grao', 4], ['Caderneta', M.caderneta(), 'lapis', 2], ['Carta na lata', carta(3, 3), 'lata', 2], ['Murro na mesa', M.letreiro('TRUCO!', 2, C.yellow, C.red2), 'murro', 1.5]].forEach(([n, s, som, z]) => {
  const b = document.createElement('button'), c = pinta(s); b.className = 'o'; c.style.width = `${s.w * z}px`; b.append(c, n); b.onclick = () => toca(som); $('coisas').append(b);
});
HEX.slice(1).forEach((h) => { const i = document.createElement('i'), n = parseInt(h.slice(1), 16), l = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11); i.style.cssText = `background:${h};color:${l > 135 ? '#1b1626' : '#fff'}`; i.textContent = h; $('cores').append(i); });
[['Buraco', 'No crochê branco da sala, em dupla, com dois baralhos.', M.croche, [[13, 1], [12, 1], [11, 1], [10, 1], [9, 1], [8, 1], [7, 1]], 11], ['Escopa', 'Na mesa de concreto da praça, com baralho de 40.', M.praca, [[7, 2], [5, 0], [11, 3], [2, 1]], 30], ['Pife', 'Em cima do engradado, nos fundos do bar.', M.engradado, [[1, 3], [2, 3], [3, 3], [12, 0], [12, 1], [12, 2], [13, 2]], 12]].forEach(([n, t, f, cs, d]) => {
  const p = new Pix(140, 92); f(p, 0, 0, 140, 92); const x0 = (140 - LC - d * (cs.length - 1)) >> 1; cs.forEach(([r, s], i) => por(p, carta(r, s), x0 + i * d, d > 20 ? 12 + (i % 2) * 8 : 16, i ? 2 : 3)); fig($('mesas'), p, `<h3>${n}</h3>${t}`);
});

da(1958, 48);
let larg = 0;
const mede = () => { const w = document.documentElement.clientWidth; if (w === larg) return; larg = w; medidas(); medidas2(); };
nova(); mede(); addEventListener('resize', mede);
let visto = true;
const olho = new IntersectionObserver(([e]) => { visto = e.isIntersecting; }); olho.observe($('cena'));
setInterval(() => { if (visto && !document.hidden && !calmo.matches) { quadro++; desenha(); } }, 420);
