// Pife, para quatro, cada um por si, puro. Dois baralhos sem coringa; bate quem arruma as nove cartas em trincas e sequências.
// fase: compra | larga | oferta (a carta largada serve para alguém bater fora da vez) | fim | acabou
import { R, N, dois, da, tira, erro } from './baralho.js';
import { embaralha } from './truco.js';
import { rng } from './pix.js';
export const ALVO = 3; // batidas para ganhar a partida
// trinca: mesmo número, naipes diferentes. sequência: mesmo naipe, ás antes do dois ou depois do rei.
export function jogos(l) {
  const o = [], por = {}; l.forEach((c, i) => { (por[`${R(c)}-${N(c)}`] ||= []).push(i); }); const tem = (r, s) => por[`${r === 14 ? 1 : r}-${s}`] || [];
  const cruza = (ls) => ls.reduce((a, x) => a.flatMap((m) => x.map((i) => [...m, i])), [[]]);
  for (let r = 1; r <= 13; r++) { const s = [0, 1, 2, 3].filter((n) => tem(r, n).length); for (let m = 7; m < 16; m++) { const q = [0, 1, 2, 3].filter((n) => m >> n & 1); if (q.length > 2 && q.every((n) => s.includes(n))) o.push(...cruza(q.map((n) => tem(r, n)))); } }
  for (let s = 0; s < 4; s++) for (let a = 1; a <= 12; a++) { const x = []; for (let r = a; r <= 14 && tem(r, s).length; r++) { if (r === 14 && a === 1) break; x.push(tem(r, s)); if (x.length > 2 && x.length < 6) o.push(...cruza(x)); } }
  return o.map((m) => m.reduce((t, i) => t | (1 << i), 0));
}
const par = (a, b, vistas) => { // quanto vale um começo de jogo: as cartas que ainda podem completá-lo
  const livres = (r, s) => 2 - vistas.filter((c) => R(c) === (r === 14 ? 1 : r) && N(c) === s).length;
  if (R(a) === R(b)) return N(a) === N(b) ? 0 : [0, 1, 2, 3].filter((s) => s !== N(a) && s !== N(b)).reduce((t, s) => t + livres(R(a), s), 0);
  if (N(a) !== N(b)) return 0; let m = 0;
  for (const x of R(a) === 1 ? [1, 14] : [R(a)]) for (const y of R(b) === 1 ? [1, 14] : [R(b)]) { const p = Math.min(x, y), q = Math.max(x, y); m = Math.max(m, q - p === 1 ? (p > 1 ? livres(p - 1, N(a)) : 0) + (q < 14 ? livres(q + 1, N(a)) : 0) : q - p === 2 ? livres(p + 1, N(a)) : 0); }
  return m;
};
// a melhor arrumação: { fora: cartas soltas, grupos, nota }
export function arruma(l, vistas = l) {
  const js = jogos(l), P = l.map((a, i) => l.map((b, k) => (i < k ? par(a, b, vistas) : 0))); let m = null;
  const solta = (u) => { const i = l.map((_, x) => x).filter((x) => !(u >> x & 1)), ps = i.flatMap((a) => i.filter((b) => b > a && P[a][b]).map((b) => [P[a][b], a, b])).sort((x, y) => y[0] - x[0]); const us = new Set(); let t = 0; for (const [p, a, b] of ps) if (!us.has(a) && !us.has(b)) { us.add(a); us.add(b); t += 6 + p; } else t += p * 0.35; return t; };
  const vai = (k, u, gs) => { const livre = l.length - gs.reduce((t, x) => t + bits(x), 0), nota = (l.length - livre) * 12 + (m && (l.length - livre) * 12 + 60 < m.nota ? 0 : solta(u)); if (!m || nota > m.nota) m = { nota, livre, gs: [...gs] }; for (let i = k; i < js.length; i++) if (!(js[i] & u)) vai(i + 1, u | js[i], [...gs, js[i]]); };
  vai(0, 0, []); const de = (x) => l.filter((_, i) => x >> i & 1), g = m.gs.map(de);
  return { nota: m.nota, grupos: g, fora: tira(l, g.flat()) };
}
const bits = (x) => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };
// dá para bater? nove cartas arrumadas, com uma de sobra para largar ou as dez no jogo
export function bate(l) { const js = jogos(l), n = l.length, falta = n - 9; const vai = (k, u, q) => q >= 9 || js.some((x, i) => i >= k && !(x & u) && vai(i + 1, u | x, q + bits(x))); return n >= 9 && falta >= 0 && vai(0, 0, 0); }
function daMao(g) { const d = da(dois, g); return { ...g, vitorias: [...g.vitorias], maos: [0, 1, 2, 3].map((j) => d.slice(j * 9, j * 9 + 9)), monte: d.slice(36), lixo: [], vez: (g.pe + 1) % 4, fase: 'compra', oferta: [], pegou: null, giros: 0, levou: null, batida: null }; }
export const nova = (semente = 1, pe = semente % 4) => daMao({ semente: semente >>> 0, n: 0, pe, vitorias: [0, 0, 0, 0] });
export const proxima = (g) => { if (g.fase !== 'fim') throw new Error('proxima() fora de hora'); return daMao({ semente: g.semente, n: g.n + 1, pe: (g.pe + 1) % 4, vitorias: g.vitorias }); };
export function acoes(g, j) {
  if (g.fase === 'oferta') return g.oferta[0] === j ? [{ t: 'bate' }, { t: 'passa' }] : [];
  if (g.vez !== j) return [];
  if (g.fase === 'compra') return [{ t: 'monte' }, ...(g.lixo.length ? [{ t: 'lixo' }] : [])];
  if (g.fase !== 'larga') return [];
  return [...(bate(g.maos[j]) ? [{ t: 'bate' }] : []), ...g.maos[j].filter((c) => c !== g.pegou).map((c) => ({ t: 'larga', c }))]; // não se larga a carta que acabou de pegar do lixo
}
export function aplica(antes, j, a) {
  const l = acoes(antes, j).find((x) => x.t === a.t && x.c === a.c); if (!l) erro(antes, j, a);
  const g = { ...antes, maos: antes.maos.map((m) => [...m]), monte: [...antes.monte], lixo: [...antes.lixo], vitorias: [...antes.vitorias], oferta: [...antes.oferta] }, ev = [];
  const passa = () => { g.vez = (g.vez + 1) % 4; g.fase = 'compra'; };
  if (l.t === 'monte') {
    if (!g.monte.length) { g.monte = embaralha(g.lixo.slice(0, -1), rng((g.semente ^ Math.imul(++g.giros + g.n * 97, 0x85ebca6b)) >>> 0)); g.lixo = g.lixo.slice(-1); ev.push({ t: 'vira' }); }
    const c = g.monte.pop(); g.maos[j].push(c); g.fase = 'larga'; g.pegou = null; ev.push({ t: 'monte', j, c });
  } else if (l.t === 'lixo') { const c = g.lixo.pop(); g.maos[j].push(c); g.pegou = c; g.fase = 'larga'; ev.push({ t: 'lixo', j, c }); }
  else if (l.t === 'larga') {
    g.maos[j] = tira(g.maos[j], [l.c]); g.lixo.push(l.c); g.pegou = null; ev.push({ t: 'larga', j, c: l.c });
    g.oferta = [1, 2, 3].map((k) => (j + k) % 4).filter((q) => bate([...g.maos[q], l.c])); if (g.oferta.length) g.fase = 'oferta'; else passa();
  } else if (l.t === 'passa') { g.oferta.shift(); ev.push({ t: 'passa', j }); if (!g.oferta.length) passa(); }
  else {
    const fora = g.fase === 'oferta'; if (fora) g.maos[j].push(g.lixo.pop());
    const m = arruma(g.maos[j]); g.batida = { j, grupos: m.grupos, fora: m.fora, doLixo: fora }; g.oferta = []; g.vitorias[j]++; g.levou = j; g.fase = g.vitorias[j] >= ALVO ? 'acabou' : 'fim'; ev.push({ t: 'bate', j, doLixo: fora, vitorias: [...g.vitorias] }); if (g.fase === 'acabou') ev.push({ t: 'jogo', d: j });
  }
  return { g, ev };
}
export const quem = (g) => (g.fase === 'oferta' ? g.oferta[0] : ['compra', 'larga'].includes(g.fase) ? g.vez : null);
export const visao = (g, j) => ({ eu: j, fase: g.fase, mao: [...g.maos[j]], lixo: [...g.lixo], pegou: g.vez === j ? g.pegou : null, resta: g.monte.length, acoes: acoes(g, j) });
// quer: quanto a carta do lixo precisa melhorar a mão; distracao: larga qualquer carta solta
const melhorLarga = (mao, vistas, proibida, rnd) => { let m = null; for (const c of mao) { if (c === proibida) continue; const n = arruma(tira(mao, [c]), vistas).nota + rnd() * 0.5; if (!m || n > m.n) m = { n, c }; } return m; };
export function decide(v, { quer = 5, distracao = 0 } = {}, rnd = Math.random) {
  if (v.acoes.some((a) => a.t === 'bate')) return { t: 'bate' };
  const vistas = [...v.mao, ...v.lixo];
  if (v.fase === 'compra') { if (!v.lixo.length) return { t: 'monte' }; const t = v.lixo.at(-1); return { t: melhorLarga([...v.mao, t], vistas, t, rnd).n > arruma(v.mao, vistas).nota + quer ? 'lixo' : 'monte' }; }
  if (rnd() < distracao) { const f = arruma(v.mao, vistas).fora.filter((c) => c !== v.pegou); if (f.length) return { t: 'larga', c: f[Math.floor(rnd() * f.length)] }; }
  return { t: 'larga', c: melhorLarga(v.mao, vistas, v.pegou, rnd).c };
}
export const conserva = (g) => new Set([...g.maos.flat(), ...g.monte, ...g.lixo]).size === 104;
