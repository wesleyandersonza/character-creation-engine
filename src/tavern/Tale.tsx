/**
 * The adventure on the screen. The barkeep looks at the player from the upper left, and speaks below the portrait.
 * There are no buttons for the answers: the player picks up a thing in the picture, and then chooses where to use it.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { paintDie } from './art/crystal';
import { usePages } from './art/pages';
import { KEEPS } from './art/people';
import { PORTRAIT } from './art/portrait';
import { paintKeep, wallOf } from './Keep';
import { BOX, drawTale, GOLD, PLACE_NAMES, readyPages, SH, SW, thingBox, type Mood, type Stage } from './art/tale';
import type { Act, TaleScene } from './game/play';
import type { Target } from './game/ways';
import { VOICES } from './keepers';
import { ease, fit, lay, sheet, still, useLoop } from './Scene';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), listed = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} or ${l.at(-1)}`);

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
    const el = ref.current!, { g, w, h } = fit(el), H = 200, W = Math.max(90, Math.round((w / h) * H)); let p = paper.current; if (!p || p.c.width !== W) p = paper.current = sheet(W, H); q.current += dt / 4.2; const k = q.current; if (k >= 1 || still()) { stop(); return false; }
    const big = Math.max(0, (k - 0.66) / 0.34), rise = ease(Math.min(1, k / 0.2)), dark = Math.min(1, k * 1.9), fast = 0.7 + Math.min(1, k / 0.66) ** 2.4 * 15; turn.current += dt * fast; p.g.clearRect(0, 0, W, H);
    if (big < 0.5) { p.g.drawImage(wallOf(decor), 0, 0, W, H); p.g.save(); p.g.translate(Math.round(W / 2 - PORTRAIT.w), H - PORTRAIT.h * 2 + 40); p.g.scale(2, 2); paintKeep(p.g, t, who, null, k < 0.5); p.g.restore(); p.g.fillStyle = `rgba(14,8,28,${(0.35 + dark * 0.6).toFixed(2)})`; p.g.fillRect(0, 0, W, H); }
    const cx = W / 2, cy = H * (0.86 - 0.34 * rise), r = 15 + rise * 21 + Math.min(1, k / 0.66) * 12 + big ** 3 * Math.hypot(W, H) * 1.3;
    if (big < 0.75) { p.g.save(); p.g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { p.g.fillStyle = `rgba(130,110,255,${(0.05 + k * 0.05).toFixed(3)})`; const R = r * (1.2 + i * 0.26) + Math.sin(t * 5 + i) * 2; for (let j = -R; j < R; j += 2) { const v = Math.round(Math.sqrt(Math.max(0, R * R - j * j)) / 2) * 2; p.g.fillRect(Math.round(cx - v), Math.round(cy + j), v * 2, 2); } } p.g.restore(); for (let i = 0; i < 46; i++) { const a = i * 2.4 + turn.current * (0.5 + (i % 3) * 0.2), u = ((i * 37) % 100) / 100, R = r + 8 + u * 66 * (1 - big); p.g.fillStyle = ['#a8f0ff', '#d8b0ff', '#ffffff', '#ffc8f0'][i % 4]; const n = i % 5 === 0 ? 2 : 1; p.g.fillRect(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R * 0.62), n + Math.round(fast / 5), n); } }
    const d = p.g.getImageData(0, 0, W, H); paintDie(d, cx, cy, r, [turn.current, 0.5 + turn.current * 0.31, 0.2 + Math.sin(turn.current * 0.4) * 0.3], Math.min(1, big * 1.5), Math.max(0, (big - 0.55) / 0.45)); if (big > 0.62) { const s = d.data, cut = (big - 0.62) / 0.38; for (let i = 3; i < s.length; i += 4) if (s[i] && ((i >> 2) * 7919) % 97 < cut * 97) s[i] = 0; } p.g.putImageData(d, 0, 0);
    g.clearRect(0, 0, w, h); g.drawImage(p.c, 0, 0, w, h); return true;
  }, []);
  return <div className="roll" aria-hidden="true" onPointerDown={stop}><canvas ref={ref} /></div>;
}
/** A small crystal that turns the story back by one scene. */
function BackDie({ label, press }: { label: string; press: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), hot = useRef(false), turn = useRef(0.5);
  useLoop(ref, (_, dt) => { const c = ref.current!, n = 56; if (c.width !== n) { c.width = n; c.height = n; } const g = c.getContext('2d')!; turn.current -= Math.min(dt, 0.1) * (hot.current ? 4 : 0.6); const d = g.createImageData(n, n); paintDie(d, n / 2, n / 2, 25, [turn.current, 0.5, 0.2]); g.putImageData(d, 0, 0); return hot.current; }, []);
  return <button type="button" className="back-die" aria-label={label} onClick={press} onPointerEnter={() => { hot.current = true; }} onPointerLeave={() => { hot.current = false; }}><canvas ref={ref} aria-hidden="true" /><span aria-hidden="true">{label}</span></button>;
}

