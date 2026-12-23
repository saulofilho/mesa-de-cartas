// O salão: a entrada do boteco. Desenha as cinco mesas, mostra o placar e guarda os ajustes que elas dividem.
import { Pix, C, pinta, hash, largura } from './pix.js';
import { sentado, bicho } from './bichos.js';
import { carta, verso, tampinha } from './cartas.js';
import { azulejo, caquinho, chita, croche, cartela, copo, garrafa, letreiro } from './mesas.js';
import { TAMPO } from './salas.js';
import { ajustes, ajusta, resumo, zera } from './ajustes.js';
import { toca, mudo } from './som.js';

const $ = (i) => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const IDS = ['truco', 'paciencia', 'escopa', 'pife', 'buraco'], TITULO = { truco: 'TRUCO', paciencia: 'PACIÊNCIA', escopa: 'ESCOPA', pife: 'PIFE', buraco: 'BURACO' };
const MW = 184, TW = 168, MH = 84, BH = 42, BL = 152; // a mesa: largura embaixo e em cima, altura; o bicho acima dela
let L, fundo, r = resumo(), ops = ajustes(), sobre = null, quadro = 0;

const por = (p, s, x, y, d = 2) => p.sombra(s, x + d, y + d + 1).blit(s, x, y);
function mesaVazia(pano) { // tampo em perspectiva, com a borda e as pernas
  const p = new Pix(MW, MH + 14), a = (MW - TW) >> 1, M = (d) => [[a + d, d], [MW - a - d, d], [MW - d, MH - d], [d, MH - d]];
  for (const x of [10, MW - 17]) p.rect(x, MH, 7, 13, C.ink).rect(x + 1, MH, 5, 12, C.gray).rect(x + 1, MH, 2, 12, C.gray3);
  p.rect(0, MH - 1, MW, 6, C.ink).rect(1, MH - 1, MW - 2, 5, { chita: C.red2, praca: C.gray, bar: C.brown, sala: C.cream2 }[pano] || C.yellow2).poly(M(0), C.ink);
  if (!pano) return p.poly(M(1), C.yellow3).poly(M(3), C.yellow2).poly(M(4), C.yellow);
  const m = new Pix(MW, MH).poly(M(1), C.ink), q = new Pix(MW, MH); ({ chita, sala: croche }[pano] || TAMPO[pano][1])(q, ...(TAMPO[pano] && pano !== 'sala' ? [MW, MH, 0] : [0, 0, MW, MH])); if (pano === 'sala') q.poly([[17, 9], [MW - 17, 9], [MW - 11, MH - 9], [11, MH - 9]], C.white).poly([[19, 11], [MW - 19, 11], [MW - 13, MH - 11], [13, MH - 11]], C.blue); m.d.forEach((c, i) => { if (c) p.d[i] = q.d[i]; });
  if (pano === 'chita') for (let x = 1; x < MW - 1; x++) p.rect(x, MH - 2, 1, 5 + Math.round(3 * Math.abs(Math.sin((x * Math.PI) / 9))), x % 9 === 4 ? C.cream2 : C.cream); // bico de crochê
  return p;
}
let tampos;
function monta() {
  const t = mesaVazia(false), q = mesaVazia('chita'), e = mesaVazia('praca'), f = mesaVazia('bar'), b = mesaVazia('sala');
  por(t, verso(), 18, 11); por(t, copo(), 146, 6); [[4, 3], [7, 1], [1, 0]].forEach(([a, s], i) => por(t, carta(a, s), 70 + i * 25, 13 - (i === 1 ? 4 : 0))); por(t, tampinha(C.blue, C.yellow), 152, 44);
  [[[0], [13, 2]], [[0], [0], [12, 3]], [[0], [1, 1]]].forEach((col, i) => col.forEach(([a, s], k) => por(q, a ? carta(a, s) : verso(), 14 + i * 44, 6 + k * 6)));
  por(q, cartela(), 143, 18); 
  por(e, verso(), 12, 10); [[7, 2], [5, 0], [3, 1]].forEach(([a, s], i) => por(e, carta(a, s), 62 + i * 38, 8 + (i % 2) * 5)); // sete belo, cinco e três: quinze
  por(f, verso(), 12, 9); [[9, 3], [10, 3], [11, 3]].forEach(([a, s], i) => por(f, carta(a, s), 62 + i * 21, 9)); por(f, tampinha(C.green, C.cream), 158, 14); por(f, tampinha(C.red, C.cream), 161, 30);
  por(b, verso(), 16, 12); [5, 6, 7, 8, 9].forEach((a, i) => por(b, carta(a, 1), 64 + i * 14, 12));
  return { truco: t, paciencia: q, escopa: e, pife: f, buraco: b };
}
function placaDe(nome, sub, aceso) {
  const n = letreiro(nome, 2, aceso ? C.yellow : C.red, aceso ? C.red2 : C.ink, 0), acento = nome.includes('Ê') ? 6 : 0, w = Math.max(n.w, largura(sub)) + 16, h = 37 + acento, p = new Pix(w, h).placa(0, 0, w, h, C.ink, 3).placa(1, 1, w - 2, h - 2, C.yellow, 2).placa(3, 3, w - 6, h - 6, aceso ? C.red : C.cream, 2);
  const x = (w - n.w + 4) >> 1, o = { k: 2, gordo: true }, y = 5 + acento; p.texto(nome, x + 2, y + 2, aceso ? C.red2 : C.ink, o).texto(nome, x, y, aceso ? C.yellow : C.red, o);
  return p.texto(sub, (w - largura(sub)) >> 1, h - 12, aceso ? C.cream : C.ink);
}
const sub = { truco: (m) => `NÓS ${m.nos} - ${m.eles} ELES`, paciencia: (m) => `MÃO ${m.n}`, escopa: (m) => `VOCÊ ${m[0]} - ${m[1]} ELA`, pife: (m) => `VOCÊ TEM ${m[0]} DE 3`, buraco: (m) => `NÓS ${m[0]} - ${m[1]} ELES` };
const legenda = (id) => (r[id].meio ? sub[id](r[id].meio) : 'MESA LIVRE');

