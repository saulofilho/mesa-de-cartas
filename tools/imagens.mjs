// ícones e imagem de compartilhar, desenhados com as peças do jogo: node tools/imagens.mjs
import { Pix, C } from '../js/pix.js';
import { sentado } from '../js/bichos.js';
import { carta, tampinha } from '../js/cartas.js';
import { azulejo, caquinho, letreiro, copo, cartela } from '../js/mesas.js';
import { png } from './png.mjs';
const M = new URL('../media/', import.meta.url).pathname, por = (p, s, x, y, d = 2) => p.sombra(s, x + d, y + d + 1).blit(s, x, y);

// ícone: a tampinha do baralho em cima da lata
const base = (n, d) => { const p = new Pix(n, n, C.yellow), o = (n - d) >> 1; return por(p, tampinha(C.red, C.cream, d), o, o, 1); };
png(base(32, 28), `${M}icone-32.png`); png(base(30, 24).escala(6), `${M}icone-180.png`); png(base(32, 26).escala(6), `${M}icone-192.png`); png(base(32, 24).escala(16), `${M}icone-512.png`);

// cartão de 1200 x 628
const W = 300, H = 157, p = new Pix(W, H, C.teal), t = letreiro('MESA DE LATA', 3), T = 98;
azulejo(p, 0, 42, W, 40); p.rect(0, 39, W, 3, C.green2); caquinho(p, 0, 82, W, H - 82); p.rect(0, 81, W, 2, C.green2);
por(p, new Pix(t.w + 14, 36).placa(0, 0, t.w + 14, 36, C.ink, 3).placa(1, 1, t.w + 12, 34, C.yellow, 2).placa(3, 3, t.w + 8, 30, C.cream, 2).blit(t, 7, 3), (W - t.w - 14) >> 1, 4);
[['jacare', 'quieto', 34], ['caramelo', 'orelhas', 129], ['coruja', 'quieto', 224]].forEach(([n, g, x]) => p.blit(sentado(n, g), x, T - 54));
const A = (d) => [[14 + d, T + d], [W - 14 - d, T + d], [W + 4 - d, H + 9], [d - 4, H + 9]];
p.poly(A(-1), C.ink).poly(A(0), C.yellow3).poly(A(2), C.yellow2).poly(A(4), C.yellow);
[[4, 3], [7, 1], [1, 0], [7, 2]].forEach(([r, s], i) => por(p, carta(r, s), 61 + i * 46, T + 9 - (i === 1 || i === 2 ? 3 : 0)));
por(p, copo(), 24, T + 18); por(p, cartela(), W - 52, T + 16);
png(p.escala(4), `${M}cartao.png`);
