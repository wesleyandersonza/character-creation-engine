/** The barkeep in pixel art, for the bar and for the adventure: breathing, blinking, looking around, speaking, and doing the one small thing that only they do. */
import { getDecor } from './art/decor';
import { backPic, bodyPic, facePic, PORTRAIT, type Eyes } from './art/portrait';
import { Pic } from './art/px';
import { still } from './Scene';

const walls = new Map<string, HTMLCanvasElement>();
export const wallOf = (decor: string) => { let c = walls.get(decor); if (!c) { const d = getDecor(decor), p = new Pic(PORTRAIT.w, PORTRAIT.h); d.wall(p, PORTRAIT.w, PORTRAIT.h); walls.set(decor, (c = p.lit(d.base, [{ x: 96, y: 30, r: 110, c: d.light, k: 0.9 }]).canvas())); } return c; };

type G = CanvasRenderingContext2D;
const px = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const shape = (g: G, x: number, y: number, rows: string[], ink: Record<string, string>) => rows.forEach((r, j) => [...r].forEach((k, i) => { if (ink[k]) px(g, x + i, y + j, 1, 1, ink[k]); }));
const COIN = [[' ooo ', 'oyyyo', 'oywyo', 'oyyyo', ' ooo '], [' oo ', 'oyyo', 'oywo', 'oyyo', ' oo '], [' o ', 'oyo', 'owo', 'oyo', ' o '], [' oo ', 'oyyo', 'owyo', 'oyyo', ' oo ']], GOLD = { o: '#945418', y: '#f8cc4c', w: '#fff4a8' };
const NOTE = ['  aaa', '  a a', '  a a', 'aaaaa', 'aa aa'], PUFF = [' bb ', 'baab', 'baab', ' bb '];
/** What only this barkeep does. "t" runs all the time, and each habit has its own beat. */
const HABITS: ((g: G, t: number) => void)[] = [
  // Bram: a gleam runs along his moustache.
  (g, t) => { const q = (t % 7) / 0.7; if (q < 1) { const x = 44 + q * 44; px(g, x, 71, 2, 1, '#fff0c0'); px(g, x + 1, 72, 1, 1, '#ffd890'); } },
  // Hilde: the stone of her circlet shines.
  (g, t) => { const q = (t % 5) / 0.8; if (q < 1) { const n = Math.round(Math.sin(q * 3.14) * 3); px(g, 64 - n, 25, n * 2 + 1, 1, '#e8fff0'); px(g, 64, 25 - n, 1, n * 2 + 1, '#e8fff0'); } },
  // Sorin: small silver stars come and go around him.
  (g, t) => { for (let i = 0; i < 4; i++) { const q = (t * 0.22 + i / 4) % 1, n = Math.round(Math.sin(q * 3.14) * 2), x = [14, 96, 22, 102][i], y = [70, 26, 20, 64][i] - q * 6; if (n) { px(g, x - n, y, n * 2 + 1, 1, '#c8e0f4'); px(g, x, y - n, 1, n * 2 + 1, '#ffffff'); } } },
  // Ozra: she flips a coin.
  (g, t) => { const q = (t % 4.5) / 1.3; if (q < 1) { const y = 98 - Math.sin(q * 3.14) * 62, f = COIN[Math.floor(q * 18) % 4]; shape(g, 96 - f[0].length / 2, y, f, GOLD); } },
  // Zefira: a small flame dances in the air beside her.
  (g, t) => { const f = Math.floor(t * 7) % 3, x = 98, y = 78 + Math.round(Math.sin(t * 1.4) * 3); shape(g, x - 3, y - 8, [['   r   ', '  rr   ', ' rror  ', ' rooor ', 'rooyoor', 'royyyor', ' oyyyo ', '  yyy  '], ['    r  ', '   rr  ', '  rorr ', ' roror ', 'rooyoor', 'royyyor', ' oyyyo ', '  yyy  '], ['  r    ', '  rr r ', ' rrorr ', ' roooor', 'rooyoor', 'royyyor', ' oyyyo ', '  yyy  ']][f], { r: '#c83c48', o: '#f08c34', y: '#fff08c' }); },
  // Pip: the smell of a fresh pie rises in front of him.
  (g, t) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const q = ((t * 0.35 + k / 3) % 1), y = 108 - q * 40 - i; if (Math.sin(q * 3.14) > 0.3) px(g, 88 + k * 7 + Math.sin((i + t * 4) * 0.7 + k) * 2, y, 1, 1, i % 3 ? '#f0e6c8' : '#d4c4a4'); } },
  // Vask: smoke comes out of his nose.
  (g, t) => { const c = t % 6; if (c < 2.4) for (let i = 0; i < 4; i++) { const q = c / 2.4 - i * 0.12; if (q > 0 && q < 0.85) { const n = 1 + Math.floor(q * 3); shape(g, 104 + q * 6 - n, 60 - q * 26 - i, PUFF, { a: '#c8c4cc', b: '#8c84a0' }); } } },
  // Berta: the light runs over her glasses.
  (g, t) => { const q = (t % 6) / 0.6; if (q < 1) for (const [x, r] of [[55, 8], [75, 6]]) for (let j = -5; j <= 5; j++) { const X = x - r + q * r * 2 - j * 0.5; if (Math.hypot(X - x, j * 1.15) < r - 1) px(g, X, 57 + j, 2, 1, '#ffffff'); } },
  // Fizz: one of his tools throws sparks.
  (g, t) => { const c = t % 3.4; if (c < 0.9) for (let i = 0; i < 8; i++) { const a = i * 0.8 + Math.floor(t * 3), r = c * 16 * (0.5 + (i % 3) * 0.3); px(g, 74 + Math.cos(a) * r, 96 - Math.abs(Math.sin(a)) * r + c * c * 12, 1 + (i % 2), 1 + (i % 2), i % 3 ? '#ffe078' : '#90dcf4'); } },
  // Ilse: notes of a song rise beside them.
  (g, t) => { for (let i = 0; i < 3; i++) { const q = (t * 0.2 + i / 3) % 1; if (q > 0.08 && q < 0.88) shape(g, 98 + Math.sin(q * 7 + i) * 4, 92 - q * 78, NOTE, { a: ['#fcdc78', '#98dcb0', '#f4a49c'][i] }); } },
];
const TALK = [0, 1, 2, 1, 3, 2, 1, 0, 1, 3, 1, 2];
/** Paints the barkeep on a grid of 112 x 112. Without a decor, the wall stays empty. */
export function paintKeep(g: G, t: number, who: number, decor: string | null, speaks: boolean) {
  const calm = still(), own = t + who * 1.7, beat = own % 13, blink = own % 3.7, slow = Math.sin(own * 1.5);
  const eyes: Eyes = calm ? 'open' : blink < 0.07 || (blink > 0.15 && blink < 0.21) ? 'half' : blink < 0.15 ? 'shut' : beat > 4.6 && beat < 5.7 ? 'side' : beat > 8.2 && beat < 8.9 ? 'up' : beat > 11.4 && beat < 11.9 && !speaks ? 'wink' : 'open', talk = speaks && !calm ? TALK[Math.floor(t * 9) % TALK.length] : 0;
  // The shoulders rise first, and the head follows. While somebody speaks, the head nods a little.
  const body = calm || slow > -0.1 ? 0 : 1, head = calm ? 0 : (Math.sin(own * 1.5 - 0.7) > -0.1 ? 0 : 1) + (speaks && Math.floor(t * 9) % 12 === 4 ? 1 : 0);
  g.imageSmoothingEnabled = false; if (decor) g.drawImage(wallOf(decor), 0, 0);
  g.drawImage(backPic(who).canvasOnce(), 0, head); g.drawImage(bodyPic(who).canvasOnce(), 0, body); g.drawImage(facePic(who, eyes, talk).canvasOnce(), 0, head);
  if (!calm) HABITS[who](g, own);
}
