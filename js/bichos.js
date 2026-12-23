// Os doze bichos: bustos de 40 x 46, desenhados por código. A luz vem de cima, da esquerda.
import { Pix, C } from './pix.js';

const olho = (p, x, y, c = C.ink) => p.rect(x, y, 2, 3, c).set(x, y, C.white);
const olhao = (p, x, y, r, iris = C.white) => p.ell(x, y, r, r, iris).ell(x + 0.5, y + 0.5, r * 0.55, r * 0.55, C.ink).set(x - 1, y - 1, C.white);
const corpo = (p, c, luz) => p.bola(20, 49, 16, 15, c, luz, 0.62);
const listras = (p, a, b) => { corpo(p, a); for (let y = 34; y < 46; y++) for (let x = 0; x < 40; x++) if (p.get(x, y) && (y - 34) % 6 < 3) p.set(x, y, b); };
const gola = (p, c) => p.poly([[13, 36], [20, 42], [27, 36], [29, 40], [20, 46], [11, 40]], c);
const flor = (p, x, y, c, m = C.yellow) => { [[0, -2.5], [2.5, 0], [0, 2.5], [-2.5, 0]].forEach(([a, b]) => p.ell(x + a, y + b, 2, 2, c)); p.ell(x, y, 1.4, 1.4, m); };
const coroa = (p, x, y) => { p.poly([[x - 7, y], [x - 8, y - 7], [x - 4, y - 3], [x, y - 8], [x + 4, y - 3], [x + 8, y - 7], [x + 7, y]], C.yellow); p.rect(x - 7, y - 1, 14, 2, C.yellow2).set(x, y - 1, C.red); p.rect(x - 1, y - 1, 2, 1, C.red); };
const palha = (p, x, y, faixa) => { p.ell(x, y, 15, 3.4, C.yellow2).ell(x, y - 0.8, 15, 2.8, C.yellow3); p.placa(x - 7, y - 9, 14, 9, C.yellow3, 2).rect(x + 4, y - 7, 3, 7, C.yellow2).rect(x - 7, y - 3, 14, 2, faixa); };
const bone = (p, x, y, c, s) => { p.ell(x, y, 9, 7, c); p.rect(x - 9, y + 1, 18, 7, 0); p.placa(x - 9, y, 25, 3, s, 1); p.rect(x - 1, y - 7, 2, 1, s); };

