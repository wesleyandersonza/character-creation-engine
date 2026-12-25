/** One floor of the tavern: the staircase on the left, the bar, the fire, the door on the right and the long table in front. */
import { barkeep, FEET, MID, person, PH, PW, type Looks, type View } from './people';
import { beam, boards, dice, dot, hex, mix, Pic, ramp, stones, type Light, type RGB } from './px';

export const RW = 400, RH = 225;
/** The places that a person can choose, in pixels of the picture. */
export const SPOTS = { stairs: { x: 0, y: 40, w: 84, h: 106 }, keep: { x: 94, y: 48, w: 126, h: 92 }, door: { x: 340, y: 58, w: 46, h: 88 } };
/** Where a new character stands at the bar, and where people go out. */
export const BAR = { x: 196, y: 152 }, OUT = { x: 363, y: 148 };
export interface Seat { x: number; y: number; view: 'front' | 'back'; main: boolean }
/** The chairs, in the order in which they fill up. The first seats look at the player. */
export const SEATS: Seat[] = [
  ...[150, 112, 188, 74, 226, 262, 38].map((x) => ({ x, y: 186, view: 'front' as const, main: true })), ...[131, 169, 93, 207, 245, 55].map((x) => ({ x, y: 224, view: 'back' as const, main: true })),
  ...[340, 366, 316].map((x) => ({ x, y: 184, view: 'front' as const, main: false })), ...[328, 354].map((x) => ({ x, y: 220, view: 'back' as const, main: false })),
];
export const seatsFor = (main: boolean) => SEATS.map((s, i) => ({ ...s, i })).filter((s) => s.main === main);

/** The area of a person on a chair. */
export const seatBox = (i: number) => { const s = SEATS[i]; return s.view === 'front' ? { x: s.x - 14, y: s.y - 46, w: 28, h: 38 } : { x: s.x - 14, y: s.y - 50, w: 28, h: 46 }; };

const FIRE = { x: 262, y: 92, w: 40, h: 42 }, WARM: RGB = [1.05, 0.62, 0.16], BASE: RGB = [0.44, 0.38, 0.52], FLOORY = 142;
const CANDLES: [number, number][] = [[176, 27], [190, 29], [204, 27], [96, 74], [218, 74]], TABLE: [number, number][] = [[100, 178], [206, 178], [341, 180]];

