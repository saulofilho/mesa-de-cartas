// O salão: a entrada do boteco. Desenha as duas mesas, mostra o placar e guarda os ajustes que elas dividem.
import { Pix, C, pinta, hash, largura } from './pix.js';
import { sentado, bicho } from './bichos.js';
import { carta, verso, tampinha } from './cartas.js';
import { azulejo, caquinho, chita, cartela, copo, garrafa, letreiro } from './mesas.js';
import { ajustes, ajusta, resumo, zera } from './ajustes.js';
import { toca, mudo } from './som.js';

const $ = (i) => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)');
const MW = 184, TW = 168, MH = 84, BH = 42; // a mesa: largura embaixo e em cima, altura; o bicho acima dela
let L, fundo, r = resumo(), ops = ajustes(), sobre = null, quadro = 0;

const por = (p, s, x, y, d = 2) => p.sombra(s, x + d, y + d + 1).blit(s, x, y);
function mesaVazia(pano) { // tampo em perspectiva, com a borda e as pernas
  const p = new Pix(MW, MH + 14), a = (MW - TW) >> 1, M = (d) => [[a + d, d], [MW - a - d, d], [MW - d, MH - d], [d, MH - d]];
  for (const x of [10, MW - 17]) p.rect(x, MH, 7, 13, C.ink).rect(x + 1, MH, 5, 12, C.gray).rect(x + 1, MH, 2, 12, C.gray3);
  p.rect(0, MH - 1, MW, 6, C.ink).rect(1, MH - 1, MW - 2, 5, pano ? C.red2 : C.yellow2).poly(M(0), C.ink);
  if (!pano) return p.poly(M(1), C.yellow3).poly(M(3), C.yellow2).poly(M(4), C.yellow);
  const m = new Pix(MW, MH).poly(M(1), C.ink), q = new Pix(MW, MH); chita(q, 0, 0, MW, MH); m.d.forEach((c, i) => { if (c) p.d[i] = q.d[i]; });
  for (let x = 1; x < MW - 1; x++) p.rect(x, MH - 2, 1, 5 + Math.round(3 * Math.abs(Math.sin((x * Math.PI) / 9))), x % 9 === 4 ? C.cream2 : C.cream); // bico de crochê
  return p;
}
let tampos;
function monta() {
  const t = mesaVazia(false), q = mesaVazia(true);
  por(t, verso(), 18, 11); por(t, copo(), 146, 6); [[4, 3], [7, 1], [1, 0]].forEach(([a, s], i) => por(t, carta(a, s), 70 + i * 25, 13 - (i === 1 ? 4 : 0))); por(t, tampinha(C.blue, C.yellow), 152, 44);
  [[[0], [13, 2]], [[0], [0], [12, 3]], [[0], [1, 1]]].forEach((col, i) => col.forEach(([a, s], k) => por(q, a ? carta(a, s) : verso(), 14 + i * 44, 6 + k * 6)));
  por(q, cartela(), 143, 18); return { truco: t, paciencia: q };
}
function placaDe(nome, sub, aceso) {
  const n = letreiro(nome, 2, aceso ? C.yellow : C.red, aceso ? C.red2 : C.ink, 0), acento = nome.includes('Ê') ? 6 : 0, w = Math.max(n.w, largura(sub)) + 16, h = 37 + acento, p = new Pix(w, h).placa(0, 0, w, h, C.ink, 3).placa(1, 1, w - 2, h - 2, C.yellow, 2).placa(3, 3, w - 6, h - 6, aceso ? C.red : C.cream, 2);
  const x = (w - n.w + 4) >> 1, o = { k: 2, gordo: true }, y = 5 + acento; p.texto(nome, x + 2, y + 2, aceso ? C.red2 : C.ink, o).texto(nome, x, y, aceso ? C.yellow : C.red, o);
  return p.texto(sub, (w - largura(sub)) >> 1, h - 12, aceso ? C.cream : C.ink);
}
const sub = { truco: () => { const m = r.truco.meio; return m ? `NÓS ${m.nos} - ${m.eles} ELES` : 'MESA LIVRE'; }, paciencia: () => { const m = r.paciencia.meio; return m ? `MÃO ${m.n}` : 'MESA LIVRE'; } };