const D = {
  caramelo(p, g) { // valete de copas: o vira-lata
    corpo(p, C.tan, C.sand); p.ell(20, 46, 6, 8, C.sand);
    p.poly([[13, 35], [27, 35], [28, 39], [20, 45], [12, 39]], C.red).rect(15, 37, 2, 2, C.white).rect(20, 39, 2, 2, C.white).rect(24, 37, 2, 2, C.white);
    if (g === 'orelhas') p.poly([[9, 17], [1, 1], [6, -4], [17, 9]], C.tan2).poly([[31, 17], [39, 1], [34, -4], [23, 9]], C.brown).poly([[10, 12], [5, 1], [14, 9]], C.pink).poly([[30, 12], [35, 1], [26, 9]], C.pink2);
    else p.poly([[8, 9], [4, 13], [3, 25], [8, 27], [13, 15]], C.tan2).poly([[32, 9], [36, 13], [37, 25], [32, 27], [27, 15]], C.brown);
    p.bola(20, 19, 12, 12, C.tan, C.sand); p.poly([[18, 8], [22, 8], [23, 20], [17, 20]], C.sand);
    p.bola(20, 26, 8, 7, C.sand, 0, 0.7); p.placa(16, 20, 8, 5, C.ink, 1).rect(17, 21, 2, 1, C.gray);
    olho(p, 12, 16); if (g === 'pisca') p.linha(24, 17, 26, 18, C.ink).linha(26, 18, 29, 17, C.ink).linha(24, 14, 28, 13, C.tan2); else olho(p, 26, 16);
    p.linha(20, 25, 20, 28, C.ink).linha(16, 28, 24, 28, C.ink);
    if (!g || g === 'lingua') { const l = g ? 9 : 6; p.placa(18, 29, 5, l, C.pink, 1).rect(20, 29, 1, l - 2, C.pink2); }
    if (g === 'bochecha') p.bola(31, 26, 6.5, 6, C.sand, C.cream).linha(26, 23, 25, 28, C.tan2);
  },
  arara(p) { // dama de copas
    corpo(p, C.red); p.poly([[4, 46], [5, 36], [12, 40], [13, 46]], C.blue).poly([[36, 46], [35, 36], [28, 40], [27, 46]], C.blue).rect(5, 38, 7, 2, C.yellow).rect(28, 38, 7, 2, C.yellow);
    p.bola(20, 20, 13, 14, C.red, C.orange); p.ell(12.5, 20, 6, 6.5, C.white).ell(27.5, 20, 6, 6.5, C.white);
    [18, 21, 24].forEach((y) => p.rect(8, y, 3, 1, C.red).rect(29, y, 3, 1, C.red));
    olhao(p, 13, 18, 2.6, C.yellow3); olhao(p, 27, 18, 2.6, C.yellow3);
    p.poly([[14, 18], [17, 14], [23, 14], [26, 18], [25, 26], [21, 33], [19, 33], [15, 26]], C.sand).poly([[22, 15], [26, 18], [25, 26], [21, 33], [21, 24]], C.cream2).poly([[17, 28], [23, 28], [21, 35], [19, 35]], C.ink);
    flor(p, 29, 8, C.pink); 
  },
  galo(p) { // rei de copas
    corpo(p, C.orange, C.yellow); p.poly([[8, 46], [11, 30], [29, 30], [32, 46], [27, 42], [24, 46], [20, 42], [16, 46], [13, 42]], C.yellow);
    [[13, 11], [18, 8], [24, 8], [29, 12]].forEach(([x, y]) => p.bola(x, y, 4, 6, C.red));
    p.bola(20, 21, 11, 11, C.cream, C.white); olhao(p, 14, 18, 2.7, C.yellow3); olhao(p, 26, 18, 2.7, C.yellow3);
    p.poly([[14, 22], [20, 19], [26, 22], [20, 29]], C.orange).poly([[14, 23], [26, 23], [20, 30]], C.orange2);
    p.bola(17, 33, 3, 5, C.red).bola(23, 33, 3, 5, C.red);
  },
  tatu(p) { // valete de paus
    corpo(p, C.gray); [32, 36, 40, 44].forEach((y) => { for (let x = 0; x < 40; x++) if (p.get(x, y)) p.set(x, y, C.gray2); });
    p.poly([[9, 17], [5, 2], [11, 1], [15, 13]], C.gray).poly([[31, 17], [35, 2], [29, 1], [25, 13]], C.gray2).poly([[9, 13], [7, 4], [10, 4], [12, 12]], C.pink);
    p.bola(20, 20, 12, 11, C.gray, C.gray3); [[14, 12], [20, 11], [26, 12], [17, 15], [23, 15]].forEach(([x, y]) => p.placa(x - 2, y - 1, 5, 3, C.gray3, 1).set(x, y, C.gray));
    p.poly([[13, 22], [27, 22], [23, 35], [17, 35]], C.sand).poly([[22, 22], [27, 22], [23, 35], [21, 35]], C.tan).placa(17, 32, 6, 4, C.pink2, 1);
    olho(p, 12, 19); olho(p, 26, 19); gola(p, C.green);
  },
  capivara(p) { // dama de paus
    corpo(p, C.brown); p.ell(10, 10, 3.5, 3.5, C.brown2).ell(30, 10, 3.5, 3.5, C.brown2);
    p.placa(8, 8, 24, 27, C.tan2, 5).placa(8, 8, 24, 27, C.tan2, 5); p.poly([[27, 8], [32, 13], [32, 30], [27, 35], [28, 20]], C.brown).poly([[12, 9], [20, 8], [13, 16], [9, 18], [9, 13]], C.tan);
    p.placa(11, 22, 18, 13, C.brown, 3).placa(12, 22, 13, 7, C.tan2, 2); p.rect(15, 25, 3, 2, C.ink).rect(22, 25, 3, 2, C.ink).linha(20, 28, 20, 31, C.ink).linha(16, 32, 24, 32, C.ink);
    p.rect(11, 17, 4, 2, C.ink).rect(25, 17, 4, 2, C.ink); // olhos de quem não tem pressa
    p.bola(20, 5, 4.4, 4.4, C.orange, C.yellow).poly([[20, 1], [25, -1], [23, 2]], C.green);
    [10, 14, 18, 22, 26, 30].forEach((x, i) => p.ell(x, 39 + (i > 0 && i < 5 ? 1 + (i > 1 && i < 4) : 0), 1.7, 1.7, C.yellow));
  },
  onca(p) { // rei de paus
    corpo(p, C.yellow, C.yellow3); p.bola(9, 12, 4.5, 4.5, C.yellow).ell(9, 12, 2, 2, C.ink).bola(31, 12, 4.5, 4.5, C.yellow).ell(31, 12, 2, 2, C.ink);
    p.bola(20, 22, 13.5, 12, C.yellow, C.yellow3);
    [[10, 24], [30, 24], [11, 29], [29, 29], [15, 13], [25, 13], [20, 15], [8, 19], [32, 19], [9, 40], [15, 43], [25, 42], [31, 40], [20, 39]].forEach(([x, y], i) => { p.ell(x, y, 1.9, 1.6, C.brown2); if (i % 2) p.set(x, y, C.orange); });
    p.ell(16.5, 28, 5, 4.4, C.cream).ell(23.5, 28, 5, 4.4, C.cream); p.placa(17, 22, 6, 4, C.pink2, 1).rect(18, 25, 4, 1, C.pink2).linha(20, 26, 20, 29, C.ink).linha(17, 31, 19, 30, C.ink).linha(21, 30, 23, 31, C.ink);
    p.placa(12, 18, 5, 4, C.green3, 1).rect(14, 18, 2, 4, C.ink).placa(23, 18, 5, 4, C.green3, 1).rect(24, 18, 2, 4, C.ink); p.rect(17, 31, 1, 3, C.white).rect(22, 31, 1, 3, C.white);
    coroa(p, 20, 10);
  },
  gato(p) { // valete de espadas
    listras(p, C.cream, C.red); p.poly([[8, 20], [7, 4], [17, 11]], C.gray2).poly([[32, 20], [33, 4], [23, 11]], C.gray2).poly([[10, 13], [9, 8], [14, 11]], C.pink).poly([[30, 13], [31, 8], [26, 11]], C.pink2);
    p.bola(20, 22, 13, 11.5, C.gray2, C.gray); p.placa(10, 18, 7, 6, C.yellow, 1).rect(13, 18, 2, 6, C.ink).placa(23, 18, 7, 6, C.yellow, 1).rect(25, 18, 2, 6, C.ink);
    p.rect(10, 17, 7, 2, C.gray2).rect(23, 17, 7, 2, C.gray2); p.rect(19, 25, 3, 2, C.pink).linha(20, 27, 18, 29, C.pink2).linha(20, 27, 23, 28, C.pink2);
    p.linha(3, 24, 10, 25, C.gray3).linha(3, 28, 10, 27, C.gray3).linha(37, 24, 30, 25, C.gray3).linha(37, 28, 30, 27, C.gray3);
  },
  coruja(p, g) { // dama de espadas
    corpo(p, C.brown); [[14, 41], [20, 40], [26, 41], [17, 44], [23, 44]].forEach(([x, y]) => p.poly([[x - 2, y - 1], [x + 3, y - 1], [x, y + 3]], C.sand));
    { const o = g === 'orelhas' ? -5 : 3; p.poly([[7, 18], [5, o], [17, 9]], C.brown).poly([[33, 18], [35, o], [23, 9]], C.brown2); } p.bola(20, 21, 14, 13, C.brown, C.tan2);
    p.bola(13.5, 20, 7, 7, C.sand).bola(26.5, 20, 7, 7, C.sand); olhao(p, 14, 20, 4.8, C.orange); if (g === 'pisca') p.linha(22, 20, 25, 22, C.ink).linha(25, 22, 30, 20, C.ink).linha(22, 21, 25, 23, C.ink).linha(25, 23, 30, 21, C.ink); else olhao(p, 26, 20, 4.8, C.orange);
    if (g === 'lingua') p.placa(18, 28, 5, 8, C.pink, 1).rect(20, 29, 1, 5, C.pink2);
    if (g === 'bochecha') p.bola(33, 27, 6, 6, C.sand, C.cream);
    p.poly([[17, 23], [23, 23], [20, 31]], C.yellow).poly([[20, 23], [23, 23], [20, 31]], C.yellow2);
    [11, 14, 17, 20, 23, 26, 29].forEach((x, i) => p.ell(x, 35 + [0, 1, 2, 2.4, 2, 1, 0][i], 1.5, 1.5, C.white));
  },
  jacare(p, g) { // rei de espadas
    corpo(p, C.white); p.poly([[15, 34], [25, 34], [20, 46]], C.red).poly([[4, 46], [6, 36], [14, 34], [17, 46]], C.gray3).poly([[36, 46], [34, 36], [26, 34], [23, 46]], C.gray3);
    p.bola(12, 15, 5.5, 5.5, C.green, C.green3).bola(28, 15, 5.5, 5.5, C.green, C.green3); p.bola(20, 20, 11, 8, C.green);
    p.bola(20, 28, 14, 8.5, C.green, C.green3, 0.62); p.rect(15, 23, 2, 2, C.green2).rect(23, 23, 2, 2, C.green2);
    p.linha(7, 29, 12, 31, C.ink).linha(12, 31, 28, 31, C.ink).linha(28, 31, 33, 29, C.ink); [10, 14, 18, 22, 26, 30].forEach((x, i) => p.poly([[x - 2, 31], [x + 2, 31], [x, 35]], C.white)); p.rect(21, 31, 3, 3, C.yellow);
    olhao(p, 12, 15, 3.2, C.yellow3); if (g === 'pisca') p.linha(25, 15, 28, 17, C.ink).linha(28, 17, 32, 15, C.ink); else olhao(p, 28, 15, 3.2, C.yellow3); p.rect(8, 11, 9, 3, C.green).rect(24, 11, 9, 3, C.green);
    if (g === 'lingua') p.placa(24, 32, 6, 9, C.pink, 1).rect(27, 33, 1, 6, C.pink2);
    if (g === 'bochecha') p.bola(35, 26, 5.5, 6, C.green, C.green3);
    if (g === 'orelhas') p.oy -= 6; // jacaré não tem orelha: levanta o chapéu
    p.ell(20, 10, 16, 3, C.cream2).ell(20, 9.3, 16, 2.5, C.cream).placa(11, 1, 18, 9, C.cream, 2).rect(25, 3, 3, 6, C.cream2).rect(11, 6, 18, 3, C.ink);
  },
  mico(p) { // valete de ouros
    corpo(p, C.orange, C.yellow); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; p.poly([[20 + Math.cos(a - 0.25) * 11, 20 + Math.sin(a - 0.25) * 11], [20 + Math.cos(a) * 17.5, 20 + Math.sin(a) * 16.5], [20 + Math.cos(a + 0.25) * 11, 20 + Math.sin(a + 0.25) * 11]], a > 0 && a < 2.4 ? C.orange2 : C.orange); }
    p.bola(20, 20, 13.5, 13, C.orange, C.yellow); p.ell(20, 22, 8, 8.5, C.brown).ell(16, 19, 3.6, 3.6, C.tan).ell(24, 19, 3.6, 3.6, C.tan); olho(p, 15, 18); olho(p, 24, 18);
    p.rect(18, 23, 1, 2, C.ink).rect(21, 23, 1, 2, C.ink).placa(16, 26, 8, 3, C.white, 1).linha(17, 27, 22, 27, C.gray3);
  },
  preguica(p) { // dama de ouros
    corpo(p, C.tan2, C.tan); p.bola(20, 21, 14, 13, C.tan2, C.tan); p.ell(20, 22, 11, 9.5, C.sand);
    p.poly([[9, 19], [17, 19], [17, 23], [8, 26]], C.brown2).poly([[31, 19], [23, 19], [23, 23], [32, 26]], C.brown2); p.rect(13, 20, 3, 2, C.white).set(15, 21, C.ink).rect(24, 20, 3, 2, C.white).set(26, 21, C.ink);
    p.placa(17, 23, 6, 4, C.ink, 1).linha(14, 28, 16, 30, C.ink).linha(16, 30, 24, 30, C.ink).linha(24, 30, 26, 28, C.ink);
    p.poly([[9, 11], [13, 6], [16, 11], [20, 5], [24, 11], [28, 6], [31, 12]], C.tan2); flor(p, 10, 10, C.red); flor(p, 16, 7, C.blue3, C.white);
  },
  tucano(p) { // rei de ouros
    corpo(p, C.ink); p.bola(17, 38, 9, 8, C.white, 0, 0.7); p.bola(17, 20, 11.5, 12, C.gray2, C.gray); p.bola(16, 26, 8, 8, C.white, 0, 0.75);
    p.ell(15, 18, 5, 5, C.orange); olhao(p, 15, 18, 3, C.blue3);
    p.poly([[18, 15], [24, 10], [32, 10], [38, 15], [39, 24], [36, 30], [34, 24], [28, 23], [19, 24]], C.yellow).poly([[19, 21], [28, 20], [35, 21], [39, 24], [36, 30], [34, 25], [28, 24], [19, 25]], C.orange).poly([[36, 18], [39, 20], [39, 25], [36, 31], [35, 25]], C.ink);
    coroa(p, 16, 9);
  },
};
export const BICHOS = Object.keys(D);
// figura[naipe][valete, dama, rei]; naipes: ♠ ♥ ♦ ♣
export const FIGURA = [['gato', 'coruja', 'jacare'], ['caramelo', 'arara', 'galo'], ['mico', 'preguica', 'tucano'], ['tatu', 'capivara', 'onca']];
export const NOME = { caramelo: 'Caramelo', arara: 'Arara', galo: 'Galo', tatu: 'Tatu', capivara: 'Capivara', onca: 'Onça', gato: 'Gato', coruja: 'Coruja', jacare: 'Jacaré', mico: 'Mico-leão', preguica: 'Preguiça', tucano: 'Tucano' };
const cache = {};
export function bicho(n) {
  if (!cache[n]) { const a = new Pix(40, 46); D[n](a); cache[n] = new Pix(42, 47).blit(a, 1, 1).contorno(); }
  return cache[n];
}
// o bicho sentado à mesa: 42 x 55, com folga em cima para o gesto. gesto: null, 'quieto', 'pisca', 'orelhas', 'bochecha', 'lingua'
export const GESTOS = ['bochecha', 'orelhas', 'lingua', 'pisca']; // por naipe da manilha: ♠ ♥ ♦ ♣
const sentados = {};
export function sentado(n, gesto = 'quieto') {
  const k = `${n}-${gesto}`;
  if (!sentados[k]) { const a = new Pix(40, 54); a.oy = 8; D[n](a, gesto); a.oy = 0; sentados[k] = new Pix(42, 55).blit(a, 1, 1).contorno(); }
  return sentados[k];
}
