// A mesa do truco: desenha, ouve o jogador e conta a história. Quem sabe as regras é partida.js; quem pensa é cabeca.js.
import { Pix, C, pinta, rng, largura } from '../js/pix.js';
import { sentado, GESTOS, NOME } from '../js/bichos.js';
import { carta, verso, pip, LC, AC } from '../js/cartas.js';
import { boteco, milho, feijao, letreiro } from '../js/mesas.js';
import { ORDEM, manilha, forca, ehManilha, manilhaDe, modoDe, grau } from '../js/truco.js';
import { nova, proxima, acoes, aplica, visao, nomeDoPedido } from '../js/partida.js';
import { PERFIL, GESTO, vez, troca, conselho } from '../js/cabeca.js';
import { fala as frase, CONSELHO } from '../js/falas.js';
import { toca, mudo } from '../js/som.js';

import { ajustes, ajusta, contaTruco, fimDePartida, TRUCO as CHAVE } from '../js/ajustes.js';
const $ = (i) => document.getElementById(i);
const QUEM = ['voce', 'coruja', 'caramelo', 'jacare'], P = [null, PERFIL.coruja, PERFIL.caramelo, PERFIL.jacare];
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
const NR = { 1: 'ás', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 11: 'valete', 12: 'dama', 13: 'rei' }, NS = ['espadas', 'copas', 'ouros', 'paus'], RT = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const nome = (c) => `${NR[c.r]} de ${NS[c.s]}`, art = (r) => (r === 12 ? 'a ' : 'o ') + NR[r], ele = (j) => (j === 1 ? 'a Coruja' : j === 2 ? 'o Caramelo' : j === 3 ? 'o Jacaré' : 'você'), Ele = (j) => ele(j)[0].toUpperCase() + ele(j).slice(1);
const pts = (n) => `${n} ${n === 1 ? 'ponto' : 'pontos'}`;

// ---------- o que fica guardado ----------
const semente = () => Math.floor(Math.random() * 2 ** 32);
const rnd = rng(semente()), partida = () => nova(semente(), undefined, ops.modo);
let g, sinais, conta = contaTruco(), ops = ajustes();
function guarda() { try { localStorage.setItem(CHAVE, JSON.stringify({ g, sinais, conta })); } catch { /* sem espaço ou modo privado: joga sem guardar */ } }
function busca() {
  try {
    const x = JSON.parse(localStorage.getItem(CHAVE)); if (!x) return false;
    conta = contaTruco(x.conta);
    // só aceita uma partida que o motor reconheça
    [0, 1, 2, 3].forEach((j) => visao(x.g, j)); if (!x.sinais?.vistos || (!['fim', 'acabou'].includes(x.g.fase) && ![0, 1, 2, 3].some((j) => acoes(x.g, j).length))) return false;
    g = x.g; sinais = x.sinais; return true;
  } catch { return false; }
}

// ---------- a cena ----------
// o que está na tela agora; as regras correm na frente, a cena vem atrás contando
const S = { vaza: [], res: [], pontos: [0, 0], baloes: {}, gesto: {}, ativo: null, dadas: 3, leva: null, faixa: null, treme: 0, valor: 1 };
let L, fundo, quadro = 0, sobre = -1, giro = 0, ocupado = false, cobrir = false, teclado = false;
const ms = (t) => t * ops.ritmo, dorme = (t) => new Promise((r) => setTimeout(r, ms(t)));
const por = (p, s, x, y, d = 3) => p.sombra(s, x + d - 1, y + d).blit(s, x, y);

