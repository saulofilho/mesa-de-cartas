import { Pix, C, largura } from '../js/pix.js';
import { carta, verso, pip, ROTULO } from '../js/cartas.js';
import * as M from '../js/buraco.js';
import { R, N, nome } from '../js/baralho.js';
import { criaMesa, placa, moldura, Ele, AC, LC } from '../js/carteado.js';
const f = (c) => carta(R(c), N(c)), QUEM = ['voce', 'tucano', 'arara', 'galo'], TIPO = { limpa: 'canastra limpa', suja: 'canastra suja', quinhentos: 'canastra de 500', real: 'canastra real' }, MW = 19, MH = 20;
const minis = {}; function mini(c) { // a carta pequena dos jogos baixados: número e naipe na mesma linha
  const k = c % 52; if (minis[k]) return minis[k]; const p = new Pix(MW, MH).placa(0, 0, MW, MH, C.ink, 2).placa(1, 1, MW - 2, MH - 2, C.cream, 1), t = [1, 2].includes(N(c)) ? C.red : C.ink, r = R(c);
  if (r === 10) p.rect(2, 2, 1, 7, t).letra('O', 4, 2, t); else p.letra(String(ROTULO[r] || r), 3, 2, t); return (minis[k] = p.arte(pip(N(c)), 10, 2, t));
}
const ORD = [0, 1, 3, 2], ordena = (l) => [...l].sort((a, b) => (R(a) === 2) - (R(b) === 2) || ORD[N(a)] - ORD[N(b)] || (R(a) === 1 ? 14 : R(a)) - (R(b) === 1 ? 14 : R(b)) || a - b);
function lugarMao(L, n) { const lin = L.larg && n > 12 ? 2 : 1, q = Math.ceil(n / lin), d = Math.min(L.larg ? 24 : 34, (L.W - 8 - LC) / Math.max(1, q - 1)); return (i) => { const a = Math.floor(i / q), m = a === lin - 1 ? n - q * (lin - 1) : q; return [Math.round((L.W - LC - d * (m - 1)) / 2 + (i % q) * d), L.H - AC - 5 - (lin - 1 - a) * 24, i % q === m - 1 ? LC : d]; }; }
function zonas(g, L) { // onde ficam os jogos de cada dupla
  const topo = L.H - AC - 5 - (L.larg ? 30 : 6), y = L.T + 20; if (L.larg) { const h = (topo - y - 14) / 2; return [[50, y + h + 14, L.W - 56, h], [50, y, L.W - 56, h]]; }
  const w = L.cx - 62 - L.W * 0.1; return [[L.cx + 56, y, w, topo - y - 4], [Math.round(L.W * 0.1), y, w, topo - y - 4]];
}
function jogo(g, L, d, i) { const [x, y, w, h] = zonas(g, L)[d], n = g.jogos[d].length, maior = Math.max(1, ...g.jogos[d].map((l) => l.length)), dx = Math.min(22, (w - MW) / Math.max(1, n - 1)), dy = Math.min(9, (h - MH) / Math.max(1, maior - 1)); return { x: Math.round(x + i * dx), y: Math.round(y), dy, h: Math.round((g.jogos[d][i].length - 1) * dy) + MH, w: Math.min(MW, dx) }; }
const tipo = (l) => M.canastra(M.sequencia(l)), cabe = (g, ui, i) => ui.sel.length && M.pode(g, 0, { t: 'junta', i, cs: ui.sel });
criaMesa({
  id: 'buraco', motor: M, lugar: 'sala', quem: QUEM, duplas: true, perfis: [null, { gula: 0.35, distracao: 0.15, ousa: 0.02 }, { gula: 0.5, distracao: 0.1, ousa: 0.05 }, { gula: 0.8, distracao: 0.25, ousa: 0.15 }], alvo: { pe: [206, 330], deitado: [400, 250] },
  ui: () => ({ sel: [] }), limpaUi: (u) => { u.sel = []; }, medidas: (W, H, T, larg) => ({ monte: larg ? [4, T + 8] : [(W >> 1) - 46, T + 12], lixo: larg ? [4, T + 74] : [(W >> 1) + 4, T + 12], fundoLixo: H - AC - (larg ? 38 : 12) }), origem: (L) => L.monte,
  lugares(g, ui, L) {
    const l = []; g.mortos.flat().forEach((c) => l.push({ k: c, img: verso(), x: L.monte[0], y: L.monte[1], some: true })); g.monte.forEach((c, i) => l.push({ k: c, img: verso(), x: L.monte[0], y: L.monte[1] - (i === g.monte.length - 1 ? 2 : 0), some: i < g.monte.length - 2 }));
    const d = Math.max(0, Math.min(10, (L.fundoLixo - AC - L.lixo[1]) / Math.max(1, g.lixo.length - 1))); g.lixo.forEach((c, i) => l.push({ k: c, img: f(c), x: L.lixo[0], y: Math.round(L.lixo[1] + i * d) }));
    for (const j of [1, 2, 3]) g.maos[j].forEach((c) => l.push({ k: c, img: verso(), x: ([0, L.W * 0.76, L.cx, L.W * 0.24][j] || 0) - 21, y: (L.T || 0) - 34, some: true }));
    g.jogos.forEach((js, e) => js.forEach((q, i) => { const z = jogo(g, L, e, i); q.forEach((c, k) => l.push({ k: c, img: mini(c), x: z.x, y: Math.round(z.y + k * z.dy) })); }));
    const o = ordena(g.maos[0]), pos = lugarMao(L, o.length), novas = g.fase === 'mesa' && g.vez === 0 ? new Set(g.novas) : new Set(); o.forEach((c, i) => { const [x, y] = pos(i); l.push({ k: c, img: f(c), x, y: y - (ui.sel.includes(c) ? 9 : 0), marca: ui.sel.includes(c) ? C.blue : novas.has(c) ? C.green : 0 }); }); return l;
  },
  enfeita(p, g, ui, L) { zonas(g, L).forEach(([x, y], d) => { const t = `${d ? 'ELES' : 'NÓS'}${g.pegou[d] ? ' - COM MORTO' : ''}`; p.rect(x - 2, y - 11, largura(t) + 5, 10, C.blue2).texto(t, x, y - 9, C.cream); }); if (!g.lixo.length) p.placa(L.lixo[0], L.lixo[1], LC, AC, C.blue2, 2).texto('LIXO', L.lixo[0] + 10, L.lixo[1] + 26, C.blue3); },
  porCima(p, g, ui, L) {
    const t = String(g.monte.length); placa(p, L.monte[0] + 12, L.monte[1] + 44, largura(t) + 7, 13); p.texto(t, L.monte[0] + 16, L.monte[1] + 47, C.ink);
    g.jogos.forEach((js, d) => js.forEach((q, i) => { const k = tipo(q), z = jogo(g, L, d, i), c = d === 0 && g.vez === 0 && g.fase === 'mesa' && cabe(g, ui, i) ? C.green3 : k ? (k === 'suja' ? C.gray : C.yellow) : 0; if (c) moldura(p, z.x - 1, z.y - 1, MW + 2, z.h + 2, c); }));
    [1, 2, 3].forEach((j) => { const n = String(g.maos[j].length), x = [0, L.W * (L.larg ? 0.84 : 0.76), L.cx, L.W * (L.larg ? 0.16 : 0.24)][j] + 12 | 0; placa(p, x, L.T - 12, largura(n) + 7, 13, C.white); p.texto(n, x + 4, L.T - 9, C.ink); });
  },
  placar: (g) => [`NÓS ${g.pontos[0]}`, `ELES ${g.pontos[1]}`],
  alvos(g, ui, L, m) {
    if (g.fase === 'compra') return [{ id: 'monte', x: L.monte[0], y: L.monte[1], w: LC, h: AC, rotulo: `Comprar do monte, ${g.monte.length} cartas`, faz: () => m.age({ t: 'monte' }) }, ...(g.lixo.length ? [{ id: 'lixo', x: L.lixo[0], y: L.lixo[1], w: LC, h: L.fundoLixo - L.lixo[1], rotulo: `Pegar o lixo: ${g.lixo.map(nome).join(', ')}`, faz: () => m.age({ t: 'lixo' }) }] : [])];
    const o = ordena(g.maos[0]), pos = lugarMao(L, o.length); return [...g.jogos[0].map((q, i) => { const z = jogo(g, L, 0, i), k = tipo(q); return { id: `j${i}`, x: z.x, y: z.y, w: z.w, h: z.h, rotulo: `Jogo da dupla: ${nome(q[0])} a ${nome(q.at(-1))}, ${q.length} cartas${k ? `, ${TIPO[k]}` : ''}${cabe(g, ui, i) ? '. Juntar as escolhidas aqui' : ''}`, faz: () => (cabe(g, ui, i) ? m.age({ t: 'junta', i, cs: ui.sel }) : m.diz(ui.sel.length ? 'Essas cartas não cabem nesse jogo, ou deixariam você sem carta.' : 'Escolha cartas da mão e toque no jogo para juntar.')) }; }),
      ...o.map((c, i) => { const [x, y, w] = pos(i); return { id: `c${c}`, x, y: y - (ui.sel.includes(c) ? 9 : 0), w, h: AC, rotulo: nome(c), ligado: ui.sel.includes(c), faz: () => m.muda((u) => { u.sel = u.sel.includes(c) ? u.sel.filter((z) => z !== c) : [...u.sel, c]; }) }; })];
  },
  botoes(g, ui, m) {
    if (g.fase === 'compra') return [{ id: 'monte', t: 'Monte', cor: 'v', tecla: 'c', faz: () => m.age({ t: 'monte' }) }, { id: 'lixo', t: `Lixo (${g.lixo.length})`, cor: 'a', tecla: 'x', fora: !g.lixo.length, faz: () => m.age({ t: 'lixo' }) }];
    const js = g.jogos[0].map((_, i) => i).filter((i) => cabe(g, ui, i)), b = { t: 'baixa', cs: ui.sel }, l = { t: 'larga', c: ui.sel[0] };
    return [{ id: 'baixa', t: 'Baixar', cor: 'v', tecla: 'b', fora: !M.pode(g, 0, b), faz: () => m.age(b) }, ...(js.length === 1 ? [{ id: 'junta', t: 'Juntar', cor: 'a', tecla: 'j', faz: () => m.age({ t: 'junta', i: js[0], cs: ui.sel }) }] : []), { id: 'larga', t: 'Largar', tecla: 'l', fora: ui.sel.length !== 1 || !M.pode(g, 0, l), faz: () => m.age(l) }, ...(ui.sel.length > 1 ? [{ id: 'nada', t: 'Desmarcar', cor: 'q', tecla: 'escape', faz: () => m.muda((u) => { u.sel = []; }) }] : [])];
  },
  frase(g, ui) {
    if (g.fase === 'acabou') return `${g.levou ? 'Eles ganharam' : 'Vocês ganharam'} a partida por ${g.pontos[g.levou]} a ${g.pontos[1 - g.levou]}.`; if (g.fase === 'fim') return `Fim da mão. Está ${g.pontos[0]} a ${g.pontos[1]}.`; if (g.fase === 'compra') return g.lixo.length ? 'Sua vez. Compre do monte ou pegue o lixo inteiro.' : 'Sua vez. Compre do monte.';
    const s = ui.sel; if (!s.length) return 'Baixe jogos, se quiser, e largue uma carta.'; if (g.jogos[0].some((_, i) => cabe(g, ui, i))) return s.length === 1 ? 'Essa carta cabe num jogo de vocês, ou pode ser largada.' : 'Essas cartas cabem num jogo de vocês.';
    if (s.length === 1) return `${nome(s[0])[0].toUpperCase() + nome(s[0]).slice(1)}: largue, ou escolha mais cartas.`; if (s.length === 2) return 'Falta pelo menos uma carta para a sequência.'; const q = M.sequencia(s); return !q ? 'Isso não é uma sequência do mesmo naipe.' : M.pode(g, 0, { t: 'baixa', cs: s }) ? `Sequência de ${q.l.length} cartas${q.curinga >= 0 ? ', com curinga' : ''}: pode baixar.` : 'Sem canastra limpa, você não pode ficar sem cartas.';
  },
  abre: (g) => { const v = (g.pe + 1) % 4; return `${g.pe ? `${Ele(QUEM[g.pe])} deu as cartas` : 'Você deu as cartas'}. ${v ? `${Ele(QUEM[v])} começa` : 'Você começa'}.`; }, pensa: (g, r) => (g.fase === 'compra' ? 450 : 330) + r() * 220,
  narra(e, g) {
    const q = e.j ? Ele(QUEM[e.j]) : 'Você'; if (e.t === 'monte') return { texto: e.j ? `${q} comprou do monte.` : `Veio ${nome(e.c)}.`, som: 'toalha' }; if (e.t === 'lixo') return { texto: `${q} pegou o lixo, ${e.n} ${e.n === 1 ? 'carta' : 'cartas'}.`, som: 'toalha', fala: [e.j, 'lixo'], espera: 300 }; if (e.t === 'larga') return { texto: `${q} largou ${nome(e.c)}.`, som: 'toalha', espera: 120 };
    if (e.t === 'baixa' || e.t === 'junta') return { texto: e.canastra ? `${q} fez uma ${TIPO[e.canastra]}!` : `${q} ${e.t === 'baixa' ? 'baixou' : 'juntou'} ${e.cs.length} ${e.cs.length === 1 ? 'carta' : 'cartas'}.`, som: e.canastra ? 'copo' : 'grao', fala: e.canastra ? [e.j, 'canastra'] : null, espera: e.canastra ? 900 : 150 };
    if (e.t === 'morto') return { texto: `${q} pegou o morto${e.direta ? '' : ' e joga com ele na próxima vez'}.`, som: 'toalha', fala: [e.j, 'morto'], espera: 900 }; if (e.t === 'vira-morto') return { texto: 'O monte acabou: um morto virou monte.', som: 'toalha', espera: 800 }; if (e.t === 'mao') return { texto: e.bateu === null ? 'O monte acabou. Fim da mão.' : `${e.bateu ? Ele(QUEM[e.bateu]) : 'Você'} bateu!`, som: 'murro', fala: e.bateu === null ? null : [e.bateu, 'bate'], espera: 1200 };
  },
  ganhei: (g) => g.levou === 0, venceu: (g, j) => g.levou === j % 2, faixa: (g) => (g.levou ? 'ELES GANHARAM' : 'GANHAMOS!'),
  recontagem(g) { const [a, b] = g.conta, l = (n, k) => [n, a[k], b[k]]; return { titulo: g.bateu === null ? 'O monte acabou' : `${g.bateu ? Ele(QUEM[g.bateu]) : 'Você'} bateu`, cabeca: ['', 'Nós', 'Eles'], linhas: [l('Cartas na mesa', 'mesa'), ['Canastras', ...[a, b].map((x) => (x.canastras.length ? `${x.canastras.length}: ${x.premio}` : 0))], l('Cartas na mão', 'mao'), l('Sem usar o morto', 'morto'), l('Batida', 'batida'), l('Nesta mão', 'total'), ['Placar', ...g.pontos]] }; },
});
