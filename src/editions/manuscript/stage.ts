/**
 * Everything that the manuscript edition draws: the same places as in the pixel edition, but with paintings. "scripts/manuscript/make.py" brings the paintings into this edition.
 * The plan of every place has the same size as in the pixel edition, so the camera, the walks and the buttons work without a change. A sheet of paper has FINE real pixels for each pixel of the plan.
 */
import type { Actor, RoomState, SpotId } from '../../tavern/art/room';
import type { CellarState, End } from '../../tavern/art/cellar';
import type { CloseState, Plan, ThingId } from '../../tavern/art/closeup';
import { edgesOf } from '../../tavern/art/crystal';
import { getDecor, type DecorId } from '../../tavern/art/decor';
import type { FlagId } from '../../tavern/art/flags';
import { look, urlOf } from '../../tavern/art/pages';
import { KEEPS, type Looks } from '../../tavern/art/people';
import { still } from '../../tavern/Scene';
import * as plan from '../pixel/stage';

export type { Actor, CellarState, CloseState, End, FlagId, Plan, RoomState, SpotId, ThingId };
type G = CanvasRenderingContext2D;
export const FINE: number = 4, STYLE: string = 'painted-look';
export const FRONT_TEXT: string = 'A row of old town houses in the evening. The tavern is the tall house in the middle. It has steps on its roof, warm light in the windows, and a board with a jug beside the door.';

// ---- Tools ----
const art = (n: string) => look(`art-${n}`) as HTMLImageElement | undefined, url = (n: string) => `url("${urlOf(`art-${n}`) ?? ''}")`;
const keepName = (who: number) => KEEPS[who].name.toLowerCase();
/** Gold light behind a thing. It follows the outline of the thing. */
const shine = (g: G, on: number, draw: () => void, colour = '255,206,92') => { if (on > 0.02) { g.save(); g.shadowColor = `rgba(${colour},${Math.min(1, on).toFixed(2)})`; g.shadowBlur = 30; draw(); draw(); g.restore(); } draw(); };
/** Puts a painting on its foot: "x" is the middle, "y" is the ground, and "h" is the height. It returns the width. */
function stand(g: G, n: string, x: number, y: number, h: number, on = 0, more: { w?: number; flip?: boolean; turn?: number; grey?: boolean; glow?: string; in?: DecorId } = {}): number {
  const a = art(n); if (!a) return 0; const w = more.w ?? (h * a.naturalWidth) / a.naturalHeight, i = more.in === 'crypt' ? shaded(n) : a; g.save(); g.translate(x, y); if (more.flip) g.scale(-1, 1); if (more.turn) g.rotate(more.turn); if (more.grey) g.filter = 'grayscale(1) contrast(.95)'; shine(g, on, () => g.drawImage(i, -w / 2, -h, w, h), more.glow); g.restore(); return w;
}
const shadow = (g: G, x: number, y: number, w: number, k = 0.3) => { const s = g.createRadialGradient(0, 0, 0, 0, 0, w); s.addColorStop(0, `rgba(38,20,10,${k})`); s.addColorStop(1, 'rgba(38,20,10,0)'); g.save(); g.translate(x, y); g.scale(1, 0.2); g.fillStyle = s; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); };
const light = (g: G, x: number, y: number, r: number, colour: string, k: number) => { const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${colour},${k.toFixed(3)})`); s.addColorStop(1, `rgba(${colour},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
/** A painting that fills a box, like "object-fit: cover". "fx" and "fy" say which part stays. */
const sheet = (w: number, h: number, fine = FINE) => { const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * fine), height: Math.round(h * fine) }), g = c.getContext('2d')!; g.scale(fine, fine); g.imageSmoothingQuality = 'high'; return { c, g }; };
/** A picture that is painted once and kept. While one of its paintings is still on the way, it is painted again the next time. */
const kept = new Map<string, HTMLCanvasElement>();
function keep(key: string, needs: string[], make: () => HTMLCanvasElement): HTMLCanvasElement { const old = kept.get(key); if (old) return old; const all = needs.map((n) => !urlOf(`art-${n}`) || !!art(n)).every(Boolean), c = make(); if (all) { if (kept.size > 18) kept.delete(kept.keys().next().value!); kept.set(key, c); } return c; }
/** The same painting in the weak light of the crypt. */
const shaded = (n: string) => keep(`shaded ${n}`, [n], () => { const i = art(n)!, p = sheet(i.naturalWidth, i.naturalHeight, 1); p.g.drawImage(i, 0, 0); p.g.globalCompositeOperation = 'source-atop'; p.g.fillStyle = 'rgba(58,46,88,.4)'; p.g.fillRect(0, 0, i.naturalWidth, i.naturalHeight); return p.c; });
const SMALL = /^(dwarf|halfling|gnome)/, tall = (h: Looks) => (SMALL.test(h.race) ? 0.82 : /^(half-orc|dragonborn)/.test(h.race) ? 1.05 : 1), hero = (h: Looks) => `hero-${h.cls || 'fighter'}`;

