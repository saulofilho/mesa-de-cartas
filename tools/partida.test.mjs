import test from 'node:test';
import assert from 'node:assert/strict';
import { nova, proxima, acoes, aplica, visao, dupla } from '../js/partida.js';
import { baralho } from '../js/truco.js';
import { rng } from '../js/pix.js';

// carta escrita: 3p = três de paus, As, Qo, Kc
const c = (s) => ({ r: { A: 1, J: 11, Q: 12, K: 13 }[s[0]] || +s[0], s: 'scop'.indexOf(s[1]) });
// uma mão montada à mão: lugar 0 sai, vira 4s (manilha 5)
const mesa = (maos, extra = {}) => ({ ...nova(1, 3), vira: c('4s'), maos: maos.map((m) => m.split(' ').map(c)), ...extra });
const faz = (g, ...as) => as.reduce((x, [j, a]) => aplica(x, j, a).g, g);
const carta = (i, coberta) => ({ t: 'carta', i, ...(coberta && { coberta }) });
const vaza = (g, i, n = 4) => { for (let k = 0; k < n; k++) g = aplica(g, g.vez, carta(i)).g; return g; };
const tipos = (g, j) => acoes(g, j).map((a) => a.t + (a.coberta ? '*' : '') + (a.vale ? a.vale : ''));
const PEDE = { t: 'pede' }, ACEITA = { t: 'aceita' }, CORRE = { t: 'corre' };
const FORTE = ['3p 3c Kc', '4c 4o 6c', 'Qc Qo 6o', '6s 6p 7o']; // a dupla 0 leva a primeira e a segunda
const comPontos = (a, b, semente = 1) => proxima({ ...nova(semente, 2), pontos: [a, b], fase: 'fim' });

test('a mão começa valendo 1, sai quem está à direita do pé, e o pé roda', () => {
  const g = nova(9, 2); assert.equal(g.vez, 3); assert.equal(g.valor, 1);
  const h = proxima({ ...g, fase: 'fim' }); assert.equal(h.pe, 3); assert.equal(h.vez, 0); assert.notDeepEqual(h.maos, g.maos);
});
test('a mesma semente dá as mesmas mãos; 13 cartas diferentes na mesa', () => {
  assert.deepEqual(nova(77), nova(77));
  const g = nova(77), t = [...g.maos.flat(), g.vira].map((x) => `${x.r}${x.s}`); assert.equal(new Set(t).size, 13);
  assert.ok(t.every((x) => baralho().some((b) => `${b.r}${b.s}` === x)));
});
test('só quem está na vez joga, e aplica não mexe no estado de antes', () => {
  const g = mesa(FORTE), antes = JSON.stringify(g); assert.deepEqual([1, 2, 3].map((j) => acoes(g, j).length), [0, 0, 0]);
  const h = aplica(g, 0, carta(0)).g; assert.equal(JSON.stringify(g), antes); assert.equal(h.vez, 1);
  assert.throws(() => aplica(h, 0, carta(1)), /ilegal/); assert.throws(() => aplica(h, 1, carta(7)), /ilegal/);
});
test('duas vazas fecham a mão por 1', () => { const g = vaza(vaza(mesa(FORTE), 0), 1); assert.deepEqual([g.fase, g.levou, g.pontos], ['fim', 0, [1, 0]]); });
test('quem ganha a vaza sai na seguinte; se cangou, quem saiu sai de novo', () => {
  assert.equal(vaza(mesa(['6c 4p 4c', '7c 6o 6s', '3c 4o Qc', '7o 7s 7p']), 0).vez, 2);
  const g = vaza(mesa(['6c 4p 4c', '3p 6o 6s', '3c 4o Qc', '7o 7s 7p']), 0); assert.deepEqual([g.res, g.vez], [[-1], 0]);
});
test('três vazas cangadas: ninguém pontua, a mão passa', () => {
  const g = vaza(vaza(vaza(mesa(['3p 2p Ap', '3c 2c Ac', '6p 6c 7c', '6o 6s 7o']), 0), 1), 2); assert.deepEqual([g.res, g.levou, g.pontos, g.fase], [[-1, -1, -1], -1, [0, 0], 'fim']);
});

