// Truco, puro: sem DOM e sem relógio. Paulista (manilha pela vira) ou mineiro (vira = null, manilhas fixas). Carta = { r: 1..13, s: 0..3 } (♠ ♥ ♦ ♣), baralho de 40 (sem 8, 9 e 10).
export const ORDEM = [4, 5, 6, 7, 12, 11, 13, 1, 2, 3]; // 4 5 6 7 Q J K A 2 3
const NAIPE = [1, 2, 0, 3]; // na manilha: ouros < espadas < copas < paus
export const baralho = () => [0, 1, 2, 3].flatMap((s) => ORDEM.map((r) => ({ r, s })));
export const manilha = (vira) => ORDEM[(ORDEM.indexOf(vira.r) + 1) % 10];
const FIXA = [1, 7, 7, 4], FORCA_FIXA = [11, 12, 10, 13]; // ♠ espadilha, ♥ sete copas, ♦ pica-fumo, ♣ zap
// a manilha de cada naipe: nos dois trucos há exatamente uma por naipe
export const manilhaDe = (vira, s) => ({ r: vira ? manilha(vira) : FIXA[s], s });
export const ehManilha = (c, vira) => c.r === manilhaDe(vira, c.s).r;
export const forca = (c, vira) => (!ehManilha(c, vira) ? ORDEM.indexOf(c.r) : vira ? 10 + NAIPE[c.s] : FORCA_FIXA[c.s]);
export function embaralha(d, rnd) { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
export function distribui(rnd) { const d = embaralha(baralho(), rnd); return { maos: [0, 1, 2, 3].map((j) => d.slice(j * 3, j * 3 + 3)), vira: d[12] }; }
// a força de uma jogada: carta coberta não vale nada, perde até do quatro
export const peso = (v, vira) => (v.coberta ? -1 : forca(v.c, vira));
// vaza = [{ j, c, coberta? }]; devolve a jogada vencedora e se cangou (empate entre as duplas). Duplas: 0 e 2, 1 e 3.
export function vencedor(vaza, vira) {
  const m = Math.max(...vaza.map((v) => peso(v, vira))), t = vaza.filter((v) => peso(v, vira) === m);
  return { j: t[0].j, cangou: new Set(t.map((v) => v.j % 2)).size > 1 };
}
// resultados das vazas: 0, 1 (dupla) ou -1 (cangou). Devolve a dupla que levou a mão, -1 sem dono, null se ainda falta jogar.
export function fimDaMao(r) {
  const [a, b, c] = r;
  if (r.length < 2) return null;
  if (a === -1) return b !== -1 ? b : r.length < 3 ? null : c;
  if (b === a || b === -1) return a;
  if (r.length < 3) return null;
  return c === -1 ? a : c;
}
// base: a mão sem pedido; sobe: cada aumento; especial: os pontos da mão de onze (ou de dez) e quanto ela vale jogada
export const MODOS = {
  paulista: { base: 1, sobe: { 1: 3, 3: 6, 6: 9, 9: 12 }, especial: 11, joga: 3, nome: 'onze' },
  mineiro: { base: 2, sobe: { 2: 4, 4: 8, 8: 10, 10: 12 }, especial: 10, joga: 4, nome: 'dez' },
};
export const modoDe = (g) => MODOS[g.modo] || MODOS.paulista; // partida guardada antes do mineiro não tem modo
// o degrau de um pedido: 0 truco, 1 seis, 2 nove, 3 doze. O nome é o mesmo nos dois, o valor não.
export const grau = (m, vale) => Object.values(m.sobe).indexOf(vale);
export const PEDIDOS = ['truco', 'seis', 'nove', 'doze'];
// a escolha simples de um bicho: ganhar com a menor que ganha, não atropelar o parceiro, senão largar a pior
export function escolhe(mao, vaza, vira, j) {
  const m = [...mao].sort((a, b) => forca(a, vira) - forca(b, vira));
  if (!vaza.length) return m[m.length > 2 ? 1 : m.length - 1];
  const v = vencedor(vaza, vira), topo = Math.max(...vaza.map((x) => peso(x, vira)));
  if (!v.cangou && v.j % 2 === j % 2) return m[0];
  return m.find((c) => forca(c, vira) > topo) || m[0];
}
