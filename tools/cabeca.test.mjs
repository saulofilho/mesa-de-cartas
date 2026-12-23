import test from 'node:test';
import assert from 'node:assert/strict';
import { nova, proxima, acoes, aplica, visao } from '../js/partida.js';
import { PERFIL, NEUTRO, decide, chances, chance, sinal, viu, troca, vez } from '../js/cabeca.js';
import { rng } from '../js/pix.js';
const c = (s) => ({ r: { A: 1, J: 11, Q: 12, K: 13 }[s[0]] || +s[0], s: 'scop'.indexOf(s[1]) });
const mesa = (maos, extra = {}) => ({ ...nova(1, 3), vira: c('4s'), maos: maos.map((m) => m.split(' ').map(c)), ...extra }); // manilha 5
const COMUM = ['3p 2c Kc', '4c 4o 6c', 'Qc Qo 6o', '6s 6p 7o'];
const vezes = (n, f) => { const r = rng(4); let k = 0; for (let i = 0; i < n; i++) if (f(r)) k++; return k / n; };
const p = (g, j, sinais = [], perfil = NEUTRO, n = 3000) => chances(visao(g, j), perfil, rng(2), sinais, n)[0];

test('a chance de ganhar a partida é simétrica e cresce com os pontos', () => {
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { assert.ok(Math.abs(chance(a, b) + chance(b, a) - 1) < 1e-9); assert.ok(chance(a + 1, b) >= chance(a, b)); }
  assert.equal(chance(14, 3), 1); assert.equal(chance(0, 0), 0.5);
});
test('mão forte vale mais que mão fraca, e o casal maior é quase certo', () => {
  const boa = p(mesa(['5p 5c 3p', ...COMUM.slice(1)]), 0), ruim = p(mesa(['4c 4o 6c', '3p 2c Kc', 'Qc Qo 6o', '6s 6p 7o']), 0); assert.ok(boa > 0.99, boa); assert.ok(ruim < 0.4, ruim);
});
test('o bicho não enxerga as cartas dos outros: mesma visão, mesma decisão', () => {
  const g = mesa(COMUM), h = { ...g, maos: [g.maos[0], ...['5p 5c 5s', 'Ap Ac As', '3c 3s 3o'].map((m) => m.split(' ').map(c))] };
  for (const f of Object.values(PERFIL)) for (let k = 0; k < 40; k++) assert.deepEqual(decide(visao(g, 0), f, rng(k)), decide(visao(h, 0), f, rng(k)));
});
test('ele lembra o que já saiu, mas não o que saiu coberto', () => {
  let g = mesa(['3p 2c 2p', '5p 4o 6c', 'Qc Qo 6o', '6s 6p 7o']); for (let k = 0; k < 4; k++) g = aplica(g, g.vez, { t: 'carta', i: 0 }).g;
  assert.equal(visao(g, 0).saiu.length, 4); assert.deepEqual(visao(g, 0).saiu[1].c, c('5p'));
  const antes = p({ ...g, saiu: [] }, 0); assert.ok(p(g, 0) > antes); // o zap já foi: melhor para nós
  const x = aplica(g, 1, { t: 'carta', i: 1, coberta: true }).g; assert.deepEqual(visao(x, 0).vaza, [{ j: 1, coberta: true }]);
});
test('sinal do parceiro anima, sinal do outro lado assusta, silêncio desanima', () => {
  const g = mesa(COMUM), n = p(g, 0), bom = p(g, 0, [{ j: 2, s: 3 }]), mau = p(g, 0, [{ j: 1, s: 3 }]), nada = p(g, 0, [{ j: 2, calado: 1 }]); assert.ok(bom > n + 0.1 && mau < n - 0.1 && nada < n - 0.02, `${bom} ${n} ${nada} ${mau}`);
});
test('sinal só existe com manilha, e mostra a melhor', () => {
  assert.equal(sinal(visao(mesa(COMUM), 0), PERFIL.caramelo, rng(1)), null); assert.deepEqual(sinal(visao(mesa(['5o 5c 3p', ...COMUM.slice(1)]), 0), PERFIL.caramelo, rng(1)), { j: 0, s: 1 });
  assert.equal(sinal(visao(proxima({ ...nova(1), pontos: [11, 11], fase: 'fim' }), 0), PERFIL.caramelo, rng(1)), null);
});
test('o parceiro sempre vê o sinal; do outro lado, a Coruja vê bem mais que o Jacaré', () => {
  const s = { j: 2, s: 3 }; assert.equal(vezes(200, (r) => viu(s, 0, NEUTRO, r)), 1); assert.equal(viu(s, 2, PERFIL.caramelo, rng(1)), false);
  assert.ok(vezes(2000, (r) => viu(s, 1, PERFIL.coruja, r)) > 3 * vezes(2000, (r) => viu(s, 3, PERFIL.jacare, r)));
});
test('quem acredita no pedido se acha pior depois dele', () => { const g = aplica(mesa(COMUM), 0, { t: 'pede' }).g; assert.ok(p(g, 1, [], { ...NEUTRO, acredita: 1 }) < p(g, 1, [], { ...NEUTRO, acredita: 0 }) - 0.02); });
test('com nada na mão, o Jacaré blefa, o Caramelo às vezes, a Coruja quase nunca', () => {
  const g = mesa(['4c 4o 6c', '3p 2c Kc', 'Qc Qo 6o', '6s 6p 7o']), q = (n) => vezes(1500, (r) => decide(visao(g, 0), PERFIL[n], r, [], 30).t === 'pede'), [j, k, u] = ['jacare', 'caramelo', 'coruja'].map(q);
  assert.ok(j > 0.12 && j < 0.32, j); assert.ok(k > 0.02 && k < j / 2, k); assert.ok(u < k / 2, u);
});
test('todos aceitam truco com o casal maior e correm com lixo; o Jacaré às vezes paga para ver', () => {
  const pede = (m) => aplica(mesa(['Kc Qc 7c', m, 'Qs Qo 6o', '6s 6p 7o']), 0, { t: 'pede' }).g;
  for (const f of Object.values(PERFIL)) { assert.equal(vezes(100, (r) => decide(visao(pede('5p 5c 3p'), 1), f, r).t === 'corre'), 0); }
  const foge = (n) => vezes(300, (r) => decide(visao(pede('4c 4o 6c'), 1), PERFIL[n], r).t === 'corre'); assert.ok(foge('coruja') > 0.95); assert.ok(foge('caramelo') > 0.85); assert.ok(foge('jacare') > 0.6 && foge('jacare') < 0.9);
});
test('na mão de onze, joga com jogo e corre sem', () => {
  const onze = (a, b) => ({ ...proxima({ ...nova(1, 2), pontos: [11, 5], fase: 'fim' }), vira: c('4s'), maos: [a, '4p 7c Jc', b, 'Js 7p Jo'].map((m) => m.split(' ').map(c)) });
  for (const f of Object.values(PERFIL)) { assert.equal(decide(visao(onze('5p 3c 2c', '5c 3p Ao'), 0), f, rng(1)).t, 'joga-onze'); assert.equal(decide(visao(onze('4c 4o 6c', '6o 6s Qc'), 0), f, rng(1)).t, 'corre'); }
});
test('o silêncio só conta para o parceiro de quem costuma avisar; na dupla de bichos alguém responde', () => {
  const g = mesa(COMUM), P = [null, PERFIL.coruja, PERFIL.caramelo, PERFIL.jacare], s = troca(g, P, rng(1)); assert.deepEqual(s.vistos[0], [{ j: 2, calado: 1 }]); assert.deepEqual(s.vistos[2], []);
  assert.deepEqual(vez(g, P, rng(1)), { j: 0, a: null }); const x = vez(aplica(g, 0, { t: 'pede' }).g, P, rng(1)); assert.ok([1, 3].includes(x.j) && x.a);
  assert.deepEqual(vez(aplica(aplica(g, 0, { t: 'carta', i: 0 }).g, 1, { t: 'pede' }).g, P, rng(1)), { j: 0, a: null }); // com você na dupla, responde você
});
