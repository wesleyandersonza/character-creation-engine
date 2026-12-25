/** Shows the pixel art on the page: the street, the room with its camera, and the way through the world. */
import { useEffect, useRef, useState, type MutableRefObject, type CSSProperties, type PointerEvent as Point } from 'react';
import { Glyph } from '../ui/controls';
import { x } from '../ui/explain';
import { DECORS, type DecorId } from './art/decor';
import { signLook } from './art/signs';
import { barkeep, KEEPS, MID, type Looks } from './art/people';
import { drawCellar } from './art/cellar';
import { BAR, drawRoom, OUT, RW, SEATS, seatsFor, SPOTS, TOP, VH as RH, type Actor, type SpotId } from './art/room';
import { DOOR, drawFront, drawStreet, FH, FW, SH, SW } from './art/street';
import { drawPortal } from './art/portal';
import { drawTale, GOLD, PLACE_NAMES, TH, THING_WORDS, TW } from './art/tale';
import { drawWalk, WH } from './art/walk';
import { go } from '../app/route';
import { GROUND, heroesOn, lookOf, onWall, titleOf, useTavern, type Hero } from './store';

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

/** A button that lies on a place in the picture. The picture moves it to the right position. */
export interface Spot {
  id: string; box: { x: number; y: number; w: number; h: number }; label: string; press: () => void;
  /** The name. A place has a hanging sign. A person or a thing ("hover") has only light behind it and soft text while somebody points at it. */
  sign: string; more?: string; at?: 'top' | 'bottom'; hover?: boolean; tour?: string;
  /** The same choice is also in the text of the page, so the keyboard and a screen reader do not need it here. */ twin?: boolean; k?: string;
}
const Sign = ({ s }: { s: Pick<Spot, 'sign' | 'more' | 'at' | 'hover'> }) => <span className={`${s.hover ? 'whisper' : 'sign'} ${s.at ?? 'top'}`}><b>{s.sign}</b>{s.more && <span>{s.more}</span>}</span>;
/** The boards and chains of the hanging signs, in the style of a decor. */
export function signStyle(decor: DecorId): CSSProperties { const l = signLook(decor); return { '--board': l.board, '--chain': l.chain, '--sign-ink': l.ink, '--sign-shade': l.shade } as CSSProperties; }
/** Without a mouse, the light runs once over the things that somebody can press, so that a new player finds them. */
const touch = () => matchMedia('(hover: none)').matches;
function lay(e: HTMLButtonElement | null, b: Spot['box'] | undefined, v: { x: number; y: number; w: number; h: number }, c: HTMLCanvasElement) { if (!e || !b) return; const kx = c.clientWidth / v.w, ky = c.clientHeight / v.h, w = Math.max(56, b.w * kx), h = Math.max(56, b.h * ky), x = c.offsetLeft + (b.x + b.w / 2 - v.x) * kx - w / 2, y = c.offsetTop + (b.y + b.h / 2 - v.y) * ky - h / 2; Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); }
/** The part of a picture that fits into a box of another shape. It fills the box completely. */
const cover = (pw: number, ph: number, w: number, h: number, zoom: number) => { const a = w / h, vh = a >= pw / ph ? pw / zoom / a : ph / zoom; return { w: vh * a, h: vh }; };
/** The front of the tavern. "opening" starts the short scene: the door opens, and the view goes through it. */
export function StreetScene({ opening, enter, done }: { opening: boolean; enter: () => void; done: () => void }) {
  const spot = useRef<HTMLButtonElement>(null), view = useRef({ x: 0, y: 0, w: SW, h: SH });
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), q = useRef(0), told = useRef(false), glow = useRef(0), [hover, setHover] = useState(false);
  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(SW, SH); if (opening) q.current = Math.min(1, q.current + dt / 1.5);
    const o = q.current, zoom = 1 + ease(Math.max(0, (o - 0.35) / 0.65)) * 4.4; glow.current += ((hover ? 1 : 0) - glow.current) * (still() ? 1 : Math.min(1, dt * 9)); drawStreet(p.g, t, ease(Math.min(1, o / 0.45)), hover, Math.max(glow.current, touch() && !still() && !opening ? 0.35 + 0.35 * Math.sin(t * 2) : 0));
    const { w: vw, h: vh } = cover(SW, SH, w, h, zoom), m = (zoom - 1) / 4.4, cx = SW / 2 + (DOOR.x + 20 - SW / 2) * Math.min(1, m * 1.3), rest = vw < SW - 1 ? DOOR.x + 17 : SW / 2, cy = 132 + (DOOR.y + 28 - 132) * Math.min(1, m * 1.3), v = view.current = { x: Math.max(0, Math.min(SW - vw, (m ? cx : rest) - vw / 2)), y: Math.max(0, Math.min(SH - vh, cy - vh / 2)), w: vw, h: vh };
    g.drawImage(p.c, v.x, v.y, vw, vh, 0, 0, w, h); lay(spot.current, { x: DOOR.x - 4, y: DOOR.y - 4, w: DOOR.w + 8, h: DOOR.h + 6 }, v, ref.current!);
    if (o > 0.8) { g.fillStyle = `rgba(255,214,140,${((o - 0.8) * 5).toFixed(2)})`; g.fillRect(0, 0, w, h); }
    if (o >= 1 && !told.current) { told.current = true; done(); } return opening || Math.abs((hover ? 1 : 0) - glow.current) > 0.02;
  }, [opening, hover]);
  return <section className="scene-box" aria-label="Picture of the tavern"><canvas ref={ref} className="scene street-scene" role="img" aria-label="A tavern in the evening. Its windows shine, smoke rises from the chimney, and a black cat sits on a barrel under the sign." />
    {!opening && <button ref={spot} type="button" className="hotspot" data-tour="spot" aria-label="Open the door" onClick={enter} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}><Sign s={{ sign: 'Open the door', hover: true }} /></button>}</section>;
}

