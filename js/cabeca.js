// A cabeça dos bichos. Pura: recebe a visao() do lugar, nunca o estado da partida, então não tem como trapacear.
//
// Todos pensam igual: imaginam muitas vezes as cartas que não veem, jogam a mão até o fim em cada uma e contam
// quantas levaram. Essa chance vira chance de ganhar a PARTIDA (não a mão), e daí saem o pedido, o corro e a carta.
// O que muda de um bicho para outro é o temperamento, em PERFIL.
import { baralho, forca, manilhaDe, ehManilha, fimDaMao, MODOS, modoDe, grau } from './truco.js';
import { dupla, visao, acoes, ALVO } from './partida.js';

// blefe      chance, a cada vez, de pedir com jogo fraco
// audacia    quanto de vantagem aceita perder para pedir (positivo = pede cedo)
// medo       quanto a mais precisa para aceitar (negativo = paga para ver)
// acredita   quanto leva a sério o pedido dos outros
// distracao  chance de jogar a carta óbvia em vez da melhor
// esconde    chance de cobrir uma carta que não ia ganhar nada
// sinaliza   chance de avisar o parceiro quando tem manilha
// olho       chance de pegar o sinal da outra dupla
export const PERFIL = {
  jacare: { blefe: 0.2, audacia: 0.02, medo: -0.02, acredita: 0.3, distracao: 0.05, esconde: 0.6, sinaliza: 0.6, olho: 0.15 },
  coruja: { blefe: 0.005, audacia: -0.015, medo: 0.01, acredita: 0.75, distracao: 0, esconde: 0.15, sinaliza: 0.4, olho: 0.6 },
  caramelo: { blefe: 0.06, audacia: 0.01, medo: -0.01, acredita: 0.45, distracao: 0.12, esconde: 0.05, sinaliza: 1, olho: 0.25 },
};
export const NEUTRO = { blefe: 0, audacia: 0, medo: 0, acredita: 0.5, distracao: 0, esconde: 0, sinaliza: 0, olho: 0 };

// ---- sinais: o gesto de cada manilha, por naipe (♠ ♥ ♦ ♣) ----
export const GESTO = ['incha a bochecha', 'levanta as orelhas', 'mostra a língua', 'pisca o olho'];
// o sinal que o lugar faria agora: a melhor manilha da mão, ou null
export function sinal(v, perfil, rnd) {
  if (v.ferro) return null;
  const m = v.mao.filter((c) => c && ehManilha(c, v.vira)).sort((a, b) => forca(b, v.vira) - forca(a, v.vira))[0];
  return m && rnd() < perfil.sinaliza ? { j: v.eu, s: m.s } : null;
}
// o parceiro sempre vê; do outro lado, só quem tem olho
export const viu = (s, j, perfil, rnd) => s.j !== j && (dupla(s.j) === dupla(j) || rnd() < perfil.olho);

// ---- a chance de ganhar a partida estando a x b ----
// Conta com o direito de correr na mão de onze: sem isso, com 11 qualquer lixo parece bom de jogar.
const MAOS = [0.1, 0.3, 0.5, 0.7, 0.9];
function tabela({ base, joga, especial: E }) {
  const U = Array.from({ length: 13 }, () => Array(13).fill(0.5));
  for (let b = 0; b <= 12; b++) { U[12][b] = 1; U[b][12] = 0; }
  for (let b = E - 1; b >= 0; b--) { const u = (n) => U[E][Math.min(12, b + n)]; U[E][b] = MAOS.reduce((t, p) => t + Math.max(p + (1 - p) * u(joga), u(base)), 0) / MAOS.length; U[b][E] = 1 - U[E][b]; }
  for (let a = E - 1; a >= 0; a--) for (let b = E - 1; b >= 0; b--) { const f = (n) => (U[Math.min(12, a + n)][b] + U[a][Math.min(12, b + n)]) / 2; U[a][b] = (f(base) + f(joga)) / 2; }
  return U;
}
const TABELA = { paulista: tabela(MODOS.paulista), mineiro: tabela(MODOS.mineiro) };
export const chance = (a, b, modo = 'paulista') => (TABELA[modo] || TABELA.paulista)[Math.min(ALVO, a)][Math.min(ALVO, b)];

