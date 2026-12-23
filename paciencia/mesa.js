// A mesa da paciência: desenha, arrasta e guarda. As regras são de paciencia.js; dica e sorteio, de resolve.js.
import { Pix, C, pinta, rng, hash, largura } from '../js/pix.js';
import { carta, verso, pip, LC, AC } from '../js/cartas.js';
import { chita, cartela, letreiro } from '../js/mesas.js';
import * as R from '../js/paciencia.js';
import { sorteia, dica, terminavel, terminar } from '../js/resolve.js';
import { toca, mudo } from '../js/som.js';

import { ajustes, ajusta, contaPaciencia, PACIENCIA as CHAVE } from '../js/ajustes.js';
const $ = (i) => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const NR = ['', 'ás', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'valete', 'dama', 'rei'], NS = ['espadas', 'copas', 'ouros', 'paus'];
const nome = (c) => `${NR[R.rankOf(c)]} de ${NS[R.suitOf(c)]}`, face = (c) => carta(R.rankOf(c), R.suitOf(c)), rnd = rng(Math.floor(Math.random() * 2 ** 32));

// ---------- a mão ----------
let s, hist = [], lista = [], tempo = 0, contada = false, ops = ajustes(), stats = contaPaciencia();
function guarda() { try { localStorage.setItem(CHAVE, JSON.stringify({ n: s.seed, vira: s.draw, lista, tempo: Math.floor(tempo), contada, stats })); } catch { /* modo privado: joga sem guardar */ } }
function abre(n, vira, l = [], t = 0) { s = R.deal(n, vira); hist = l.map((m) => R.apply(s, m)); lista = [...l]; tempo = t; }
function busca() {
  try {
    const x = JSON.parse(localStorage.getItem(CHAVE)); if (!x) return false;
    stats = contaPaciencia(x.stats);
    if (!(x.n >= 1 && x.n <= 999999)) return false;
    abre(x.n, x.vira === 3 ? 3 : 1, x.lista, Number(x.tempo) || 0); contada = !!x.contada; return true; // jogada ilegal na lista lança erro
  } catch { return false; }
}

