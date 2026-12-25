import type { CSSProperties } from 'react';
import { createContext } from 'react';
import { signSvg, svgUrl } from './frames';
import { palette, type Palette } from './palette';
import type { Settings } from '../app/store';
import type { Entry } from '../rules/character';
import { KINDS, kindOf } from '../rules/kinds';

const FONTS: Record<string, string> = {
  druid: 'Almendra', hunter: 'Rokkitt', mage: 'Philosopher', monk: 'El Messiri', paladin: 'Cinzel', priest: 'Cormorant SC', rogue: 'Grenze', shaman: 'Skranji',
  warlock: 'Metamorphous', warrior: 'Germania One', deathknight: 'Grenze Gotisch', demonhunter: 'Trade Winds',
};
/** "kind" is the type of a creature, such as beast. Only an NPC has one. */
export interface Theme { pal: Palette; style: CSSProperties; classId: string; sub?: string; kind?: string }
const seen = new Map<string, Theme>();
type Look = Pick<Settings, 'tone' | 'contrast' | 'font'>;

/** All the colours, borders and fonts of one class or subclass, as CSS variables. */
export function themeFor(classId: string, sub: string | undefined, look: Look, kind?: string): Theme {
  const tone = look.tone;
  const key = [classId, sub, tone, look.contrast, look.font, kind].join('|');
  const old = seen.get(key);
  if (old) return old;
  const pal = palette(classId, sub, tone, look.contrast, KINDS.find((k) => k.id === kind)?.sign);
  const v: Record<string, string> = {};
  for (const [k, value] of Object.entries(pal)) if (typeof value === 'string' && k !== 'tone' && k !== 'pip') v[`--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = value;
  if (classId !== 'app') {
    v['--sign'] = svgUrl(signSvg(pal));
    v['--head-font'] = look.font === 'plain' ? 'var(--body-font)' : `'${FONTS[classId] ?? 'Germania One'}', var(--body-font)`;
  } else v['--head-font'] = look.font === 'plain' ? 'var(--body-font)' : `'Philosopher', var(--body-font)`;
  v.colorScheme = pal.tone;
  const theme = { pal, style: v as CSSProperties, classId, sub, kind };
  seen.set(key, theme);
  return theme;
}
/** The style that a border and an icon inside this part of the page should use. */
export const ThemeContext = createContext<Theme | null>(null);
/** Splits a style name such as "mage/fire". */
export const splitStyle = (s: string): [string, string | undefined] => { const [c, sub] = s.split('/'); return [c || 'warrior', sub]; };
/** The style of an entry. A hero has the style of the class. An NPC has the style that the GM chose and the picture of its type. */
export function styleOf(e: Entry): { cls: string; sub?: string; kind?: string } {
  if (e.kind === 'hero') return { cls: e.classes[0].id, sub: e.classes[0].sub };
  const [cls, sub] = splitStyle(e.style);
  return { cls, sub, kind: kindOf(e.type).id };
}