// ---- The room ----
export type SpotNear = SpotId;
export type Focus = { at: 'floor'; /** The view goes closer to this place. */ near?: SpotId | { id: string; box: Spot['box'] } } | { at: 'bar' } | { at: 'draft'; h: Looks | null } | { at: 'arrive' | 'hero'; id: string };
interface Move { h: Looks; path: { x: number; y: number }[]; out: boolean; done: () => void }
let start: ((m: Omit<Move, 'path'>, seat: boolean) => void) | null = null;
/** Lets a character walk from the bar to a chair ("sit") or out of the door ("leave"). It ends at once for people who do not want movement. A second press ends the walk early. */
export const act = (h: Looks, what: 'sit' | 'leave') => new Promise<void>((done) => { if (!start || still()) return done(); document.querySelector('.scene-box')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); start({ h, out: what === 'leave', done }, what === 'sit'); });

/** Which character sits on which chair. */
export function seating(heroes: Hero[], floor: string) {
  const main = heroes.filter((h) => floor === GROUND || h.role === 'main'), side = heroes.filter((h) => !main.includes(h)), a = seatsFor(true), b = seatsFor(false);
  return [...main.slice(0, a.length).map((h, i) => ({ h, seat: a[i].i })), ...side.slice(0, b.length).map((h, i) => ({ h, seat: b[i].i }))];
}
const FAR = 0.36, near = (f: Focus) => (f.at !== 'floor' ? undefined : typeof f.near === 'object' ? f.near.id : f.near);
/** The smallest part of the room that a narrow screen shows moves to the left and to the right: with a finger, with the two arrow buttons, or with the keyboard. */
export function RoomScene({ floor, focus, spots, aim = 160, cellar }: { floor: string; /** In the cellar, the picture shows the two walls. "fresh" is the new frame. */ cellar?: { fresh?: string }; focus: Focus; spots: Spot[]; /** The middle of the view on a narrow screen. */ aim?: number }) {
  const buttons = useRef(new Map<string, HTMLButtonElement>()), drag = useRef<{ x: number; from: number; far: boolean } | null>(null);
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), cam = useRef<{ x: number; y: number; z: number }>(null), door = useRef(0), move = useRef<Move>(null), way = useRef(0), ended = useRef<{ id: string; out: boolean }>(null), view = useRef({ x: 0, y: 0, w: RW, h: RH });
  const all = useTavern((s) => s), { heroes, campaigns } = all, here = heroesOn({ heroes, campaigns }, floor), seats = seating(here, floor), look = lookOf(all, floor);
  const [hot, setHot] = useState(''), lit = useRef<Record<string, number>>({}), since = useRef(0);
  const [mid, setMid] = useState(aim), [ends, setEnds] = useState('none'), quiet = focus.at === 'draft'; useEffect(() => setMid(aim), [aim]);
  const id = 'id' in focus ? focus.id : '', person = here.find((h) => h.id === id), chair = seats.find((s) => s.h.id === id)?.seat, stands = focus.at === 'arrive' || (focus.at === 'hero' && chair === undefined);

  useEffect(() => {
    start = (m, seat) => {
      const old = move.current; if (old) { move.current = null; old.done(); return; }
      const at = seats.find((s) => s.h.id === m.h.id), s = at && SEATS[at.seat], bar = stands || !s, from = bar ? BAR : { x: s.x, y: !s.main ? s.y : s.view === 'front' ? 158 : 222 };
      const gap = { x: 293, y: 154 }, low = { x: 293, y: 222 }, path = [from];
      if (seat && s) { if (!s.main) path.push({ x: s.x, y: s.y }); else if (s.view === 'front') path.push({ x: s.x, y: 154 }, { x: s.x, y: 160 }); else path.push(gap, low, { x: s.x, y: 222 }); }
      else { if (!bar && s.view === 'back') path.push(low, gap); path.push({ x: OUT.x, y: 152 }, OUT); }
      way.current = 0; move.current = { ...m, path };
    };
    return () => { start = null; };
  });
  // After a walk, the character stays in the new place until the page changes.
  useEffect(() => { ended.current = null; }, [focus.at, id]);
  // Nobody has to wait for a walk that cannot be seen any more.
  useEffect(() => () => { move.current?.done(); move.current = null; }, []);

  const hang = useRef(0), fresh = cellar?.fresh; useEffect(() => { hang.current = 0; }, [fresh]);
  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(RW, RH), m = move.current, actors: Actor[] = []; let hide = '', target = { x: RW / 2, y: RH / 2, z: 1 }, want = 0; const close = focus.at === 'floor' && focus.near ? (typeof focus.near === 'object' ? focus.near.box : SPOTS[focus.near]) : undefined;
    if (close) target = { x: close.x + close.w / 2, y: close.y + close.h / 2 + TOP, z: 1.9 }; else if (focus.at === 'floor') target = { x: mid, y: RH / 2, z: 1 }; else if (focus.at === 'bar') target = { x: 154, y: 104, z: 2 }; else if (focus.at === 'draft') target = focus.h ? { x: 180, y: 120, z: 2 } : { x: 157, y: 92, z: 2.4 }; else if (focus.at === 'arrive') target = { x: 232, y: 122, z: 1.35 }; else if (focus.at === 'hero') target = chair === undefined ? { x: BAR.x, y: 122, z: 2.4 } : { x: SEATS[chair].x, y: SEATS[chair].y - 26, z: 2.4 };
    if (focus.at !== 'floor') target.y += TOP;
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
    // The light behind things comes and goes softly.
    since.current += dt; const glow = lit.current; for (const q of spots) { const n = ['keep', 'ball', 'book', 'glass', 'brass'].indexOf(q.id), wave = n >= 0 && focus.at === 'floor' && !cellar && !still() && touch() ? Math.max(0, Math.sin((since.current - 0.6 - n * 0.35) * 2.4)) * (since.current < 0.6 + n * 0.35 + 1.3 && since.current > 0.6 + n * 0.35 ? 0.9 : 0) : 0, want = q.id === hot ? 1 : wave, now = glow[q.id] ?? 0; glow[q.id] = still() ? want : now + (want - now) * Math.min(1, dt * 10); }
    if (cellar) { hang.current = Math.min(1, hang.current + dt / 1.6); drawCellar(p.g, t, { fallen: onWall(heroes, 'fallen'), legend: onWall(heroes, 'legend'), fresh: fresh ? { id: fresh, q: still() ? 1 : hang.current } : undefined, lit: glow }); } else drawRoom(p.g, t, { ...look, time: all.past.length > 0, seated: seats.filter((s) => s.h.id !== hide), actors, door: door.current, lit: glow });
    // The view keeps the shape of its box, and it never shows more than the room.
    const tall = w < h, z = tall ? 1 + (Math.max(c.z, 1) - 1) * 0.3 : Math.max(c.z, 1), { w: vw, h: vh } = cover(RW, RH, w, h, z), v = view.current = { x: Math.max(0, Math.min(RW - vw, c.x - vw / 2)), y: Math.max(0, Math.min(RH - vh, c.y - vh * (focus.at !== 'floor' || close ? 0.3 : 0.5))), w: vw, h: vh };
    g.drawImage(p.c, v.x, v.y, v.w, v.h, 0, 0, w, h); for (const q of spots) lay(buttons.current.get(q.id) ?? null, { ...q.box, y: q.box.y + TOP }, v, ref.current!);
    const end = focus.at !== 'floor' || close || m ? 'none' : `${v.x > 4 ? 'left' : ''} ${v.x + v.w < RW - 4 ? 'right' : ''}`; if (end !== ends) setEnds(end); return moving || !!drag.current || (!!fresh && hang.current < 1) || spots.some((q) => Math.abs((glow[q.id] ?? 0) - (q.id === hot ? 1 : 0)) > 0.02);
  }, [floor, focus.at, near(focus), id, mid, spots, hot, heroes, campaigns, look.decor, look.who, all.past.length > 0, quiet && focus.h?.race, quiet && focus.h?.cls]);

  const free = focus.at === 'floor' && !focus.near, wide = () => view.current.w, turn = (to: number) => setMid(Math.max(wide() / 2, Math.min(RW - wide() / 2, to))), over = useRef(false);
  const down = (e: Point) => { over.current = false; if (free && wide() < RW - 4 && e.isPrimary) drag.current = { x: e.clientX, from: view.current.x + wide() / 2, far: false }; }, up = () => { drag.current = null; };
  const slide = (e: Point) => { const d = drag.current; if (!d || !e.isPrimary) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 10) d.far = over.current = true; if (d.far) turn(d.from - (dx / ref.current!.clientWidth) * wide()); };
  const n = seats.length, text = cellar ? `The cellar of the tavern. ${onWall(heroes, 'fallen').length} silver frames hang on the left wall above candles, and ${onWall(heroes, 'legend').length} gold frames hang on the right wall.` : focus.at === 'draft' ? 'The barkeep listens to you behind the bar.' : focus.at === 'bar' ? 'The barkeep cleans a mug behind the bar.' : person ? `${titleOf(person)} ${stands ? 'stands at the bar' : 'is here'}.` : `The room of the tavern, with a staircase, a bar, a fire, a door, a long table and a bookcase with a green crystal ball. ${n === 0 ? 'All chairs are empty.' : n === 1 ? 'One character sits here.' : `${n} characters sit here.`}`;
  // A click during a walk ends the walk. A click at the end of a swipe does nothing.
  const click = (e: { stopPropagation: () => void; preventDefault: () => void }) => { const m = move.current; if (over.current || m) { e.stopPropagation(); e.preventDefault(); } over.current = false; if (m) { move.current = null; m.done(); } };
  return (
    <section className="scene-box" aria-label="Picture of the tavern" onPointerDown={down} onPointerMove={slide} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} onClickCapture={click}>
      <canvas ref={ref} className="scene" role="img" aria-label={text} />
      {spots.map((s) => <button key={s.id} ref={(e) => { if (e) buttons.current.set(s.id, e); else buttons.current.delete(s.id); }} type="button" className={`hotspot ${s.hover ? 'person' : ''}`} data-tour={s.tour} {...(s.k ? x(s.k) : {})} {...(s.twin ? { 'aria-hidden': true, tabIndex: -1 } : { 'aria-label': s.label })} onClick={s.press} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHot(s.id); }} onPointerLeave={() => setHot((q) => (q === s.id ? '' : q))} onBlur={() => setHot((q) => (q === s.id ? '' : q))}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setHot(s.id); const v = view.current, m = s.box.x + s.box.w / 2; if (free && (m - s.box.w / 2 < v.x || m + s.box.w / 2 > v.x + v.w)) turn(m); }}><Sign s={s} /></button>)}
      {ends.includes('left') && <button type="button" className="look left" aria-label="Look to the left" onClick={() => turn(view.current.x + wide() / 2 - wide() * 0.75)}><Glyph name="road" /></button>}
      {ends.includes('right') && <button type="button" className="look right" aria-label="Look to the right" onClick={() => turn(view.current.x + wide() / 2 + wide() * 0.75)}><Glyph name="road" /></button>}
    </section>
  );
}

