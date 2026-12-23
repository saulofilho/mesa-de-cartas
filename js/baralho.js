// Cartas como números, para os jogos de juntar: 0..51 num baralho, 52..103 no segundo. Naipes ♠ ♥ ♦ ♣.
import { embaralha } from './truco.js';
import { rng } from './pix.js';
export const R = (c) => (c % 13) + 1, N = (c) => Math.floor((c % 52) / 13), id = (r, s, d = 0) => d * 52 + s * 13 + r - 1;
export const um = Array.from({ length: 52 }, (_, i) => i), dois = Array.from({ length: 104 }, (_, i) => i);
export const quarenta = um.filter((c) => R(c) < 8 || R(c) > 10);
export const sorteio = (g) => rng((g.semente ^ Math.imul(g.n + 1, 0x9e3779b1)) >>> 0);
export const da = (cartas, g) => embaralha(cartas, sorteio(g));
export const tira = (l, cs) => { const f = new Set(cs); return l.filter((c) => !f.has(c)); };
export const NR = ['', 'ás', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'valete', 'dama', 'rei'], NS = ['espadas', 'copas', 'ouros', 'paus'];
export const nome = (c) => `${NR[R(c)]} de ${NS[N(c)]}`;
export const erro = (g, j, a) => { throw new Error(`ação ilegal do lugar ${j} na fase ${g.fase}: ${JSON.stringify(a)}`); };