function back(hue: string): { p: Pic; shine: boolean[] } {
  const p = new Pic(RW, RH), shine = Array<boolean>(RW * RH).fill(false), glow = (x: number, y: number, c: RGB) => { p.set(x, y, c); if (x >= 0 && y >= 0 && x < RW && y < RH) shine[y * RW + x] = true; };
  // Wall and ceiling
  const plaster = ramp('#c8a87c'), rnd = dice('room'); p.fill(0, 0, RW, FLOORY, (x, y) => plaster[(x * 5 + y * 11) % 37 === 0 ? 1 : 2]); for (let i = 0; i < 90; i++) p.rect(rnd() * RW, 20 + rnd() * 80, 2 + rnd() * 6, 1, plaster[rnd() > 0.5 ? 3 : 1]);
  boards(p, 0, 104, RW, 38, '#7c5234', 9, 'y', 'panel'); beam(p, 0, 101, RW, 4, '#6a4530'); beam(p, 0, 138, RW, 4, '#54361f');
  p.fill(0, 0, RW, 12, () => ramp('#3c281e')[2]); beam(p, 0, 10, RW, 7, '#5a3a26'); for (const x of [84, 232, 326]) { beam(p, x, 14, 8, 124, '#5f3e28'); for (let i = 0; i < 12; i++) { p.rect(x - 12 + i, 17 + 11 - i, 2, 3, ramp('#5f3e28')[2]); p.rect(x + 18 - i, 17 + 11 - i, 2, 3, ramp('#5f3e28')[1]); } } for (const x of [20, 60, 120, 160, 200, 262, 300, 350, 384]) beam(p, x, 0, 7, 11, '#4e3222');
  boards(p, 0, FLOORY, RW, RH - FLOORY, '#8c5c38', 9, 'x', 'floor');
  // A carpet
  const rug = ramp(hue); for (let y = 158; y < 222; y++) { const a = 26 - Math.round((y - 158) * 0.25), b = 278 + Math.round((y - 158) * 0.25); for (let x = a; x < b; x++) { const e = Math.min(x - a, b - 1 - x, y - 158, 221 - y); p.set(x, y, e < 2 ? rug[1] : e < 4 ? ramp('#e0c078')[2] : e < 6 ? rug[1] : (Math.abs(((x + y) % 16) - 8) + Math.abs(((x - y + 400) % 16) - 8)) === 8 ? rug[3] : rug[2]); } }
  // The staircase goes up to the left
  p.fill(0, 17, 84, 121, (x, y) => (y < 17 + 0 ? undefined : ramp('#4a3430')[(x * 3 + y * 7) % 23 === 0 ? 1 : 2])); const step = ramp('#9a683e');
  p.fill(6, 22, 30, 34, (x, y) => { const q = Math.hypot(x - 21, y - 40) / 26; return mix(hex('#f0a850'), hex('#6a3c34'), Math.min(1, Math.floor((q + (dot(x, y) - 0.5) * 0.2) * 5) / 5)); }); for (let y = 22; y < 56; y++) for (let x = 6; x < 36; x++) shine[y * RW + x] = true; beam(p, 3, 19, 36, 3); beam(p, 36, 19, 3, 38);
  for (let i = 0; i < 9; i++) { const x = 70 - i * 8, y = 130 - i * 9; p.rect(0, y, x + 12, 3, step[3]); p.rect(0, y + 3, x + 12, 1, step[0]); p.fill(0, y + 4, x + 10, 5, (a) => step[a % 19 === 0 ? 0 : 1]); }
  for (let i = 0; i < 9; i++) { const x = 78 - i * 8, y = 130 - i * 9; p.rect(x, y - 21, 2, 22, step[2]); p.set(x, y - 21, step[4]); } for (let i = 0; i < 74; i++) p.rect(80 - i, 107 - Math.round(i * 1.125), 3, 3, i % 9 === 0 ? step[1] : step[3]); p.body(79, 100, 6, 40, step); p.ball(81.5, 98, 3.6, 3.6, step, 3);
  // Shelves behind the bar
  boards(p, 96, 34, 122, 74, '#5c3a26', 6, 'y', 'shelf'); beam(p, 93, 30, 128, 5, '#7a5030'); for (const y of [54, 74]) { p.rect(96, y, 122, 3, ramp('#8a5a34')[3]); p.rect(96, y + 3, 122, 1, ramp('#8a5a34')[0]); }
  for (const y of [54, 74]) for (let x = 100; x < 214;) { const k = rnd(), c = ramp(['#5c8a5c', '#a8503c', '#c8963c', '#4c6c94', '#8a5a8c', '#b8b0a0'][Math.floor(rnd() * 6)]); if ((x > 142 && x < 172 && y === 74) || CANDLES.some(([cx, cy]) => cy === y && Math.abs(cx - x - 2) < 6)) { x += 4; continue; } if (k < 0.55) { const h = 9 + Math.floor(rnd() * 4); p.body(x, y - h, 5, h, c); p.rect(x + 1, y - h - 4, 3, 4, c[1]); p.rect(x + 1, y - h - 5, 3, 1, ramp('#c8a070')[2]); p.rect(x + 1, y - h + 3, 3, 3, hex('#e8dcc0')); x += 7; } else if (k < 0.8) { p.body(x, y - 8, 7, 8, ramp('#9aa0ac')); p.rect(x + 7, y - 6, 2, 1, ramp('#9aa0ac')[1]); p.rect(x + 8, y - 5, 1, 3, ramp('#9aa0ac')[1]); p.rect(x + 7, y - 2, 2, 1, ramp('#9aa0ac')[1]); x += 11; } else { p.ball(x + 4, y - 4, 4, 4, ramp('#a87848')); p.rect(x + 2, y - 9, 5, 2, ramp('#a87848')[1]); x += 10; } }
  for (const x of [101, 190]) { const w = ramp('#8a5a34'); p.ball(x + 12, 92, 12, 12, w); p.ball(x + 12, 92, 9.6, 9.6, ramp('#a06a3c')); for (let i = -8; i <= 8; i += 4) p.rect(x + 12 + i, 84, 1, 17, w[1]); p.rect(x + 11, 98, 3, 3, ramp('#d8a63c')[3]); }
  // The fire
  stones(p, 246, 78, 72, 60, '#8c7c76', 11, 7, 'hearth'); stones(p, 256, 17, 52, 61, '#94847c', 11, 7, 'flue'); beam(p, 241, 72, 82, 8, '#7a5030'); p.fill(FIRE.x, FIRE.y, FIRE.w, FIRE.h, (x, y) => (y > FIRE.y + 7 || ((x - FIRE.x - 19.5) / 20) ** 2 + ((y - FIRE.y - 8) / 9) ** 2 <= 1 ? hex('#2a1a1c') : undefined)); p.rect(242, 136, 80, 7, ramp('#8c7c76')[3]); p.rect(242, 142, 80, 2, ramp('#8c7c76')[0]);
  for (const [x, c] of [[250, '#d8a63c'], [309, '#5c8a5c']] as const) { p.body(x, 63, 5, 9, ramp(c)); p.rect(x + 1, 60, 3, 3, ramp(c)[1]); } p.ball(282, 64, 7, 7, ramp('#d8b060')); p.ball(282, 64, 5, 5, ramp('#f0e4c8'), 3); p.line(282, 64, 282, 60, hex('#3a2420')); p.line(282, 64, 285, 65, hex('#3a2420'));
  // The banner of this campaign
  p.rect(237, 26, 17, 2, ramp('#d8a63c')[2]); for (let y = 0; y < 34; y++) for (let x = 0; x < 13; x++) if (y < 28 || Math.abs(x - 6) > (y - 28) * 1.1 - 0.5) p.set(239 + x, 28 + y, x < 1 || x > 11 ? ramp('#e0c078')[2] : rug[x < 4 ? 3 : x > 8 ? 1 : 2]); p.ball(245, 42, 3.6, 3.6, ramp('#e0c078'), 3); p.ball(245, 42, 1.6, 1.6, rug, 1);
  // The door
  p.fill(342, 56, 44, 86, (x, y) => ((y > 66 || ((x - 363.5) / 22) ** 2 + ((y - 67) / 11) ** 2 <= 1) ? ramp('#5a3c28')[x < 346 ? 3 : x > 381 ? 1 : (x + y) % 7 ? 2 : 1] : undefined));
  // Window beside the door, with the evening outside
  // Chandelier
  p.rect(190, 0, 1, 18, hex('#2c2028')); p.rect(172, 31, 37, 2, ramp('#6a4a34')[2]); p.rect(172, 33, 37, 1, ramp('#6a4a34')[0]); p.line(190, 17, 173, 31, hex('#2c2028')); p.line(190, 17, 207, 31, hex('#2c2028'));
  for (const [x, y] of CANDLES) { p.rect(x - 1, y, 3, y < 40 ? 4 : 0, hex('#f0e4c8')); if (y > 40) p.rect(x - 1, y - 6, 3, 6, hex('#f0e4c8')); }
  // The bar in front
  boards(p, 90, 112, 134, 32, '#8a5832', 8, 'y', 'bar'); p.rect(86, 107, 142, 3, ramp('#b07a48')[4]); p.rect(86, 110, 142, 3, ramp('#b07a48')[2]); p.rect(86, 113, 142, 1, ramp('#b07a48')[0]); p.rect(88, 140, 138, 4, ramp('#5a3c28')[1]); for (const x of [90, 122, 155, 188, 220]) p.body(x, 114, 4, 27, ramp('#a06a3c'));
  for (const x of [104, 118]) { p.body(x, 99, 7, 8, ramp('#a8783c')); p.rect(x, 98, 7, 2, hex('#f4ead8')); p.rect(x + 7, 101, 2, 4, ramp('#a8783c')[1]); }
  void glow; return { p, shine };
}
/** Everything in front of the people who sit behind the tables. */
function tables(): Pic {
  const p = new Pic(RW, RH), top = ramp('#b07c4a'), leg = ramp('#7a5030');
  const table = (x: number, w: number) => { boards(p, x, 177, w, 15, '#a87444', 5, 'x', `table${x}`); p.rect(x, 176, w, 1, top[4]); p.rect(x - 1, 191, w + 2, 4, top[1]); p.rect(x - 1, 191, w + 2, 1, top[3]); p.rect(x - 1, 195, w + 2, 1, leg[0]); };
  table(22, 256); for (const x of [32, 146, 258]) { p.body(x, 196, 9, 20, leg); p.rect(x - 3, 214, 15, 3, leg[1]); }
  for (let y = -9; y <= 9; y++) for (let x = -40; x <= 40; x++) if ((x / 40) ** 2 + (y / 9) ** 2 <= 1) p.set(341 + x, 185 + y, top[(y + 12) % 6 === 0 ? 1 : (x * 3 + y * 5) % 17 < 2 ? 3 : 2]); for (let x = -40; x <= 40; x++) { const y = Math.round(Math.sqrt(1 - (x / 40.5) ** 2) * 9); p.rect(341 + x, 185 + y, 1, 4, top[1]); p.set(341 + x, 185 + y, top[3]); } p.body(336, 197, 10, 16, leg); p.rect(328, 212, 26, 3, leg[1]);
  const plate = (x: number, y: number, k: number) => { p.ball(x, y, 7, 2.6, ramp('#c8c0b4'), 3); if (k === 0) { p.ball(x, y - 2, 4, 3, ramp('#a8582c'), 2); p.rect(x + 3, y - 4, 4, 1, hex('#f0e4c8')); } else if (k === 1) { p.ball(x - 2, y - 1, 3, 2, ramp('#e0b050')); p.ball(x + 3, y - 1, 2, 2, ramp('#c8443c')); } else p.ball(x, y - 2, 5, 2.6, ramp('#d8a060')); }, mugs = (x: number, y: number) => { p.body(x, y - 7, 5, 7, ramp('#a8783c')); p.rect(x, y - 8, 5, 2, hex('#f4ead8')); p.rect(x + 5, y - 5, 1, 3, ramp('#a8783c')[1]); };
  [[56, 186, 2], [131, 187, 0], [169, 186, 1], [245, 187, 2], [326, 187, 1]].forEach(([x, y, k]) => plate(x, y, k)); [[78, 188], [116, 185], [186, 189], [226, 186], [268, 188], [357, 189]].forEach(([x, y]) => mugs(x, y));
  for (const [x, y] of TABLE) { p.rect(x - 1, y, 3, 7, hex('#f0e4c8')); p.rect(x - 3, y + 7, 7, 1, ramp('#d8a63c')[2]); }
  p.fill(144, 182, 13, 7, (x, y) => (y === 182 || y === 188 ? hex('#c8a870') : (x + y) % 5 === 0 ? hex('#a88450') : hex('#ecd8a8')));
  return p;
}
const doorLeaf = (): Pic => { const p = new Pic(36, 76), w = ramp('#94603a'); p.fill(0, 0, 36, 76, (x, y) => (y > 8 || ((x - 17.5) / 18.4) ** 2 + ((y - 9) / 9.6) ** 2 <= 1 ? (x % 9 === 0 ? w[0] : (x * 3 + y * 2) % 13 < 2 ? w[1] : w[x < 18 ? 3 : 2]) : undefined)); for (const y of [16, 56]) p.rect(0, y, 28, 4, hex('#4a4450')); p.ball(30, 40, 2.4, 2.4, ramp('#e0b050'), 3); return p; };
const chair = (): Pic => { const p = new Pic(24, 40), w = ramp('#8a5a34'); for (const x of [2, 19]) p.body(x, 0, 3, 38, w); for (const y of [3, 9, 15]) { p.rect(4, y, 16, 3, w[3]); p.rect(4, y + 3, 16, 1, w[0]); } p.rect(2, 22, 20, 3, w[3]); p.rect(2, 25, 20, 1, w[0]); return p.edge(hex('#241528')); };

