/** Light from behind: a warm edge around a person or a thing, in three hard steps, as in old video games. */
const cache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>(), PAD = 14;
const paper = (w: number, h: number) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return { c, g: c.getContext('2d')! }; };
function make(src: HTMLCanvasElement, x: number, y: number, w: number, h: number, color: string): HTMLCanvasElement {
  const shape = paper(w + PAD * 2, h + PAD * 2), out = paper(w + PAD * 2, h + PAD * 2); shape.g.drawImage(src, x, y, w, h, PAD, PAD, w, h); shape.g.globalCompositeOperation = 'source-in'; shape.g.fillStyle = color; shape.g.fillRect(0, 0, w + PAD * 2, h + PAD * 2);
  for (const [r, a] of [[12, 0.16], [8, 0.24], [5, 0.38], [2, 0.8]]) { const one = paper(w + PAD * 2, h + PAD * 2); for (let i = 0; i < 20; i++) one.g.drawImage(shape.c, Math.round(Math.cos(i * 0.314) * r), Math.round(Math.sin(i * 0.314) * r)); out.g.globalAlpha = a; out.g.drawImage(one.c, 0, 0); }
  // The light stays behind the thing, so the thing itself is cut out of it.
  out.g.globalAlpha = 1; out.g.globalCompositeOperation = 'destination-out'; out.g.drawImage(shape.c, 0, 0); return out.c;
}
/** Draws the light around a part of a picture. "q" is its strength, from 0 to 1. */
export function halo(g: CanvasRenderingContext2D, src: HTMLCanvasElement, from: { x: number; y: number; w: number; h: number }, at: { x: number; y: number }, q: number, color: string) {
  if (q <= 0) return; const all = cache.get(src) ?? new Map<string, HTMLCanvasElement>(); cache.set(src, all); const key = `${from.x},${from.y},${from.w},${from.h},${color}`; let c = all.get(key); if (!c) all.set(key, (c = make(src, from.x, from.y, from.w, from.h, color)));
  g.save(); g.globalAlpha = Math.min(1, q); g.globalCompositeOperation = 'screen'; g.drawImage(c, at.x - PAD, at.y - PAD); g.restore();
}
const boxes = new Map<string, HTMLCanvasElement>();
/** The same light around a simple form: a box, a round ball or a door with a round top. */
export function haloBox(g: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, q: number, color: string, form: 'box' | 'ball' | 'door' = 'box') {
  if (q <= 0) return; const key = `${b.w}|${b.h}|${form}`; let c = boxes.get(key);
  if (!c) { const p = paper(b.w, b.h); p.g.fillStyle = '#fff'; if (form === 'box') p.g.fillRect(0, 0, b.w, b.h); else for (let y = 0; y < b.h; y++) { const r = b.w / 2, d = form === 'ball' || y < r ? Math.sqrt(Math.max(0, r * r - (y + 0.5 - r) ** 2)) : r; p.g.fillRect(Math.round(r - d), y, Math.round(d * 2), 1); } boxes.set(key, (c = p.c)); }
  halo(g, c, { x: 0, y: 0, w: b.w, h: b.h }, b, q, color);
}
