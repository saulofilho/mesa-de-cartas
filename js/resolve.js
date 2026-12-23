// Resolvedor da paciência. Portado de cold-case-fm1/docs/cold-deck/js/solve.js, do mesmo autor.
// COLD DECK: a small solver. Depth-first over the moves that can make progress, safe foundation moves taken
// without branching, every table seen once. Not complete (it prunes moves a person rarely needs), but whatever it
// finds is a real list of legal moves. Used by the tests, and later for hints and the case files that deal out.
//   solve(state, { limit }) → { solved, moves, nodes }
import { apply, undo, legal, lifted, autoMove, won, onTableau, rankOf } from './paciencia.js';

const key = (s) =>
  s.found.map((f) => f.length).join(',') + '|' +
  s.tableau.map((p) => p.map((x) => (x.up ? x.c : 'x')).join('.')).join('/') + '|' +
  s.waste.join('.') + '|' + s.stock.join('.');

// candidate moves, best first
function candidates(s) {
  const out = [];
  const push = (m) => { if (legal(s, m)) out.push(m); };
  // up to the foundations
  push({ t: 'move', from: ['w'], to: ['f', s.waste.length ? Math.floor(s.waste.at(-1) / 13) : 0], n: 1 });
  for (let i = 0; i < 7; i++) {
    const p = s.tableau[i];
    if (p.length) push({ t: 'move', from: ['t', i], to: ['f', Math.floor(p.at(-1).c / 13)], n: 1 });
  }
  // whole face-up runs that uncover a hidden card, or empty a pile when that lets a king come down
  for (let i = 0; i < 7; i++) {
    const p = s.tableau[i], up = p.filter((x) => x.up).length;
    if (!up) continue;
    const hides = p.length > up;
    if (!hides && rankOf(p[p.length - up].c) === 13) continue; // a king already at the bottom
    for (let j = 0; j < 7; j++) if (j !== i) push({ t: 'move', from: ['t', i], to: ['t', j], n: up });
  }
  // the waste down to the table
  for (let j = 0; j < 7; j++) push({ t: 'move', from: ['w'], to: ['t', j], n: 1 });
  // part of a run, when the card left on top could then go up to its foundation
  for (let i = 0; i < 7; i++) {
    const p = s.tableau[i], up = p.filter((x) => x.up).length;
    for (let n = 1; n < up; n++) {
      const under = p[p.length - n - 1].c, f = s.found[Math.floor(under / 13)];
      if (!(f.length ? f.at(-1) + 1 === under : rankOf(under) === 1)) continue;
      if (!lifted(s, ['t', i], n)) continue;
      for (let j = 0; j < 7; j++) if (j !== i && s.tableau[j].length && onTableau(p[p.length - n].c, s.tableau[j])) push({ t: 'move', from: ['t', i], to: ['t', j], n });
    }
  }
  push({ t: 'draw' });
  return out;
}

export function solve(start, { limit = 200000 } = {}) {
  const s = start, seen = new Set(), path = [];
  let nodes = 0;
  const go = () => {
    if (won(s)) return true;
    if (++nodes > limit) return false;
    const k = key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    // the safe moves first, as one step
    const forced = [];
    for (let m = autoMove(s); m; m = autoMove(s)) { forced.push(apply(s, m)); path.push(m); }
    if (forced.length) {
      if (go()) return true;
      for (let i = forced.length - 1; i >= 0; i--) { undo(s, forced[i]); path.pop(); }
      return false;
    }
    for (const m of candidates(s)) {
      const rec = apply(s, m);
      path.push(m);
      if (go()) return true;
      path.pop();
      undo(s, rec);
    }
    return false;
  };
  const solved = go();
  return { solved, moves: solved ? [...path] : null, nodes };
}

// ---- o que a mesa de chita usa ----
import { clone, deal, bestMove, suitOf } from './paciencia.js';
// uma mão que comprovadamente tem saída: sorteia números até o resolvedor achar uma
export function sorteia(rnd, vira) {
  let n = 1;
  for (let i = 0; i < 80; i++) { n = 1 + Math.floor(rnd() * 999999); if (solve(deal(n, vira), { limit: 600 }).solved) return { n, tem: true }; }
  return { n, tem: false };
}
// a dica: { m, certa }. certa = faz parte de um caminho até o fim; senão é só a melhor jogada à vista. m = null: nada a fazer.
export function dica(s, limit = 15000) {
  if (won(s)) return { m: null, certa: false };
  const r = solve(clone(s), { limit }); if (r.solved) return { m: r.moves[0], certa: true };
  for (const de of [...s.tableau.keys()].map((i) => ['t', i]).concat([['w']])) {
    const p = de[0] === 't' ? s.tableau[de[1]] : null, n = p ? p.filter((x) => x.up).length : 1, m = [1, n].map((q) => bestMove(s, de, q)).find((x, i) => x && (x.to[0] === 'f' || !p || (i && p.length > n)));
    if (m) return { m, certa: false };
  }
  return { m: legal(s, { t: 'draw' }) ? { t: 'draw' } : null, certa: false };
}
// tudo aberto na mesa: dá para terminar sozinho? E a próxima jogada desse fim.
export const terminavel = (s) => !won(s) && s.tableau.every((p) => p.every((x) => x.up)) && (s.draw === 1 || !(s.stock.length + s.waste.length));
export function terminar(s) {
  if (!terminavel(s)) return null;
  for (const de of [['w'], 0, 1, 2, 3, 4, 5, 6].map((x) => (x[0] ? x : ['t', x]))) { const c = lifted(s, de, 1); if (!c) continue; const m = { t: 'move', from: de, to: ['f', suitOf(c[0])], n: 1 }; if (legal(s, m)) return m; }
  return { t: 'draw' };
}
