// Buraco aberto, em duplas, puro. Dois baralhos sem curingão; o dois é o curinga. Só sequências do mesmo naipe.
//   pode(g, j, a) diz se a ação vale; aplica(g, j, a) → { g, ev }. Ações: monte, lixo, baixa { cs }, junta { i, cs }, larga { c }.
// fase: compra | mesa (baixar, juntar, largar) | fim | acabou
import { R, N, dois, da, tira, erro } from './baralho.js';
export const ALVO = 2000, time = (j) => j % 2;
export const valor = (c) => { const r = R(c); return r === 1 ? 15 : r === 2 || r > 7 ? 10 : 5; };
export const soma = (l) => l.reduce((t, c) => t + valor(c), 0);
// põe as cartas em ordem de sequência, com no máximo um dois de curinga. null se não formam jogo.
// { s, a: posição da primeira (1 = ás baixo, 14 = ás alto), l: cartas em ordem, curinga: índice ou -1 }
export function sequencia(cs) {
  const n = cs.length; if (n < 3 || n > 14) return null;
  const nat = cs.filter((c) => R(c) !== 2), ds = cs.filter((c) => R(c) === 2), s = nat.length ? N(nat[0]) : -1; if (!nat.length || nat.some((c) => N(c) !== s) || ds.length > 2) return null;
  let m = null;
  for (let a = 15 - n; a >= 1; a--) {
    const l = Array(n).fill(null); let ok = true;
    for (const c of nat) { let p = R(c) - a; if (R(c) === 1) p = a === 1 && l[0] === null ? 0 : 14 - a; if (p < 0 || p >= n || l[p] !== null) { ok = false; break; } l[p] = c; }
    if (!ok) continue; const livres = [...ds]; let curinga = -1;
    const p2 = 2 - a; if (p2 >= 0 && p2 < n && l[p2] === null) { const i = livres.findIndex((c) => N(c) === s); if (i >= 0) l[p2] = livres.splice(i, 1)[0]; }
    for (let i = 0; i < n; i++) if (l[i] === null) { if (!livres.length || curinga >= 0) { ok = false; break; } l[i] = livres.pop(); curinga = i; }
    if (!ok || livres.length) continue; if (!m || (m.curinga >= 0 && curinga < 0)) m = { s, a, l, curinga };
  }
  return m;
}
// 0 não é canastra; 'suja', 'limpa', 'quinhentos' (13 limpas) ou 'real' (do ás ao ás)
export const canastra = (q) => (q.l.length < 7 ? null : q.curinga >= 0 ? 'suja' : q.l.length === 14 ? 'real' : q.l.length === 13 ? 'quinhentos' : 'limpa');
export const PREMIO = { suja: 100, limpa: 200, quinhentos: 500, real: 1000 };
const limpa = (js) => js.some((l) => { const k = canastra(sequencia(l)); return k && k !== 'suja'; });
function daMao(g) { const d = da(dois, g); return { ...g, pontos: [...g.pontos], maos: [0, 1, 2, 3].map((j) => d.slice(j * 11, j * 11 + 11)), mortos: [d.slice(44, 55), d.slice(55, 66)], monte: d.slice(66), lixo: [], jogos: [[], []], pegou: [false, false], virgem: null, vez: (g.pe + 1) % 4, fase: 'compra', conta: null, levou: null }; }
export const nova = (semente = 1, pe = semente % 4) => daMao({ semente: semente >>> 0, n: 0, pe, pontos: [0, 0] });
export const proxima = (g) => { if (g.fase !== 'fim') throw new Error('proxima() fora de hora'); return daMao({ semente: g.semente, n: g.n + 1, pe: (g.pe + 1) % 4, pontos: g.pontos }); };
// `x` traz o que visao() também tem: mao, jogos, pegou, mortos (quantos), fase. Assim o bicho testa jogada sem ver a mesa toda.
export function podeCom(x, d, a) {
  const naMao = (cs) => cs.length && new Set(cs).size === cs.length && cs.every((c) => x.mao.includes(c)), temMorto = !x.pegou[d] && x.mortos > 0;
  if (x.fase === 'compra') return a.t === 'monte' ? x.resta > 0 : a.t === 'lixo' && x.lixo.length > 0;
  if (x.fase !== 'mesa') return false;
  if (a.t === 'larga') return naMao([a.c]) && (x.mao.length > 1 || temMorto || limpa(x.jogos[d]));
  if (!['baixa', 'junta'].includes(a.t) || !naMao(a.cs || [])) return false;
  const js = [...x.jogos[d]]; if (a.t === 'junta') { if (!js[a.i]) return false; js[a.i] = [...js[a.i], ...a.cs]; } else js.push(a.cs);
  if (!sequencia(js[a.t === 'junta' ? a.i : js.length - 1])) return false;
  const resto = x.mao.length - a.cs.length; return temMorto || resto >= (limpa(js) ? 1 : 2); // sem morto e sem canastra limpa não se pode ficar sem carta
}
const olha = (g, j) => ({ mao: g.maos[j], jogos: g.jogos, pegou: g.pegou, mortos: g.mortos.length, fase: g.fase, lixo: g.lixo, resta: g.monte.length });
export const pode = (g, j, a) => g.vez === j && podeCom(olha(g, j), time(j), a);
export function contagem(g, bateu) {
  return [0, 1].map((d) => {
    const mesa = g.jogos[d].reduce((t, l) => t + soma(l), 0), canastras = g.jogos[d].map((l) => canastra(sequencia(l))).filter(Boolean), premio = canastras.reduce((t, k) => t + PREMIO[k], 0);
    const mao = [d, d + 2].reduce((t, j) => t + (g.virgem === j ? 0 : soma(g.maos[j])), 0), morto = !g.pegou[d] || (g.virgem !== null && time(g.virgem) === d) ? -100 : 0, batida = bateu !== null && time(bateu) === d ? 100 : 0;
    return { mesa, canastras, premio, mao: 0 - mao, morto, batida, total: mesa + premio - mao + morto + batida };
  });
}
function acaba(g, bateu, ev) {
  g.conta = contagem(g, bateu); g.bateu = bateu; g.pontos = g.pontos.map((p, d) => p + g.conta[d].total); const [a, b] = g.pontos;
  g.fase = Math.max(a, b) >= ALVO && a !== b ? 'acabou' : 'fim'; ev.push({ t: 'mao', bateu, conta: g.conta, pontos: [...g.pontos] }); if (g.fase === 'acabou') { g.levou = a > b ? 0 : 1; ev.push({ t: 'jogo', d: g.levou }); }
}
export function aplica(antes, j, a) {
  if (!pode(antes, j, a)) erro(antes, j, a);
  const g = { ...antes, maos: antes.maos.map((m) => [...m]), mortos: [...antes.mortos], monte: [...antes.monte], lixo: [...antes.lixo], jogos: antes.jogos.map((js) => js.map((l) => [...l])), pegou: [...antes.pegou], pontos: [...antes.pontos] }, d = time(j), ev = [];
  const morto = (direta) => { g.maos[j] = g.mortos.shift(); g.pegou[d] = true; ev.push({ t: 'morto', j, direta }); };
  if (a.t === 'monte') { const c = g.monte.pop(); g.maos[j].push(c); g.fase = 'mesa'; ev.push({ t: 'monte', j, c }); }
  else if (a.t === 'lixo') { ev.push({ t: 'lixo', j, n: g.lixo.length, cs: [...g.lixo] }); g.maos[j].push(...g.lixo); g.lixo = []; g.fase = 'mesa'; }
  else if (a.t === 'larga') {
    g.maos[j] = tira(g.maos[j], [a.c]); g.lixo.push(a.c); ev.push({ t: 'larga', j, c: a.c });
    if (!g.maos[j].length) { if (!g.pegou[d] && g.mortos.length) { morto(false); g.virgem = j; } else { acaba(g, j, ev); return { g, ev }; } }
    g.vez = (j + 1) % 4; g.fase = 'compra';
    if (!g.monte.length) { if (g.mortos.length) { g.monte = g.mortos.pop(); ev.push({ t: 'vira-morto' }); } else { acaba(g, null, ev); return { g, ev }; } }
  } else {
    const antesK = a.t === 'junta' ? canastra(sequencia(g.jogos[d][a.i])) : null; g.maos[j] = tira(g.maos[j], a.cs);
    const i = a.t === 'junta' ? a.i : g.jogos[d].length, q = sequencia([...(g.jogos[d][i] || []), ...a.cs]); g.jogos[d][i] = q.l; const k = canastra(q);
    ev.push({ t: a.t, j, i, cs: a.cs, canastra: k !== antesK ? k : null }); if (!g.maos[j].length) morto(true);
  }
  if (g.virgem === j && a.t !== 'larga') g.virgem = null; // já jogou com o morto
  return { g, ev };
}
export const quem = (g) => (['compra', 'mesa'].includes(g.fase) ? g.vez : null);
export const visao = (g, j) => ({ ...olha(g, j), mao: [...g.maos[j]], eu: j, quantas: g.maos.map((m) => m.length), pontos: [...g.pontos] });