/** Paints the part of the stage that fits into the box. "top" is the height of the words that lie over the picture. Below them, the traveller and the creature are always complete. */
const view = (c: HTMLCanvasElement, top: number, draw: (g: CanvasRenderingContext2D) => void) => { const { g, w, h } = fit(c), k = w / c.clientWidth, s = Math.min(w / 376, (h - top * k) / 290), vw = w / s, vh = h / s, x = vw > SW ? (SW - vw) / 2 : Math.max(0, Math.min(SW - vw, GOLD.x + 4 - vw / 2)), y = SH - vh; g.save(); g.scale(s, s); g.translate(-x, -y); draw(g); g.restore(); return { x, y, w: vw, h: vh }; };
/** The same for the last picture, which lies behind a page of text. */
const wideView = (c: HTMLCanvasElement, at: number, low: number, draw: (g: CanvasRenderingContext2D) => void) => { const { g, w, h } = fit(c), a = w / h, vh = a > SW / SH ? SW / a : SH, vw = vh * a, x = Math.max(0, Math.min(SW - vw, GOLD.x - vw * at)), y = (SH - vh) * low; g.save(); g.scale(w / vw, h / vh); g.translate(-x, -y); draw(g); g.restore(); };

/** The words beside the portrait. The box is as high as the portrait, so longer words can move, and a button shows that there is more. */
function Words({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [more, setMore] = useState(false), read = () => { const e = ref.current; if (e) setMore(e.scrollHeight - e.clientHeight - e.scrollTop > 6); };
  useEffect(() => { read(); const w = new ResizeObserver(read); w.observe(ref.current!); for (const e of ref.current!.children) w.observe(e); return () => w.disconnect(); }, []);
  const next = () => { const e = ref.current!; e.scrollBy({ top: e.clientHeight * 0.8, behavior: still() ? 'auto' : 'smooth' }); };
  return <section className="dialogue" aria-label="The barkeep"><div ref={ref} className="words" tabIndex={more ? 0 : -1} onScroll={read}>{children}</div>{more && <button type="button" className="more-words" onClick={next}>More<span aria-hidden="true"> ▾</span></button>}</section>;
}
// ---- One scene ----
interface Tip { x: number; y: number; low: boolean; title: string; text: string; tap?: boolean }
export function Tale({ scene, no, total, who, decor, back, backLabel, take }: { scene: TaleScene; no: number; total: number; who: number; decor: string; back: () => void; backLabel: string; /** The player has seen the end of the scene and goes on. */ take: (act: number) => void }) {
  const voice = VOICES[who], [begin, setBegin] = useState(() => { const r = rolling && !still(); rolling = false; return r; }), [held, setHeld] = useState(-1), [near, setNear] = useState<Target | ''>(''), [act, setAct] = useState<Act | null>(null), [done, setDone] = useState(false), [taking, setTaking] = useState(false), [tip, setTip] = useState<Tip | null>(null), hot = useRef(-1), box = useRef<HTMLElement>(null), ref = useRef<HTMLCanvasElement>(null), here = usePages(), run = useRef({ q: 0, taken: 0, lit: [] as number[], since: 0, gone: false }), spots = useRef(new Map<string, HTMLButtonElement>()), bar = useRef<HTMLDivElement>(null), kind = useRef('mouse'), /** The target that a finger has touched once. */ armed = useRef<Target | ''>('');
  const options = held < 0 ? [] : scene.acts.filter((a) => a.thing === scene.things[held].id), targets: Target[] = act ? (done && !taking ? ['gold'] : []) : options.map((a) => a.target);
  /** The words lie over the upper part of the picture, so nothing that can be chosen is higher than this. */
  const away = { ...scene.away, y: Math.max(152, scene.away.y) };
  const nameOf = (t: Target) => (t === 'gold' ? scene.goldName : t === 'foe' ? scene.foe!.name : t === 'away' ? scene.away.name : 'yourself'), area = (t: Target) => (t === 'away' ? { x: away.x - 32, y: away.y - 32, w: 64, h: 64 } : t === 'gold' && scene.gold === 'door' ? { x: 204, y: 96, w: 122, h: 210 } : BOX[t]);
  const goOn = { tale: `Take ${scene.goldName}`, lake: 'Look at your face once more, and go on', door: 'Go through the gold door', throne: 'Take the gold crown' }[scene.kind];
  const stage: Stage = { place: scene.place, gold: scene.gold, foe: scene.foe?.id, things: scene.things.map((t) => t.id), away };
  useLoop(ref, (t, dt) => {
    const c = ref.current!, s = run.current, all = readyPages(stage); if (all) s.since += dt; if (act && !done) { s.q = Math.min(1, s.q + dt / 1.9); if (s.q >= 1) setDone(true); } if (taking) { s.taken = Math.min(1, s.taken + dt / 0.8); if (s.taken >= 1 && !s.gone) { s.gone = true; take(scene.acts.indexOf(act!)); } }
    let busy = !all || (!!act && !done); scene.things.forEach((_, i) => { const wave = !still() && !act && s.since > 0.6 + i * 0.22 && s.since < 1.3 + i * 0.22 ? 0.8 : 0, want = hot.current === i ? 1 : held >= 0 ? 0 : wave, n = s.lit[i] ?? 0; s.lit[i] = still() ? want : n + (want - n) * Math.min(1, dt * 9); if (Math.abs(want - s.lit[i]) > 0.02) busy = true; });
    const mood: Mood = { lit: s.lit, held: act ? (done ? held : -1) : held, targets, near, taken: ease(s.taken), back: 0, act: act && !done ? { q: s.q, thing: held, target: act.target, color: act.color, kind: act.intent ?? 'bless', react: act.react ?? 'rest', lost: !!act.lost } : undefined, after: done ? act!.react : undefined };
    // The stage fills the box. On a tall screen, its sides are outside.
    const v = view(c, bar.current?.offsetHeight ?? 0, (g) => drawTale(g, t, stage, mood));
    scene.things.forEach((k, i) => lay(spots.current.get(`t${k.id}`) ?? null, thingBox(i, scene.things.length), v, c)); for (const q of targets) lay(spots.current.get(q) ?? null, area(q), v, c); return busy || taking;
  }, [held, near, act, done, taking, scene, tip, here]);
  const show = (e: HTMLElement, title: string, text: string, tap?: boolean) => { const b = box.current!, w = b.clientWidth, half = Math.min(150, w / 2 - 8), high = e.offsetTop, end = high + e.offsetHeight + 8, /** Above it, the words are in the way. */ low = high < (bar.current?.offsetHeight ?? 0) + 140, y = !low ? high : end + 130 < b.clientHeight ? end : high + e.offsetHeight * 0.45; setTip({ x: Math.max(half + 6, Math.min(w - half - 6, e.offsetLeft + e.offsetWidth / 2)), y, low, title, text, tap }); }, hide = () => { setTip(null); setNear(''); hot.current = -1; };
  const aboutThing = (i: number) => { const l = scene.acts.filter((a) => a.thing === scene.things[i].id).map((a) => nameOf(a.target)); return `You can use it on ${listed(l)}.`; };
  const pick = (i: number) => { if (act) return; hide(); armed.current = ''; setHeld(held === i ? -1 : i); }, use = (a: Act) => { setTip(null); setNear(''); setAct(a); };
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !act) { hide(); setHeld(-1); } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [act]);
  // After an action, the gold thing is the only way on. So the keyboard goes there.
  useEffect(() => { if (done) spots.current.get('gold')?.focus({ preventScroll: true }); }, [done]);
  const put = (k: string) => (e: HTMLButtonElement | null) => { if (e) spots.current.set(k, e); else spots.current.delete(k); }, nod = (no + who) % 2 ? `${voice.nods[no % voice.nods.length]} ` : '', thing = held >= 0 ? scene.things[held].name : '';
  const words = act ? `${act.end}${act.reply}` : held >= 0 ? voice.holds[no % voice.holds.length] : scene.text;
  const say = (s: ReactNode) => <p className="says">“{s}”</p>;
  return (
    <div className="tale-page">
      {begin && <Roll who={who} decor={decor} done={() => setBegin(false)} />}
      <section ref={box} className="scene-box" aria-label="Picture of the adventure" onPointerDown={(e) => { kind.current = e.pointerType; }}>
        <canvas ref={ref} className="scene" role="img" aria-label={`A grey picture: ${PLACE_NAMES[scene.place]}. Only ${scene.goldName} has a colour${scene.foe ? `, and beside it is ${scene.foe.name}` : ''}.`} />
        {!act && scene.things.map((k, i) => <button key={k.id} ref={put(`t${k.id}`)} type="button" className="hotspot" aria-label={cap(k.name)} aria-pressed={held === i} onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType !== 'touch') { hot.current = i; if (held !== i) show(e.currentTarget, cap(k.name), aboutThing(i)); } }} onPointerLeave={hide} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { hot.current = i; if (held !== i) show(e.currentTarget, cap(k.name), aboutThing(i)); } }} onBlur={hide} />)}
        {!act && options.map((a) => { const look = (e: HTMLElement, tap?: boolean) => { setNear(a.target); show(e, cap(nameOf(a.target)), a.text, tap); }; return <button key={a.target} ref={put(a.target)} type="button" className={`hotspot aim ${a.target}`} aria-label={a.text} onClick={(e) => { if (kind.current === 'touch' && armed.current !== a.target && e.detail > 0) { look(e.currentTarget, true); armed.current = a.target; } else use(a); }} onPointerEnter={(e) => { if (e.pointerType !== 'touch') look(e.currentTarget); }} onPointerLeave={(e) => { if (e.pointerType !== 'touch') hide(); }} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) look(e.currentTarget); }} onBlur={hide} />; })}
        {done && !taking && <button ref={put('gold')} type="button" className="hotspot aim gold next" aria-label={goOn} onClick={() => { hide(); setTaking(true); }} onPointerEnter={() => setNear('gold')} onPointerLeave={() => setNear('')}><span className="go-on" aria-hidden="true">{goOn}</span></button>}
        {tip && <div className={`tip ${tip.low ? 'below' : ''}`} style={{ left: tip.x, top: tip.y } as CSSProperties} aria-hidden="true"><b>{tip.title}</b><span>{tip.text}</span>{tip.tap && <small>Tap once more to do it.</small>}</div>}
      </section>
      <div ref={bar} className="story">
        <Portrait who={who} decor={decor} words={begin ? voice.dice : words} />
        <Words key={act ? (done ? 'end' : 'act') : held}>
          <div className="story-head"><h1 className="small-head">{scene.title}</h1><div className="gold-way" role="img" aria-label={`Scene ${no} of ${total}`}>{Array.from({ length: total }, (_, i) => <span key={i} className={i < no - 1 ? 'gone' : i === no - 1 ? 'now' : ''} />)}</div></div>
          <div role="status">
            {act ? <><p>{act.end}</p>{done && <>{say(<>{nod}{act.reply}</>)}<p className="soft">{goOn}.</p></>}</>
              : held >= 0 ? <>{say(voice.holds[no % voice.holds.length].replace(/\{T\}/g, (_, at: number) => (at === 0 ? cap(thing) : thing)).replace(/([!?.] )([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase()))}<p className="soft">Now choose where you use {thing}: on {listed(options.map((a) => nameOf(a.target)))}. To put it back, choose it again.</p></>
                : <><p>{scene.text}</p>{say(voice.asks[no % voice.asks.length])}<p className="soft">Choose one of the things on the ground.</p></>}
          </div>
        </Words>
        <BackDie label={backLabel} press={back} />
      </div>
    </div>
  );
}
/** The hall of the Grey King, when the colours come back. */
export function TaleEnd({ things }: { things: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null), q = useRef(0), here = usePages();
  useLoop(ref, (t, dt) => { const stage: Stage = { place: 'throne', gold: 'crown', foe: 'king', things, away: { x: 0, y: 0 } }, all = readyPages(stage); if (all) q.current = still() ? 1 : Math.min(1, q.current + dt / 2.8); wideView(ref.current!, ref.current!.clientWidth >= 1000 ? 0.27 : 0.5, 0.7, (g) => drawTale(g, t, stage, { lit: [], held: -1, targets: [], near: '', taken: 0, back: ease(q.current) })); return q.current < 1; }, [here]);
  return <section className="scene-box" aria-label="Picture of the adventure"><canvas ref={ref} className="scene" role="img" aria-label="The colours come back into the hall of the Grey King." /></section>;
}