/** A part of one floor as a small picture: the tables for the plan of the house, or the fire for a kind of decor. */
export function FloorPicture({ floor, heroes, decor }: { floor: string; heroes: Hero[]; decor?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), look = lookOf(useTavern((s) => s), floor), kind = decor ?? look.decor, key = heroes.map((h) => `${h.id}${h.race}${h.cls}${h.role}`).join(), high = decor ? 150 : 124;
  useEffect(() => { // The pictures come one after another, so that the page can already be used.
    const n = Math.max(0, DECORS.findIndex((d) => d.id === decor)), t = setTimeout(() => { const c = ref.current; if (!c) return; const p = sheet(RW, RH); drawRoom(p.g, 2.3, { ...look, decor: kind, seated: seating(heroes, floor), actors: [], door: 0 }); c.width = decor ? 240 : RW; c.height = high; c.getContext('2d')!.drawImage(p.c, decor ? -170 : 0, decor ? -16 : TOP - 162); }, n * 30); return () => clearTimeout(t);
  }, [floor, key, kind, look.who]);
  return <canvas ref={ref} className="scene floor-picture" aria-hidden="true" />;
}
export function KeepPicture({ who }: { who: number }) {
  const ref = useRef<HTMLCanvasElement>(null); useEffect(() => { const c = ref.current!; c.width = 32; c.height = 40; c.getContext('2d')!.drawImage(barkeep(0, who).canvas(), 16 - MID, -4); }, [who]);
  return <canvas ref={ref} className="scene keep-picture" aria-hidden="true" title={KEEPS[who]?.name} />;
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

/** A scene of the adventure. The gold thing stays in the middle of the free part of the picture: beside the text on a wide screen, and above it on a narrow one. */
export function TaleScene({ place, thing, back }: { place: string; thing: string; back: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), bloom = useRef(0); useEffect(() => { if (!back) bloom.current = 0; }, [back]);
  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(TW, TH); bloom.current = back ? (still() ? 1 : Math.min(1, bloom.current + dt / 2.4)) : 0; drawTale(p.g, t, place, thing, ease(bloom.current));
    const { w: vw, h: vh } = cover(TW, TH, w, h, 1), side = ref.current!.clientWidth >= 1000, x = Math.max(0, Math.min(TW - vw, GOLD.x - vw * (side ? 0.26 : 0.5))), y = Math.max(0, Math.min(TH - vh, GOLD.y + 14 - vh / 2)); g.drawImage(p.c, x, y, vw, vh, 0, 0, w, h); return back && bloom.current < 1;
  }, [place, thing, back]);
  return <section className="scene-box" aria-label="Picture of the adventure"><canvas ref={ref} className="scene" role="img" aria-label={back ? 'The colours come back into the hall of the Grey King.' : `A grey picture: ${PLACE_NAMES[place]}. Only one thing is gold: ${THING_WORDS[thing] ?? thing}.`} /></section>;
}

