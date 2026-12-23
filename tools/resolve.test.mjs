import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, apply, legal, won, replay, clone, undo } from '../js/paciencia.js';
import { sorteia, dica, terminavel, terminar, solve } from '../js/resolve.js';
import { rng } from '../js/pix.js';
for (const vira of [1, 3]) {
  test(`vira ${vira}: toda mão sorteada tem saída, e a dica leva até o fim`, () => {
    const r = rng(vira);
    for (let i = 0; i < 25; i++) {
      const { n, tem } = sorteia(r, vira); assert.ok(tem); const s = deal(n, vira), l = []; let k = 0;
      while (!won(s)) { const antes = JSON.stringify(s), d = dica(s); assert.equal(JSON.stringify(s), antes); assert.ok(d.certa && legal(s, d.m), `mão ${n}, jogada ${k}`); apply(s, d.m); l.push(d.m); assert.ok(++k < 600); }
      assert.ok(won(replay(n, vira, l)));
    }
  });
}
test('terminar sozinho fecha a mão, e só quando está tudo aberto', () => {
  let vezes = 0;
  for (let n = 1; n < 120; n++) {
    const r = solve(deal(n, 1), { limit: 600 }); if (!r.solved) continue; const s = deal(n, 1); assert.equal(terminavel(s), false);
    for (const m of r.moves) { if (terminavel(s)) { const t = clone(s); let k = 0; while (!won(t)) { const x = terminar(t); assert.ok(x && legal(t, x)); apply(t, x); assert.ok(++k < 300, `mão ${n}`); } vezes++; break; } apply(s, m); }
  }
  assert.ok(vezes > 30);
});
test('desfazer tudo volta ao começo', () => { const r = solve(deal(37, 1), { limit: 20000 }), n = r.solved ? 37 : sorteia(rng(1), 1).n, l = solve(deal(n, 1)).moves, s = deal(n, 1), a = JSON.stringify(s), h = l.map((m) => apply(s, m)); while (h.length) undo(s, h.pop()); assert.equal(JSON.stringify(s), a); });
