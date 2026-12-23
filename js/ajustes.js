// O que as mesas dividem: ajustes numa chave só, e o resumo do que cada uma guardou. Dado estragado vira padrão, nunca erro.
import * as R from './paciencia.js';
export const TRUCO = 'mesa-de-lata.truco.v1', PACIENCIA = 'mesa-de-lata.paciencia.v1', AJUSTES = 'mesa-de-lata.ajustes.v1';
export const NOVAS = ['escopa', 'pife', 'buraco'], chave = (id) => `mesa-de-lata.${id}.v1`;
const abre = (k) => { try { const x = JSON.parse(localStorage.getItem(k)); return x && typeof x === 'object' ? x : null; } catch { return null; } };
const poe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado: vale só nesta visita */ } };
const inteiro = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

const limpa = (x) => ({ som: x.som !== false, ritmo: x.ritmo > 0 && x.ritmo <= 5 ? Number(x.ritmo) : 1, vira: x.vira === 3 ? 3 : 1, modo: x.modo === 'mineiro' ? 'mineiro' : 'paulista' });
export function ajustes() {
  const x = abre(AJUSTES); if (x) return limpa(x);
  // antes do salão, cada mesa guardava os seus
  const t = abre(TRUCO)?.ops, p = abre(PACIENCIA)?.ops; if (!t && !p) return limpa({});
  const a = limpa({ som: t?.som !== false && p?.som !== false, ritmo: t?.ritmo, vira: p?.vira }); poe(AJUSTES, a); return a;
}
export function ajusta(novo) { const a = limpa({ ...ajustes(), ...novo }); poe(AJUSTES, a); return a; }

export const contaTruco = (c) => ({ v: inteiro(c?.v), d: inteiro(c?.d), seq: inteiro(c?.seq), melhor: inteiro(c?.melhor) });
export const fimDePartida = (c, ganhou) => { const seq = ganhou ? c.seq + 1 : 0; return { v: c.v + (ganhou ? 1 : 0), d: c.d + (ganhou ? 0 : 1), seq, melhor: Math.max(c.melhor, seq) }; };
export const contaPaciencia = (x) => Object.fromEntries([1, 3].map((k) => [k, { j: inteiro(x?.[k]?.j), v: inteiro(x?.[k]?.v), t: inteiro(x?.[k]?.t) }]));

// o que o salão mostra: o placar e se há jogo no meio
export function resumo() {
  const t = abre(TRUCO), p = abre(PACIENCIA), r = { truco: { conta: contaTruco(t?.conta), meio: null }, paciencia: { conta: contaPaciencia(p?.stats), meio: null } };
  const g = t?.g, pt = g?.pontos;
  if (Array.isArray(pt) && pt.length === 2 && pt.every(Number.isInteger) && g.fase !== 'acabou' && (pt[0] || pt[1] || g.saiu?.length)) r.truco.meio = { nos: pt[0], eles: pt[1] };
  try { if (p?.lista?.length && p.n >= 1 && p.n <= 999999 && !R.won(R.replay(p.n, p.vira === 3 ? 3 : 1, p.lista))) r.paciencia.meio = { n: p.n, jogadas: p.lista.length }; } catch { /* lista que não se joga: mesa livre */ }
  for (const id of NOVAS) {
    const x = abre(chave(id)), g = x?.g, p = id === 'pife' ? g?.vitorias : g?.pontos, bom = Array.isArray(p) && p.length === (id === 'pife' ? 4 : 2) && p.every(Number.isInteger) && ['monte', 'lixo', 'montes', 'jogos'].every((k) => g[k] === undefined || Array.isArray(g[k]));
    const andou = bom && g.fase !== 'acabou' && (p.some((n) => n) || g.lixo?.length || g.montes?.some((m) => m?.length) || g.mesa?.length > 4 || g.jogos?.some((m) => m?.length)); r[id] = { conta: contaTruco(x?.conta), meio: andou ? p : null };
  }
  return r;
}
// zera o placar de todas as mesas; o jogo no meio e os ajustes ficam
export function zera() { const t = abre(TRUCO), p = abre(PACIENCIA); if (t) poe(TRUCO, { ...t, conta: contaTruco() }); if (p) poe(PACIENCIA, { ...p, stats: contaPaciencia() }); for (const id of NOVAS) { const x = abre(chave(id)); if (x) poe(chave(id), { ...x, conta: contaTruco() }); } }
