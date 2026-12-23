// Uma partida narrada no terminal, para conferir as regras lendo: npm run partida -- 7
// Caramelo, Coruja e Jacaré jogam do jeito deles; no seu lugar joga alguém neutro, sem blefe.
import { nova, proxima, aplica, nomeDoPedido } from '../js/partida.js';
import { manilha } from '../js/truco.js';
import { PERFIL, NEUTRO, GESTO, vez, troca } from '../js/cabeca.js';
import { rng } from '../js/pix.js';
const semente = Number(process.argv[2] ?? 7), r = rng(semente ^ 0x5eed);
const P = [NEUTRO, PERFIL.coruja, PERFIL.caramelo, PERFIL.jacare], QUEM = ['Você', 'Coruja', 'Caramelo', 'Jacaré'], R = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const c = (x) => (x ? (R[x.r] || x.r) + '♠♥♦♣'[x.s] : '--');
const abre = (g) => { console.log(`\nMão ${g.n + 1}. Pé: ${QUEM[g.pe]}. Vira ${c(g.vira)}, manilha ${R[manilha(g.vira)] || manilha(g.vira)}.${g.ferro ? ' MÃO DE FERRO, todos no escuro.' : g.onze !== null ? ` MÃO DE ONZE de ${g.onze ? 'eles' : 'nós'}.` : ''}`); console.log('  ' + g.maos.map((m, j) => `${QUEM[j]}: ${m.map(c).join(' ')}`).join('   '));
  s = troca(g, P, r); for (const x of s.feitos) { const v = [0, 1, 2, 3].filter((j) => s.vistos[j].some((y) => y.j === x.j && !y.calado)).map((j) => QUEM[j]); console.log(`  (${QUEM[x.j]} ${GESTO[x.s]}. Viu: ${v.join(' e ')}.)`); } };
let s, g = nova(semente), linha = []; abre(g);
while (g.fase !== 'acabou') {
  if (g.fase === 'fim') { g = proxima(g); abre(g); }
  const { j, a } = vez(g, P, r, s.vistos), x = aplica(g, j, a); g = x.g;
  for (const e of x.ev) {
    const q = QUEM[e.j];
    if (e.t === 'carta') { linha.push(`${q} ${c(e.c)}${e.coberta ? ' (coberta)' : ''}`); continue; }
    if (e.t === 'vaza') { console.log(`  ${linha.join(', ')} → ${e.d < 0 ? 'cangou' : q}`); linha = []; continue; }
    if (linha.length) { console.log(`  ${linha.join(', ')}`); linha = []; }
    console.log('  ' + ({ pede: `${q}: ${e.t === 'pede' && nomeDoPedido(g, e.vale).toUpperCase()}!`, aceita: `${q}: desce! Vale ${e.vale}.`, corre: `${q}: corro.`, 'joga-onze': `${q}: vamos jogar. Vale 3.`, mao: e.d < 0 ? 'Ninguém leva.' : `${e.d ? 'Eles levam' : 'Nós levamos'} ${e.vale}. ${e.pontos?.join(' x ')}`, jogo: `\n${e.d ? 'Eles ganharam' : 'Nós ganhamos'} em ${g.n + 1} mãos.` })[e.t]);
  }
}
