// As superfícies e as coisas em cima delas. Tudo pixel, tudo por código.
import { Pix, C, hash, largura } from './pix.js';
import { tampinha } from './cartas.js';

// piso de caquinho: cacos de cerâmica vermelha, amarela e preta no rejunte
export function caquinho(p, x0, y0, w, h, L = 11) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const gx = Math.floor(x / L), gy = Math.floor(y / L); let a = 1e9, b = 1e9, k = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const X = gx + i, Y = gy + j, d = Math.hypot(x - (X + 0.15 + hash(X, Y, 1) * 0.7) * L, y - (Y + 0.15 + hash(X, Y, 2) * 0.7) * L);
      if (d < a) { b = a; a = d; k = hash(X, Y, 3); } else if (d < b) b = d;
    }
    p.set(x, y, b - a < 1.3 ? C.sand : k < 0.62 ? C.red : k < 0.76 ? C.red2 : k < 0.91 ? C.yellow2 : C.gray2);
  }
}
// azulejo de quarto de círculo, girado ao acaso
export function azulejo(p, x0, y0, w, h, a = C.cream, b = C.green3, L = 16) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const i = Math.floor((x - x0) / L), j = Math.floor((y - y0) / L), g = Math.floor(hash(i, j, 9) * 4);
    let u = (x - x0) % L, v = (y - y0) % L; const rej = !u || !v;
    if (g & 1) u = L - u; if (g & 2) v = L - v;
    p.set(x, y, rej ? C.cream2 : Math.hypot(u, v) < L * 0.72 ? b : a);
  }
}
export function lata(p, x, y, w, h) { p.rect(x, y, w, h, C.yellow); }
// chita: flores enormes num chão vermelho, em módulo de 72
let _ch;
function chitaTile() {
  if (_ch) return _ch;
  const N = 72, t = new Pix(N, N, C.red);
  const peca = (d, x, y) => { for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) t.blit(d, x + i, y + j); };
  const flor = (r, n, c, c2, m) => { const D = r * 2 + 4, q = new Pix(D, D), o = D / 2; for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + 0.4; q.bola(o + Math.cos(a) * r * 0.58, o + Math.sin(a) * r * 0.58, r * 0.42, r * 0.42, c, c2, 0.45); } q.ell(o, o, r * 0.32, r * 0.32, m); for (let k = 0; k < 6; k++) q.set(o + Math.cos(k) * r * 0.18, o + Math.sin(k * 1.05) * r * 0.18, C.ink); return q.contorno(); };
  const folha = (a, l) => { const q = new Pix(34, 34); for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) { const u = ((x - 17) * Math.cos(a) + (y - 17) * Math.sin(a)) / l, v = (-(x - 17) * Math.sin(a) + (y - 17) * Math.cos(a)) / (l * 0.42); if (Math.abs(v) < 1 - u * u) q.set(x, y, Math.abs(v) < 0.12 ? C.green2 : v < 0 ? C.green3 : C.green); } return q.contorno(); };
  [[4, 26, 0.6], [32, 2, -0.7], [40, 36, 0.9], [8, 48, -0.5], [54, 14, 1.9], [24, 20, 2.4]].forEach(([x, y, a]) => peca(folha(a, 14), x - 8, y - 6));
  peca(flor(19, 6, C.pink, C.white, C.yellow), -4, -2); peca(flor(15, 5, C.yellow, C.yellow3, C.orange), 36, 30);
  peca(flor(9, 5, C.blue3, C.white, C.white), 42, 3); peca(flor(9, 5, C.white, C.white, C.pink2), 10, 42); peca(flor(6, 5, C.orange, C.yellow, C.yellow3), 28, 58); peca(flor(6, 5, C.pink, C.white, C.white), 62, 60);
  return (_ch = t);
}
export function chita(p, x0, y0, w, h) { const t = chitaTile(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.set(x0 + x, y0 + y, t.d[(y % 72) * 72 + (x % 72)]); }
// crochê: pontos brancos em pano azul
export function croche(p, x0, y0, w, h) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x % 24) - 11.5, v = (y % 24) - 11.5, r = Math.hypot(u, v), a = Math.atan2(v, u), k = Math.cos(a * 8); p.set(x0 + x, y0 + y, r < 2 ? C.blue2 : r < 3.4 || (r < 7.5 && k > 0.1) || (r > 8 && r < 9.6) || (r > 10 && r < 12 + k) || (r >= 12 && (x + y) % 3 === 0) ? C.white : C.blue2); } }
// a mesa de concreto da praça, com o tabuleiro de pastilha
export function praca(p, x0, y0, w, h) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = hash(x, y, 5); p.set(x0 + x, y0 + y, n < 0.05 ? C.gray : n > 0.965 ? C.white : C.gray3); }
  const L = Math.floor(Math.min(w, h) / 10), X = x0 + ((w - L * 8) >> 1), Y = y0 + ((h - L * 8) >> 1); p.rect(X - 2, Y - 2, L * 8 + 4, L * 8 + 4, C.gray2);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) p.rect(X + i * L, Y + j * L, L - 1, L - 1, (i + j) % 2 ? C.green2 : C.cream);
}
// engradado de garrafa virado, com a tábua
export function engradado(p, x0, y0, w, h) {
  p.rect(x0, y0, w, h, C.orange2); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x % 22, v = y % 22; if (u > 3 && v > 3) p.set(x0 + x, y0 + y, u === 4 || v === 4 ? C.brown2 : (u + v) % 9 < 1 ? C.brown : C.ink); else if (u === 0 || v === 0) p.set(x0 + x, y0 + y, C.orange); }
}

