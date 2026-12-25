/** The front of the tavern on a warm evening. */
import { haloBox } from './halo';
import { beam, boards, dice, dot, hex, mix, Pic, ramp, stones, type Light, type RGB } from './px';

export const SW = 400, SH = 225;
/** The door, in pixels of the picture. */
export const DOOR = { x: 176, y: 132, w: 34, h: 56 };
const GLOW = hex('#ffb454'), WARM: RGB = [1.15, 0.6, 0.06], MOON: RGB = [0.5, 0.52, 0.8];
const LAMPS = [[166, 142], [220, 142]] as const;
interface Win { x: number; y: number; w: number; h: number }
const WINS: Win[] = [{ x: 116, y: 144, w: 34, h: 24 }, { x: 236, y: 144, w: 40, h: 24 }, { x: 118, y: 92, w: 22, h: 24 }, { x: 156, y: 92, w: 22, h: 24 }, { x: 208, y: 92, w: 22, h: 24 }, { x: 246, y: 92, w: 22, h: 24 }, { x: 186, y: 50, w: 16, h: 14 }];

function sky(): Pic {
  const p = new Pic(SW, SH), stops: [number, RGB][] = [[0, hex('#26244a')], [50, hex('#4a3a66')], [95, hex('#8a5470')], [128, hex('#d08060')], [150, hex('#f0b070')], [225, hex('#f0b070')]];
  p.fill(0, 0, SW, SH, (x, y) => { const v = Math.floor((y + (dot(x, y) - 0.5) * 9) / 7) * 7; let i = 0; while (i < stops.length - 2 && stops[i + 1][0] < v) i++; const [a, c] = stops[i], [b, d] = stops[i + 1]; return mix(c, d, Math.max(0, Math.min(1, (v - a) / (b - a)))); });
  const rnd = dice('stars'); for (let i = 0; i < 70; i++) { const x = Math.floor(rnd() * SW), y = Math.floor(rnd() ** 1.6 * 80); p.set(x, y, mix(hex('#8a7898'), hex('#fff4d8'), rnd())); }
  p.ball(338, 34, 11, 11, ramp('#f4e4b8'), 3); for (const [x, y, r] of [[334, 31, 2], [341, 38, 2.6], [340, 28, 1.4]]) p.ball(x, y, r, r, ramp('#d8c490'), 2);
  const hills = (base: number, amp: number, c: RGB, f: number, trees: number, seed: string) => { const q = dice(seed), o = q() * 9, top = Array.from({ length: SW }, (_, x) => base - Math.sin(x * f + o) * amp - Math.sin(x * f * 2.7 + o) * amp * 0.4); for (let i = 0; i < trees; i++) { const cx = Math.floor(q() * SW), hh = 5 + q() * 8; for (let k = -4; k <= 4; k++) if (top[cx + k] !== undefined) top[cx + k] = Math.min(top[cx + k], top[cx] - hh + Math.abs(k) * (hh / 4)); } p.fill(0, 0, SW, SH, (x, y) => (y >= top[x] ? c : undefined)); };
  hills(138, 12, hex('#7c4c68'), 0.013, 0, 'a'); hills(152, 9, hex('#54385a'), 0.021, 26, 'b'); hills(168, 6, hex('#38284a'), 0.03, 34, 'c');
  // A village far away
  for (const [x, y] of [[36, 160], [41, 162], [48, 159], [352, 158], [360, 161], [371, 159]]) { p.rect(x - 2, y - 2, 6, 5, hex('#2c2040')); p.rect(x, y, 2, 2, GLOW); }
  return p;
}
const pane = (p: Pic, { x, y, w, h }: Win) => { beam(p, x - 3, y - 3, w + 6, 3); beam(p, x - 3, y + h, w + 6, 3); beam(p, x - 3, y, 3, h); beam(p, x + w, y, 3, h); p.fill(x, y, w, h, (i, j) => { const q = Math.hypot(i - x - w / 2, j - y - h * 0.7) / (w * 0.6); return mix(hex('#ffe08c'), hex('#e08838'), Math.min(1, Math.floor((q + (dot(i, j) - 0.5) * 0.3) * 4) / 4)); }); for (let i = Math.round(w / (w > 24 ? 4 : 2)); i < w; i += Math.round(w / (w > 24 ? 4 : 2))) p.rect(x + i, y, 1, h, hex('#4a2c20')); p.rect(x, y + Math.floor(h / 2), w, 1, hex('#4a2c20')); };