function medidas() {
  const r = $('cena').getBoundingClientRect(), D = window.devicePixelRatio || 1; if (r.width < 50 || r.height < 50) return;
  const s = Math.max(1, Math.floor(Math.min(r.width / 210, r.height / 246) * D)) / D, W = Math.ceil(r.width / s), H = Math.ceil(r.height / s), f = boteco(W, H), t = f.T, cx = W >> 1, larg = W < 330, baixo = larg && H < 400;
  fundo = f.p; const my = larg ? t + (baixo ? 5 : 14) : t + 8, sob = baixo ? 24 : 36, mao = [0, 1, 2].map((i) => [cx - 69 + i * 48, H - AC - 5]);
  const vira = larg ? [cx + 1, my + sob + AC + (baixo ? 5 : 12)] : [Math.round(W * 0.735), t + 14];
  L = { s, W, H, T: t, cx, larg, mao, vaza: [[cx - 21, my + sob], [cx + 25, my + sob / 2], [cx - 21, my], [cx - 67, my + sob / 2]], vira, my,
    boca: [[cx, H - 74], [larg ? W - 34 : Math.round(W * 0.74), t], [cx, t], [larg ? 34 : Math.round(W * 0.26), t]],
    vale: larg ? [4, vira[1] + 14] : [cx - 122, H - 58], man: larg ? [vira[0] + 48, vira[1] + 14] : [vira[0] - 6, vira[1] + 68],
    grao: larg ? [[4, H - 44], [W - 33, H - 44]] : [[Math.round(W * 0.115), H - 46], [Math.round(W * 0.8), H - 46]] };
  $('tela').style.cssText = `width:${W * s}px;height:${H * s}px`;
  cartas.forEach((b, i) => Object.assign(b.style, { left: `${mao[i][0] * s}px`, top: `${mao[i][1] * s}px`, width: `${LC * s}px`, height: `${AC * s}px` }));
  desenha();
}
const placa = (p, x, y, w, h, c = C.cream) => p.placa(x + 1, y + 2, w, h, C.yellow2, 2).placa(x, y, w, h, C.ink, 2).placa(x + 1, y + 1, w - 2, h - 2, c, 1);
function balao(p, j, txt) {
  // os lados falam por cima da cabeça, para não tampar a vira nem o balão do Caramelo
  const w = largura(txt, { gordo: true }) + 13, alto = j % 2 === 1, em = j === 0 || alto, b = new Pix(w, 27).placa(1, em ? 1 : 6, w - 2, 19, C.white, 2), [x, y] = L.boca[j], larg = L.larg;
  const px = Math.max(j === 1 && !larg ? L.cx + 84 : 2, Math.min(j === 3 && !larg ? L.cx - 84 - w : L.W - w - 2, x - (w >> 1))), m = Math.max(8, Math.min(w - 9, x - px));
  b.poly(em ? [[m - 4, 19], [m, 25], [m + 4, 19]] : [[m - 4, 7], [m, 1], [m + 4, 7]], C.white).texto(txt, 7, em ? 8 : 13, C.red, { gordo: true }); b.contorno();
  p.blit(b, px, alto ? Math.max(8, y - 80) : em ? L.H - AC - 34 : y - 5);
}
function desenha() {
  if (!L || !g) return;
  let p = fundo.copia(); const T = L.T;
  for (const j of [3, 2, 1]) { // os bichos, cortados na beira da mesa
    const b = sentado(QUEM[j], S.gesto[j] || 'quieto'), [x, y] = L.boca[j], bob = !calmo.matches && (S.ativo === j ? quadro % 2 : (quadro + j * 2) % 7 === 0) ? 1 : 0;
    for (let v = 0; v < 55; v++) for (let u = 0; u < 42; u++) { const c = b.d[v * 42 + u]; if (c && y - 54 + v + bob < T) p.set(x - 21 + u, y - 54 + v + bob, c); }
    if (S.ativo === j) p.blit(new Pix(11, 8).poly([[1, 1], [10, 1], [5.5, 6]], C.yellow).contorno(), x - 5, y - 62 + bob);
  }
  const [vx, vy] = L.vira; [0, 1, 2].forEach((i) => por(p, verso(), vx - 30 - i, vy - 4 - i, i ? 1 : 3)); if (g.vira) por(p, carta(g.vira.r, g.vira.s), vx, vy);
  { const [x, y] = L.man, m = g.vira && String(RT[manilha(g.vira)] || manilha(g.vira)); placa(p, x - 1, y, 49, 27, C.yellow3); if (m) p.texto('MANILHA', x + 3, y + 4, C.ink).letra(m, x + 20, y + 14, C.red, { gordo: true, alto: true });
    else [3, 1, 0, 2].forEach((n, i) => { const c = manilhaDe(null, n), a = x + 5 + (i % 2) * 22, b = y + 4 + (i >> 1) * 11, cor = n % 3 ? C.red : C.ink; p.letra(String(RT[c.r] || c.r), a, b, cor).arte(pip(n), a + 8, b, cor); }); }
  { const [x, y] = L.vale; placa(p, x, y, 46, 27, S.valor > 1 ? C.red : C.cream); const t = `VALE ${S.valor}`; p.texto(t, x + ((47 - largura(t)) >> 1), y + 4, S.valor > 1 ? C.white : C.ink);
    for (let i = 0; i < 3; i++) { const r = S.res[i], q = x + 10 + i * 13; p.ell(q, y + 18, 5, 5, C.ink).ell(q, y + 18, 4, 4, r === undefined ? C.cream2 : r === 0 ? C.yellow : r === 1 ? C.brown2 : C.gray); if (r === -1) p.rect(q - 2, y + 17, 4, 2, C.white); } }
  [milho, feijao].forEach((f, d) => { const [x, y] = L.grao[d]; p.texto(d ? 'ELES' : 'NÓS', x + (d ? 2 : 6), y - 10, C.ink); for (let i = 0; i < S.pontos[d]; i++) por(p, f(), x + (i % 3) * 10 + ((i * 7) % 3), y + Math.floor(i / 3) * 10 + ((i * 5) % 2), 1); });
  if (g.fase === 'onze' && g.onze === 0) g.maos[2].forEach((c, i) => por(p, carta(c.r, c.s), L.cx - 69 + i * 48, L.my + 8));
  [...S.vaza].sort((a, b) => L.vaza[a.j][1] - L.vaza[b.j][1]).forEach((v) => {
    const [x, y] = L.vaza[v.j], [ox, oy] = v.j ? [L.boca[v.j][0] - 21, T] : L.mao[v.i ?? 1], k = v.k ?? 1, f = v.coberta ? verso() : carta(v.c.r, v.c.s), px = ox + (x - ox) * k, py = oy + (y - oy) * k;
    if (S.leva === v.j) { const z = new Pix(LC + 4, AC + 4).blit(f, 2, 2).contorno(C.white).contorno(C.red); por(p, z, px - 2, py - 3, 4); } else por(p, f, px, py, k < 1 ? 7 : 3);
  });
  const minha = podeJogar();
  g.maos[0].forEach((c, i) => { if (!c || i >= S.dadas) return; const alto = minha && sobre === i ? 6 : 0; por(p, g.ferro || (minha && cobrir) ? verso() : carta(c.r, c.s), L.mao[i][0], L.mao[i][1] - alto, 3 + alto / 2); });
  for (const j in S.baloes) balao(p, Number(j), S.baloes[j]);
  if (S.faixa) { const k = L.W > 300 ? 3 : 2, a = letreiro(S.faixa, k, C.yellow, C.red2); p.rect(0, L.H * 0.42 - 8, L.W, a.h + 16, C.ink).rect(0, L.H * 0.42 - 6, L.W, a.h + 12, C.red).blit(a, L.cx - (a.w >> 1), L.H * 0.42); }
  if (S.treme && !calmo.matches) p = new Pix(L.W, L.H, C.ink).blit(p, S.treme % 2 ? 2 : -2, S.treme % 3 ? 1 : -1);
  pinta(p, $('tela'));
}

