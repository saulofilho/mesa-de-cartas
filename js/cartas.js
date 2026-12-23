// O baralho: cartas de 42 x 60. Um índice só, grande, no canto; as figuras são bichos em campo de cor cheia.
import { Pix, C, largura } from './pix.js';
import { bicho, FIGURA } from './bichos.js';

export const LC = 42, AC = 60;
export const NAIPES = ['espadas', 'copas', 'ouros', 'paus'];
export const ROTULO = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const PIP = [
  ['...#...', '..###..', '.#####.', '#######', '#######', '##.#.##', '..###..'],
  ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
  ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  ['..###..', '.#####.', '..###..', '#######', '#######', '##.#.##', '..###..'],
];
const TINTA = [C.ink, C.red, C.red, C.ink];
const CAMPO = [C.blue, C.pink, C.yellow, C.green];
const coracao = (u, v) => { const x = u * 1.16, y = -v * 1.12 + 0.12; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0; };
// naipe grande, w x w, com sombra chapada à direita
export function naipao(s, w, c, c2) {
  const p = new Pix(w, w), pe = (u, v) => v > 0.1 && Math.abs(u) < 0.1 + Math.max(0, v - 0.45) * 0.6;
  const f = [
    (u, v) => coracao(u, -v * 1.12 - 0.12) && v < 0.62 || pe(u, v),
    (u, v) => coracao(u, v),
    (u, v) => Math.abs(u) * 1.2 + Math.abs(v) <= 1,
    (u, v) => Math.hypot(u, v + 0.52) < 0.46 || Math.hypot(u + 0.52, v - 0.18) < 0.46 || Math.hypot(u - 0.52, v - 0.18) < 0.46 || (Math.abs(u) < 0.3 && Math.abs(v) < 0.3) || pe(u, v),
  ][s];
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const u = ((x + 0.5) / w) * 2 - 1, v = ((y + 0.5) / w) * 2 - 1;
    if (f(u, v)) p.set(x, y, c2 && (!f(u + 0.2, v + 0.16)) ? c2 : c);
  }
  return p;
}
const base = (c) => new Pix(LC, AC).placa(0, 0, LC, AC, C.ink, 2).placa(1, 1, LC - 2, AC - 2, c, 1);
function indice(p, r, s) {
  const t = TINTA[s];
  if (r === 10) p.rect(3, 4, 2, 9, t).letra('O', 6, 4, t, { alto: true });
  else p.letra(String(ROTULO[r] || r), 3, 4, t, { alto: true, gordo: true });
  p.arte(PIP[s], 3, 15, t);
}
const X = [13, 22, 31], Y = (n, i) => Math.round(5 + (i * 43) / (n - 1));
const ARRANJO = {
  2: [[1, 0, 2], [1, 1, 2]], 3: [[1, 0, 3], [1, 1, 3], [1, 2, 3]], 4: [[0, 0, 2], [2, 0, 2], [0, 1, 2], [2, 1, 2]],
  5: [[0, 0, 2], [2, 0, 2], [0, 1, 2], [2, 1, 2], [1, 1, 3]], 6: [0, 1, 2].flatMap((i) => [[0, i, 3], [2, i, 3]]),
  7: [...[0, 1, 2].flatMap((i) => [[0, i, 3], [2, i, 3]]), [1, 1, 5]], 8: [...[0, 1, 2].flatMap((i) => [[0, i, 3], [2, i, 3]]), [1, 1, 5], [1, 3, 5]],
  9: [...[0, 1, 2, 3].flatMap((i) => [[0, i, 4], [2, i, 4]]), [1, 1, 3]], 10: [...[0, 1, 2, 3].flatMap((i) => [[0, i, 4], [2, i, 4]]), [1, 1, 7], [1, 5, 7]],
};
// as quatro cartas de respeito do truco mineiro ganham desenho próprio
const ESPECIAL = {
  '4-3'(p) { p.poly([[27, 3], [14, 31], [22, 31], [15, 56], [37, 24], [27, 24], [35, 3]], C.yellow).poly([[35, 3], [27, 24], [37, 24], [15, 56], [32, 24], [24, 24]], C.yellow2); [[11, 27], [27, 5], [12, 45], [29, 40]].forEach(([x, y]) => p.blit(new Pix(9, 9).arte(PIP[3], 1, 1, C.ink).contorno(C.cream), x, y)); },
  '7-1'(p) { p.blit(naipao(1, 29, C.red, C.red2), 11, 20); [[12, 6], [21, 3], [30, 6]].forEach(([x, y]) => p.arte(PIP[1], x, y, C.pink)); [[11, 48], [21, 50], [31, 48]].forEach(([x, y]) => p.arte(PIP[1], x, y, C.pink)); p.rect(16, 25, 4, 3, C.pink).rect(15, 27, 2, 3, C.pink); },
  '1-0'(p) { p.linha(25, 3, 25, 56, C.gray3); p.blit(naipao(0, 31, C.ink, C.gray2), 9, 13); p.poly([[23, 4], [27, 4], [27, 34], [25, 39], [23, 34]], C.gray3).rect(25, 4, 2, 30, C.white).rect(18, 34, 14, 3, C.yellow).rect(23, 37, 4, 9, C.red).ell(25, 48, 2.6, 2.6, C.yellow); },
  '7-2'(p) { p.blit(naipao(2, 27, C.red, C.red2), 12, 14); [[13, 5], [30, 5], [13, 47], [30, 47], [21, 2], [21, 50]].forEach(([x, y]) => p.arte(PIP[2], x, y, C.orange)); p.placa(17, 26, 18, 4, C.cream, 1).rect(31, 26, 4, 4, C.orange).rect(34, 27, 1, 2, C.yellow3).linha(35, 23, 36, 20, C.gray).linha(36, 20, 34, 16, C.gray); },
};
const cache = new Map();
export function carta(r, s) {
  const k = `${r}-${s}`;
  if (cache.has(k)) return cache.get(k);
  let p;
  if (r > 10) {
    p = base(CAMPO[s]);
    const n = new Pix(LC, AC).blit(naipao(s, 38, [C.blue2, C.pink2, C.yellow2, C.green2][s]), 8, 1);
    for (let y = 2; y < AC - 2; y++) for (let x = 2; x < LC - 2; x++) if (n.get(x, y)) p.set(x, y, n.get(x, y));
    const b = bicho(FIGURA[s][r - 11]);
    for (let y = 0; y < 47; y++) for (let x = 0; x < 42; x++) { const c = b.get(x, y); if (c && x + 1 < LC - 1 && x > 0) p.set(x, y + 13 - 1, c); }
    p.rect(1, AC - 2, LC - 2, 1, b.get(20, 46)); 
    p.placa(1, 1, 11, 23, C.ink, 1).rect(1, 1, 10, 22, C.cream).set(1, 1, C.ink);
    p.placa(0, 0, 1, 1, 0, 0);
    // refaz a borda por cima do bicho
    const q = base(0); for (let i = 0; i < q.d.length; i++) { const x = i % LC, y = (i / LC) | 0, a = Math.min(x, LC - 1 - x), e = Math.min(y, AC - 1 - y); if (a + e < 2) p.d[i] = 0; else if (a === 0 || e === 0 || a + e < 3) p.d[i] = C.ink; }
    indice(p, r, s);
  } else {
    p = base(C.cream);
    if (ESPECIAL[k]) ESPECIAL[k](p);
    else if (r === 1) p.blit(naipao(s, 27, TINTA[s], s === 3 ? C.gray2 : C.red2), 12, 19);
    else ARRANJO[r].forEach(([c, i, n]) => p.arte(PIP[s], X[c], Y(n, i), TINTA[s]));
    indice(p, r, s);
    p.rect(2, AC - 2, LC - 4, 1, C.cream2).rect(LC - 2, 2, 1, AC - 4, C.cream2);
  }
  cache.set(k, p);
  return p;
}
// o verso: engradado de cerveja em losangos e a tampinha no meio
let _v;
export function verso() {
  if (_v) return _v;
  const p = base(C.cream);
  p.rect(3, 3, 36, 54, C.red);
  for (let y = 4; y < 56; y++) for (let x = 4; x < 38; x++) { const a = (x + y) % 8, b = (x - y + 64) % 8; if (a === 0 || b === 0) p.set(x, y, C.red2); if (a === 4 && b === 4) p.set(x, y, C.yellow); }
  p.blit(tampinha(C.yellow, C.red), 11, 20);
  return (_v = p);
}
// a tampinha de garrafa vista de cima
export function tampinha(c, c2, d = 20) {
  const p = new Pix(d, d), m = d / 2;
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
    const u = x + 0.5 - m, v = y + 0.5 - m, a = Math.atan2(v, u), r = Math.hypot(u, v), z = m - 1 + 0.9 * Math.sign(Math.cos(a * 14));
    if (r > z) continue;
    p.set(x, y, r > m - 1.6 ? C.ink : r > m - 3.4 ? (u + v < 0 ? C.white : C.gray) : c);
  }
  p.arte(PIP[1], Math.round(m - 3.5), Math.round(m - 3), c2);
  return p;
}
export const pip = (s) => PIP[s];
