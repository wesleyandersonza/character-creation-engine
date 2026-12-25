/** One floor of the tavern: stairs up on the left, the bar, the fire, the door, stairs down on the right, and the tables in front. */
import { getDecor, type Decor } from './decor';
import { halo, haloBox } from './halo';
import { barkeep, FEET, MID, person, PH, PW, type Looks, type View } from './people';
import { beam, boards, dice, dot, hex, mix, Pic, ramp, stones, type Light, type RGB } from './px';

export const RW = 480, RH = 250;
/** The whole picture has the shape of a normal screen. TOP is the height of the ceiling above the room. */
export const TOP = 20, VH = RH + TOP;
/** The places that a person can choose, in pixels of the picture. */
export const SPOTS = {
  up: { x: 0, y: 36, w: 84, h: 78 }, down: { x: 402, y: 98, w: 76, h: 56 }, keep: { x: 134, y: 58, w: 46, h: 46 }, door: { x: 340, y: 58, w: 46, h: 86 }, board: { x: 404, y: 38, w: 68, h: 50 }, 
  /** The three things on the bar are the three ways to make a character. */
  dice: { x: 104, y: 90, w: 24, h: 20 }, story: { x: 143, y: 92, w: 30, h: 18 }, cards: { x: 182, y: 90, w: 22, h: 20 },
  /** The crystal ball with the codex. */
  ball: { x: 299, y: 150, w: 26, h: 28 }, book: { x: 326, y: 158, w: 24, h: 20 }, glass: { x: 351, y: 154, w: 20, h: 24 }, brass: { x: 372, y: 154, w: 24, h: 24 },
};
export type SpotId = keyof typeof SPOTS;
/** Where a new character stands at the bar, and where people go out. */
export const BAR = { x: 210, y: 152 }, OUT = { x: 363, y: 148 };
export interface Seat { x: number; y: number; view: 'front' | 'back'; main: boolean }
/** The chairs, in the order in which they fill up. The first seats look at the player. */
export const SEATS: Seat[] = [
  ...[150, 112, 188, 74, 226, 262, 38].map((x) => ({ x, y: 186, view: 'front' as const, main: true })), ...[131, 169, 93, 207, 245, 55].map((x) => ({ x, y: 224, view: 'back' as const, main: true })),
  // Backup characters stand at the bar.
  ...[176, 150, 124, 98].map((x) => ({ x, y: 152, view: 'front' as const, main: false })),
];
export const seatsFor = (main: boolean) => SEATS.map((s, i) => ({ ...s, i })).filter((s) => s.main === main);

/** The area of a person on a chair. */
export const seatBox = (i: number) => { const s = SEATS[i]; return !s.main ? { x: s.x - 13, y: s.y - 46, w: 26, h: 46 } : s.view === 'front' ? { x: s.x - 14, y: s.y - 46, w: 28, h: 38 } : { x: s.x - 14, y: s.y - 50, w: 28, h: 46 }; };

const FIRE = { x: 262, y: 92, w: 40, h: 42 }, FLOORY = 142;
const CANDLES: [number, number][] = [[176, 27], [190, 29], [204, 27], [96, 74], [218, 74]], TABLE: [number, number][] = [[100, 178], [206, 178]];