const lights = (k: number): Light[] => [{ x: 282, y: 124, r: 130, c: WARM, k: 1.0 * k, wide: 1.3 }, { x: 190, y: 30, r: 130, c: WARM, k: 0.86, wide: 1.5 }, ...CANDLES.slice(3).map(([x, y]) => ({ x, y: y - 6, r: 34, c: WARM, k: 0.6 * k })), ...TABLE.map(([x, y]) => ({ x, y, r: 64, c: WARM, k: 0.72 * k, wide: 1.4 })), { x: 20, y: 44, r: 60, c: WARM, k: 0.6 }];
interface Made { back: HTMLCanvasElement[]; tables: HTMLCanvasElement; leaf: Pic; chair: HTMLCanvasElement; far: HTMLCanvasElement }
const rooms = new Map<string, Made>(), HUES = ['#94383c', '#3c5c8c', '#4a7048', '#8a5c28', '#6c4a80', '#2f7074'];
/** The colour of a floor: the carpet and the banner. The ground floor is always red. */
export const hueOf = (floor: string) => (floor === 'ground' ? HUES[0] : HUES[1 + Math.floor(dice(floor)() * (HUES.length - 1))]);
function room(hue: string): Made {
  const old = rooms.get(hue); if (old) return old;
  const { p, shine } = back(hue), keep = (x: number, y: number) => shine[y * RW + x], l = lights(1);
  const m = { back: [0.86, 1, 1.1].map((k) => p.lit(BASE, lights(k), keep).canvas()), tables: tables().lit(BASE, l).canvas(), leaf: doorLeaf().lit(BASE, [{ x: 0, y: 40, r: 90, c: WARM, k: 0.7 }]), chair: chair().lit([0.72, 0.6, 0.6], []).canvas(), far: doorLeaf().canvas() };
  rooms.set(hue, m); return m;
}
const lit = new Map<string, HTMLCanvasElement>();
/** A person in the light of the room. The light depends on the place, in steps of 40 pixels. */
function figure(h: Looks | null, view: View, step: number, sit: boolean, x: number, y: number, flip: boolean, blink = 0): HTMLCanvasElement {
  const zone = Math.round(x / 40) * 40, key = `${h ? `${h.id}|${h.race}|${h.cls}` : 'keep'}|${view}|${step}|${sit}|${zone}|${Math.round(y / 30)}|${flip}|${blink}`, old = lit.get(key); if (old) return old;
  const src = h ? person(h, view, step, sit) : barkeep(blink), p = flip ? new Pic(PW, PH).add(src, 0, 0, true) : src, c = p.lit([0.74, 0.62, 0.64], lights(1).map((l) => ({ ...l, k: l.k * 0.72 })), undefined, zone - MID, Math.round(y / 30) * 30 - FEET).canvas();
  if (lit.size > 900) lit.clear(); lit.set(key, c); return c;
}