function medidas() { // três mesas por fila na tela larga, duas na média, uma no celular; o que não cabe rola
  const w = $('cena').clientWidth, h = $('cena').clientHeight, D = window.devicePixelRatio || 1; if (w < 50 || h < 50) return;
  const col = w >= 1000 ? 3 : w >= 560 ? 2 : 1, cabe = w / (col * 188 + 8), alvo = col === 3 ? Math.min(cabe, Math.max(1.7, h / 346)) : Math.min(cabe, Math.max(1.5, h / 196));
  let e = Math.max(1, Math.floor(alvo * D)) / D; if (alvo / e > 1.12 || alvo < e) e = alvo;
  const W = Math.ceil(w / e), filas = Math.ceil(IDS.length / col), Hv = Math.ceil(h / e), vao = Math.max(col === 1 ? 12 : 4, Math.min(34, Math.floor((Hv - 36 - filas * BL) / (filas + 1)))), y0 = 34 + Math.min(vao, 24), H = Math.max(Hv, y0 + filas * (BL + vao) + 2), passo = Math.min(230, Math.floor(W / col)), m = {};
  IDS.forEach((id, i) => { const f = Math.floor(i / col), n = Math.min(col, IDS.length - f * col); m[id] = [Math.round(W / 2 + ((i % col) - (n - 1) / 2) * passo), y0 + f * (BL + vao)]; });
  L = { e, W, H, T: y0 + 34, m }; tampos ||= monta(); cenario(); $('tela').style.cssText = `width:${W * e}px;height:${H * e}px`; desenha();
}
function cenario() {
  const { W, H, T } = L, p = new Pix(W, H), cx = W >> 1; p.rect(0, 0, W, 40, C.teal); azulejo(p, 0, 42, W, Math.max(0, T - 54)); p.rect(0, 39, W, 3, C.green2);
  if (T < 54) p.rect(0, 0, W, T, C.teal);
  if (W > 330) for (const l of [-1, 1]) { const n = Math.floor((cx - 108) / 15), x0 = l < 0 ? cx - 100 - n * 15 : cx + 98; for (let i = 0; i < n; i++) if (hash(i, l + 9) > 0.16) p.blit(garrafa(), x0 + i * 15, 1); p.rect(x0 - 4, 35, n * 15 + 6, 4, C.brown).rect(x0 - 4, 38, n * 15 + 6, 2, C.brown2); }
  caquinho(p, 0, T - 14, W, H - T + 14); p.rect(0, T - 15, W, 2, C.green2);
  const n = letreiro('MESA DE LATA', 2), w = n.w + 12; por(p, new Pix(w, 28).placa(0, 0, w, 28, C.ink, 3).placa(1, 1, w - 2, 26, C.yellow, 2).placa(3, 3, w - 6, 22, C.cream, 2).blit(n, 6, 3), cx - (w >> 1), 4); fundo = p;
}
function desenha() {
  if (!L) return; const p = fundo.copia(), q = calmo.matches ? 0 : quadro;
  for (const id of IDS) {
    const [cx, y] = L.m[id], x = cx - (MW >> 1), on = sobre === id, pisca = (k) => q % 11 === k, lado = [x + 18, cx - 21, x + MW - 60], bob = (k) => (q % 9 === k ? 1 : 0);
    if (id === 'truco') { p.blit(sentado('jacare', pisca(6) ? 'pisca' : 'quieto'), lado[0], y - 9); p.blit(sentado('caramelo', on ? 'orelhas' : pisca(3) ? 'pisca' : 'quieto'), lado[1], y - 9); p.blit(sentado('coruja', pisca(9) ? 'pisca' : 'quieto'), lado[2], y - 9); }
    else if (id === 'paciencia') p.blit(bicho('preguica'), cx - 21, y - 1 + (q % 8 < 4 ? 0 : 1));
    else ({ escopa: [, 'capivara'], pife: ['mico', 'onca', 'gato'], buraco: ['galo', 'arara', 'tucano'] })[id].forEach((n, i) => p.blit(sentado(n), lado[i], y - 9 + bob(i * 3 + id.length)));
    por(p, tampos[id], x, y + BH, 4);
    if (id === 'paciencia') for (let i = 0; i < 9; i++) p.set(x + 160 + Math.round(Math.sin((i + q) * 0.9) * 1.6), y + BH + 26 - i * 2, i > 6 ? C.cream2 : C.white).set(x + 160 + Math.round(Math.sin((i + q) * 0.9) * 1.6), y + BH + 25 - i * 2, C.white); // fumaça do café
    const s = placaDe(TITULO[id], legenda(id), on); por(p, s, cx - (s.w >> 1), y + BL - s.h);
    $(id).style.cssText = `left:${x * L.e}px;top:${y * L.e}px;width:${MW * L.e}px;height:${BL * L.e}px`;
  }
  pinta(p, $('tela'));
}