// ---- The street ----
export const SW = 400, SH = 225, DOOR = { x: 179, y: 134, w: 39, h: 58 }, FW = 84, FH = 72;
/** The door itself. The box above is larger, so that a finger finds it. */
const LEAF = { x: 188.6, y: 136.5, w: 19.6, h: 55 };
/** The middle, the width, the height and the light of every window. The tavern is brighter than its neighbours. */
const WINDOWS: [number, number, number, number, number][] = [
  ...[192, 220, 243, 267].map((x) => [x, 77, 19, 18, 1] as [number, number, number, number, number]), ...[[222, 40.5, 5, 12], [233, 38, 6, 16], [243, 40.5, 5, 12]].map(([x, y, w, h]) => [x, y, w, h, 0.8] as [number, number, number, number, number]),
  ...[89, 115, 139, 160].map((x, i) => [x, 87, 19, 17, [0.45, 0.6, 0, 0.5][i]] as [number, number, number, number, number]), ...[301.5, 336, 374, 408].map((x, i) => [x, 87, 23, 17, [0.5, 0, 0.45, 0.55][i]] as [number, number, number, number, number]),
];
/** The same painting, at the hour when the lamps are lit. */
const dusk = () => keep('dusk', ['tavern-front', 'sign-blank', 'jug-blue', 'wall-lantern'], () => {
  const p = sheet(SW, SH), g = p.g, i = art('tavern-front'); if (!i) return p.c; g.drawImage(i, 0, 0, 500, 250);
  // The board of the tavern hangs from the wooden gallery, beside the door.
  stand(g, 'sign-blank', 230, 147, 24); stand(g, 'jug', 230, 145.6, 11); stand(g, 'wall-lantern', 181, 155, 13);
  const s = g.createLinearGradient(0, 0, 0, SH); s.addColorStop(0, '#46509c'); s.addColorStop(0.38, '#8f7fb4'); s.addColorStop(0.62, '#a08eb0'); s.addColorStop(1, '#5c639c'); g.globalCompositeOperation = 'multiply'; g.fillStyle = s; g.fillRect(0, 0, SW, SH); g.globalCompositeOperation = 'source-over';
  for (const [x, y, w, h, k] of WINDOWS) if (k) { g.save(); g.globalCompositeOperation = 'hard-light'; g.fillStyle = `rgba(255,184,72,${(k * 0.72).toFixed(2)})`; g.fillRect(x - w / 2, y - h / 2, w, h); g.restore(); light(g, x, y, Math.max(w, h) * 1.5, '255,160,60', k * 0.3); }
  light(g, 181, 149, 9, '255,206,120', 0.9); light(g, 186, 154, 40, '255,170,80', 0.34); stand(g, 'jug-blue', 230, 146.4, 13.4); light(g, 230, 140, 16, '255,206,140', 0.2); light(g, 200, 198, 62, '255,170,80', 0.22); return p.c;
});
export function drawStreet(g: G, t: number, open: number, hover: boolean, lit = 0) {
  g.drawImage(dusk(), 0, 0, SW, SH);
  for (let i = 0; i < 26; i++) { const x = (i * 73.7) % SW, y = (i * 31.3) % 44, k = 0.35 + 0.35 * Math.sin(t * 1.3 + i * 2); if (Math.abs(x - 236) < 44 && y > 6) continue; g.fillStyle = `rgba(255,248,214,${k.toFixed(2)})`; g.beginPath(); g.arc(x, y * (x > 90 && x < 170 ? 0.4 : 0.8), i % 6 === 0 ? 0.8 : 0.45, 0, 7); g.fill(); }
  light(g, 196, 160, 44, '255,180,80', 0.05 + 0.025 * Math.sin(t * 2.3));
  const { x, y, w, h } = LEAF, arch = (k = 0) => { g.beginPath(); g.moveTo(x - k, y + h + k); g.lineTo(x - k, y + h * 0.2); g.ellipse(x + w / 2, y + h * 0.2, w / 2 + k, h * 0.2 + k, 0, Math.PI, 0); g.lineTo(x + w + k, y + h + k); g.closePath(); };
  if (lit > 0.02 || hover) { const k = Math.max(lit, hover ? 0.4 : 0); g.save(); g.shadowColor = `rgba(255,214,110,${k.toFixed(2)})`; g.shadowBlur = 34; g.strokeStyle = `rgba(255,222,130,${k.toFixed(2)})`; g.lineWidth = 1.6; arch(1); g.stroke(); g.stroke(); g.restore(); }
  if (open > 0) { g.save(); arch(); g.clip(); const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#ffdf8e'); s.addColorStop(1, '#e89a3c'); g.fillStyle = s; g.fillRect(x, y, w, h); const d = art('door-closed'), W = w * (1 - open * 0.82); g.fillStyle = '#5a3a20'; g.fillRect(x, y, W, h); if (d) g.drawImage(d, d.naturalWidth * 0.15, d.naturalHeight * 0.1, d.naturalWidth * 0.7, d.naturalHeight * 0.9, x, y, W, h); g.fillStyle = `rgba(30,14,8,${(0.25 + 0.3 * open).toFixed(2)})`; g.fillRect(x, y, W, h); g.restore(); light(g, x + w / 2, y + h / 2, 60 * open, '255,190,90', 0.4 * open); }
}
export function drawFront(g: G, _t: number, hover = false) { g.drawImage(dusk(), 160 * FINE, 68 * FINE, 147 * FINE, 126 * FINE, 0, 0, FW, FH); if (hover) light(g, 22, 54, 20, '255,206,92', 0.5); }

// ---- The room ----
export const { RW, TOP, VH } = plan, BAR = { x: 212, y: 156 }, OUT = { x: 364, y: 148 };
export const SPOTS: typeof plan.SPOTS = {
  up: { x: 0, y: 52, w: 84, h: 98 }, down: { x: 402, y: 108, w: 78, h: 66 }, keep: { x: 139, y: 44, w: 42, h: 36 }, door: { x: 336, y: 54, w: 62, h: 92 }, board: { x: 404, y: 26, w: 70, h: 52 },
  dice: { x: 97, y: 80, w: 30, h: 22 }, story: { x: 143, y: 82, w: 34, h: 20 }, cards: { x: 192, y: 81, w: 30, h: 21 },
  ball: { x: 300, y: 134, w: 28, h: 32 }, book: { x: 329, y: 146, w: 24, h: 20 }, glass: { x: 354, y: 142, w: 18, h: 24 }, brass: { x: 374, y: 142, w: 24, h: 24 },
};
/** The front row stands behind the long table. The others stand in the open parts of the room. All of them look at the player. "back" only means that the way to this place goes around the table. */
export const SEATS: typeof plan.SEATS = [
  ...[150, 112, 188, 74, 226, 262, 38].map((x) => ({ x, y: 186, view: 'front' as const, main: true })), ...[[421, 226], [460, 224], [288, 246], [440, 246], [466, 247], [12, 246]].map(([x, y]) => ({ x, y, view: 'back' as const, main: true })),
  ...[176, 150, 124, 98].map((x) => ({ x, y: 157, view: 'front' as const, main: false })),
];
export const seatsFor = (main: boolean) => SEATS.map((s, i) => ({ ...s, i })).filter((s) => s.main === main);
export const seatBox = (i: number) => { const s = SEATS[i]; return s.main && s.view === 'front' ? { x: s.x - 17, y: 134, w: 34, h: 46 } : { x: s.x - 16, y: s.y - 72, w: 32, h: 72 }; };
/** The wall and the floor of every painting: the first row that can be seen, the row where the floor begins (both as a part of the height of the painting), and the place of that row in the room. */
const WALL: Record<DecorId, [number, number, number]> = { tavern: [0.015, 0.69, 162], castle: [0.035, 0.71, 162], forest: [0.2, 0.95, 182], harbour: [0.025, 0.7, 162], crypt: [0.075, 0.65, 138] };
/** What only this kind of decor has: the name of the painting, the middle, the ground and the height. */
const EXTRAS: Record<DecorId, [string, number, number, number][]> = {
  tavern: [['herbs-hanging', 110, 58, 28], ['herbs-hanging', 211, 56, 26], ['wall-lantern', 332, 74, 26], ['barrel', 92, 156, 34]], castle: [['castle-banner', 108, 97, 78], ['castle-shield', 280, 50, 30], ['castle-armour', 332, 150, 78]],
  forest: [['forest-antlers', 280, 50.5, 22], ['forest-vines', 108, 78, 56], ['forest-mushrooms', 334, 154, 12]], harbour: [['harbour-wheel', 280, 50.5, 34], ['harbour-net', 108, 92, 62], ['harbour-anchor', 333, 150, 50]], crypt: [['crypt-skulls', 280, 50.5, 18], ['crypt-gravestone', 326, 154, 32], ['crypt-candle', 402.5, 152, 46]],
};
const NEEDS = ['stairs-up', 'stairs-down', 'shelf-bottles', 'fireplace', 'door-closed', 'notice-board', 'chandelier'];
/** The floor goes on to the lower edge. The rows near the reader become higher than the rows near the wall, as they do in a real room. */
function ground(g: G, i: HTMLImageElement, d: DecorId) {
  const [from, f, line] = WALL[d], W = i.naturalWidth, H = i.naturalHeight; g.drawImage(i, 0, from * H, W, (f - from) * H, 0, 0, RW, line);
  if (d === 'forest') {      // The trees stand in the back row. In front of them is a meadow, which is the free part of the same painting.
    const m = sheet(RW, VH - line + 34); for (const x of [0, 1]) { m.g.save(); if (x) { m.g.translate(RW, 0); m.g.scale(-1, 1); } m.g.drawImage(i, W * 0.36, H * 0.6, W * 0.3, H * 0.38, 0, 0, RW / 2 + 0.5, VH - line + 34); m.g.restore(); }
    const s = m.g.createLinearGradient(0, 0, 0, 34); s.addColorStop(0, '#0000'); s.addColorStop(1, '#000'); m.g.globalCompositeOperation = 'destination-in'; m.g.fillStyle = s; m.g.fillRect(0, 0, RW, VH); g.drawImage(m.c, 0, line - 34, RW, VH - line + 34); return;
  }
  const D = VH - line, a = Math.min(1, ((1 - f) * RW) / 2 / D), at = (v: number) => line + D * (a * v + (1 - a) * v * v), N = 24; for (let n = 0; n < N; n++) { const y0 = at(n / N), y1 = at((n + 1) / N); g.drawImage(i, 0, (f + ((1 - f) * n) / N) * H, W, ((1 - f) / N) * H, 0, y0, RW, y1 - y0 + 0.3); }
}
/** The stairs to the cellar go down through an opening in the floor. Its wooden lid stands open behind it. */
function hatch(g: G, on = 0, d: DecorId = 'tavern') {
  const way = () => { g.beginPath(); g.moveTo(412, 141); g.lineTo(471, 141); g.lineTo(478, 169); g.lineTo(403, 169); g.closePath(); }, down = art('stairs-down'), door = art('door-closed'), stones = art('cellar');
  shadow(g, 441, 142, 44, 0.4); if (on > 0.02) shine(g, on, () => { g.fillStyle = '#4a3420'; g.beginPath(); [[414, 108], [469, 108], [472, 141], [482, 173], [399, 173], [411, 141]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); });
  if (door) { g.save(); g.beginPath(); g.moveTo(414, 108); g.lineTo(469, 108); g.lineTo(471, 141); g.lineTo(412, 141); g.closePath(); g.clip(); g.translate(412, 141); g.rotate(-Math.PI / 2); g.drawImage(door, door.naturalWidth * 0.2, door.naturalHeight * 0.36, door.naturalWidth * 0.6, door.naturalHeight * 0.58, 0, 0, 33, 59); g.restore(); g.save(); g.lineJoin = 'round'; g.lineWidth = 1.1; g.strokeStyle = '#4a3420'; g.beginPath(); g.moveTo(412, 141); g.lineTo(414, 108); g.lineTo(469, 108); g.lineTo(471, 141); g.stroke(); g.restore(); }
  g.save(); way(); g.clip(); g.fillStyle = '#1c130e'; g.fillRect(400, 138, 82, 34); if (stones) g.drawImage(stones, stones.naturalWidth * 0.12, stones.naturalHeight * 0.3, stones.naturalWidth * 0.2, stones.naturalHeight * 0.2, 402, 140, 78, 38);
  if (down) g.drawImage(down, 374, 139, 112, (112 * down.naturalHeight) / down.naturalWidth); const s = g.createLinearGradient(470, 138, 418, 172); s.addColorStop(0, 'rgba(20,12,8,.06)'); s.addColorStop(1, 'rgba(20,12,8,.9)'); g.fillStyle = s; g.fillRect(400, 138, 82, 34); g.restore();
  // The stone edge: broad in front, thin at the back
  const edge = (p: number[][], c: string) => { g.fillStyle = c; g.strokeStyle = '#3a281c'; g.lineWidth = 0.8; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); }, dark = d === 'crypt'; g.save(); g.lineJoin = 'round';
  edge([[412, 141], [403, 169], [399.5, 169], [409.6, 141]], dark ? '#7d7688' : '#c4b896'); edge([[471, 141], [478, 169], [481.5, 169], [473.4, 141]], dark ? '#7d7688' : '#c4b896'); edge([[399.5, 169], [481.5, 169], [482.4, 173.4], [398.4, 173.4]], dark ? '#8a8396' : '#d6cba8'); g.restore();
}
const walls = (d: DecorId) => keep(`room ${d}`, [`room-${d}`, ...NEEDS, ...EXTRAS[d].map((e) => e[0])], () => {
  const p = sheet(RW, VH), g = p.g, i = art(`room-${d}`); g.fillStyle = '#6a4a30'; g.fillRect(0, 0, RW, VH); if (i) ground(g, i, d);
  g.translate(0, TOP); for (const x of [30, 160, 280, 367]) shadow(g, x, 150, x === 160 ? 90 : 48, 0.34);
  const here = { in: d }; if (d === 'tavern' || d === 'crypt') stand(g, 'shelf-bottles', 112, 84, 20, 0, here); if (d !== 'forest') stand(g, 'shelf-bottles', 208, 84, 20, 0, { ...here, flip: true });
  stand(g, 'stairs-up', UP.x, UP.y, UP.h, 0, here); hatch(g, 0, d); stand(g, 'fireplace', 280, 149, 100, 0, here); stand(g, 'notice-board', 439, 78, 50, 0, here); for (const [n, x, y, h] of EXTRAS[d]) stand(g, n, x, y, h);
  // Notes on the board
  for (const [x, y, w, h, a] of [[414, 34, 14, 17, -0.05], [433, 37, 18, 12, 0.04], [455, 33, 12, 16, 0.07], [420, 56, 19, 13, 0.03], [446, 54, 15, 18, -0.04]]) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); g.fillStyle = 'rgba(40,20,8,.35)'; g.fillRect(-w / 2 + 0.7, -h / 2 + 0.9, w, h); g.fillStyle = '#f3e6c4'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#7a5a38'; g.lineWidth = 0.35; g.strokeRect(-w / 2, -h / 2, w, h); for (let k = 3; k < h - 2; k += 2.2) { g.beginPath(); g.moveTo(-w / 2 + 2, -h / 2 + k + 1); g.lineTo(w / 2 - 2 - (k % 3) * 1.4, -h / 2 + k + 1); g.stroke(); } g.fillStyle = '#a03224'; g.beginPath(); g.arc(0, -h / 2 + 1.2, 1, 0, 7); g.fill(); g.restore(); }
  return p.c;
});
const UP = { x: 18, y: 152, h: 98 };
const person = (g: G, h: Looks, x: number, y: number, high: number, on: number, t: number, more: { flip?: boolean; turn?: number; grey?: boolean } = {}) => { const a = art(hero(h)); if (!a) return; const H = high * tall(h) * (1 + (still() ? 0 : Math.sin(t * 1.5 + x) * 0.006)), W = (high * tall(h) * a.naturalWidth) / a.naturalHeight; stand(g, hero(h), x, y, H, on, { ...more, w: W }); };
export function drawRoom(g: G, t: number, s: RoomState) {
  const d = getDecor(s.decor).id, on = (id: string) => s.lit?.[id] ?? 0, flick = still() ? 0 : Math.sin(t * 7) * 0.5 + Math.sin(t * 11.3) * 0.5; g.drawImage(walls(d), 0, 0, RW, VH); g.save(); g.translate(0, TOP);
  if (on('up') > 0.02) stand(g, 'stairs-up', UP.x, UP.y, UP.h, on('up'), { in: d }); if (on('down') > 0.02) hatch(g, on('down'), d);
  if (on('board') > 0.02) { g.save(); g.shadowColor = `rgba(255,206,92,${on('board').toFixed(2)})`; g.shadowBlur = 34; g.strokeStyle = `rgba(255,220,130,${on('board').toFixed(2)})`; g.lineWidth = 1.6; g.strokeRect(404, 27, 70, 51); g.strokeRect(404, 27, 70, 51); g.restore(); }
  // The flames move a little, and their light with them.
  const f = art('fireplace') && (d === 'crypt' ? shaded('fireplace') : art('fireplace')), F = { x: 280, y: 149, h: 100 }; if (f && !still()) { const fw = art('fireplace')!.naturalWidth, fh = art('fireplace')!.naturalHeight, W = (F.h * fw) / fh, x0 = F.x - W / 2, y0 = F.y - F.h, sx = 0.38, sw = 0.44, sy = 0.2, sh = 0.2, k = 1 + flick * 0.05; g.save(); g.beginPath(); g.rect(x0 + W * sx, y0 + F.h * sy, W * sw, F.h * sh); g.clip(); g.drawImage(f, fw * sx, fh * sy, fw * sw, fh * sh, x0 + W * sx + Math.sin(t * 5) * 0.2, y0 + F.h * (sy + sh * (1 - k)), W * sw, F.h * sh * k); g.restore(); }
  light(g, 284, 82, 70, '255,140,40', 0.2 + flick * 0.04); for (let i = 0; i < 5; i++) { const q = (t * 0.45 + i / 5) % 1; light(g, 272 + i * 6 + Math.sin(t * 2 + i) * 2, 88 - q * 22, 1.4, '255,190,90', Math.sin(q * 3.14)); }
  stand(g, s.door > 0.15 ? 'door-open' : 'door-closed', 367, 147, 92, on('door'), { in: d }); if (s.door > 0) light(g, 367, 110, 50, '255,214,140', s.door * 0.3);
  // The barkeeper, the bar, and the three things on it
  const breath = still() ? 0 : Math.sin(t * 1.4) * 0.5; stand(g, `keeper-${keepName(s.who)}`, 160, 148 + breath * 0.4, 104 + breath, on('keep')); stand(g, 'bar-counter', 160, 154, 54, 0, { w: 146, in: d });
  for (const [id, n, w] of [['dice', 'crystal-dice', 28], ['story', 'story-book', 31], ['cards', 'cards', 28]] as const) { const i = art(n), b = SPOTS[id]; if (i) { shadow(g, b.x + b.w / 2, 101.4, w * 0.5, 0.36); stand(g, n, b.x + b.w / 2, 102, (w * i.naturalHeight) / i.naturalWidth, on(id)); } }
  stand(g, 'chandelier', 232, 34, 56, 0, { turn: still() ? 0 : Math.sin(t * 0.7) * 0.012 }); light(g, 232, 14, 62, '255,206,110', 0.13 + flick * 0.01);
  const at = new Map(s.seated.map((q) => [q.seat, q.h])), low: Actor[] = [], high: Actor[] = []; for (const [n, h] of at) { const q = SEATS[n]; if (!q.main) high.push({ h, x: q.x, y: q.y, view: 'front' }); else if (q.view === 'back') low.push({ h, x: q.x, y: q.y, view: 'front' }); }
  for (const a of s.actors) (a.y < 176 ? high : low).push(a); const draw = (a: Actor) => { const walk = a.step !== undefined && a.view === 'side', b = walk ? Math.abs(Math.sin(t * 9)) * 2 : 0; shadow(g, a.x, a.y, 20, 0.42); person(g, a.h, a.x, a.y - b, 76, on(a.h.id), t, { flip: a.flip, turn: walk ? Math.sin(t * 9) * 0.03 : 0 }); }; high.sort((a, b) => a.y - b.y).forEach(draw);
  // The table with the first seven characters behind it
  SEATS.forEach((q, i) => { const h = at.get(i); if (h && q.main && q.view === 'front') person(g, h, q.x, 214, 80, on(h.id), t, { flip: i % 2 === 1 }); });
  shadow(g, 150, 238, 150, 0.4); stand(g, 'dog', 206, 237, 19); const b = art('table-banquet'); if (b) g.drawImage(b, 16, 176, 268, (268 * b.naturalHeight) / b.naturalWidth); for (const [n, x, y, w] of [['jug', 48, 187, 11], ['plate-meat', 74, 193, 24], ['mug', 98, 188, 9], ['candle-holder', 119, 191, 3.4], ['plate-bread', 141, 194, 23], ['goblet', 166, 189, 8], ['fruit-bowl', 192, 192, 24], ['mug', 219, 189, 9], ['jug-blue', 243, 188, 9], ['goblet', 254, 194, 7]] as const) { const i = art(n); if (i) { shadow(g, x, y - 0.6, w * 0.6, 0.26); stand(g, n, x, y, (w * i.naturalHeight) / i.naturalWidth); } } light(g, 119, 168, 24, '255,196,90', 0.24 + flick * 0.03);
  // The bookcase with the codex, the guest book, the hourglass and the clockwork
  shadow(g, 349, 242, 62, 0.4); stand(g, 'bookcase', 349, 243, 82); const i4 = 166; for (const [id, n, w] of [['ball', 'crystal-ball', 23], ['book', 'guest-book', 25], ['glass', 'hourglass', 13], ['brass', 'clockwork', 20]] as const) { const i = art(n), b = SPOTS[id]; if (i) stand(g, n, b.x + b.w / 2, i4, (w * i.naturalHeight) / i.naturalWidth, on(id), id === 'ball' ? { glow: '110,255,160' } : {}); } light(g, 314, 146, 30, '70,255,140', 0.2 + (still() ? 0 : 0.08 * Math.sin(t * 1.6))); if (s.time) light(g, 363, 158, 9, '255,206,92', 0.35);
  for (let i = 0; i < 5; i++) { const q = (t * 0.3 + i / 5) % 1; light(g, 314 + Math.sin(i * 2.4 + t * 0.8) * (6 + q * 8), 138 - q * 24, 1.3, '150,255,180', Math.sin(q * 3.14)); }
  low.sort((a, b) => a.y - b.y).forEach(draw); g.restore();
}

