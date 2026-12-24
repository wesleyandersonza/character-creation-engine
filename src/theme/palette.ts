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

/** hue and chroma tint the page. m and n are the two materials of the border, such as wood and leaves. */
interface ClassTone { hue: number; chroma: number; main: Lch; m: Lch; n: Lch }
const CLASS_TONE: Record<string, ClassTone> = {
  // The pages that do not belong to a class, such as the list of characters
  app: { hue: 275, chroma: 0.026, main: [0.84, 0.05, 275], m: [0.7, 0.05, 275], n: [0.8, 0.06, 330] },
  druid: { hue: 140, chroma: 0.036, main: [0.84, 0.075, 145], m: [0.66, 0.05, 70], n: [0.76, 0.095, 142] },
  hunter: { hue: 70, chroma: 0.036, main: [0.85, 0.07, 65], m: [0.74, 0.07, 62], n: [0.92, 0.03, 85] },
  mage: { hue: 280, chroma: 0.038, main: [0.82, 0.075, 282], m: [0.72, 0.06, 275], n: [0.84, 0.07, 235] },
  monk: { hue: 178, chroma: 0.034, main: [0.85, 0.065, 172], m: [0.8, 0.085, 122], n: [0.75, 0.085, 155] },
  paladin: { hue: 95, chroma: 0.036, main: [0.87, 0.075, 90], m: [0.8, 0.095, 86], n: [0.88, 0.04, 250] },
  priest: { hue: 350, chroma: 0.03, main: [0.85, 0.06, 345], m: [0.78, 0.055, 55], n: [0.88, 0.05, 330] },
  rogue: { hue: 355, chroma: 0.014, main: [0.82, 0.035, 350], m: [0.76, 0.018, 280], n: [0.66, 0.045, 10] },
  shaman: { hue: 222, chroma: 0.036, main: [0.83, 0.065, 222], m: [0.72, 0.07, 48], n: [0.8, 0.075, 195] },
  warlock: { hue: 312, chroma: 0.038, main: [0.81, 0.08, 312], m: [0.66, 0.065, 325], n: [0.78, 0.085, 300] },
  warrior: { hue: 38, chroma: 0.026, main: [0.83, 0.06, 32], m: [0.74, 0.022, 250], n: [0.76, 0.08, 34] },
  deathknight: { hue: 240, chroma: 0.022, main: [0.82, 0.045, 235], m: [0.72, 0.035, 245], n: [0.89, 0.05, 215] },
  demonhunter: { hue: 120, chroma: 0.034, main: [0.85, 0.09, 122], m: [0.72, 0.055, 305], n: [0.85, 0.11, 125] },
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
  tone: Tone; page: string; page2: string; panel: string; field: string; ink: string; soft: string; icon: string; line: string; shade: string; veil: string;
  main: string; onMain: string; accent: string; onAccent: string; accentInk: string; metal: string;
  good: string; onGood: string; goodInk: string; bad: string; onBad: string; badInk: string; pip: string;
  art: { m: Ramp; n: Ramp; a: Ramp; edge: string };
}
export const styleKey = (classId: string, sub?: string) => (sub && SUB_TONE[`${classId}/${sub}`] ? `${classId}/${sub}` : classId);

/**
 * All colours are soft. The page is a very light grey and the panels are pastel. The text is a deep tint of the class colour and never black, and a filled button is a
 * pastel with deep text. "strong" is a setting for people who need more contrast.
 */
