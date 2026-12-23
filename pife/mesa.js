import { C, largura } from '../js/pix.js';
import { carta, verso } from '../js/cartas.js';
import { NOME } from '../js/bichos.js';
import * as M from '../js/pife.js';
import { R, N, nome, tira } from '../js/baralho.js';
import { criaMesa, placa, Ele, AC, LC } from '../js/carteado.js';
const f = (c) => carta(R(c), N(c)), QUEM = ['voce', 'gato', 'onca', 'mico'], ORDENS = { jogos: 'por jogos', naipe: 'por naipe', numero: 'por número' }, CAIXA = ['VOCÊ', 'GATO', 'ONÇA', 'MICO'];
let memo = {};
function ordena(l, como) { // as cartas na ordem da mão e quais já estão em jogo
  const k = `${como}${[...l].sort().join()}`; if (memo.k === k) return memo; const m = M.arruma(l), n = (a, b) => R(a) - R(b) || N(a) - N(b), s = (a, b) => N(a) - N(b) || R(a) - R(b);
  return (memo = { k, l: como === 'jogos' ? [...m.grupos.flatMap(emOrdem), ...m.fora.sort(s)] : [...l].sort(como === 'naipe' ? s : n), grupos: m.grupos });
}
const emOrdem = (g) => { const o = [...g].sort((a, b) => R(a) - R(b)); return R(o[0]) === 1 && R(o.at(-1)) === 13 ? [...o.slice(1), o[0]] : o; };
const lugarMao = (L, n) => { const d = Math.min(44, (L.W - 12 - LC) / Math.max(1, n - 1)), x = (L.W - LC - d * (n - 1)) / 2; return (i) => Math.round(x + i * d); };
criaMesa({
  id: 'pife', motor: M, lugar: 'bar', quem: QUEM, perfis: [null, { quer: 3, distracao: 0.12 }, { quer: 5, distracao: 0.06 }, { quer: 8, distracao: 0.2 }], alvo: { pe: [206, 290], deitado: [384, 236] },
  ui: () => ({ sel: null, ordem: 'jogos' }), guardaUi: (u) => ({ ordem: ORDENS[u.ordem] ? u.ordem : 'jogos' }), limpaUi: (u) => { u.sel = null; },
  medidas: (W, H, T) => { const y = Math.round(T + (H - AC - 14 - T - AC) / 2); return { monte: [(W >> 1) - 48, y], lixo: [(W >> 1) + 6, y], ym: H - AC - 6 }; },
  origem: (L) => L.monte,
  lugares(g, ui, L) {
    const l = [], b = g.batida; g.monte.forEach((c, i) => l.push({ k: c, img: verso(), x: L.monte[0], y: L.monte[1] - (i === g.monte.length - 1 ? 2 : 0), some: i < g.monte.length - 2 || !!b })); g.lixo.forEach((c, i) => l.push({ k: c, img: f(c), x: L.lixo[0], y: L.lixo[1], some: i < g.lixo.length - 2 || !!b, marca: g.fase === 'oferta' && i === g.lixo.length - 1 ? C.red : 0 }));
    for (const j of [1, 2, 3]) if (b?.j !== j) g.maos[j].forEach((c) => l.push({ k: c, img: verso(), x: [0, L.W * 0.76, L.cx, L.W * 0.24][j] - 21 || 0, y: L.T - 34 || 0, some: true }));
    if (b?.j !== 0) { const o = ordena(g.maos[0], ui.ordem), x = lugarMao(L, o.l.length), novaCarta = g.fase === 'larga' && g.vez === 0 ? g.maos[0].at(-1) : null; o.l.forEach((c, i) => l.push({ k: c, img: f(c), x: x(i), y: L.ym - (ui.sel === c ? 9 : 0), marca: ui.sel === c ? C.blue : c === novaCarta ? C.green : 0 })); }
    if (b) { const n = b.grupos.length, tot = b.grupos.flat().length, vao = 8, d = Math.min(20, (L.W - 10 - vao * (n - 1) - n * LC) / Math.max(1, tot - n)), larg = n * LC + (tot - n) * d + vao * (n - 1); let x = (L.W - larg) / 2; for (const q of b.grupos) { emOrdem(q).forEach((c, i) => l.push({ k: c, img: f(c), x: Math.round(x + i * d), y: L.monte[1] })); x += (q.length - 1) * d + LC + vao; } b.fora.forEach((c) => l.push({ k: c, img: f(c), x: L.lixo[0], y: L.lixo[1], some: true })); }
    return l;
  },
  porCima(p, g, ui, L) {
    if (!g.batida) { const t = String(g.monte.length); placa(p, L.monte[0] + 11, L.monte[1] + 47, largura(t) + 7, 13); p.texto(t, L.monte[0] + 15, L.monte[1] + 50, C.ink); p.texto('MONTE', L.monte[0] + 7, L.monte[1] - 11, C.brown2).texto('LIXO', L.lixo[0] + 9, L.lixo[1] - 11, C.brown2); }
    if (g.batida?.j !== 0 && ui.ordem === 'jogos') { const o = ordena(g.maos[0], ui.ordem), x = lugarMao(L, o.l.length); let i = 0; for (const q of o.grupos) { const a = x(i), b = i + q.length === o.l.length ? x(i + q.length - 1) + LC : x(i + q.length) - 2; p.rect(a, L.ym - 5, b - a, 4, C.ink).rect(a + 1, L.ym - 4, b - a - 2, 2, C.yellow); i += q.length; } }
  },
  placar: (g) => CAIXA.map((n, j) => `${n} ${g.vitorias[j]}`),
  alvos(g, ui, L, m) {
    if (g.fase === 'compra') return [{ id: 'monte', x: L.monte[0], y: L.monte[1], w: LC, h: AC, rotulo: 'Comprar do monte', faz: () => m.age({ t: 'monte' }) }, ...(g.lixo.length ? [{ id: 'lixo', x: L.lixo[0], y: L.lixo[1], w: LC, h: AC, rotulo: `Pegar do lixo: ${nome(g.lixo.at(-1))}`, faz: () => m.age({ t: 'lixo' }) }] : [])];
    if (g.fase !== 'larga') return []; const o = ordena(g.maos[0], ui.ordem), x = lugarMao(L, o.l.length);
    return o.l.map((c, i) => ({ id: `c${c}`, x: x(i), y: L.ym, w: i === o.l.length - 1 ? LC : x(i + 1) - x(i), h: AC, rotulo: `${nome(c)}${o.grupos.flat().includes(c) ? ', em jogo' : ''}`, ligado: ui.sel === c, faz: () => (c === g.pegou ? m.diz('Essa carta acabou de sair do lixo: largue outra.') : ui.sel === c ? m.age({ t: 'larga', c }) : m.muda((u) => { u.sel = c; })) }));
  },
  botoes(g, ui, m) {
    const l = [], pode = (t) => M.acoes(g, 0).some((a) => a.t === t); if (pode('bate')) l.push({ id: 'bate', t: 'Bater!', tecla: 'b', faz: () => m.age({ t: 'bate' }) }); if (pode('passa')) l.push({ id: 'passa', t: 'Deixar passar', cor: 'q', tecla: 'n', faz: () => m.age({ t: 'passa' }) });
    if (pode('monte')) l.push({ id: 'monte', t: 'Monte', cor: 'v', tecla: 'c', faz: () => m.age({ t: 'monte' }) }); if (pode('lixo')) l.push({ id: 'lixo', t: 'Lixo', cor: 'a', tecla: 'x', faz: () => m.age({ t: 'lixo' }) }); if (g.fase === 'larga') l.push({ id: 'larga', t: 'Largar', cor: 'v', tecla: 'l', fora: ui.sel === null, faz: () => m.age({ t: 'larga', c: ui.sel }) });
    if (g.fase !== 'oferta') l.push({ id: 'ordem', t: 'Arrumar', cor: 'q', tecla: 'a', faz: () => { m.muda((u) => { const o = Object.keys(ORDENS); u.ordem = o[(o.indexOf(u.ordem) + 1) % 3]; }); m.diz(`Mão arrumada ${ORDENS[ui.ordem]}.`); } }); return l;
  },
  frase(g, ui) {
    if (g.fase === 'acabou') return g.levou ? `${Ele(QUEM[g.levou])} ganhou a partida.` : 'Você ganhou a partida!'; if (g.fase === 'fim') return `${g.levou ? `${Ele(QUEM[g.levou])} bateu` : 'Você bateu'}. São ${M.ALVO} batidas para ganhar.`;
    if (g.fase === 'oferta') return `${nome(g.lixo.at(-1))[0].toUpperCase() + nome(g.lixo.at(-1)).slice(1)} fecha o seu jogo. Quer bater?`; if (g.fase === 'compra') return g.lixo.length ? 'Sua vez. Compre do monte ou pegue a carta do lixo.' : 'Sua vez. Compre do monte.';
    return M.bate(g.maos[0]) ? 'Você pode bater!' : ui.sel !== null ? `Largar ${nome(ui.sel)}? Toque de novo.` : 'Escolha uma carta para largar.';
  },
  abre: (g) => { const v = (g.pe + 1) % 4; return `${g.pe ? `${Ele(QUEM[g.pe])} deu as cartas` : 'Você deu as cartas'}. ${v ? `${Ele(QUEM[v])} começa` : 'Você começa'}.`; }, pensa: (g, r) => (g.fase === 'larga' ? 380 : 480) + r() * 260,
  narra(e, g) {
    const q = e.j ? Ele(QUEM[e.j]) : 'Você'; if (e.t === 'monte') return { texto: e.j ? `${q} comprou do monte.` : `Veio ${nome(e.c)}.`, som: 'toalha' }; if (e.t === 'lixo') return { texto: `${q} pegou ${nome(e.c)} do lixo.`, som: 'toalha', fala: [e.j, 'lixo'], espera: e.j ? 250 : 0 };
    if (e.t === 'larga') return { texto: `${q} largou ${nome(e.c)}.`, som: 'lata', espera: 120 }; if (e.t === 'vira') return { texto: 'O monte acabou: o lixo virou monte.', som: 'toalha', espera: 500 }; if (e.t === 'passa') return {}; if (e.t === 'bate') return { texto: `${q} bateu${e.doLixo ? ' com a carta do lixo' : ''}!`, som: 'murro', fala: [e.j, 'bate'], espera: 1500 };
  },
  ganhei: (g) => g.levou === 0, venceu: (g, j) => g.levou === j, faixa: (g) => (g.levou ? `${CAIXA[g.levou]} GANHOU` : 'VOCÊ GANHOU!'),
});