function tree(p: Pic, cx: number, base: number, k: number, seed: string) {
  const rnd = dice(seed), bark = ramp('#5a4038'); for (let y = 0; y < 62 * k; y++) { const w = 3.4 * k + (y / (62 * k)) ** 4 * 7 * k; p.fill(Math.round(cx - w), Math.round(base - 62 * k + y), Math.round(w * 2), 1, (x) => bark[x < cx - w * 0.3 ? 3 : (x * 3 + y) % 7 === 0 ? 0 : x > cx + w * 0.4 ? 1 : 2]); }
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 28 * k; p.ball(cx + Math.cos(a) * r * 1.15, base - 78 * k + Math.sin(a) * r * 0.85, (9 + rnd() * 6) * k, (7 + rnd() * 4) * k, ramp(rnd() > 0.55 ? '#b0642c' : rnd() > 0.4 ? '#8c4a2c' : '#c8883c'), Math.sin(a) < -0.2 ? 2 : 1); }
  for (let i = 0; i < 110 * k; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 36 * k, x = Math.round(cx + Math.cos(a) * r * 1.1), y = Math.round(base - 78 * k + Math.sin(a) * r * 0.85); if (p.has(x, y)) p.set(x, y, ramp('#d89a48')[rnd() > 0.5 ? 1 : 3]); }
}
function house(): { p: Pic; shine: boolean[] } {
  const p = new Pic(SW, SH), tile = ramp('#7a4648'), plaster = ramp('#d0b48c');
  // The road
  const grass = ramp('#5a6440'); p.fill(0, 180, SW, 45, (x, y) => grass[(x * 7 + y * 13) % 11 === 0 ? 3 : (x * 5 + y * 3) % 7 < 2 ? 1 : 2]);
  for (let y = 0, row = 0; 194 + y < SH; row++) { const h = 4 + Math.floor(row * 0.8), r = dice(`road${row}`), left = 50 - y * 1.6, right = 345 + y * 1.8; for (let x = left - r() * 8; x < right;) { const w = 8 + row * 1.6 + r() * 5, c = ramp(r() > 0.5 ? '#8a7c74' : '#7a6c6c'); p.ball(x + w / 2, 194 + y + h / 2, w / 2 - 0.3, h / 2, c, r() > 0.75 ? 3 : 2); x += w + 0.6; } y += h; }
  p.fill(50, 190, 296, 34, (x, y) => (!p.has(x, y) ? hex('#4a4038') : undefined));
  // Two trees behind the house
  tree(p, 40, 190, 1.2, 'left'); tree(p, 366, 192, 1.05, 'right');
  // Chimney and roof
  stones(p, 246, 14, 20, 40, '#8a7a74', 8, 5, 'chimney'); p.rect(243, 12, 26, 4, ramp('#8a7a74')[3]); p.rect(243, 15, 26, 1, ramp('#8a7a74')[0]);
  for (let y = 0; y < 52; y++) { const a = Math.round(134 - y * 0.92), b = Math.round(256 + y * 0.92), wave = Math.round(Math.sin(y * 0.06) * 2); for (let x = a - wave; x <= b + wave; x++) { const row = Math.floor(y / 5), k = (x + (row % 2) * 4) % 8, v = y % 5, t = dice(`${row}|${Math.floor((x + (row % 2) * 4) / 8)}`)(); p.set(x, 32 + y, v === 4 || k === 0 ? tile[0] : v === 0 ? tile[3] : t > 0.8 ? tile[3] : t < 0.25 ? tile[1] : tile[2]); } }
  beam(p, 130, 29, 130, 4, '#6a4a3a'); beam(p, 84, 83, 222, 5, '#4a3028');
  // The small window in the roof
  for (let y = 0; y < 18; y++) p.rect(194 - y, 32 + y, y * 2 + 1, 1, y < 2 ? tile[4] : tile[1]); for (let y = 0; y < 18; y++) { p.rect(193 - y, 32 + y, 2, 2, ramp('#6a4a3a')[3]); p.rect(194 + y, 32 + y, 2, 2, ramp('#6a4a3a')[1]); } p.fill(182, 48, 25, 19, (x, y) => plaster[(x + y) % 9 ? 2 : 1]);
  // Upper floor: plaster between dark beams
  const spots = dice('plaster'), marks = Array.from({ length: 60 }, () => [100 + spots() * 190, 86 + spots() * 40, spots()]); p.fill(100, 88, 190, 38, () => plaster[2]); for (const [x, y, t] of marks) p.rect(x, y, 2 + t * 5, 1, plaster[t > 0.5 ? 3 : 1]);
  for (const x of [98, 146, 188, 200, 236, 286]) beam(p, x, 88, 5, 38); beam(p, 94, 122, 202, 6); beam(p, 98, 86, 193, 4);
  for (const [a, b] of [[103, 114], [274, 285]]) for (let i = 0; i < 30; i++) { const x = a === 103 ? a + (i * (b - a)) / 30 : b - (i * (b - a)) / 30; p.rect(x, 92 + i, 3, 1, ramp('#5a3c28')[2]); p.set(x, 92 + i, ramp('#5a3c28')[3]); p.set(x + 2, 92 + i, ramp('#5a3c28')[0]); }
  // Lower floor: stone
  stones(p, 102, 128, 186, 61, '#9a8a80', 13, 7, 'wall', '#54464a'); for (const x of [100, 284]) stones(p, x, 128, 8, 61, '#b0a090', 8, 9, `corner${x}`, '#54464a'); p.rect(98, 186, 194, 3, ramp('#7a6c68')[1]);
  for (const x of [110, 150, 228, 278]) { p.rect(x, 126, 5, 5, ramp('#5a3c28')[1]); p.rect(x, 126, 5, 1, ramp('#5a3c28')[3]); }
  // The door
  const d = DOOR; for (let y = -9; y <= d.h; y++) for (let x = -6; x < d.w + 6; x++) { const arch = y < 8 ? ((x - d.w / 2 + 0.5) / (d.w / 2 + 6)) ** 2 + ((y - 8) / 17) ** 2 <= 1 : true; if (arch) p.set(d.x + x, d.y + y, ramp('#b0a090')[(x + y * 2) % 8 === 0 ? 0 : (x * 3 + y) % 11 < 3 ? 3 : 2]); }
  p.rect(d.x - 8, d.y + d.h, d.w + 16, 4, ramp('#a89a8c')[3]); p.rect(d.x - 8, d.y + d.h + 3, d.w + 16, 2, ramp('#a89a8c')[0]);
  WINS.forEach((w) => pane(p, w)); for (const w of WINS.slice(0, 2)) { p.rect(w.x - 5, w.y + w.h + 3, w.w + 10, 2, ramp('#7a5030')[3]); const r = dice(w.x); for (let x = w.x - 3; x < w.x + w.w + 3; x += 3) { p.ball(x, w.y + w.h + 2 - r() * 2, 2, 2, ramp('#5c7a40')); if (r() > 0.4) p.rect(x, w.y + w.h + 1 - r() * 2, 2, 2, ramp(r() > 0.5 ? '#d85c4c' : '#e8c060')[3]); } }
  // Shutters of the upper windows
  for (const w of WINS.slice(2, 6)) for (const x of [w.x - 9, w.x + w.w + 3]) { p.body(x, w.y - 1, 6, w.h + 2, ramp('#4c6a68')); for (let y = 2; y < w.h; y += 4) p.rect(x + 1, w.y + y, 4, 1, ramp('#4c6a68')[0]); }
  // Lamps beside the door
  for (const [x, y] of LAMPS) { p.rect(x - 1, y - 8, 3, 2, hex('#2c2028')); p.rect(x - 3, y - 6, 7, 1, hex('#2c2028')); p.rect(x - 2, y - 5, 5, 7, hex('#ffd880')); p.rect(x - 3, y - 5, 1, 7, hex('#2c2028')); p.rect(x + 3, y - 5, 1, 7, hex('#2c2028')); p.rect(x - 3, y + 2, 7, 1, hex('#2c2028')); }
  // Barrels, a bench and a box with apples
  const barrel = (x: number, y: number) => { const w = ramp('#8a5a34'); for (let j = 0; j < 22; j++) { const k = Math.round(8 + Math.sin((j / 21) * Math.PI) * 2); p.fill(x - k, y - 22 + j, k * 2, 1, (i) => (j === 4 || j === 16 ? ramp('#6a6470')[i < x - 3 ? 3 : 1] : w[(i - x + 20) % 5 === 0 ? 0 : i < x - k * 0.4 ? 3 : i > x + k * 0.4 ? 1 : 2])); } p.ball(x, y - 22, 8, 2, w, 3); };
  barrel(306, 190); barrel(325, 192); barrel(315, 199); p.rect(108, 180, 40, 3, ramp('#8a5a34')[3]); p.rect(108, 183, 40, 1, ramp('#8a5a34')[0]); for (const x of [112, 141]) p.rect(x, 184, 4, 8, ramp('#8a5a34')[1]);
  boards(p, 66, 182, 24, 14, '#9a6c40', 5, 'x', 'box'); for (let i = 0; i < 8; i++) p.ball(69 + i * 2.6, 181 - (i % 2) * 2, 2.2, 2.2, ramp(i % 3 ? '#c8443c' : '#8ca840'), 3);
  const shine = Array<boolean>(SW * SH).fill(false), on = (x: number, y: number, w: number, h: number) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) shine[j * SW + i] = true; };
  WINS.forEach((w) => on(w.x, w.y, w.w, w.h)); LAMPS.forEach(([x, y]) => on(x - 2, y - 5, 5, 7)); return { p, shine };
}
const sign = (): Pic => {
  const p = new Pic(30, 34), w = ramp('#8a5a34'), g = ramp('#e8c070'); for (const x of [6, 22]) p.rect(x, 0, 1, 6, hex('#2c2028')); p.fill(1, 6, 28, 25, (x, y) => (x < 3 || x > 26 || y < 8 || y > 28 ? w[x < 3 || y < 8 ? 3 : 1] : ramp('#4a3048')[(x + y) % 9 ? 2 : 1]));
  // The mug with a die
  p.body(9, 15, 9, 11, g); p.rect(9, 17, 9, 1, g[0]); p.rect(9, 23, 9, 1, g[0]); p.rect(19, 17, 2, 1, g[2]); p.rect(21, 18, 1, 5, g[2]); p.rect(19, 23, 2, 1, g[2]); p.rect(8, 13, 11, 3, hex('#fff4d8')); p.rect(8, 16, 2, 2, hex('#fff4d8')); p.ball(13, 11, 3, 2.6, ramp('#c85c4c'), 3); return p;
};

