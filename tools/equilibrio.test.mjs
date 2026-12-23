// Nenhum bicho é bobo nem imbatível. Sementes fixas: o resultado é sempre o mesmo. As medidas grandes são da arena.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mede, LINHAS, BURRO } from './arena.mjs';
const N = 600, linhas = LINHAS.filter((k) => !k.includes('sinais')), res = await mede(linhas, N);
const FAIXA = (k) => (k === 'mesa' ? [0.42, 0.6] : Object.keys(BURRO).some((b) => k.endsWith(` x ${b}`)) ? [0.6, 1.01] : [0.33, 0.68]);
for (const k of linhas) if (k !== 'jeito') test(`${k}: dentro da faixa`, () => { const x = res[k].reduce((a, b) => a + b) / N, [a, b] = FAIXA(k); assert.ok(x > a && x < b, `${(x * 100).toFixed(1)}%`); });
test('o Jacaré pede mais que o Caramelo, que pede mais que a Coruja', () => {
  const s = (f) => res.jeito.reduce((a, x) => a + f(x), 0), q = (x) => s((z) => z.e[x].pede) / s((z) => z.e[x].cartas); assert.ok(q('jacare') > q('caramelo') * 1.2 && q('caramelo') > q('coruja') * 1.5);
  const m = s((z) => z.t.maos) / N; assert.ok(m > 5 && m < 14, `${m} mãos por partida`);
});
