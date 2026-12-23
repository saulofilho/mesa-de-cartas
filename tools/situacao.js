// Para o console: guarda uma situação achada jogando e recarrega. await (await import('/tools/situacao.js')).default('buraco', (g) => g.maos[0].length > 15)
export default async function (id, quer, ui) {
  const M = await import(`/js/${id}.js`); for (let s = 1; s < 400; s++) { let g = M.nova(s); for (let k = 0; k < 6000; k++) { if (quer(g, M)) { localStorage.setItem(`mesa-de-lata.${id}.v1`, JSON.stringify({ g, ui })); return `achei: semente ${s}, jogada ${k}`; } if (g.fase === 'acabou') break; if (g.fase === 'fim') { g = M.proxima(g); continue; } const j = M.quem(g); g = M.aplica(g, j, M.decide(M.visao(g, j), {}, Math.random)).g; } } return 'não achei';
}