// ---- coisas ----
export function copo(d = 30) { // copo americano visto de cima, com dois dedos de cerveja
  const p = new Pix(d, d), m = d / 2;
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const u = x + 0.5 - m, v = y + 0.5 - m, r = Math.hypot(u, v), a = Math.atan2(v, u);
    if (r <= m - 0.5) p.set(x, y, r > m - 1.6 ? C.ink : r > m - 3 ? (u + v < 0 ? C.white : C.blue3) : r > m - 5 ? (Math.cos(a * 16) > 0 ? C.gray3 : C.white) : r > m - 6.2 ? C.orange2 : C.yellow2); }
  [[-3, -4, 4], [2, -2, 3.6], [-2, 1, 3], [4, 3, 2]].forEach(([x, y, r]) => p.ell(m + x, m + y, r, r, C.cream)); p.ell(m - 4, m - 5, 1.6, 1.6, C.white);
  return p;
}
export const milho = () => new Pix(8, 8).bola(4, 4, 2.6, 2.8, C.yellow3, C.white).rect(3, 5, 2, 1, C.cream).contorno();
export const feijao = () => new Pix(9, 8).bola(4.5, 4, 3.4, 2.5, C.brown2, C.tan2).set(4, 5, C.cream).contorno(C.ink);
export function garrafa() { // em pé, na prateleira
  return new Pix(12, 34).placa(4, 2, 4, 12, C.orange2, 1).placa(2, 12, 8, 21, C.orange2, 2).rect(3, 14, 1, 17, C.orange).rect(3, 1, 6, 3, C.yellow).rect(2, 18, 8, 8, C.cream).arte(['.#.#.', '#####', '#####', '.###.', '..#..'], 4, 19, C.red).contorno();
}
export function caderneta() {
  const p = new Pix(54, 54).placa(1, 3, 52, 50, C.cream, 1).rect(2, 3, 50, 9, C.blue); for (let i = 5; i < 51; i += 5) p.rect(i, 1, 2, 5, C.gray3); for (let y = 18; y < 52; y += 6) p.rect(2, y, 50, 1, C.blue3);
  p.rect(24, 13, 1, 39, C.red).texto('NOS', 4, 14, C.ink).texto('ELES', 28, 14, C.ink);
  const t = (x, y, n) => { for (let i = 0; i < Math.min(n, 4); i++) p.linha(x + i * 3, y, x + i * 3, y + 6, C.blue2); if (n > 4) p.linha(x - 1, y + 5, x + 11, y + 1, C.red); }; t(6, 25, 5); t(6, 35, 4); t(32, 25, 5); t(32, 35, 5); t(32, 44, 1);
  return p.contorno();
}
export function cartela() { // xícara de café com pires, vista de cima
  const p = new Pix(38, 34).ell(17, 17, 16.5, 16.5, C.ink).ell(17, 17, 15.5, 15.5, C.white).ell(17, 17, 13, 13, C.blue3).ell(17, 17, 12, 12, C.white).placa(26, 13, 10, 8, C.ink, 2).placa(27, 14, 7, 6, C.white, 1).rect(27, 16, 4, 2, C.gray3).ell(17, 17, 10.5, 10.5, C.ink).ell(17, 17, 9.5, 9.5, C.white).ell(17, 17, 8, 8, C.brown2);
  return p.ell(15, 14, 3, 1.6, C.brown).set(20, 20, C.tan2);
}
export function anel(p, x, y, r) { for (let a = 0; a < 6.283; a += 0.02) { if (Math.sin(a * 3 + x) > 0.86) continue; p.set(x + Math.cos(a) * r, y + Math.sin(a) * r, C.yellow2); } }
export function letreiro(s, k, c = C.red, c2 = C.ink, borda = C.cream) {
  const o = { k, gordo: true }, p = new Pix(largura(s, o) + 4 + k, 7 * k + 6 + k);
  p.texto(s, 2 + k, 2 + k, c2, o); p.texto(s, 2, 2, c, o); return borda ? p.contorno(borda) : p;
}
export { tampinha };

