import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CLASSES, RACE_LIST } from '../src/tavern/basics';
import { ABILITY_DICE, abilityRolls, casterOf, SPELL_DICE, spellRolls, spellShort, useRolls } from '../src/tavern/rules/dice';
import { CLASS_RULES } from '../src/tavern/rules/classes';
import { FEATS } from '../src/tavern/rules/feats';
import { LEVELS } from '../src/tavern/rules/levels';
import { getSpell, SPELLS } from '../src/tavern/rules/magic';
import { EMPTY, type Build } from '../src/tavern/rules/model';
import { raceRules } from '../src/tavern/rules/races';
import { fillOpen, work } from '../src/tavern/rules/work';

interface Srd { name: string; desc: string[]; damage?: Dmg | Dmg[]; heal_at_slot_level?: Record<string, string>; dc?: { dc_success: string } } interface Dmg { damage_at_slot_level?: Record<string, string>; damage_at_character_level?: Record<string, string> }
const SRD = JSON.parse(readFileSync('data/srd/spells.json', 'utf8')) as Srd[], slug = (s: string) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-'), flat = (s: string) => s.replace(/\s/g, ''), me = { level: 1, mod: 0, dc: 13, hit: 5, max: 9 };
const base = { str: 10, dex: 14, con: 14, int: 16, wis: 10, cha: 12 }, make = (p: Partial<Build>): Build => ({ ...EMPTY, race: 'human', base, ...p }), text = (l: [string, string][]) => l.map((q) => q.join(': ')).join('. ');

