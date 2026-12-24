import type { CSSProperties } from 'react';
import { frameSvg, HEADINGS, patternSvg, svgUrl } from './frames';
import { palette, type Palette } from './palette';
import type { Settings } from '../app/store';

const FONTS: Record<string, string> = {
  druid: 'Almendra', hunter: 'Rokkitt', mage: 'Philosopher', monk: 'El Messiri', paladin: 'Cinzel', priest: 'Cormorant SC', rogue: 'Grenze', shaman: 'Skranji',
  warlock: 'Metamorphous', warrior: 'Germania One', deathknight: 'Grenze Gotisch', demonhunter: 'Trade Winds',
};
export interface Theme { pal: Palette; style: CSSProperties; classId: string; sub?: string }
const seen = new Map<string, Theme>();
type Look = Pick<Settings, 'tone' | 'contrast' | 'font'>;

/** All the colours, borders and fonts of one class or subclass, as CSS variables. */
export function themeFor(classId: string, sub: string | undefined, look: Look): Theme {
  const systemDark = classId === 'app' && look.tone === 'match' && typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const tone = systemDark ? 'dark' : look.tone;
  const key = [classId, sub, tone, look.contrast, look.font].join('|');
  const old = seen.get(key);
  if (old) return old;
  const pal = palette(classId, sub, tone, look.contrast);
  const v: Record<string, string> = {};
  for (const [k, value] of Object.entries(pal)) if (k !== 'tone' && k !== 'pip') v[`--${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = value;
  if (classId !== 'app') {
    v['--frame-main'] = svgUrl(frameSvg(classId, sub, pal, 'main'));
    v['--frame-panel'] = svgUrl(frameSvg(classId, sub, pal, 'panel'));
    v['--pattern'] = svgUrl(patternSvg(pal));
    v['--head-clip'] = HEADINGS[classId] ?? 'none';
    v['--head-font'] = look.font === 'plain' ? 'var(--body-font)' : `'${FONTS[classId] ?? 'Germania One'}', var(--body-font)`;
  } else v['--head-font'] = look.font === 'plain' ? 'var(--body-font)' : `'Philosopher', var(--body-font)`;
  v['color-scheme'] = pal.tone;
  const theme = { pal, style: v as CSSProperties, classId, sub };
  seen.set(key, theme);
  return theme;
}
/** Splits a style name such as "mage/fire". */
export const splitStyle = (s: string): [string, string | undefined] => { const [c, sub] = s.split('/'); return [c || 'warrior', sub]; };
