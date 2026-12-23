// Põe perfis para se enfrentar e mede. node tools/arena.mjs [partidas] [só as linhas com este texto]
import { nova, proxima, acoes, aplica, visao } from '../js/partida.js';
import { escolhe } from '../js/truco.js';
import { PERFIL, NEUTRO, vez, troca, chances } from '../js/cabeca.js';
import { rng } from '../js/pix.js';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';

const tem = (v, t) => v.acoes.find((a) => a.t === t);
const carta = (v) => (v.ferro ? tem(v, 'carta') : { t: 'carta', i: v.mao.indexOf(escolhe(v.mao.filter(Boolean), v.vaza, v.vira, v.eu)) });
// adversários de mentira, para procurar furos
export const BURRO = {
  acaso: (v, r) => v.acoes[Math.floor(r() * v.acoes.length)],
  simples: (v) => tem(v, 'aceita') || tem(v, 'joga-onze') || carta(v),       // joga certinho, nunca pede, nunca corre
  pidao: (v) => tem(v, 'pede') || tem(v, 'aceita') || tem(v, 'joga-onze') || carta(v), // pede tudo, sempre
  trucador: (v) => (v.valor === 1 && !v.pedido && tem(v, 'pede')) || tem(v, 'aceita') || tem(v, 'joga-onze') || carta(v),
};
// lugares: nome de perfil, objeto de perfil ou função
export function partida(semente, lugares, conta, N = 40) {
  const r = rng(semente * 7919 + 13), f = lugares.map((x) => (typeof x === 'function' ? x : null)), p = lugares.map((x, j) => (f[j] ? NEUTRO : PERFIL[x] || x));
  let g = nova(semente), s = troca(g, p, r), maos = 1;
  while (g.fase !== 'acabou') {
    if (g.fase === 'fim') { g = proxima(g); s = troca(g, p, r); maos++; }
    const l = [0, 1, 2, 3].filter((j) => acoes(g, j).length), b = l.find((j) => f[j]);
    const { j, a } = b !== undefined ? { j: b, a: f[b](visao(g, b), r) } : vez(g, p, r, s.vistos, N);
    if (conta) conta(g, j, a, s);
    g = aplica(g, j, a).g;
  }
  return { d: g.pontos[0] === 12 ? 0 : 1, maos, g };
}
// `n` partidas trocando de lado a cada uma, a partir da semente `de`; devolve quantas a dupla `a` ganhou
export function duelo(a, b, n, de = 0) { let v = 0; for (let i = de; i < de + n; i++) { const t = i % 2, l = t ? [b[0], a[0], b[1], a[1]] : [a[0], b[0], a[1], b[1]]; if (partida(i, l).d === t) v++; } return v; }

// ---- o relatório, repartido entre os núcleos ----
const B = Object.keys(PERFIL), par = (x) => [x, x], mudo = (x) => ({ ...PERFIL[x], sinaliza: 0 }), LUG = ['caramelo', 'coruja', 'caramelo', 'jacare'];
const DUELOS = {
  mesa: [[NEUTRO, 'caramelo'], ['coruja', 'jacare']],
  ...Object.fromEntries([['coruja', 'jacare'], ['coruja', 'caramelo'], ['jacare', 'caramelo']].map(([x, y]) => [`${x} x ${y}`, [par(x), par(y)]])),
  ...Object.fromEntries(Object.keys(BURRO).flatMap((k) => B.map((x) => [`${x} x ${k}`, [par(x), par(BURRO[k])]]))),
  'mesa, sinais mudo no caramelo': [[NEUTRO, mudo('caramelo')], ['coruja', 'jacare']],
  'mesa, sinais que só você vê': [[NEUTRO, 'caramelo'], ['coruja', 'jacare'].map((x) => ({ ...PERFIL[x], olho: 0 }))],
  'mesa, sinais do caramelo': [[NEUTRO, 'caramelo'], ['coruja', 'jacare']],
  ...Object.fromEntries(B.map((x) => [`${x} com sinais x ${x} mudo`, [par(x), par(mudo(x))]])),
};
export function jeito(n, de = 0) {
  const e = Object.fromEntries(B.map((x) => [x, { pede: 0, blefe: 0, ouve: 0, corre: 0, cobre: 0, cartas: 0 }])), r = rng(de + 3), t = { maos: 0, 1: 0, 3: 0, 6: 0, 9: 0, 12: 0 };
  for (let i = de; i < de + n; i++) partida(i, LUG, (g, j, a) => {
    const x = e[LUG[j]], fim = aplica(g, j, a).ev.find((z) => z.t === 'mao'); if (fim) { t.maos++; if (fim.vale) t[fim.vale]++; }
    if (g.fase === 'pedido') { x.ouve++; if (a.t === 'corre') x.corre++; }
    if (g.fase !== 'joga') return;
    if (a.t === 'pede') { x.pede++; if (chances(visao(g, j), NEUTRO, r, [], 60)[0] < 0.42) x.blefe++; } else { x.cartas++; if (a.coberta) x.cobre++; }
  });
  return { e, t };
}
if (!isMainThread) parentPort.on('message', ([k, n, de]) => parentPort.postMessage(k === 'jeito' ? jeito(n, de) : duelo(...DUELOS[k], n, de)));
// roda as linhas pedidas em vários núcleos: { linha: [um resultado por parte] }
export async function mede(linhas, n, F = 4) {
  const fila = linhas.flatMap((k) => Array.from({ length: F }, (_, i) => [k, Math.ceil(n / F), i * Math.ceil(n / F)])), res = {};
  await Promise.all(Array.from({ length: Math.min(8, Math.max(1, availableParallelism() - 2)) }, () => new Promise((ok, erro) => {
    const w = new Worker(new URL(import.meta.url)); let k; const mais = () => { const x = fila.shift(); if (!x) { w.terminate(); return ok(); } k = x[0]; w.postMessage(x); };
    w.on('error', erro); w.on('message', (m) => { (res[k] ||= []).push(m); mais(); }); mais();
  })));
  return res;
}
export const LINHAS = [...Object.keys(DUELOS), 'jeito'];
if (isMainThread && import.meta.main) {
  const n = Number(process.argv[2] || 1000), so = process.argv[3], F = 4, t0 = Date.now(), pc = (x) => `${(x * 100).toFixed(1)}%`;
  const res = await mede(LINHAS.filter((k) => !so || k.includes(so)), n, F);
  const N = Math.ceil(n / F) * F; console.log(`${N} partidas por linha, margem de uns ${(98 / Math.sqrt(N)).toFixed(1)} pontos\n`);
  for (const k of Object.keys(DUELOS)) if (res[k]) console.log(`${(k === 'mesa' ? 'neutro + caramelo x coruja + jacare' : k).padEnd(38)}${pc(res[k].reduce((a, b) => a + b, 0) / N)}`);
  if (res.jeito) {
    const soma = (f) => res.jeito.reduce((a, x) => a + f(x), 0); console.log();
    for (const x of B) { const y = (c) => soma((z) => z.e[x][c]); console.log(`${x.padEnd(9)} ${pc(y('pede') / y('cartas'))} pedidos por carta, ${pc(y('blefe') / y('pede'))} blefe; corre de ${pc(y('corre') / y('ouve'))}; cobre ${pc(y('cobre') / y('cartas'))}`); }
    const m = soma((z) => z.t.maos); console.log(`${(m / N).toFixed(1)} mãos por partida; mãos por valor: ${[1, 3, 6, 9, 12].map((v) => `${v}: ${pc(soma((z) => z.t[v]) / m)}`).join('  ')}`);
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