// ---------- medidas ----------
let L, pano, sobe = 0, leva = null, anima = null, pega = null, mostraDica = null, festa = null;
function medidas() {
  const r = $('cena').getBoundingClientRect(), D = window.devicePixelRatio || 1; if (r.width < 50 || r.height < 50) return;
  const alvo = Math.min(r.width / (r.width < 700 ? 292 : 340), r.height / 272); let e = Math.max(1, Math.floor(alvo * D)) / D;
  if (alvo / e > 1.1) e = alvo; // no celular vale mais a carta grande do que o pixel inteiro
  const W = Math.ceil(r.width / e), H = Math.ceil(r.height / e), dx = W < 322 ? 41 : Math.min(56, Math.floor((W - 8 - LC) / 6)), x0 = (W - dx * 6 - LC) >> 1, y1 = H > 380 ? 14 : 8;
  L = { e, W, H, dx, x0, y1, y2: y1 + AC + (H > 380 ? 16 : 9) };
  pano = new Pix(W, H); chita(pano, 0, 0, W, H);
  if (x0 > 58) { const p = pano, q = cartela(), b = new Pix(13, 13).ell(6.5, 6.5, 6, 6, C.tan2).ell(6.5, 6.5, 2, 2, C.cream).contorno(); por(p, q, x0 - 52, 24); por(p, b, x0 - 34, 72); por(p, b, x0 - 24, 80); }
  $('tela').style.cssText = `width:${W * e}px;height:${H * e}px`; festa = null; desenha();
}
const por = (p, x, a, b, d = 3) => p.sombra(x, a + d - 1, b + d).blit(x, a, b), colX = (i) => L.x0 + i * L.dx;
function alturas(p) { // cada coluna aperta só o quanto precisa
  const up = p.filter((x) => x.up).length, dn = p.length - up, sala = L.H - 6 - AC - L.y2, f = dn ? Math.max(3, Math.min(6, Math.floor(sala / 3 / dn))) : 0, a = up > 1 ? Math.max(8, Math.min(L.H > 380 ? 19 : 15, Math.floor((sala - dn * f) / (up - 1)))) : 0;
  let y = L.y2; return p.map((x) => { const q = y; y += x.up ? a : f; return q; });
}
// onde está cada carta: { c, up, x, y, de, n }, na ordem de desenhar
function lugares() {
  const l = [], lq = s.draw === 3 ? 13 : 4, w = s.waste.length, vis = Math.min(3, w);
  s.stock.forEach((c, i) => l.push({ c, up: false, x: L.x0, y: L.y1, some: i < s.stock.length - 1 }));
  s.waste.forEach((c, i) => l.push({ c, up: true, x: colX(1) + Math.max(0, i - (w - vis)) * lq, y: L.y1, some: i < w - vis, ...(i === w - 1 && { de: ['w'], n: 1 }) }));
  s.found.forEach((f, k) => f.forEach((c, i) => l.push({ c, up: true, x: colX(3 + k), y: L.y1, some: i < f.length - 2, ...(i === f.length - 1 && { de: ['f', k], n: 1 }) })));
  s.tableau.forEach((p, k) => { const y = alturas(p); p.forEach((x, i) => l.push({ c: x.c, up: x.up, x: colX(k), y: y[i], de: ['t', k], n: p.length - i, fechada: !x.up })); });
  return l;
}
const estreita = (f, k) => { const w = Math.max(2, Math.round(LC * k)), p = new Pix(LC, AC), o = (LC - w) >> 1; for (let y = 0; y < AC; y++) for (let x = 0; x < w; x++) p.d[y * LC + o + x] = f.d[y * LC + Math.floor(((x + 0.5) * LC) / w)]; return p; };
function vaga(p, x, y, naipe) { p.placa(x, y, LC, AC, C.red2, 2).placa(x + 2, y + 2, LC - 4, AC - 4, C.red, 1); if (naipe !== undefined) p.arte(pip(naipe), x + 18, y + 27, C.pink); else p.poly([[x + 21, y + 22], [x + 29, y + 30], [x + 21, y + 38], [x + 13, y + 30]], C.red2); }
function desenha() {
  if (!L || !s) return; if (festa) return pinta(festa.p, $('tela'));
  const p = pano.copia(), l = lugares();
  vaga(p, colX(0), L.y1); if (!s.stock.length) { p.rect(colX(0) + 4, L.y1 + 18, LC - 8, 26, C.red); if (s.waste.length) p.texto('VIRA', colX(0) + ((LC - largura('VIRA')) >> 1), L.y1 + 26, C.cream); } for (let k = 0; k < 4; k++) vaga(p, colX(3 + k), L.y1, k); s.tableau.forEach((q, k) => { if (!q.length) vaga(p, colX(k), L.y2); });
  const no = new Map((leva?.cartas || []).map((c, i) => [c, i])), alto = [];
  if (s.stock.length > 2) for (let i = 0; i < 2; i++) p.placa(L.x0 - 1 - i, L.y1 + 1 + i, LC, AC, C.ink, 2).placa(L.x0 - i, L.y1 + i, LC, AC, C.cream2, 2);
  for (const q of l) {
    const a = anima?.de.get(q.c); let { x, y } = q, f = q.up ? face(q.c) : verso(), d = q.de?.[0] === 't' ? 1 : 2;
    if (no.has(q.c)) { alto.push([f, leva.x, leva.y + no.get(q.c) * leva.passo, 6]); continue; }
    if (a && (a.x !== x || a.y !== y || a.up !== q.up)) {
      const t = anima.t, u = 1 - (1 - t) ** 3; x = a.x + (x - a.x) * u; y = a.y + (y - a.y) * u;
      if (a.up !== q.up) f = estreita((t < 0.5 ? a.up : q.up) ? face(q.c) : verso(), Math.abs(Math.cos(t * Math.PI)));
      alto.push([f, x, y, 4]); continue;
    }
    if (q.some) continue;
    const m = mostraDica, z = pega && q.de && q.de[0] === pega.de[0] && q.de[1] === pega.de[1] && q.n <= pega.n && !q.fechada, h = m && (m.t === 'draw' ? q === l[s.stock.length - 1] && !q.up : q.de && q.de[0] === m.from[0] && q.de[1] === m.from[1] && q.n <= m.n && !q.fechada);
    if (z) y -= 3; por(p, f, x, y, d);
    if ((z || h) && q.n !== undefined || (h && m.t === 'draw')) p.rect(x, y, LC, 2, C.blue).rect(x, y, 2, AC, C.blue).rect(x + LC - 2, y, 2, AC, C.blue).rect(x, y + AC - 2, LC, 2, C.blue);
  }
  if (mostraDica?.to) { const [t, k] = mostraDica.to, x = colX(t === 'f' ? 3 + k : k), y = t === 'f' ? L.y1 : s.tableau[k].length ? alturas(s.tableau[k]).at(-1) : L.y2; p.placa(x + 13, y + 18, 17, 24, C.ink, 2).poly([[x + 21.5, y + 39], [x + 14, y + 30], [x + 29, y + 30]], C.yellow).rect(x + 19, y + 20, 5, 11, C.yellow); }
  if (mostraDica?.t === 'draw' && !s.stock.length) p.rect(L.x0, L.y1, LC, 2, C.blue).rect(L.x0, L.y1 + AC - 2, LC, 2, C.blue).rect(L.x0, L.y1, 2, AC, C.blue).rect(L.x0 + LC - 2, L.y1, 2, AC, C.blue);
  for (const [f, x, y, d] of alto) por(p, f, Math.round(x), Math.round(y), d);
  if (R.won(s) && !anima) faixa(p);
  pinta(p, $('tela'));
}
function faixa(p) { const a = letreiro('FECHOU!', L.W > 300 ? 4 : 3, C.yellow, C.red2), y = Math.round(L.H * 0.55); p.rect(0, y - 9, L.W, a.h + 18, C.ink).rect(0, y - 7, L.W, a.h + 14, C.blue).blit(a, (L.W - a.w) >> 1, y); }