// ---------- a barra ----------
const podeJogar = () => !ocupado && g.fase === 'joga' && g.vez === 0;
const diz = (t) => { if ($('fala').textContent !== t) $('fala').textContent = t; };
function barra() {
  const l = ocupado ? [] : acoes(g, 0), tem = (t) => l.find((a) => a.t === t), ped = tem('pede'), botao = (id, t) => { $(id).hidden = !t; if (t) $(id).textContent = t; }, foco = document.activeElement;
  const NP = ped && ['Truco!', 'Seis!', 'Nove!', 'Doze!'][grau(modoDe(g), ped.vale)];
  botao('sim', !ocupado && (tem('aceita') ? 'Aceitar' : tem('joga-onze') ? 'Jogar' : g.fase === 'fim' ? 'Próxima mão' : g.fase === 'acabou' ? 'Outra partida' : ''));
  botao('pede', NP); botao('corre', tem('corre') && 'Correr');
  const c = l.some((a) => a.coberta); if (!c) cobrir = false; $('cobre').hidden = !c; $('cobre').setAttribute('aria-pressed', cobrir);
  cartas.forEach((b, i) => { const x = g.maos[0][i]; b.hidden = !x || i >= S.dadas; b.setAttribute('aria-disabled', !podeJogar()); if (x) b.setAttribute('aria-label', g.ferro ? `Carta ${i + 1}, no escuro` : `${nome(x)}${ehManilha(x, g.vira) ? ', manilha' : ''}${cobrir ? ', coberta' : ''}`); });
  // quem joga pelo teclado não perde o lugar quando um botão some
  if (teclado && !ocupado && !$('menu').open && (foco === document.body || foco?.hidden || !foco?.isConnected)) (podeJogar() ? cartas.find((b) => !b.hidden) : ['sim', 'corre', 'abre'].map($).find((b) => !b.hidden))?.focus();
  desenha();
}
function suaVez() {
  if (g.fase === 'pedido') return diz(`${Ele(g.pedido.j)} pediu ${nomeDoPedido(g, g.pedido.vale)}. Aceitar vale ${g.pedido.vale}; correr dá ${pts(g.valor)} a eles.`);
  const m = modoDe(g); if (g.fase === 'onze') return diz(`Mão de ${m.nome}: veja as cartas do Caramelo. Jogar vale ${m.joga}; correr dá ${m.base} a eles.`);
  if (g.ferro) return diz('Mão de ferro: jogue no escuro. Quem levar a mão ganha a partida.');
  if (!g.vira) return diz(`Sua vez.${g.vaza.length ? '' : ' Você sai.'}`);
  diz(`Sua vez. A manilha é ${art(manilha(g.vira))}${g.vaza.length ? '.' : g.res.length ? '. Você sai.' : `, porque virou ${art(g.vira.r)}. Você sai.`}`);
}

