import { describe, expect, it } from 'vitest';
import { CLASSES, getClass } from '../src/tavern/basics';
import { FEATS } from '../src/tavern/rules/feats';
import { landSpells, LEVELS, MANEUVERS } from '../src/tavern/rules/levels';
import { getSpell, magicOf, SPELLS } from '../src/tavern/rules/magic';
import { EMPTY, type Build, type Scores } from '../src/tavern/rules/model';
import { asiLevels, fillOpen, known, work } from '../src/tavern/rules/work';

const S = (str: number, dex: number, con: number, int: number, wis: number, cha: number): Scores => ({ str, dex, con, int, wis, cha }), make = (b: Partial<Build>): Build => ({ ...EMPTY, race: 'human', background: 'sage', base: S(10, 10, 10, 10, 10, 10), ...b });
const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; }, choice = (b: Build, id: string) => known(b).choices.find((c) => c.id === id);

describe('the spells', () => {
  it('are the 361 spells of the book, each with a class, a page and a text', () => {
    expect(SPELLS).toHaveLength(361); expect(new Set(SPELLS.map((s) => s.id)).size).toBe(361); for (const s of SPELLS) { expect(s.classes.length, s.id).toBeGreaterThan(0); expect(s.page, s.id).toBeGreaterThanOrEqual(211); expect(s.page, s.id).toBeLessThanOrEqual(289); expect(s.text.length, s.id).toBeGreaterThan(25); expect(s.text + s.name, s.id).not.toMatch(/—|–|handbook/i); }
    expect(getSpell('tiny-hut')!.name).toBe('Leomund’s Tiny Hut'); expect(getSpell('fireball')).toMatchObject({ level: 3, page: 241, classes: ['sorcerer', 'wizard'] });
  });
  it('that subclasses and lands give do all exist, at a level that fits', () => {
    for (const [cls, c] of Object.entries(LEVELS)) for (const [sub, s] of Object.entries(c.subs)) { for (const [l, ids] of Object.entries(s.always ?? {})) for (const id of ids.split(' ')) { const q = getSpell(id); expect(q, `${cls} ${sub} ${id}`).toBeDefined(); if (cls === 'cleric') expect(q!.level, id).toBe((Number(l) + 1) / 2); if (cls === 'paladin') expect(q!.level, id).toBe((Number(l) + 3) / 4 + (l === '3' ? -0.5 : l === '5' ? 0 : l === '9' ? 0 : 0)); } for (const id of s.list?.split(' ') ?? []) expect(getSpell(id), id).toBeDefined(); if (s.list) expect(s.list.split(' ').map((id) => getSpell(id)!.level)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]); }
    for (const land of ['arctic', 'coast', 'desert', 'forest', 'grassland', 'mountain', 'swamp', 'underdark']) for (const [l, ids] of Object.entries(landSpells(land))) for (const id of ids.split(' ')) expect(getSpell(id)?.level, `${land} ${id}`).toBe((Number(l) + 1) / 2);
  });
  it('have the right numbers for each class', () => {
    const m = (cls: string, level: number, sub?: string) => magicOf(cls, sub, level, () => 3)!;
    expect(m('wizard', 5)).toMatchObject({ slots: [4, 3, 2], cantrips: 4, book: 14, prepared: 8 }); expect(m('bard', 10)).toMatchObject({ slots: [4, 3, 3, 3, 2], known: 14, any: 2 }); expect(m('warlock', 11)).toMatchObject({ slots: [0, 0, 0, 0, 3], known: 11, rest: 'short' }); expect(m('paladin', 5)).toMatchObject({ slots: [4, 2], prepared: 5 }); expect(m('ranger', 9)).toMatchObject({ slots: [4, 3, 2], known: 6 });
    expect(m('fighter', 7, 'eldritch')).toMatchObject({ slots: [4, 2], known: 5, list: 'wizard' }); expect(magicOf('fighter', 'champion', 7, () => 3)).toBeUndefined(); expect(magicOf('paladin', undefined, 1, () => 3)).toBeUndefined(); expect(m('cleric', 20).slots).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]); expect(m('sorcerer', 20).known).toBe(15);
  });
  it('follow the choices: a wizard prepares only from the book, and a domain spell is not chosen again', () => {
    const w = make({ cls: 'wizard', picks: { 'spell.b': ['shield', 'sleep'], 'spell.p': ['sleep', 'jump'] } }); expect(choice(w, 'spell.p')!.picked).toEqual(['sleep']); expect(choice(w, 'spell.p')!.rows.map((r) => r.id).sort()).toEqual(['shield', 'sleep']);
    const c = make({ cls: 'cleric', sub: 'life' }); expect(choice(c, 'spell.p')!.rows.find((r) => r.id === 'bless')!.taken).toBeTruthy(); expect(known(c).spells.get('cure-wounds')).toBeTruthy(); expect(choice(make({ cls: 'warlock', sub: 'fiend', level: 5 }), 'spell.k')!.rows.some((r) => r.id === 'fireball')).toBe(true); expect(choice(make({ cls: 'warlock', sub: 'archfey', level: 5 }), 'spell.k')!.rows.some((r) => r.id === 'fireball')).toBe(false);
  });
});

