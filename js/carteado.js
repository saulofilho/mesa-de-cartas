// A tela que a escopa, o pife e o buraco dividem. Cada jogo diz onde ficam as cartas, o que se pode tocar e o que contar;
// aqui ficam a escala, o voo das cartas, os bichos, a barra, o menu, a partida salva e o teclado. As regras são do motor.
import { Pix, C, pinta, rng, largura } from './pix.js';
import { sentado, NOME } from './bichos.js';
import { verso, tampinha, LC, AC } from './cartas.js';
import { letreiro } from './mesas.js';
import { cenario } from './salas.js';
import { toca, mudo } from './som.js';
import { fala as frase } from './falas.js';
import { ajustes, ajusta, contaTruco as contaDe, fimDePartida } from './ajustes.js';
export { LC, AC };
export const por = (p, s, x, y, d = 2) => p.sombra(s, x + d, y + d + 1).blit(s, x, y);
export const placa = (p, x, y, w, h, c = C.cream) => p.placa(x + 1, y + 2, w, h, C.ink, 2).placa(x, y, w, h, C.ink, 2).placa(x + 1, y + 1, w - 2, h - 2, c, 1);
const FEM = new Set(['capivara', 'onca', 'arara', 'coruja', 'preguica']);
export const ele = (n) => (n === 'voce' ? 'você' : `${FEM.has(n) ? 'a' : 'o'} ${NOME[n]}`), Ele = (n) => ele(n)[0].toUpperCase() + ele(n).slice(1);

