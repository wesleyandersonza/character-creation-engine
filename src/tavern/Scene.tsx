/** Shows the pixel art on the page: the street, the room with its camera, and the way through the world. */
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { go } from '../app/route';
import type { Looks } from './art/people';
import { BAR, drawRoom, hueOf, OUT, RH, RW, SEATS, seatBox, seatsFor, SPOTS, type Actor, type RoomState } from './art/room';
import { DOOR, drawFront, drawStreet, FH, FW, SH, SW } from './art/street';
import { drawWalk, WH } from './art/walk';
import { GROUND, heroesOn, titleOf, useTavern, type Hero } from './store';

export const still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Draws a picture again and again, about 15 times in a second, and faster while the camera or a person moves.
 * It stops while nobody can see it. People who do not want movement get one picture, which changes only when something on the page changes.
 */
function useLoop(ref: MutableRefObject<HTMLCanvasElement | null>, draw: (t: number, dt: number) => boolean, deps: unknown[]) {
  const latest = useRef(draw); latest.current = draw;
  const calm = useTavern((s) => s.settings.calm), once = useRef(() => {});
  useEffect(() => {
    const el = ref.current!; let frame = 0, last = 0, seen = true, fast = true;
    const run = (now: number) => { frame = requestAnimationFrame(run); if (!seen || now - last < (fast ? 30 : 66)) return; const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; fast = latest.current(now / 1000, dt); };
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }), size = new ResizeObserver(() => once.current());
    // The still picture shows a moment in which everybody has open eyes.
    once.current = () => { latest.current(still() ? 2.3 : performance.now() / 1000, still() ? 99 : 0); };
    once.current(); size.observe(el); watch.observe(el); if (!still()) frame = requestAnimationFrame(run);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); };
  }, [calm]);
  useEffect(() => { if (still()) once.current(); }, deps);
}
/** Gives the canvas as many pixels as the screen has, and returns the size of the box in those pixels. */
function fit(c: HTMLCanvasElement) { const k = Math.min(3, window.devicePixelRatio || 1), w = Math.max(1, Math.round(c.clientWidth * k)), h = Math.max(1, Math.round(c.clientHeight * k)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; return { g, w, h, k }; }
const sheet = (w: number, h: number) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return { c, g: c.getContext('2d')! }; };
const ease = (q: number) => (q < 0.5 ? 2 * q * q : 1 - (1 - q) ** 2 * 2);

/** The front of the tavern. "opening" starts the short scene: the door opens, and the view goes through it. */
export function StreetScene({ opening, enter, done }: { opening: boolean; enter: () => void; done: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), q = useRef(0), told = useRef(false), [hover, setHover] = useState(false);
  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(SW, SH); if (opening) q.current = Math.min(1, q.current + dt / 1.5);
    const o = q.current, zoom = 1 + ease(Math.max(0, (o - 0.35) / 0.65)) * 4.4; drawStreet(p.g, t, ease(Math.min(1, o / 0.45)), hover);
    const vw = SW / zoom, vh = SH / zoom, m = (zoom - 1) / 4.4, cx = SW / 2 + (DOOR.x + 20 - SW / 2) * Math.min(1, m * 1.3), cy = SH / 2 + (DOOR.y + 28 - SH / 2) * Math.min(1, m * 1.3);
    g.drawImage(p.c, Math.max(0, Math.min(SW - vw, cx - vw / 2)), Math.max(0, Math.min(SH - vh, cy - vh / 2)), vw, vh, 0, 0, w, h);
    if (o > 0.8) { g.fillStyle = `rgba(255,214,140,${((o - 0.8) * 5).toFixed(2)})`; g.fillRect(0, 0, w, h); }
    if (o >= 1 && !told.current) { told.current = true; done(); } return opening;
  }, [opening, hover]);
  const at = (e: { clientX: number; clientY: number }) => { const b = ref.current!.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * SW, y = ((e.clientY - b.top) / b.height) * SH; return x > DOOR.x - 8 && x < DOOR.x + DOOR.w + 8 && y > DOOR.y - 10 && y < DOOR.y + DOOR.h + 6; };
  return <canvas ref={ref} className={`scene street-scene ${hover ? 'can' : ''}`} role="img" aria-label="A tavern in the evening. Its windows shine, smoke rises from the chimney, and a black cat sits on a barrel under the sign." onPointerMove={(e) => setHover(at(e))} onPointerLeave={() => setHover(false)} onClick={(e) => { if (at(e)) enter(); }} />;
}

