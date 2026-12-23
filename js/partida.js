// A partida de truco inteira, paulista ou mineiro, pura: sem DOM, sem relógio, sem sorteio além da semente.
//
//   nova(semente, pe, modo)  a partida, já com a primeira mão distribuída
//   acoes(g, j)         tudo o que o lugar j pode fazer agora ([] = não é com ele)
//   aplica(g, j, acao)  { g, ev }: o estado novo e o que aconteceu; `g` não muda. Ação ilegal lança erro.
//                       (o evento de carta coberta traz a carta: é para a mesa, não para os bichos)
//   proxima(g)          a mão seguinte, depois de fase 'fim'
//   visao(g, j)         só o que o lugar j tem direito de saber: é isto que os bichos recebem
//
// Lugares 0 1 2 3, no sentido do jogo (anti-horário). Duplas: 0 e 2 são a 0; 1 e 3 são a 1.
// O estado é JSON puro: dá para guardar e retomar.
//
// Fases:  joga     g.vez joga uma carta, ou antes disso pede truco/seis/nove/doze
//         pedido   a dupla que ouviu o pedido responde; vale a primeira resposta de qualquer um dos dois
//         onze     a dupla que tem 11 (10 no mineiro) olha as cartas do parceiro e decide se joga
//         fim      a mão acabou; chame proxima()
//         acabou   alguém chegou a 12
import { rng } from './pix.js';
import { distribui, vencedor, fimDaMao, modoDe, grau, PEDIDOS } from './truco.js';

export const ALVO = 12;
export const dupla = (j) => j % 2;
export const nomeDoPedido = (g, vale) => PEDIDOS[grau(modoDe(g), vale)];

function daMao(g) {
  const { maos, vira } = distribui(rng((g.semente ^ Math.imul(g.n + 1, 0x9e3779b1)) >>> 0));
  const m = modoDe(g), onze = [0, 1].filter((d) => g.pontos[d] === m.especial), ferro = onze.length === 2;
  return {
    ...g, maos, vira: g.modo === 'mineiro' ? null : vira, vaza: [], saiu: [], res: [], valor: m.base, // saiu: as jogadas das vazas já fechadas
    palavra: null,  // a dupla que pode pedir o próximo aumento; null = qualquer uma
    pedido: null,   // { d, j, vale }: quem pediu e para quanto
    vez: (g.pe + 1) % 4, ferro, onze: !ferro && onze.length ? onze[0] : null,
    fase: !ferro && onze.length ? 'onze' : 'joga', levou: null,
  };
}
export function nova(semente = 1, pe = semente % 4, modo = 'paulista') { return daMao({ modo, semente: semente >>> 0, n: 0, pe, pontos: [0, 0] }); }
export function proxima(g) {
  if (g.fase !== 'fim') throw new Error(`proxima() na fase ${g.fase}`);
  return daMao({ modo: g.modo, semente: g.semente, n: g.n + 1, pe: (g.pe + 1) % 4, pontos: [...g.pontos] });
}

const podePedir = (g, j) => g.valor < ALVO && Math.max(...g.pontos) < modoDe(g).especial && (g.palavra === null || g.palavra === dupla(j));

export function acoes(g, j) {
  if (g.fase === 'onze') return dupla(j) === g.onze ? [{ t: 'joga-onze' }, { t: 'corre' }] : [];
  if (g.fase === 'pedido') return dupla(j) === g.pedido.d ? [] : [{ t: 'aceita' }, { t: 'corre' }, ...(modoDe(g).sobe[g.pedido.vale] ? [{ t: 'pede', vale: modoDe(g).sobe[g.pedido.vale] }] : [])];
  if (g.fase !== 'joga' || g.vez !== j) return [];
  const a = g.maos[j].flatMap((c, i) => (c ? [{ t: 'carta', i }] : []));
  // carta coberta só da segunda vaza em diante; na mão de ferro ninguém sabe o que tem, então não há o que esconder
  if (g.res.length && !g.ferro) a.push(...a.map((x) => ({ ...x, coberta: true })));
  if (podePedir(g, j)) a.push({ t: 'pede', vale: modoDe(g).sobe[g.valor] });
  return a;
}
const igual = (a, b) => a.t === b.t && a.i === b.i && !!a.coberta === !!b.coberta && (b.vale === undefined || b.vale === a.vale);

