/**
 * Colours. The sheet itself is neutral: light grey, soft dark grey and thin grey lines. Each class adds one highlight colour, and this colour is the link
 * between everything that belongs to the class: its icon, its border, the open tab, the main buttons and the signs at the headings.
 * Every colour that carries text is moved until it is easy to read.
 */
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

/** "hi" is the highlight of the class. "quiet" is the hue of the quiet material of the border, such as pale wood, stone or silver. "cut" is the hue of the outlines of the icon, where the highlight would make a muddy dark colour. */
interface ClassTone { hi: Lch; quiet: number; cut?: number }
export const CLASS_TONE: Record<string, ClassTone> = {
  // The pages that do not belong to a class, such as the list of characters
  app: { hi: [0.85, 0.05, 275], quiet: 275 },
  druid: { hi: [0.85, 0.08, 148], quiet: 80, cut: 158 },
  hunter: { hi: [0.86, 0.075, 66], quiet: 75, cut: 48 },
  mage: { hi: [0.83, 0.075, 283], quiet: 275 },
  monk: { hi: [0.86, 0.068, 178], quiet: 120, cut: 190 },
  paladin: { hi: [0.88, 0.085, 92], quiet: 90, cut: 58 },
  priest: { hi: [0.86, 0.06, 342], quiet: 60 },
  rogue: { hi: [0.81, 0.065, 8], quiet: 300 },
  shaman: { hi: [0.84, 0.068, 222], quiet: 65 },
  warlock: { hi: [0.82, 0.08, 312], quiet: 320 },
  warrior: { hi: [0.84, 0.075, 36], quiet: 250, cut: 22 },
  deathknight: { hi: [0.82, 0.045, 248], quiet: 240 },
  demonhunter: { hi: [0.87, 0.095, 124], quiet: 300, cut: 156 },
};
interface SubTone { accent: Lch; hue?: number; pip: string }
const s = (L: number, C: number, H: number, pip: string, extra: Partial<SubTone> = {}): SubTone => ({ accent: [L, C, H], pip, ...extra });
export const SUB_TONE: Record<string, SubTone> = {
  'druid/balance': s(0.45, 0.15, 285, 'moon'), 'druid/feral': s(0.55, 0.16, 55, 'claw'), 'druid/guardian': s(0.45, 0.13, 20, 'paw'), 'druid/restoration': s(0.48, 0.13, 145, 'leaf'),
  'hunter/beast-master': s(0.48, 0.14, 35, 'fang'), 'hunter/marksman': s(0.46, 0.11, 245, 'ring'), 'hunter/survival': s(0.47, 0.11, 125, 'arrow'),
  'mage/arcane': s(0.74, 0.17, 325, 'star'), 'mage/fire': s(0.76, 0.16, 50, 'flame'), 'mage/frost': s(0.82, 0.1, 215, 'flake'),
  'monk/brewmaster': s(0.54, 0.13, 62, 'barrel'), 'monk/mistweaver': s(0.5, 0.1, 178, 'mist'), 'monk/windwalker': s(0.49, 0.13, 250, 'swirl'),
  'paladin/holy': s(0.58, 0.13, 80, 'sun'), 'paladin/protection': s(0.46, 0.15, 258, 'shield'), 'paladin/retribution': s(0.48, 0.18, 26, 'sword'),
  'priest/discipline': s(0.49, 0.14, 268, 'half'), 'priest/holy': s(0.57, 0.12, 78, 'wing'), 'priest/shadow': s(0.72, 0.17, 305, 'eye', { hue: 303 }),
  'rogue/assassin': s(0.78, 0.17, 138, 'poison'), 'rogue/outlaw': s(0.72, 0.17, 40, 'coin'), 'rogue/subtlety': s(0.74, 0.13, 295, 'hood'),
  'shaman/elemental': s(0.78, 0.16, 62, 'bolt'), 'shaman/enhancement': s(0.74, 0.13, 260, 'axe'), 'shaman/restoration': s(0.8, 0.11, 190, 'wave'),
  'warlock/affliction': s(0.78, 0.15, 150, 'hourglass'), 'warlock/demonology': s(0.73, 0.18, 345, 'horns'), 'warlock/destruction': s(0.76, 0.17, 48, 'ember'),
  'warrior/arms': s(0.45, 0.09, 245, 'blade'), 'warrior/fury': s(0.5, 0.19, 28, 'cross'), 'warrior/protection': s(0.52, 0.1, 75, 'boss'),
  'deathknight/blood': s(0.7, 0.18, 22, 'drop'), 'deathknight/frost': s(0.84, 0.09, 210, 'crystal'), 'deathknight/unholy': s(0.8, 0.17, 130, 'skull'),
  'demonhunter/havoc': s(0.86, 0.2, 128, 'crescent'), 'demonhunter/vengeance': s(0.77, 0.17, 52, 'pyre'), 'demonhunter/wrath': s(0.74, 0.16, 320, 'bat'),
};

