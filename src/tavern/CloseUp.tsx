/** A close scene: somebody behind a table, and things on it. A press on a thing shows what it means, and one button below then does it. */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Btn } from '../ui/controls';
import type { Looks } from './art/people';
import { PORTRAIT } from './art/portrait';
import { drawCloseup, FINE, paintKeep, planOf, spotBox, type ThingId } from '#stage';
import { ease, fit, lay, sheet, Sign, still, touch, useLoop } from './Scene';

export interface Option { id: ThingId; name: string; text: ReactNode; /** The word on the button that does it. */ word: string; act: () => void; /** More choices that belong to this thing. */ body?: ReactNode }
export function CloseUp({ title, hidden, who, decor, options, speech, foot, picture, picked, said }: { /** What the barkeep says, when nobody asks. */ said?: string; title: string; hidden?: boolean; who: number | Looks; decor: string; options: Option[]; speech: ReactNode; foot?: ReactNode; picture: string; picked?: (id: ThingId | '') => void }) {
  const [chosen, setChosen] = useState<ThingId | ''>(''), [hot, setHot] = useState(''), ref = useRef<HTMLCanvasElement>(null), paper = useRef<ReturnType<typeof sheet>>(null), face = useRef<ReturnType<typeof sheet>>(null), lit = useRef<number[]>([]), since = useRef(0), box = useRef<HTMLDivElement>(null), buttons = useRef(new Map<string, HTMLButtonElement>()), at = options.findIndex((o) => o.id === chosen), now = options[at];
  // The picture gets all the space above the text.
  useLayoutEffect(() => { const e = box.current!, app = e.closest<HTMLElement>('.app'), read = () => { app?.style.setProperty('--head', `${app.querySelector<HTMLElement>('.topbar')?.offsetHeight ?? 74}px`); app?.style.setProperty('--scene', `${Math.round(Math.max(innerHeight * 0.46, innerHeight - e.offsetHeight))}px`); }, watch = new ResizeObserver(read); read(); watch.observe(e); addEventListener('resize', read); return () => { watch.disconnect(); removeEventListener('resize', read); app?.style.removeProperty('--scene'); }; }, []);
  useLoop(ref, (t, dt) => {
    const c = ref.current!, { g, w, h } = fit(c), q = planOf(c.clientWidth, c.clientHeight, options.length); let p = paper.current; if (!p || p.c.width !== q.w * FINE || p.c.height !== q.h * FINE) p = paper.current = sheet(q.w, q.h); since.current += dt;
    let busy = false; options.forEach((o, i) => { const wave = touch() && !still() ? Math.max(0, Math.sin((since.current - 0.7 - i * 0.3) * 2.6)) * (since.current > 0.7 + i * 0.3 && since.current < 1.9 + i * 0.3 ? 0.9 : 0) : 0, want = o.id === hot ? 1 : wave, n = lit.current[i] ?? 0; lit.current[i] = still() ? want : n + (want - n) * Math.min(1, dt * 10); if (Math.abs(want - lit.current[i]) > 0.02) busy = true; });
    const state = { decor, who, speaks: !!said || since.current < 2.6, items: options.map((o) => o.id), chosen: at, lit: lit.current }, /** The pixel edition has a finer picture of the barkeeper for this view. */ keep = typeof who === 'number' && FINE === 1; drawCloseup(p.g, t, q, state, keep ? 'back' : undefined);
    // The view comes closer at the start.
    const z = still() ? 1 : 0.62 + 0.38 * ease(Math.min(1, since.current / 0.5)), k = (w / c.clientWidth) * q.scale; g.fillStyle = '#1c1018'; g.fillRect(0, 0, w, h); const u = k / z, ox = (w - q.w * u) / 2, oy = (h - q.h * u) / 2, blit = () => g.drawImage(p!.c, ox, oy, q.w * u, q.h * u); blit();
    if (keep) { const s = Math.max(1, Math.round((Math.min(1.02, (q.table + 4) / 112)) * u)), m = face.current ??= sheet(PORTRAIT.w, PORTRAIT.h); m.g.clearRect(0, 0, PORTRAIT.w, PORTRAIT.h); paintKeep(m.g, t, who as number, null, !!said || since.current < 2.6); g.save(); g.beginPath(); g.rect(0, 0, w, oy + (q.table + 1) * u); g.clip(); g.drawImage(m.c, Math.round(ox + (q.w / 2) * u - (PORTRAIT.w * s) / 2), Math.round(oy + (q.table + 3) * u - PORTRAIT.h * s), PORTRAIT.w * s, PORTRAIT.h * s); g.restore(); p.g.clearRect(0, 0, q.w, q.h); drawCloseup(p.g, t, q, state, 'things'); blit(); }
    c.parentElement!.toggleAttribute('data-tight', q.spots.length > 1 && q.spots[0].y === q.spots[1].y && q.scale * (q.spots[1].x - q.spots[0].x) < 118); options.forEach((o, i) => lay(buttons.current.get(o.id) ?? null, spotBox(q.spots[i]), { x: 0, y: 0, w: c.clientWidth / q.scale, h: c.clientHeight / q.scale }, c)); return busy || since.current < 0.6 || at >= 0;
  }, [chosen, hot, decor, typeof who === 'number' ? who : `${who.id}${who.race}${who.cls}`, options.length]);
  const choose = (id: ThingId) => { const next = id === chosen ? '' : id; setChosen(next); picked?.(next); };
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setChosen(''); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);
  return <>
    <section className="scene-box" aria-label={picture}><canvas ref={ref} className="scene" role="img" aria-label={picture} />
      {said && !now && <span className="bubble beside" aria-hidden="true">{said}</span>}
      {options.map((o, i) => <button key={o.id} ref={(e) => { if (e) buttons.current.set(o.id, e); else buttons.current.delete(o.id); }} type="button" className="hotspot" data-tour={!now && i === 0 ? 'ways' : undefined} aria-label={o.name} aria-pressed={o.id === chosen} onClick={() => choose(o.id)} onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHot(o.id); }} onPointerLeave={() => setHot('')} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setHot(o.id); }} onBlur={() => setHot('')}><Sign s={{ sign: o.name, hover: true }} /></button>)}</section>
    <section ref={box} className="table-say"><div className="say-in">
      <h1 className={hidden ? 'sr' : 'small-head'}>{title}</h1>
      {now ? <div role="group" aria-label={now.name} className="say-now"><div role="status"><h2>{now.name}</h2><p>{now.text}</p></div>{now.body}<div className="row"><Btn look="main" data-tour="ways" onClick={now.act}>{now.word}</Btn><Btn onClick={() => { setChosen(''); picked?.(''); }}>Put it back</Btn></div></div>
        : <div className="say-now">{speech}<div className="row between"><p className="soft">Choose something on the table to see what it is.</p>{foot}</div></div>}</div></section>
  </>;
}
