// Os três lugares novos: a praça da escopa, os fundos do bar do pife e a sala da avó do buraco.
import { Pix, C, hash } from './pix.js';
import { praca, croche, engradado, garrafa, cartela, copo } from './mesas.js';
const por = (p, s, x, y) => p.sombra(s, x + 2, y + 3).blit(s, x, y);
function tampo(p, W, H, T, larg, borda, pinta) { // o tampo em perspectiva, com o pano ou a tábua por dentro
  const a = W * (larg ? 0.02 : 0.08), b = W * (larg ? -0.06 : 0.01), M = (d) => [[a + d, T + d], [W - a - d, T + d], [W - b - d, H + 9], [b + d, H + 9]], q = new Pix(W, H), m = new Pix(W, H).poly(M(3), C.ink);
  p.poly(M(-1), C.ink).poly(M(0), borda); pinta(q); m.d.forEach((c, i) => { if (c) p.d[i] = q.d[i]; });
}
const PAREDE = {
  praca(p, W, T) {
    p.rect(0, 0, W, T, C.blue3); for (let i = 0; i < W / 60; i++) { const x = hash(i, 3) * W, y = 20 + hash(i, 4) * 12; p.ell(x, y, 13, 4, C.white).ell(x + 7, y - 3, 7, 4, C.white); }
    for (let i = -1; i < W / 34 + 1; i++) { const x = i * 34 + hash(i + 9, 5) * 16, r = 15 + hash(i + 9, 6) * 7, y = T - 26; p.rect(x - 2, y, 5, 30, C.brown2).bola(x, y - 4, r, r * 0.8, C.green, C.green3); for (let k = 0; k < 5; k++) p.rect(x - r / 2 + hash(i, k) * r, y - 10 + hash(k, i + 3) * 12, 2, 1, C.green3); }
    p.rect(0, T - 12, W, 14, C.green3).rect(0, T - 12, W, 1, C.green); for (let i = 0; i < W / 3; i++) p.rect(i * 3 + hash(i, 1) * 3, T - 10 + hash(i, 2) * 8, 1, 2, C.green);
  },
  bar(p, W, T) {
    p.rect(0, 0, W, T, C.tan); for (let y = 0; y < T / 8; y++) for (let x = -1; x < W / 18 + 1; x++) { const k = hash(x, y, 7); p.rect(x * 18 + (y % 2) * 9, y * 8, 17, 7, k < 0.7 ? C.orange2 : k < 0.88 ? C.brown : C.tan2).rect(x * 18 + (y % 2) * 9, y * 8, 17, 1, C.orange); }
    for (const x of W > 330 ? [6, W - 72] : []) { engradado(p, x, T - 24, 66, 26); for (let i = 0; i < 5; i++) if (hash(i, x) > 0.2) p.blit(garrafa(), x + 3 + i * 13, T - 46); p.rect(x, T - 24, 66, 3, C.orange); }
  },
  sala(p, W, T) {
    p.rect(0, 0, W, T, C.pink); for (let x = 0; x < W; x += 16) p.rect(x, 0, 7, T, C.cream); for (let y = 0; y < T / 14; y++) for (let x = 0; x < W / 16 + 1; x++) { const a = x * 16 + 3, b = y * 14 + (x % 2) * 7; p.rect(a - 1, b, 3, 1, C.pink2).rect(a, b - 1, 1, 3, C.pink2).set(a, b, C.yellow).set(a + 1, b + 2, C.green); }
    p.rect(0, T - 14, W, 16, C.brown).rect(0, T - 14, W, 2, C.tan2);
  },
};
export const TAMPO = {
  praca: [C.gray2, (q, W, H, T) => { praca(q, 0, T, W, H - T); }],
  bar: [C.brown2, (q, W, H, T) => { for (let y = T; y < H; y++) for (let x = 0; x < W; x++) { const k = Math.floor((y - T) / 22), v = hash(Math.floor((x + k * 37) / 9), y, 3); q.set(x, y, (y - T) % 22 === 0 ? C.brown2 : v < 0.08 ? C.brown : v < 0.2 ? C.tan2 : C.tan); } for (let k = 0; k < (H - T) / 22; k++) for (const x of [W * 0.12, W * 0.88]) q.ell(x, T + k * 22 + 11, 1.5, 1.5, C.gray2); }],
  sala: [C.white, (q, W, H, T) => { croche(q, 0, T, W, H - T); const m = W < 330 ? 9 : 15, a = W * (W < 330 ? 0.02 : 0.08); q.poly([[a + m, T + 10], [W - a - m, T + 10], [W + (W < 330 ? 4 : -m), H], [W < 330 ? -4 : m, H]], C.white).poly([[a + m + 2, T + 12], [W - a - m - 2, T + 12], [W + (W < 330 ? 2 : -m - 2), H], [W < 330 ? -2 : m + 2, H]], C.blue); }],
};
export function cenario(nome, W, H, T) {
  const p = new Pix(W, H), larg = W < 330, [borda, f] = TAMPO[nome]; PAREDE[nome](p, W, T); if (nome === 'praca') p.rect(0, T, W, H - T, C.green3); else if (nome === 'bar') p.rect(0, T, W, H - T, C.gray2); else p.rect(0, T, W, H - T, C.brown2);
  tampo(p, W, H, T, larg, borda, (q) => f(q, W, H, T)); if (!larg && nome === 'bar') por(p, copo(), W * 0.14 | 0, T + 12); if (!larg && nome === 'praca') por(p, cartela(), W * 0.13 | 0, T + 12);
  return p;
}