interface Set { sky: HTMLCanvasElement; house: HTMLCanvasElement[]; clouds: HTMLCanvasElement; sign: HTMLCanvasElement }
let made: Set | undefined;
function build(): Set {
  const { p, shine } = house(), clouds = new Pic(SW, 70), rnd = dice('clouds');
  for (let i = 0; i < 6; i++) { const x = rnd() * SW, y = 14 + rnd() * 42, n = 4 + rnd() * 5; for (let k = 0; k < n; k++) { const cx = x + k * 9, cy = y + Math.sin(k) * 1.5; for (let yy = -4; yy <= 2; yy++) for (let xx = -10; xx <= 10; xx++) if ((xx / 10) ** 2 + (yy / (3 + (k % 3))) ** 2 <= 1) clouds.set((Math.round(cx + xx) + SW) % SW, cy + yy, yy > 0 ? hex('#b0687a') : yy < -2 ? hex('#6c5078') : hex('#8a5c7c')); } }
  const level = (k: number): Light[] => [...LAMPS.map(([x, y]) => ({ x, y, r: 74, c: WARM, k: 1.15 * k })), { x: 193, y: 206, r: 90, c: WARM, k: 0.75 * k, wide: 1.8 }, ...WINS.slice(0, 2).map((w) => ({ x: w.x + w.w / 2, y: w.y + w.h + 14, r: 48, c: WARM, k: 0.7 * k, wide: 1.3 })), ...WINS.slice(2).map((w) => ({ x: w.x + w.w / 2, y: w.y + 14, r: 26, c: WARM, k: 0.55 * k }))];
  return made = { sky: sky().canvas(), clouds: clouds.canvas(), sign: sign().lit(MOON, [{ x: 0, y: 16, r: 60, c: WARM, k: 0.8 }]).canvas(), house: [0.92, 1, 1.07].map((k) => p.lit(MOON, level(k), (x, y) => shine[y * SW + x]).canvas()) };
}

