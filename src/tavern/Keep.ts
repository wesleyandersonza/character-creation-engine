/** The barkeep with all details, for the adventure and for the bar. */
import { getDecor } from './art/decor';
import { bodyPic, facePic, PORTRAIT, type Eyes } from './art/portrait';
import { Pic } from './art/px';
import { still } from './Scene';

const walls = new Map<string, HTMLCanvasElement>();
export const wallOf = (decor: string) => { let c = walls.get(decor); if (!c) { const d = getDecor(decor), p = new Pic(PORTRAIT.w, PORTRAIT.h); d.wall(p, PORTRAIT.w, PORTRAIT.h); walls.set(decor, (c = p.lit(d.base, [{ x: 96, y: 40, r: 120, c: d.light, k: 0.9 }]).canvas())); } return c; };
/** Paints the barkeep: breathing, blinking, looking around, and speaking for a moment after new words. Without a decor, the wall stays empty. */
export function paintKeep(g: CanvasRenderingContext2D, t: number, who: number, decor: string | null, speaks: boolean) {
  const calm = still(), beat = t % 9.4, breath = calm ? 0 : Math.sin(t * 1.55), eyes: Eyes = calm ? 'open' : t % 3.9 < 0.14 || (t % 11.7 > 11.4 && t % 11.7 < 11.52) ? 'shut' : beat > 5 && beat < 6.1 ? 'left' : beat > 7.4 && beat < 8.2 ? 'right' : 'open', talk = speaks && !calm ? [0, 1, 2, 1, 0, 2, 1][Math.floor(t * 8.5) % 7] : 0;
  if (decor) { g.drawImage(wallOf(decor), 0, 0); const f = calm ? 0.2 : 0.17 + Math.sin(t * 7) * 0.02 + Math.sin(t * 11.3) * 0.02; g.fillStyle = `rgba(255,170,80,${f.toFixed(3)})`; for (const [r, x] of [[62, 104], [40, 110]]) for (let j = -r; j < r; j += 2) { const w = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; g.fillRect(x - w, 34 + j, w * 2, 2); } }
  g.drawImage(bodyPic(who).canvasOnce(), 0, breath > 0.2 ? 0 : 1); g.drawImage(facePic(who, eyes, talk).canvasOnce(), eyes === 'left' ? -1 : eyes === 'right' ? 1 : 0, (breath > 0 ? 0 : 1) + (talk === 2 ? 1 : 0));
}
