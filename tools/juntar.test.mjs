// regras da escopa, do pife e do buraco
import test from 'node:test';
import assert from 'node:assert/strict';
import { id, R } from '../js/baralho.js';
import * as E from '../js/escopa.js';
import * as P from '../js/pife.js';
import * as B from '../js/buraco.js';
import { rng } from '../js/pix.js';
const [ES, CO, OU, PA] = [0, 1, 2, 3], c = (r, s, d) => id(r, s, d);
// joga até o fim; quem = função por lugar
function partida(M, semente, decide, r, max = 30000) { let g = M.nova(semente), k = 0; while (g.fase !== 'acabou') { if (g.fase === 'fim') { g = M.proxima(g); continue; } const j = M.quem(g); g = M.aplica(g, j, decide(j, g, r)).g; assert.ok(M.conserva(g)); assert.ok(++k < max, 'não acaba'); } return g; }

// ---- escopa ----
const esc = (o) => ({ ...E.nova(1, 1), abriu: 0, escopas: [0, 0], montes: [[], []], ultimo: null, vez: 0, ...o });
test('escopa: dama 8, valete 9, rei 10, e a conta de 15', () => { assert.deepEqual([1, 7, 12, 11, 13].map((r) => E.valor(c(r, 0))), [1, 7, 8, 9, 10]); assert.equal(E.somas([c(5, ES), c(3, CO), c(2, OU), c(7, PA)], 10).length, 2); });
test('escopa: quem pode levar com a carta é obrigado; levar tudo vale escopa', () => {
  const g = esc({ maos: [[c(13, ES), c(1, ES)], [c(2, ES)]], mesa: [c(5, CO)] }); const a = E.acoes(g, 0); assert.equal(a.length, 2); assert.throws(() => E.aplica(g, 0, { c: c(13, ES), pega: [] }));
  const x = E.aplica(g, 0, { c: c(13, ES), pega: [c(5, CO)] }).g; assert.equal(x.escopas[0], 1); assert.deepEqual(x.mesa, []); assert.equal(x.montes[0].length, 2); assert.equal(E.aplica(g, 0, { c: c(1, ES), pega: [] }).g.mesa.length, 2); assert.throws(() => E.aplica(g, 1, { c: c(2, ES), pega: [] }));
});
test('escopa: mesa que abre em 15 ou 30 é de quem deu', () => { let q = 0, t = 0; for (let s = 1; s < 400; s++) { const g = E.nova(s); if (g.abriu) { q++; if (g.abriu === 2) t++; assert.equal(E.soma(g.montes[g.pe]), 15 * g.abriu); assert.equal(g.escopas[g.pe], g.abriu); assert.equal(g.mesa.length, 0); } else assert.ok(![15, 30].includes(E.soma(g.mesa))); } assert.ok(q > 10 && t > 0); });
test('escopa: a sobra vai para quem levou por último e não é escopa', () => { const g = esc({ maos: [[c(1, ES)], []], mesa: [c(2, ES)], monte: [], ultimo: 1 }), x = E.aplica(g, 0, { c: c(1, ES), pega: [] }).g; assert.equal(x.montes[1].length, 2); assert.equal(x.escopas[1], 0); assert.notEqual(x.fase, 'joga'); });
test('escopa: a contagem, com empate sem dono', () => {
  const todas = [1, 2, 3, 4, 5, 6, 7, 11, 12, 13].flatMap((r) => [0, 1, 2, 3].map((s) => c(r, s))), a = todas.filter((x) => [ES, OU].includes(Math.floor(x / 13))), b = todas.filter((x) => !a.includes(x)), k = E.conta([a, b], [2, 1]);
  assert.deepEqual(k.cartas.p, [0, 0]); assert.deepEqual(k.ouros.p, [1, 0]); assert.deepEqual(k.belo.p, [1, 0]); assert.deepEqual(k.setenta.n, [0, 0]); assert.deepEqual(k.total, [4, 1]);
  assert.equal(E.setenta([c(7, 0), c(7, 1), c(6, 2), c(1, 3), c(13, 3)]), 76);
});
test('escopa: 21 decide, 21 a 21 continua', () => { const f = (p) => E.aplica(esc({ maos: [[c(1, ES)], []], mesa: [c(2, ES)], monte: [], pontos: p, montes: [[], []] }), 0, { c: c(1, ES), pega: [] }).g.fase; assert.equal(f([21, 20]), 'acabou'); assert.equal(f([21, 21]), 'fim'); assert.equal(f([20, 3]), 'fim'); });
test('escopa: a Capivara ganha de quem joga ao acaso', () => { const r = rng(3); let v = 0; for (let i = 1; i <= 60; i++) v += partida(E, i, (j, g) => { const a = E.acoes(g, j); return j ? E.decide(E.visao(g, j), {}, r) : a[Math.floor(r() * a.length)]; }, r).levou; assert.ok(v >= 54, `${v}/60`); });