function medidas() {
  const b = $('cena').getBoundingClientRect(), D = window.devicePixelRatio || 1; if (b.width < 50 || b.height < 50) return;
  const pe = b.width < b.height * 1.15, alvo = pe ? Math.min(b.width / 192, b.height / 344) : Math.min(b.width / 396, b.height / 206);
  let e = Math.max(1, Math.floor(alvo * D)) / D; if (alvo / e > 1.12 || alvo < e) e = alvo;
  const W = Math.ceil(b.width / e), H = Math.ceil(b.height / e), cx = W >> 1, bl = 152;
  if (pe) { const vao = Math.max(0, Math.min(40, Math.floor((H - 34 - bl * 2) / 3))), y = 34 + vao; L = { e, W, H, T: y + 34, pe, m: { truco: [cx, y], paciencia: [cx, y + bl + vao] } }; }
  else { const y = Math.max(38, Math.round(H * 0.6 - 88)), d = Math.min(150, W >> 2); L = { e, W, H, T: y + 34, pe, m: { truco: [cx - d, y], paciencia: [cx + d, y] } }; }
  tampos ||= monta(); cenario(); $('tela').style.cssText = `width:${W * e}px;height:${H * e}px`; desenha();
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
  for (const id of ['truco', 'paciencia']) {
    const [cx, y] = L.m[id], x = cx - (MW >> 1), on = sobre === id, pisca = (k) => q % 11 === k;
    if (id === 'truco') { p.blit(sentado('jacare', pisca(6) ? 'pisca' : 'quieto'), x + 18, y - 9); p.blit(sentado('caramelo', on ? 'orelhas' : pisca(3) ? 'pisca' : 'quieto'), cx - 21, y - 9); p.blit(sentado('coruja', pisca(9) ? 'pisca' : 'quieto'), x + MW - 60, y - 9); }
    else p.blit(bicho('preguica'), cx - 21, y - 1 + (q % 8 < 4 ? 0 : 1));
    por(p, tampos[id], x, y + BH, 4);
    if (id === 'paciencia') for (let i = 0; i < 9; i++) p.set(x + 160 + Math.round(Math.sin((i + q) * 0.9) * 1.6), y + BH + 26 - i * 2, i > 6 ? C.cream2 : C.white).set(x + 160 + Math.round(Math.sin((i + q) * 0.9) * 1.6), y + BH + 25 - i * 2, C.white); // fumaça do café
    const s = placaDe(id === 'truco' ? 'TRUCO' : 'PACIÊNCIA', sub[id](), on); por(p, s, cx - (s.w >> 1), y + 152 - s.h);
    $(id).style.cssText = `left:${x * L.e}px;top:${y * L.e}px;width:${MW * L.e}px;height:${152 * L.e}px`;
  }
  pinta(p, $('tela'));
}

// ---------- placar, ajustes ----------
const mm = (t) => (t ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : 'nenhum');
function tabela(id, linhas) { $(id).replaceChildren(...linhas.map(([a, b]) => { const l = document.createElement('tr'), h = document.createElement('th'), d = document.createElement('td'); h.scope = 'row'; h.textContent = a; d.textContent = b; l.append(h, d); return l; })); }
function mostra() {
  const t = r.truco, p = r.paciencia, c = t.conta; mudo(!ops.som);
  $('som').textContent = ops.som ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ops.som); $('ritmo').value = String(ops.ritmo); $('vira').value = String(ops.vira);
  $('truco').setAttribute('aria-label', t.meio ? `Truco: continuar a partida, ${t.meio.nos} a ${t.meio.eles}` : 'Truco: começar uma partida'); $('paciencia').setAttribute('aria-label', p.meio ? `Paciência: continuar a mão ${p.meio.n}, ${p.meio.jogadas} jogadas` : 'Paciência: começar uma mão');
  tabela('t-truco', [['Partidas ganhas', `${c.v} de ${c.v + c.d}`], ['Ganhas seguidas agora', c.seq], ['Maior sequência', c.melhor]]);
  tabela('t-paciencia', [1, 3].flatMap((k) => [[`Virando ${k}: fechadas`, `${p.conta[k].v} de ${p.conta[k].j}`], [`Virando ${k}: melhor tempo`, mm(p.conta[k].t)]])); desenha();
}
const rele = () => { r = resumo(); ops = ajustes(); mostra(); };
for (const id of ['truco', 'paciencia']) { const a = $(id); a.textContent = ''; const on = () => { sobre = id; desenha(); }, off = () => { if (sobre === id) { sobre = null; desenha(); } }; a.onpointerenter = on; a.onfocus = on; a.onpointerleave = off; a.onblur = off; }
const som = () => { ops = ajusta({ som: !ops.som }); mostra(); toca('tampinha'); };
let certeza = false;
function menu() { rele(); certeza = false; $('zera').textContent = 'Zerar o placar'; $('feito').textContent = ''; $('menu').showModal(); $('menu').scrollTop = 0; }
$('som').onclick = som; $('abre').onclick = menu; $('fecha').onclick = () => $('menu').close();
$('ritmo').onchange = (e) => { ops = ajusta({ ritmo: Number(e.target.value) }); }; $('vira').onchange = (e) => { ops = ajusta({ vira: Number(e.target.value) }); };
$('zera').onclick = () => { if (!certeza) { certeza = true; $('zera').textContent = 'Apagar tudo mesmo?'; return; } certeza = false; zera(); rele(); $('zera').textContent = 'Zerar o placar'; $('feito').textContent = 'Placar zerado. O jogo no meio continua na mesa.'; toca('lapis'); };
addEventListener('keydown', (e) => { if ($('menu').open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase(); if (k === '1') $('truco').click(); else if (k === '2') $('paciencia').click(); else if (k === 's') som(); else if (k === 'c') menu(); else if (k.startsWith('arrow')) (document.activeElement === $('truco') ? $('paciencia') : $('truco')).focus(); else return; e.preventDefault(); });
addEventListener('pageshow', rele); addEventListener('storage', rele);
medidas(); new ResizeObserver(medidas).observe($('cena')); mostra();
setInterval(() => { if (document.hidden || calmo.matches || $('menu').open) return; quadro++; desenha(); }, 420);