function back(hue: string, d: Decor): { p: Pic; shine: boolean[] } {
  const p = new Pic(RW, RH), shine = Array<boolean>(RW * RH).fill(false), glow = (x: number, y: number, c: RGB) => { p.set(x, y, c); if (x >= 0 && y >= 0 && x < RW && y < RH) shine[y * RW + x] = true; };
  // Wall and ceiling
  const rnd = dice('room'), dark = d.beam; d.wall(p, RW, FLOORY);
  p.fill(0, 0, RW, 12, () => ramp('#3c281e')[2]); beam(p, 0, 10, RW, 7, dark); for (const x of [84, 232, 326, 392]) { beam(p, x, 14, 8, 124, dark); for (let i = 0; i < 12; i++) { p.rect(x - 12 + i, 17 + 11 - i, 2, 3, ramp(dark)[2]); p.rect(x + 18 - i, 17 + 11 - i, 2, 3, ramp(dark)[1]); } } for (const x of [20, 60, 120, 160, 200, 262, 300, 350, 384, 420, 460]) beam(p, x, 0, 7, 11, '#4e3222');
  d.floor(p, RW, FLOORY, RH - FLOORY);
  // A carpet
  const rug = ramp(hue); for (let y = 158; y < 222; y++) { const a = 26 - Math.round((y - 158) * 0.25), b = 278 + Math.round((y - 158) * 0.25); for (let x = a; x < b; x++) { const e = Math.min(x - a, b - 1 - x, y - 158, 221 - y); p.set(x, y, e < 2 ? rug[1] : e < 4 ? ramp('#e0c078')[2] : e < 6 ? rug[1] : (Math.abs(((x + y) % 16) - 8) + Math.abs(((x - y + 400) % 16) - 8)) === 8 ? rug[3] : rug[2]); } }
  // The staircase goes up to the left
  p.fill(0, 17, 84, 121, (x, y) => (y < 17 + 0 ? undefined : ramp('#4a3430')[(x * 3 + y * 7) % 23 === 0 ? 1 : 2])); const step = ramp('#9a683e');
  p.fill(6, 22, 30, 34, (x, y) => { const q = Math.hypot(x - 21, y - 40) / 26; return mix(hex('#f0a850'), hex('#6a3c34'), Math.min(1, Math.floor((q + (dot(x, y) - 0.5) * 0.2) * 5) / 5)); }); for (let y = 22; y < 56; y++) for (let x = 6; x < 36; x++) shine[y * RW + x] = true; beam(p, 3, 19, 36, 3); beam(p, 36, 19, 3, 38);
  for (let i = 0; i < 9; i++) { const x = 70 - i * 8, y = 130 - i * 9; p.rect(0, y, x + 12, 3, step[3]); p.rect(0, y + 3, x + 12, 1, step[0]); p.fill(0, y + 4, x + 10, 5, (a) => step[a % 19 === 0 ? 0 : 1]); }
  for (let i = 0; i < 9; i++) { const x = 78 - i * 8, y = 130 - i * 9; p.rect(x, y - 21, 2, 22, step[2]); p.set(x, y - 21, step[4]); } for (let i = 0; i < 74; i++) p.rect(80 - i, 107 - Math.round(i * 1.125), 3, 3, i % 9 === 0 ? step[1] : step[3]); p.body(79, 100, 6, 40, step); p.ball(81.5, 98, 3.6, 3.6, step, 3);
  // The staircase on the right goes down through the floor
  const hole = ramp('#2a1c26'); p.fill(408, 126, 68, 32, (x, y) => hole[y < 130 ? 1 : (x + y) % 9 ? 0 : 1]); for (let i = 0; i < 5; i++) { const x = 412 + i * 12, y = 134 + i * 5; p.rect(x, y, 76 - i * 12 - 12, 3, step[4 - Math.min(3, i)]); p.rect(x, y + 3, 76 - i * 12 - 12, 2, step[0]); } p.rect(404, 156, 76, 4, step[3]); p.rect(404, 160, 76, 2, step[0]); p.body(404, 118, 6, 40, step); p.ball(406.5, 116, 3.6, 3.6, step, 3);
  for (let i = 0; i < 62; i++) p.rect(410 + i, 120 + Math.round(i * 0.42), 3, 3, step[i % 9 === 0 ? 1 : 3]); for (let i = 1; i < 7; i++) p.rect(410 + i * 10, 122 + Math.round(i * 4.2), 2, 34 - i * 4, step[2]);
  // Signs with an arrow show the way
  for (const [x, y, up] of [[62, 74, true], [414, 100, false]] as const) { p.body(x, y, 15, 13, ramp('#a87c48')); p.rect(x, y, 15, 1, ramp('#a87c48')[4]); for (let k = 0; k < 4; k++) p.rect(x + 7 - k, up ? y + 2 + k : y + 10 - k, k * 2 + 1, 1, hex('#3a2410')); p.rect(x + 6, up ? y + 6 : y + 2, 3, 5, hex('#3a2410')); }
  // The board with the news of the campaign
  boards(p, 406, 42, 64, 44, '#b08a58', 7, 'x', 'board'); for (const [x, y, w, h] of [[404, 40, 68, 3], [404, 85, 68, 3], [404, 40, 3, 48], [469, 40, 3, 48]]) beam(p, x, y, w, h, '#6a4530'); for (const [x, y, w, h, c] of [[411, 47, 17, 21, '#f0e4c8'], [432, 46, 20, 15, '#e8d4a8'], [434, 65, 14, 16, '#f0e4c8'], [453, 52, 13, 19, '#e0c8a0'], [413, 72, 15, 10, '#e8d4a8']] as const) { p.rect(x, y, w, h, hex(c)); p.rect(x, y + h, w, 1, ramp(c)[1]); p.set(x + Math.floor(w / 2), y + 1, hex('#c0442c')); for (let k = y + 4; k < y + h - 1; k += 3) p.rect(x + 2, k, w - 5 - (k % 2) * 2, 1, ramp(c)[0]); }
  // Shelves behind the bar
  boards(p, 96, 34, 122, 74, ({ harbour: '#48687c', crypt: '#403448', forest: '#5a5030', castle: '#4c3830' } as Record<string, string>)[d.id] ?? '#5c3a26', 6, 'y', 'shelf'); beam(p, 93, 30, 128, 5, '#7a5030'); for (const y of [54, 74]) { p.rect(96, y, 122, 3, ramp('#8a5a34')[3]); p.rect(96, y + 3, 122, 1, ramp('#8a5a34')[0]); }
  for (const y of [54, 74]) for (let x = 100; x < 214;) { const k = rnd(), c = ramp(['#5c8a5c', '#a8503c', '#c8963c', '#4c6c94', '#8a5a8c', '#b8b0a0'][Math.floor(rnd() * 6)]); if ((x > 142 && x < 172 && y === 74) || CANDLES.some(([cx, cy]) => cy === y && Math.abs(cx - x - 2) < 6)) { x += 4; continue; } if (k < 0.55) { const h = 9 + Math.floor(rnd() * 4); p.body(x, y - h, 5, h, c); p.rect(x + 1, y - h - 4, 3, 4, c[1]); p.rect(x + 1, y - h - 5, 3, 1, ramp('#c8a070')[2]); p.rect(x + 1, y - h + 3, 3, 3, hex('#e8dcc0')); x += 7; } else if (k < 0.8) { p.body(x, y - 8, 7, 8, ramp('#9aa0ac')); p.rect(x + 7, y - 6, 2, 1, ramp('#9aa0ac')[1]); p.rect(x + 8, y - 5, 1, 3, ramp('#9aa0ac')[1]); p.rect(x + 7, y - 2, 2, 1, ramp('#9aa0ac')[1]); x += 11; } else { p.ball(x + 4, y - 4, 4, 4, ramp('#a87848')); p.rect(x + 2, y - 9, 5, 2, ramp('#a87848')[1]); x += 10; } }
  for (const x of [101, 190]) { const w = ramp('#8a5a34'); p.ball(x + 12, 92, 12, 12, w); p.ball(x + 12, 92, 9.6, 9.6, ramp('#a06a3c')); for (let i = -8; i <= 8; i += 4) p.rect(x + 12 + i, 84, 1, 17, w[1]); p.rect(x + 11, 98, 3, 3, ramp('#d8a63c')[3]); }
  // The fire
  stones(p, 246, 78, 72, 60, d.stone, 11, 7, 'hearth'); stones(p, 256, 17, 52, 61, d.stone, 11, 7, 'flue'); beam(p, 241, 72, 82, 8, '#7a5030'); p.fill(FIRE.x, FIRE.y, FIRE.w, FIRE.h, (x, y) => (y > FIRE.y + 7 || ((x - FIRE.x - 19.5) / 20) ** 2 + ((y - FIRE.y - 8) / 9) ** 2 <= 1 ? hex('#2a1a1c') : undefined)); p.rect(242, 136, 80, 7, ramp('#8c7c76')[3]); p.rect(242, 142, 80, 2, ramp('#8c7c76')[0]);
  // The banner of this campaign
  p.rect(237, 26, 17, 2, ramp('#d8a63c')[2]); for (let y = 0; y < 34; y++) for (let x = 0; x < 13; x++) if (y < 28 || Math.abs(x - 6) > (y - 28) * 1.1 - 0.5) p.set(239 + x, 28 + y, x < 1 || x > 11 ? ramp('#e0c078')[2] : rug[x < 4 ? 3 : x > 8 ? 1 : 2]); p.ball(245, 42, 3.6, 3.6, ramp('#e0c078'), 3); p.ball(245, 42, 1.6, 1.6, rug, 1);
  // The door
  p.fill(342, 56, 44, 86, (x, y) => ((y > 66 || ((x - 363.5) / 22) ** 2 + ((y - 67) / 11) ** 2 <= 1) ? ramp('#5a3c28')[x < 346 ? 3 : x > 381 ? 1 : (x + y) % 7 ? 2 : 1] : undefined));
  // Window beside the door, with the evening outside
  // Chandelier
  p.rect(190, 0, 1, 18, hex('#2c2028')); p.rect(172, 31, 37, 2, ramp('#6a4a34')[2]); p.rect(172, 33, 37, 1, ramp('#6a4a34')[0]); p.line(190, 17, 173, 31, hex('#2c2028')); p.line(190, 17, 207, 31, hex('#2c2028'));
  for (const [x, y] of CANDLES) { p.rect(x - 1, y, 3, y < 40 ? 4 : 0, hex('#f0e4c8')); if (y > 40) p.rect(x - 1, y - 6, 3, 6, hex('#f0e4c8')); }
  // The bar in front
  d.extra(p, RW); boards(p, 90, 112, 134, 32, d.bar, 8, 'y', 'bar'); p.rect(86, 107, 142, 3, ramp('#b07a48')[4]); p.rect(86, 110, 142, 3, ramp('#b07a48')[2]); p.rect(86, 113, 142, 1, ramp('#b07a48')[0]); p.rect(88, 140, 138, 4, ramp('#5a3c28')[1]); for (const x of [90, 122, 155, 188, 220]) p.body(x, 114, 4, 27, ramp('#a06a3c'));
  void glow; return { p, shine };
}
/** The things on the bar: the crystal dice, a book of stories, a glass ball and the guest book. */
function things(): Pic {
  const p = new Pic(RW, RH), cup = ramp('#7a3c5c'), gem = (x: number, y: number, r: number, c: string, l: string, d: string) => { for (let j = -r; j <= r; j++) { const w = r - Math.max(0, Math.abs(j) - r * 0.45) * 1.3; for (let i = Math.ceil(-w); i <= w; i++) p.set(x + i, y + j, hex(j < -r * 0.3 ? (i < 0 ? l : c) : Math.abs(i) < w * 0.5 - j * 0.3 ? (i < 0 ? c : l) : d)); } p.set(x - Math.round(r * 0.4), y - Math.round(r * 0.6), hex('#ffffff')); };
  p.ball(116, 106, 12, 3, cup, 1); p.ball(116, 105, 10, 2, cup, 3); gem(113, 98, 7, '#6c70e8', '#a8c8f8', '#4c3c9c'); gem(123, 101, 4, '#c060d0', '#f0c0f4', '#7c3c94'); gem(123, 93, 3, '#48c0d0', '#c0f4f8', '#2c7c94');
  const a = ramp('#7a3440'), page = hex('#f4ead0'); p.rect(144, 104, 28, 3, a[1]); p.rect(146, 101, 12, 4, page); p.rect(158, 101, 12, 4, ramp('#f4ead0')[2]); p.rect(146, 100, 11, 1, hex('#fff8e4')); p.rect(159, 100, 11, 1, hex('#fff8e4')); p.rect(157, 100, 2, 6, a[2]); for (const x of [148, 161]) { p.rect(x, 102, 7, 1, hex('#a08c70')); p.rect(x, 104, 6, 1, hex('#a08c70')); } p.rect(164, 104, 2, 5, ramp('#c0442c')[2]);
  // Three cards, in a fan
  for (const [x, y, k, c] of [[183, 97, -0.35, '#e8dcc0'], [189, 94, 0, '#f4ead0'], [195, 96, 0.35, '#e8dcc0']] as const) for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) p.set(Math.round(x + i - (j - 11) * k), y + j, i === 0 || i === 7 || j === 0 ? ramp(c)[1] : hex(c)); p.ball(193, 100, 2, 2.6, ramp('#8a4ca0')); p.rect(186, 101, 2, 3, ramp('#c0442c')[2]); p.rect(197, 101, 2, 3, ramp('#3c6c98')[2]);
  return p.edge(hex('#241528'));
}
/** Everything in front of the people who sit behind the tables. */
function tables(d: Decor): Pic {
  const p = new Pic(RW, RH), top = ramp(d.table), leg = ramp('#7a5030');
  const table = (x: number, w: number) => { boards(p, x, 177, w, 15, d.table, 5, 'x', `table${x}`); p.rect(x, 176, w, 1, top[4]); p.rect(x - 1, 191, w + 2, 4, top[1]); p.rect(x - 1, 191, w + 2, 1, top[3]); p.rect(x - 1, 195, w + 2, 1, leg[0]); };
  table(22, 256); for (const x of [32, 146, 258]) { p.body(x, 196, 9, 20, leg); p.rect(x - 3, 214, 15, 3, leg[1]); }
  const plate = (x: number, y: number, k: number) => { p.ball(x, y, 7, 2.6, ramp('#c8c0b4'), 3); if (k === 0) { p.ball(x, y - 2, 4, 3, ramp('#a8582c'), 2); p.rect(x + 3, y - 4, 4, 1, hex('#f0e4c8')); } else if (k === 1) { p.ball(x - 2, y - 1, 3, 2, ramp('#e0b050')); p.ball(x + 3, y - 1, 2, 2, ramp('#c8443c')); } else p.ball(x, y - 2, 5, 2.6, ramp('#d8a060')); }, mugs = (x: number, y: number) => { p.body(x, y - 7, 5, 7, ramp('#a8783c')); p.rect(x, y - 8, 5, 2, hex('#f4ead8')); p.rect(x + 5, y - 5, 1, 3, ramp('#a8783c')[1]); };
  [[56, 186, 2], [131, 187, 0], [169, 186, 1], [245, 187, 2]].forEach(([x, y, k]) => plate(x, y, k)); [[78, 188], [116, 185], [186, 189], [226, 186], [268, 188]].forEach(([x, y]) => mugs(x, y));
  for (const [x, y] of TABLE) { p.rect(x - 1, y, 3, 7, hex('#f0e4c8')); p.rect(x - 3, y + 7, 7, 1, ramp('#d8a63c')[2]); }
  p.fill(144, 182, 13, 7, (x, y) => (y === 182 || y === 188 ? hex('#c8a870') : (x + y) % 5 === 0 ? hex('#a88450') : hex('#ecd8a8')));
  return p;
}
const doorLeaf = (color: string): Pic => { const p = new Pic(36, 76), w = ramp(color); p.fill(0, 0, 36, 76, (x, y) => (y > 8 || ((x - 17.5) / 18.4) ** 2 + ((y - 9) / 9.6) ** 2 <= 1 ? (x % 9 === 0 ? w[0] : (x * 3 + y * 2) % 13 < 2 ? w[1] : w[x < 18 ? 3 : 2]) : undefined)); for (const y of [16, 56]) p.rect(0, y, 28, 4, hex('#4a4450')); p.ball(30, 40, 2.4, 2.4, ramp('#e0b050'), 3); return p; };
const chair = (): Pic => { const p = new Pic(24, 40), w = ramp('#8a5a34'); for (const x of [2, 19]) p.body(x, 0, 3, 38, w); for (const y of [3, 9, 15]) { p.rect(4, y, 16, 3, w[3]); p.rect(4, y + 3, 16, 1, w[0]); } p.rect(2, 22, 20, 3, w[3]); p.rect(2, 25, 20, 1, w[0]); return p.edge(hex('#241528')); };