// ---- The cellar ----
export const FRAMES = plan.FRAMES, frameBox = (end: End, i: number) => ({ x: (end === 'fallen' ? 17 : 283) + (i % 5) * 36, y: 46 + Math.floor(i / 5) * 46, w: 32, h: 40 });
export const PLACES: typeof plan.PLACES = { up: { x: 198, y: 54, w: 92, h: 110 }, plan: { x: 246, y: 32, w: 40, h: 36 }, fallen: { x: 38, y: 142, w: 112, h: 54 }, legend: { x: 330, y: 142, w: 112, h: 54 } };
/** The cellar is seen from a corner. Everything on a wall follows its lines: "wall" is -1 on the left and 1 on the right. */
const slant = (g: G, wall: -1 | 1, x: number, y: number, draw: () => void) => { const k = wall < 0 ? (55 - y) / (666 - x) : (y - 55) / (x + 186); g.save(); g.translate(x, y); g.transform(1, k, 0, 1, 0, 0); g.translate(-x, -y); draw(); g.restore(); };
/** The candles, the flowers and the cup on the two benches: the place on the bench and the height. The left bench is the mirror image of the right one. */
const ON_BENCH = [[24, 24], [44, 19], [62, 0], [80, 19], [98, 24]], benchTop = (x: number) => 156.5 + (x - 12) * 0.204;
const cellar = () => keep('cellar', ['cellar', 'bench', 'candle-holder', 'goblet', 'barrel', 'flowers', 'stairs-up', 'door-open', 'sack'], () => {
  const p = sheet(RW, VH), g = p.g, i = art('cellar'); g.fillStyle = '#4a4038'; g.fillRect(0, 0, RW, VH); if (i) g.drawImage(i, -30, 0, 540, 270); g.translate(0, TOP);
  // The door to the ground floor, the stairs in front of it, and the plan of the house on the wall beside it
  slant(g, -1, 214, 106, () => stand(g, 'door-open', 214, 106, 50)); light(g, 218, 86, 30, '255,196,104', 0.55); shadow(g, 246, 164, 58, 0.45); stand(g, 'stairs-up', 245, 165, 66);
  slant(g, 1, 266, 49, () => { g.save(); g.fillStyle = 'rgba(40,20,8,.35)'; g.fillRect(250.8, 36.8, 32, 27); g.fillStyle = '#f0e2bc'; g.strokeStyle = '#5a3a20'; g.lineWidth = 0.7; g.fillRect(250, 36, 32, 27); g.strokeRect(250, 36, 32, 27); g.fillStyle = '#b8452e'; g.beginPath(); g.moveTo(254, 46); g.lineTo(266, 39); g.lineTo(278, 46); g.closePath(); g.fill(); g.stroke(); for (const y of [46, 51, 56]) { g.fillStyle = '#e2c890'; g.fillRect(256, y, 20, 5); g.strokeRect(256, y, 20, 5); } g.restore(); });
  const b = art('bench'); for (const wall of [-1, 1] as const) { const X = (x: number) => (wall < 0 ? 150 - x : 330 + x); shadow(g, X(60), 186, 66, 0.45); if (b) { g.save(); if (wall < 0) { g.translate(480, 0); g.scale(-1, 1); } g.drawImage(b, 330, 150, 112, 46); g.restore(); } for (const [x, h] of ON_BENCH) stand(g, h ? 'candle-holder' : wall < 0 ? 'flowers' : 'goblet', X(x), benchTop(x) + 1, h || (wall < 0 ? 17 : 34)); }
  for (const x of [22, 458]) { shadow(g, x, 226, 26, 0.4); stand(g, 'barrel', x, 228, 46); } shadow(g, 420, 224, 16, 0.4); stand(g, 'sack', 420, 226, 28); return p.c;
});
export function drawCellar(g: G, t: number, s: CellarState) {
  g.drawImage(cellar(), 0, 0, RW, VH); g.save(); g.translate(0, TOP); const on = (id: string) => s.lit?.[id] ?? 0, flick = still() ? 0 : Math.sin(t * 7) * 0.5 + Math.sin(t * 11.3) * 0.5;
  if (on('up') > 0.02) stand(g, 'stairs-up', 245, 165, 66, on('up'));
  if (on('plan') > 0.02) slant(g, 1, 266, 49, () => { g.save(); g.shadowColor = `rgba(255,206,92,${on('plan').toFixed(2)})`; g.shadowBlur = 34; g.strokeStyle = `rgba(255,220,130,${on('plan').toFixed(2)})`; g.lineWidth = 1.6; g.strokeRect(250, 36, 32, 27); g.strokeRect(250, 36, 32, 27); g.restore(); });
  for (const end of ['fallen', 'legend'] as const) for (let i = 0; i < FRAMES; i++) {
    const b = frameBox(end, i), h = s[end][i], wall = end === 'fallen' ? -1 : 1; if (!h) { g.fillStyle = 'rgba(60,40,24,.7)'; g.beginPath(); g.arc(b.x + b.w / 2, b.y + 4, 0.9, 0, 7); g.fill(); continue; }
    const q = s.fresh?.id === h.id ? s.fresh.q : 1, y = b.y - (1 - q) ** 2 * 60, a = art(hero(h)); slant(g, wall, b.x + b.w / 2, y + b.h / 2, () => {
      g.globalAlpha = Math.min(1, q * 3); g.save(); g.shadowColor = 'rgba(20,10,4,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = end === 'fallen' ? '#8c92a4' : '#7a2f34'; g.fillRect(b.x + 3, y + 3, b.w - 6, b.h - 6); g.restore(); if (on(h.id) > 0.02) shine(g, on(h.id), () => { g.fillStyle = end === 'fallen' ? '#8c92a4' : '#7a2f34'; g.fillRect(b.x + 2, y + 2, b.w - 4, b.h - 4); });
      if (a) { g.save(); g.beginPath(); g.rect(b.x + 3, y + 3, b.w - 6, b.h - 6); g.clip(); if (end === 'fallen') g.filter = 'grayscale(1) contrast(.95)'; const H = 62, W = (H * a.naturalWidth) / a.naturalHeight; g.drawImage(a, b.x + b.w / 2 - W / 2, y + 5, W, H); g.restore(); }
      const f = art(`frame-${end}`); if (f) g.drawImage(f, b.x, y, b.w, b.h);
    });
  }
  for (const wall of [-1, 1]) for (const [x, h] of ON_BENCH) if (h) light(g, wall < 0 ? 150 - x : 330 + x, benchTop(x) - h, 18, '255,190,90', 0.26 + flick * 0.03); light(g, 392, 148, 34, '255,206,92', 0.18); light(g, 218, 84, 44, '255,200,110', 0.14); g.restore();
}