export function criaMesa(J) {
  const $ = (i) => document.getElementById(i), M = J.motor, CHAVE = `mesa-de-lata.${J.id}.v1`, calmo = matchMedia('(prefers-reduced-motion:reduce)'), semente = () => Math.floor(Math.random() * 2 ** 32), rnd = rng(semente());
  let g, conta = contaDe(), ops = ajustes(), L, fundo, ui = J.ui?.() || {}, ocupado = true, giro = 0, quadro = 0, anima = null, eu = 0, teclado = false, texto = '';
  const S = { baloes: {}, ativo: null, faixa: null }, ms = (t) => t * ops.ritmo, dorme = (t) => new Promise((r) => setTimeout(r, ms(t)));
  const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ g, conta, ui: J.guardaUi?.(ui) })); } catch { /* modo privado: joga sem guardar */ } };
  function busca() {
    try {
      const x = JSON.parse(localStorage.getItem(CHAVE)); if (!x) return false; conta = contaDe(x.conta); if (x.ui) Object.assign(ui, x.ui);
      if (!M.conserva(x.g) || !['fim', 'acabou'].includes(x.g.fase) && M.quem(x.g) === null) return false; // só partida que o motor reconheça
      for (let j = 0; j < J.quem.length; j++) M.visao(x.g, j); J.lugares(x.g, ui, J.medidas(400, 300, 74, false)); g = x.g; return true;
    } catch { return false; }
  }
  // ---------- a cena ----------
  function medidas() {
    const r = $('cena').getBoundingClientRect(), D = window.devicePixelRatio || 1; if (r.width < 50 || r.height < 50) return;
    const em = r.width < r.height * 1.1, [aw, ah] = em ? J.alvo.pe : J.alvo.deitado, alvo = Math.min(r.width / aw, r.height / ah); let e = Math.max(1, Math.floor(alvo * D)) / D; if (alvo / e > 1.1 || alvo < e) e = alvo;
    const W = Math.ceil(r.width / e), H = Math.ceil(r.height / e), larg = W < 330, T = Math.min(96, Math.max(72, Math.round(H * (larg ? 0.24 : 0.3))));
    L = { e, W, H, T, cx: W >> 1, larg, ...J.medidas(W, H, T, larg) }; fundo = cenario(J.lugar, W, H, T); $('tela').style.cssText = `width:${W * e}px;height:${H * e}px`; desenha(); alvos();
  }
  const boca = (j) => (J.quem.length === 2 ? [L.cx, L.T] : [[L.cx, L.H - 66], [L.W * (L.larg ? 0.84 : 0.76) | 0, L.T], [L.cx, L.T], [L.W * (L.larg ? 0.16 : 0.24) | 0, L.T]][j]);
  function balao(p, j, t) { const w = largura(t, { gordo: true }) + 13, [x, y] = boca(j), px = Math.max(2, Math.min(L.W - w - 2, x - (w >> 1))), m = Math.max(8, Math.min(w - 9, x - px)), b = new Pix(w, 27).placa(1, 6, w - 2, 19, C.white, 2); b.poly([[m - 4, 7], [m, 1], [m + 4, 7]], C.white).texto(t, 7, 13, C.red, { gordo: true }); p.blit(b.contorno(), px, y - 5); }
  const estreita = (f, k) => { const w = Math.max(2, Math.round(f.w * k)), p = new Pix(f.w, f.h), o = (f.w - w) >> 1; for (let y = 0; y < f.h; y++) for (let x = 0; x < w; x++) p.d[y * f.w + o + x] = f.d[y * f.w + Math.floor(((x + 0.5) * f.w) / w)]; return p; };
  function desenha() {
    if (!L || !g) return; const p = fundo.copia(), v = S.vista || g;
    J.quem.forEach((n, j) => { if (!j) return; const b = sentado(n), [x, y] = boca(j), bob = !calmo.matches && (S.ativo === j ? quadro % 2 : (quadro + j * 2) % 7 === 0) ? 1 : 0;
      for (let a = 0; a < 55; a++) for (let u = 0; u < 42; u++) { const c = b.d[a * 42 + u]; if (c && y - 54 + a + bob < L.T) p.set(x - 21 + u, y - 54 + a + bob, c); }
      if (S.ativo === j) p.blit(new Pix(11, 8).poly([[1, 1], [10, 1], [5.5, 6]], C.yellow).contorno(), x + 18, y - 50 + bob); });
    p.rect(0, 0, L.W, 16, C.ink).rect(0, 15, L.W, 1, C.brown); const pl = J.placar(g), tw = pl.reduce((t, x) => t + largura(x), 0), vao = Math.min(26, (L.W - tw) / (pl.length + 1)); let x0 = (L.W - tw - vao * (pl.length - 1)) / 2; pl.forEach((t, i) => { p.texto(t, x0, 5, i === 0 ? C.yellow : C.cream); x0 += largura(t) + vao; });
    J.enfeita?.(p, v, ui, L); const alto = [];
    for (const q of J.lugares(v, ui, L)) {
      const a = anima?.de.get(q.k);
      if (a && (a.x !== q.x || a.y !== q.y || a.img !== q.img)) { const t = anima.t, u = 1 - (1 - t) ** 3; let f = q.img; if (a.img !== q.img) f = a.img.w === q.img.w ? estreita(t < 0.5 ? a.img : q.img, Math.abs(Math.cos(t * Math.PI))) : t < 0.5 ? a.img : q.img; if (!(a.some && q.some)) alto.push([f, a.x + (q.x - a.x) * u, a.y + (q.y - a.y) * u]); continue; }
      if (q.some) continue; por(p, q.img, q.x, q.y, 1); if (q.marca) { moldura(p, q.x, q.y, q.img.w, q.img.h, q.marca); if (q.selo) por(p, tampinha(C.green, C.white), q.x + 12, q.y + 38, 1); }
    }
    J.porCima?.(p, v, ui, L); for (const [f, x, y] of alto) por(p, f, Math.round(x), Math.round(y), 3);
    for (const j in S.baloes) balao(p, Number(j), S.baloes[j]);
    if (S.faixa && !anima) { const k = L.W > 300 ? 3 : 2, a = letreiro(S.faixa, k, C.yellow, C.red2), y = Math.round(L.H * 0.44); p.rect(0, y - 8, L.W, a.h + 16, C.ink).rect(0, y - 6, L.W, a.h + 12, C.red).blit(a, L.cx - (a.w >> 1), y); }
    pinta(p, $('tela'));
  }
  const foto = () => { const m = new Map(); if (L) for (const q of J.lugares(S.vista || g, ui, L)) m.set(q.k, q); return m; };
  function voa(antes, t = 230) { // as cartas saem de onde estavam
    const n = ++eu; if (calmo.matches || !antes || !L) { anima = null; desenha(); return Promise.resolve(); }
    return new Promise((ok) => { const t0 = performance.now(), d = Math.max(1, ms(t)); let vez = 0; const q = (de) => { if (de !== vez) return; vez++; if (n !== eu) return ok(); const k = Math.min(1, (performance.now() - t0) / d); anima = k < 1 ? { de: antes, t: k } : null; desenha(); if (k >= 1) return ok(); const v = vez; requestAnimationFrame(() => q(v)); setTimeout(() => q(v), 80); }; q(0); }); // o relógio cobre a aba que não pinta
  }
  // ---------- a barra e os alvos ----------
  const diz = (t) => { if (t && texto !== t) $('fala').textContent = texto = t; };
  const minha = () => !ocupado && M.quem(g) === 0, bs = new Map();
  function sincroniza(caixa, l, faz) { // reaproveita os botões, para o foco não se perder
    const vivos = new Set(l.map((x) => x.id)); for (const [k, b] of bs) if (b.parentNode === caixa && !vivos.has(k)) { b.remove(); bs.delete(k); }
    l.forEach((x, i) => { let b = bs.get(x.id); if (!b) { b = document.createElement('button'); bs.set(x.id, b); } if (caixa.children[i] !== b) caixa.insertBefore(b, caixa.children[i] || null); b.onclick = () => { if (!ocupado) x.faz(); }; faz(b, x); });
  }
  function alvos() { if (!L || !g) return; sincroniza($('alvos'), minha() ? J.alvos(g, ui, L, mesa) : [], (b, a) => { b.setAttribute('aria-label', a.rotulo); if (a.ligado !== undefined) b.setAttribute('aria-pressed', a.ligado); else b.removeAttribute('aria-pressed'); b.style.cssText = `left:${a.x * L.e}px;top:${a.y * L.e}px;width:${a.w * L.e}px;height:${a.h * L.e}px`; }); }
  const daVez = () => (ocupado ? [] : g.fase === 'fim' || g.fase === 'acabou' ? [{ id: 'segue', t: g.fase === 'fim' ? 'Próxima mão' : 'Outra partida', cor: 'v', tecla: 's', faz: segue }, ...(J.recontagem ? [{ id: 'verconta', t: 'Ver a conta', cor: 'q', tecla: 'v', faz: recontagem }] : [])] : minha() ? J.botoes(g, ui, mesa) : []);
  function barra() {
    const foco = document.activeElement; sincroniza($('acoes'), daVez().map((b) => ({ ...b, id: `b-${b.id}` })), (b, x) => { if (b.textContent !== x.t) b.textContent = x.t; b.className = x.cor || ''; b.disabled = !!x.fora; if (x.tecla) b.setAttribute('aria-keyshortcuts', x.tecla.toUpperCase()); });
    alvos(); if (minha()) diz(J.frase(g, ui)); desenha();
    if (teclado && !ocupado && !document.querySelector('dialog[open]') && (foco === document.body || !foco?.isConnected)) ($('alvos').querySelector('button') || $('acoes').querySelector('button'))?.focus({ preventScroll: true });
  }
  // ---------- jogar ----------
  async function solta(j, t, tempo = 1000) { if (!t) return; S.baloes[j] = t; desenha(); await dorme(tempo); if (S.baloes[j] === t) { delete S.baloes[j]; desenha(); } }
  async function faz(j, a) {
    const n = giro, antes = g, r = M.aplica(g, j, a), f0 = foto(); ocupado = true; g = r.g; S.ativo = null; S.baloes = {};
    if (g.fase === 'acabou') conta = fimDePartida(conta, J.ganhei(g)); if (J.limpaUi) J.limpaUi(ui); guarda();
    const e0 = J.etapa?.(antes, j, a, r); let de = f0;
    if (e0) { S.vista = e0.g; toca(e0.som || 'toalha'); diz(e0.texto); barra(); await voa(de); if (n !== giro) return false; await dorme(e0.espera || 600); if (n !== giro) return false; de = foto(); S.vista = null; }
    let primeiro = true;
    for (const e of r.ev) {
      const x = J.narra(e, g, antes) || {}; diz(x.texto); if (x.som) toca(x.som); if (primeiro) { barra(); await voa(de); primeiro = false; if (n !== giro) return false; } if (x.fala) { const t = frase(J.quem[x.fala[0]], x.fala[1], rnd); if (t) solta(x.fala[0], t, 1300); } if (x.espera) await dorme(x.espera); if (n !== giro) return false;
    }
    ocupado = false; return true;
  }
  async function roda() {
    const n = giro;
    for (;;) {
      const j = M.quem(g); if (j === null) { S.ativo = null; ocupado = false; return acabou(); }
      if (j === 0) { S.ativo = null; ocupado = false; return barra(); }
      ocupado = true; S.ativo = j; barra(); await dorme(J.pensa ? J.pensa(g, rnd) : 500 + rnd() * 300); if (n !== giro) return; if (!(await faz(j, M.decide(M.visao(g, j), J.perfis[j], rnd)))) return;
    }
  }
  async function acabou() {
    const n = giro; if (g.fase === 'acabou') { const v = J.ganhei(g); S.faixa = J.faixa(g); toca('murro'); toca('copo', 0.3); J.quem.forEach((q, j) => { if (j && (J.quem.length < 4 || j === (v ? 2 : J.duplas ? 1 : g.levou))) S.baloes[j] = frase(q, J.venceu(g, j) ? 'jogo' : 'derrota', rnd) || ''; }); }
    diz(J.frase(g, ui)); barra(); if (J.recontagem) { await dorme(g.fase === 'acabou' ? 2200 : 700); if (n === giro && !document.querySelector('dialog[open]')) recontagem(); }
  }
  function recontagem() { const r = J.recontagem(g); $('conta-tit').textContent = r.titulo; const l = (cs, t) => { const tr = document.createElement('tr'); cs.forEach((c, i) => { const e = document.createElement(t || !i ? 'th' : 'td'); e.scope = t ? 'col' : 'row'; e.textContent = c; if (t && !i) e.textContent = ''; tr.append(e); }); return tr; }; $('conta-tab').replaceChildren(l(r.cabeca, true), ...r.linhas.map((x) => l(x))); $('conta-segue').textContent = g.fase === 'fim' ? 'Próxima mão' : 'Outra partida'; $('conta').showModal(); }
  function poe(novo) { giro++; eu++; anima = null; S.baloes = {}; S.faixa = null; S.vista = null; S.ativo = null; g = novo; if (J.limpaUi) J.limpaUi(ui); guarda(); ocupado = true; }
  async function comeca(novo) {
    poe(novo); const n = giro; diz(J.abre(g)); barra(); const de = new Map(); if (L) { const o = J.origem(L); for (const q of J.lugares(g, ui, L)) de.set(q.k, { ...q, x: o[0], y: o[1], img: verso(), some: false }); } [0, 0.09, 0.18].forEach((t) => toca('toalha', t)); await voa(de, 420); if (n !== giro) return; await dorme(700); if (n === giro) roda();
  }
  function segue() { if ($('conta')?.open) $('conta').close(); comeca(g.fase === 'fim' ? M.proxima(g) : M.nova(semente())); }
  // o que o jogo pode pedir à tela
  const mesa = { age: async (a) => { if (!minha()) return; if (await faz(0, a)) roda(); }, muda: (f) => { const de = foto(); f(ui); guarda(); toca('toalha'); barra(); voa(de, 120); }, diz };
  // ---------- teclado ----------
  addEventListener('pointerdown', () => { teclado = false; }, true);
  addEventListener('keydown', (e) => {
    teclado = true; if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase();
    if (k.startsWith('arrow')) {
      const l = [...document.querySelectorAll('#alvos button, #acoes button:not(:disabled)')], f = document.activeElement; if (!l.length) return; e.preventDefault(); if (!l.includes(f)) return l[0].focus({ preventScroll: true });
      const c = (b) => { const r = b.getBoundingClientRect(); return [r.left + Math.min(r.width, 30) / 2, r.top + r.height / 2]; }, [x, y] = c(f), [dx, dy] = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; let m = null, mp = 1e9;
      for (const b of l) { if (b === f) continue; const [a, d] = c(b), frente = (a - x) * dx + (d - y) * dy, lado = Math.abs((a - x) * dy) + Math.abs((d - y) * dx); if (frente > 3 && frente + lado * 3 < mp) { mp = frente + lado * 3; m = b; } } return m?.focus({ preventScroll: true });
    }
    if (k === 'm') { e.preventDefault(); return menu(); } const b = daVez().find((x) => x.tecla === k && !x.fora); if (b) { e.preventDefault(); b.faz(); }
  });
  // ---------- menu ----------
  let certeza = false;
  function menu() { certeza = false; $('zera').textContent = 'Recomeçar partida'; $('placar').textContent = conta.v + conta.d ? `Partidas ganhas: ${conta.v} de ${conta.v + conta.d}. Maior sequência: ${conta.melhor}.` : 'Nenhuma partida terminada ainda.'; $('menu').showModal(); $('menu').scrollTop = 0; }
  const somEtc = () => { mudo(!ops.som); $('som').textContent = ops.som ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ops.som); $('ritmo').value = String(ops.ritmo); };
  $('abre').onclick = menu; $('fecha').onclick = () => $('menu').close(); $('som').onclick = () => { ops = ajusta({ som: !ops.som }); somEtc(); toca('tampinha'); }; $('ritmo').onchange = (e) => { ops = ajusta({ ritmo: Number(e.target.value) }); };
  $('zera').onclick = () => { if (!certeza && g.fase !== 'acabou') { certeza = true; $('zera').textContent = 'Perder esta partida?'; return; } $('menu').close(); comeca(M.nova(semente())); };
  if ($('conta')) { $('conta-segue').onclick = segue; $('conta-fecha').onclick = () => $('conta').close(); }
  // ---------- começo ----------
  const achou = busca(); somEtc(); if (!achou) g = M.nova(semente()); medidas(); new ResizeObserver(medidas).observe($('cena'));
  if (achou) { poe(g); if (g.fase === 'acabou') S.faixa = J.faixa(g); diz('A partida continua de onde parou.'); if (M.quem(g) === null) { ocupado = false; diz(J.frase(g, ui)); barra(); } else roda(); } else comeca(g);
  setInterval(() => { if (!document.hidden && !calmo.matches && !anima) { quadro++; desenha(); } }, 420);
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
}
export function moldura(p, x, y, w, h, c) { p.rect(x, y, w, 2, c).rect(x, y + h - 2, w, 2, c).rect(x, y, 2, h, c).rect(x + w - 2, y, 2, h, c); }
