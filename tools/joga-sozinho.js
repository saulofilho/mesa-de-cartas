// Para o console do navegador, numa mesa aberta: o motor decide por você e clica nos botões de verdade.
// const r = await (await import('/tools/joga-sozinho.js')).default('buraco', 40)   → segundos de relógio
export default async function (id, segundos = 40, rapidez = 25) {
  const M = await import(`/js/${id}.js`), st = window.setTimeout.bind(window), agora = performance.now.bind(performance), t0 = agora(); window.setTimeout = (f, t, ...a) => st(f, (t || 0) / rapidez, ...a); performance.now = () => t0 + (agora() - t0) * rapidez;
  const erros = [], dica = (e) => erros.push(String(e.message || e.reason)); addEventListener('error', dica); addEventListener('unhandledrejection', dica);
  const $ = (q) => document.querySelector(q), le = () => JSON.parse(localStorage.getItem(`mesa-de-lata.${id}.v1`)).g, dorme = (t) => new Promise((r) => st(r, t)), R = await import('/js/baralho.js'), feito = {}, conta = (k) => { feito[k] = (feito[k] || 0) + 1; };
  const alvo = (t, n = 0) => [...document.querySelectorAll('#alvos button')].filter((b) => t(b.getAttribute('aria-label')))[n], botao = (t) => [...document.querySelectorAll('#acoes button:not(:disabled)')].find((b) => b.textContent.startsWith(t));
  const carta = (g, c) => alvo((l) => l === R.nome(c) || l.startsWith(`${R.nome(c)}:`) || l.startsWith(`${R.nome(c)},`));
  let parado = 0, ultimo = '', maos = 0, partidas = 0; const fim = agora() + segundos * 1000;
  while (agora() < fim && partidas < 2 && !erros.length) {
    await dorme(4); if ($('#conta')?.open) { const g = le(); g.fase === 'acabou' ? partidas++ : maos++; $('#conta-segue').click(); continue; }
    const g = le(), s = JSON.stringify(g); if (s === ultimo) { if (++parado > 1500) { erros.push('parou'); break; } } else { parado = 0; ultimo = s; }
    if (g.fase === 'fim' || g.fase === 'acabou') { const b = !$('#conta') && $('#acoes .v'); if (b) { g.fase === 'acabou' ? partidas++ : maos++; b.click(); } continue; }
    if (M.quem(g) !== 0 || !$('#acoes').children.length && !$('#alvos').children.length) continue;
    const a = M.decide(M.visao(g, 0), {}, Math.random), t = a.t || 'joga'; 
    if (t === 'joga') { const o = M.acoes(g, 0).filter((x) => x.c === a.c); carta(g, a.c)?.click(); if (o.length > 1) { for (let i = 0; i < o.length && !$('#acoes .v'); i++) await dorme(5); if (Math.random() < 0.5) botao('Outra')?.click(); botao('Pegar')?.click(); conta('com escolha'); } conta(a.pega.length ? 'pega' : 'deixa'); }
    else if (t === 'monte' || t === 'lixo') { (Math.random() < 0.5 ? alvo((l) => l.startsWith(t === 'monte' ? 'Comprar' : 'Pegar')) : botao(t === 'monte' ? 'Monte' : 'Lixo'))?.click(); conta(t); }
    else if (t === 'bate' || t === 'passa') { botao(t === 'bate' ? 'Bater' : 'Deixar')?.click(); conta(t); }
    else { for (const c of a.t === 'larga' ? [a.c] : a.cs) carta(g, c)?.click(); if (t === 'junta') document.querySelectorAll('#alvos button[aria-label^="Jogo"]')[a.i]?.click(); else botao(t === 'baixa' ? 'Baixar' : 'Largar')?.click(); conta(t); }
    if (JSON.stringify(le()) === s) conta('clique sem efeito');
  }
  window.setTimeout = st; performance.now = agora; return { maos, partidas, feito, erros, segundos: Math.round((agora() - t0) / 1000), fala: $('#fala').textContent };
}