const falado = (vale) => [3, 6, 9, 12][grau(modoDe(g), vale)]; // as falas são por degrau, não por valor
// ---------- contar o que aconteceu ----------
async function balaoDe(j, t, tempo = 1000) { if (!t) return; S.baloes[j] = t; desenha(); if (tempo) { await dorme(tempo); if (S.baloes[j] === t) { delete S.baloes[j]; desenha(); } } }
async function murro() { toca('murro'); if (calmo.matches) return; for (S.treme = 6; S.treme > 0; S.treme--) { desenha(); await new Promise((r) => setTimeout(r, 40)); } desenha(); }
async function mostra(e, eu) {
  const q = QUEM[e.j], f = (t, v) => frase(q, t, rnd, v && falado(v));
  if (e.t === 'carta') {
    const v = { ...e, i: ultima, k: calmo.matches ? 1 : 0 }; S.vaza.push(v); S.ativo = null;
    diz(`${Ele(e.j)} ${e.j ? 'joga' : 'jogou'} ${e.coberta ? 'uma carta coberta' : nome(e.c)}.`);
    if (!calmo.matches) for (const k of [0.3, 0.65, 0.9, 1]) { v.k = k; desenha(); await dorme(36); if (eu !== giro) return; }
    toca('lata'); desenha();
    if (!e.coberta && forca(e.c, g.vira) === 13) await balaoDe(e.j, f('zap'), 900);
  } else if (e.t === 'vaza') {
    S.leva = e.j; S.res.push(e.d); desenha();
    diz(e.d < 0 ? 'Cangou: ninguém leva a vaza.' : e.j === 0 ? 'A vaza é sua.' : `${Ele(e.j)} leva a vaza.`);
    if (e.j && rnd() < 0.3) balaoDe(e.j, f('vaza'), 900);
    await dorme(1300); if (eu !== giro) return; S.vaza = []; S.leva = null; desenha();
  } else if (e.t === 'pede') {
    S.baloes = {}; S.ativo = null; S.baloes[e.j] = f('pede', e.vale); diz(`${Ele(e.j)} pediu ${nomeDoPedido(g, e.vale)}.`); await murro(); await dorme(900);
  } else if (e.t === 'aceita') { S.baloes = {}; S.valor = e.vale; diz(`${Ele(e.j)} aceitou. A mão vale ${e.vale}.`); await balaoDe(e.j, f('aceita'), 1000); }
  else if (e.t === 'joga-onze') { const m = modoDe(g); S.valor = m.joga; diz(`${e.j % 2 ? 'Eles jogam' : 'Vocês jogam'} a mão de ${m.nome}. Vale ${m.joga}.`); await balaoDe(e.j, f('onze'), 900); }
  else if (e.t === 'corre') { S.baloes = {}; diz(`${Ele(e.j)} correu.`); await balaoDe(e.j, f('corre'), 900); }
  else if (e.t === 'mao') {
    if (e.d < 0) diz('Tudo cangado: ninguém pontua.');
    else { diz(`${e.d ? 'Eles levam' : 'Vocês levam'} ${pts(e.vale)}. Está ${e.pontos[0]} a ${e.pontos[1]}.`); while (S.pontos[e.d] < e.pontos[e.d]) { S.pontos[e.d]++; toca('grao'); desenha(); await dorme(130); if (eu !== giro) return; } }
    if (g.fase === 'fim' && e.d >= 0) { const a = e.d ? (rnd() < 0.6 ? 3 : 1) : 2, b = e.d ? 2 : rnd() < 0.5 ? 3 : 1; balaoDe(a, frase(QUEM[a], 'mao', rnd), 1500); if (rnd() < 0.5) balaoDe(b, frase(QUEM[b], 'perde', rnd), 1500); }
  } else if (e.t === 'jogo') {
    conta = fimDePartida(conta, !e.d); guarda(); S.faixa = e.d ? 'ELES GANHARAM' : 'GANHAMOS!'; diz(`${e.d ? 'Eles ganharam' : 'Vocês ganharam'} a partida por ${g.pontos[e.d]} a ${g.pontos[1 - e.d]}.`); toca('murro'); toca('copo', 0.3);
    const a = e.d ? 3 : 2, b = e.d ? 2 : 1; S.baloes[a] = frase(QUEM[a], 'jogo', rnd); S.baloes[b] = frase(QUEM[b], 'derrota', rnd); desenha();
  }
}
let ultima = 1; // de que lugar da mão saiu a minha carta
async function faz(j, a) {
  const eu = giro, r = aplica(g, j, a); ocupado = true; if (j === 0 && a.t === 'carta') ultima = a.i;
  g = r.g; guarda(); barra();
  for (const e of r.ev) { await mostra(e, eu); if (eu !== giro) return false; }
  ocupado = false; return true;
}
async function roda() {
  const eu = giro;
  for (;;) {
    if (g.fase === 'fim' || g.fase === 'acabou') { S.ativo = null; ocupado = false; return barra(); }
    ocupado = true; const x = vez(g, P, rnd, sinais.vistos);
    if (!x.a) {
      S.ativo = null;
      if (g.fase !== 'joga') { await dorme(350); if (eu !== giro) return; const c = CONSELHO[conselho(g, 2, P[2], rnd, sinais.vistos[2])]; if (g.pedido) S.baloes = { [g.pedido.j]: S.baloes[g.pedido.j] || frase(QUEM[g.pedido.j], 'pede', rnd, falado(g.pedido.vale)) }; S.baloes[2] = c[Math.floor(rnd() * c.length)]; }
      ocupado = false; suaVez(); return barra();
    }
    if (g.fase === 'joga') S.ativo = x.j; barra(); await dorme(g.fase === 'joga' ? 520 + rnd() * 380 : 700); if (eu !== giro) return;
    if (!(await faz(x.j, x.a))) return;
  }
}
async function gestos() { // os sinais, um de cada vez; o parceiro por último, para você não perder
  const eu = giro;
  for (const s of [...sinais.feitos].sort((a, b) => (b.j % 2) - (a.j % 2))) {
    S.gesto[s.j] = GESTOS[s.s]; if (s.j === 2) diz(`O Caramelo ${GESTO[s.s]}.`); desenha(); await dorme(s.j === 2 ? 1300 : 700); if (eu !== giro) return; S.gesto = {}; desenha(); await dorme(200); if (eu !== giro) return;
  }
}
function limpa() { giro++; ocupado = true; cobrir = false; Object.assign(S, { vaza: [], res: [], baloes: {}, gesto: {}, ativo: null, leva: null, faixa: null, treme: 0, valor: g.valor, pontos: [...g.pontos], dadas: 3 }); }
async function comeca(novo) {
  g = novo; sinais = troca(g, P, rnd); limpa(); guarda(); const eu = giro; S.dadas = 0; barra();
  diz(g.ferro ? `Mão de ferro: ${g.pontos[0]} a ${g.pontos[1]}, todos no escuro.` : g.onze !== null ? `Mão de ${modoDe(g).nome} ${g.onze ? 'deles' : 'de vocês'}.` : `${g.pe ? `${Ele(g.pe)} embaralhou` : 'Você embaralhou'}. ${g.vira ? `Virou ${art(g.vira.r)}: a manilha é ${art(manilha(g.vira))}.` : `Truco mineiro: a mão vale ${g.valor}.`}`);
  for (let i = 1; i <= 3; i++) { await dorme(150); if (eu !== giro) return; S.dadas = i; toca('toalha'); barra(); }
  await dorme(500); if (eu !== giro) return; await gestos(); if (eu !== giro) return; roda();
}

