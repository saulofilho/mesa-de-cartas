// folha do baralho em PNG: node tools/folha.mjs saida.png
import { Pix, C } from '../js/pix.js';
import { carta, verso } from '../js/cartas.js';
import { png } from './png.mjs';
const p = new Pix(13 * 46 + 4, 4 * 64 + 4, C.teal);
for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) p.blit(carta(r, s), 4 + (r - 1) * 46, 4 + s * 64);
if (process.argv[3]) p.blit(verso(), 4 + 46, 4);
png(p.escala(3), process.argv[2] || 'folha.png');