// ---- The world in the crystal ball ----
export function drawPortal(g: G, w: number, h: number, t: number, rush: number) {
  const i = art('portal'); g.fillStyle = '#0c3a34'; g.fillRect(0, 0, w, h); if (!i) return; const put = (z: number, turn: number, k: number) => { const s = Math.max(w / i.naturalWidth, h / i.naturalHeight) * z; g.save(); g.globalAlpha = k; g.translate(w / 2, h / 2); g.rotate(turn); g.drawImage(i, (-i.naturalWidth / 2) * s, (-i.naturalHeight / 2) * s, i.naturalWidth * s, i.naturalHeight * s); g.restore(); };
  // The clouds breathe, and while the page turns, they rush past the reader.
  put(1.06 + Math.sin(t * 0.5) * 0.02, Math.sin(t * 0.23) * 0.02, 1); if (rush > 0) for (let n = 0; n < 2; n++) { const q = (t * 0.45 + n / 2) % 1; put(1.06 + q * 1.4, q * 0.2, rush * 0.5 * Math.sin(q * 3.14)); }
  for (let n = 0; n < 22; n++) { const q = (t * 0.12 + n / 22) % 1, a = n * 2.4 + t * 0.05, r = Math.hypot(w, h) * (0.16 + q * 0.42); light(g, w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 1.2 + (n % 3), n % 3 ? '170,255,190' : '255,226,140', Math.sin(q * 3.14)); }
}

