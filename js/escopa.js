// Escopa de 15, para dois, pura. A carta da mão mais as que leva da mesa têm de somar 15.
//   nova(semente) proxima(g) acoes(g, j) aplica(g, j, a) → { g, ev } visao(g, j) decide(v, perfil, rnd)
// fase: joga | fim (a mão foi contada, chame proxima) | acabou
import { R, N, quarenta, da, id, tira, erro } from './baralho.js';
export const ALVO = 21, BELO = id(7, 2);
export const valor = (c) => { const r = R(c); return r < 8 ? r : r === 12 ? 8 : r === 11 ? 9 : 10; };
export const soma = (l) => l.reduce((t, c) => t + valor(c), 0);
// todos os jeitos de tirar da mesa cartas que somam `falta`
export function somas(mesa, falta) {
  const o = [], v = mesa.map(valor);
  const vai = (i, f, l) => { if (!f) { o.push(l); return; } for (let k = i; k < mesa.length; k++) if (v[k] <= f) vai(k + 1, f - v[k], [...l, mesa[k]]); };
  vai(0, falta, []); return o;
}
function daMao(g) {
  const d = da(quarenta, g), s = { ...g, pontos: [...g.pontos], maos: [d.slice(0, 3), d.slice(3, 6)], mesa: d.slice(6, 10), monte: d.slice(10), montes: [[], []], escopas: [0, 0], ultimo: null, abriu: 0, vez: 1 - g.pe, fase: 'joga', conta: null, levou: null };
  const t = soma(s.mesa); // a mesa que abre em 15 ou 30 é de quem deu as cartas
  if (t === 15 || t === 30) { s.abriu = t / 15; s.escopas[g.pe] = s.abriu; s.montes[g.pe] = s.mesa; s.mesa = []; s.ultimo = g.pe; }
  return s;
}
export const nova = (semente = 1, pe = semente % 2) => daMao({ semente: semente >>> 0, n: 0, pe, pontos: [0, 0] });
export const proxima = (g) => { if (g.fase !== 'fim') throw new Error('proxima() fora de hora'); return daMao({ semente: g.semente, n: g.n + 1, pe: 1 - g.pe, pontos: g.pontos }); };
// quem pode levar é obrigado a levar com aquela carta; mas pode escolher outra carta
export function acoes(g, j) {
  if (g.fase !== 'joga' || g.vez !== j) return [];
  return g.maos[j].flatMap((c) => { const l = somas(g.mesa, 15 - valor(c)); return l.length ? l.map((pega) => ({ c, pega })) : [{ c, pega: [] }]; });
}
const SETENTA = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 11: 10, 12: 10, 13: 10 };
// a melhor carta de cada naipe; sem algum naipe não se concorre
export const setenta = (l) => { const m = [0, 0, 0, 0]; for (const c of l) m[N(c)] = Math.max(m[N(c)], SETENTA[R(c)]); return m.includes(0) ? 0 : m.reduce((a, b) => a + b); };
export function conta(montes, escopas) {
  const q = (f) => { const [a, b] = montes.map(f); return { n: [a, b], p: [a > b ? 1 : 0, b > a ? 1 : 0] }; };
  const d = { cartas: q((m) => m.length), ouros: q((m) => m.filter((c) => N(c) === 2).length), belo: q((m) => (m.includes(BELO) ? 1 : 0)), setenta: q(setenta), escopas: { n: [...escopas], p: [...escopas] } };
  return { ...d, total: [0, 1].map((j) => Object.values(d).reduce((t, x) => t + x.p[j], 0)) };
}
export function aplica(antes, j, a) {
  const chave = (l) => [...l].sort((x, y) => x - y).join(), l = acoes(antes, j).find((x) => x.c === a.c && chave(x.pega) === chave(a.pega || [])); if (!l) erro(antes, j, a);
  const g = { ...antes, maos: antes.maos.map((m) => [...m]), montes: antes.montes.map((m) => [...m]), escopas: [...antes.escopas], pontos: [...antes.pontos] }, ev = [];
  g.maos[j] = tira(g.maos[j], [l.c]); g.mesa = l.pega.length ? tira(g.mesa, l.pega) : [...g.mesa, l.c];
  if (l.pega.length) { g.montes[j].push(l.c, ...l.pega); g.ultimo = j; }
  const varreu = l.pega.length > 0 && !g.mesa.length; if (varreu) g.escopas[j]++;
  ev.push({ t: 'joga', j, c: l.c, pega: l.pega, escopa: varreu }); g.vez = 1 - j;
  if (!g.maos[0].length && !g.maos[1].length) {
    if (g.monte.length) { g.maos = [1 - g.pe, g.pe].reduce((m, q, i) => { m[q] = g.monte.slice(i * 3, i * 3 + 3); return m; }, []); g.monte = g.monte.slice(6); g.vez = 1 - g.pe; ev.push({ t: 'da', resta: g.monte.length }); }
    else {
      if (g.mesa.length && g.ultimo !== null) { ev.push({ t: 'sobra', j: g.ultimo, n: g.mesa.length }); g.montes[g.ultimo].push(...g.mesa); g.mesa = []; } // a sobra não vale escopa
      g.conta = conta(g.montes, g.escopas); g.pontos = g.pontos.map((p, i) => p + g.conta.total[i]);
      const [x, y] = g.pontos; g.fase = Math.max(x, y) >= ALVO && x !== y ? 'acabou' : 'fim'; ev.push({ t: 'mao', conta: g.conta, pontos: [...g.pontos] });
      if (g.fase === 'acabou') { g.levou = x > y ? 0 : 1; ev.push({ t: 'jogo', d: g.levou }); }
    }
  }
  return { g, ev };
}
export const quem = (g) => (g.fase === 'joga' ? g.vez : null);
export const visao = (g, j) => ({ eu: j, mao: [...g.maos[j]], mesa: [...g.mesa], montes: g.montes.map((m) => [...m]), quantas: g.maos.map((m) => m.length), resta: g.monte.length, acoes: acoes(g, j) });

const vale = (c) => 0.35 + (N(c) === 2 ? 0.9 : 0) + (R(c) === 7 ? 1.4 : R(c) === 6 ? 0.4 : 0) + (c === BELO ? 6 : 0);
const lucro = (c, pega, mesa) => (pega.length ? vale(c) + pega.reduce((t, x) => t + vale(x), 0) + (pega.length === mesa.length ? 8 : 0) : 0);
// o que levo agora, menos o que deixo para o outro em média
export function decide(v, { medo = 0.9, distracao = 0 } = {}, rnd = Math.random) {
  const vi = new Set([...v.mao, ...v.mesa, ...v.montes.flat()]), fora = quarenta.filter((c) => !vi.has(c)), q = v.quantas[1 - v.eu]; let m = null, mp = -Infinity;
  if (rnd() < distracao) return v.acoes[Math.floor(rnd() * v.acoes.length)];
  for (const a of v.acoes) {
    const mesa = a.pega.length ? tira(v.mesa, a.pega) : [...v.mesa, a.c]; let risco = 0;
    if (q && fora.length) for (const c of fora) risco += Math.max(0, ...somas(mesa, 15 - valor(c)).map((p) => lucro(c, p, mesa))) * Math.min(1, q / fora.length);
    const p = lucro(a.c, a.pega, v.mesa) - risco * medo - (a.pega.length ? 0 : vale(a.c) * 0.3) + rnd() * 0.01; if (p > mp) { mp = p; m = a; }
  }
  return m;
}
export const conserva = (g) => g.maos.flat().length + g.mesa.length + g.monte.length + g.montes.flat().length === 40;
