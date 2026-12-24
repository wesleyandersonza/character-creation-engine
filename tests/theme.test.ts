import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/rules/classes';
import { contrast, palette, SUB_TONE } from '../src/theme/palette';
import { EMBLEMS, frameSvg, HEADINGS, PIPS } from '../src/theme/frames';
import { CLASS_ICONS, drawIcon, SUB_ICONS } from '../src/theme/icons';

const styles = CLASSES.flatMap((c) => [[c.id, undefined] as const, ...c.subclasses.map((s) => [c.id, s.id] as const)]);
describe('styles', () => {
  it('has an icon, a colour and a small sign for every class and subclass', () => {
    for (const c of CLASSES) {
      expect(CLASS_ICONS[c.id], c.id).toBeDefined(); expect(EMBLEMS[c.id], c.id).toBeDefined(); expect(HEADINGS[c.id], c.id).toBeDefined();
      for (const s of c.subclasses) { const k = `${c.id}/${s.id}`; expect(SUB_ICONS[k], k).toBeDefined(); expect(SUB_TONE[k], k).toBeDefined(); expect(PIPS[SUB_TONE[k].pip], k).toBeDefined(); }
    }
  });
  it('gives every subclass a sheet of its own', () => {
    const looks = styles.map(([c, s]) => frameSvg(c, s, palette(c, s, 'match'), 'main'));
    expect(new Set(looks).size).toBe(styles.length);
    expect(new Set(styles.map(([c, s]) => drawIcon(c, s, '#000', '#fff'))).size).toBe(styles.length);
  });
  it.each(['light', 'dark', 'match'] as const)('is easy to read in %s mode', (tone) => {
    for (const strong of [false, true]) for (const [c, s] of [...styles, ['app', undefined] as const]) {
      const p = palette(c, s, tone, strong), name = `${c}/${s ?? ''} ${tone} ${strong}`;
      for (const bg of [p.panel, p.field, p.page]) {
        expect(contrast(p.ink, bg), `${name} ink`).toBeGreaterThanOrEqual(strong ? 12 : 8);
        expect(contrast(p.soft, bg), `${name} soft`).toBeGreaterThanOrEqual(strong ? 7 : 4.5);
      }
      expect(contrast(p.accentInk, p.panel), `${name} accent text`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.accentInk, p.page), `${name} accent on the page`).toBeGreaterThanOrEqual(3);
      expect(contrast(p.onAccent, p.accent), `${name} button`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.onMain, p.main), `${name} heading`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.onGood, p.good), `${name} heal`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.onBad, p.bad), `${name} damage`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.line, p.panel), `${name} lines`).toBeGreaterThanOrEqual(3);
    }
  });
});
