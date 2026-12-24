import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const read = () => location.hash.replace(/^#\/?/, '');
let now = typeof location === 'undefined' ? '' : read();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
const still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The camp fills the opening page and is a small picture on the menu. The styles need to know which of the two is on the screen. */
const camp = () => (document.querySelector('.stage') ? 'full' : document.querySelector('.camp') ? 'small' : 'none');
let latest: ViewTransition | undefined;
let packed = false;
/** After the character has packed the camp, the next page fades in without the movement of the scene. */
export const fadeNext = () => { packed = true; };
/** Measures how far the scene of the opening page reaches past the camp, so that the movement can start or end exactly at the edges of the screen. */
function measure() {
  const r = document.querySelector('.stage .view')?.getBoundingClientRect(), part = (n: number, of: number) => `${(-100 * Math.max(0, n)) / of}%`;
  if (r?.width) document.documentElement.style.setProperty('--edges', `${part(r.top, r.height)} ${part(r.left, r.width)} ${part(window.innerHeight - r.bottom, r.height)}`);
}

/** Changes the screen, and lets the old one fade softly into the new one. It changes at once for people who do not want movement. */
export function softly(change: () => void) {
  const apply = () => flushSync(change);
  if (!document.startViewTransition || document.hidden || still()) return apply();
  const root = document.documentElement, before = packed ? '' : camp();
  packed = false;
  measure();
  const t = latest = document.startViewTransition(() => { apply(); measure(); root.dataset.camp = before ? `${before}-${camp()}` : 'packed'; });
  // A second change can stop the first fade. That is fine, because the screen has already changed.
  t.ready.catch(() => undefined);
  t.finished.catch(() => undefined).then(() => { if (latest === t) delete root.dataset.camp; });
}
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { if (read() !== now) softly(() => { now = read(); listeners.forEach((l) => l()); }); });

/** The parts of the address after the # sign, for example ["hero", id, "play"]. */
export const useRoute = () => useSyncExternalStore(subscribe, () => now).split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
export const go = (path: string, replace = false) => {
  if (replace) { history.replaceState(null, '', `#/${path}`); window.dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = `#/${path}`;
};