// ---------- o jogador ----------
async function age(a) { if (ocupado || !acoes(g, 0).some((x) => x.t === a.t && x.i === a.i && !!x.coberta === !!a.coberta)) return; S.baloes = {}; sobre = -1; if (await faz(0, a)) roda(); }
const joga = (i) => { const c = cobrir; cobrir = false; age({ t: 'carta', i, ...(c && { coberta: true }) }); };
function sim() {
  if (ocupado) return;
  if (g.fase === 'fim') return comeca(proxima(g)); if (g.fase === 'acabou') return comeca(partida());
  age({ t: g.fase === 'onze' ? 'joga-onze' : 'aceita' });
}
const cobre = () => { if ($('cobre').hidden) return; cobrir = !cobrir; toca('toalha'); barra(); };
const cartas = [0, 1, 2].map((i) => {
  const b = document.createElement('button'); $('mao').append(b);
  for (const [e, v] of [['pointerenter', i], ['focus', i], ['pointerleave', -1], ['blur', -1]]) b.addEventListener(e, () => { sobre = v; desenha(); });
  b.onclick = () => joga(i); return b;
});
$('sim').onclick = sim; $('pede').onclick = () => age({ t: 'pede' }); $('corre').onclick = () => age({ t: 'corre' }); $('cobre').onclick = cobre;
addEventListener('pointerdown', () => { teclado = false; }, true);
addEventListener('keydown', (e) => {
  teclado = true; if ($('menu').open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const k = e.key.toLowerCase(), f = document.activeElement, n = cartas.indexOf(f);
  if ('123'.includes(k) && k.length === 1) joga(Number(k) - 1);
  else if (k === 't') { if (!$('pede').hidden) age({ t: 'pede' }); } else if (k === 's') { if (!$('sim').hidden) sim(); } else if (k === 'n') { if (!$('corre').hidden) age({ t: 'corre' }); } else if (k === 'c') cobre(); else if (k === 'm') menu();
  else if (n >= 0 && (k === 'arrowleft' || k === 'arrowright')) { const v = cartas.filter((b) => !b.hidden), d = k === 'arrowleft' ? -1 : 1; v[(v.indexOf(f) + d + v.length) % v.length].focus(); } else return;
  e.preventDefault();
});

// ---------- o menu ----------
let certeza = false;
function menu() { certeza = false; $('aviso').textContent = ''; $('zera').textContent = 'Recomeçar partida'; $('placar').textContent = conta.v + conta.d ? `Partidas: ${conta.v} de vocês, ${conta.d} deles.` : 'Nenhuma partida terminada ainda.'; $('menu').showModal(); $('menu').scrollTop = 0; }
const somEtc = () => { mudo(!ops.som); $('som').textContent = ops.som ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ops.som); $('ritmo').value = String(ops.ritmo); $('modo').value = ops.modo; };
$('abre').onclick = menu; $('fecha').onclick = () => $('menu').close();
$('som').onclick = () => { ops = ajusta({ som: !ops.som }); somEtc(); toca('tampinha'); };
$('modo').onchange = (e) => { ops = ajusta({ modo: e.target.value }); $('aviso').textContent = (g.modo || 'paulista') === ops.modo ? '' : 'Vale a partir da próxima partida.'; };
$('ritmo').onchange = (e) => { ops = ajusta({ ritmo: Number(e.target.value) }); };
$('zera').onclick = () => { if (!certeza && g.fase !== 'acabou') { certeza = true; $('zera').textContent = 'Perder esta partida?'; return; } $('menu').close(); comeca(partida()); };
for (const r of ORDEM) $('ordem').append(pinta(carta(r, 0)));
GESTOS.forEach((x, s) => { const f = document.createElement('figure'), t = document.createElement('figcaption'); t.textContent = `${GESTO[s][0].toUpperCase() + GESTO[s].slice(1)}: ${['espadas', 'copas', 'ouros', 'paus, o zap'][s]}`; f.append(pinta(sentado('caramelo', x)), t); $('sinais').append(f); });

// ---------- começo ----------
const achou = busca(); somEtc();
if (achou) { limpa(); S.vaza = g.vaza.map((v) => ({ ...v })); S.res = [...g.res]; if (g.fase === 'acabou') S.faixa = g.levou ? 'ELES GANHARAM' : 'GANHAMOS!'; diz(g.fase === 'fim' ? `Está ${g.pontos[0]} a ${g.pontos[1]}.` : g.fase === 'acabou' ? 'A partida acabou.' : 'A partida continua de onde parou.'); roda(); } else comeca(partida());
new ResizeObserver(medidas).observe($('cena'));
setInterval(() => { if (!document.hidden && !calmo.matches && !S.treme) { quadro++; desenha(); } }, 420);
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // voltou do salão: relê ajustes e placar
