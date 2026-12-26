import { useSyncExternalStore } from 'react';

/**
 * How much room there is, counted in the size of the text. A tablet with very large text has as little room as a phone,
 * so it also gets the layout of a phone. The styles use the class names, and the components use "useRoom".
 */
const NAMES: Record<string, (w: number, h: number) => boolean> = {
  micro: (w) => w < 17, tiny: (w) => w < 22.5, narrow: (w) => w < 46, mid: (w) => w >= 46, side: (w) => w >= 67.5, wide: (w) => w >= 72, low: (w, h) => h < 32 && w >= 40,
};
/** Paper always gets the same layout, on every device. */
const PAPER = 50;
let width = 80;
/** The size of the text on the page. 100% in the settings is a little smaller than the normal text of a browser, so that more fits on the screen. */
export const textSize = (percent: number) => `${percent * 0.875}%`;
const listeners = new Set<() => void>();
export function measure(paper = false) {
  const root = document.documentElement, text = parseFloat(getComputedStyle(root).fontSize) || 16, height = window.innerHeight / text;
  width = paper ? PAPER : root.clientWidth / text;
  for (const [name, fits] of Object.entries(NAMES)) root.classList.toggle(name, fits(width, paper ? 80 : height));
  listeners.forEach((l) => l());
}
if (typeof window !== 'undefined') {
  measure();
  window.addEventListener('resize', () => measure());
  window.addEventListener('beforeprint', () => measure(true)); window.addEventListener('afterprint', () => measure());
}
/** True when the page is at least this wide. The unit is the size of the text (rem). */
export const useRoom = (rem: number) => useSyncExternalStore((l) => { listeners.add(l); return () => void listeners.delete(l); }, () => width >= rem);