// ---- The room ----
export type Focus = { at: 'floor' } | { at: 'bar' } | { at: 'draft'; h: Looks | null } | { at: 'arrive' | 'hero'; id: string };
interface Move { h: Looks; path: { x: number; y: number }[]; out: boolean; done: () => void }
let start: ((m: Omit<Move, 'path'>, seat: boolean) => void) | null = null;
/** Lets a character walk from the bar to a chair ("sit") or out of the door ("leave"). It ends at once for people who do not want movement. A second press ends the walk early. */
export const act = (h: Looks, what: 'sit' | 'leave') => new Promise<void>((done) => { if (!start || still()) return done(); document.querySelector('.scene-box')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); start({ h, out: what === 'leave', done }, what === 'sit'); });

/** Which character sits on which chair. */
export function seating(heroes: Hero[], floor: string) {
  const main = heroes.filter((h) => floor === GROUND || h.role === 'main'), side = heroes.filter((h) => !main.includes(h)), a = seatsFor(true), b = seatsFor(false);
  return [...main.slice(0, a.length).map((h, i) => ({ h, seat: a[i].i })), ...side.slice(0, b.length).map((h, i) => ({ h, seat: b[i].i }))];
}
const FAR = 0.36;
export function RoomScene({ floor, focus }: { floor: string; focus: Focus }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), cam = useRef<{ x: number; y: number; z: number }>(null), door = useRef(0), move = useRef<Move>(null), way = useRef(0), ended = useRef<{ id: string; out: boolean }>(null), view = useRef({ x: 0, y: 0, w: RW, h: RH });
  const heroes = useTavern((s) => s.heroes), campaigns = useTavern((s) => s.campaigns), here = heroesOn({ heroes, campaigns }, floor), seats = seating(here, floor);
  const [hot, setHot] = useState<{ spot: NonNullable<RoomState['glow']>; name: string; x: number; y: number } | null>(null), quiet = focus.at === 'draft';
  const id = 'id' in focus ? focus.id : '', person = here.find((h) => h.id === id), chair = seats.find((s) => s.h.id === id)?.seat, stands = focus.at === 'arrive' || (focus.at === 'hero' && chair === undefined);

  useEffect(() => {
    start = (m, seat) => {
      const old = move.current; if (old) { move.current = null; old.done(); return; }
      const at = seats.find((s) => s.h.id === m.h.id), s = at && SEATS[at.seat], bar = stands || !s, from = bar ? BAR : { x: s.x, y: s.view === 'front' ? 158 : 222 };
      const gap = { x: 293, y: 154 }, low = { x: 293, y: 222 }, path = [from];
      if (seat && s) { if (s.view === 'front') path.push({ x: s.x, y: 154 }, { x: s.x, y: 160 }); else path.push(gap, low, { x: s.x, y: 222 }); }
      else { if (!bar && s.view === 'back') path.push(low, gap); path.push({ x: OUT.x, y: 152 }, OUT); }
      way.current = 0; move.current = { ...m, path };
    };
    return () => { start = null; };
  });
  // After a walk, the character stays in the new place until the page changes.
  useEffect(() => { ended.current = null; }, [focus.at, id]);
  // Nobody has to wait for a walk that cannot be seen any more.
  useEffect(() => () => { move.current?.done(); move.current = null; }, []);

  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(RW, RH), m = move.current, actors: Actor[] = []; let hide = '', target = { x: RW / 2, y: RH / 2, z: 1 }, want = 0;
    if (focus.at === 'bar') target = { x: 157, y: 96, z: 2 }; else if (focus.at === 'draft') target = focus.h ? { x: 180, y: 120, z: 2 } : { x: 157, y: 92, z: 2.4 }; else if (focus.at === 'arrive') target = { x: 196, y: 118, z: 1.7 }; else if (focus.at === 'hero') target = chair === undefined ? { x: BAR.x, y: 122, z: 2.4 } : { x: SEATS[chair].x, y: SEATS[chair].y - 26, z: 2.4 };
    if (m) {
      // The walk takes at most two and a half seconds, also for a long way.
      const parts = m.path.slice(1).map((b, i) => Math.hypot(b.x - m.path[i].x, b.y - m.path[i].y)), all = parts.reduce((a, b) => a + b, 0), speed = Math.max(80, all / 2.5); way.current += dt * speed; let left = way.current, i = 0; while (i < parts.length && left > parts[i]) left -= parts[i++];
      hide = m.h.id; target = { x: RW / 2, y: RH / 2, z: 1 };
      if (i >= parts.length) { move.current = null; ended.current = { id: m.h.id, out: m.out }; hide = m.out ? m.h.id : ''; m.done(); }
      else { const a = m.path[i], b = m.path[i + 1], q = left / (parts[i] || 1), side = Math.abs(b.x - a.x) > 2, x = a.x + (b.x - a.x) * q; if (m.out && x > OUT.x - 60) want = 1; actors.push({ h: m.h, x, y: a.y + (b.y - a.y) * q, view: side ? 'side' : b.y < a.y ? 'back' : 'front', step: side ? Math.floor(t * 9) % 8 : 0, flip: b.x < a.x }); if (m.out) target = { x: Math.max(RW / 2, x), y: RH / 2, z: 1.15 }; }
    } else if (ended.current) { hide = ended.current.out ? ended.current.id : ''; target = { x: RW / 2, y: RH / 2, z: 1 }; }
    else if (focus.at === 'draft' && focus.h) actors.push({ h: focus.h, x: BAR.x, y: BAR.y, view: 'front' });
    else if (stands && person) { hide = person.id; actors.push({ h: person, x: BAR.x, y: BAR.y, view: 'front' }); }
    door.current += Math.max(-dt * 4, Math.min(dt * 4, want - door.current));
    const c = cam.current ??= target, f = still() ? 1 : 1 - Math.exp(-dt / FAR * 2.2); c.x += (target.x - c.x) * f; c.y += (target.y - c.y) * f; c.z += (target.z - c.z) * f; const moving = !!m || Math.abs(target.z - c.z) > 0.004 || Math.abs(target.x - c.x) > 0.3; if (!moving) cam.current = { ...target };
    drawRoom(p.g, t, { hue: hueOf(floor), seated: seats.filter((s) => s.h.id !== hide), actors, keep: true, door: door.current, glow: quiet || m ? undefined : hot?.spot });
    // The view keeps the shape of its box, and it never shows more than the room.
    const z = Math.max(c.z, 1), vw = RW / z, vh = Math.min(RH, (vw * h) / w), v = view.current = { x: Math.max(0, Math.min(RW - vw, c.x - vw / 2)), y: Math.max(0, Math.min(RH - vh, c.y - vh / 2)), w: vw, h: vh };
    g.drawImage(p.c, v.x, v.y, v.w, v.h, 0, 0, w, h); return moving;
  }, [floor, focus.at, id, hot, heroes, campaigns, quiet && focus.h?.race, quiet && focus.h?.cls]);

  const find = (e: { clientX: number; clientY: number }) => {
    if (quiet || move.current) return null; const b = ref.current!.getBoundingClientRect(), v = view.current, x = v.x + ((e.clientX - b.left) / b.width) * v.w, y = v.y + ((e.clientY - b.top) / b.height) * v.h, inside = (q: { x: number; y: number; w: number; h: number }) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h;
    const at = { x: e.clientX - b.left, y: e.clientY - b.top }, who = [...seats].reverse().find((s) => inside(seatBox(s.seat))); if (who) return { spot: who.seat, name: titleOf(who.h), ...at };
    if (inside(SPOTS.stairs)) return { spot: 'stairs' as const, name: 'Staircase', ...at }; if (inside(SPOTS.keep)) return { spot: 'keep' as const, name: 'Barkeep: make a character', ...at }; if (inside(SPOTS.door)) return { spot: 'door' as const, name: 'Front door', ...at }; return null;
  };
  const choose = (e: { clientX: number; clientY: number }) => { if (move.current) { const m = move.current; move.current = null; m.done(); return; } const s = find(e); setHot(null); if (!s) return; if (typeof s.spot === 'number') go(`floor/${floor}/hero/${seats.find((q) => q.seat === s.spot)!.h.id}`); else go(s.spot === 'stairs' ? 'stairs' : s.spot === 'keep' ? `floor/${floor}/bar` : ''); };
  const n = seats.length, text = focus.at === 'draft' ? 'The barkeep listens to you behind the bar.' : focus.at === 'bar' ? 'The barkeep cleans a mug behind the bar.' : person ? `${titleOf(person)} ${stands ? 'stands at the bar' : 'sits at the table'}.` : `The room of the tavern, with a staircase, a bar, a fire, a door and a long table. ${n === 0 ? 'All chairs are empty.' : n === 1 ? 'One character sits here.' : `${n} characters sit here.`}`;
  return <section className={`scene-box ${focus.at === 'floor' ? 'full' : 'part'}`} aria-label="Picture of the tavern"><canvas ref={ref} className={`scene ${hot ? 'can' : ''}`} role="img" aria-label={text} onPointerMove={(e) => { if (e.pointerType !== 'touch') { const s = find(e); if (s?.spot !== hot?.spot || s) setHot(s); } }} onPointerLeave={() => setHot(null)} onClick={choose} />{hot && <span className="scene-name" aria-hidden="true" style={{ left: hot.x, top: hot.y }}>{hot.name}</span>}</section>;
}

