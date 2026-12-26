/**
 * The painted pictures of the adventure, in the manner of a medieval manuscript. The scripts in "scripts/art" paint them with the Scriptorium tool.
 * A picture is loaded when a scene needs it. Until then, the scene leaves it out. Every picture can also be had in grey, for the world without colours.
 */
import { useEffect, useState } from 'react';

const FILES = import.meta.glob<string>('./pages/*.webp', { eager: true, query: '?url', import: 'default' });
export const urlOf = (name: string) => FILES[`./pages/${name}.webp`];
export const PAGE_NAMES = Object.keys(FILES).map((k) => k.slice(8, -5));

type Look = CanvasImageSource;
interface Page { img: HTMLImageElement; ready: boolean; grey?: HTMLCanvasElement }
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
/** Loads pictures that will be needed soon. */
export const fetchPages = (names: string[]) => names.forEach((n) => { if (urlOf(n)) page(n); });
/** Counts the pictures that have arrived, so that a still picture is painted again when a part of it arrives. */
export function usePages() { const [n, set] = useState(0); useEffect(() => { const f = () => set((k) => k + 1); heard.add(f); return () => { heard.delete(f); }; }, []); return n; }
