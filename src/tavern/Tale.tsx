/**
 * The adventure on the screen. The barkeep looks at the player from the upper left, and speaks below the portrait.
 * There are no plain buttons for the answers: every answer is a thing on the ground, and the player uses it on the gold thing.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PIXELS, usePages } from './art/pages';
import { KEEPS } from './art/people';
import { PORTRAIT } from './art/portrait';
import { paintCrystal, paintKeep, wallOf, FINE } from '#stage';
import { BOX, drawTale, GOLD, PLACE_NAMES, readyPages, SH, SW, thingBox, type Mood, type Stage, type Tint } from './art/tale';
import type { Act, TaleScene } from './game/play';
import { THEMES } from './game/colours';

import { VOICES } from './keepers';
import { ease, fit, lay, sheet, still, useLoop } from './Scene';

// ---- The portrait ----
/** The barkeep in a window of any shape. Every pixel of the picture has the same size on the screen. */
export function Portrait({ who, decor, words, name = true }: { who: number; decor: string; words: string; name?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), left = useRef(0); useEffect(() => { left.current = Math.min(6, 0.8 + words.length * 0.03); }, [words]);
  useLoop(ref, (t, dt) => { left.current -= dt; const { g, w, h } = fit(ref.current!), p = paper.current ??= sheet(PORTRAIT.w, PORTRAIT.h), k = Math.max(1, Math.ceil(Math.max(w / PORTRAIT.w, h / PORTRAIT.h) - 0.12)), W = PORTRAIT.w * k; p.g.clearRect(0, 0, PORTRAIT.w, PORTRAIT.h); paintKeep(p.g, t, who, decor, left.current > 0); g.fillStyle = '#1c1018'; g.fillRect(0, 0, w, h); g.drawImage(p.c, Math.round((w - W) * 0.55), Math.round((h - W) * 0.55), W, W); return false; }, [who, decor]);
  return <figure className="portrait"><canvas ref={ref} className="scene" role="img" aria-label={`${KEEPS[who].name}, ${KEEPS[who].about}`} />{name && <figcaption>{KEEPS[who].name}</figcaption>}</figure>;
}