// ---- imaginar o resto da mão ----
// cartas viram números de força; a jogada automática é a mesma de escolhe(), em truco.js
function auto(m, vz, j) {
  m.sort((a, b) => a - b);
  if (!vz.length) return m[m.length > 2 ? 1 : m.length - 1];
  let topo = -2, eles = false, nos = false;
  for (const x of vz) { if (x.f > topo) { topo = x.f; eles = nos = false; } if (x.f === topo) { if ((x.j ^ j) & 1) eles = true; else nos = true; } }
  if (nos && !eles) return m[0];
  for (const f of m) if (f > topo) return f;
  return m[0];
}
function termina(h, vaza, res, vez, primeira) {
  let vz = vaza.slice(), j = vez; const r = res.slice();
  for (;;) {
    while (vz.length < 4) {
      const f = primeira ?? auto(h[j], vz, j); primeira = undefined;
      h[j].splice(h[j].indexOf(f), 1); vz.push({ j, f }); j = (j + 1) % 4;
    }
    let topo = -2, q = 0, c = false;
    for (const x of vz) if (x.f > topo) { topo = x.f; q = x.j; c = false; } else if (x.f === topo && ((x.j ^ q) & 1)) c = true;
    r.push(c ? -1 : q % 2); j = c ? vz[0].j : q; vz = [];
    const f = fimDaMao(r); if (f !== null) return f;
  }
}
// `sinais` traz os gestos que vi, { j, s }, e o silêncio do parceiro, { j, calado }: quem costuma avisar e não avisou
// provavelmente não tem manilha. Sem contar o silêncio, os sinais só deixam a dupla otimista e fazem perder.
// a chance de a minha dupla levar a mão: uma por carta de `opcoes` (forças), ou uma só se eu não estiver jogando
export function chances(v, perfil, rnd, sinais = [], N = 60, opcoes = [undefined]) {
  const F = (c) => forca(c, v.vira), k = (c) => c.r * 4 + c.s, d = dupla(v.eu), parceiro = (v.eu + 2) % 4;
  const minha = v.mao.filter((c) => c && c !== '?'), dele = (v.parceiro || []).filter(Boolean);
  const vistas = [...(v.vira ? [v.vira] : []), ...minha, ...dele, ...[...v.vaza, ...v.saiu].map((x) => x.c).filter(Boolean)], fora = new Set(vistas.map(k));
  const vaza = v.vaza.map((x) => ({ j: x.j, f: x.coberta ? -1 : F(x.c) }));
  const base = [0, 1, 2, 3].map((j) => (j === v.eu ? minha.map(F) : j === parceiro && v.parceiro ? dele.map(F) : []));
  const quieto = sinais.find((s) => s.calado);
  for (const s of sinais) { if (s.calado) continue; const c = manilhaDe(v.vira, s.s); if (!fora.has(k(c)) && base[s.j].length < v.quantas[s.j]) { fora.add(k(c)); base[s.j].push(F(c)); } }
  const resto = baralho().filter((c) => !fora.has(k(c))).map(F), falta = v.quantas.map((q, j) => (v.ferro && j === v.eu ? q : q - base[j].length));
  const pediu = v.pedido ? v.pedido.d : v.palavra === null ? null : 1 - v.palavra, soma = opcoes.map(() => 0);
  for (let n = 0; n < N; n++) {
    const quem = pediu === null || pediu === d ? -1 : v.pedido ? v.pedido.j : pediu + 2 * (rnd() < 0.5 ? 0 : 1), serio = quem >= 0 && rnd() < perfil.acredita;
    let h;
    const cala = quieto && rnd() < quieto.calado;
    for (let t = 0; t < 8; t++) {
      let i = 0;
      h = base.map((b, j) => { const m = b.slice(); for (let q = 0; q < falta[j]; q++, i++) { const z = i + Math.floor(rnd() * (resto.length - i)); [resto[i], resto[z]] = [resto[z], resto[i]]; m.push(resto[i]); } return m; });
      if (cala && h[quieto.j].some((f) => f >= 10)) continue;
      if (!serio || Math.max(...h[quem], ...vaza.filter((x) => x.j === quem).map((x) => x.f)) >= 9) break;
    }
    opcoes.forEach((o, i) => { const f = termina(h.map((m) => m.slice()), vaza, v.res, v.vez, o); soma[i] += f === d ? 1 : f < 0 ? 0.5 : 0; });
  }
  return soma.map((s) => s / N);
}

