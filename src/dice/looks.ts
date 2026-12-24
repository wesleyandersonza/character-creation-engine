/** The design of the dice for each damage type: colours, a pattern for the faces, a trail, and the mark that the dice leave on the table. */
import { contrast, hex, type Palette } from '../theme/palette';

export type Look = 'plain' | 'acid' | 'bludgeoning' | 'cold' | 'fire' | 'force' | 'lightning' | 'necrotic' | 'piercing' | 'poison' | 'psychic' | 'radiant' | 'slashing' | 'thunder' | 'healing' | 'ward';
export type Bit = 'ember' | 'flake' | 'spark' | 'ring' | 'drop' | 'puff' | 'wisp' | 'glint' | 'hexagon' | 'chip' | 'sliver' | 'streak' | 'leaf' | 'curl';
type Lch = [number, number, number];
/** base: the faces. glow: bright details. deep: shadows and the mark. mark: what stays on the table, in plain words. */
interface Design { base: Lch; glow: Lch; deep: Lch; trail: Bit; mark: string }
export const DESIGNS: Record<Exclude<Look, 'plain'>, Design> = {
  fire: { base: [0.8, 0.125, 52], glow: [0.88, 0.15, 85], deep: [0.4, 0.05, 40], trail: 'ember', mark: 'a scorch with a glowing edge' },
  cold: { base: [0.87, 0.06, 225], glow: [0.97, 0.02, 220], deep: [0.62, 0.09, 235], trail: 'flake', mark: 'a star of frost' },
  lightning: { base: [0.9, 0.12, 100], glow: [0.97, 0.07, 105], deep: [0.58, 0.14, 290], trail: 'spark', mark: 'burns that branch like lightning' },
  thunder: { base: [0.77, 0.07, 268], glow: [0.93, 0.035, 265], deep: [0.5, 0.09, 268], trail: 'ring', mark: 'rings that spread' },
  acid: { base: [0.87, 0.15, 125], glow: [0.95, 0.12, 118], deep: [0.55, 0.13, 132], trail: 'drop', mark: 'a pool with bubbles' },
  poison: { base: [0.77, 0.11, 152], glow: [0.86, 0.09, 145], deep: [0.52, 0.1, 315], trail: 'puff', mark: 'a sick cloud' },
  necrotic: { base: [0.72, 0.045, 330], glow: [0.86, 0.06, 150], deep: [0.38, 0.05, 325], trail: 'wisp', mark: 'dry roots that wither' },
  radiant: { base: [0.93, 0.075, 92], glow: [0.985, 0.04, 98], deep: [0.72, 0.12, 80], trail: 'glint', mark: 'a sun with rays' },
  psychic: { base: [0.81, 0.115, 345], glow: [0.93, 0.06, 335], deep: [0.55, 0.15, 340], trail: 'curl', mark: 'a spiral' },
  force: { base: [0.78, 0.1, 300], glow: [0.92, 0.055, 295], deep: [0.52, 0.15, 300], trail: 'hexagon', mark: 'a glowing circle of six sides' },
  bludgeoning: { base: [0.79, 0.04, 65], glow: [0.91, 0.025, 75], deep: [0.44, 0.035, 55], trail: 'chip', mark: 'a dent with cracks' },
  piercing: { base: [0.82, 0.035, 215], glow: [0.95, 0.015, 210], deep: [0.42, 0.04, 235], trail: 'sliver', mark: 'deep holes' },
  slashing: { base: [0.81, 0.07, 18], glow: [0.95, 0.025, 20], deep: [0.45, 0.09, 18], trail: 'streak', mark: 'three long cuts' },
  healing: { base: [0.88, 0.085, 160], glow: [0.93, 0.07, 355], deep: [0.57, 0.1, 155], trail: 'leaf', mark: 'leaves and flowers' },
  ward: { base: [0.86, 0.07, 200], glow: [0.97, 0.03, 200], deep: [0.55, 0.09, 215], trail: 'ring', mark: 'a round shield of light' },
};
/** All looks for a damage type in words. "fire and necrotic" gives two looks, so the dice share them. */
export function looksOf(type = ''): Look[] {
  const t = type.toLowerCase(), found = (Object.keys(DESIGNS) as Look[]).filter((k) => t.includes(k)).sort((a, b) => t.indexOf(a) - t.indexOf(b));
  if (/temporary/.test(t)) return ['ward'];
  if (/heal|hit points/.test(t)) return ['healing'];
  return found.length ? found : ['plain'];
}
export interface Paint { look: Look; /** Darkest to lightest. */ shades: string[]; ink: string; line: string; glow: string; deep: string; gold: string }
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
export const fade = (h: string, a: number) => `rgba(${rgb(h).join()},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const LEVELS = 28;
/** The colours of one look. Plain dice use the colours of the class. */
export function paintFor(look: Look, pal: Pick<Palette, 'accent' | 'onAccent' | 'panel'>): Paint {
  const d = look === 'plain' ? undefined : DESIGNS[look], base = d ? hex(d.base) : pal.accent, dark = d ? hex([0.27, 0.045, d.deep[2]]) : pal.onAccent, white = '#fffdfa', night = '#2b2630';
  // The number must stay easy to read on the darkest face that shows one.
  let ink = dark; for (let i = 0; i < 20 && contrast(ink, mix(base, night, 0.16)) < 5; i++) ink = mix(ink, contrast('#1c1820', base) > contrast(white, base) ? '#1c1820' : white, 0.25);
  const shades = Array.from({ length: LEVELS }, (_, i) => { const l = i / (LEVELS - 1); return l < 0.7 ? mix(mix(base, night, 0.42), base, l / 0.7) : mix(base, white, ((l - 0.7) / 0.3) * 0.5); });
  return { look, shades, ink, line: mix(base, night, 0.55), glow: d ? hex(d.glow) : mix(base, white, 0.6), deep: d ? hex(d.deep) : mix(base, night, 0.5), gold: '#f2c14e' };
}