/** Draws the street. "t" is the time in seconds, and "open" is how far the door is open, from 0 to 1. */
export function drawStreet(g: CanvasRenderingContext2D, t: number, open: number, hover: boolean, lit = 0) {
  const m = made ?? build(), flick = [1, 1, 0, 1, 2, 1, 2, 1][Math.floor(t * 5) % 8], css = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
  g.drawImage(m.sky, 0, 0); const cx = Math.floor(t * 2) % SW; g.drawImage(m.clouds, cx, 0); g.drawImage(m.clouds, cx - SW, 0);
  const tw = dice(Math.floor(t * 1.5)); for (let i = 0; i < 3; i++) { const x = Math.floor(tw() * SW), y = Math.floor(tw() * 40); g.fillStyle = '#fff4d8'; g.fillRect(x, y, 1, 1); }
  // Smoke
  for (let i = 0; i < 9; i++) { const q = ((t * 0.09 + i / 9) % 1), y = 12 - q * 46, x = 256 + Math.sin(q * 5 + i) * 4 + q * 26, r = 2 + q * 7; g.fillStyle = `rgba(196,164,170,${(0.42 * (1 - q)).toFixed(2)})`; for (let k = -Math.floor(r); k <= r; k++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - k * k))); g.fillRect(Math.round(x) - w, Math.round(y) + k, w * 2 + 1, 1); } }
  g.drawImage(m.house[flick], 0, 0);
  // People move behind the windows
  for (const [w, sp, o] of [[WINS[0], 2.2, 0], [WINS[1], -1.6, 9], [WINS[1], 2.9, 30], [WINS[4], 0.8, 3]] as [Win, number, number][]) { const span = w.w + 40, x = w.x - 10 + ((((t * sp + o) % span) + span) % span); g.fillStyle = 'rgba(92,44,30,.75)'; for (let i = -5; i <= 5; i++) for (let j = 0; j < 14; j++) { const px = Math.round(x) + i, py = w.y + w.h - 1 - j; if (px < w.x || px >= w.x + w.w || (j > 8 ? Math.hypot(i, j - 11) > 3 : Math.abs(i) > 5 - (j > 6 ? 1 : 0))) continue; g.fillRect(px, py, 1, 1); } }
  // The door: warm light behind it, and a leaf that becomes narrow when it opens
  const d = DOOR, arch = (x: number, y: number) => y >= 8 || ((x - d.w / 2 + 0.5) / (d.w / 2)) ** 2 + ((y - 8) / 9) ** 2 <= 1, leaf = Math.round(d.w * (1 - open * 0.82)), wood = ramp('#8a5230');
  for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { if (!arch(x, y)) continue; let c: RGB; if (x < leaf) { const u = (x / leaf) * d.w; c = Math.floor(u) % 8 === 0 ? wood[0] : (u * 3 + y * 2) % 13 < 2 ? wood[1] : wood[u < 16 ? 2 : 1]; if ((y > 11 && y < 15) || (y > 40 && y < 44)) c = u < 26 ? hex('#4a4450') : c; if (Math.hypot(u - 28, y - 29) < 2.2) c = hex('#f0c868'); c = mix(c, hex('#ffb060'), 0.16); if (hover && (x === 0 || x === leaf - 1 || y < 1)) c = hex('#ffe0a0'); } else c = mix(hex('#fff0b0'), hex('#e08838'), Math.floor((y / d.h + (dot(x, y) - 0.5) * 0.2) * 6) / 6); g.fillStyle = css(c); g.fillRect(d.x + x, d.y + y, 1, 1); }
  if (open > 0) { g.fillStyle = `rgba(255,196,110,${(0.32 * open).toFixed(2)})`; for (let y = 0; y < 34; y++) { const w = d.w * (0.5 + y * 0.03) * open; g.fillRect(Math.round(d.x + d.w - w), d.y + d.h + y, Math.round(w + y * 0.9 * open), 1); } }
  // The sign moves in the wind, on its iron arm
  g.fillStyle = '#2c2028'; g.fillRect(290, 98, 30, 2); for (let i = 0; i < 9; i++) g.fillRect(291 + i, 108 - i, 1, 1); const sway = Math.sin(t * 1.3) * 1.6; for (let y = 0; y < 34; y++) g.drawImage(m.sign, 0, y, 30, 1, 291 + Math.round((sway * y) / 30), 100 + y, 30, 1);
  // A cat on a barrel
  g.fillStyle = '#2a1e2c'; g.fillRect(303, 157, 7, 10); g.fillRect(302, 161, 9, 7); g.fillRect(302, 152, 7, 6); g.fillRect(302, 150, 2, 2); g.fillRect(307, 150, 2, 2); const tail = Math.round(Math.sin(t * 1.8) * 2); g.fillRect(311, 165, 4, 2); g.fillRect(314, 159, 2, 7); g.fillRect(314 + tail, 156, 2, 4); if (t % 5 > 0.25) { g.fillStyle = '#f0d060'; g.fillRect(303, 154, 1, 1); g.fillRect(306, 154, 1, 1); }
  // Leaves fall, and fireflies move over the grass
  for (let i = 0; i < 9; i++) { const q = (t * 0.07 + i * 0.137) % 1, x = (i % 2 ? 372 : 30) + Math.sin(t * 0.9 + i * 2) * 12 - q * 26 + i * 3; g.fillStyle = i % 3 ? '#c8803c' : '#a85a30'; g.fillRect(Math.round(x), Math.round(92 + q * 112), 2, 1 + (Math.floor(t * 3 + i) % 2)); }
  for (let i = 0; i < 10; i++) { const x = (i * 67) % 400, y = 176 + (i * 13) % 34, on = Math.sin(t * 1.4 + i * 2.1); if (on < 0) continue; g.fillStyle = `rgba(255,232,140,${on.toFixed(2)})`; g.fillRect(Math.round(x + Math.sin(t * 0.5 + i) * 9), Math.round(y + Math.cos(t * 0.6 + i * 3) * 5), 1, 1); }
  haloBox(g, { x: DOOR.x - 3, y: DOOR.y - 7, w: DOOR.w + 6, h: DOOR.h + 7 }, lit, '#ffc250', 'door');
}

/** Only the door with the sign above it, for the way back from a character sheet. */
export const FW = 84, FH = 72;
export function drawFront(g: CanvasRenderingContext2D, t: number, hover = false) {
  const all = front ??= Object.assign(document.createElement('canvas'), { width: SW, height: SH }), a = all.getContext('2d')!; drawStreet(a, t, hover ? 0.5 : 0, hover);
  g.drawImage(all, 162, 122, FW, FH, 0, 0, FW, FH); g.fillStyle = '#2c2028'; g.fillRect(54, 2, 30, 2); g.drawImage(made!.sign, 53, 4);
}
let front: HTMLCanvasElement | undefined;
