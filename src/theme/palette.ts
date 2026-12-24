/** Colours for each class and subclass. Every colour that carries text is moved until it is easy to read. */
export type Tone = 'light' | 'dark';
type Lch = [number, number, number];

const toLinear = ([L, C, H]: Lch): number[] => {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
const inside = (rgb: number[]) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
export function hex(c: Lch): string {
  let [L, C, H] = c;
  let rgb = toLinear([L, C, H]);
  while (!inside(rgb) && C > 0.001) { C *= 0.96; rgb = toLinear([L, C, H]); }
  return `#${rgb.map((v) => { const x = Math.min(1, Math.max(0, v)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('')}`;
}
const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Makes a colour lighter or darker until it stands out enough on every background. */
function fit(c: Lch, on: string[], ratio: number, dir: 1 | -1): string {
  let [L, C, H] = c;
  for (let i = 0; i < 120; i++) {
    const h = hex([L, C, H]);
    if (on.every((x) => contrast(h, x) >= ratio)) return h;
    L += dir * 0.01;
    if (L <= 0 || L >= 1) return dir > 0 ? '#ffffff' : '#000000';
  }
  return dir > 0 ? '#ffffff' : '#000000';
}

interface ClassTone { tone: Tone; hue: number; chroma: number; main: Lch; metal: Lch }
const CLASS_TONE: Record<string, ClassTone> = {
  // The pages that do not belong to a class, such as the list of characters
  app: { tone: 'light', hue: 235, chroma: 0.014, main: [0.33, 0.05, 240], metal: [0.5, 0.05, 235] },
  druid: { tone: 'light', hue: 128, chroma: 0.03, main: [0.38, 0.075, 145], metal: [0.45, 0.06, 95] },
  hunter: { tone: 'light', hue: 72, chroma: 0.034, main: [0.38, 0.065, 45], metal: [0.46, 0.085, 48] },
  mage: { tone: 'dark', hue: 272, chroma: 0.055, main: [0.4, 0.13, 270], metal: [0.76, 0.07, 255] },
  monk: { tone: 'light', hue: 172, chroma: 0.026, main: [0.4, 0.07, 172], metal: [0.52, 0.085, 150] },
  paladin: { tone: 'light', hue: 250, chroma: 0.01, main: [0.36, 0.045, 255], metal: [0.6, 0.1, 85] },
  priest: { tone: 'light', hue: 318, chroma: 0.02, main: [0.4, 0.075, 305], metal: [0.58, 0.075, 75] },
  rogue: { tone: 'dark', hue: 30, chroma: 0.008, main: [0.36, 0.035, 20], metal: [0.7, 0.018, 250] },
  shaman: { tone: 'dark', hue: 222, chroma: 0.035, main: [0.42, 0.08, 230], metal: [0.72, 0.09, 65] },
  warlock: { tone: 'dark', hue: 318, chroma: 0.045, main: [0.39, 0.12, 315], metal: [0.68, 0.06, 330] },
  warrior: { tone: 'light', hue: 40, chroma: 0.008, main: [0.33, 0.03, 30], metal: [0.45, 0.018, 250] },
  deathknight: { tone: 'dark', hue: 215, chroma: 0.022, main: [0.36, 0.05, 220], metal: [0.74, 0.045, 225] },
  demonhunter: { tone: 'dark', hue: 145, chroma: 0.025, main: [0.38, 0.07, 145], metal: [0.72, 0.06, 130] },
};
interface SubTone { accent: Lch; tone?: Tone; hue?: number; pip: string }
const s = (L: number, C: number, H: number, pip: string, extra: Partial<SubTone> = {}): SubTone => ({ accent: [L, C, H], pip, ...extra });
export const SUB_TONE: Record<string, SubTone> = {
  'druid/balance': s(0.45, 0.15, 285, 'moon'), 'druid/feral': s(0.55, 0.16, 55, 'claw'), 'druid/guardian': s(0.45, 0.13, 20, 'paw'), 'druid/restoration': s(0.48, 0.13, 145, 'leaf'),
  'hunter/beast-master': s(0.48, 0.14, 35, 'fang'), 'hunter/marksman': s(0.46, 0.11, 245, 'ring'), 'hunter/survival': s(0.47, 0.11, 125, 'arrow'),
  'mage/arcane': s(0.74, 0.17, 325, 'star'), 'mage/fire': s(0.76, 0.16, 50, 'flame'), 'mage/frost': s(0.82, 0.1, 215, 'flake'),
  'monk/brewmaster': s(0.54, 0.13, 62, 'barrel'), 'monk/mistweaver': s(0.5, 0.1, 178, 'mist'), 'monk/windwalker': s(0.49, 0.13, 250, 'swirl'),
  'paladin/holy': s(0.58, 0.13, 80, 'sun'), 'paladin/protection': s(0.46, 0.15, 258, 'shield'), 'paladin/retribution': s(0.48, 0.18, 26, 'sword'),
  'priest/discipline': s(0.49, 0.14, 268, 'half'), 'priest/holy': s(0.57, 0.12, 78, 'wing'), 'priest/shadow': s(0.72, 0.17, 305, 'eye', { tone: 'dark', hue: 300 }),
  'rogue/assassin': s(0.78, 0.17, 138, 'poison'), 'rogue/outlaw': s(0.72, 0.17, 40, 'coin'), 'rogue/subtlety': s(0.74, 0.13, 295, 'hood'),
  'shaman/elemental': s(0.78, 0.16, 62, 'bolt'), 'shaman/enhancement': s(0.74, 0.13, 260, 'axe'), 'shaman/restoration': s(0.8, 0.11, 190, 'wave'),
  'warlock/affliction': s(0.78, 0.15, 150, 'hourglass'), 'warlock/demonology': s(0.73, 0.18, 345, 'horns'), 'warlock/destruction': s(0.76, 0.17, 48, 'ember'),
  'warrior/arms': s(0.45, 0.09, 245, 'blade'), 'warrior/fury': s(0.5, 0.19, 28, 'cross'), 'warrior/protection': s(0.52, 0.1, 75, 'boss'),
  'deathknight/blood': s(0.7, 0.18, 22, 'drop'), 'deathknight/frost': s(0.84, 0.09, 210, 'crystal'), 'deathknight/unholy': s(0.8, 0.17, 130, 'skull'),
  'demonhunter/havoc': s(0.86, 0.2, 128, 'crescent'), 'demonhunter/vengeance': s(0.77, 0.17, 52, 'pyre'), 'demonhunter/wrath': s(0.74, 0.16, 320, 'bat'),
};

export interface Palette {
  tone: Tone; page: string; page2: string; panel: string; field: string; ink: string; soft: string; line: string;
  main: string; onMain: string; accent: string; onAccent: string; accentInk: string; metal: string; edge: string;
  good: string; onGood: string; bad: string; onBad: string; pip: string;
}
export const styleKey = (classId: string, sub?: string) => (sub && SUB_TONE[`${classId}/${sub}`] ? `${classId}/${sub}` : classId);

export function palette(classId: string, sub: string | undefined, tone: Tone | 'match', strong = false): Palette {
  const c = CLASS_TONE[classId] ?? CLASS_TONE.warrior;
  const st = sub ? SUB_TONE[`${classId}/${sub}`] : undefined;
  const t: Tone = tone === 'match' ? (st?.tone ?? c.tone) : tone;
  const hue = st?.hue ?? c.hue, ch = c.chroma;
  const light = t === 'light';
  const n = (L: number, k = 1) => hex([L, strong ? ch * 0.4 : ch * k, hue]);
  const page = light ? n(strong ? 0.93 : 0.875, 1.35) : n(strong ? 0.08 : 0.155), page2 = light ? n(0.84, 1.5) : n(0.19, 1.2);
  const panel = light ? n(strong ? 1 : 0.968, 0.55) : n(strong ? 0.12 : 0.215, 1.05), field = light ? n(strong ? 0.975 : 0.93, 0.8) : n(strong ? 0.18 : 0.275, 1.1);
  const grounds = [panel, field, page];
  const dir = light ? -1 : 1;
  const ink = fit([light ? 0.24 : 0.94, ch * 0.7, hue], grounds, strong ? 14 : 9, dir);
  const soft = fit([light ? 0.42 : 0.8, ch * 0.9, hue], grounds, strong ? 8 : 5.2, dir);
  const line = fit([light ? 0.58 : 0.55, ch * 1.2, hue], [panel, field], strong ? 6 : 3.1, dir);
  const accentBase: Lch = st?.accent ?? c.main;
  const acc: Lch = [light ? Math.min(0.56, accentBase[0]) : Math.max(0.72, accentBase[0]), accentBase[1], accentBase[2]];
  const accent = fit(acc, [panel, field], strong ? 5.5 : 3.2, dir);
  const dark = hex([0.15, 0.02, accentBase[2]]);
  const pick = (bg: string) => (contrast(bg, '#ffffff') >= contrast(bg, dark) ? '#ffffff' : dark);
  // A button colour that its label is easy to read on.
  const fill = (x: Lch): string => { let [L, C, H] = x; for (let i = 0; i < 60; i++) { const h = hex([L, C, H]); if (contrast(h, pick(h)) >= (strong ? 7 : 4.8) && contrast(h, panel) >= 3) return h; L += dir * 0.01; } return hex([L, C, H]); };
  const accentFill = fill([light ? Math.min(0.5, acc[0]) : acc[0], acc[1], acc[2]]);
  const main = light ? hex(c.main) : hex([Math.min(0.42, c.main[0]), c.main[1], st?.hue ?? c.main[2]]);
  const metalTone: Lch = light ? [Math.min(0.6, c.metal[0]), c.metal[1], c.metal[2]] : [Math.max(0.62, c.metal[0]), c.metal[1], c.metal[2]];
  const good = fill(light ? [0.45, 0.12, 150] : [0.78, 0.15, 150]), bad = fill(light ? [0.47, 0.17, 25] : [0.72, 0.16, 22]);
  return {
    tone: t, page, page2, panel, field, ink, soft, line, main, onMain: fit([0.97, 0.01, hue], [main], 7, 1),
    accent: accentFill, onAccent: pick(accentFill), accentInk: fit(light ? [accent ? Math.min(0.5, acc[0]) : 0.5, acc[1], acc[2]] : acc, [panel, field], strong ? 7 : 4.6, dir),
    metal: hex(metalTone), edge: hex(light ? [0.27, 0.03, c.metal[2]] : [0.11, 0.02, hue]), good, onGood: pick(good), bad, onBad: pick(bad), pip: st?.pip ?? 'dot',
  };
}
