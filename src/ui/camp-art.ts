import { Pixels } from './pixel';

/** The camp on the opening page: a fire, a tent for the GM and a tent for the PC, each with its equipment. */
export const CAMP = { w: 176, h: 110 };
/** The season of the camp and the words on the scroll. "yule" adds snow, a decorated tree and presents. "summer" has green grass and flowers. */
export const SEASON = 'yule' as 'yule' | 'summer';
export const OPENING = { title: ['Yuletide', 'in Azeroth'] };
const YULE = SEASON === 'yule', SNOW = '#ffffff', SNOW2 = '#dbe6f7';
/** Numbers that look random but are always the same. */
const odd = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Snow lies below the dark line of the highest pixel in each column. */
function snowOn(p: Pixels, x1: number, x2: number, from: number, deep: number) {
  for (let x = x1; x < x2; x++) { let y = from; while (y < p.h && !p.get(x, y)) y++; const d = deep + Math.round(odd(x * 1.7) * 2); for (let i = 1; i <= d && y + i < p.h; i++) p.set(x, y + i, i === d ? SNOW2 : SNOW); }
}
/** The place of the tents on the grass, and the space that is drawn outside the view for when it moves closer. */
const UP = 14, SIDE = 130, BELOW = 100;
const LINE = '#6b5b73', WOOD = '#b98d68', WOOD2 = '#d9b48d', WOOD3 = '#8f6b4f', PAPER = '#fdf3dc', PAPER2 = '#ecdcb9', GOLD = '#f2cf7d', GOLD2 = '#d9ad58', ROSE = '#ec9f9f', BLUE = '#9fbcec';
interface Cloth { light: string; main: string; deep: string; trim: string }
const GM: Cloth = { light: '#dcd5f8', main: '#bdb3ee', deep: '#9c91d8', trim: '#f2cf7d' }, PC: Cloth = { light: '#cdeccf', main: '#a6d8ae', deep: '#7fbb90', trim: '#f4b8a4' };
const LETTERS: Record<string, string[]> = {
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'], M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
};

/** One tent. The roof goes to the left. The tent of the PC is the same shape in a mirror, with its own pattern and flag. */
export const TENT = { w: 62, h: 62 };
function tent(k: Cloth, word: string, open: boolean, flip: boolean): Pixels {
  const p = new Pixels(TENT.w, TENT.h), cx = 38, top = 18, base = 59, n = base - top;
  for (let i = 0; i <= n; i++) {
    const y = top + i, half = Math.round(i * 0.5), outer = Math.round(14 + ((i - 3) / (n - 5)) * 19);
    // The side of the roof, with stripes that follow the slope
    if (i >= 3) for (let x = cx - outer; x < cx - half; x++) {
      const t = (cx - half - x) / (outer - half), low = base - 3 * t;
      if (y > low) continue;
      const band = Math.floor(t * 4.99);
      p.set(x, y, y > low - 1 ? k.deep : band % 2 ? k.main : k.deep);
    } else for (let x = cx - Math.round(i * 4.7); x < cx; x++) p.set(x, y, k.deep);
    // The front
    for (let x = cx - half; x <= cx + half; x++) { const e = half - Math.abs(x - cx); p.set(x, y, e < 2 ? k.main : e < 3 ? k.deep : k.light); }
    const door = Math.round((i - 11) * 0.36);
    if (i >= 11) for (let x = cx - door; x <= cx + door; x++) {
      const a = Math.abs(x - cx), gap = open ? door - Math.max(1, Math.round((i - 11) * 0.09)) - (i > 26 ? 1 : 0) : i > 24 ? Math.round((i - 24) * 0.09) : 0;
      if (a <= gap && open) { const glow = (a / 10) ** 2 + ((i - 27) / 17) ** 2; p.set(x, y, glow < 0.28 ? '#fff3c9' : glow < 0.72 ? '#fde0a0' : '#f4c083'); }
      else if (a <= gap) p.set(x, y, '#80708c');
      else p.set(x, y, open ? (a === door ? k.deep : k.main) : a === 0 ? LINE : a === door ? k.deep : (x + 40) % 4 === 0 ? k.main : k.light);
    }
  }
  if (word === 'GM') for (const [x, y] of [[21, 30], [14, 43], [22, 47], [18, 37]]) { p.set(x, y, GOLD); if (y !== 37) { p.set(x - 1, y, GOLD); p.set(x + 1, y, GOLD); p.set(x, y - 1, GOLD); p.set(x, y + 1, GOLD); } }
  else { p.rect(14, 41, 7, 6, PC.trim); for (const [x, y] of [[13, 40], [21, 40], [13, 47], [21, 47]]) p.set(x, y, LINE); p.rect(17, 41, 1, 6, '#e39d88'); p.rect(14, 44, 7, 1, '#e39d88'); }
  if (open) { p.rect(cx, top + 14, 1, 3, LINE); p.rect(cx - 1, top + 17, 3, 4, '#fff8dd'); p.rect(cx - 1, top + 17, 3, 1, GOLD2); p.rect(cx - 1, top + 21, 3, 1, GOLD2); }
  p.line(cx - 3, top - 4, cx, top + 1, WOOD); p.line(cx + 3, top - 4, cx, top + 1, WOOD);
  // The flag. It flies towards the fire on both tents.
  p.rect(cx, 1, 1, top - 1, WOOD3);
  p.rect(cx + 1, 2, 17, 10, k.trim); p.rect(cx + 1, 11, 17, 1, word === 'GM' ? GOLD2 : '#dc8f7d');
  p.outline(LINE);
  p.line(cx - 1, top + 4, cx - 20, base, LINE); p.line(cx + 1, top + 4, cx + 20, base, LINE);
  if (YULE) snowOn(p, 1, cx + 20, top - 1, 2);
  p.set(cx, 0, GOLD);
  const out = new Pixels(TENT.w, TENT.h).add(p, 0, 0, flip), left = flip ? TENT.w - 1 - cx - 17 : cx + 1;
  // Letters go on last, so that a mirror does not turn them around.
  [...word].forEach((c, i) => out.sprite(LETTERS[c], { '#': '#5a4a62' }, left + 3 + i * 6, 3));
  return out;
}

