import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/rules/classes';
import { contrast, palette, SUB_TONE } from '../src/theme/palette';
import { drawFrame, EMBLEMS, frameSvg, PIPS, signSvg } from '../src/theme/frames';
import { parse } from '../src/theme/draw';
import { cornerIcon, crest } from '../src/theme/icons';
import { CLASS_ART, SUB_ART } from '../src/theme/emblems';
import { KIND_ART, KIND_GROUND, KIND_SIGN } from '../src/theme/bestiary';
import { KINDS } from '../src/rules/kinds';

const styles = CLASSES.flatMap((c) => [[c.id, undefined] as const, ...c.subclasses.map((s) => [c.id, s.id] as const)]);
describe('styles', () => {
  it('has an icon, a colour and a small sign for every class and subclass', () => {
    for (const c of CLASSES) {
      expect(CLASS_ART[c.id], c.id).toBeDefined(); expect(EMBLEMS[c.id], c.id).toBeDefined();
      for (const s of c.subclasses) { const k = `${c.id}/${s.id}`; expect(SUB_ART[k], k).toBeDefined(); expect(SUB_TONE[k], k).toBeDefined(); expect(PIPS[SUB_TONE[k].pip], k).toBeDefined(); }
    }
  });
  it('gives every subclass a sheet of its own', () => {
    const looks = styles.map(([c, s]) => frameSvg(c, s, palette(c, s, 'light'), 'main', 900, 300, 40, 'x'));
    expect(new Set(looks).size).toBe(styles.length);
    expect(new Set(styles.map(([c, s]) => cornerIcon(c, s, { cut: '#111111', tint: '#eeeeee' }))).size).toBe(styles.length);
  });
  it('prints every icon like a woodcut, with only a fill colour and an outline colour', () => {
    const pal = { cut: '#112233', tint: '#ddeeff' };
    for (const [c, s] of styles) for (const detail of ['fine', 'small'] as const) {
      const svg = crest(c, s, pal, detail), name = `${c}/${s ?? ''} ${detail}`;
      expect(new Set(svg.match(/#[0-9a-f]{3,6}\b/gi)), name).toEqual(new Set([pal.cut, pal.tint])); expect(svg, name).not.toMatch(/NaN|undefined|Infinity/); expect(crest(c, s, pal, detail), name).toBe(svg);
      expect(svg.length, name).toBeLessThan(detail === 'fine' ? 130_000 : 45_000);
    }
  });
  it.each(['light', 'dark'] as const)('has clear icons in %s mode', (tone) => {
    for (const strong of [false, true]) for (const c of CLASSES) { const p = palette(c.id, undefined, tone, strong); expect(contrast(p.cut, p.tint), `${c.id} ${tone} ${strong}`).toBeGreaterThanOrEqual(strong ? 9 : 6); }
  });
  it.each(['light', 'dark'] as const)('is easy to read, but not harsh, in %s mode', (tone) => {
    for (const strong of [false, true]) for (const [c, s] of [...styles, ['app', undefined] as const]) {
      const p = palette(c, s, tone, strong), name = `${c}/${s ?? ''} ${tone} ${strong}`;
      for (const bg of [p.panel, p.field, p.page]) {
        expect(contrast(p.ink, bg), `${name} ink`).toBeGreaterThanOrEqual(strong ? 12 : 7);
        expect(contrast(p.soft, bg), `${name} soft`).toBeGreaterThanOrEqual(strong ? 7 : 4.5);
        if (!strong) expect(contrast(p.ink, bg), `${name} is gentle`).toBeLessThanOrEqual(11);
      }
      expect(contrast(p.accentInk, p.panel), `${name} accent text`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.accentInk, p.page), `${name} accent on the page`).toBeGreaterThanOrEqual(4.5);
      for (const [a, b, what] of [[p.onAccent, p.accent, 'button'], [p.accentInk, p.accentSoft, 'chosen thing'], [p.ink, p.accentSoft, 'text on a chosen thing'], [p.onGood, p.good, 'heal'], [p.onBad, p.bad, 'damage']]) expect(contrast(a, b), `${name} ${what}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.line, p.panel), `${name} lines`).toBeGreaterThanOrEqual(3);
      expect(contrast(p.accentLine, p.panel), `${name} bars`).toBeGreaterThanOrEqual(3);
      if (!strong) for (const h of [p.ink, p.page, p.panel, p.field, p.accent, p.onAccent, p.accentInk, p.accentSoft]) expect(['#000000', '#ffffff'], `${name} has no pure black or white`).not.toContain(h);
    }
  });
});
describe('kinds of creatures', () => {
  const pal = { cut: '#112233', tint: '#ddeeff' };
  it('has a woodcut, a pattern, a corner and a small sign for every kind', () => {
    for (const k of KINDS) { const [cls, sub] = k.look.split('/'); expect(KIND_ART[k.id], k.id).toBeDefined(); expect(KIND_GROUND[k.id], k.id).toBeDefined(); expect(KIND_SIGN[k.id], k.id).toBeDefined(); expect(PIPS[k.sign], k.id).toBeDefined(); expect(styles.some(([c, s]) => c === cls && s === sub), k.look).toBe(true); }
    for (const list of [Object.keys(KIND_ART), Object.keys(KIND_SIGN), Object.keys(KIND_GROUND)]) expect(list.sort()).toEqual(KINDS.map((k) => k.id).sort());
    expect(new Set(KINDS.map((k) => k.sign)).size).toBe(KINDS.length);
  });
  it('never shares a picture with a class or with another kind, and has only two colours', () => {
    for (const detail of ['fine', 'small'] as const) {
      const all = [...styles.map(([c, s]) => crest(c, s, pal, detail)), ...KINDS.map((k) => crest('creature', k.id, pal, detail))];
      expect(new Set(all).size).toBe(styles.length + KINDS.length);
      for (const [i, svg] of all.slice(styles.length).entries()) { expect(new Set(svg.match(/#[0-9a-f]{3,6}\b/gi)), KINDS[i].id).toEqual(new Set([pal.cut, pal.tint])); expect(svg, KINDS[i].id).not.toMatch(/NaN|undefined|Infinity/); expect(svg.length, KINDS[i].id).toBeLessThan(detail === 'fine' ? 130_000 : 45_000); }
    }
    expect(new Set([...styles.map(([c, s]) => cornerIcon(c, s, pal)), ...KINDS.map((k) => cornerIcon('creature', k.id, pal))]).size).toBe(styles.length + KINDS.length);
  });
  it('puts the sign of the kind in the corners and in the pattern of the border', () => {
    const draw = (kind?: string) => frameSvg('hunter', undefined, palette('hunter', undefined, 'light', false, KINDS.find((k) => k.id === kind)?.sign), 'main', 900, 300, 40, 'x', kind);
    expect(draw('beast')).not.toBe(draw()); expect(draw('beast')).not.toBe(draw('swarm')); expect(draw('beast')).toContain(cornerIcon('creature', 'beast', palette('hunter', undefined, 'light')));
  });
});
describe('colours', () => {
  const part = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), spread = (h: string) => Math.max(...part(h)) - Math.min(...part(h));
  it.each(['light', 'dark'] as const)('one highlight belongs to each class, and all its subclasses share it, in %s mode', (tone) => {
    const own = CLASSES.map((c) => { const p = palette(c.id, undefined, tone); for (const s of c.subclasses) { const q = palette(c.id, s.id, tone); expect([q.accent, q.accentInk, q.accentLine, q.accentSoft], `${c.id}/${s.id}`).toEqual([p.accent, p.accentInk, p.accentLine, p.accentSoft]); expect(signSvg(q)).toContain(p.accentInk); } return p.accent; });
    expect(new Set(own).size).toBe(CLASSES.length);
  });
  it.each(['light', 'dark'] as const)('the areas of the sheet stay neutral in %s mode', (tone) => {
    for (const [c, s] of styles) { const p = palette(c, s, tone); for (const h of [p.page, p.panel, p.field, p.hair, p.line, p.ink, p.soft]) expect(spread(h), `${c}/${s ?? ''} ${h}`).toBeLessThanOrEqual(22); expect(spread(p.accent), c).toBeGreaterThan(30); }
    expect(palette('mage', undefined, 'light').page).toBe('#f7f7f7');
  });
});
it('loads every font that the styles use', () => {
  const css = readFileSync('src/styles.css', 'utf8'), used = [...readFileSync('src/theme/index.ts', 'utf8').matchAll(/: '([A-Z][A-Za-z ]+)'/g)].map((m) => m[1]);
  expect(used.length).toBe(12);
  for (const f of [...used, 'Atkinson Hyperlegible']) expect(css, f).toContain(`@font-face { font-family: '${f}'`);
});
describe('borders', () => {
  const xs = (d: string) => parse(d).flatMap(([, ...v]) => v.filter((_, i) => i % 2 === 0));
  it('are drawn for the exact size of the box, so that nothing repeats with a gap', () => {
    // The long lines of a border reach from corner to corner in one piece, for a box of any size.
    for (const { id } of CLASSES) for (const kind of ['main', 'panel'] as const) for (const [w, h] of [[14, 7], [23.7, 9.1], [31.31, 52.9]]) {
      const u = kind === 'main' ? 48 : 24, f = drawFrame(id, palette(id, undefined, 'light'), kind, w * u, h * u);
      const top = f.groups[1].shapes.map((s) => { const x = xs(s.d); return Math.max(...x) - Math.min(...x); });
      expect(Math.max(...top), `${id} ${kind} ${w}`).toBeGreaterThan((w - 3) * u);
      expect(f.seats, id).toHaveLength(kind === 'main' ? 4 : 0);
      for (const g of f.groups) for (const s of g.shapes) expect(s.d, id).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('do not use pictures that are cut into tiles', () => expect(readFileSync('src/styles.css', 'utf8')).not.toMatch(/border-image/));
});
