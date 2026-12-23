import { C } from '../js/pix.js';
import { carta, verso, tampinha } from '../js/cartas.js';
import * as M from '../js/escopa.js';
import { R, N, nome } from '../js/baralho.js';
import { criaMesa, por, placa, AC, LC } from '../js/carteado.js';
import { largura } from '../js/pix.js';
const f = (c) => carta(R(c), N(c)), lista = (l) => (l.length < 2 ? l.map(nome).join('') : `${l.slice(0, -1).map(nome).join(', ')} e ${nome(l.at(-1))}`);
const opcoes = (g, c) => M.acoes(g, 0).filter((a) => a.c === c).sort((a, b) => b.pega.includes(M.BELO) - a.pega.includes(M.BELO) || b.pega.length - a.pega.length);
const escolha = (g, ui) => { const o = ui.sel === null ? [] : opcoes(g, ui.sel); return o.length ? o[ui.op % o.length] : null; };
criaMesa({
  id: 'escopa', motor: M, lugar: 'praca', quem: ['voce', 'capivara'], perfis: [null, { distracao: 0.06 }], alvo: { pe: [206, 306], deitado: [384, 236] },
  ui: () => ({ sel: null, op: 0 }), limpaUi: (u) => { u.sel = null; u.op = 0; },
  medidas: (W, H, T, larg) => ({ mao: [0, 1, 2].map((i) => [(W >> 1) - 69 + i * 48, H - AC - 5]), monte: larg ? [-10, H - AC - 5] : [Math.round(W * 0.13), H - AC - 8], meu: larg ? [W - 32, H - AC - 5] : [Math.round(W * 0.79), H - AC - 8], dela: larg ? [W - 34, T + 6] : [Math.round(W * 0.79), T + 6], zona: larg ? [4, T + 10, W - 44, H - AC - 14] : [Math.round(W * 0.24), T + 6, Math.round(W * 0.75), H - AC - 12], larg }),
  origem: (L) => L.monte,
  lugares(g, ui, L) {
    const l = [], [x0, y0, x1, y1] = L.zona, n = g.mesa.length, col = L.larg ? 4 : Math.max(6, Math.ceil(n / 2)), lin = Math.ceil(n / col) || 1, dx = Math.min(46, (x1 - x0 - LC) / Math.max(1, Math.min(n, col) - 1)), dy = Math.min(64, (y1 - y0 - AC) / Math.max(1, lin - 1)), marcas = g.marca || escolha(g, ui)?.pega || [];
    g.monte.forEach((c, i) => l.push({ k: c, img: verso(), x: L.monte[0], y: L.monte[1] - (i === g.monte.length - 1 ? 2 : 0), some: i < g.monte.length - 2 }));
    g.montes.forEach((m, j) => m.forEach((c, i) => l.push({ k: c, img: verso(), x: (j ? L.dela : L.meu)[0], y: (j ? L.dela : L.meu)[1] - (i === m.length - 1 && i ? 2 : 0), some: i < m.length - 2 })));
    const larguraLinha = (Math.min(n, col) - 1) * dx + LC, sx = x0 + (x1 - x0 - larguraLinha) / 2; g.mesa.forEach((c, i) => l.push({ k: c, img: f(c), x: Math.round(sx + (i % col) * dx), y: Math.round(y0 + Math.floor(i / col) * dy), marca: marcas.includes(c) ? C.green3 : 0, selo: marcas.includes(c) }));
    g.maos[1].forEach((c, i) => l.push({ k: c, img: verso(), x: L.cx - 21 + i * 4 || 0, y: L.T - 30 || 0, some: true }));
    const vaga = g.maos[0].length === 1 ? [1] : g.maos[0].length === 2 ? [0.5, 1.5] : [0, 1, 2]; g.maos[0].forEach((c, i) => l.push({ k: c, img: f(c), x: L.mao[0][0] + vaga[i] * 48, y: L.mao[0][1] - (ui.sel === c ? 7 : 0) }));
    return l;
  },
  porCima(p, g, ui, L) { [L.meu, L.dela].forEach(([x, y], j) => { for (let i = 0; i < Math.min(g.escopas[j], 5); i++) por(p, tampinha(j ? C.blue : C.red, C.cream), x - 10 - (L.larg ? 0 : 0), y + 2 + i * 9, 1); }); if (g.monte.length) { const t = String(g.monte.length), x = Math.max(2, L.monte[0] + 12); placa(p, x, L.monte[1] + 44, largura(t) + 7, 13); p.texto(t, x + 4, L.monte[1] + 47, C.ink); } },
  placar: (g) => [`VOCÊ ${g.pontos[0]}`, `CAPIVARA ${g.pontos[1]}`],
  alvos: (g, ui, L, m) => g.maos[0].map((c, i) => { const v = g.maos[0].length === 1 ? [1] : g.maos[0].length === 2 ? [0.5, 1.5] : [0, 1, 2], o = opcoes(g, c), leva = o[0].pega.length; return { id: `c${c}`, x: L.mao[0][0] + v[i] * 48, y: L.mao[0][1], w: LC, h: AC, rotulo: `${nome(c)}: ${!leva ? 'fica na mesa' : o.length > 1 ? `${o.length} jeitos de somar 15` : `leva ${lista(o[0].pega)}`}`, faz: () => (o.length === 1 ? m.age(o[0]) : ui.sel === c ? m.age(escolha(g, ui)) : m.muda((u) => { u.sel = c; u.op = 0; })) }; }),
  botoes: (g, ui, m) => (escolha(g, ui) ? [{ id: 'pega', t: 'Pegar', cor: 'v', tecla: 'p', faz: () => m.age(escolha(g, ui)) }, { id: 'outra', t: 'Outra soma', cor: 'q', tecla: 'o', faz: () => m.muda((u) => { u.op++; }) }] : []),
  frase(g, ui) { if (g.fase === 'acabou') return `${g.levou ? 'A Capivara ganhou' : 'Você ganhou'} por ${Math.max(...g.pontos)} a ${Math.min(...g.pontos)}.`; if (g.fase === 'fim') return `Fim da mão. Você ${g.pontos[0]}, Capivara ${g.pontos[1]}.`; const e = escolha(g, ui); if (e) return `${nome(e.c)[0].toUpperCase() + nome(e.c).slice(1)} leva ${lista(e.pega)}.`; return M.acoes(g, 0).some((a) => a.pega.length) ? 'Sua vez. Dá para somar 15.' : 'Sua vez. Nada soma 15: deixe uma carta na mesa.'; },
  abre: (g) => (g.abriu ? `A mesa abriu somando ${g.abriu * 15}: ${g.abriu > 1 ? 'duas escopas' : 'uma escopa'} para ${g.pe ? 'a Capivara' : 'você'}.` : `${g.pe ? 'A Capivara deu as cartas. Você começa.' : 'Você deu as cartas. A Capivara começa.'}`),
  etapa: (g, j, a) => (a.pega.length ? { g: { ...g, maos: g.maos.map((m) => m.filter((c) => c !== a.c)), mesa: [...g.mesa, a.c], marca: [a.c, ...a.pega] }, espera: j ? 1000 : 450, texto: `${j ? 'A Capivara joga' : 'Você joga'} ${nome(a.c)}.` } : null),
  narra(e, g) {
    if (e.t === 'joga') { const q = e.j ? 'A Capivara' : 'Você'; return { texto: e.escopa ? `Escopa! ${q} limpou a mesa.` : e.pega.length ? `${q} levou ${e.pega.length + 1} cartas.` : `${q} deixou ${nome(e.c)}.`, som: e.escopa ? 'copo' : e.pega.length ? 'grao' : 'toalha', fala: e.escopa ? [e.j, 'escopa'] : e.pega.includes(M.BELO) || (e.c === M.BELO && e.pega.length) ? [e.j, 'belo'] : null, espera: e.escopa ? 900 : 350 }; }
    if (e.t === 'da') return { texto: e.resta ? 'Mais três cartas para cada um.' : 'As últimas três cartas de cada um.', som: 'toalha', espera: 500 }; if (e.t === 'sobra') return { texto: `A sobra fica com ${e.j ? 'a Capivara' : 'você'}, que levou por último.`, espera: 1000 };
  },
  ganhei: (g) => g.levou === 0, venceu: (g, j) => g.levou === j, faixa: (g) => (g.levou ? 'ELA GANHOU' : 'VOCÊ GANHOU!'),
  recontagem(g) { const k = g.conta, l = (n, x) => [n, ...[0, 1].map((j) => `${x.n[j]}${x.p[j] ? ` (+${x.p[j]})` : ''}`)]; return { titulo: 'A conta da mão', cabeca: ['', 'Você', 'Capivara'], linhas: [l('Cartas', k.cartas), l('Ouros', k.ouros), ['Sete belo', ...k.belo.p.map((p) => (p ? 'Sim (+1)' : 'Não'))], l('Setenta', k.setenta), l('Escopas', k.escopas), ['Nesta mão', ...k.total], ['Placar', ...g.pontos]] }; },
});