// ---------- placar, ajustes ----------
const mm = (t) => (t ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : 'nenhum');
function tabela(id, linhas, cabeca) { $(id).replaceChildren(...linhas.map((l, n) => { const tr = document.createElement('tr'); l.forEach((t, i) => { const c = document.createElement(i && !(cabeca && !n) ? 'td' : t === '' ? 'td' : 'th'); if (c.tagName === 'TH') c.scope = i ? 'col' : 'row'; c.textContent = t; tr.append(c); }); return tr; })); }
function mostra() {
  const t = r.truco, p = r.paciencia; mudo(!ops.som);
  $('som').textContent = ops.som ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ops.som); $('ritmo').value = String(ops.ritmo); $('vira').value = String(ops.vira); $('modo').value = ops.modo;
  $('truco').setAttribute('aria-label', t.meio ? `Truco: continuar a partida, ${t.meio.nos} a ${t.meio.eles}` : 'Truco: começar uma partida'); $('paciencia').setAttribute('aria-label', p.meio ? `Paciência: continuar a mão ${p.meio.n}, ${p.meio.jogadas} jogadas` : 'Paciência: começar uma mão');
  $('escopa').setAttribute('aria-label', r.escopa.meio ? `Escopa: continuar, você ${r.escopa.meio[0]}, Capivara ${r.escopa.meio[1]}` : 'Escopa: começar uma partida'); $('pife').setAttribute('aria-label', r.pife.meio ? `Pife: continuar, você tem ${r.pife.meio[0]} de 3 batidas` : 'Pife: começar uma partida'); $('buraco').setAttribute('aria-label', r.buraco.meio ? `Buraco: continuar, ${r.buraco.meio.join(' a ')}` : 'Buraco: começar uma partida');
  tabela('t-partidas', [['', 'Ganhas', 'Seguidas', 'Recorde'], ...['truco', 'escopa', 'pife', 'buraco'].map((k) => { const c = r[k].conta; return [k[0].toUpperCase() + k.slice(1), `${c.v} de ${c.v + c.d}`, c.seq, c.melhor]; })], true);
  tabela('t-paciencia', [1, 3].flatMap((k) => [[`Virando ${k}: fechadas`, `${p.conta[k].v} de ${p.conta[k].j}`], [`Virando ${k}: melhor tempo`, mm(p.conta[k].t)]])); desenha();
}
const rele = () => { r = resumo(); ops = ajustes(); mostra(); };
for (const id of IDS) { const a = $(id); a.textContent = ''; const on = () => { sobre = id; desenha(); }, off = () => { if (sobre === id) { sobre = null; desenha(); } }; a.onpointerenter = on; a.onfocus = on; a.onpointerleave = off; a.onblur = off; }
const som = () => { ops = ajusta({ som: !ops.som }); mostra(); toca('tampinha'); };
let certeza = false;
function menu() { rele(); certeza = false; $('zera').textContent = 'Zerar o placar'; $('feito').textContent = ''; $('menu').showModal(); $('menu').scrollTop = 0; }
$('som').onclick = som; $('abre').onclick = menu; $('fecha').onclick = () => $('menu').close();
$('ritmo').onchange = (e) => { ops = ajusta({ ritmo: Number(e.target.value) }); }; $('modo').onchange = (e) => { ops = ajusta({ modo: e.target.value }); }; $('vira').onchange = (e) => { ops = ajusta({ vira: Number(e.target.value) }); };
$('zera').onclick = () => { if (!certeza) { certeza = true; $('zera').textContent = 'Apagar tudo mesmo?'; return; } certeza = false; zera(); rele(); $('zera').textContent = 'Zerar o placar'; $('feito').textContent = 'Placar zerado. O jogo no meio continua na mesa.'; toca('lapis'); };
addEventListener('keydown', (e) => { if ($('menu').open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase(); if (IDS[k - 1]) $(IDS[k - 1]).click(); else if (k === 's') som(); else if (k === 'c') menu(); else if (k.startsWith('arrow')) { const i = IDS.indexOf(document.activeElement?.id), d = /right|down/.test(k) ? 1 : -1; $(IDS[i < 0 ? 0 : (i + d + 5) % 5]).focus(); } else return; e.preventDefault(); });
addEventListener('pageshow', rele); addEventListener('storage', rele);
medidas(); new ResizeObserver(medidas).observe($('cena')); mostra();
setInterval(() => { if (document.hidden || calmo.matches || $('menu').open) return; quadro++; desenha(); }, 420);