const lights = (k: number, WARM: RGB): Light[] => [{ x: 440, y: 60, r: 90, c: WARM, k: 0.6 }, { x: 282, y: 124, r: 130, c: WARM, k: 1.0 * k, wide: 1.3 }, { x: 190, y: 30, r: 130, c: WARM, k: 0.86, wide: 1.5 }, ...CANDLES.slice(3).map(([x, y]) => ({ x, y: y - 6, r: 34, c: WARM, k: 0.6 * k })), ...TABLE.map(([x, y]) => ({ x, y, r: 64, c: WARM, k: 0.72 * k, wide: 1.4 })), { x: 20, y: 44, r: 60, c: WARM, k: 0.6 }];
interface Made { back: HTMLCanvasElement[]; tables: HTMLCanvasElement; leaf: HTMLCanvasElement; chair: HTMLCanvasElement; things: HTMLCanvasElement; shelf: HTMLCanvasElement }
const rooms = new Map<string, Made>(), HUES = ['#94383c', '#3c5c8c', '#4a7048', '#8a5c28', '#6c4a80', '#2f7074'];
/** The colour of a floor: the carpet and the banner. The ground floor is always red. */
export const hueOf = (floor: string) => (floor === 'ground' ? HUES[0] : HUES[1 + Math.floor(dice(floor)() * (HUES.length - 1))]);
function room(hue: string, d: Decor): Made {
  const id = `${hue}|${d.id}`, old = rooms.get(id); if (old) return old; if (rooms.size > 14) rooms.clear();
  const { p, shine } = back(hue, d), keep = (x: number, y: number) => shine[y * RW + x], l = lights(1, d.light);
  const m = { back: [0.86, 1, 1.1].map((k) => p.lit(d.base, lights(k, d.light), keep).canvas()), tables: tables(d).lit(d.base, l).canvas(), leaf: doorLeaf(d.wood).lit(d.base, [{ x: 0, y: 40, r: 90, c: d.light, k: 0.7 }]).canvas(), chair: chair().lit([0.72, 0.6, 0.6], []).canvas(), shelf: shelf(d).lit([d.base[0] + 0.2, d.base[1] + 0.18, d.base[2] + 0.08], l).canvas(), things: things().lit([d.base[0] + 0.3, d.base[1] + 0.26, d.base[2] + 0.12], l.map((q) => ({ ...q, k: q.k * 0.7 }))).canvas() };
  rooms.set(id, m); return m;
}
const lit = new Map<string, HTMLCanvasElement>();
/** A person in the light of the room. The light depends on the place, in steps of 40 pixels. */
function figure(h: Looks | null, view: View, step: number, sit: boolean, x: number, y: number, flip: boolean, d: Decor, who = 0, blink = 0): HTMLCanvasElement {
  const zone = Math.round(x / 40) * 40, key = `${h ? `${h.id}|${h.race}|${h.cls}` : `keep${who}`}|${d.id}|${view}|${step}|${sit}|${zone}|${Math.round(y / 30)}|${flip}|${blink}`, old = lit.get(key); if (old) return old;
  const src = h ? person(h, view, step, sit) : barkeep(blink, who), p = flip ? new Pic(PW, PH).add(src, 0, 0, true) : src, c = p.lit([0.74, 0.62, 0.64], lights(1, d.light).map((l) => ({ ...l, k: l.k * 0.72 })), undefined, zone - MID, Math.round(y / 30) * 30 - FEET).canvas();
  if (lit.size > 900) lit.clear(); lit.set(key, c); return c;
}