/** The tables of one floor, as a small picture for the staircase. */
export function FloorPicture({ floor, heroes }: { floor: string; heroes: Hero[] }) {
  const ref = useRef<HTMLCanvasElement>(null), key = heroes.map((h) => `${h.id}${h.race}${h.cls}${h.role}`).join();
  useEffect(() => { const p = sheet(RW, RH); drawRoom(p.g, 2.3, { hue: hueOf(floor), seated: seating(heroes, floor), actors: [], keep: true, door: 0 }); const c = ref.current!; c.width = RW; c.height = 110; c.getContext('2d')!.drawImage(p.c, 0, -114); }, [floor, key]);
  return <canvas ref={ref} className="scene floor-picture" aria-hidden="true" />;
}

export function FrontPicture({ hover }: { hover: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null);
  useLoop(ref, (t) => { const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(FW, FH); drawFront(p.g, t, hover); g.drawImage(p.c, 0, 0, w, h); return false; }, [hover]);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
export function WalkScene({ h }: { h: Hero }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), from = useRef(0);
  useLoop(ref, (t) => { const { g, w, h: high } = fit(ref.current!), wide = Math.max(60, Math.round((w / high) * WH)); let p = paper.current; if (!p || p.c.width !== wide) p = paper.current = sheet(wide, WH); from.current ||= t; drawWalk(p.g, wide, t - from.current, h, still()); g.drawImage(p.c, 0, 0, w, high); return false; }, [h.race, h.cls, h.id]);
  return <canvas ref={ref} className="scene" role="img" aria-label={`${titleOf(h)} walks on a road through hills and forests.`} />;
}