describe('levels', () => {
  it('exist for all 12 classes and 40 subclasses, up to level 20', () => {
    expect(Object.keys(LEVELS).sort()).toEqual(CLASSES.map((c) => c.id).sort());
    for (const c of CLASSES) { const l = LEVELS[c.id]; expect(Object.keys(l.subs).sort(), c.id).toEqual(c.subs.map((s) => s.id).sort()); const all = [l, ...Object.values(l.subs)].flatMap((q) => q.up); for (const f of all) { expect(f.level, f.name).toBeGreaterThanOrEqual(2); expect(f.level, f.name).toBeLessThanOrEqual(20); expect(f.page, f.name).toBeGreaterThanOrEqual(c.page); expect(f.page, f.name).toBeLessThanOrEqual(c.page + 8); expect(f.text?.length, f.name).toBeGreaterThan(20); expect(f.name + f.text, f.name).not.toMatch(/—|–|undefined/); } expect(l.up.some((f) => f.level >= 18), c.id).toBe(!['cleric', 'fighter', 'paladin'].includes(c.id)); for (const s of Object.values(l.subs)) expect(new Set(s.up.map((f) => f.level)).size).toBeGreaterThanOrEqual(1); }
    expect(MANEUVERS).toHaveLength(16); expect(choice(make({ cls: 'warlock', level: 20 }), 'class.invoke')!.rows).toHaveLength(32); expect(FEATS).toHaveLength(42); expect(asiLevels('fighter', 20)).toHaveLength(7); expect(asiLevels('rogue', 20)).toHaveLength(6);
  });
  it('change the numbers', () => {
    const monk = work(make({ cls: 'monk', level: 14, base: S(10, 16, 12, 10, 14, 8) })); expect(monk.speed.value).toBe(30 + 25); expect(monk.saves.cha.value).toBe(-1 + 5); expect(monk.table).toContainEqual(['Martial Arts die', 'd8']);
    const barb = work(make({ cls: 'barbarian', level: 20, base: S(18, 10, 18, 10, 10, 10), race: 'half-orc' })); expect([barb.score.str.value, barb.score.con.value]).toEqual([24, 23]); const bard = work(make({ cls: 'bard', level: 2 })); expect(bard.skill.athletics.value).toBe(0 + 1); expect(bard.init.value).toBe(1);
    const pal = work(make({ cls: 'paladin', level: 6, base: S(15, 10, 10, 10, 10, 15) })); expect(pal.saves.dex.value).toBe(0 + 3); expect(work(make({ cls: 'rogue', level: 15 })).saves.wis.value).toBe(5); expect(work(make({ cls: 'rogue', level: 7 })).table).toContainEqual(['Sneak Attack', '4d6']);
  });
  it('raise scores and give feats', () => {
    const b = make({ cls: 'fighter', level: 6, base: S(15, 13, 14, 8, 12, 10), picks: { 'asi.4': ['2'], 'asi.4.a': ['str'], 'asi.6': ['feat'], 'asi.6.feat': ['resilient'], 'asi.6.feat.f.up': ['wis'] } }), w = work(b); expect(w.score.str.value).toBe(18); expect(w.score.wis.value).toBe(14); expect(w.saves.wis.value).toBe(2 + 3); expect(w.score.str.parts.map((p) => p.label)).toContain('Level 4');
    expect(work({ ...b, picks: { 'asi.4': ['feat'], 'asi.4.feat': ['tough'] } }).hp.value - work({ ...b, picks: {} }).hp.value).toBe(12); expect(work({ ...b, picks: { 'asi.4': ['feat'], 'asi.4.feat': ['alert'] } }).init.value).toBe(2 + 5);
    const wiz = make({ cls: 'wizard', level: 4, picks: { 'asi.4': ['feat'] } }), row = (id: string) => choice(wiz, 'asi.4.feat')!.rows.find((r) => r.id === id)!; expect(row('heavily-armored').taken).toContain('medium armour'); expect(row('war-caster').taken).toBeUndefined(); expect(row('grappler').taken).toContain('Strength 13');
    const v = work(make({ race: 'human/variant', cls: 'fighter', picks: { 'race.ability': ['str', 'con'], 'race.feat': ['mobile'], 'race.skill': ['stealth'] } })); expect([v.score.str.value, v.score.dex.value, v.speed.value]).toEqual([11, 10, 40]); expect(v.skills.has('stealth')).toBe(true);
  });
  it('ask for the right pact and level before an invocation', () => { const rows = (level: number, pact?: string) => choice(make({ cls: 'warlock', level, picks: pact ? { 'class.pact': [pact], 'spell.c': ['eldritch-blast'] } : {} }), 'class.invoke')!.rows, r = (id: string, ...a: Parameters<typeof rows>) => rows(...a).find((q) => q.id === id)!.taken; expect(r('thirsting-blade', 5, 'blade')).toBeUndefined(); expect(r('thirsting-blade', 5, 'tome')).toContain('Blade'); expect(r('thirsting-blade', 3, 'blade')).toContain('5'); expect(r('agonizing-blast', 5)).toContain('eldritch blast'); expect(r('agonizing-blast', 5, 'tome')).toBeUndefined(); });
  it('can be completed by the barkeep for every subclass, at low, middle and high levels', () => {
    let seed = 5; for (const c of CLASSES) for (const s of c.subs) for (const level of [3, 11, 20]) { const b = fillOpen(make({ race: seed % 3 ? 'human' : 'elf/high', cls: c.id, sub: s.id, level, base: null, background: '' }), seeded(++seed)), w = work(b), where = `${c.id} ${s.id} ${level}`; expect(w.todo, where).toEqual([]); expect(w.hp.value, where).toBeGreaterThan(level * 3); for (const q of Object.values(w.score)) expect(q.value, where).toBeLessThanOrEqual(24); if (w.magics[0]?.magic) expect(w.spells.size, where).toBeGreaterThan(2); expect(getClass(c.id)).toBeDefined(); }
  }, 60_000);
});