export interface Actor { h: Looks; x: number; y: number; view: View; step?: number; flip?: boolean }
export interface RoomState { hue: string; seated: { h: Looks; seat: number }[]; actors: Actor[]; decor: string; /** Which barkeep works here. */ who: number; door: number; /** The hourglass runs while there is something to undo. */ time?: boolean; /** The light behind a person or a thing, by its name, from 0 to 1. */ lit?: Record<string, number> }
const flame = (g: CanvasRenderingContext2D, x: number, y: number, t: number, i: number, [a, b, c]: string[]) => { const s = Math.floor(t * 7 + i * 1.7) % 4; g.fillStyle = b; g.fillRect(x, y - 3, 1, 3); g.fillRect(x - (s === 1 ? 1 : 0), y - 2, 2, 2); g.fillStyle = a; g.fillRect(x, y - 1, 1, 1); if (s !== 2) { g.fillStyle = c; g.fillRect(x + (s === 3 ? 1 : 0), y - 4 - (s === 0 ? 1 : 0), 1, 1); } };
export function drawRoom(g: CanvasRenderingContext2D, t: number, s: RoomState) {
  const d = getDecor(s.decor), m = room(s.hue, d), [f0, f1, f2, f3] = d.flame, wall = m.back[[1, 1, 2, 1, 0, 1, 2, 1, 1, 0][Math.floor(t * 6) % 10]];
  g.save(); g.translate(0, TOP); for (const y of [-24, -16, -8]) g.drawImage(wall, 0, 0, RW, 8, 0, y, RW, 8); g.drawImage(wall, 0, 0);
  // Fire
  for (let x = 0; x < FIRE.w - 8; x++) { const e = 1 - Math.abs(x - 16) / 17, h = Math.max(0, e * 20 + Math.sin(t * 9 + x * 0.7) * 4 + Math.sin(t * 14 + x * 1.9) * 3 - 2); for (let y = 0; y < h; y++) { const q = y / h; g.fillStyle = q < 0.3 ? f0 : q < 0.55 ? f1 : q < 0.8 ? f2 : f3; g.fillRect(FIRE.x + 4 + x, FIRE.y + FIRE.h - 5 - y, 1, 1); } } g.fillStyle = '#5a3428'; g.fillRect(FIRE.x + 6, FIRE.y + FIRE.h - 5, 28, 4); g.fillStyle = '#8c5030'; g.fillRect(FIRE.x + 6, FIRE.y + FIRE.h - 5, 28, 1);
  for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; g.fillStyle = f1; g.fillRect(Math.round(FIRE.x + 12 + i * 5 + Math.sin(t * 3 + i) * 2), Math.round(FIRE.y + 30 - q * 24), 1, 1); }
  CANDLES.forEach(([x, y], i) => flame(g, x, y > 40 ? y - 6 : y, t, i, d.flame));
  // The door, and the evening behind it
  const wide = Math.round(36 * (1 - s.door * 0.8)); if (s.door > 0) { for (let y = 0; y < 76; y++) { g.fillStyle = y < 26 ? '#4a3a66' : y < 44 ? '#8a5470' : y < 54 ? '#d08060' : '#54385a'; const inside = y > 8 ? 36 : Math.round(36 * Math.sqrt(Math.max(0, 1 - ((y - 9) / 9.6) ** 2))); g.fillRect(346 + Math.round((36 - inside) / 2), 66 + y, inside, 1); } }
  const on = (id: string) => s.lit?.[id] ?? 0, light = f1, around = (id: 'dice' | 'story' | 'cards', c: HTMLCanvasElement) => halo(g, c, SPOTS[id], SPOTS[id], on(id), light);
  haloBox(g, { x: 346, y: 66, w: 36, h: 76 }, on('door'), light, 'door'); haloBox(g, { x: 404, y: 40, w: 68, h: 48 }, on('board'), light); haloBox(g, { x: 6, y: 22, w: 30, h: 34 }, on('up'), light); haloBox(g, { x: 410, y: 128, w: 66, h: 28 }, on('down'), light);
  leaf(g, m, wide, s.door);
  // The barkeep stands behind the bar
  const f = Math.floor(t * 4) % 4 + (t % 4.2 < 0.16 ? 8 : 0); const keep = figure(null, 'front', 0, false, 157, 118, false, d, s.who, f); halo(g, keep, { x: 0, y: 0, w: PW, h: 47 }, { x: 157 - MID, y: 61 }, on('keep'), light); g.drawImage(keep, 0, 0, PW, 47, 157 - MID, 61, PW, 47); for (const id of ['dice', 'story', 'cards'] as const) around(id, m.things); g.drawImage(m.things, 0, 0);
  const bob = (i: number) => (Math.sin(t * 1.5 + i * 2.3) > 0.55 ? 1 : 0), at = new Map(s.seated.map((q) => [q.seat, q.h]));
  const walkers = [...s.actors].sort((a, b) => a.y - b.y), draw = (a: Actor) => { g.fillStyle = 'rgba(30,16,30,.35)'; g.fillRect(Math.round(a.x) - 9, Math.round(a.y) - 1, 18, 2); const c = figure(a.h, a.view, a.step ?? 0, false, a.x, a.y, !!a.flip, d); halo(g, c, { x: 0, y: 0, w: c.width, h: c.height }, { x: Math.round(a.x) - MID, y: Math.round(a.y) - FEET - 1 }, on(a.h.id), light); g.drawImage(c, Math.round(a.x) - MID, Math.round(a.y) - FEET - 1); };
  [...s.seated.filter((q) => !SEATS[q.seat].main).map((q): Actor => ({ h: q.h, x: SEATS[q.seat].x, y: SEATS[q.seat].y, view: 'front' })), ...walkers.filter((a) => a.y < 176)].forEach(draw); for (const id of ['book', 'glass', 'brass'] as const) halo(g, m.shelf, { ...SPOTS[id], h: 176 - SPOTS[id].y }, SPOTS[id], on(id), light); g.drawImage(m.shelf, 0, 0); haloBox(g, { x: 301, y: 153, w: 23, h: 23 }, on('ball'), '#7cffa8', 'ball'); ball(g, t, s.time);
  SEATS.forEach((q, i) => { if (q.view !== 'front' || !q.main) return; const h = at.get(i); if (!h) { g.drawImage(m.chair, q.x - 12, q.y - 27); return; } g.drawImage(m.chair, q.x - 12, q.y - 27); const c = figure(h, 'front', 0, true, q.x, q.y, false, d); const lift = small(h) ? 0 : 8; halo(g, c, { x: 0, y: 0, w: c.width, h: c.height }, { x: q.x - MID, y: q.y - FEET + lift - bob(i) }, on(h.id), light); g.drawImage(c, q.x - MID, q.y - FEET + lift - bob(i)); });
  g.drawImage(m.tables, 0, 0); TABLE.forEach(([x, y], i) => flame(g, x, y, t, i + 5, d.flame));
  SEATS.forEach((q, i) => { if (q.view !== 'back') return; const h = at.get(i); if (h) { const c = figure(h, 'back', 0, true, q.x, q.y - 20, false, d); halo(g, c, { x: 0, y: 0, w: c.width, h: c.height }, { x: q.x - MID, y: q.y - FEET + (small(h) ? -7 : -1) - bob(i) }, on(h.id), light); g.drawImage(c, q.x - MID, q.y - FEET + (small(h) ? -7 : -1) - bob(i)); } g.drawImage(m.chair, q.x - 12, q.y - 17); });
  walkers.filter((a) => a.y >= 176).forEach(draw);
  // Dust in the light
  for (let i = 0; i < 12; i++) { const x = (i * 61 + t * 3) % RW, y = 30 + ((i * 37 + Math.sin(t * 0.4 + i) * 10) % 110); g.fillStyle = `rgba(255,226,160,${(0.18 + 0.16 * Math.sin(t + i)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  g.restore();
}
const small = (h: Looks) => /^(dwarf|halfling|gnome)/.test(h.race);
function leaf(g: CanvasRenderingContext2D, m: Made, wide: number, open: number) { g.drawImage(m.leaf, 0, 0, 36, 76, 346, 66, wide, 76); if (open > 0) { g.fillStyle = 'rgba(30,16,30,.35)'; g.fillRect(346, 74, wide, 68); } }

/** A low bookcase on the right, with everything on it that belongs to the app: the codex, the guest book, the hourglass and the brass clockwork. */
function shelf(d: Decor): Pic {
  const p = new Pic(RW, RH), w = ramp(d.wood), rnd = dice('books'), C = ['#94383c', '#3c5c8c', '#4a7048', '#8a5c28', '#6c4a80', '#2f7074', '#c8a45c', '#5a4a44'];
  p.fill(300, 182, 96, 52, (x, y) => ramp('#2c1c24')[(x + y) % 11 === 0 ? 2 : 1]); for (const top of [184, 209]) { let x = 304; while (x < 389) { const wide = 3 + Math.floor(rnd() * 4), h = 14 + Math.floor(rnd() * 6), c = ramp(C[Math.floor(rnd() * C.length)]), y = top + 21 - h; if (rnd() > 0.1) { p.body(x, y, wide, h, c); p.rect(x, y + 3, wide, 1, ramp('#d8b04c')[3]); if (wide > 4) p.rect(x + 1, y + 8, wide - 2, 1, c[4]); } x += wide + (rnd() > 0.8 ? 2 : 0); } }
  p.rect(300, 205, 96, 3, w[3]); p.rect(300, 208, 96, 1, w[0]); for (const x of [298, 393]) p.body(x, 180, 5, 58, w); p.rect(295, 176, 106, 4, w[4]); p.rect(295, 180, 106, 2, w[1]); p.rect(300, 230, 96, 4, w[2]); p.rect(300, 234, 96, 1, w[0]);
  // The guest book with a pen
  const g = ramp('#3c6c58'), page = hex('#f4ead0'); p.body(328, 166, 19, 10, g); p.rect(329, 173, 17, 2, page); p.rect(328, 175, 19, 1, g[0]); p.rect(334, 168, 7, 4, ramp('#d8b04c')[3]); p.line(343, 166, 348, 157, hex('#f4ead8')); p.line(344, 166, 349, 158, ramp('#c8b898')[1]);
  // The frame of the hourglass
  const m = ramp('#c89c3c'); for (const y of [156, 173]) p.body(354, y, 14, 3, m); for (const x of [354, 366]) p.rect(x, 159, 2, 14, m[x < 360 ? 3 : 1]); for (let y = 0; y < 14; y++) { const k = Math.max(1, Math.round(Math.abs(y - 6.5) * 0.7)); p.rect(361 - k, 159 + y, k * 2, 1, ramp('#a8c8d0')[2]); }
  // Clockwork
  const cog = (x: number, y: number, q: number, c: string) => { const r = ramp(c); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.rect(Math.round(x + Math.cos(a) * q - 1), Math.round(y + Math.sin(a) * q - 1), 3, 3, r[i > 4 ? 3 : 2]); } p.ball(x, y, q - 0.6, q - 0.6, r, 3); p.ball(x, y, 1.6, 1.6, ramp('#3a2430')); }; cog(380, 166, 7.4, '#c89c3c'); cog(390, 160, 4.6, '#a8703c'); p.rect(374, 173, 20, 3, ramp('#6a4a34')[3]); return p.edge(hex('#1c1024'));
}
/** The crystal ball. Green light moves inside it and falls on the bookcase. */
function ball(g: CanvasRenderingContext2D, t: number, time?: boolean) {
  const X = 312, Y = 164, m = ramp('#b08a4c');
  const glow = 0.5 + 0.5 * Math.sin(t * 1.6); g.globalCompositeOperation = 'lighter'; for (const [k, a] of [[34, 0.07], [25, 0.1], [17, 0.16]]) { g.fillStyle = `rgba(70,255,140,${(a * (0.7 + glow * 0.5)).toFixed(3)})`; for (let y = -k; y <= k; y += 2) { const x = Math.round(Math.sqrt(k * k - y * y) / 2) * 2; g.fillRect(X - x, Y + y, x * 2, 2); } } g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgb(${m[i === 0 ? 4 : i === 1 ? 2 : 1].join()})`; g.fillRect(X - 7 - i, Y + 9 + i, 15 + i * 2, 1); } const C = ['#06281f', '#0c4a36', '#158056', '#35c878', '#9cf8a8', '#e8ffe0'];
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const q = Math.hypot(x, y); if (q > 11.3) continue; const a = Math.atan2(y, x), v = Math.sin(a * 3 + q * 0.7 - t * 2.2) + Math.sin(a * 2 - q * 0.5 + t * 1.3) * 0.7 + (6 - q) * 0.16 + glow * 0.5 + (dot(x + 16, y + 16) - 0.5) * 0.9; g.fillStyle = q > 10.3 ? C[3] : C[Math.max(0, Math.min(5, Math.round(1.7 + v)))]; g.fillRect(X + x, Y + y, 1, 1); }
  if (time) { const q = (t * 0.05) % 1; g.fillStyle = '#f0c868'; g.fillRect(360, 163, 2, 5); g.fillRect(358 + Math.round(q), 171 - Math.round(q * 2), 6, 2 + Math.round(q * 2)); g.fillRect(361, 165 + (Math.floor(t * 6) % 6), 1, 2); }
  g.fillStyle = '#ffffff'; g.fillRect(X - 6, Y - 7, 3, 2); g.fillRect(X - 7, Y - 5, 1, 2);
  for (let i = 0; i < 6; i++) { const q = (t * 0.35 + i / 6) % 1; g.fillStyle = q < 0.5 ? '#9cf8a8' : '#35c878'; g.fillRect(Math.round(X + Math.sin(i * 2.4 + t * 0.8) * (8 + q * 8)), Math.round(Y - 8 - q * 26), 1, 1); }
}
