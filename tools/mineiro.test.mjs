import test from 'node:test';
import assert from 'node:assert/strict';
import { baralho, forca, ehManilha } from '../js/truco.js';
import { nova, proxima, acoes, aplica, visao, nomeDoPedido } from '../js/partida.js';
import { PERFIL, NEUTRO, vez, troca } from '../js/cabeca.js';
import { rng } from '../js/pix.js';
const M = (s = 1, pontos) => { const g = nova(s, 3, 'mineiro'); return pontos ? proxima({ ...g, pontos, fase: 'fim' }) : g; };
test('manilhas fixas: zap, sete copas, espadilha, pica-fumo; e só elas', () => {
  const o = baralho().sort((a, b) => forca(b, null) - forca(a, null)); assert.deepEqual(o.slice(0, 4).map((c) => `${c.r}${c.s}`), ['43', '71', '10', '72']); assert.equal(o.filter((c) => ehManilha(c, null)).length, 4);
  assert.equal(o[4].r, 3); assert.ok(forca({ r: 1, s: 3 }, null) < forca({ r: 2, s: 3 }, null)); assert.equal(forca({ r: 4, s: 0 }, null), 0); assert.equal(forca({ r: 7, s: 0 }, null), forca({ r: 7, s: 3 }, null));
});
test('a mão vale 2 e sobe 4, 8, 10, 12, com os nomes certos', () => {
  let g = M(), j = g.vez; assert.equal(g.vira, null); assert.equal(g.valor, 2);
  for (const [vale, nome] of [[4, 'truco'], [8, 'seis'], [10, 'nove'], [12, 'doze']]) { const q = acoes(g, j).find((a) => a.t === 'pede'); assert.equal(q.vale, vale); assert.equal(nomeDoPedido(g, vale), nome); g = aplica(g, j, q).g; j = (j + 1) % 4; }
  assert.ok(!acoes(g, j).some((a) => a.t === 'pede')); const r = aplica(g, j, { t: 'corre' }).g; assert.equal(Math.max(...r.pontos), 10);
});
test('mão de dez: jogar vale 4, correr dá 2, ninguém pede', () => {
  const g = M(4, [10, 6]); assert.equal(g.fase, 'onze'); assert.equal(g.onze, 0); assert.ok(visao(g, 0).parceiro); assert.deepEqual(aplica(g, 2, { t: 'corre' }).g.pontos, [10, 8]);
  const h = aplica(g, 0, { t: 'joga-onze' }).g; assert.equal(h.valor, 4); assert.ok(!acoes(h, h.vez).some((a) => a.t === 'pede'));
});
test('dez a dez é mão de ferro', () => { const g = M(4, [10, 10]); assert.ok(g.ferro); assert.equal(g.fase, 'joga'); assert.deepEqual(visao(g, 1).mao, ['?', '?', '?']); });
test('os bichos jogam partidas inteiras de mineiro, sempre com pontos pares, e a mesa é justa', () => {
  let v = 0; const N = 250, r = rng(8);
  for (let i = 0; i < N; i++) { let g = nova(i, i % 4, 'mineiro'), k = 0; const P = [NEUTRO, PERFIL.coruja, PERFIL.caramelo, PERFIL.jacare]; let s = troca(g, P, r);
    while (g.fase !== 'acabou') { if (g.fase === 'fim') { g = proxima(g); s = troca(g, P, r); } else { const x = vez(g, P, r, s.vistos, 25); g = aplica(g, x.j, x.a).g; } assert.ok(g.pontos.every((p) => p % 2 === 0)); assert.ok(++k < 2000); }
    v += g.levou === 0; }
  assert.ok(v > N * 0.4 && v < N * 0.63, `${v} de ${N}`);
});