// ---- The crystal dice ----
let rolling = false;
/** The next scene of the game begins with the dice. */
export const rollDice = () => { rolling = true; };
/** The crystal turns slowly, then faster, and then it opens into the grey world. */
function Roll({ who, decor, done }: { who: number; decor: string; done: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), q = useRef(0), turn = useRef(0.4), end = useRef(false), stop = () => { if (!end.current) { end.current = true; done(); } }, paper = useRef<{ c: HTMLCanvasElement; g: CanvasRenderingContext2D }>(null);
  useLoop(ref, (t, dt) => {
    const el = ref.current!, { g, w, h } = fit(el), H = 200, W = Math.max(90, Math.round((w / h) * H)); let p = paper.current; if (!p || p.c.width !== W * FINE) p = paper.current = sheet(W, H); q.current += dt / 4.2; const k = q.current; if (k >= 1 || still()) { stop(); return false; }
    const big = Math.max(0, (k - 0.66) / 0.34), rise = ease(Math.min(1, k / 0.2)), dark = Math.min(1, k * 1.9), fast = 0.7 + Math.min(1, k / 0.66) ** 2.4 * 15; turn.current += dt * fast; p.g.clearRect(0, 0, W, H);
    if (big < 0.5) { p.g.drawImage(wallOf(decor), 0, 0, W, H); p.g.save(); p.g.translate(Math.round(W / 2 - PORTRAIT.w), H - PORTRAIT.h * 2 + 40); p.g.scale(2, 2); paintKeep(p.g, t, who, null, k < 0.5); p.g.restore(); p.g.fillStyle = `rgba(14,8,28,${(0.35 + dark * 0.6).toFixed(2)})`; p.g.fillRect(0, 0, W, H); }
    const cx = W / 2, cy = H * (0.86 - 0.34 * rise), r = 15 + rise * 21 + Math.min(1, k / 0.66) * 12 + big ** 3 * Math.hypot(W, H) * 1.3;
    if (big < 0.75 && FINE > 1) { const R = r * 2.1, s = p.g.createRadialGradient(cx, cy, r * 0.6, cx, cy, R); s.addColorStop(0, `rgba(255,214,120,${(0.3 + k * 0.3).toFixed(2)})`); s.addColorStop(1, 'rgba(255,190,90,0)'); p.g.fillStyle = s; p.g.fillRect(cx - R, cy - R, R * 2, R * 2); for (let i = 0; i < 46; i++) { const a = i * 2.4 + turn.current * (0.5 + (i % 3) * 0.2), q = r + 8 + (((i * 37) % 100) / 100) * 66 * (1 - big); p.g.fillStyle = ['#ffe9a8', '#f2c860', '#ffffff', '#f6b8a0'][i % 4]; p.g.beginPath(); p.g.arc(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.62, i % 5 === 0 ? 1.1 : 0.6, 0, 7); p.g.fill(); } }
    if (big < 0.75 && FINE === 1) { p.g.save(); p.g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { p.g.fillStyle = `rgba(130,110,255,${(0.05 + k * 0.05).toFixed(3)})`; const R = r * (1.2 + i * 0.26) + Math.sin(t * 5 + i) * 2; for (let j = -R; j < R; j += 2) { const v = Math.round(Math.sqrt(Math.max(0, R * R - j * j)) / 2) * 2; p.g.fillRect(Math.round(cx - v), Math.round(cy + j), v * 2, 2); } } p.g.restore(); for (let i = 0; i < 46; i++) { const a = i * 2.4 + turn.current * (0.5 + (i % 3) * 0.2), u = ((i * 37) % 100) / 100, R = r + 8 + u * 66 * (1 - big); p.g.fillStyle = ['#a8f0ff', '#d8b0ff', '#ffffff', '#ffc8f0'][i % 4]; const n = i % 5 === 0 ? 2 : 1; p.g.fillRect(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R * 0.62), n + Math.round(fast / 5), n); } }
    paintCrystal(p.g, W, H, cx, cy, r, [turn.current, 0.5 + turn.current * 0.31, 0.2 + Math.sin(turn.current * 0.4) * 0.3], Math.min(1, big * 1.5), Math.max(0, (big - 0.55) / 0.45)); if (big > 0.62 && FINE === 1) { const d = p.g.getImageData(0, 0, W, H); const s = d.data, cut = (big - 0.62) / 0.38; for (let i = 3; i < s.length; i += 4) if (s[i] && ((i >> 2) * 7919) % 97 < cut * 97) s[i] = 0; p.g.putImageData(d, 0, 0); }
    g.clearRect(0, 0, w, h); g.drawImage(p.c, 0, 0, w, h); return true;
  }, []);
  return <div className="roll" aria-hidden="true" onPointerDown={stop}><canvas ref={ref} /></div>;
}
/** A small crystal that turns the story back by one scene. */
function BackDie({ label, press }: { label: string; press: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), hot = useRef(false), turn = useRef(0.5);
  useLoop(ref, (_, dt) => { const c = ref.current!, n = 56 * Math.min(2, FINE); if (c.width !== n) { c.width = n; c.height = n; } const g = c.getContext('2d')!; turn.current -= Math.min(dt, 0.1) * (hot.current ? 4 : 0.6); g.clearRect(0, 0, n, n); paintCrystal(g, n, n, n / 2, n / 2, n * 0.446, [turn.current, 0.5, 0.2]); return hot.current; }, []);
  return <button type="button" className="back-die" aria-label={label} onClick={press} onPointerEnter={() => { hot.current = true; }} onPointerLeave={() => { hot.current = false; }}><canvas ref={ref} aria-hidden="true" /><span aria-hidden="true">{label}</span></button>;
}