const made = (w: number, h: number, draw: (p: Pixels) => void) => { const p = new Pixels(w, h); draw(p); return p.outline(LINE); };
const scrolls = made(24, 26, (p) => {
  const roll = (x: number, y: number, h: number, c: string) => { p.rect(x, y, 4, h, PAPER); p.rect(x + 3, y, 1, h, PAPER2); p.rect(x, y, 4, 1, PAPER2); p.set(x + 1, y, LINE); p.rect(x, y + 5, 4, 2, c); };
  roll(4, 5, 14, ROSE); roll(9, 1, 16, BLUE); roll(14, 4, 14, GOLD);
  p.line(4, 14, 3, 18, WOOD3); p.outline(LINE);
  p.rect(2, 13, 19, 11, WOOD); p.rect(2, 13, 19, 5, WOOD2); p.rect(3, 13, 17, 1, '#ecd0ae'); p.rect(2, 18, 19, 1, WOOD3); p.rect(2, 23, 19, 1, WOOD3);
  p.rect(10, 16, 3, 4, GOLD); p.set(11, 18, WOOD3);
});
const map = made(32, 17, (p) => {
  p.rect(3, 2, 26, 13, PAPER); p.rect(1, 1, 3, 15, PAPER2); p.rect(28, 1, 3, 15, PAPER2); p.rect(2, 1, 1, 15, PAPER); p.rect(29, 1, 1, 15, PAPER); p.rect(4, 14, 24, 1, PAPER2);
  p.sprite(['.ggg....', 'gggggg..', 'ggggggg.', '..ggggg.', '...gg...'], { g: '#b9dcae' }, 5, 3); p.sprite(['..^...', '.^^^..', '^^.^^^'], { '^': '#a893b6' }, 13, 3);
  p.line(20, 2, 18, 7, '#a9cdea'); p.line(18, 7, 21, 14, '#a9cdea'); p.line(21, 2, 19, 7, '#a9cdea'); p.line(19, 7, 22, 14, '#a9cdea');
  for (const [x, y] of [[7, 11], [9, 12], [11, 11], [13, 10], [15, 11], [17, 10], [20, 9], [22, 8]]) p.set(x, y, '#d9797c');
  p.sprite(['x.x', '.x.', 'x.x'], { x: '#d9696e' }, 24, 5);
});
const compass = made(13, 14, (p) => { p.oval(6, 7.5, 5.2, 5.2, GOLD); p.oval(6, 7.5, 4, 4, PAPER); p.rect(5, 1, 3, 1, GOLD2); p.line(6, 7, 8, 5, '#d9696e'); p.line(6, 8, 4, 10, '#7f9fd6'); p.set(6, 7, LINE); p.set(7, 6, '#d9696e'); });
const dividers = made(13, 16, (p) => { p.line(6, 4, 2, 14, GOLD2); p.line(6, 4, 10, 14, GOLD2); p.line(6, 5, 3, 12, GOLD); p.line(6, 5, 9, 12, GOLD); p.rect(5, 2, 3, 3, GOLD); p.rect(4, 9, 5, 1, GOLD2); p.set(6, 1, GOLD2); });
const bedroll = made(29, 16, (p) => {
  const [a, b, c] = ['#f6c6b4', '#f9dccf', '#e3a08d'];
  for (let y = 2; y < 14; y++) for (let x = y < 4 || y > 11 ? 3 : 2; x < 22; x++) p.set(x, y, y < 5 ? b : y > 10 ? c : a);
  for (const x of [6, 14]) { p.rect(x, 2, 2, 12, WOOD); p.rect(x, 2, 1, 12, WOOD2); p.rect(x, 7, 2, 2, GOLD); }
  p.oval(21.5, 7.5, 5.9, 6.2, c); p.oval(21.5, 7.5, 4.9, 5.2, b); p.oval(21.5, 7.5, 3.4, 3.7, c); p.oval(21.5, 7.5, 2.4, 2.6, b); p.rect(21, 7, 2, 2, c);
});
const pouch = made(22, 18, (p) => {
  p.oval(8, 11.5, 6.4, 5.2, WOOD2); p.oval(8.6, 12.4, 5.4, 4, WOOD); p.oval(6, 10, 2.2, 2, '#ecd0ae'); p.rect(5, 5, 7, 2, ROSE); p.rect(4, 2, 9, 3, WOOD2); p.set(6, 2, WOOD); p.set(9, 2, WOOD); p.rect(4, 1, 2, 1, WOOD2); p.rect(8, 1, 2, 1, WOOD2); p.rect(12, 1, 1, 1, WOOD2);
  p.outline(LINE);
  p.rect(14, 14, 6, 2, GOLD); p.rect(15, 13, 4, 1, '#fae6ad'); p.rect(14, 16, 6, 1, GOLD2); p.rect(16, 10, 4, 2, GOLD); p.rect(16, 10, 4, 1, '#fae6ad');
});
const rations = made(38, 18, (p) => {
  // A cloth with bread, cheese and an apple
  for (let y = 11; y < 17; y++) for (let x = 2 + (16 - y) / 2; x < 36 - (16 - y) / 2; x++) p.set(x, y, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? '#fbeeee' : '#f3bcbc');
  const loaf = new Pixels(16, 10); loaf.oval(7.5, 5, 6.4, 3.9, '#e0ad74'); loaf.oval(7, 4, 5.2, 2.5, '#f0cb98'); for (const x of [4, 7, 10]) loaf.line(x, 2, x + 1, 4, '#c98f58'); p.add(loaf.outline(LINE), 2, 4);
  const cheese = new Pixels(13, 10); for (let i = 0; i < 6; i++) cheese.rect(1 + Math.max(0, 5 - i * 2), 2 + i, 10 - Math.max(0, 5 - i * 2), 1, '#fbe49b'); cheese.rect(1, 5, 10, 4, '#f5d16f'); cheese.rect(1, 5, 10, 1, '#fdf0bf'); cheese.rect(3, 6, 2, 2, '#dcb14f'); cheese.set(8, 7, '#dcb14f'); p.add(cheese.outline(LINE), 15, 5);
  const apple = new Pixels(10, 11); apple.oval(4.5, 6, 3.6, 3.3, '#ea8f8f'); apple.rect(2, 4, 2, 2, '#f7bdbd'); apple.rect(4, 1, 1, 2, WOOD3); apple.rect(5, 1, 2, 1, '#8fc58f'); p.add(apple.outline(LINE), 26, 5);
});