export interface Actor { h: Looks; x: number; y: number; view: View; step?: number; flip?: boolean }
export interface RoomState { hue: string; seated: { h: Looks; seat: number }[]; actors: Actor[]; keep: boolean; door: number; glow?: 'stairs' | 'keep' | 'door' | number }
const flame = (g: CanvasRenderingContext2D, x: number, y: number, t: number, i: number) => { const s = Math.floor(t * 7 + i * 1.7) % 4; g.fillStyle = '#ffc860'; g.fillRect(x, y - 3, 1, 3); g.fillRect(x - (s === 1 ? 1 : 0), y - 2, 2, 2); g.fillStyle = '#fff6d0'; g.fillRect(x, y - 1, 1, 1); if (s !== 2) { g.fillStyle = '#f08c38'; g.fillRect(x + (s === 3 ? 1 : 0), y - 4 - (s === 0 ? 1 : 0), 1, 1); } };
export function drawRoom(g: CanvasRenderingContext2D, t: number, s: RoomState) {
  const m = room(s.hue); g.drawImage(m.back[[1, 1, 2, 1, 0, 1, 2, 1, 1, 0][Math.floor(t * 6) % 10]], 0, 0);
  // Fire
  for (let x = 0; x < FIRE.w - 8; x++) { const e = 1 - Math.abs(x - 16) / 17, h = Math.max(0, e * 20 + Math.sin(t * 9 + x * 0.7) * 4 + Math.sin(t * 14 + x * 1.9) * 3 - 2); for (let y = 0; y < h; y++) { const q = y / h; g.fillStyle = q < 0.3 ? '#fff0b0' : q < 0.55 ? '#ffc250' : q < 0.8 ? '#f08434' : '#c0442c'; g.fillRect(FIRE.x + 4 + x, FIRE.y + FIRE.h - 5 - y, 1, 1); } } g.fillStyle = '#5a3428'; g.fillRect(FIRE.x + 6, FIRE.y + FIRE.h - 5, 28, 4); g.fillStyle = '#8c5030'; g.fillRect(FIRE.x + 6, FIRE.y + FIRE.h - 5, 28, 1);
  for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i / 4) % 1; g.fillStyle = '#ffb050'; g.fillRect(Math.round(FIRE.x + 12 + i * 5 + Math.sin(t * 3 + i) * 2), Math.round(FIRE.y + 30 - q * 24), 1, 1); }
  CANDLES.forEach(([x, y], i) => flame(g, x, y > 40 ? y - 6 : y, t, i));
  // The door, and the evening behind it
  const wide = Math.round(36 * (1 - s.door * 0.8)); if (s.door > 0) { for (let y = 0; y < 76; y++) { g.fillStyle = y < 26 ? '#4a3a66' : y < 44 ? '#8a5470' : y < 54 ? '#d08060' : '#54385a'; const inside = y > 8 ? 36 : Math.round(36 * Math.sqrt(Math.max(0, 1 - ((y - 9) / 9.6) ** 2))); g.fillRect(346 + Math.round((36 - inside) / 2), 66 + y, inside, 1); } }
  leaf(g, m, wide, s.door);
  // The barkeep stands behind the bar
  if (s.keep) { const f = Math.floor(t * 4) % 4 + (t % 4.2 < 0.16 ? 8 : 0), c = figure(null, 'front', 0, false, 157, 118, false, f); g.drawImage(c, 0, 0, PW, 47, 157 - MID, 61 + (Math.floor(t * 1.2) % 2 ? 0 : 0), PW, 47); }
  const bob = (i: number) => (Math.sin(t * 1.5 + i * 2.3) > 0.55 ? 1 : 0), at = new Map(s.seated.map((q) => [q.seat, q.h]));
  const walkers = [...s.actors].sort((a, b) => a.y - b.y), draw = (a: Actor) => { g.fillStyle = 'rgba(30,16,30,.35)'; g.fillRect(Math.round(a.x) - 9, Math.round(a.y) - 1, 18, 2); g.drawImage(figure(a.h, a.view, a.step ?? 0, false, a.x, a.y, !!a.flip), Math.round(a.x) - MID, Math.round(a.y) - FEET - 1); };
  walkers.filter((a) => a.y < 176).forEach(draw);
  SEATS.forEach((q, i) => { if (q.view !== 'front') return; const h = at.get(i); if (!h) { g.drawImage(m.chair, q.x - 12, q.y - 27); return; } g.drawImage(m.chair, q.x - 12, q.y - 27); const c = figure(h, 'front', 0, true, q.x, q.y, false); const lift = small(h) ? 0 : 8; g.drawImage(c, q.x - MID, q.y - FEET + lift - bob(i)); });
  g.drawImage(m.tables, 0, 0); TABLE.forEach(([x, y], i) => flame(g, x, y, t, i + 5));
  SEATS.forEach((q, i) => { if (q.view !== 'back') return; const h = at.get(i); if (h) { const c = figure(h, 'back', 0, true, q.x, q.y - 20, false); g.drawImage(c, q.x - MID, q.y - FEET + (small(h) ? -7 : -1) - bob(i)); } g.drawImage(m.chair, q.x - 12, q.y - 17); });
  walkers.filter((a) => a.y >= 176).forEach(draw);
  // Dust in the light
  for (let i = 0; i < 12; i++) { const x = (i * 61 + t * 3) % RW, y = 30 + ((i * 37 + Math.sin(t * 0.4 + i) * 10) % 110); g.fillStyle = `rgba(255,226,160,${(0.18 + 0.16 * Math.sin(t + i)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  if (s.glow !== undefined) { const b = typeof s.glow === 'number' ? seatBox(s.glow) : SPOTS[s.glow]; g.strokeStyle = '#ffe9a8'; g.setLineDash([3, 3]); g.lineDashOffset = -Math.floor(t * 6); g.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1); g.setLineDash([]); }
}
const small = (h: Looks) => /^(dwarf|halfling|gnome)/.test(h.race);
const leaves = new Map<string, HTMLCanvasElement>();
function leaf(g: CanvasRenderingContext2D, m: Made, wide: number, open: number) { const c = leaves.get('leaf') ?? m.leaf.canvas(); leaves.set('leaf', c); g.drawImage(c, 0, 0, 36, 76, 346, 66, wide, 76); if (open > 0) { g.fillStyle = 'rgba(30,16,30,.35)'; g.fillRect(346, 74, wide, 68); } }