/** Pixel art is painted on a small sheet and then made larger, so that light, stars and people all have the same pixels. */
const small = new WeakMap<HTMLCanvasElement, ReturnType<typeof sheet>>();
const paint = (c: HTMLCanvasElement, x: number, y: number, s: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const { g, w, h } = fit(c); if (!PIXELS) { g.save(); g.scale(s, s); g.translate(-x, -y); draw(g); g.restore(); return; }
  const k = s / PIXELS, W = Math.ceil(w / k) + 1, H = Math.ceil(h / k) + 1; let p = small.get(c); if (!p || p.c.width !== W || p.c.height !== H) small.set(c, (p = sheet(W, H, 1)));
  p.g.save(); p.g.scale(PIXELS, PIXELS); p.g.translate(-x, -y); draw(p.g); p.g.restore(); g.drawImage(p.c, 0, 0, W * k, H * k);
};
/** The nearest size that gives clean pixels. Below four screen pixels, half steps are allowed. */
const clean = (s: number) => { if (!PIXELS) return s; const k = s / PIXELS; return Math.max(1, k < 4 ? Math.floor(k * 2) / 2 : Math.floor(k)) * PIXELS; }, snap = (v: number) => (PIXELS ? Math.round(v * PIXELS) / PIXELS : v);
/** Paints the part of the stage that fits into the box. The traveller, the creature and all things on the ground are always complete. */
const view = (c: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D) => void) => { const { w, h } = fit(c), fits = Math.min(w / 376, h / (PIXELS && w > h * 1.2 && c.clientHeight > 480 ? 370 : 290)), s = fits < PIXELS ? fits : clean(fits), vw = w / s, vh = h / s, x = snap(vw > SW ? (SW - vw) / 2 : Math.max(0, Math.min(SW - vw, GOLD.x + 4 - vw / 2))), y = snap(SH - vh); paint(c, x, y, s, draw); return { x, y, w: vw, h: vh }; };
/** The same for the last picture, which lies behind a page of text. */
const wideView = (c: HTMLCanvasElement, at: number, low: number, draw: (g: CanvasRenderingContext2D) => void) => { const { w, h } = fit(c), a = w / h, vh = a > SW / SH ? SW / a : SH, vw = vh * a, x = Math.max(0, Math.min(SW - vw, GOLD.x - vw * at)), y = (SH - vh) * low; paint(c, snap(x), snap(y), w / vw, draw); };

