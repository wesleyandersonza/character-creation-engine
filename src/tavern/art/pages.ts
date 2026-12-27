/**
 * The pictures of the adventure. Every edition brings its own set: pixel art, or paintings in the manner of a medieval manuscript.
 * A picture is loaded when a scene needs it. Until then, the scene leaves it out. Every picture can also be had in grey, for the world without colours.
 */
import { useEffect, useState } from 'react';
import { ANSWER_COLOURS, PAGES, PIXELS } from '#pages';
import type { Theme } from '../game/colours';

/** The pixels of a picture in one unit of the stage, or 0 for a painting. */
export { ANSWER_COLOURS, PIXELS };
export const urlOf = (name: string): string | undefined => PAGES[name];
export const PAGE_NAMES = Object.keys(PAGES);

type Look = CanvasImageSource;
interface Page { img: HTMLImageElement; ready: boolean; grey?: HTMLCanvasElement; tints?: Map<Theme, HTMLCanvasElement> }
const pages = new Map<string, Page>(), heard = new Set<() => void>();
export function page(name: string): Page {
  let p = pages.get(name); if (p) return p;
  const img = new Image(); p = { img, ready: false }; pages.set(name, p); const own = p;
  img.onload = () => { own.ready = true; heard.forEach((f) => f()); }; img.src = urlOf(name) ?? ''; return p;
}
/** The picture, or nothing while it is not here yet. */
export const look = (name: string): Look | undefined => { const p = page(name); return p.ready ? p.img : undefined; };
/** The grey of the Grey King: a warm grey like the paint of a grisaille. Light colours stay light, so that the lines stay clear. */
export const greyOf = (r: number, g: number, b: number) => { const l = Math.max(0, Math.min(1, (r * 0.33 + g * 0.52 + b * 0.15 - 16) / 234)) ** 0.66 * 226 + 12; return [l * 1.012, l, l * 0.965] as const; };
export function greyLook(name: string): Look | undefined {
  const p = page(name); if (!p.ready) return; if (p.grey) return p.grey;
  const w = p.img.naturalWidth, h = p.img.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(p.img, 0, 0);
  const d = g.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const [r, q, b] = greyOf(a[i], a[i + 1], a[i + 2]); a[i] = r; a[i + 1] = q; a[i + 2] = b; }
  g.putImageData(d, 0, 0); if (name.startsWith('place-')) for (const [k, o] of pages) if (k.startsWith('place-') && k !== name) o.grey = undefined; return (p.grey = c);
}
/** Two pigments for each theme, from dark to light: the first for most colours, and the second for yellow and brown ones. */
type RGB = [number, number, number];
const PIGMENT: Record<Theme, [RGB[], RGB[]]> = {
  red: [[[52, 10, 18], [176, 30, 34], [226, 104, 84], [252, 232, 214]], [[62, 26, 12], [176, 88, 34], [232, 166, 84], [253, 238, 208]]],
  blue: [[[14, 20, 58], [34, 74, 164], [112, 160, 220], [228, 238, 248]], [[24, 38, 66], [72, 112, 158], [164, 194, 214], [240, 242, 236]]],
  green: [[[12, 38, 24], [36, 112, 58], [124, 176, 92], [234, 242, 214]], [[44, 44, 16], [122, 124, 44], [196, 190, 98], [246, 242, 210]]],
  gold: [[[58, 34, 10], [178, 120, 26], [236, 190, 84], [255, 244, 212]], [[66, 28, 14], [170, 84, 36], [226, 160, 96], [254, 238, 214]]],
  violet: [[[30, 14, 52], [98, 48, 146], [170, 124, 204], [240, 230, 248]], [[54, 14, 44], [146, 54, 112], [212, 132, 172], [250, 230, 240]]],
};
const STOPS = [0, 0.34, 0.66, 1], shade = (p: RGB[], l: number, i: number) => { const k = l < STOPS[1] ? 0 : l < STOPS[2] ? 1 : 2, q = (l - STOPS[k]) / (STOPS[k + 1] - STOPS[k]); return p[k][i] + (p[k + 1][i] - p[k][i]) * q; };
/** Where a figure has skin. A red cheek has the same colour as a red robe, so it only counts when there is skin around it. */
function skinOf(a: Uint8ClampedArray, w: number, h: number): Uint8Array {
  const plain = new Uint8Array(w * h), out = new Uint8Array(w * h), sum = new Int32Array((w + 1) * (h + 1)), R = Math.round(w / 55);
  for (let y = 0, n = 0; y < h; y++) for (let x = 0, row = 0; x < w; x++, n++) { const i = n * 4, r = a[i], q = a[i + 1], b = a[i + 2]; plain[n] = a[i + 3] && r > 150 && q > 118 && r > q && q > b && r - b > 30 && r - b < 120 && q - b < (r - b) * 0.62 ? 1 : 0; row += plain[n]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; }
  for (let y = 0, n = 0; y < h; y++) for (let x = 0; x < w; x++, n++) { const i = n * 4; if (!a[i + 3]) continue; const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(w, x + R + 1), y1 = Math.min(h, y + R + 1), k = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); out[n] = plain[n] ? (k > 0.12 ? 1 : 0) : k > 0.4 && a[i] > a[i + 1] && a[i] > a[i + 2] ? 1 : 0; }
  return out;
}
/** The picture in the pigments of one theme. Stone, bone and paper stay almost grey, skin gets its own colour back, and everything that has a colour takes the colour of the theme. */
export function tintLook(name: string, theme: Theme): Look | undefined {
  const p = page(name); if (!p.ready) return; const old = p.tints?.get(theme); if (old) return old;
  const w = p.img.naturalWidth, h = p.img.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(p.img, 0, 0);
  const d = g.getImageData(0, 0, w, h), a = d.data, [one, two] = PIGMENT[theme], flesh = /^(you|foe-)/.test(name) ? skinOf(a, w, h) : undefined;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3]) {
    const r = a[i], q = a[i + 1], b = a[i + 2], hi = Math.max(r, q, b), lo = Math.min(r, q, b), l = (r * 0.33 + q * 0.52 + b * 0.15) / 255, k = Math.min(1, 0.16 + Math.max(0, (hi - lo) / Math.max(hi, 50) - 0.1) / 0.26), skin = flesh?.[i >> 2], ramp = r >= q && q > b + (r - b) * 0.42 ? two : one, grey = greyOf(r, q, b);
    for (let j = 0; j < 3; j++) a[i + j] = skin ? grey[j] + (a[i + j] - grey[j]) * 0.7 : grey[j] + (shade(ramp, l, j) - grey[j]) * k;
  }
  g.putImageData(d, 0, 0); if (name.startsWith('place-') && name !== 'place-throne') for (const [k, o] of pages) if (k.startsWith('place-') && k !== name && k !== 'place-throne') o.tints = undefined;
  // Two themes are enough: the one before the answer, and the one after it.
  const all = (p.tints ??= new Map<Theme, HTMLCanvasElement>()); if (all.size > 1) all.delete(all.keys().next().value!); all.set(theme, c); return c;
}
/** Paints one more picture in a theme, before it is needed. So the work spreads over many frames. */
export const mixTint = (names: string[], theme: Theme) => { const n = names.find((k) => page(k).ready && !page(k).tints?.has(theme)); if (n) tintLook(n, theme); };
/** Loads pictures that will be needed soon. */
export const fetchPages = (names: string[]) => names.forEach((n) => { if (urlOf(n)) page(n); });
/** Counts the pictures that have arrived, so that a still picture is painted again when a part of it arrives. */
export const onPage = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export function usePages() { const [n, set] = useState(0); useEffect(() => { const f = () => set((k) => k + 1); heard.add(f); return () => { heard.delete(f); }; }, []); return n; }
