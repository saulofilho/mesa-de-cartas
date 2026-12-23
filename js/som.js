// Os sons da mesa, sintetizados na hora. Nada toca antes de um clique.
let ctx, ligado = true;
export const mudo = (v) => { ligado = !v; };
function ac() { if (!ligado || navigator.userActivation?.hasBeenActive === false) return null; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); return ctx; } catch { return null; } }
function ruido(t, d, tipo, f, q, g) {
  const n = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; k.type = tipo; k.frequency.value = f; k.Q.value = q; v.gain.value = g; s.connect(k).connect(v).connect(ctx.destination); s.start(t);
}
function tom(t, f, d, g, f2 = f) {
  const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + d);
}
const v = () => 0.94 + Math.random() * 0.12;
const S = {
  lata(t) { ruido(t, 0.05, 'highpass', 1800, 0.5, 0.35); const k = v(); [[318, 0.22, 0.16], [811, 0.13, 0.07], [1463, 0.08, 0.04]].forEach(([f, d, g]) => tom(t, f * k, d, g)); tom(t, 120, 0.09, 0.3, 70); },
  toalha(t) { ruido(t, 0.07, 'lowpass', 900 * v(), 0.4, 0.5); ruido(t, 0.02, 'highpass', 3500, 0.5, 0.08); },
  tampinha(t) { [0, 0.16, 0.27, 0.34, 0.385, 0.41].forEach((d, i) => { const k = v(); tom(t + d, 3150 * k, 0.07, 0.07 / (1 + i * 0.5)); tom(t + d, 5230 * k, 0.04, 0.04 / (1 + i * 0.5)); }); },
  copo(t) { [[2090, 0.7, 0.07], [3360, 0.45, 0.04], [5120, 0.2, 0.02]].forEach(([f, d, g]) => tom(t, f * v(), d, g)); ruido(t, 0.015, 'highpass', 4000, 0.5, 0.2); },
  grao(t) { [0, 0.07, 0.11].forEach((d, i) => { tom(t + d, 1250 * v(), 0.03, 0.1 / (i + 1)); ruido(t + d, 0.012, 'highpass', 2500, 0.5, 0.16 / (i + 1)); }); },
  lapis(t) { [0, 0.13, 0.26, 0.39].forEach((d) => ruido(t + d, 0.09, 'bandpass', 3100 * v(), 1.2, 0.28)); },
  murro(t) { tom(t, 105, 0.24, 0.6, 48); S.lata(t); ruido(t, 0.16, 'lowpass', 500, 0.5, 0.6); S.tampinha(t + 0.09); tom(t + 0.05, 2140, 0.3, 0.03); },
};
export function toca(n, atraso = 0) { if (ac()) S[n](ctx.currentTime + 0.005 + atraso); }