let diving = false;
export const isDiving = () => diving && !still();
/** Goes into the crystal ball. */
export const dive = () => { diving = true; go('codex'); };
/** The world inside the crystal ball. At the start, the view falls into the ball. "turn" makes the mist rush each time it changes. */
export function CodexScene({ floor, turn, busy }: { floor: string; turn: string; busy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), room = useRef<ReturnType<typeof sheet>>(null), fall = useRef(diving && !still() ? 0 : 1), rush = useRef(0), way = useRef(0), all = useTavern((s) => s), look = lookOf(all, floor); useEffect(() => { diving = false; }, []); useEffect(() => { rush.current = 1; }, [turn]);
  useLoop(ref, (t, dt) => {
    const { g, w, h } = fit(ref.current!), high = 150, wide = Math.max(70, Math.round((w / h) * high)); let p = paper.current; if (!p || p.c.width !== wide) p = paper.current = sheet(wide, high);
    rush.current = busy ? 1 : Math.max(0, rush.current - dt * 1.3); way.current += dt * (0.35 + ease(rush.current) * 3.2); if (fall.current < 1) fall.current = Math.min(1, fall.current + dt / 1.5); const q = fall.current;
    if (q > 0.5 || q >= 1) { drawPortal(p.g, wide, high, still() ? 4 : way.current + 4, rush.current); g.drawImage(p.c, 0, 0, w, h); }
    if (q < 1) { // The room comes closer until the ball fills the screen. Then the world inside opens like a window.
      const k = room.current ??= sheet(RW, RH); if (q < 0.62) drawRoom(k.g, t, { ...look, seated: seating(heroesOn(all, floor), floor), actors: [], door: 0 }); const z = 1 + ease(Math.min(1, q / 0.62)) ** 2 * 15, { w: vw, h: vh } = cover(RW, RH, w, h, z), near = Math.min(1, (z - 1) / 3), x = Math.max(0, Math.min(RW - vw, RW / 2 + (312 - RW / 2) * near - vw / 2)), y = Math.max(0, Math.min(RH - vh, RH / 2 + (164 + TOP - RH / 2) * near - vh / 2));
      const open = Math.max(0, (q - 0.5) / 0.5) ** 2 * Math.hypot(w, h) * 0.56, step = Math.max(4, h / 60); g.save(); g.beginPath(); g.rect(0, 0, w, h); for (let v = -open; v < open; v += step) { const s = Math.round(Math.sqrt(Math.max(0, open * open - v * v)) / step) * step; g.rect(w / 2 - s, h / 2 + v, s * 2, step + 0.5); } g.clip('evenodd'); g.drawImage(k.c, x, y, vw, vh, 0, 0, w, h); g.restore();
    } return q < 1 || rush.current > 0;
  }, [turn, busy]);
  return <section className="scene-box" aria-label="Picture of the codex"><canvas ref={ref} className="scene" role="img" aria-label="A world of green mist inside the crystal ball. Old signs turn around a bright light." /></section>;
}