// ---- The way through the world ----
export const WH = plan.WH;
export function drawWalk(g: G, w: number, t: number, h: Looks, calm: boolean) {
  const s = calm ? 3 : t, sky = art('sky-day'); g.fillStyle = '#bcd6ee'; g.fillRect(0, 0, w, WH); if (sky) { const W = 180; for (let x = -((s * 1.2) % W); x < w; x += W) g.drawImage(sky, x, -8, W + 0.3, 90); }
  /** A row of the same painting that goes past. Every second one is a mirror image, so that the edges meet. */
  const row = (n: string, W: number, H: number, y: number, v: number) => { const i = art(n); if (!i) return; const d = (s * v) % (W * 2); for (let x = -d, k = 0; x < w; x += W, k++) { g.save(); if (k % 2) { g.translate(x + W, y); g.scale(-1, 1); } else g.translate(x, y); g.drawImage(i, 0, 0, W + 0.3, H); g.restore(); } };
  row('mountains', 200, 50, 6, 2.2); row('hills', 190, 47, 20, 6);
  const things: [string, number, number][] = [['tree-oak', 40, 0], ['village', 26, 90], ['tree-pine', 42, 170], ['tree-birch', 40, 215], ['windmill', 40, 300], ['tree-apple', 32, 380], ['tree-pine', 38, 440], ['castle-far', 44, 520], ['tree-oak', 42, 610], ['signpost', 20, 680]], L = 740; for (const [n, high, x0] of things) for (const x of [x0 - ((s * 11) % L), x0 - ((s * 11) % L) + L]) if (x > -60 && x < w + 60) stand(g, n, x, 58, high);
  row('path', 200, 25, 50, 18); const x = Math.min(w * 0.42, 150), a = art(hero(h)); shadow(g, x, 66, 20, 0.45); if (a) stand(g, hero(h), x, 66.5 - (calm ? 0 : Math.abs(Math.sin(s * 5)) * 1.4), 52 * tall(h), 0, { turn: calm ? 0 : Math.sin(s * 5) * 0.03 });
}