export function palette(classId: string, sub: string | undefined, tone: Tone, strong = false): Palette {
  const c = CLASS_TONE[classId] ?? CLASS_TONE.warrior;
  const st = sub ? SUB_TONE[`${classId}/${sub}`] : undefined;
  const t: Tone = tone === 'dark' ? 'dark' : 'light', light = t === 'light', dir = light ? -1 : 1;
  const hue = st?.hue ?? c.hue, ch = c.chroma * (strong ? 0.4 : 1);
  const n = (L: number, k: number) => hex([L, ch * k, hue]);
  // Behind everything is a very light grey. The colour of the class is in the panels, the headings and the borders.
  const page = light ? '#f7f7f7' : n(strong ? 0.16 : 0.32, 0.8), page2 = light ? n(0.952, 0.8) : n(0.345, 0.9);
  const panel = light ? n(strong ? 1 : 0.986, 0.35) : n(strong ? 0.2 : 0.37, 0.8), field = light ? n(strong ? 0.985 : 0.957, 0.75) : n(strong ? 0.25 : 0.42, 0.85);
  const grounds = [panel, field, page];
  const [, ac, ah] = st?.accent ?? c.main;
  const tint = Math.max(0.02, Math.min(0.045, c.chroma));
  const ink = fit([light ? 0.37 : 0.93, light ? tint : 0.015, hue], grounds, strong ? 12.5 : 7.1, dir);
  const soft = fit([light ? 0.49 : 0.84, light ? tint : 0.02, hue], grounds, strong ? 7.5 : 4.7, dir);
  const line = fit([light ? 0.72 : 0.6, tint * 1.1, hue], [panel, field], strong ? 6 : 3.05, dir);
  const accentInk = fit([light ? 0.52 : 0.82, Math.min(ac, light ? 0.14 : 0.1), ah], grounds, strong ? 7 : 4.6, dir);
  // A filled shape and the text on it. Both have the same hue.
  const filled = (L: number, C: number, H: number): [string, string] => { const bg = hex(strong && light ? [0.4, C, H] : [L, C, H]); return [bg, strong && light ? fit([0.97, 0.01, H], [bg], 7, 1) : fit([0.36, Math.min(0.06, C * 0.7), H], [bg], strong ? 7 : 5.6, -1)]; };
  const [accent, onAccent] = filled(light ? 0.835 : 0.8, Math.min(0.105, ac * 0.72), ah);
  const [good, onGood] = filled(0.85, 0.085, 152), [bad, onBad] = filled(light ? 0.835 : 0.8, 0.075, 18);
  const mh = st?.hue ?? c.main[2];
  const [main, onMain] = light ? filled(c.main[0], c.main[1], mh) : [hex([strong ? 0.36 : 0.48, c.main[1], mh]), hex([0.97, 0.01, mh])];
  const ramp = ([L, C, H]: Lch, k = 0): Ramp => { const m = light ? L : L - 0.1; return [hex([Math.min(0.965, m + 0.12 + k), C * 0.7, H]), hex([m, C, H]), hex([m - 0.13, C * 1.08, H])]; };
  return {
    tone: t, page, page2, panel, field, ink, soft, line, icon: fit([light ? 0.5 : 0.82, Math.min(0.07, tint * 1.6), hue], [panel, field], strong ? 7 : 4.5, dir), shade: light ? `rgb(${rgbOf(hex([0.45, tint, hue]))} / .2)` : 'rgb(0 0 0 / .28)', veil: light ? `rgb(${rgbOf(hex([0.42, tint, hue]))} / .5)` : 'rgb(0 0 0 / .5)',
    main, onMain, accent, onAccent, accentInk, metal: hex([light ? c.m[0] - 0.05 : c.m[0] - 0.1, c.m[1], c.m[2]]), good, onGood, goodInk: fit([light ? 0.5 : 0.82, 0.1, 152], grounds, 4.6, dir), bad, onBad, badInk: fit([light ? 0.52 : 0.8, 0.13, 20], grounds, 4.6, dir), pip: st?.pip ?? 'dot',
    art: { m: ramp(c.m), n: ramp(c.n), a: ramp([st ? 0.74 : c.n[0], Math.min(0.13, ac * 0.85), ah]), edge: hex(light ? [0.5, 0.045, c.m[2]] : [0.24, 0.03, c.m[2]]) },
  };
}
const rgbOf = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
