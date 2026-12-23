import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { rgba } from '../js/pix.js';
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
const bloco = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
export function png(p, arq) {
  const a = Buffer.from(rgba(p).buffer), l = Buffer.alloc((p.w * 4 + 1) * p.h), h = Buffer.alloc(13);
  for (let y = 0; y < p.h; y++) a.copy(l, y * (p.w * 4 + 1) + 1, y * p.w * 4, (y + 1) * p.w * 4);
  h.writeUInt32BE(p.w); h.writeUInt32BE(p.h, 4); h[8] = 8; h[9] = 6;
  writeFileSync(arq, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', h), bloco('IDAT', deflateSync(l)), bloco('IEND', Buffer.alloc(0))]));
}