// ---------- jogar ----------
const relogio = () => { const t = Math.floor(tempo), m = Math.floor(t / 60); return `${m}:${String(t % 60).padStart(2, '0')}`; };
function barra() {
  $('conta').textContent = R.won(s) ? `Fechou a mão ${s.seed} em ${relogio()}, com ${lista.length} jogadas.` : `Mão ${s.seed} · ${relogio()} · ${lista.length} ${lista.length === 1 ? 'jogada' : 'jogadas'}`;
  $('volta').disabled = !hist.length || R.won(s); $('dica').disabled = R.won(s); $('termina').hidden = !terminavel(s); $('dica').hidden = !$('termina').hidden; rotulos();
}
let limpaAviso; const avisa = (t, ver) => { $('aviso').textContent = t; if (ver) { $('conta').textContent = t; clearTimeout(limpaAviso); limpaAviso = setTimeout(barra, 3500); } };
function foto() { const m = new Map(); for (const q of lugares()) m.set(q.c, { x: q.x, y: q.y, up: q.up }); leva?.cartas.forEach((c, i) => m.set(c, { x: leva.x, y: leva.y + i * leva.passo, up: true })); return m; }
let passoAnim = 0;
function move(antes, ms = 170) {
  leva = null; const eu = ++passoAnim; if (calmo.matches || !antes) { anima = null; desenha(); return Promise.resolve(); }
  return new Promise((ok) => { const t0 = performance.now(), q = () => { if (eu !== passoAnim) return ok(); const t = Math.min(1, (performance.now() - t0) / ms); anima = t < 1 ? { de: antes, t } : null; desenha(); if (t < 1) requestAnimationFrame(q); else ok(); }; q(); });
}
const conta1 = () => { if (!contada) { contada = true; stats[s.draw].j++; } };
function joga(m, ms) {
  if (!m || !R.legal(s, m)) return false;
  const a = foto(), c = m.t === 'move' ? R.lifted(s, m.from, m.n || 1) : null; hist.push(R.apply(s, m)); lista.push(m); conta1(); mostraDica = null; pega = null; clearTimeout(limpaAviso);
  toca(m.t === 'move' && m.to[0] === 'f' ? 'grao' : 'toalha'); avisa(m.t === 'draw' ? (s.waste.length ? `Virou ${nome(s.waste.at(-1))}.` : 'O monte voltou.') : `${nome(c[0])} para ${m.to[0] === 'f' ? 'a casa' : `a coluna ${m.to[1] + 1}`}.`);
  const fim = R.won(s); if (fim) { const t = stats[s.draw]; t.v++; if (!t.t || tempo < t.t) t.t = Math.max(1, Math.floor(tempo)); }
  guarda(); barra(); const p = move(a, ms); if (fim) p.then(celebra); return true;
}
function desfaz() { if (!hist.length || R.won(s) || leva) return; const a = foto(); R.undo(s, hist.pop()); lista.pop(); mostraDica = null; pega = null; toca('toalha'); avisa('Desfeito.'); guarda(); barra(); move(a); }
function pedeDica() { if (R.won(s)) return; const d = dica(s); mostraDica = d.m; const t = !d.m ? 'Não há mais jogada.' : d.certa ? (d.m.t === 'draw' ? 'Dica: vire do monte.' : `Dica: ${nome(R.lifted(s, d.m.from, d.m.n)[0])} ${d.m.to[0] === 'f' ? 'sobe para a casa' : `vai para a coluna ${d.m.to[1] + 1}`}.`) : 'Não achei saída daqui. Talvez valha desfazer.'; pega = null; avisa(t, true); desenha(); }
let sozinho = false;
async function acaba() { if (sozinho || !terminavel(s)) return; sozinho = true; const n = s.seed; while (s.seed === n && terminavel(s)) { joga(terminar(s), 70); await new Promise((r) => setTimeout(r, calmo.matches ? 30 : 85)); } sozinho = false; }
function comeca(n, vira) {
  festa = null; pega = mostraDica = leva = null; sozinho = false; passoAnim++; anima = null; clearTimeout(limpaAviso); contada = false; abre(n, vira); guarda(); barra(); avisa(`Mão ${n}. ${vira === 3 ? 'Vira três cartas.' : 'Vira uma carta.'}`);
  if (L) { const m = new Map(); for (const q of lugares()) m.set(q.c, { x: L.x0, y: L.y1, up: false }); [0, 0.09, 0.18].forEach((t) => toca('toalha', t)); move(m, 420); }
}
const nova = () => comeca(sorteia(rnd, ops.vira).n, ops.vira);