/** The words beside the portrait. The box is as high as the portrait, so longer words can move, and a button shows that there is more. */
function Words({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [more, setMore] = useState(false), read = () => { const e = ref.current; if (e) setMore(e.scrollHeight - e.clientHeight - e.scrollTop > 6); };
  useEffect(() => { read(); const w = new ResizeObserver(read); w.observe(ref.current!); for (const e of ref.current!.children) w.observe(e); return () => w.disconnect(); }, []);
  const next = () => { const e = ref.current!; e.scrollBy({ top: e.clientHeight * 0.8, behavior: still() ? 'auto' : 'smooth' }); };
  return <section className="dialogue" aria-label="The barkeep"><div ref={ref} className="words" tabIndex={more ? 0 : -1} onScroll={read}>{children}</div>{more && <button type="button" className="more-words" onClick={next}>More<span aria-hidden="true"> ▾</span></button>}</section>;
}
// ---- One scene ----
interface Tip { x: number; y: number; title: string; text: string; tap?: boolean }
export function Tale({ scene, no, total, who, decor, back, backLabel, take, before, after }: { /** The colour of the world before this question, and after each of its answers. Without them, the world stays grey. */ before?: Tint; after?: (Tint | undefined)[]; scene: TaleScene; no: number; total: number; who: number; decor: string; back: () => void; backLabel: string; /** The player has seen the answer of the barkeep and goes on. */ take: (act: number) => void }) {
  const voice = VOICES[who], [begin, setBegin] = useState(() => { const r = rolling && !still(); rolling = false; return r; }), [chosen, setChosen] = useState(-1), [done, setDone] = useState(false), [near, setNear] = useState(false), [taking, setTaking] = useState(false), [tip, setTip] = useState<Tip | null>(null), hot = useRef(-1), box = useRef<HTMLElement>(null), page = useRef<HTMLDivElement>(null), ref = useRef<HTMLCanvasElement>(null), here = usePages(), run = useRef({ q: 0, taken: 0, lit: [] as number[], since: 0, gone: false }), spots = useRef(new Map<string, HTMLButtonElement>()), kind = useRef('mouse'), /** The object that a finger has touched once. */ armed = useRef(-1);
  const act = scene.acts[chosen] as Act | undefined, area = scene.gold === 'door' ? { x: 204, y: 96, w: 122, h: 210 } : BOX.gold;
  const goOn = { tale: `Take ${scene.goldName}`, lake: 'Look at your face, and go on', door: 'Go through the gold door', throne: 'Take the gold crown' }[scene.kind];
  const stage: Stage = { place: scene.place, gold: scene.gold, foe: scene.foe?.id, things: scene.things.map((t) => t.id), away: scene.away };
  useLoop(ref, (t, dt) => {
    const c = ref.current!, s = run.current, all = readyPages(stage); if (all) s.since += dt; if (act && !done) { s.q = Math.min(1, s.q + dt / 1.6); if (s.q >= 1) setDone(true); } if (taking) { s.taken = Math.min(1, s.taken + dt / 0.8); if (s.taken >= 1 && !s.gone) { s.gone = true; take(chosen); } }
    let busy = !all || (!!act && !done); scene.things.forEach((_, i) => { const wave = !still() && !act && s.since > 0.6 + i * 0.22 && s.since < 1.3 + i * 0.22 ? 0.8 : 0, want = act ? 0 : hot.current === i ? 1 : wave, n = s.lit[i] ?? 0; s.lit[i] = still() ? want : n + (want - n) * Math.min(1, dt * 9); if (Math.abs(want - s.lit[i]) > 0.02) busy = true; });
    const mood: Mood = { lit: s.lit, held: done ? chosen : -1, targets: done && !taking ? ['gold'] : [], near: near ? 'gold' : '', taken: ease(s.taken), back: 0, tint: after ? { old: before, next: act ? after[chosen] : undefined, flow: done ? 1 : act ? ease(Math.max(0, Math.min(1, (s.q - 0.4) / 0.56))) : 0 } : undefined, act: act && !done ? { q: s.q, thing: chosen, target: 'gold', color: after?.[chosen] ? THEMES[after[chosen]!.theme].light : act.color, kind: 'bless', react: act.react, lost: false } : undefined, after: done ? act!.react : undefined };
    // The stage fills the box. On a tall screen, its sides are outside.
    const v = view(c, (g) => drawTale(g, t, stage, mood));
    scene.things.forEach((_, i) => lay(spots.current.get(`t${i}`) ?? null, thingBox(i, scene.things.length), v, c)); if (done) lay(spots.current.get('gold') ?? null, area, v, c); return busy || taking;
  }, [act, near, done, taking, scene, tip, here]);
  const show = (e: HTMLElement, a: Act, tap?: boolean) => { const b = box.current!, w = b.clientWidth, half = Math.min(150, w / 2 - 8); setTip({ x: Math.max(half + 6, Math.min(w - half - 6, e.offsetLeft + e.offsetWidth / 2)), y: e.offsetTop, title: a.short, text: a.text, tap }); }, hide = () => { setTip(null); hot.current = -1; armed.current = -1; };
  const look = (e: HTMLElement, i: number, tap?: boolean) => { hot.current = i; show(e, scene.acts[i], tap); };
  // The words and the picture share all the room below the bar at the top.
  useLayoutEffect(() => { const e = page.current!, top = document.querySelector<HTMLElement>('.topbar'), read = () => e.style.setProperty('--bar', `${top?.offsetHeight ?? 0}px`); read(); if (!top) return; const w = new ResizeObserver(read); w.observe(top); return () => w.disconnect(); }, []);
  // After an answer, the gold thing is the only way on. So the keyboard goes there.
  useEffect(() => { if (done) spots.current.get('gold')?.focus({ preventScroll: true }); }, [done]);
  const put = (k: string) => (e: HTMLButtonElement | null) => { if (e) spots.current.set(k, e); else spots.current.delete(k); }, nod = (no + who) % 2 ? `${voice.nods[no % voice.nods.length]} ` : '';
  return (
    <div ref={page} className="tale-page">
      {begin && <Roll who={who} decor={decor} done={() => setBegin(false)} />}
      <section ref={box} className="scene-box" aria-label="Picture of the adventure" onPointerDown={(e) => { kind.current = e.pointerType; }}>
        <canvas ref={ref} className="scene" role="img" aria-label={`A grey picture: ${PLACE_NAMES[scene.place]}. Only ${scene.goldName} has a colour${scene.foe ? `, and beside it is ${scene.foe.name}` : ''}.`} />
        {!act && scene.acts.map((a, i) => <button key={a.thing} ref={put(`t${i}`)} type="button" className="hotspot answer" aria-label={`${a.short}: ${a.text}`} onClick={(e) => { if (kind.current === 'touch' && armed.current !== i && e.detail > 0) { look(e.currentTarget, i, true); armed.current = i; } else { hide(); setChosen(i); } }} onPointerEnter={(e) => { if (e.pointerType !== 'touch') look(e.currentTarget, i); }} onPointerLeave={(e) => { if (e.pointerType !== 'touch') hide(); }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) look(e.currentTarget, i); }} onBlur={hide}><span aria-hidden="true">{a.short}</span></button>)}
        {done && !taking && <button ref={put('gold')} type="button" className="hotspot aim gold next" aria-label={goOn} onClick={() => setTaking(true)} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}><span className="go-on" aria-hidden="true">{goOn}</span></button>}
        {tip && <div className="tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true"><b>{tip.title}</b><span>{tip.text}</span>{tip.tap && <small>Tap once more to choose this.</small>}</div>}
      </section>
      <div className="story">
        <Portrait who={who} decor={decor} words={begin ? voice.dice : act ? act.reply : scene.text} />
        <Words key={act ? 'act' : 'ask'}>
          <div className="story-head"><h1 className="small-head">{scene.title}</h1><div className="gold-way" role="img" aria-label={`Question ${no} of ${total}`}>{Array.from({ length: total }, (_, i) => <span key={i} className={i < no - 1 ? 'gone' : i === no - 1 ? 'now' : ''} />)}</div></div>
          <div role="status">{act ? <><p className="soft">You chose: {act.text}</p><p className="says">“{nod}{act.reply}”</p>{done && after?.[chosen] && <p className="soft">{THEMES[after[chosen]!.theme].words}, {before?.theme === after[chosen]!.theme ? 'becomes stronger' : 'flows into the picture'}.</p>}{done && <p className="soft">{goOn}.</p>}</> : <><p className="says">“{scene.text}”</p>{tip ? <p className="tip-words"><b>{tip.text}</b>{tip.tap && ' Tap once more to choose this.'}</p> : <p className="soft">Choose one of the things on the ground.</p>}<ul className="all-answers">{scene.acts.map((a) => <li key={a.thing} className={tip?.title === a.short ? 'on' : ''}><b>{a.short}</b> <span>{a.text}</span></li>)}</ul></>}</div>
        </Words>
        <BackDie label={backLabel} press={back} />
      </div>
    </div>
  );
}
/** The hall of the Grey King, when the colours come back. */
export function TaleEnd({ things, tint }: { things: string[]; tint?: Tint }) {
  const ref = useRef<HTMLCanvasElement>(null), q = useRef(0), here = usePages();
  useLoop(ref, (t, dt) => { const stage: Stage = { place: 'throne', gold: 'crown', foe: 'king', things, away: { x: 0, y: 0 } }, all = readyPages(stage); if (all) q.current = still() ? 1 : Math.min(1, q.current + dt / 2.8); wideView(ref.current!, ref.current!.clientWidth >= 1000 ? 0.27 : 0.5, 0.7, (g) => drawTale(g, t, stage, { lit: [], held: -1, targets: [], near: '', taken: 0, back: ease(q.current), tint: tint && { old: tint, flow: 0 } })); return q.current < 1; }, [here]);
  return <section className="scene-box" aria-label="Picture of the adventure"><canvas ref={ref} className="scene" role="img" aria-label="The colours come back into the hall of the Grey King." /></section>;
}