describe('the dice of the spells', () => {
  it('belong to real spells, and no spell of the open rules with dice is missing', () => {
    for (const id of SPELL_DICE.keys()) expect(getSpell(id), id).toBeDefined();
    const without = SRD.filter((s) => (/\dd\d/.test(s.desc.join(' ')) || s.damage || s.heal_at_slot_level) && !SPELL_DICE.has(slug(s.name))).map((s) => s.name); expect(without).toEqual([]);
  });
  it('are the numbers of the open rules, also with higher slots and at higher levels', () => {
    let n = 0; for (const s of SRD) { const mine = getSpell(slug(s.name))!, i = SPELL_DICE.get(mine.id); if (!i) continue;
      for (const d of [s.damage ?? []].flat()) { const slots = Object.entries(d.damage_at_slot_level ?? {}), levels = Object.entries(d.damage_at_character_level ?? {});
        // The open rules count the darts, rays and beams together, and the fire or the radiant damage in one cell. Those four are checked by hand below.
        if (['magic-missile', 'scorching-ray', 'eldritch-blast', 'flame-strike'].includes(mine.id)) continue;
        for (const [l, want] of slots) { const rows = i.rolls.map((r) => r.label), got = spellRolls(mine, { ...me, max: 0 }, Number(l)).filter(([k]) => rows.includes(k)).map(([, t]) => flat(t)); expect(got.some((g) => g.startsWith(flat(want.replace(/\s*\+\s*MOD/, ''))) && !/^\d/.test(g.slice(flat(want.replace(/\s*\+\s*MOD/, '')).length))), `${s.name} ${l}: ${want} / ${got}`).toBe(true); n++; }
        for (const [l, want] of levels) { expect(flat(spellShort(mine, { ...me, level: Number(l) })), s.name).toContain(flat(want)); n++; } }
      for (const [l, want] of Object.entries(s.heal_at_slot_level ?? {})) { expect(spellRolls(mine, { ...me, max: 0 }, Number(l)).map(([, t]) => flat(t)), `${s.name} ${l}`).toContain(flat(want.replace(/\s*\+\s*MOD/, ''))); n++; }
      if (s.damage && s.dc && ['half', 'none'].includes(s.dc.dc_success) && i.good) expect(i.good, s.name).toBe(s.dc.dc_success); }
    expect(n).toBeGreaterThan(300);
  });
  it('count darts, rays and beams', () => {
    expect(spellShort(getSpell('magic-missile')!, me, 3)).toBe('5 × 1d4 + 1 force'); expect(spellShort(getSpell('scorching-ray')!, me, 4)).toBe('5 × 2d6 fire'); expect(spellShort(getSpell('eldritch-blast')!, { ...me, level: 11 })).toBe('3 × 1d10 force'); expect(spellShort(getSpell('flame-strike')!)).toBe('4d6 fire and 4d6 radiant'); expect(spellShort(getSpell('hail-of-thorns')!, me, 9)).toBe('6d10 piercing');
  });
  it('explain a fireball in general, and with the numbers of a character', () => {
    expect(spellRolls(getSpell('fireball')!)).toEqual([['Saving throw', 'Dexterity. Half damage on a success'], ['Damage', '8d6 fire'], ['With a higher slot', '1d6 more for each slot level above 3']]);
    const b = make({ cls: 'wizard', sub: 'evocation', level: 9 }), w = work(b), s = getSpell('fireball')!; expect(spellRolls(s, casterOf(w, b.race, 9, s, 'Spells in your book'))).toEqual([['Saving throw', 'Dexterity, DC 15. Half damage on a success'], ['Damage', '8d6 fire'], ['With a higher slot', 'level 4: 9d6, level 5: 10d6']]);
    const c = make({ cls: 'cleric', sub: 'life', base: { ...base, wis: 16 } }), v = work(c), h = getSpell('cure-wounds')!; expect(spellRolls(h, casterOf(v, c.race, 1, h))).toEqual([['Healing', '1d8 + 3']]); expect(spellRolls(h)[0]).toEqual(['Healing', '1d8 + your spell ability modifier']);
  });
  it('use the right ability for each class, race and feat', () => {
    const b = make({ race: 'tiefling', cls: 'wizard', level: 3, more: [{ cls: 'cleric', level: 2, sub: 'life' }], base: { ...base, wis: 18, cha: 8 } }), w = work(b), f = getSpell('sacred-flame')!, r = getSpell('hellish-rebuke')!;
    expect(casterOf(w, b.race, 5, f, 'Cleric: Cantrips').mod).toBe(w.mod.wis); expect(casterOf(w, b.race, 5, r, 'Your race, once a day').mod).toBe(w.mod.cha); expect(spellShort(f, casterOf(w, b.race, 5, f, 'Cleric: Cantrips'))).toBe('2d8 radiant');
  });
});
describe('the dice of the abilities', () => {
  const names = new Set([...Object.values(CLASS_RULES).flatMap((c) => [...c.features, ...Object.values(c.subs ?? {}).flatMap((s) => s?.features ?? [])]).map((f) => f.name), ...Object.entries(LEVELS).flatMap(([, c]) => [...c.up, ...Object.values(c.subs).flatMap((s) => s.up)]).map((f) => f.name), ...Object.values(LEVELS).flatMap((c) => [...(c.choices?.(20) ?? []), ...Object.values(c.subs).flatMap((s) => s.choices?.(20) ?? [])]).flatMap((c) => c.options ?? []).map((o) => o.name), ...RACE_LIST.flatMap((r) => raceRules(r.id)?.features ?? []).map((f) => f.name), ...FEATS.map((f) => f.name)]);
  it('belong to real abilities', () => { expect(ABILITY_DICE.filter((n) => !names.has(n))).toEqual([]); });
  it('grow with the class', () => {
    const at = (cls: string, sub: string, level: number, name: string) => { const b = make({ cls, sub, level }), w = work(b); return text(abilityRolls(name, { w, race: b.race, total: level, at: { level } })); };
    expect(at('rogue', 'thief', 5, 'Sneak Attack')).toBe('Extra damage: 3d6'); expect(at('fighter', 'champion', 7, 'Second Wind')).toBe('Healing: 1d10 + 7'); expect(at('barbarian', 'totem', 9, 'Rage')).toContain('+3'); expect(at('monk', 'hand', 5, 'Martial Arts')).toContain('1d6 + 2'); expect(at('bard', 'lore', 10, 'Cutting Words')).toContain('1d10'); expect(at('fighter', 'battlemaster', 3, 'Trip Attack')).toBe('Saving throw: Strength, DC 12. Superiority die: 1d8');
    const d = make({ race: 'dragonborn', cls: 'fighter', level: 6, picks: { 'race.dragon': ['silver'] } }); expect(text(useRolls('Breath Weapon', { w: work(d), race: d.race, total: 6 }))).toBe('Damage: 3d6 cold. Saving throw: Constitution, DC 13. Half damage on a success');
  });
  it('never show a broken number, for any class at any level', () => {
    let seed = 3; for (const c of CLASSES) for (const s of c.subs) for (const level of [1, 5, 11, 17, 20]) { const b = fillOpen(make({ cls: c.id, sub: s.id, level }), () => ((seed = (seed * 16807) % 2147483647) / 2147483647)), w = work(b), own = { w, race: b.race, total: level };
      const lines = [...w.sources.flatMap((q) => q.features.flatMap((f) => abilityRolls(f.name, { ...own, at: q.at }))), ...[...w.spells].flatMap(([id, from]) => { const q = getSpell(id)!; return spellRolls(q, casterOf(w, b.race, level, q, from)); })]; expect(text(lines)).not.toMatch(/NaN|undefined|d0\b|\b0d|null|modifier/); }
    for (const s of SPELLS) expect(text(spellRolls(s))).not.toMatch(/NaN|undefined|\b0d/);
  });
});
