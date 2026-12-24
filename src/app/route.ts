import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const read = () => location.hash.replace(/^#\/?/, '');
let now = typeof location === 'undefined' ? '' : read();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); };
const still = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The scene of the camp fills the whole screen, so it fades more slowly than a normal page. */
const scene = () => !!document.querySelector('.stage');
let latest: ViewTransition | undefined;

/** Changes the screen, and lets the old one fade softly into the new one. It changes at once for people who do not want movement. */
export function softly(change: () => void) {
  const apply = () => flushSync(change);
  if (!document.startViewTransition || document.hidden || still()) return apply();
  const root = document.documentElement, before = scene();
  const t = latest = document.startViewTransition(() => { apply(); if (scene() !== before) root.dataset.fade = 'slow'; else delete root.dataset.fade; });
  // A second change can stop the first fade. That is fine, because the screen has already changed.
  t.ready.catch(() => undefined);
  t.finished.catch(() => undefined).then(() => { if (latest === t) delete root.dataset.fade; });
}
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { if (read() !== now) softly(() => { now = read(); listeners.forEach((l) => l()); }); });

/** The parts of the address after the # sign, for example ["hero", id, "play"]. */
export const useRoute = () => useSyncExternalStore(subscribe, () => now).split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
/** Goes back to the page before. If a person opened this page directly, there is no page of the app before it, and then the first page opens. */
const START = typeof history === 'undefined' ? 0 : history.length;
export const back = () => {
  const nav = (window as { navigation?: { canGoBack?: boolean } }).navigation;
  if (nav?.canGoBack ?? history.length > START) history.back(); else go('', true);
};
export const go = (path: string, replace = false) => {
  if (replace) { history.replaceState(null, '', `#/${path}`); window.dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = `#/${path}`;
};