// ---- decidir ----
const chanceDe = chance;
const FOGEM = 0.3; // quanto se espera que corram de um pedido
const SUSTO = [0.1, 0.15, 0.2, 0.22]; // quanto a chance cai se aceitarem: quem paga tem jogo
const FOLGA = [0.02, 0.04, 0.06, 0.07]; // a vantagem que se exige para subir cada degrau
export function decide(v, perfil, rnd, sinais = [], N = 60) {
  const M = modoDe(v), G = (vale) => grau(M, vale), chance = (x, y) => chanceDe(x, y, v.modo), tem = (t) => v.acoes.find((a) => a.t === t), d = dupla(v.eu), [a, b] = [v.pontos[d], v.pontos[1 - d]];
  const jogo = (p, n) => p * chance(a + n, b) + (1 - p) * chance(a, b + n);
  if (!v.acoes.length) return null;
  if (v.fase === 'onze') { const [p] = chances(v, perfil, rnd, sinais, N); return tem(jogo(p, M.joga) > chance(a, b + M.base) + perfil.medo ? 'joga-onze' : 'corre'); }
  const pedir = (p, vale, senao) => { const q = Math.max(0, p - SUSTO[G(vale)]); return FOGEM * chance(a + (v.pedido ? v.pedido.vale : v.valor), b) + (1 - FOGEM) * jogo(q, vale) - senao; };
  if (v.fase === 'pedido') {
    const [p] = chances(v, perfil, rnd, sinais, N), fica = jogo(p, v.pedido.vale), foge = chance(a, b + v.valor), mais = tem('pede');
    if (mais && p > 0.5 && pedir(p, mais.vale, fica) > FOLGA[G(mais.vale)] - perfil.audacia) return mais;
    if (mais && p < 0.35 && G(v.pedido.vale) === 0 && rnd() < perfil.blefe / 4) return mais;
    return tem(fica > foge + perfil.medo ? 'aceita' : 'corre');
  }
  if (v.ferro) { const l = v.acoes.filter((x) => x.t === 'carta'); return l[Math.floor(rnd() * l.length)]; }
  const idx = v.mao.flatMap((c, i) => (c ? [i] : [])), f = idx.map((i) => forca(v.mao[i], v.vira)), ps = chances(v, perfil, rnd, sinais, N, f), p = Math.max(...ps), pede = tem('pede');
  if (pede && p > 0.4 && pedir(p, pede.vale, jogo(p, v.valor)) > FOLGA[G(pede.vale)] - perfil.audacia) return pede;
  if (pede && G(pede.vale) === 0 && p <= 0.4 && rnd() < perfil.blefe) return pede;
  const vz = v.vaza.map((x) => ({ j: x.j, f: x.coberta ? -1 : forca(x.c, v.vira) }));
  // a melhor chance; no empate, a carta mais fraca
  const longe = rnd() < perfil.distracao; let m = longe ? f.indexOf(auto(f.slice(), vz, v.eu)) : 0;
  if (!longe) f.forEach((x, i) => { if (ps[i] > ps[m] + 0.001 || (Math.abs(ps[i] - ps[m]) <= 0.001 && x < f[m])) m = i; });
  const topo = Math.max(-1, ...vz.map((x) => x.f)), cobre = v.res.length && vz.length && f[m] < topo && rnd() < perfil.esconde;
  return { t: 'carta', i: idx[m], ...(cobre && { coberta: true }) };
}

// ---- a mesa ----
// Quem age agora e como. perfis[j] = null é gente: devolve { j, a: null } quando é com ela.
// Na dupla de bichos fala quem tem mais jogo; com gente na dupla, é a gente que responde (ver conselho).
export function vez(g, perfis, rnd, sinais = [[], [], [], []], N = 60) {
  const l = [0, 1, 2, 3].filter((j) => acoes(g, j).length), gente = l.find((j) => !perfis[j]);
  if (gente !== undefined) return { j: gente, a: null };
  const j = l.length < 2 ? l[0] : l.map((x) => [chances(visao(g, x), perfis[x], rnd, sinais[x], 20)[0], x]).sort((a, b) => b[0] - a[0])[0][1];
  return { j, a: decide(visao(g, j), perfis[j], rnd, sinais[j], N) };
}
// o que o parceiro acha que se deve responder
export const conselho = (g, j, perfil, rnd, sinais = []) => decide(visao(g, j), perfil, rnd, sinais).t;
// no começo da mão: quem faz sinal e quem vê. Devolve { feitos, vistos }, vistos[j] = o que o lugar j sabe
export function troca(g, perfis, rnd) {
  const feitos = [0, 1, 2, 3].flatMap((j) => (perfis[j] ? sinal(visao(g, j), perfis[j], rnd) || [] : []));
  return { feitos, vistos: [0, 1, 2, 3].map((j) => {
    const p = (j + 2) % 4, vi = feitos.filter((s) => viu(s, j, perfis[j] || NEUTRO, rnd));
    return perfis[p]?.sinaliza && !g.ferro && !vi.some((s) => s.j === p) ? [...vi, { j: p, calado: perfis[p].sinaliza }] : vi;
  }) };
}