// ---- pife ----
test('pife: trinca só de naipes diferentes; sequência com ás embaixo ou em cima, sem dar a volta', () => {
  const q = (...l) => P.arruma(l).grupos.length; assert.equal(q(c(5, ES), c(5, CO), c(5, OU)), 1); assert.equal(q(c(5, ES), c(5, ES, 1), c(5, OU)), 0); assert.equal(q(c(1, ES), c(2, ES), c(3, ES)), 1); assert.equal(q(c(12, ES), c(13, ES), c(1, ES)), 1); assert.equal(q(c(13, ES), c(1, ES), c(2, ES)), 0); assert.equal(q(c(3, ES), c(4, ES), c(5, CO)), 0);
});
const NOVE = [c(5, ES), c(5, CO), c(5, OU), c(1, PA), c(2, PA), c(3, PA), c(9, CO), c(10, CO), c(11, CO)];
test('pife: bate com nove e uma de sobra, ou com as dez', () => { assert.ok(P.bate(NOVE)); assert.ok(P.bate([...NOVE, c(13, ES)])); assert.ok(P.bate([...NOVE, c(12, CO)])); assert.ok(!P.bate([...NOVE.slice(1), c(13, ES)])); assert.ok(!P.bate([...NOVE.slice(0, 8), c(13, ES), c(12, OU)])); assert.ok(P.bate([3, 4, 5, 6, 7, 8, 9, 10, 11].map((r) => c(r, ES)))); });
const pif = (o) => { const g = P.nova(2, 3), m = [NOVE.slice(0, 8).concat(c(13, ES)), ...g.maos.slice(1)]; return { ...g, maos: m, ...o }; };
test('pife: a carta largada pode ser batida fora da vez, e quem não quer passa', () => {
  const g = pif({ fase: 'larga', vez: 2 }); g.maos[2] = [...g.maos[2].slice(0, 9), c(11, CO, 1)]; const x = P.aplica(g, 2, { t: 'larga', c: c(11, CO, 1) }).g; assert.equal(x.fase, 'oferta'); assert.equal(P.quem(x), 0);
  const y = P.aplica(x, 0, { t: 'bate' }).g; assert.equal(y.vitorias[0], 1); assert.equal(y.batida.doLixo, true); assert.equal(y.fase, 'fim'); const z = P.aplica(x, 0, { t: 'passa' }).g; assert.equal(z.fase, 'compra'); assert.equal(z.vez, 3);
});
test('pife: não se larga a carta que acabou de pegar do lixo', () => { const g = pif({ vez: 0, lixo: [c(8, PA)] }), x = P.aplica(g, 0, { t: 'lixo' }).g; assert.throws(() => P.aplica(x, 0, { t: 'larga', c: c(8, PA) })); assert.equal(P.aplica(x, 0, { t: 'larga', c: c(13, ES) }).g.lixo.length, 1); });
test('pife: monte vazio recebe o lixo, menos a de cima', () => { const g = P.nova(1), v = g.vez, x = { ...g, lixo: g.monte, monte: [] }, y = P.aplica(x, v, { t: 'monte' }).g; assert.deepEqual(y.lixo, g.monte.slice(-1)); assert.equal(y.monte.length, g.monte.length - 2); });
test('pife: três batidas ganham; os bichos ganham de quem joga ao acaso', () => { const r = rng(5); let v = 0; for (let i = 1; i <= 25; i++) { const g = partida(P, i, (j, h) => { const a = P.acoes(h, j); if (j) return P.decide(P.visao(h, j), {}, r); return a.find((x) => x.t === 'bate') || a[Math.floor(r() * a.length)]; }, r); assert.equal(Math.max(...g.vitorias), 3); v += g.levou === 0; } assert.ok(v <= 2, `${v}/25`); });
test('pife: a visão não mostra a mão dos outros nem o monte', () => { const v = P.visao(P.nova(4), 0); assert.deepEqual(Object.keys(v).sort(), ['acoes', 'eu', 'fase', 'lixo', 'mao', 'pegou', 'resta']); });

