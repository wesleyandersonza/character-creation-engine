/** The small flags at the top right: cloth on a metal rod, with a picture sewn onto it. The rod fits the decor of the floor. */
import type { DecorId } from './decor';
import { hex, Pic, ramp } from './px';
import { PX } from './signs';

export type FlagId = 'home' | 'tavern' | 'codex' | 'inspect' | 'undo' | 'settings';
export const FLAG = { w: 29, h: 37 };
const CLOTH: Record<FlagId, string> = { home: '#a83c38', tavern: '#a86a24', codex: '#2c7850', inspect: '#3c5c98', undo: '#6c4a80', settings: '#5a5468' };
const ROD: Record<DecorId, string> = { tavern: '#b08040', castle: '#d8b04c', forest: '#7c8c40', harbour: '#d8bc80', crypt: '#8c84a4' };
/** The pictures: "a" is light, "b" is gold, "c" is dark, and "d" is the colour of the cloth, but lighter. */
const ART: Record<FlagId, string[]> = {
  home: ['......a......', '.....aba.....', '....abbba.aa.', '...abbbbbaaa.', '..abbbbbbbaa.', '.aaaaaaaaaaa.', '..abbbbbbba..', '..abccbccba..', '..abccbccba..', '..abbbbccba..', '..aaaaaccaa..'],
  tavern: ['...aa.aaa....', '..aaaaaaaa...', '..aaaaaaaaa..', '..bbbbbbbbaa.', '..bcbbcbbb.a.', '..bcbbcbbb.a.', '..bcbbcbbb.a.', '..bcbbcbbbaa.', '..bcbbcbbb...', '..bbbbbbbb...', '..cccccccc...'],
  codex: ['....aaaaa....', '...addddda...', '..aaddaddda..', '..adaddadda..', '..adddadaaa..', '..addaddada..', '...addddda...', '....aaaaa....', '...bbbbbbb...', '....bcbcb....', '...bbbbbbb...'],
  inspect: ['...aaaaa.....', '..addddda....', '.addaaddda...', '.adaddddda...', '.addddddda...', '.addddddda...', '..addddda....', '...aaaaabb...', '........bbb..', '.........bbb.', '..........bb.'],
  undo: ['..bbbbbbbbb..', '...a.....a...', '...aabbbaa...', '....abbba....', '.....aba.....', '......b......', '.....a.a.....', '....a.b.a....', '...a.bbb.a...', '...abbbbba...', '..bbbbbbbbb..'],
  settings: ['.....aaa.....', '..aa.aaa.aa..', '..aaaaaaaaa..', '...aabbbaa...', '.aaabcccbaaa.', '.aaabcccbaaa.', '.aaabcccbaaa.', '...aabbbaa...', '..aaaaaaaaa..', '..aa.aaa.aa..', '.....aaa.....'],
};
const made = new Map<string, string>();
/** The flag as a picture for the style sheet. */
export function flag(id: FlagId, decor: DecorId): string {
  const key = `${id}|${decor}`, old = made.get(key); if (old) return old;
  const { w, h } = FLAG, p = new Pic(w, h), c = ramp(CLOTH[id]), rod = ramp(ROD[decor]), ink = hex('#1c1018'), gold = ramp('#e0b050');
  // The cloth falls in three soft folds and ends in two points.
  const low = (x: number) => h - 2 - Math.round(Math.max(0, 5 - Math.abs(x - 14) * 0.62)), fold = (x: number, y: number) => { const v = Math.sin((x + y * 0.12) * 0.72 + 0.6); return v > 0.72 ? 3 : v < -0.72 ? 1 : 2; };
  p.fill(2, 3, w - 4, h - 3, (x, y) => (y > low(x) ? undefined : y > low(x) - 2 ? gold[x % 4 === 0 ? 1 : 3] : y === 4 ? c[0] : x === 3 || x === w - 4 ? gold[2] : c[fold(x, y)]));
  const paint = { a: hex('#fff3d4'), b: gold[3], c: hex('#2c1a1c'), d: c[4] }; ART[id].forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.') p.set(x + 8, y + 7, paint[k as 'a']); }));
  p.rect(0, 1, w, 3, rod[2]); p.rect(0, 1, w, 1, rod[4]); p.rect(0, 3, w, 1, rod[0]); for (const x of [0, w - 3]) { p.rect(x, 0, 3, 5, rod[3]); p.rect(x + 2, 1, 1, 4, rod[1]); } for (const x of [6, 14, 22]) p.rect(x, 1, 2, 4, c[3]);
  p.edge(ink); const o = Object.assign(document.createElement('canvas'), { width: w * PX, height: h * PX }), g = o.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(p.canvas(), 0, 0, o.width, o.height); const url = `url(${o.toDataURL()})`; made.set(key, url); return url;
}