// a cena do boteco: parede, prateleira, letreiro, chão e a mesa. Devolve o fundo e onde a mesa começa.
export function boteco(W, H) {
  const p = new Pix(W, H), T = W < 330 && H < 400 ? 88 : Math.round(Math.min(116, Math.max(88, H * 0.36))), cx = W >> 1, som = (s, x, y) => p.sombra(s, x + 2, y + 3).blit(s, x, y);
  p.rect(0, 0, W, 40, C.teal).rect(0, 38, W, 1, C.green2); azulejo(p, 0, 42, W, T - 22); p.rect(0, 39, W, 3, C.green2);
  if (W > 330) for (const lado of [-1, 1]) { // prateleiras
    const n = Math.floor((cx - 108) / 15), x0 = lado < 0 ? cx - 100 - n * 15 : cx + 98;
    for (let i = 0; i < n; i++) if (hash(i, lado + 5) > 0.16) p.blit(garrafa(), x0 + i * 15, 1);
    p.rect(x0 - 4, 35, n * 15 + 6, 4, C.brown).rect(x0 - 4, 38, n * 15 + 6, 2, C.brown2);
  }
  const placa = letreiro('MESA DE LATA', 2); const pw = placa.w + 12;
  som(new Pix(pw, 28).placa(0, 0, pw, 28, C.ink, 3).placa(1, 1, pw - 2, 26, C.yellow, 2).placa(3, 3, pw - 6, 22, C.cream, 2).blit(placa, 6, 3), cx - (pw >> 1), 5);
  caquinho(p, 0, T - 14, W, H - T + 14); p.rect(0, T - 15, W, 2, C.green2);
  // a mesa dobrável, mais larga embaixo
  const a = W * (W < 330 ? 0.02 : 0.1), b = W * (W < 330 ? -0.06 : 0.02), M = (d) => [[a + d, T + d], [W - a - d, T + d], [W - b - d, H + 9], [b + d, H + 9]];
  p.poly(M(0).map(([x, y]) => [x + 5, y + 6]), C.red2); p.poly(M(-1), C.ink).poly(M(0), C.yellow3).poly(M(2), C.yellow2).poly(M(4), C.yellow);
  // a marca pintada no tampo
  const my = T + Math.round((H - T) * 0.42), rx = Math.min(W * 0.34, 104), ry = 40;
  p.ell(cx, my, rx + 3, ry + 3, C.red).ell(cx, my, rx + 1, ry + 1, C.yellow).ell(cx, my, rx - 1, ry - 1, C.red);
  const l1 = letreiro('SETE COPAS', W < 330 ? 1 : 2, C.cream, C.red2, 0); p.blit(l1, cx - (l1.w >> 1), my - 10); p.texto('CERVEJA', cx - 20, my - 23, C.yellow).texto('GELADA', cx - 17, my + 14, C.yellow);
  // riscos e marcas de copo
  for (let i = 0; i < W / 9; i++) { const x = hash(i, 1, 8) * W, y = T + 8 + hash(i, 2, 8) * (H - T - 12), l = 3 + hash(i, 3, 8) * 9; for (let k = 0; k < l; k++) if (p.get(x + k, y + k * 0.4) === C.yellow || p.get(x + k, y + k * 0.4) === C.red) p.set(x + k, y + k * 0.4, hash(i, 4) < 0.5 ? C.yellow2 : C.yellow3); }
  anel(p, W * 0.24, H - 34, 14);
  if (W > 330) { som(copo(), W * 0.17 | 0, T + 12); som(tampinha(C.red, C.cream), W * 0.27 | 0, T + 20); som(tampinha(C.blue, C.yellow), W * 0.245 | 0, T + 44); som(copo(), W * 0.845 | 0, T + 84); }
  else som(tampinha(C.blue, C.yellow), 12, T + 10);
  return { p, T };
}