// ---- buraco ----
const q = (...l) => B.sequencia(l);
test('buraco: sequência do mesmo naipe com um curinga no máximo', () => {
  assert.equal(q(c(5, ES), c(4, ES), c(6, ES)).a, 4); assert.equal(q(c(5, ES), c(6, CO), c(7, ES)), null); assert.equal(q(c(5, ES), c(5, CO), c(5, OU)), null); assert.equal(q(c(5, ES), c(5, ES, 1), c(6, ES)), null);
  assert.equal(q(c(5, ES), c(7, ES), c(2, CO)).curinga, 1); assert.equal(q(c(5, ES), c(8, ES), c(2, CO)), null); assert.equal(q(c(5, ES), c(2, ES), c(2, CO)), null); assert.equal(q(c(5, ES), c(8, ES), c(2, CO), c(2, OU)), null);
  assert.equal(q(c(2, ES), c(3, ES), c(4, ES)).curinga, -1); assert.equal(q(c(1, ES), c(2, ES), c(3, ES)).curinga, -1); assert.equal(q(c(12, ES), c(13, ES), c(1, ES)).a, 12); assert.equal(q(c(13, ES), c(1, ES), c(3, ES)), null);
  assert.equal(q(c(2, ES), c(3, ES), c(5, ES), c(2, CO)).curinga, 2); assert.equal(q(c(2, ES), c(2, ES, 1), c(3, ES), c(5, ES)).curinga >= 0, true);
});
const reta = (a, b, s, d = 0) => Array.from({ length: b - a + 1 }, (_, i) => c(a + i, s, d));
test('buraco: canastra limpa, suja, de quinhentos e real', () => { const k = (l) => B.canastra(B.sequencia(l)); assert.equal(k(reta(3, 8, CO)), null); assert.equal(k(reta(3, 9, CO)), 'limpa'); assert.equal(k([...reta(3, 8, CO), c(2, PA)]), 'suja'); assert.equal(k(reta(1, 13, CO)), 'quinhentos'); assert.equal(k([...reta(1, 13, CO), c(1, CO, 1)]), 'real'); assert.equal(k(reta(2, 8, CO)), 'limpa'); });
const bur = (o) => ({ ...B.nova(1, 3), vez: 0, fase: 'mesa', ...o });
test('buraco: acabar a mão baixando pega o morto na hora; largando, só na outra vez', () => {
  const g = bur({ maos: [reta(3, 5, ES), [c(9, PA)], [], []] }), x = B.aplica(g, 0, { t: 'baixa', cs: reta(3, 5, ES) }).g; assert.equal(x.maos[0].length, 11); assert.equal(x.pegou[0], true); assert.equal(x.virgem, null); assert.equal(x.vez, 0); assert.equal(x.mortos.length, 1);
  const y = B.aplica(bur({ maos: [[c(9, PA)], [], [], []] }), 0, { t: 'larga', c: c(9, PA) }).g; assert.equal(y.virgem, 0); assert.equal(y.vez, 1); assert.equal(y.maos[0].length, 11);
});
test('buraco: sem canastra limpa não se bate nem se fica sem carta', () => {
  const b = { pegou: [true, false], mortos: [[1]] }, m = reta(3, 5, ES), g = bur({ ...b, maos: [[...m, c(9, PA)], [], [], []] }); assert.equal(B.pode(g, 0, { t: 'baixa', cs: m }), false);
  const h = { ...g, jogos: [[reta(6, 12, CO)], []] }; assert.ok(B.pode(h, 0, { t: 'baixa', cs: m })); const f = B.aplica(B.aplica(h, 0, { t: 'baixa', cs: m }).g, 0, { t: 'larga', c: c(9, PA) }).g; assert.notEqual(f.fase, 'mesa'); assert.equal(f.bateu, 0); assert.equal(f.conta[0].batida, 100); assert.equal(f.conta[0].premio, 200);
  assert.equal(B.pode({ ...g, jogos: [[[...reta(6, 11, CO), c(2, PA)]], []] }, 0, { t: 'baixa', cs: m }), false);
});
test('buraco: a contagem: mesa menos mão, prêmios, morto e batida', () => {
  const g = bur({ jogos: [[reta(3, 9, CO)], [reta(3, 5, ES)]], maos: [[c(1, ES)], [c(13, PA)], [], [c(2, PA)]], pegou: [true, false] }), [a, b] = B.contagem(g, 0); assert.deepEqual([a.mesa, a.premio, a.mao, a.morto, a.batida, a.total], [45, 200, -15, 0, 100, 330]); assert.deepEqual([b.mesa, b.mao, b.morto, b.total], [15, -20, -100, -105]);
  const [d] = B.contagem({ ...g, virgem: 0 }, 1); assert.equal(d.mao, 0); assert.equal(d.morto, -100);
});
test('buraco: monte no fim vira morto; sem morto, a mão acaba', () => { const g = bur({ maos: [[1, 2], [3], [4], [5]], monte: [] }), x = B.aplica(g, 0, { t: 'larga', c: 1 }).g; assert.equal(x.monte.length, 11); assert.equal(x.mortos.length, 1); const y = B.aplica({ ...g, mortos: [] }, 0, { t: 'larga', c: 1 }).g; assert.equal(y.bateu, null); assert.ok(y.conta); });
test('buraco: o lixo vem inteiro, e fora da vez ninguém joga', () => { const g = bur({ fase: 'compra', lixo: [90, 91, 92] }), n = g.maos[0].length; assert.equal(B.aplica(g, 0, { t: 'lixo' }).g.maos[0].length, n + 3); assert.throws(() => B.aplica(g, 1, { t: 'monte' })); assert.throws(() => B.aplica(g, 0, { t: 'larga', c: g.maos[0][0] })); });
test('buraco: os bichos nunca ficam presos, baixam canastra, e ganham de quem só compra e larga', () => {
  const r = rng(9); let v = 0, k = 0; for (let i = 1; i <= 25; i++) { const g = partida(B, i, (j, h) => (j % 2 ? B.decide(B.visao(h, j), {}, r) : h.fase === 'compra' ? { t: 'monte' } : { t: 'larga', c: h.maos[j][Math.floor(r() * h.maos[j].length)] }), r); v += g.levou; k += g.conta[1].canastras.length; } assert.equal(v, 25); assert.ok(k > 20);
});
test('buraco: a visão não mostra mão, monte nem morto', () => { const v = B.visao(B.nova(4), 0); assert.equal(typeof v.mortos, 'number'); assert.equal(typeof v.resta, 'number'); assert.ok(!('maos' in v) && !('monte' in v)); });
test('partidas são JSON e a mesma semente dá as mesmas cartas', () => { for (const M of [E, P, B]) { assert.deepEqual(M.nova(7), M.nova(7)); assert.deepEqual(JSON.parse(JSON.stringify(M.nova(7))), M.nova(7)); assert.notDeepEqual(M.nova(7).maos, M.nova(8).maos); } });