const pine = (h: number, far = false) => {
  const q = new Pixels(21, h + 6), [a, b, c, line] = far ? ['#d9ebe2', '#cde3d8', '#c0dacd', '#adcbbd'] : ['#d6ebda', '#bfdfc8', '#a9cfb6', '#8fb39d'];
  for (let i = 0; i < h; i++) { const half = Math.min(9, Math.floor((i % 8) * 0.6 + Math.floor(i / 8) * 2)); for (let k = -half; k <= half; k++) { const edge = half - Math.abs(k), cold = YULE && (i < 3 || edge < (i % 8 < 4 ? 2 : 1) + (k < 0 ? 1 : 0)); q.set(10 + k, 1 + i, cold ? (k > 1 ? SNOW2 : SNOW) : k < -half / 3 ? a : k > half / 2 ? c : b); } }
  q.rect(9, h + 1, 3, 3, '#cdb399');
  return q.outline(line);
};
/** The scene is much wider than the camp, because the opening page fills the whole screen with it. */
const wide = (below = 6) => new Pixels(CAMP.w + 2 * SIDE, CAMP.h + below);
const plant = (p: Pixels, trees: [number, number, number][], far = false) => trees.forEach(([x, base, h]) => p.add(pine(h, far), SIDE + x - 10, base - h - 4));
/** Hills and small trees, far away. */
function hills(): Pixels {
  const p = wide(), line = (x: number, k: number) => (k ? 56 + 4 * Math.sin(x / 19 + 1) + 2 * Math.sin(x / 8) : 47 + 7 * Math.sin(x / 31 + 2.2) + 2 * Math.sin(x / 11));
  for (const k of [0, 1]) {
    if (k) plant(p, [[34, 58, 14], [44, 56, 18], [84, 60, 15], [94, 61, 19], [124, 57, 14], [133, 58, 18], [-8, 58, 16], [186, 58, 16], ...[-122, -112, -86, -74, -48, -34, 208, 221, 247, 262, 284, 296].map((x, i): [number, number, number] => [x, 58 + (i % 3), 14 + ((i * 5) % 7)])], true);
    for (let x = 0; x < p.w; x++) for (let y = Math.round(line(x, k)); y < 80; y++) p.set(x, y, y - line(x, k) < 1 ? (YULE ? ['#c5d2ea', '#becde8'] : ['#c6dcd9', '#bcd9c6'])[k] : (YULE ? ['#e4ebf8', '#dde7f6'] : ['#d8e8e6', '#cfe6d5'])[k]);
  }
  return p;
}
/** The grass, with trees behind the tents, and small plants. */
function ground(): Pixels {
  const p = wide(BELOW), grass = YULE ? ['#f8fbff', '#e8effa'] : ['#dcefd2', '#cde7c1'], edge = (x: number) => Math.round(UP + 52 + 1.5 * Math.sin(x / 13) + Math.sin(x / 5));
  for (let x = 0; x < p.w; x++) for (let y = edge(x - SIDE + 30); y < p.h; y++) { const d = (y - UP - 52) / 44; p.set(x, y, y === edge(x - SIDE + 30) ? (YULE ? '#bccbe6' : '#a9cf9f') : d > 0.86 || (d > 0.78 && (x + y) % 2) || ((x * 3 + y * 5) % 9 < 2 && d > 0.18) ? grass[1] : grass[0]); }
  plant(p, [[-14, UP + 61, 31], [13, UP + 60, 28], [69, UP + 58, 32], [108, UP + 59, 27], [163, UP + 60, 32], [190, UP + 61, 28], [-120, UP + 60, 30], [-101, UP + 63, 34], [-70, UP + 59, 27], [-52, UP + 62, 33], [-33, UP + 60, 26], [212, UP + 63, 34], [231, UP + 59, 27], [252, UP + 62, 32], [279, UP + 60, 28], [297, UP + 63, 34]]);
  // In summer there are tufts of grass and flowers, and in winter there are small heaps of snow and berries.
  const tuft = (x: number, y: number) => { const a = SIDE + x, b = UP + y; if (YULE) { p.rect(a, b, 4, 1, '#ffffff'); p.rect(a - 1, b + 1, 6, 1, '#cbd9f0'); return; } for (const [i, k] of [[0, 0], [2, 0], [1, 1]]) p.set(a + i, b + k, '#8fbf88'); };
  const flower = (x: number, y: number, c: string) => { const a = SIDE + x, b = UP + y; if (YULE) { p.rect(a - 2, b, 2, 1, '#8dbb9b'); p.rect(a + 1, b, 2, 1, '#8dbb9b'); p.set(a - 1, b - 1, '#a9d1b3'); p.set(a, b, '#e07f82'); p.set(a + 1, b + 1, '#e07f82'); p.set(a, b - 1, '#f3aeb0'); return; } for (const [i, k] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) p.set(a + i, b + k, c); p.set(a, b, '#fff6d8'); };
  for (const [x, y] of [[58, 84], [120, 85], [48, 66], [131, 67], [97, 62], [76, 63], [30, 88], [148, 90], [-12, 72], [-6, 86], [184, 74], [190, 88], [88, 92]]) tuft(x, y);
  for (const [x, y, c] of [[62, 80, '#f5b8c4'], [116, 80, '#c9b8f0'], [66, 66, '#fbe49b'], [111, 66, '#f5b8c4'], [80, 90, '#c9b8f0'], [-9, 78, '#f5b8c4'], [186, 80, '#fbe49b'], [102, 91, '#fbe49b']] as [number, number, string][]) flower(x, y, c);
  // More plants to the sides of the camp and in front of it
  for (let n = 0; n < 190; n++) { const x = Math.round(odd(n) * (p.w - 8)) - SIDE + 3, y = 64 + Math.round(odd(n + 500) * (BELOW + 28)); if (x > -16 && x < 194 && y < 96) continue; if (n % 3) tuft(x, y); else flower(x, y, ['#f5b8c4', '#c9b8f0', '#fbe49b'][n % 9 / 3]); }
  return p;
}
/** The decorated tree behind the fire. The lights are two groups that shine in turns. */
const TREE = { w: 35, h: 52 };
function yuleTree(): Pixels {
  const p = new Pixels(TREE.w, TREE.h), [a, b, c] = ['#b9dfc2', '#98cba8', '#7db494'];
  p.rect(15, 44, 5, 5, WOOD); p.rect(15, 44, 2, 5, WOOD2);
  for (let i = 0; i < 38; i++) { const half = Math.min(15, Math.floor((i % 9) * 0.95 + Math.floor(i / 9) * 2.3)); for (let k = -half; k <= half; k++) { const edge = half - Math.abs(k), cold = i < 2 || edge < (i % 9 < 4 ? 2 : 1) + (k < 0 ? 1 : 0); p.set(17 + k, 8 + i, cold ? (k > 1 ? SNOW2 : SNOW) : k < -half / 3 ? a : k > half / 2 ? c : b); } }
  p.outline('#5f8d79');
  for (let r = 0; r < 4; r++) { const y = 15 + r * 9, half = 3 + r * 2.4; for (let k = -half; k <= half; k++) if (Math.round(k) % 2 === 0) p.set(17 + k, y + Math.round((k / half) * 1.6), GOLD); }
  return p;
}
const star = made(13, 13, (p) => p.sprite(['.....a.....', '.....a.....', '....aaa....', '....aba....', 'aaaabbbcccc', '.aabbbbbcc.', '..abbbbbc..', '..aabbbcc..', '.aabc.bccc.', '.ac.....cc.', '...........'], { a: '#fbe6a6', b: '#fff6d8', c: GOLD2 }, 1, 1));
const lights = (n: number) => { const p = new Pixels(TREE.w, TREE.h); [[15, 18, ROSE], [20, 22, BLUE], [12, 26, BLUE], [18, 28, '#fbe49b'], [23, 31, ROSE], [10, 34, '#fbe49b'], [16, 36, ROSE], [24, 39, BLUE], [7, 42, ROSE], [13, 43, BLUE], [20, 43, '#fbe49b'], [28, 43, ROSE]].forEach(([x, y, c], i) => { if (i % 2 === n) { p.rect(x as number, y as number, 2, 2, c as string); p.set(x as number, y as number, '#fffdf2'); } }); return p; };
const gift = (w: number, h: number, c: string, deep: string, band: string) => made(w + 2, h + 5, (p) => { p.rect(1, 4, w, h, c); p.rect(1, 3 + h, w, 1, deep); p.rect(1, 4, w, 2, deep); p.rect(1, 4, w, 1, c); p.rect(Math.floor(w / 2), 4, 2, h, band); p.rect(Math.floor(w / 2) - 2, 2, 2, 2, band); p.rect(Math.floor(w / 2) + 2, 2, 2, 2, band); p.rect(Math.floor(w / 2), 3, 2, 1, band); });
/** Snow that falls. The picture repeats, so it has to fit to itself. */
export const FLAKES = { w: 120, h: 110 };
const flakes = (n: number, big: boolean, seed: number) => { const p = new Pixels(FLAKES.w, FLAKES.h); for (let i = 0; i < n; i++) { const x = 2 + Math.round(odd(i + seed) * (FLAKES.w - 6)), y = 2 + Math.round(((i + odd(i + seed + 40)) / n) * (FLAKES.h - 6)); p.rect(x, y, big ? 2 : 1, big ? 2 : 1, '#ffffff'); } return p; };
/** Three clouds. The styles let them pass slowly across the sky. */
const puff = (w: number, h: number, parts: [number, number, number, number][]) => { const q = new Pixels(w, h), base = h - 3; for (const [x, y, rx, ry] of parts) q.oval(x, y, rx, ry, '#ffffff'); q.rect(parts[0][0] - 3, base, parts.at(-1)![0] - parts[0][0] + 6, 1, '#e2e4f6'); return { w, h, shapes: q.outline('#cfd3ee').shapes() }; };
const clouds = () => [puff(34, 14, [[10, 9, 6, 4], [17, 7, 6, 5.4], [23, 9, 5, 3.6]]), puff(54, 21, [[11, 15, 8, 4.6], [20, 11, 8, 7.4], [31, 9, 9, 7.6], [43, 14, 8, 5.4]]), puff(26, 11, [[8, 7, 5, 3], [14, 5.5, 5, 4], [19, 7, 4, 2.6]])];
/** The sun stands at the side. */
const SUN = [18, 16];
function sun(): Pixels { const p = new Pixels(CAMP.w, 30); p.oval(SUN[0], SUN[1], 6.4, 6.4, '#fdf0c4'); p.oval(SUN[0] - 1, SUN[1] - 1, 4, 4, '#fff8df'); return p; }
/** Stars, for the dark background. */
function stars(): Pixels {
  const p = new Pixels(CAMP.w + 2 * SIDE, 200);
  for (let n = 0; n < 150; n++) { const x = 3 + Math.round(odd(n + 90) * (p.w - 6)), y = 3 + Math.round(odd(n + 900) * 192); p.set(x, y, '#fff3c9'); if (n % 4 === 0) for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + i, y + k, '#a9a5d6'); }
  return p;
}
/** The bare earth around the fire. */
function earth(): Pixels {
  const p = new Pixels(CAMP.w, CAMP.h), soil = ['#ecdcc3', '#dfcaa9'];
  p.oval(88, UP + 75, 25, 9, (x, y, d) => (d > 0.82 && (x + y) % 2 ? undefined : (x * 5 + y * 3) % 11 === 0 ? soil[1] : soil[0]));
  return p;
}
/** Two characters that were made for this app. Fennimore is an old owl who draws the maps and tells the stories. Dobb is an orc who prefers soup to dragons. */
const INK = '#5a4a62';
function owl(blink: boolean): Pixels {
  const p = new Pixels(28, 34), [a, b, c, face] = ['#d9bb9d', '#c4a081', '#a98567', '#fbf1e0'], [coat, coat2, coat3] = ['#8fc3c4', '#76adb1', '#5f959b'];
  if (!blink) {
    // The coat, with a light front of feathers
    p.oval(13.5, 26, 10.5, 9.5, (x, _y, d) => (d > 0.82 || x > 20 ? coat3 : x < 9 ? coat : coat2)); p.oval(13.5, 26, 5, 8.5, face);
    for (const [x, y] of [[11, 22], [15, 22], [13, 24], [11, 26], [15, 26]]) { p.set(x, y, a); p.set(x + 1, y, a); }
    // The head, with two tufts
    for (let k = 0; k < 5; k++) { p.rect(5 + Math.floor(k / 2), 1 + k, 2 + k, 1, k > 2 ? a : b); p.rect(20 - Math.ceil(k / 2) - Math.floor(k / 2), 1 + k, 2 + k, 1, b); }
    p.oval(13.5, 10.5, 9.4, 7.6, (x, y, d) => (d > 0.8 && (x > 14 || y > 13) ? c : y < 7 ? a : b));
    p.rect(9, 18, 10, 2, '#f2b9a6'); p.rect(9, 19, 10, 1, '#e39d88'); p.rect(17, 19, 3, 4, '#f2b9a6'); p.rect(19, 20, 1, 3, '#e39d88');
    p.outline(LINE);
    // A quill behind the ear
    p.line(22, 8, 26, 0, PAPER); p.line(23, 8, 27, 1, PAPER2); p.line(21, 9, 24, 4, LINE);
  }
  for (const x of [9, 18]) {
    if (!blink) { p.oval(x, 10.5, 4.3, 4.3, GOLD2); p.oval(x, 10.5, 3.3, 3.3, '#fffaf0'); p.rect(x - 1, 9, 3, 3, INK); p.set(x - 1, 9, '#ffffff'); }
    else { p.oval(x, 10.5, 3.3, 3.3, a); p.rect(x - 2, 11, 5, 1, INK); }
  }
  if (!blink) { p.rect(13, 9, 2, 1, GOLD2); p.rect(12, 12, 4, 2, '#f3b566'); p.rect(13, 14, 2, 1, '#d99648'); }
  return p;
}
function orc(blink: boolean): Pixels {
  const p = new Pixels(32, 36), [a, b, c] = ['#aed3c0', '#94c0ac', '#78a692'], [wool, wool2, wool3] = ['#a9bfe8', '#8fa8d8', '#768fc2'], [hat, hat2] = ['#f3ab86', '#dd8f6c'];
  if (!blink) {
    // A thick jumper
    p.oval(15.5, 29, 13, 9, (x, y, d) => (d > 0.84 || x > 24 ? wool3 : (x + y) % 4 === 0 ? wool2 : wool));
    // Ears, head and a round nose
    for (let k = 0; k < 5; k++) { p.rect(3 + k, 12 + Math.floor(k / 2), 2, 4 - Math.floor(k / 2), k ? b : c); p.rect(27 - k, 12 + Math.floor(k / 2), 2, 4 - Math.floor(k / 2), k ? b : c); }
    p.oval(15.5, 14.5, 8.6, 7.4, (x, y, d) => (d > 0.8 && (x > 16 || y > 17) ? c : y < 12 ? a : b)); p.rect(9, 17, 13, 3, a);
    p.rect(14, 14, 4, 3, a); p.rect(14, 16, 4, 1, c); p.set(9, 16, '#eeb0a4'); p.set(10, 16, '#eeb0a4'); p.set(21, 16, '#eeb0a4'); p.set(22, 16, '#eeb0a4');
    p.rect(12, 19, 8, 1, INK); p.rect(12, 17, 1, 2, '#fff8e6'); p.rect(19, 17, 1, 2, '#fff8e6');
    // A knitted hat with a ball of wool
    p.oval(15.5, 8.5, 8.4, 6.2, (x, y) => (y > 8 ? undefined : (x + (y % 2)) % 3 === 0 ? hat2 : hat)); p.rect(7, 8, 18, 3, '#fbe6cf'); for (let x = 8; x < 25; x += 2) p.rect(x, 8, 1, 3, '#ecccab'); p.oval(15.5, 2.5, 2.6, 2.4, '#fff3df');
    // A striped scarf
    for (let x = 7; x < 25; x++) p.rect(x, 21 + (x > 9 && x < 22 ? 1 : 0), 1, 3, Math.floor(x / 3) % 2 ? '#fbe49b' : '#ec9f9f');
    p.outline(LINE);
    // Both hands hold a bowl of soup
    const bowl = new Pixels(18, 11); bowl.oval(8.5, 4, 6.5, 5.5, (_x, y) => (y < 3 ? undefined : y > 7 ? WOOD3 : WOOD)); bowl.rect(2, 3, 14, 1, WOOD2); bowl.rect(3, 2, 12, 1, '#f5b970'); bowl.set(6, 2, '#a6d8ae'); bowl.set(10, 2, '#fff3c9'); bowl.rect(1, 4, 3, 3, a); bowl.rect(14, 4, 3, 3, a); bowl.set(1, 6, c); bowl.set(16, 6, c);
    p.add(bowl.outline(LINE), 7, 24); p.line(20, 25, 23, 20, WOOD2);
  }
  for (const x of [11, 19]) { if (!blink) { p.rect(x, 12, 2, 3, INK); p.set(x, 12, '#ffffff'); } else { p.rect(x - 1, 12, 4, 3, b); p.rect(x - 1, 14, 4, 1, INK); } }
  return p;
}
const steam = () => { const p = new Pixels(CAMP.w, CAMP.h); for (const [x, y] of [[0, 0], [1, -1], [1, -2], [0, -3], [0, -4], [5, 1], [6, 0], [6, -1], [5, -2]]) p.set(137 + x, UP + 63 + y, '#ffffff'); return p; };
const on = (...parts: [Pixels, number, number][]) => { const p = new Pixels(CAMP.w, CAMP.h); for (const [q, x, y] of parts) p.add(q, x, UP + y); return p.shapes(); };
const wing = made(8, 7, (p) => { p.oval(3.5, 3, 2.6, 2.4, '#c4a081'); p.rect(2, 2, 2, 1, '#d9bb9d'); });
/** Each side of the camp has things behind the character, the character, the closed eyes, and things in front. */
const SIDES = {
  gm: { back: on([scrolls, -1, 50]), who: on([owl(false), 23, 41]), blink: on([owl(true), 23, 41]), front: on([map, 21, 68], [wing, 23, 66], [wing, 44, 66], [compass, 55, 65], [dividers, 8, 71]) },
  pc: { back: on([bedroll, 147, 57]), who: on([orc(false), 124, 41]), blink: on([orc(true), 124, 41]), front: on([pouch, 106, 66], [rations, 127, 70]) },
};
type Who = 'gm' | 'pc';
/** What a character says alone, when its tent is open. The first line is the opening line. */
export const LINES: Record<Who, string[]> = {
  gm: ['So, you touch the chest with your bare hand?', 'Are you sure about that?', 'Roll for initiative, please.', 'I drew this map. Mostly.', 'The bridge is safe. I think.', 'I used to be an adventurer like you...', 'That door was closed before.', 'Make a saving throw.', 'Good plan. Mine is better.', 'Nobody ever reads the sign.', 'The baker has a dragon voice today.', 'I wrote ten pages about this door.'],
  pc: ['I have darkvision!', 'I check for traps.', 'Soup first. Dragon later.', 'I rolled a one. I fell over.', 'My axe is for firewood.', 'Is it time for a long rest?', 'Who packed the rocks? Me.', 'I guard the cheese.', 'Is it far? My feet ask.', 'My axe is called Susan.', 'I hide. Do not look at my hat.'],
};
/** What they say to each other. The first conversation is always the opening. The others follow in a new order each time, and they never end. */
export const TALK: [Who, string][][] = [
  [['pc', 'I have darkvision!'], ['gm', 'So, you touch the chest with your bare hand?'], ['pc', 'With a stick. A long stick.'], ['gm', 'The chest eats the stick.']],
  [['gm', 'I used to be an adventurer like you...'], ['pc', 'And then what happened?'], ['gm', 'Somebody had to run the game.']],
  [['gm', 'Roll for Perception.'], ['pc', 'Two.'], ['gm', 'What a lovely, empty room.']],
  [['pc', 'Can I pet the wolf?'], ['gm', 'Roll to keep your hand.']],
  [['gm', 'You all meet in a tavern.'], ['pc', 'Do they sell soup?'], ['gm', 'They sell only soup.']],
  [['pc', 'How many goblins?'], ['gm', 'Yes.']],
  [['gm', 'The door is locked.'], ['pc', 'My axe is a key.']],
  [['pc', 'I check for traps.'], ['gm', 'You find one. With your foot.']],
  [['pc', 'I rolled a one.'], ['gm', 'Your axe is now in the tree.']],
  [['gm', 'Are you sure about that?'], ['pc', 'I was, until you asked.']],
  [['pc', 'I carried the tent. Twice.'], ['gm', 'I drew the map. Mostly.']],
  [['pc', 'The soup is ready.'], ['gm', 'What is in it?'], ['pc', 'Soup.'], ['gm', 'And what else?'], ['pc', 'Courage.']],
  [['gm', 'Why is a spoon in my map case?'], ['pc', 'It is the emergency spoon.'], ['gm', 'For which emergency?'], ['pc', 'Surprise soup.']],
  [['pc', 'What is this dark spot on the map?'], ['gm', 'A swamp without an end.'], ['pc', 'It smells like soup.'], ['gm', 'It is soup.']],
  [['pc', 'Your map is upside down.'], ['gm', 'No. The mountains are.']],
  [['gm', 'We are lost.'], ['pc', 'We have not left yet.'], ['gm', 'Then we are lost early.']],
  [['pc', 'I gave my axe a name.'], ['gm', 'A frightening one?'], ['pc', 'Susan.'], ['gm', 'That is very frightening.']],
  [['gm', 'Why do you whisper to your dice?'], ['pc', 'They had a hard day.'], ['gm', 'Does it help?'], ['pc', 'I rolled a three.'], ['gm', 'They need a hug, too.']],
  [['pc', 'A snail wants to join our group.'], ['gm', 'What can it do?'], ['pc', 'It brings its own tent.'], ['gm', 'It is hired.']],
  [['gm', 'Did you hear an owl?'], ['pc', 'You are an owl.'], ['gm', 'Then everything is fine.']],
  [['pc', 'Why are you awake every night?'], ['gm', 'I am an owl.'], ['pc', 'I thought you guard us.'], ['gm', 'That, too.']],
  [['pc', 'That star looks like a potato.'], ['gm', 'You say that about every star.'], ['pc', 'It is a beautiful sky.']],
  [['pc', 'This chair is nice and warm.'], ['gm', 'We did not bring a chair.'], ['pc', 'It is purring.'], ['gm', 'Stand up very slowly.']],
  [['pc', 'I hide behind the tree.'], ['gm', 'I can see your hat.'], ['pc', 'That is another hat.']],
  [['gm', 'What is the plan?'], ['pc', 'We knock.'], ['gm', 'And then?'], ['pc', 'We say sorry about the door.']],
  [['pc', 'I need a long rest.'], ['gm', 'You woke up a minute ago.'], ['pc', 'It was a long minute.']],
  [['gm', 'Shall I do the dragon voice?'], ['pc', 'It sounds like the baker.'], ['gm', 'They are cousins.']],
  [['pc', 'What is the name of the guard?'], ['gm', 'Guard... Guardson.'], ['pc', 'You made that up.'], ['gm', 'Now Guardson is sad.']],
  [['gm', 'I wrote ten pages about this castle.'], ['pc', 'We go to the beach.'], ['gm', 'I like this beach. It has a castle.']],
  [['gm', 'A dark cave lies before you.'], ['pc', 'Is anybody home?'], ['gm', 'The echo says no.'], ['pc', 'Thank you, echo.']],
  [['pc', 'Can I talk to the rock?'], ['gm', 'You can try.'], ['pc', 'It is a very good listener.']],
  [['gm', 'The king thanks you.'], ['pc', 'Does he have snacks?'], ['gm', 'He has a kingdom.'], ['pc', 'So, no snacks.']],
  [['pc', 'I speak three languages.'], ['gm', 'Which ones?'], ['pc', 'Orcish, Common and Goose.'], ['gm', 'The goose says you are rude.']],
  [['gm', 'You find a magic ring.'], ['pc', 'What does it do?'], ['gm', 'It keeps your finger warm.'], ['pc', 'I take ten.']],
  ...(YULE ? [
    [['gm', 'Happy Yuletide, Dobb.'], ['pc', 'I knitted you a sock.'], ['gm', 'Only one?'], ['pc', 'It was a short road.']],
    [['pc', 'Is that present a mimic?'], ['gm', 'Open it and see.'], ['pc', 'You open it.']],
    [['gm', 'Snow covers the road.'], ['pc', 'I build a snow orc.']],
    [['gm', 'What do you wish for?'], ['pc', 'A dragon.'], ['gm', 'A small one?'], ['pc', 'A polite one.']],
    [['gm', 'Where is your other scarf?'], ['pc', 'The snow orc has it.'], ['gm', 'Did he win it?'], ['pc', 'He looked cold.']],
    [['gm', 'There is a boot in the tree.'], ['pc', 'I decorated it.'], ['gm', 'With your boot?'], ['pc', 'It is my best boot.']],
    [['pc', 'I wrapped a present for you.'], ['gm', 'It looks like a spoon.'], ['pc', 'You will never guess.']],
  ] as [Who, string][][] : []),
  [['gm', 'The bridge is safe. I think.']], [['pc', 'Soup first. Dragon later.']], [['gm', 'Nobody ever reads the sign.']], [['pc', 'Who packed the rocks? Me.']],
];
/** What they say about a person who looks at the camp for some time and has not chosen a tent. */
export const WAITING: [Who, string][][] = [
  [['gm', 'Somebody is looking at us.'], ['pc', 'Wave. Be friendly.'], ['gm', 'I have wings. I always wave.']],
  [['pc', 'They are still there.'], ['gm', 'Choosing a tent takes time.'], ['pc', 'My tent has soup.'], ['gm', 'My tent has the answers.'], ['pc', 'Soup is an answer.']],
  [['pc', 'Did they fall asleep?'], ['gm', 'Say something. Quietly.'], ['pc', 'SOUP!'], ['gm', 'That was not quiet.']],
  [['gm', 'Take your time, friend.'], ['pc', 'The fire stays warm.'], ['gm', 'And the soup?'], ['pc', 'There was soup.']],
  [['pc', 'Shall I juggle for them?'], ['gm', 'Please, not the axe.'], ['pc', 'Then the cheese.'], ['gm', 'You ate the cheese.'], ['pc', 'It is a very short show.']],
  [['gm', 'Maybe they want a story.'], ['pc', 'Once there was a soup.'], ['gm', 'And then?'], ['pc', 'It was delicious. The end.']],
];
/**
 * A new order for the conversations. Every third one is about the person who waits, for as long as there is a new one.
 * "last" is the one before it, so that nobody says the same thing twice in a row.
 */