// ---- The close view at the bar ----
/** The numbers of the pixel edition, two times as fine. So a painting stays sharp on a large screen. */
const TWO = 2;
export const planOf = (w: number, h: number, n: number): Plan => { const q = plan.planOf(w, h, n); return { scale: q.scale / TWO, w: q.w * TWO, h: q.h * TWO, table: q.table * TWO, spots: q.spots.map((s) => ({ x: s.x * TWO, y: s.y * TWO })) }; };
export const spotBox = (s: { x: number; y: number }) => ({ x: s.x - 44, y: s.y - 88, w: 88, h: 92 });
const THINGS: Record<ThingId, string> = { dice: 'crystal-dice', story: 'story-book', cards: 'cards', page: 'loose-scroll', 'card-weapons': 'card-weapons', 'card-magic': 'card-magic', 'card-both': 'card-both', 'card-any': 'card-any', map: 'loose-map', letter: 'loose-sealed-scroll', tools: 'loose-quill-and-ink', frame: 'frame-legend', mug: 'mug' };
/** The row of the room that meets the edge of the table. */
const VIEW_LOW: Record<DecorId, number> = { tavern: 0.665, castle: 0.66, forest: 0.62, harbour: 0.69, crypt: 0.6 };
const behind = (q: Plan, decor: DecorId, bar: boolean) => keep(`close ${q.w} ${q.h} ${q.table} ${decor} ${bar}`, [`room-${decor}`, 'room-tavern', 'shelf-bottles', 'forest-vines'], () => {
  const p = sheet(q.w, q.h, 2), g = p.g, i = art(`room-${decor}`), m = q.w / 2, T = q.table; g.fillStyle = '#6a4a30'; g.fillRect(0, 0, q.w, q.h);
  // The wall behind the person. The table is made of the floor boards of the tavern in every kind of room.
  if (i) { const W = i.naturalWidth, H = i.naturalHeight, low = VIEW_LOW[decor], h = H * 0.46, w = Math.min(W * 0.66, (h * q.w) / T); g.drawImage(i, (W - w) / 2, H * low - h, w, h, 0, 0, q.w, T); }
  const boards = art('room-tavern'); if (boards) { const W = boards.naturalWidth, H = boards.naturalHeight; g.drawImage(boards, W * 0.22, H * 0.735, W * 0.56, H * 0.25, 0, T, q.w, q.h - T); }
  if (bar) for (const e of [-1, 1]) { const x = m + e * Math.min(156, q.w * 0.36); if (decor === 'forest') stand(g, 'forest-vines', x, 150, 170, 0, { flip: e < 0 }); else for (let k = 0; k < 2; k++) stand(g, 'shelf-bottles', x, T - 36 - k * 92, 58, 0, { flip: (e < 0) === (k > 0) }); }
  // The edge of the table, and a soft shadow behind the person
  const e = g.createLinearGradient(0, T, 0, T + 16); e.addColorStop(0, '#d9ae6c'); e.addColorStop(0.2, '#b98246'); e.addColorStop(1, 'rgba(120,74,34,0)'); g.fillStyle = e; g.fillRect(0, T, q.w, 16); g.fillStyle = '#3c2212'; g.fillRect(0, T - 0.6, q.w, 1.2);
  const v = g.createRadialGradient(m, T - 60, 30, m, T - 40, Math.max(q.w, q.h) * 0.75); v.addColorStop(0, 'rgba(40,20,10,0)'); v.addColorStop(1, 'rgba(40,20,10,.5)'); g.fillStyle = v; g.fillRect(0, 0, q.w, q.h); return p.c;
});
/** Which picture of the face belongs to this moment. */
const TALK = [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0], mood = (t: number, who: number, speaks: boolean) => { if (still()) return 'open'; const b = (t + who * 1.7) % 4.3; return b < 0.15 ? 'blink' : speaks && TALK[Math.floor(t * 7) % 12] ? 'talk' : 'open'; };
/** All three faces are loaded together, so that the eyes never close for the first time with a gap. */
const facing = (kind: 'bust' | 'full', who: number, m: string) => { const n = `${kind}-${keepName(who)}`, all = ['open', 'blink', 'talk'].map((k) => art(`${n}-${k}`)); return all[['open', 'blink', 'talk'].indexOf(m)] ?? all[0]; };
export function drawCloseup(g: G, t: number, q: Plan, s: CloseState & { speaks?: boolean }, layer?: 'back' | 'things') {
  const bar = typeof s.who === 'number', m = q.w / 2, breath = still() ? 0 : Math.sin(t * 1.5); if (layer !== 'things') g.drawImage(behind(q, getDecor(s.decor).id, bar), 0, 0, q.w, q.h);
  if (layer !== 'things') { const a = typeof s.who === 'number' ? facing('full', s.who, mood(t, s.who, !!s.speaks)) : art(hero(s.who)); if (a) { const wide = q.w * q.scale, flags = (wide < 700 ? 76 : wide < 1000 ? 28 : 0) / q.scale, k = bar ? 1 : 0.62;      // On a narrow screen, the head stays below the flags.
    const H = Math.min(bar ? 214 : 236, q.table * (bar ? 1.04 : 1.35), flags ? (q.table - flags + 6) / k : 999) * (bar ? 1 : tall(s.who as Looks)), W = ((H * a.naturalWidth) / a.naturalHeight) * 1, y = q.table - H * k + 6 - breath * 0.8; g.save(); g.beginPath(); g.rect(0, 0, q.w, q.table); g.clip(); g.shadowColor = 'rgba(30,14,6,.55)'; g.shadowBlur = 36; g.drawImage(a, m - W / 2, y, W, H + breath * 0.8); g.restore(); } }
  if (layer === 'back') return;
  s.items.forEach((id, n) => { const i = art(THINGS[id]), at = q.spots[n], on = s.lit[n] ?? 0, here = s.chosen === n; if (!i) return; const lift = (here ? 10 : on * 4) + (here && !still() ? Math.sin(t * 2.4) * 2.4 : 0), k = Math.min(78 / i.naturalWidth, 76 / i.naturalHeight); shadow(g, at.x, at.y - 1, 40 - lift, 0.55); stand(g, THINGS[id], at.x, at.y - lift, i.naturalHeight * k, Math.max(on, here ? 1 : 0)); });
}

