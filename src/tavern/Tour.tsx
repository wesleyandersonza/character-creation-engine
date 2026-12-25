/** The tour for the first visit: a gold arrow that hovers over the next place, and a gold line around it. */
import { useEffect, useRef } from 'react';
import { Btn } from '../ui/controls';
import { setTour } from './store';

const ARROW = ['..OOOOO..', '..OgGdO..', '..OgGdO..', '..OgGdO..', '..OgGdO..', 'OOOgGdOOO', 'OggGGGddO', '.OgGGGdO.', '..OgGdO..', '...OGO...', '....O....'], INK: Record<string, string> = { O: '#3a2410', g: '#ffe9a0', G: '#f2bf3c', d: '#c88a1c' };
const Arrow = () => <svg viewBox="0 0 9 11" shapeRendering="crispEdges" aria-hidden="true">{ARROW.flatMap((row, y) => [...row].map((c, x) => (INK[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={INK[c]} /> : null)))}</svg>;

/** "quiet" shows only the arrow and the line. The text is then only for a screen reader. */
export function Tour({ target, text, quiet }: { target: string; text: string; quiet?: boolean }) {
  const box = useRef<HTMLDivElement>(null), arrow = useRef<HTMLDivElement>(null), words = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0, last = ''; const follow = () => {
      frame = requestAnimationFrame(follow); const e = document.querySelector(target), b = box.current, a = arrow.current; if (!b || !a) return; const q = e?.getBoundingClientRect(), on = !!q && q.width > 0; b.hidden = a.hidden = !on; if (!on) return;
      // The arrow stands above the place. When there is no room above it, it stands inside the upper part.
      words.current?.classList.toggle('up', q.top + q.height / 2 > innerHeight * 0.55); const sign = e?.querySelector('.sign.top')?.getBoundingClientRect().top ?? q.top; const key = [q.left, q.top, q.width, q.height].map(Math.round).join(); if (key === last) return; last = key; b.style.cssText = `left:${q.left - 6}px;top:${q.top - 6}px;width:${q.width + 12}px;height:${q.height + 12}px`; a.style.cssText = `left:${q.left + q.width * (e?.matches('.hotspot') ? 0.5 : 0.88)}px;top:${Math.max(64, sign - 10)}px`;
    };
    follow(); return () => cancelAnimationFrame(frame);
  }, [target]);
  // The "?" button moves above the text of the tour.
  useEffect(() => { const e = words.current!, app = e.closest<HTMLElement>('.app'), read = () => app?.style.setProperty('--foot', e.classList.contains('up') ? '0px' : `${e.offsetHeight + 16}px`), watch = new ResizeObserver(read), move = new MutationObserver(read); read(); watch.observe(e); move.observe(e, { attributeFilter: ['class'] }); return () => { watch.disconnect(); move.disconnect(); app?.style.removeProperty('--foot'); }; }, []);
  // A place that is outside the screen comes into view.
  useEffect(() => { const t = setTimeout(() => { const e = document.querySelector(target), q = e?.getBoundingClientRect(); if (e && q && (q.top < 60 || q.bottom > innerHeight)) e.scrollIntoView({ block: 'center' }); }, 350); return () => clearTimeout(t); }, [target]);
  return <><div ref={box} className="tour-box" aria-hidden="true" hidden /><div ref={arrow} className="tour-arrow" aria-hidden="true" hidden><Arrow /></div>
    <aside ref={words} className={quiet ? 'sr' : 'tour-text'} aria-label="Tour"><p role="status">{text}</p>{!quiet && <Btn onClick={() => setTour(false)}>Skip the tour</Btn>}</aside></>;
}