test('a escada: truco 3, seis, nove, doze, alternando as duplas', () => {
  let g = mesa(FORTE);
  for (const [j, vale] of [[0, 3], [1, 6], [2, 9], [3, 12]]) { assert.ok(acoes(g, j).some((a) => a.t === 'pede' && a.vale === vale)); g = aplica(g, j, PEDE).g; assert.deepEqual(acoes(g, j), []); assert.deepEqual(acoes(g, (j + 2) % 4), []); }
  assert.deepEqual(tipos(g, 0), ['aceita', 'corre']); g = aplica(g, 0, ACEITA).g; assert.equal(g.valor, 12); assert.equal(g.vez, 0); assert.ok(!tipos(g, 0).some((t) => t.startsWith('pede')));
  g = vaza(vaza(g, 0), 1); assert.deepEqual([g.fase, g.pontos], ['acabou', [12, 0]]); assert.throws(() => proxima(g));
});
test('correr paga o que a mão valia antes do pedido: 1, 3, 6 e 9', () => {
  const g = mesa(FORTE), s = [[0, PEDE], [1, PEDE], [0, PEDE], [3, PEDE]];
  [[1, 1, [1, 0]], [2, 0, [0, 3]], [3, 1, [6, 0]], [4, 2, [0, 9]]].forEach(([n, j, p]) => { const h = faz(g, ...s.slice(0, n), [j, CORRE]); assert.deepEqual([h.pontos, h.fase], [p, 'fim']); });
});
test('qualquer um da dupla responde, e quem pediu continua na vez', () => { for (const j of [1, 3]) { const g = faz(mesa(FORTE), [0, PEDE], [j, ACEITA]); assert.deepEqual([g.valor, g.vez, g.fase], [3, 0, 'joga']); } });
test('quem pediu não aumenta o próprio pedido; quem aceitou fica com a palavra', () => {
  let g = faz(mesa(FORTE), [0, PEDE], [3, ACEITA]); assert.ok(!tipos(g, 0).includes('pede6'));
  g = aplica(g, 0, carta(0)).g; assert.ok(tipos(g, 1).includes('pede6'));
  g = faz(g, [1, PEDE], [2, ACEITA]); assert.deepEqual([g.valor, g.vez], [6, 1]); assert.ok(!tipos(g, 1).includes('pede9'));
  g = aplica(g, 1, carta(0)).g; assert.ok(tipos(g, 2).includes('pede9'));
});
test('dá para pedir no meio da vaza e na última carta', () => {
  let g = mesa(['3p 4c Kc', '4p 3o 6c', 'Qc Qo 6o', '6s 6p 7o']); g = vaza(vaza(g, 0), 1); assert.equal(g.res.length, 2); g = vaza(g, 2, 3); assert.ok(tipos(g, g.vez).includes('pede3'));
});

test('carta coberta: nunca na primeira vaza, sempre depois', () => {
  const g = mesa(FORTE); assert.ok(!tipos(g, 0).includes('carta*')); assert.throws(() => aplica(g, 0, carta(0, true)), /ilegal/);
  assert.equal(tipos(vaza(g, 0), 0).filter((t) => t === 'carta*').length, 2);
});
test('carta coberta perde até do quatro, mesmo sendo o zap', () => {
  let g = vaza(mesa(['3p 5p Kc', '6c 4c 6o', 'Qc 4p Qo', '7s 4o 7o']), 0); g = aplica(g, 0, carta(1, true)).g; g = aplica(g, 1, carta(1)).g; g = aplica(g, 2, carta(1, true)).g; g = aplica(g, 3, carta(2)).g;
  assert.deepEqual([g.res, g.vez], [[0, 1], 3]);
});
test('quatro cobertas cangam', () => { let g = vaza(mesa(FORTE), 0); for (let k = 0; k < 4; k++) g = aplica(g, g.vez, carta(1, true)).g; assert.deepEqual([g.res, g.levou], [[0, -1], 0]); });
test('a carta coberta é segredo: só quem jogou sabe qual é', () => {
  const g = aplica(vaza(mesa(FORTE), 0), 0, carta(1, true)).g; assert.deepEqual(visao(g, 0).vaza[0].c, c('3c')); for (const j of [1, 2, 3]) assert.deepEqual(visao(g, j).vaza, [{ j: 0, coberta: true }]);
});

test('mão de onze: quem tem 11 decide vendo o parceiro; o outro lado espera', () => {
  const g = comPontos(11, 5); assert.deepEqual([g.fase, g.onze], ['onze', 0]); assert.deepEqual(tipos(g, 0), ['joga-onze', 'corre']); assert.deepEqual(tipos(g, 2), ['joga-onze', 'corre']); assert.deepEqual(acoes(g, 1), []);
  assert.deepEqual(visao(g, 0).parceiro, g.maos[2]); assert.equal(visao(g, 1).parceiro, null);
});
test('mão de onze jogada vale 3, corrida dá 1', () => {
  const g = comPontos(4, 11); assert.equal(aplica(g, 1, { t: 'joga-onze' }).g.valor, 3); const h = aplica(g, 3, CORRE).g; assert.deepEqual([h.pontos, h.fase], [[5, 11], 'fim']);
  const w = vaza(vaza({ ...aplica(g, 1, { t: 'joga-onze' }).g, vira: c('4s'), maos: FORTE.map((m) => m.split(' ').map(c)) }, 0), 1); assert.deepEqual(w.pontos, [7, 11]);
});
test('correr da mão de onze com o outro lado em 10 leva os dois a 11', () => { const g = aplica(comPontos(11, 10), 0, CORRE).g; assert.deepEqual(g.pontos, [11, 11]); assert.equal(proxima(g).ferro, true); });
test('com alguém em 11 ninguém pede truco', () => { let g = aplica(comPontos(11, 5), 0, { t: 'joga-onze' }).g; for (let k = 0; k < 4; k++) { assert.ok(!tipos(g, g.vez).some((t) => t.startsWith('pede'))); g = aplica(g, g.vez, carta(0)).g; } });

