// MESA DE LATA: buffer de pixels indexado. Puro: roda igual no navegador e no Node.
const CORES = {
  ink: '#1b1626', cream: '#fff4d8', cream2: '#e3cda0', white: '#ffffff',
  red: '#d92b23', red2: '#981729', pink: '#f585ab', pink2: '#cc4a80',
  orange: '#f28a1e', orange2: '#c05a16', yellow: '#f9c22b', yellow2: '#db961b', yellow3: '#ffe07a',
  green: '#3c9a4b', green2: '#1f6140', green3: '#93d05c', teal: '#1f8a83',
  blue: '#2c57c4', blue2: '#1c2f7d', blue3: '#69b4ee',
  brown: '#8a4b2a', brown2: '#562a22', tan: '#dc9a4c', tan2: '#b06c2f', sand: '#f3cf92',
  gray: '#8d8a99', gray2: '#4d4a60', gray3: '#cbc8d0',
};
export const NOMES = Object.keys(CORES);
export const HEX = [null, ...Object.values(CORES)];
export const C = Object.fromEntries(NOMES.map((n, i) => [n, i + 1]));
C.T = 0;
// a cor na sombra: uma tabela, nunca transparência
const SOMBRA = Object.fromEntries(Object.entries({
  cream: 'cream2', cream2: 'tan', white: 'gray3', red: 'red2', red2: 'brown2', pink: 'pink2', pink2: 'red2', orange: 'orange2',
  orange2: 'brown', yellow: 'yellow2', yellow2: 'orange2', yellow3: 'yellow', green: 'green2', green2: 'ink', green3: 'green',
  teal: 'green2', blue: 'blue2', blue2: 'ink', blue3: 'blue', brown: 'brown2', brown2: 'ink', tan: 'tan2',
  tan2: 'brown', sand: 'tan', gray: 'gray2', gray2: 'ink', gray3: 'gray', ink: 'ink',
}).map(([a, b]) => [C[a], C[b]]));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (x, y, k = 0) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// letras 5 x 7, um número por linha
const F = {};
('A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110F H1111111F111111 ' +
 'I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11191513111111 O0E11111111110E P1E11111E101010 ' +
 'Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W11111115151B11 X11110A040A1111 ' +
 'Y11110A04040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010608101F 30E11010601110E 402060A121F0202 51F101E0101110E ' +
 '60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C !04040404040004 .00000000000C0C ,000000000C0C08 -0000000E000000 ?0E110106040004')
  .split(' ').forEach((s) => { F[s[0]] = [0, 1, 2, 3, 4, 5, 6].map((i) => parseInt(s.slice(1 + i * 2, 3 + i * 2) || '0', 16)); });
// na versão gorda estas fechariam; têm desenho próprio, 6 x 7
const GORDA = { M: [33, 51, 63, 63, 51, 51, 51], N: [51, 59, 63, 63, 55, 51, 51], W: [51, 51, 51, 63, 63, 51, 33] };
const ACENTO = { 'Ã': 'A~', 'Á': "A'", 'Ç': 'C,', 'É': "E'", 'Ê': 'E^', 'Í': "I'", 'Ó': "O'", 'Õ': 'O~', 'Ú': "U'" };

export class Pix {
  constructor(w, h, c = 0) { this.w = w; this.h = h; this.d = new Uint8Array(w * h).fill(c); this.oy = 0; }
  copia() { const p = new Pix(this.w, this.h); p.d.set(this.d); return p; }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y) + this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { y += this.oy; return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  // retângulo com os cantos comidos
  placa(x, y, w, h, c, r = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = Math.min(i, w - 1 - i), b = Math.min(j, h - 1 - j);
      if (a + b >= r) this.set(x + i, y + j, c);
    }
    return this;
  }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.set(x, y, c);
    return this;
  }
  // bola com luz de cima e da esquerda: base, sombra e brilho em campos chapados
  bola(cx, cy, rx, ry, c, luz = 0, k = 0.5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v > 1) continue;
      const n = u * 0.55 + v * 0.83;
      this.set(x, y, n > k ? SOMBRA[c] : luz && n < -0.62 ? luz : c);
    }
    return this;
  }
  poly(pts, c) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([ax, ay], i) => {
        const [bx, by] = pts[(i + 1) % pts.length], yc = y + 0.5;
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
      });
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c);
    }
    return this;
  }
  linha(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    return this;
  }
  // desenho em texto: `mapa` diz a cor de cada letra
  arte(linhas, x, y, mapa) {
    linhas.forEach((l, j) => [...l].forEach((ch, i) => { const c = typeof mapa === 'number' ? (ch === '#' ? mapa : 0) : mapa[ch]; if (c) this.set(x + i, y + j, c); }));
    return this;
  }
  blit(s, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.d[j * s.w + i]; if (c) this.set(x + i, y + j, c); }
    return this;
  }
  // a sombra da peça `s` caída na mesa
  sombra(s, x, y) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.d[j * s.w + i]) { const c = this.get(x + i, y + j); if (c) this.set(x + i, y + j, SOMBRA[c]); }
    return this;
  }
  contorno(c = C.ink) {
    const o = this.copia();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!o.get(x, y) && (o.get(x - 1, y) || o.get(x + 1, y) || o.get(x, y - 1) || o.get(x, y + 1))) this.set(x, y, c);
    return this;
  }
  escala(k) {
    const p = new Pix(this.w * k, this.h * k);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) p.d[y * p.w + x] = this.get((x / k) | 0, (y / k) | 0);
    return p;
  }
  letra(ch, x, y, c, { k = 1, gordo = false, alto = false } = {}) {
    const [base, ac] = ACENTO[ch] || ch;
    let r = F[base]; if (!r) return this;
    const larga = gordo && GORDA[base]; if (larga) r = larga;
    if (alto) r = [r[0], r[1], r[1], r[2], r[3], r[4], r[5], r[5], r[6]];
    const B = (i, j) => this.rect(x + i * k, y + j * k, k, k, c);
    r.forEach((m, j) => { for (let i = 0; i < (larga ? 6 : 5); i++) if (m & ((larga ? 32 : 16) >> i)) { B(i, j); if (gordo && !larga) B(i + 1, j); } });
    if (ac === '~') { B(1, -2); B(2, -3); B(3, -2); B(4, -3); } else if (ac === "'") { B(2, -2); B(3, -3); } else if (ac === '^') { B(1, -2); B(2, -3); B(3, -2); } else if (ac === ',') B(2, 7);
    return this;
  }
  texto(s, x, y, c, o = {}) {
    const passo = ((o.gordo ? 7 : 6)) * (o.k || 1);
    [...s.toUpperCase()].forEach((ch, i) => this.letra(ch, x + i * passo, y, c, o));
    return this;
  }
}
export const largura = (s, o = {}) => s.length * (o.gordo ? 7 : 6) * (o.k || 1) - (o.k || 1);

const RGB = HEX.map((h) => h && [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
export function rgba(p) {
  const a = new Uint8ClampedArray(p.w * p.h * 4);
  p.d.forEach((c, i) => { if (c) { const [r, g, b] = RGB[c]; a[i * 4] = r; a[i * 4 + 1] = g; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; } });
  return a;
}
export function pinta(p, cv = document.createElement('canvas')) {
  if (cv.width !== p.w) cv.width = p.w;
  if (cv.height !== p.h) cv.height = p.h;
  cv.getContext('2d').putImageData(new ImageData(rgba(p), p.w, p.h), 0, 0);
  return cv;
}