// ---- The barkeeper beside the story ----
const WALL_AT: Record<DecorId, [number, number]> = { tavern: [0.38, 0.22], castle: [0.5, 0.06], forest: [0.5, 0.18], harbour: [0.5, 0.2], crypt: [0.5, 0.1] };
export const wallOf = (decor: string) => { const d = getDecor(decor).id; return keep(`wall ${d}`, [`room-${d}`], () => { const p = sheet(112, 112), i = art(`room-${d}`); p.g.fillStyle = '#8a6a48'; p.g.fillRect(0, 0, 112, 112); if (i) { const h = i.naturalHeight * 0.42, [x, y] = WALL_AT[d]; p.g.drawImage(i, i.naturalWidth * x - h / 2, i.naturalHeight * y, h, h, 0, 0, 112, 112); } const v = p.g.createRadialGradient(56, 50, 20, 56, 56, 84); v.addColorStop(0, 'rgba(40,20,10,0)'); v.addColorStop(1, 'rgba(40,20,10,.5)'); p.g.fillStyle = v; p.g.fillRect(0, 0, 112, 112); return p.c; }); };
export function paintKeep(g: G, t: number, who: number, decor: string | null, speaks: boolean) { if (decor) g.drawImage(wallOf(decor), 0, 0, 112, 112); const a = facing('bust', who, mood(t, who, speaks)), b = still() ? 0 : Math.sin(t * 1.5) * 0.35; if (a) g.drawImage(a, 0, 1 - b, 112, 112 + b); }
/** The crystal dice, painted with thin gold lines like the initials in a book. */
export function paintCrystal(g: G, _w: number, _h: number, cx: number, cy: number, r: number, turn: [number, number, number], grey = 0, open = 0) {
  const HUES = [[96, 72, 176], [52, 96, 176], [56, 146, 160], [150, 72, 150], [84, 92, 196]]; g.save(); g.globalAlpha = 1 - open; g.lineJoin = 'round';
  for (const { p, back, light: l, n } of edgesOf(cx, cy, r, turn)) { const h = HUES[n % 5], m = (h[0] + h[1] + h[2]) / 3, k = back ? 0.4 : 0.6 + l * 0.75, c = h.map((v) => Math.min(255, Math.round((v + (m - v) * grey) * k + (back ? 0 : l * 52)))); g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.globalAlpha = (1 - open) * (back ? 1 : 0.88); g.fillStyle = `rgb(${c.join()})`; g.fill(); if (!back) { g.strokeStyle = grey > 0.6 ? '#e8e4dc' : '#f0cc74'; g.lineWidth = Math.max(0.5, r * 0.025); g.stroke(); } } g.restore();
}

