import test from 'node:test';
import assert from 'node:assert/strict';
import { ajustes, ajusta, resumo, zera, fimDePartida, contaTruco, TRUCO, PACIENCIA, AJUSTES, NOVAS, chave } from '../js/ajustes.js';
import { sorteia, solve } from '../js/resolve.js';
import { deal } from '../js/paciencia.js';
import * as E from '../js/escopa.js';
import * as P from '../js/pife.js';
import * as B from '../js/buraco.js';
import { nova } from '../js/partida.js';
import { rng } from '../js/pix.js';
const m = new Map(); globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
const poe = (k, v) => m.set(k, JSON.stringify(v)), limpo = (nome, f) => test(nome, () => { m.clear(); f(); });
limpo('sem nada guardado: padrões e mesas livres', () => { assert.deepEqual(ajustes(), { som: true, ritmo: 1, vira: 1, modo: 'paulista' }); const r = resumo(); assert.equal(r.truco.meio, null); assert.equal(r.paciencia.meio, null); });
limpo('mudar um ajuste não mexe nos outros', () => { ajusta({ vira: 3 }); ajusta({ som: false }); assert.deepEqual(ajustes(), { som: false, ritmo: 1, vira: 3, modo: 'paulista' }); });
limpo('ajustes antigos de cada mesa são aproveitados, e sobrevivem à mesa regravar', () => { poe(TRUCO, { ops: { som: true, ritmo: 0.5 } }); poe(PACIENCIA, { ops: { som: false, vira: 3 } }); const a = { som: false, ritmo: 0.5, vira: 3, modo: 'paulista' }; assert.deepEqual(ajustes(), a); poe(TRUCO, {}); poe(PACIENCIA, {}); assert.deepEqual(ajustes(), a); });
limpo('dado estragado não quebra o salão', () => {
  for (const x of ['', '{', 'null', '7', '[]', '{"g":{"pontos":"x"},"conta":7,"stats":[1],"lista":7,"n":1}', '{"n":5,"vira":1,"lista":[{"t":"move","from":["t",0],"to":["f",9],"n":7}],"g":{"pontos":[1,null]},"conta":{"v":-3,"d":"oi"}}', '{"n":5,"lista":[null]}']) { for (const k of [TRUCO, PACIENCIA, AJUSTES]) m.set(k, x); const r = resumo(); assert.equal(r.truco.meio, null, x); assert.equal(r.paciencia.meio, null, x); assert.equal(r.truco.conta.v, 0); assert.equal(ajustes().ritmo, 1); zera(); }
});
limpo('mostra o jogo no meio, e só no meio', () => {
  const g = nova(3, 0); poe(TRUCO, { g }); assert.equal(resumo().truco.meio, null); poe(TRUCO, { g: { ...g, pontos: [5, 3] } }); assert.deepEqual(resumo().truco.meio, { nos: 5, eles: 3 }); poe(TRUCO, { g: { ...g, pontos: [12, 3], fase: 'acabou' } }); assert.equal(resumo().truco.meio, null);
  const { n } = sorteia(rng(2), 1), l = solve(deal(n, 1)).moves; poe(PACIENCIA, { n, vira: 1, lista: [] }); assert.equal(resumo().paciencia.meio, null); poe(PACIENCIA, { n, vira: 1, lista: l.slice(0, 9) }); assert.deepEqual(resumo().paciencia.meio, { n, jogadas: 9 }); poe(PACIENCIA, { n, vira: 1, lista: l }); assert.equal(resumo().paciencia.meio, null);
});
limpo('zerar apaga o placar e deixa o jogo e os ajustes', () => { poe(TRUCO, { g: { pontos: [5, 3], fase: 'joga' }, conta: { v: 4, d: 2, seq: 2, melhor: 3 } }); ajusta({ som: false }); zera(); const r = resumo().truco; assert.deepEqual(r.conta, contaTruco()); assert.deepEqual(r.meio, { nos: 5, eles: 3 }); assert.equal(ajustes().som, false); });
test('sequência: cresce ganhando, volta a zero perdendo, a melhor fica', () => { let c = contaTruco({ v: 1, d: 1 }); for (const x of [1, 1, 1, 0, 1]) c = fimDePartida(c, !!x); assert.deepEqual(c, { v: 5, d: 2, seq: 1, melhor: 3 }); });

limpo('as mesas novas: jogo no meio, dado estragado e zerar', () => {
  const M = { escopa: E, pife: P, buraco: B }; for (const id of NOVAS) assert.equal(resumo()[id].meio, null);
  for (const id of NOVAS) for (const x of ['{', 'null', '[]', '{"g":7}', '{"g":{"pontos":[1],"vitorias":"x"},"conta":3}', '{"g":{"pontos":[1,2],"vitorias":[1,0,0,0],"lixo":5,"monte":5}}', '{"g":{"pontos":[0,0],"vitorias":[0,0,0,0],"jogos":[null,null],"montes":[null]}}']) { m.set(chave(id), x); assert.equal(resumo()[id].meio, null, id + x); zera(); }
  for (const id of NOVAS) { let g = M[id].nova(5); const r = rng(1); while (!['fim', 'acabou'].includes(g.fase)) { const j = M[id].quem(g); g = M[id].aplica(g, j, M[id].decide(M[id].visao(g, j), {}, r)).g; } poe(chave(id), { g, conta: { v: 2, d: 1, seq: 1, melhor: 2 } }); assert.ok(resumo()[id].meio, id); assert.equal(resumo()[id].conta.v, 2); zera(); assert.equal(resumo()[id].conta.v, 0); assert.ok(resumo()[id].meio); }
});