// ---------- a festa: as cartas pulam das casas e carimbam a chita ----------
function celebra() {
  toca('copo'); toca('copo', 0.25); if (calmo.matches) return desenha();
  const p = pano.copia(); s.found.forEach((f, k) => por(p, face(f.at(-1)), colX(3 + k), L.y1)); festa = { p }; const eu = festa, fila = []; for (let r = 13; r > 0; r--) for (let k = 0; k < 4; k++) fila.push(k * 13 + r - 1);
  const voa = []; let i = 0, q = 0;
  const passo = () => {
    if (festa !== eu) return; if (document.hidden) return setTimeout(passo, 300);
    if (q++ % 7 === 0 && i < fila.length) { const c = fila[i++], k = R.suitOf(c); if (R.rankOf(c) > 1) p.blit(face(c - 1), colX(3 + k), L.y1); else vaga(p, colX(3 + k), L.y1, k); voa.push({ f: face(c), x: colX(3 + k), y: L.y1, vx: (hash(c, 1) < 0.62 ? -1 : 1) * (0.9 + hash(c, 2) * 2.4), vy: -hash(c, 3) * 2.5 }); }
    for (const v of voa) { v.x += v.vx; v.vy += 0.24; v.y += v.vy; if (v.y > L.H - AC) { v.y = L.H - AC; v.vy *= -0.78; if (v.vy < -1.5) toca('grao'); } p.blit(v.f, v.x, v.y); }
    for (let k = voa.length - 1; k >= 0; k--) if (voa[k].x < -LC || voa[k].x > L.W) voa.splice(k, 1);
    pinta(p, $('tela')); if (i < fila.length || voa.length) requestAnimationFrame(passo); else { faixa(p); pinta(p, $('tela')); }
  }; passo();
}
function pulaFesta() { if (!festa) return false; festa = null; desenha(); return true; }