// ---- The notice board, the signs and the flags ----
const NOTES: Record<DecorId, [string, string]> = { tavern: ['mug', 'barrel'], castle: ['castle-shield', 'loose-open-helm'], forest: ['forest-antlers', 'forest-mushrooms'], harbour: ['harbour-anchor', 'harbour-wheel'], crypt: ['crypt-gravestone', 'crypt-skulls'] };
/** A plan of the carpenter: drawings with thin ink on parchment. */
function paper(w: number, h: number) { const p = sheet(w, h, 3), g = p.g; g.fillStyle = '#efe0b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = (i * 47.3) % w, y = (i * 29.7) % h, r = 6 + ((i * 13) % 17), s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, i % 2 ? 'rgba(150,110,56,.10)' : 'rgba(255,250,226,.22)'); s.addColorStop(1, 'rgba(150,110,56,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); } return p; }
export function blueprint(id: DecorId): HTMLCanvasElement {
  const p = paper(124, 80), g = p.g; g.strokeStyle = 'rgba(110,60,30,.55)'; g.lineWidth = 0.5; g.strokeRect(4, 4, 116, 72); g.strokeRect(5.2, 5.2, 113.6, 69.6); g.globalCompositeOperation = 'multiply'; NOTES[id].forEach((n, k) => { const i = art(n); if (!i) return; const s = Math.min(48 / i.naturalWidth, 58 / i.naturalHeight), w = i.naturalWidth * s, h = i.naturalHeight * s, x = 34 + k * 56; g.save(); g.filter = 'sepia(.75) contrast(1.15) brightness(1.12)'; g.drawImage(i, x - w / 2, 68 - h, w, h); g.restore(); g.beginPath(); g.moveTo(x - w / 2, 71); g.lineTo(x + w / 2, 71); for (const e of [-1, 1]) { g.moveTo(x + (e * w) / 2, 69.4); g.lineTo(x + (e * w) / 2, 72.6); } g.stroke(); }); return p.c;
}
export function inkPortrait(who: number): HTMLCanvasElement { const p = paper(48, 46), i = facing('bust', who, 'open'); if (i) p.g.drawImage(i, 1, 0, 46, 46); return p.c; }
export const boardWood = () => url('wood'), nailHead = () => `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10.6" cy="11.4" r="7" fill="#2a160a" opacity=".45"/><circle cx="10" cy="10" r="6.6" fill="#a83828" stroke="#4a140c" stroke-width="1.2"/><ellipse cx="8" cy="7.6" rx="2.4" ry="1.6" fill="#f0a890"/></svg>')}")`;
const CHAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="16"><g fill="none" stroke="#2c2620" stroke-width="2.6"><ellipse cx="5" cy="4.4" rx="3" ry="4"/><path d="M5 8v8"/></g><g fill="none" stroke="#8c8478" stroke-width="1"><ellipse cx="5" cy="4.4" rx="3" ry="4"/><path d="M5 8v8"/></g></svg>')}")`;
export const signLook = (d: DecorId) => ({ board: url(`board-${d}`), chain: CHAIN, ink: '#33190a', shade: '#fff3d0aa' });
export const flag = (id: FlagId, _: DecorId) => url(`flag-${id}`);

/** A piece of equipment. */
export function icon(name: string): HTMLCanvasElement { const p = sheet(28, 28, 5), i = art(`gear-${name}`) ?? art('gear-bag'); if (i) { const k = 26 / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; p.g.drawImage(i, 14 - w / 2, 14 - h / 2, w, h); } return p.c; }

// ---- The window on the page of a character ----
export const WINDOW_W = plan.WINDOW_W, WINDOW_H = plan.WINDOW_H;
/** A character of a campaign stands in the room of this campaign. A character without a campaign stands on the road outside. */
const view = (d: DecorId) => keep(`view ${d}`, d === 'tavern' ? ['sky-day', 'mountains', 'hills', 'path', 'tree-oak'] : [`room-${d}`], () => {
  const W = WINDOW_W, H = WINDOW_H, p = sheet(W, H), g = p.g, i = art(`room-${d}`); g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, W, H);
  if (d !== 'tavern') { if (!i) return p.c; const room = sheet(RW, VH), h = 236, w = (h * W) / H, x = { castle: 214, forest: 150, harbour: 110, crypt: 120 }[d], k = room.c.width / RW; ground(room.g, i, d); g.drawImage(room.c, (x - w / 2) * k, 12 * k, w * k, h * k, 0, 0, W, H); g.fillStyle = `rgba(52,32,18,${d === 'castle' ? 0.34 : 0.12})`; g.fillRect(0, 0, W, H); return p.c; }
  const strip = (n: string, at: number, y: number, h: number) => { const q = art(n); if (!q) return; const k = q.naturalHeight / h; g.drawImage(q, q.naturalWidth * at, 0, W * k, q.naturalHeight, 0, y, W, h); };
  strip('sky-day', 0.05, 0, H * 0.7); strip('mountains', 0.1, H * 0.36, H * 0.3); strip('hills', 0.3, H * 0.52, H * 0.38); stand(g, 'tree-oak', W * 0.82, H * 0.76, H * 0.42); strip('path', 0.2, H * 0.78, H * 0.24); return p.c;
});
export function drawWindow(g: G, t: number, h: Looks, decor: DecorId, state: 'well' | 'hurt' | 'down') {
  const W = WINDOW_W, H = WINDOW_H, a = art(hero(h)); g.drawImage(view(getDecor(decor).id), 0, 0, W, H); if (!a) return; const high = 122 * tall(h), w = Math.min(108, (high * a.naturalWidth) / a.naturalHeight), b = still() || state === 'down' ? 0 : Math.sin(t * (state === 'hurt' ? 3 : 1.5)) * 0.8;
  shadow(g, W / 2, H - 9, state === 'down' ? 60 : 36, 0.6); if (state === 'down') { g.save(); g.translate(W / 2, H - 10); g.rotate(Math.PI / 2); g.filter = 'saturate(.5)'; const k = 100 / high; g.drawImage(a, -w * k * 0.9, -50, w * k, 100); g.restore(); } else stand(g, hero(h), W / 2, H - 9, high + b, 0, { w }); if (state === 'hurt') { g.fillStyle = `rgba(170,30,24,${(0.14 + (still() ? 0 : 0.06 * Math.sin(t * 3))).toFixed(2)})`; g.fillRect(0, 0, W, H); }
}