export function order(talks: [Who, string][][], last?: [Who, string][]): [Who, string][][] {
  const mix = <T>(list: T[]) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const a = mix(talks), b = mix(WAITING), out: [Who, string][][] = [];
  while (a.length || b.length) out.push(...a.splice(0, 2), ...b.splice(0, 1));
  if (out.length > 1 && out[0] === last) out.push(out.shift()!);
  return out;
}
/** The first words after a character comes back and builds the camp again. */
export const RETURN: Record<Who, [Who, string][]> = { gm: [['gm', 'Welcome back. Where were we?'], ['pc', 'We were at the soup.']], pc: [['pc', 'Home again. The soup is warm.'], ['gm', 'Then the story can go on.']] };
function fireplace(): Pixels {
  const p = new Pixels(30, 14);
  p.line(4, 11, 24, 5, WOOD3); p.line(4, 10, 24, 4, WOOD); p.line(5, 9, 24, 3, WOOD2); p.line(5, 4, 25, 11, WOOD3); p.line(5, 3, 25, 10, WOOD); p.line(6, 3, 25, 9, WOOD2); p.outline(LINE);
  for (const [x, y] of [[1, 6], [4, 9], [9, 10], [14, 10], [19, 10], [24, 8], [26, 5]]) { const s = new Pixels(6, 5); s.rect(1, 1, 3, 3, '#d3cfdb'); s.rect(1, 1, 2, 1, '#eae7ef'); s.rect(1, 3, 3, 1, '#b0abbc'); p.add(s.outline(LINE), x - 1, y - 1); }
  return p;
}
/** Three pictures of the flames. The app shows them one after another. */
function flame(step: number): Pixels {
  const p = new Pixels(24, 26), layers = [['#ef8f6b', 8.2, 20], ['#f9b56b', 6.2, 15], ['#fde08d', 4.2, 10.5], ['#fff6d2', 2.2, 5.5]] as [string, number, number][];
  for (const [c, wide, high] of layers) for (let i = 0; i < high; i++) {
    const t = i / high, half = wide * Math.sin(Math.PI * Math.min(1, 0.28 + (1 - t) * 0.72) * 0.62) * (1 - t ** 2.4), bend = Math.sin(t * 3.4 + step * 2.1) * t * 2.6;
    for (let x = -Math.round(half); x <= Math.round(half); x++) p.set(12 + bend + x, 25 - i, c);
  }
  p.outline('#c9705a');
  for (const [x, y] of [[[5, 7], [19, 3]], [[18, 8], [6, 2]], [[4, 3], [17, 5]]][step]) p.set(x, y, '#f9b56b');
  return p;
}
/** Packing up. A cloud of dust hides the tent while things fly out of it. Then the character stands there with a full pack, and walks away. */
const DUST = { w: 108, h: 88 };
function dust(step: number): Pixels {
  const p = new Pixels(DUST.w, DUST.h), n = 13, light = '#fffaf0', mid = '#f3e8dc', deep = '#e2d3cf';
  const lobes = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + step * 0.21, r = 10 + 6 * odd(i * 3 + step * 17); return [54 + Math.cos(a) * (36 - r * 0.2), 46 + Math.sin(a) * (26 - r * 0.2), r]; });
  for (const [x, y, r] of lobes) p.oval(x, y, r, r * 0.92, deep);
  for (const [x, y, r] of lobes) p.oval(x - 1, y - 2, r - 2, r * 0.92 - 2, mid);
  p.oval(54, 46, 38, 27, mid);
  for (const [x, y, r] of lobes) p.oval(x - 2, y - 3.5, r * 0.62, r * 0.55, light);
  p.oval(51, 41, 30, 19, light);
  // Short curved lines show that a lot happens inside
  for (let k = 0; k < 7; k++) { const cx = 26 + odd(k + step * 31) * 56, cy = 27 + odd(k + 60 + step * 13) * 36, r = 3 + odd(k + 9) * 4, a = odd(k + step * 7) * 6; for (let t = 0; t < 3.6; t += 0.12) p.set(cx + Math.cos(a + t) * (r + t), cy + Math.sin(a + t) * (r + t) * 0.8, '#cdbbbf'); }
  return p.outline('#a898a8');
}
const peg = made(7, 13, (p) => { p.rect(2, 1, 3, 9, WOOD); p.rect(2, 1, 1, 9, WOOD2); p.rect(1, 1, 5, 2, WOOD2); p.rect(4, 4, 1, 1, LINE); p.rect(3, 10, 1, 2, WOOD3); });
const feather = (light: string, main: string) => made(20, 13, (p) => p.sprite([
  '............aaa...', '.........aaaaab...', '.......aaaaaqb....', '.....aaaaaqqbb....', '...aaaaaqqbbb.....', '..aaaaqqbbbb......', '.aaaqqbbb.b.......', '.aqqbbbb..........', '.q.bb.............', 'q.................', 'q.................',
], { a: light, b: main, q: '#a98567' }, 1, 1));
const smallScroll = made(15, 8, (p) => { p.rect(2, 2, 11, 4, PAPER); p.rect(2, 5, 11, 1, PAPER2); p.rect(1, 1, 2, 6, PAPER2); p.rect(12, 1, 2, 6, PAPER2); p.rect(6, 2, 3, 4, ROSE); });
const spoon = made(7, 15, (p) => { p.oval(3, 3.4, 2, 2.6, WOOD2); p.oval(3, 3.8, 1, 1.4, WOOD); p.rect(3, 6, 1, 8, WOOD); });
const sock = made(12, 12, (p) => { for (let y = 1; y < 11; y++) p.rect(3, y, 4, 1, y % 4 < 2 ? '#fbe49b' : ROSE); p.rect(6, 7, 4, 4, ROSE); p.rect(8, 7, 3, 3, '#fbe49b'); });
const wool = made(11, 11, (p) => { p.oval(5, 5, 4, 4, '#a9bfe8'); p.line(2, 4, 6, 8, '#8fa8d8'); p.line(3, 2, 8, 7, '#8fa8d8'); p.line(5, 1, 9, 5, '#8fa8d8'); p.line(2, 7, 8, 3, '#768fc2'); });
const mug = made(11, 10, (p) => { p.rect(1, 2, 6, 7, '#d3cfdb'); p.rect(1, 2, 2, 7, '#eae7ef'); p.rect(1, 1, 6, 1, '#b0abbc'); p.rect(8, 3, 1, 4, '#b0abbc'); p.rect(7, 3, 1, 1, '#b0abbc'); p.rect(7, 6, 1, 1, '#b0abbc'); });
/** The pack: a big bag with the rolled tent across the top. */
function pack(k: Cloth, gm: boolean): Pixels {
  const p = new Pixels(38, 34);
  if (gm) for (const [x, h, c] of [[8, 9, ROSE], [13, 11, BLUE], [26, 10, GOLD]] as [number, number, string][]) { p.rect(x, 11 - h, 4, h, PAPER); p.rect(x + 3, 11 - h, 1, h, PAPER2); p.rect(x, 14 - h, 4, 2, c); }
  else { p.oval(29, 7, 5, 5, '#b0abbc'); p.oval(28, 6, 4, 4, '#d3cfdb'); p.rect(22, 6, 4, 2, '#8f8a9c'); p.rect(9, 1, 2, 9, WOOD); p.oval(9.5, 2, 2, 2.4, WOOD2); }
  p.outline(LINE);
  const bag = new Pixels(30, 24); for (let y = 1; y < 23; y++) { const w = y < 3 || y > 20 ? 24 : 26; bag.rect(15 - w / 2, y, w, 1, y < 9 ? WOOD2 : WOOD); }
  bag.rect(2, 9, 26, 1, WOOD3); bag.rect(8, 13, 14, 8, WOOD2); bag.rect(8, 13, 14, 1, '#ecd0ae'); bag.rect(8, 20, 14, 1, WOOD3); bag.rect(14, 7, 2, 4, GOLD); bag.rect(14, 15, 2, 2, GOLD);
  p.add(bag.outline(LINE), 4, 10);
  const roll = new Pixels(38, 11); roll.rect(3, 1, 32, 9, k.main); roll.rect(3, 1, 32, 3, k.light); roll.rect(3, 8, 32, 2, k.deep); roll.oval(34, 5, 3, 4.4, k.deep); roll.oval(34, 5, 1.6, 2.6, k.light); roll.rect(1, 3, 2, 5, k.deep);
  for (const x of [8, 26]) { roll.rect(x, 1, 2, 9, WOOD); roll.rect(x, 1, 1, 9, WOOD2); }
  if (gm) for (const x of [15, 21]) { roll.set(x, 5, GOLD); roll.set(x - 1, 5, GOLD); roll.set(x + 1, 5, GOLD); roll.set(x, 4, GOLD); roll.set(x, 6, GOLD); } else roll.rect(15, 4, 7, 4, k.trim);
  return p.add(roll.outline(LINE), 0, 7);
}
/** One foot. The other foot is the same picture on the other side, and the two move in turns. */
const foot = (gm: boolean) => made(11, 7, (p) => { if (gm) { p.rect(4, 1, 2, 2, '#d99648'); p.rect(1, 3, 8, 2, '#f3b566'); p.set(1, 5, '#f3b566'); p.set(4, 5, '#f3b566'); p.set(8, 5, '#f3b566'); } else { p.rect(2, 1, 6, 4, WOOD); p.rect(2, 1, 6, 1, WOOD2); p.rect(1, 5, 8, 1, WOOD3); } });
/** The two characters with their pack, seen from the front and from behind. The feet are separate. */
function ready(gm: boolean): Pixels { const p = new Pixels(40, 48); p.add(pack(gm ? GM : PC, gm), 1, gm ? 10 : 8); const q = gm ? owl(false) : orc(false); return p.add(q, gm ? 6 : 4, gm ? 10 : 8); }
function behind(gm: boolean): Pixels {
  const p = new Pixels(40, 48);
  if (gm) {
    const h = new Pixels(28, 24), [a, b, c] = ['#d9bb9d', '#c4a081', '#a98567'];
    for (let k = 0; k < 5; k++) { h.rect(5 + Math.floor(k / 2), 1 + k, 2 + k, 1, b); h.rect(20 - Math.ceil(k / 2) - Math.floor(k / 2), 1 + k, 2 + k, 1, c); }
    h.oval(13.5, 10.5, 9.4, 7.6, (x, y, d) => (d > 0.8 && x > 14 ? c : y < 7 ? a : b)); for (const [x, y] of [[9, 8], [13, 7], [17, 8], [11, 11], [16, 11]]) { h.set(x, y, c); h.set(x + 1, y, c); }
    p.add(h.outline(LINE), 6, 0);
    for (const x of [2, 33]) { const w = new Pixels(8, 17); w.oval(3.5, 8, 2.6, 6.6, '#76adb1'); w.oval(3.5, 13, 2, 2.4, b); p.add(w.outline(LINE), x - 1, 22); }
  } else {
    const h = new Pixels(32, 24), b = '#94c0ac', c = '#78a692';
    for (let k = 0; k < 5; k++) { h.rect(3 + k, 12 + Math.floor(k / 2), 2, 4 - Math.floor(k / 2), k ? b : c); h.rect(27 - k, 12 + Math.floor(k / 2), 2, 4 - Math.floor(k / 2), k ? b : c); }
    h.oval(15.5, 14.5, 8.6, 7.4, b); h.oval(15.5, 8.5, 8.4, 6.2, (x, y) => (y > 10 ? undefined : (x + (y % 2)) % 3 === 0 ? '#dd8f6c' : '#f3ab86')); h.rect(7, 10, 18, 3, '#fbe6cf'); for (let x = 8; x < 25; x += 2) h.rect(x, 10, 1, 3, '#ecccab'); h.oval(15.5, 2.5, 2.6, 2.4, '#fff3df');
    p.add(h.outline(LINE), 4, 0);
    for (const x of [1, 33]) { const w = new Pixels(8, 15); w.oval(3.5, 6, 2.6, 5.6, '#8fa8d8'); w.rect(2, 11, 4, 3, b); p.add(w.outline(LINE), x - 1, 23); }
  }
  return p.add(pack(gm ? GM : PC, gm), 1, gm ? 11 : 12);
}
/** What flies out of the cloud: picture, start, how far to the side, how high, how far down it ends, when it starts, how long it flies, and how much it turns. */
type Bit = { of: { c: string; d: string }[]; w: number; h: number; x: number; y: number; dx: number; up: number; down: number; at: number; time: number; turn: number; soft?: boolean };
const bit = (q: Pixels, x: number, y: number, dx: number, up: number, down: number, at: number, time: number, turn: number, soft = false): Bit => ({ of: q.shapes(), w: q.w, h: q.h, x, y, dx, up, down, at, time, turn, soft });
const brown = feather('#e9d3bb', '#cfae8c'), white = feather('#ffffff', '#ddd6ea');
const pegs = [bit(peg, 40, 40, -44, 34, 30, 0.25, 0.95, -540), bit(peg, 62, 34, 38, 38, 36, 0.45, 1, 720), bit(peg, 52, 40, -24, 42, 38, 0.8, 0.95, -720), bit(peg, 66, 44, 46, 26, 28, 1.05, 0.9, 540)];
export const PACKING = {
  dust: [0, 1, 2].map((s) => dust(s).shapes()), size: DUST,
  puffs: [puff(26, 14, [[8, 8, 5, 4], [14, 6.5, 5, 5], [19, 8, 4, 3.4]]), puff(20, 12, [[7, 7, 4, 3.4], [12, 6, 4.4, 4]])],
  /** The place of the cloud and of the character. Everything is drawn for the GM side. The PC side uses the same numbers from the right. */
  at: { dust: [9, UP + 5], hero: [39, UP + 40], feet: [[11, 41], [20, 41]] },
  gm: { ready: ready(true).shapes(), behind: behind(true).shapes(), foot: foot(true).shapes(), bits: [...pegs, bit(brown, 34, 40, -30, 34, 44, 0.35, 2, -40, true), bit(white, 58, 32, 22, 38, 52, 0.6, 2.1, 50, true), bit(brown, 70, 40, 34, 22, 40, 0.9, 1.9, -50, true), bit(white, 46, 36, -12, 36, 50, 1.1, 1.9, 40, true), bit(smallScroll, 48, 40, -52, 28, 34, 0.6, 1, -500), bit(compass, 58, 40, 30, 46, 40, 0.75, 1.05, 400)] },
  pc: { ready: ready(false).shapes(), behind: behind(false).shapes(), foot: foot(false).shapes(), bits: [...pegs, bit(white, 34, 40, -28, 32, 44, 0.35, 2, -40, true), bit(white, 62, 34, 26, 38, 50, 0.95, 2, 45, true), bit(spoon, 48, 40, -50, 30, 34, 0.55, 1, -600), bit(sock, 58, 38, 28, 46, 40, 0.7, 1.05, 420), bit(wool, 44, 40, -34, 40, 38, 0.95, 1.05, -500), bit(mug, 64, 42, 48, 30, 30, 0.4, 0.95, 480)] },
};
export const ART = {
  tree: yuleTree().shapes(), star: star.shapes(), lights: [0, 1].map((n) => lights(n).shapes()), gifts: YULE ? on([gift(9, 7, ROSE, '#d98585', '#fff3c9'), 68, 53], [gift(7, 9, BLUE, '#86a5da', GOLD), 98, 51], [gift(9, 6, '#a6d8ae', '#86bd92', '#f4b8a4'), 101, 56]) : [],
  flakes: [flakes(17, false, 3).shapes(), flakes(11, true, 71).shapes()],
  clouds: clouds(), sun: sun().shapes(), stars: stars().shapes(SIDE, 160), hills: hills().shapes(SIDE), ground: ground().shapes(SIDE), earth: earth().shapes(), sides: SIDES, steam: steam().shapes(), fireplace: fireplace().shapes(), flames: [0, 1, 2].map((s) => flame(s).shapes()),
  gm: { shut: tent(GM, 'GM', false, false).shapes(), open: tent(GM, 'GM', true, false).shapes() }, pc: { shut: tent(PC, 'PC', false, true).shapes(), open: tent(PC, 'PC', true, true).shapes() },
};
/** Where each part goes on the ground. */
export const PLACE = { gm: [9, UP + 7], pc: [CAMP.w - 9 - TENT.w, UP + 7], fireplace: [73, UP + 68], flame: [76, UP + 47], tree: [71, UP + 14], star: [82, UP + 8] } as const;