// ---- a cabeça ----
// a maior sequência só de cartas naturais que se pode baixar da mão
export function corrida(mao) {
  let m = null;
  for (let s = 0; s < 4; s++) { const de = {}; for (const c of mao) if (N(c) === s) de[R(c)] ??= c; if (de[1] !== undefined) { const as = mao.filter((c) => N(c) === s && R(c) === 1); de[14] = as[1] ?? as[0]; }
    for (let a = 1; a <= 12; a++) { const l = []; for (let r = a; r <= 14 && de[r] !== undefined && !l.includes(de[r]); r++) l.push(de[r]); if (l.length > 2 && (!m || l.length > m.length) && sequencia(l)?.curinga === -1) m = l; } }
  return m;
}
const suja = (l) => sequencia(l).curinga >= 0;
// a próxima jogada de mesa que só faz bem, ou null
function arma(v, ousa) {
  const d = time(v.eu), js = v.jogos[d], ok = (a) => podeCom(v, d, a), ds = v.mao.filter((c) => R(c) === 2), nat = v.mao.filter((c) => R(c) !== 2), temLimpa = limpa(js), aperto = v.mao.length <= 6 || v.resta < 12;
  for (let i = 0; i < js.length; i++) for (const c of v.mao) { const q = sequencia([...js[i], c]); if (!q) continue; const era = suja(js[i]); if (q.curinga >= 0 && !era) continue; const a = { t: 'junta', i, cs: [c] }; if (ok(a)) return a; }
  const l = corrida(v.mao); if (l) { const a = { t: 'baixa', cs: l }; if (ok(a)) return a; }
  if (!ds.length) return null;
  // o curinga: fecha canastra, ou solta a mão quando aperta
  for (let i = 0; i < js.length; i++) { const l = js[i]; if (suja(l) || limpa([l])) continue; const a = { t: 'junta', i, cs: [ds[0]] }, q = sequencia([...l, ds[0]]); if (q && (l.length === 6 || (aperto && js.length > 1 && temLimpa)) && ok(a)) return a;
    for (const c of nat) { const b = { t: 'junta', i, cs: [ds[0], c] }, z = sequencia([...l, ds[0], c]); if (z && (l.length >= 5 || (aperto && temLimpa)) && ok(b)) return b; } }
  if (aperto || ousa) for (const x of nat) for (const y of nat) if (x < y) { const a = { t: 'baixa', cs: [x, y, ds[0]] }; if (N(x) === N(y) && sequencia(a.cs) && ok(a)) return a; }
  return null;
}
const serve = (c, mao) => mao.reduce((t, x) => { if (x === c || N(x) !== N(c) || R(x) === 2) return t; const d = Math.min(Math.abs(R(x) - R(c)), R(c) === 1 ? 14 - R(x) : 99, R(x) === 1 ? 14 - R(c) : 99); return t + (d === 1 ? 6 : d === 2 ? 4 : 0); }, 0);
export function decide(v, { gula = 0.5, distracao = 0, ousa = 0 } = {}, rnd = Math.random) {
  const d = time(v.eu), meus = v.jogos[d], deles = v.jogos[1 - d];
  if (v.fase === 'compra') {
    if (!v.lixo.length) return { t: 'monte' };
    const junto = [...v.mao, ...v.lixo], novas = v.lixo.filter((c) => meus.some((l) => { const q = sequencia([...l, c]); return q && (q.curinga < 0 || suja(l)); })).length, a = corrida(v.mao)?.length || 0, b = corrida(junto)?.length || 0;
    const ganho = novas * 8 + (b > a ? 10 + (b - a) * 3 : 0) + v.lixo.filter((c) => R(c) === 2).length * 9 + v.lixo.reduce((t, c) => t + (serve(c, v.mao) ? 1.5 : 0), 0), peso = v.lixo.length * (v.resta < 10 ? 3 : 1);
    return { t: v.resta === 0 || ganho * (0.6 + gula) > 7 + peso ? 'lixo' : 'monte' };
  }
  const a = arma(v, rnd() < ousa); if (a) return a;
  let m = null, mp = Infinity;
  for (const c of v.mao) {
    if (!podeCom(v, d, { t: 'larga', c })) continue; const igual = v.mao.some((x) => x !== c && R(x) === R(c) && N(x) === N(c));
    const p = (R(c) === 2 ? 40 : 0) + (igual ? 0 : serve(c, v.mao)) + (rnd() < distracao ? 0 : deles.some((l) => sequencia([...l, c])) ? 14 : 0) - (v.resta < 12 ? valor(c) / 4 : 0) + rnd(); if (p < mp) { mp = p; m = c; }
  }
  return { t: 'larga', c: m };
}
export const conserva = (g) => new Set([...g.maos.flat(), ...g.monte, ...g.lixo, ...g.mortos.flat(), ...g.jogos.flat(2)]).size === 104;