test('mão de ferro: ninguém vê carta, não há truco nem coberta, e quem leva ganha o jogo', () => {
  const g = comPontos(11, 11); assert.deepEqual([g.fase, g.ferro, g.onze], ['joga', true, null]); for (let j = 0; j < 4; j++) assert.deepEqual([visao(g, j).mao, visao(g, j).parceiro], [['?', '?', '?'], null]);
  const m = { ...g, vez: 0, vira: c('4s'), maos: FORTE.map((x) => x.split(' ').map(c)) }, h = vaza(m, 0); assert.deepEqual(tipos(h, h.vez), ['carta', 'carta']); assert.deepEqual([vaza(h, 1).fase, vaza(h, 1).pontos], ['acabou', [12, 11]]);
});
test('mão de ferro toda cangada se joga de novo', () => {
  const g = vaza(vaza(vaza({ ...comPontos(11, 11), vez: 0, vira: c('4s'), maos: ['3p 2p Ap', '3c 2c Ac', '6p 6c 7c', '6o 6s 7o'].map((x) => x.split(' ').map(c)) }, 0), 1), 2); assert.deepEqual([g.fase, g.pontos], ['fim', [11, 11]]); assert.equal(proxima(g).ferro, true);
});
test('os pontos param em 12', () => { const g = vaza(vaza(mesa(FORTE, { pontos: [10, 3], valor: 6 }), 0), 1); assert.deepEqual([g.pontos, g.fase], [[12, 3], 'acabou']); });

test('a visão nunca mostra carta alheia, e o estado sobrevive a ser guardado', () => {
  const r = rng(5); let g = nova(5);
  for (let k = 0; k < 4000; k++) {
    if (g.fase === 'acabou') g = nova(k); else if (g.fase === 'fim') g = proxima(g);
    for (let j = 0; j < 4; j++) {
      const v = JSON.stringify(visao(g, j)), pode = new Set([j, ...(g.onze === dupla(j) ? [(j + 2) % 4] : [])]);
      g.maos.forEach((m, d) => { if (g.ferro || !pode.has(d)) m.forEach((x) => x && assert.ok(!v.includes(JSON.stringify(x)))); });
    }
    g = JSON.parse(JSON.stringify(g)); const l = [0, 1, 2, 3].flatMap((j) => acoes(g, j).map((a) => [j, a])); g = aplica(g, ...l[Math.floor(r() * l.length)]).g;
  }
});
test('cinco mil partidas ao acaso chegam ao fim sem quebrar a conta', () => {
  const r = rng(11), viu = new Set();
  for (let n = 0; n < 5000; n++) {
    let g = nova(n), passos = 0;
    while (g.fase !== 'acabou') {
      assert.ok(++passos < 5000); if (g.fase === 'fim') { g = proxima(g); viu.add(g.ferro ? 'ferro' : g.onze !== null ? 'onze' : 'comum'); }
      let l = [0, 1, 2, 3].flatMap((j) => acoes(g, j).map((a) => [j, a])); assert.ok(l.length);
      const s = l.filter(([, a]) => a.t !== 'corre' && a.t !== 'pede'); if (s.length && r() < 0.7) l = s;
      const antes = g.pontos, [j, a] = l[Math.floor(r() * l.length)], x = aplica(g, j, a); g = x.g;
      const m = x.ev.find((e) => e.t === 'mao'), soma = g.pontos[0] + g.pontos[1] - antes[0] - antes[1];
      assert.ok(m ? soma <= m.vale && (g.fase === 'acabou' || soma === m.vale) : soma === 0); assert.ok([1, 3, 6, 9, 12].includes(g.valor)); x.ev.forEach((e) => viu.add(e.t + (e.vale ?? '') + (e.motivo || '')));
    }
    assert.equal(g.pontos.filter((p) => p === 12).length, 1);
  }
  for (const k of ['ferro', 'onze', 'pede3', 'pede6', 'pede9', 'pede12', 'mao0cangou', 'mao1correu', 'mao3correu', 'mao6correu', 'mao9correu', 'mao12vazas']) assert.ok(viu.has(k), `nunca aconteceu: ${k}`);
});