// ---------- dedo e mouse ----------
const ponto = (e) => { const r = $('tela').getBoundingClientRect(); return [(e.clientX - r.left) / L.e, (e.clientY - r.top) / L.e]; };
const dentro = (x, y, a, b, m = 0) => x >= a - m && x < a + LC + m && y >= b - m && y < b + AC + m;
function acha(x, y) { if (dentro(x, y, L.x0, L.y1, 2)) return { monte: true }; const l = lugares().filter((q) => q.de && !q.some); for (let i = l.length - 1; i >= 0; i--) if (dentro(x, y, l[i].x, l[i].y)) return l[i]; return null; }
let toque = null;
$('tela').addEventListener('pointerdown', (e) => {
  if (e.button || toque) return; if (R.won(s)) { pulaFesta(); return; } if (sozinho) return;
  const [x, y] = ponto(e), q = acha(x, y); mostraDica = null; pega = null; if (!q) return desenha();
  toque = { id: e.pointerId, x, y, q, cartas: q.monte || q.fechada ? null : R.lifted(s, q.de, q.n) }; $('tela').setPointerCapture(e.pointerId); e.preventDefault();
});
$('tela').addEventListener('pointermove', (e) => {
  if (toque?.id !== e.pointerId || !toque.cartas) return; const [x, y] = ponto(e); if (!leva && Math.hypot(x - toque.x, y - toque.y) < 5) return;
  if (!leva) { passoAnim++; anima = null; $('tela').classList.add('leva'); } leva = { cartas: toque.cartas, x: toque.q.x + x - toque.x, y: toque.q.y + y - toque.y, passo: 15 }; desenha();
});
function destino() { // o lugar permitido que a carta mais cobre
  let m = null, melhor = 60; const alvos = [...s.tableau.map((p, i) => [['t', i], colX(i), p.length ? alturas(p).at(-1) : L.y2]), ...[0, 1, 2, 3].map((k) => [['f', k], colX(3 + k), L.y1])];
  for (const [to, x, y] of alvos) { const a = Math.max(0, LC - Math.abs(leva.x - x)) * Math.max(0, AC - Math.abs(leva.y - y)), j = { t: 'move', from: toque.q.de, to, n: toque.q.n }; if (a > melhor && R.legal(s, j)) { melhor = a; m = j; } } return m;
}
function solta(e, cancelou) {
  if (toque?.id !== e.pointerId) return; const { q } = toque; $('tela').classList.remove('leva');
  if (leva) { const m = !cancelou && destino(); if (!joga(m)) move(foto()); } // sem lugar: a carta volta
  else if (!cancelou) { if (q.monte) joga({ t: 'draw' }); else if (!q.fechada && !joga(R.bestMove(s, q.de, q.n))) avisa('Essa carta não tem para onde ir.', true); }
  toque = null;
}
$('tela').addEventListener('pointerup', (e) => solta(e)); $('tela').addEventListener('pointercancel', (e) => solta(e, true));

