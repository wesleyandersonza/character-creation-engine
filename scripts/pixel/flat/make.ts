/** Writes the pictures as PNG files. See scenes.py, which starts this. */
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { Art } from './kit';
import { CAST } from './cast';
import { PROPS } from './props';
const [, , out, ...want] = process.argv;
const chunk = (type: string, d: Uint8Array) => { const t = Buffer.concat([Buffer.from(type), d]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc32(t) >>> 0); return Buffer.concat([n, t, c]); };
function save(name: string, a: Art) { const { w, h, d } = a.edge().pic, raw = Buffer.alloc((w * 4 + 1) * h), head = Buffer.alloc(13); for (let y = 0; y < h; y++) Buffer.from(d.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8); writeFileSync(`${out}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', new Uint8Array())])); }
for (const [n, q] of Object.entries(CAST)) if (!want.length || want.includes(n) || want.includes('cast')) { const k = q.k ?? 1, a = new Art(180, 180, k, (1 - k) * 90 + (q.x ?? 0), (1 - k) * 171); q.d(a); save(n, a); }
for (const [n, q] of Object.entries(PROPS)) if (!want.length || want.includes(n) || want.includes('props')) { const s = q.gold ? 54 : 44, a = new Art(s, s, s / 44); q.d(a); save(n, a); }