function fecha(g, d, ev, motivo) {
  g.levou = d; g.pedido = null;
  if (d >= 0) g.pontos[d] = Math.min(ALVO, g.pontos[d] + g.valor);
  g.fase = g.pontos.includes(ALVO) ? 'acabou' : 'fim';
  ev.push({ t: 'mao', d, vale: d >= 0 ? g.valor : 0, motivo, pontos: [...g.pontos] });
  if (g.fase === 'acabou') ev.push({ t: 'jogo', d });
}

export function aplica(antes, j, a) {
  const legal = acoes(antes, j).find((x) => igual(x, a));
  if (!legal) throw new Error(`ação ilegal do lugar ${j} na fase ${antes.fase}: ${JSON.stringify(a)}`);
  const g = { ...antes, pontos: [...antes.pontos], maos: antes.maos.map((m) => [...m]), vaza: [...antes.vaza], saiu: [...antes.saiu], res: [...antes.res] }, d = dupla(j), ev = [];
  if (legal.t === 'joga-onze') { g.valor = modoDe(g).joga; g.fase = 'joga'; ev.push({ t: 'joga-onze', j }); }
  else if (legal.t === 'corre') { ev.push({ t: 'corre', j }); fecha(g, 1 - d, ev, 'correu'); } // paga o que a mão valia antes do pedido
  else if (legal.t === 'aceita') { g.valor = g.pedido.vale; g.palavra = d; g.pedido = null; g.fase = 'joga'; ev.push({ t: 'aceita', j, vale: g.valor }); }
  else if (legal.t === 'pede') {
    if (g.pedido) g.valor = g.pedido.vale; // aumentar é aceitar o pedido e pedir mais
    g.pedido = { d, j, vale: legal.vale }; g.fase = 'pedido'; ev.push({ t: 'pede', j, vale: legal.vale });
  } else {
    const c = g.maos[j][legal.i], v = { j, c, ...(legal.coberta && { coberta: true }) };
    g.maos[j][legal.i] = null; g.vaza.push(v); ev.push({ t: 'carta', ...v });
    if (g.vaza.length < 4) g.vez = (j + 1) % 4;
    else {
      const w = vencedor(g.vaza, g.vira), r = w.cangou ? -1 : dupla(w.j);
      g.vez = w.cangou ? g.vaza[0].j : w.j; // cangou: quem saiu sai de novo
      g.res.push(r); g.saiu.push(...g.vaza); g.vaza = []; ev.push({ t: 'vaza', d: r, j: w.cangou ? null : w.j });
      const f = fimDaMao(g.res);
      if (f !== null) fecha(g, f, ev, f < 0 ? 'cangou' : 'vazas');
    }
  }
  return { g, ev };
}

export function visao(g, j) {
  const tapa = (v) => (v.coberta && v.j !== j ? { j: v.j, coberta: true } : v), p = (j + 2) % 4, mao = (k) => g.maos[k].map((c) => c && (g.ferro ? '?' : c));
  return {
    modo: g.modo, eu: j, pontos: [...g.pontos], vira: g.vira, valor: g.valor, palavra: g.palavra, pedido: g.pedido, fase: g.fase, vez: g.vez, pe: g.pe, ferro: g.ferro, onze: g.onze, res: [...g.res],
    mao: mao(j), parceiro: g.onze === dupla(j) ? mao(p) : null, quantas: g.maos.map((m) => m.filter(Boolean).length),
    vaza: g.vaza.map(tapa), saiu: g.saiu.map(tapa), acoes: acoes(g, j),
  };
}