// ---------- teclado e leitor de tela ----------
// treze botões invisíveis em cima dos montes: 0 monte, 1 viradas, 2..5 casas, 6..12 colunas
const MONTES = [{ monte: true }, ['w'], ...[0, 1, 2, 3].map((k) => ['f', k]), ...[0, 1, 2, 3, 4, 5, 6].map((k) => ['t', k])];
const bots = MONTES.map((de, i) => { const b = document.createElement('button'); $('montes').append(b); b.onclick = () => aperta(i); b.tabIndex = i ? -1 : 0; b.onfocus = () => bots.forEach((x) => { x.tabIndex = x === b ? 0 : -1; }); return b; });
const abertas = (k) => s.tableau[k].filter((x) => x.up).length, igual = (a, b) => a[0] === b[0] && a[1] === b[1];
function rotulos() {
  if (!L) return;
  MONTES.forEach((de, i) => {
    const b = bots[i]; let t, x, y, h = AC;
    if (de.monte) { t = s.stock.length ? `Monte, ${s.stock.length} cartas` : s.waste.length ? 'Monte vazio: Enter vira de novo' : 'Monte vazio'; x = L.x0; y = L.y1; }
    else if (de[0] === 'w') { t = s.waste.length ? `Virada: ${nome(s.waste.at(-1))}` : 'Nenhuma virada'; const q = Math.max(0, Math.min(3, s.waste.length) - 1); x = colX(1) + q * (s.draw === 3 ? 13 : 4); y = L.y1; }
    else if (de[0] === 'f') { const f = s.found[de[1]]; t = `Casa de ${NS[de[1]]}: ${f.length ? nome(f.at(-1)) : 'vazia'}`; x = colX(3 + de[1]); y = L.y1; }
    else { const p = s.tableau[de[1]], up = p.filter((c) => c.up), al = alturas(p); t = `Coluna ${de[1] + 1}: ${p.length ? `${p.length - up.length ? `${p.length - up.length} fechadas; ` : ''}${up.map((c) => nome(c.c)).join(', ')}` : 'vazia'}`; x = colX(de[1]); y = L.y2; h = (al.at(-1) ?? L.y2) + AC - L.y2; }
    b.setAttribute('aria-label', t); b.style.cssText = `left:${x * L.e}px;top:${y * L.e}px;width:${LC * L.e}px;height:${h * L.e}px`;
  });
}
function larga() { if (pega) { pega = null; avisa('Largou.'); desenha(); } }
function aperta(i) {
  if (sozinho || pulaFesta() || R.won(s)) return; const de = MONTES[i]; mostraDica = null; if (de.monte) { pega = null; joga({ t: 'draw' }); return; }
  if (!pega) { if (!R.lifted(s, de, 1)) return; pega = { de, n: 1 }; avisa(`Pegou ${nome(R.lifted(s, de, 1)[0])}. Escolha o lugar e aperte Enter, ou Enter de novo para o melhor lugar.`); return desenha(); }
  const { de: o, n } = pega; if (igual(o, de)) { if (!joga(R.bestMove(s, o, n))) { pega = null; avisa('Essa carta não tem para onde ir.', true); desenha(); } return; }
  // na coluna, pega sozinho quantas cartas forem precisas para caber
  const q = o[0] === 't' && de[0] === 't' ? [n, ...Array.from({ length: abertas(o[1]) }, (_, x) => x + 1)] : [n], m = q.map((x) => ({ t: 'move', from: o, to: de, n: x })).find((x) => R.legal(s, x)); if (!joga(m)) avisa('Não cabe aí.', true);
}
function anda(k) {
  const i = Math.max(0, bots.indexOf(document.activeElement)), col = i < 2 ? i : i < 6 ? i + 1 : i - 6; let j;
  if (k === 'ArrowLeft') j = i === 6 ? 12 : i === 0 ? 5 : i - 1; else if (k === 'ArrowRight') j = i === 12 ? 6 : i === 5 ? 0 : i + 1; else if (k === 'ArrowDown') j = i < 6 ? col + 6 : i; else j = i < 6 ? i : col < 2 ? col : col === 2 ? 1 : col - 1; bots[j].focus();
}
addEventListener('keydown', (e) => {
  if ($('menu').open || e.altKey) return; const k = e.key, l = k.toLowerCase(); if ((e.ctrlKey || e.metaKey) && l !== 'z') return;
  if (k.startsWith('Arrow')) anda(k); else if (l === 'z') desfaz(); else if (e.repeat) return;
  else if (l === 'v') { if (!R.won(s) && !sozinho) joga({ t: 'draw' }); } else if (l === 'd') pedeDica(); else if (l === 't') acaba(); else if (l === 'n') pedeNova(); else if (l === 'm') menu(); else if (k === 'Escape') larga();
  else if ((k === '+' || k === '=' || k === '-') && pega?.de[0] === 't') { pega.n = Math.max(1, Math.min(abertas(pega.de[1]), pega.n + (k === '-' ? -1 : 1))); avisa(`${pega.n} ${pega.n > 1 ? 'cartas' : 'carta'}, a partir de ${nome(R.lifted(s, pega.de, pega.n)[0])}.`); desenha(); } else return;
  e.preventDefault();
});