/** Three steps of one colour: light, middle and deep. */
export type Ramp = [string, string, string];
export interface Palette {
  tone: Tone; page: string; panel: string; field: string; ink: string; soft: string;
  /** "line" is the edge of a control, and "hair" is a thin line between rows. */
  line: string; hair: string; shade: string; veil: string;
  /** The highlight: a filled shape and the text on it, a strong step for text and icons, a middle step for bars and edges, and a very light step for chosen things. */
  accent: string; onAccent: string; accentInk: string; accentLine: string; accentSoft: string;
  good: string; onGood: string; goodInk: string; bad: string; onBad: string; badInk: string;
  /** The two colours of the icon, which looks like a woodcut: the outline colour and the fill colour. */
  cut: string; tint: string;
  /** The small sign belongs to the subclass. */
  pip: string;
  art: { m: Ramp; n: Ramp; a: Ramp; edge: string };
}
export const styleKey = (classId: string, sub?: string) => (sub && SUB_TONE[`${classId}/${sub}`] ? `${classId}/${sub}` : classId);

/** "strong" is a setting for people who need more contrast. */
export function palette(classId: string, sub: string | undefined, tone: Tone, strong = false, sign?: string): Palette {
  const c = CLASS_TONE[classId] ?? CLASS_TONE.warrior, st = sub ? SUB_TONE[`${classId}/${sub}`] : undefined;
  const t: Tone = tone === 'dark' ? 'dark' : 'light', light = t === 'light', dir = light ? -1 : 1, [, C, H] = c.hi;
  // The grey has a very small part of the highlight in it, so that both belong together.
  const grey = (L: number, k = 0.006) => hex([L, k, H]);
  const page = light ? '#f7f7f7' : grey(strong ? 0.16 : 0.3, 0.012), panel = light ? (strong ? '#ffffff' : '#fdfdfd') : grey(strong ? 0.2 : 0.345, 0.013), field = light ? grey(strong ? 0.985 : 0.968, 0.004) : grey(strong ? 0.25 : 0.395, 0.014);
  const grounds = [panel, field, page];
  const ink = fit([light ? 0.39 : 0.915, 0.014, H], grounds, strong ? 12.5 : light ? 7.6 : 7.2, dir), soft = fit([light ? 0.52 : 0.83, 0.014, H], grounds, strong ? 7.5 : 4.7, dir);
  // A filled shape and the text on it. Both have the same hue.
  const filled = (L: number, k: number, h: number): [string, string] => { const bg = hex(strong && light ? [0.4, k, h] : [L, k, h]); return [bg, strong && light ? fit([0.97, 0.01, h], [bg], 7, 1) : fit([0.36, Math.min(0.06, k * 0.7), h], [bg], strong ? 7 : 5.6, -1)]; };
  const [accent, onAccent] = filled(light ? c.hi[0] : c.hi[0] - 0.03, C, H), [good, onGood] = filled(0.86, 0.07, 152), [bad, onBad] = filled(light ? 0.85 : 0.81, 0.07, 20);
  const deep = Math.min(0.12, C * 1.35), accentInk = fit([light ? 0.54 : 0.84, light ? deep : C, H], grounds, strong ? 7 : 4.6, dir);
  const ramp = (L: number, k: number, h: number): Ramp => { const m = light ? L : L - 0.12; return [hex([Math.min(0.972, m + 0.08), k * 0.6, h]), hex([m, k, h]), hex([m - 0.12, k * 1.15, h])]; };
  const [, sc, sh] = st?.accent ?? [0, C * 1.6, H];
  return {
    tone: t, page, panel, field, ink, soft, line: fit([light ? 0.72 : 0.6, 0.01, H], [panel, field], strong ? 6 : 3.05, dir), hair: grey(light ? (strong ? 0.75 : 0.915) : strong ? 0.5 : 0.45, light ? 0.006 : 0.014),
    shade: light ? `rgb(${rgbOf(grey(0.45, 0.02))} / .18)` : 'rgb(0 0 0 / .28)', veil: light ? `rgb(${rgbOf(grey(0.42, 0.02))} / .5)` : 'rgb(0 0 0 / .5)',
    accent, onAccent, accentInk, accentLine: fit([light ? 0.72 : 0.7, C * 1.2, H], grounds, strong ? 6 : 3.05, dir), accentSoft: light ? hex([0.965, C * 0.22, H]) : hex([strong ? 0.28 : 0.42, C * 0.45, H]),
    good, onGood, goodInk: fit([light ? 0.54 : 0.84, 0.09, 152], grounds, 4.6, dir), bad, onBad, badInk: fit([light ? 0.55 : 0.82, 0.12, 20], grounds, 4.6, dir),
    cut: hex([strong ? 0.24 : light ? 0.36 : 0.25, Math.min(light ? 0.065 : 0.05, C * 0.8), c.cut ?? H]), tint: hex(strong ? [0.95, C * 0.45, H] : [c.hi[0] + (light ? 0.035 : 0.01), C * 0.85, H]), pip: sign ?? st?.pip ?? 'dot',
    art: { m: ramp(0.86, 0.011, c.quiet), n: ramp(c.hi[0] - 0.02, C, H), a: ramp(0.76, Math.min(0.1, sc * 0.65), sh), edge: hex(light ? [0.58, 0.016, c.quiet] : [0.24, 0.015, c.quiet]) },
  };
}
const rgbOf = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