// ---------- botões e menu ----------
let certeza = 0;
function pedeNova() { if (!R.won(s) && lista.length > 4 && performance.now() > certeza) { certeza = performance.now() + 4000; $('nova').textContent = 'Larga esta?'; setTimeout(() => { $('nova').textContent = 'Nova'; }, 4000); return; } certeza = 0; $('nova').textContent = 'Nova'; nova(); }
$('volta').onclick = desfaz; $('dica').onclick = pedeDica; $('termina').onclick = acaba; $('nova').onclick = pedeNova;
const mm = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
function menu() { $('placar').textContent = [1, 3].filter((k) => stats[k].j).map((k) => `Virando ${k}: ${stats[k].v} de ${stats[k].j} fechadas${stats[k].t ? `, a melhor em ${mm(stats[k].t)}` : ''}.`).join(' ') || 'Nenhuma mão jogada ainda.'; $('num').value = s.seed; $('erro').textContent = ''; $('menu').showModal(); $('menu').scrollTop = 0; }
const mostraOps = () => { mudo(!ops.som); $('som').textContent = ops.som ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ops.som); $('vira').value = String(ops.vira); };
$('abre').onclick = menu; $('fecha').onclick = () => $('menu').close(); $('som').onclick = () => { ops = ajusta({ som: !ops.som }); mostraOps(); toca('tampinha'); };
$('vira').onchange = (e) => { ops = ajusta({ vira: Number(e.target.value) }); if (ops.vira === s.draw) $('erro').textContent = ''; else if (!lista.length) { nova(); $('num').value = s.seed; } else $('erro').textContent = 'Vale a partir da próxima mão.'; };
$('denovo').onclick = () => { $('menu').close(); comeca(s.seed, s.draw); };
$('qual').onsubmit = (e) => { e.preventDefault(); const n = Number($('num').value); if (!Number.isInteger(n) || n < 1 || n > 999999) { $('erro').textContent = 'Escreva um número de 1 a 999999.'; return; } $('menu').close(); comeca(n, ops.vira); };

// ---------- começo ----------
const achou = busca(); mostraOps(); if (achou) barra(); else nova();
new ResizeObserver(() => { medidas(); barra(); }).observe($('cena'));
let ult = performance.now(), seg = 0;
setInterval(() => { const a = performance.now(), d = Math.min(2, (a - ult) / 1000); ult = a; if (document.hidden || $('menu').open || !lista.length || R.won(s)) return; tempo += d; if (Math.floor(tempo) !== seg) { seg = Math.floor(tempo); if (!/^(Dica|Não|Essa)/.test($('conta').textContent)) $('conta').textContent = `Mão ${s.seed} · ${relogio()} · ${lista.length} ${lista.length === 1 ? 'jogada' : 'jogadas'}`; if (seg % 5 === 0) guarda(); } }, 250);
addEventListener('pagehide', guarda);
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // voltou do salão: relê ajustes e placar
