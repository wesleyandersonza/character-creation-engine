import { describe, expect, it } from 'vitest';
import { CLASSES, RACE_LIST } from '../src/tavern/basics';
import { BACKGROUNDS } from '../src/tavern/rules/backgrounds';
import { CLASS_RULES } from '../src/tavern/rules/classes';
import { getThing, money, THINGS, WILD } from '../src/tavern/rules/gear';
import { ABILITIES, ALL_SKILLS, EMPTY, LANGS, TOOLS, type Build, type Scores } from '../src/tavern/rules/model';
import { raceRules } from '../src/tavern/rules/races';
import { ARRAY, fillOpen, kitChoices, kitOf, kitTodo, known, place, POINTS, rollScore, spent, swap, work } from '../src/tavern/rules/work';
import { WORDS } from '../src/tavern/words';

const S = (str: number, dex: number, con: number, int: number, wis: number, cha: number): Scores => ({ str, dex, con, int, wis, cha });
const make = (b: Partial<Build>): Build => ({ ...EMPTY, ...b });
const ready = (b: Partial<Build>) => { const x = make(b); return { ...x, ...kitOf(x) }; };
const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

describe('characters that were worked out by hand', () => {
  it('a hill dwarf cleric of life with chain mail and shield', () => {
    const c = ready({ race: 'dwarf/hill', cls: 'cleric', sub: 'life', base: S(14, 8, 15, 10, 15, 12), background: 'acolyte', picks: { 'kit.1': ['2'], 'class.skill': ['medicine', 'persuasion'] } }), w = work(c);
    expect([w.score.con.value, w.score.wis.value]).toEqual([17, 16]); expect(w.hp.value).toBe(8 + 3 + 1); expect(w.ac.value).toBe(16 + 2); expect(w.speed.value).toBe(25);
    expect(w.saves.wis.value).toBe(5); expect(w.skill.medicine.value).toBe(5); expect(w.skill.insight.value).toBe(5); expect(w.passive.value).toBe(13); expect(w.magics[0]?.magic).toMatchObject({ cantrips: 3, prepared: 4, slots: [2] }); expect(w.casts[0]!.dc.value).toBe(13); expect(w.casts[0]!.hit.value).toBe(5);
    expect(w.attacks.find((a) => a.id === 'warhammer') ?? null).toBeNull(); expect(c.purse).toBe(1500);
    // The strength is high enough for chain mail. A weaker dwarf is not slower either, because of the race.
    expect(work({ ...c, base: S(8, 8, 15, 10, 15, 12) }).speed.value).toBe(25);
  });
  it('a wood elf monk without armour', () => {
    const w = work(ready({ race: 'elf/wood', cls: 'monk', base: S(10, 15, 13, 8, 14, 12), background: 'hermit', picks: { 'kit.0': ['0'] } }));
    expect(w.ac.value).toBe(10 + 3 + 2); expect(w.speed.value).toBe(35); expect(w.hp.value).toBe(9); expect(w.attacks.find((a) => a.id === 'shortsword')!.hit.value).toBe(5); expect(w.attacks.find((a) => a.id === 'fist')).toMatchObject({ damage: '1d4 + 3' }); expect(w.skill.perception.value).toBe(4);
  });
  it('a half-orc barbarian, a draconic sorcerer and a rogue with expertise', () => {
    const b = work(ready({ race: 'half-orc', cls: 'barbarian', base: S(15, 13, 14, 8, 12, 10), background: 'outlander', picks: { 'kit.0': ['0'], 'kit.1': ['0'] } })); expect(b.ac.value).toBe(10 + 1 + 2); expect(b.hp.value).toBe(14); expect(b.attacks.find((a) => a.id === 'greataxe')).toMatchObject({ damage: '1d12 + 3', hit: { value: 5 } }); expect(b.skills.has('intimidation')).toBe(true);
    const s = work(ready({ race: 'tiefling', cls: 'sorcerer', sub: 'draconic', base: S(8, 14, 14, 10, 12, 15), background: 'charlatan' })); expect(s.ac.value).toBe(15); expect(s.hp.value).toBe(6 + 2 + 1); expect(s.casts[0]!.dc.value).toBe(13); expect(s.langs.has('Draconic')).toBe(true); expect(s.resist).toEqual(['fire']);
    const r = work(ready({ race: 'halfling/lightfoot', cls: 'rogue', base: S(8, 15, 14, 12, 10, 13), background: 'criminal', picks: { 'class.skill': ['acrobatics', 'perception', 'sleight', 'insight'], 'class.expert': ['stealth', 'thieves-tools'], 'kit.0': ['0'] } }));
    expect(r.skill.stealth.value).toBe(3 + 2 + 2); expect(r.skill.acrobatics.value).toBe(5); expect(r.ac.value).toBe(14); expect(r.attacks.find((a) => a.id === 'rapier')).toMatchObject({ damage: '1d8 + 3', hit: { value: 5 } });
  });
  it('fighting styles change the numbers, and heavy armour can be too heavy', () => {
    const base = S(12, 14, 13, 10, 8, 15), f = (style: string, more = {}) => work(ready({ race: 'human', cls: 'fighter', base, background: 'soldier', picks: { 'class.style': [style], 'kit.0': ['0'], 'kit.1': ['0'], 'kit.1.0': ['longsword'], 'kit.2': ['0'], ...more } }));
    expect(f('defense').ac.value).toBe(16 + 2 + 1); expect(f('dueling').attacks.find((a) => a.id === 'longsword')!.damage).toBe('1d8 + 3'); expect(f('archery').attacks.find((a) => a.id === 'light-crossbow')!.hit.value).toBe(2 + 2 + 2);
    expect(f('great').speed.value).toBe(30); expect(work(ready({ race: 'elf/high', cls: 'fighter', base, background: 'soldier', picks: { 'kit.0': ['0'] } })).speed.value).toBe(20);
  });
  it('counts higher levels with the average of the Hit Die', () => { const w = work(make({ race: 'dwarf/hill', cls: 'fighter', level: 5, base: S(15, 13, 14, 8, 12, 10) })); expect(w.hp.value).toBe(10 + 3 + 4 * (6 + 3) + 5); expect(w.prof).toBe(3); expect(work(make({ race: 'human', cls: 'wizard', level: 4, base: S(8, 8, 3, 8, 8, 8) })).hp.value).toBe(3 + 3 * 1); });
});

describe('choices', () => {
  it('never give the same skill two times, and a background gives another one in its place', () => {
    const b = make({ race: 'elf/high', cls: 'cleric', sub: 'light', background: 'acolyte', picks: { 'class.skill': ['insight', 'religion'] } }), k = known(b), swapped = k.choices.find((c) => c.id === 'bg.swap.skill')!;
    expect(swapped).toMatchObject({ count: 2, open: 2 }); expect(swapped.rows.find((r) => r.id === 'perception')!.taken).toBe('High elf'); expect(known({ ...b, picks: { ...b.picks, 'bg.swap.skill': ['arcana', 'perception'] } }).choices.find((c) => c.id === 'bg.swap.skill')).toMatchObject({ picked: ['arcana'], open: 1 });
  });
  it('forget an answer that does not fit any more', () => { const b = make({ race: 'human', cls: 'rogue', background: 'urchin', picks: { 'class.skill': ['stealth'], 'class.expert': ['stealth', 'arcana'] } }); expect(known(b).choices.find((c) => c.id === 'class.expert')!.picked).toEqual(['stealth']); expect(known({ ...b, cls: 'wizard' }).choices.find((c) => c.id === 'class.skill')!.picked).toEqual([]); });
  it('offer chain mail and a warhammer only to a cleric who can use them', () => { const n = (sub: string, race: string) => kitChoices(make({ race, cls: 'cleric', sub }), work(make({ race, cls: 'cleric', sub }))).filter((c) => c.kind === 'other').map((c) => c.rows.length); expect(n('light', 'human')).toEqual([2, 2, 2]); expect(n('war', 'human')).toEqual([2, 3, 2, 2]); expect(n('light', 'dwarf/hill')).toEqual([2, 2, 2, 2]); });
  it('can all be made by the barkeep, for every race, class, subclass and background', () => {
    let seed = 1;
    for (const r of RACE_LIST) for (const c of CLASSES) for (const sub of c.subAt === 1 ? c.subs.map((s) => s.id) : [undefined]) for (const g of [BACKGROUNDS[(seed * 5) % 14], BACKGROUNDS[(seed * 3 + 1) % 14]]) {
      const b = fillOpen(make({ race: r.id, cls: c.id, sub, background: g.id }), seeded(++seed)), full = { ...b, ...kitOf(b) }, w = work(full), where = `${r.id} ${c.id} ${sub} ${g.id}`;
      expect([...w.todo, ...kitTodo(b)], where).toEqual([]); expect(w.hp.value, where).toBeGreaterThanOrEqual(6); expect(w.ac.value, where).toBeGreaterThanOrEqual(9); expect(w.warnings.filter((t) => t.startsWith('You are not')), where).toEqual([]); expect(w.attacks.length, where).toBeGreaterThan(1); expect(full.gear.every((i) => i.id === 'own' || getThing(i.id)), where).toBe(true);
      const total = c.id === 'bard' ? 3 : CLASS_RULES[c.id].skills.count; expect(w.skills.size, where).toBeGreaterThanOrEqual(total + 2);
    }
  });
  it('keep what the player chose', () => { const b = fillOpen(make({ race: 'half-elf', cls: 'bard', background: 'sage', base: S(8, 9, 10, 11, 12, 13), method: 'own', picks: { 'race.skill': ['nature'] }, flaw: 'Mine' }), seeded(9)); expect(b.background).toBe('sage'); expect(b.base!.str).toBe(8); expect(b.picks['race.skill'][0]).toBe('nature'); expect(b.flaw).toBe('Mine'); });
});

describe('ability scores', () => {
  it('place, swap, buy and roll', () => {
    expect(place(ARRAY, 'wizard')).toMatchObject({ int: 15, con: 14, str: 8 }); const s = place(ARRAY, 'wizard'), t = swap(s, 'str', 15); expect([t.str, t.int]).toEqual([15, 8]); expect(ABILITIES.map((a) => t[a]).sort()).toEqual([...ARRAY].sort());
    expect(spent(S(15, 15, 15, 8, 8, 8))).toBe(POINTS); expect(spent(S(15, 14, 13, 12, 10, 8))).toBe(POINTS); for (let i = 0; i < 300; i++) { const n = rollScore(); expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(18); }
    expect(rollScore(() => 0.99)).toBe(18); expect(fillOpen(make({ race: 'human', cls: 'fighter', method: 'points', base: S(8, 8, 8, 8, 8, 8) }), seeded(3)).base).toSatisfy((x: Scores) => spent(x) === POINTS);
  });
});
describe('the data', () => {
  it('uses only skills, tools, languages and objects that exist', () => {
    const tools = TOOLS.map((t) => t.id), skill = (l: string[] = []) => l.forEach((s) => expect(ALL_SKILLS, s).toContain(s)), tool = (l: string[] = []) => l.forEach((s) => expect(tools, s).toContain(s)), lang = (l: string[] = []) => l.forEach((s) => expect([...LANGS, 'Druidic', 'Thieves’ Cant']).toContain(s));
    const defs = [...RACE_LIST.flatMap((r) => raceRules(r.id)!.choices ?? []), ...Object.values(CLASS_RULES).flatMap((c) => [...(c.choices ?? []), ...Object.values(c.subs ?? {}).flatMap((s) => s.choices ?? [])]), ...BACKGROUNDS.flatMap((b) => b.choices)]; for (const d of defs) { if (d.kind === 'skill') skill(d.from); if (d.kind === 'tool') tool(d.from); }
    const feats = [...RACE_LIST.flatMap((r) => raceRules(r.id)!.features), ...Object.values(CLASS_RULES).flatMap((c) => [...c.features, ...Object.values(c.subs ?? {}).flatMap((s) => s.features)])]; for (const f of feats) { skill(f.fx?.skills); tool(f.fx?.tools); lang(f.fx?.langs); f.fx?.weapons?.forEach((w) => expect(w === 'Simple' || w === 'Martial' || getThing(w)?.weapon, w).toBeTruthy()); expect(f.page).toBeGreaterThan(16); }
    for (const [id, c] of Object.entries(CLASS_RULES)) { skill(c.skills.from); c.weapons.forEach((w) => expect(w === 'Simple' || w === 'Martial' || getThing(w)?.weapon, w).toBeTruthy()); expect(new Set(c.best).size).toBe(6); c.arms.forEach((a) => expect(getThing(a)?.weapon, a).toBeTruthy()); c.backgrounds.forEach((g) => expect(BACKGROUNDS.some((b) => b.id === g), g).toBe(true)); const info = CLASSES.find((q) => q.id === id)!; expect(Object.keys(c.subs ?? {}).sort(), id).toEqual(info.subAt === 1 ? info.subs.map((s) => s.id).sort() : []); for (const q of c.kit.flat(2)) if (q[0] === '?') expect(WILD[q] || q === '?instrument', q).toBeTruthy(); else expect(getThing(q.replace('!', '').split('*')[0]), q).toBeTruthy(); }
    for (const b of BACKGROUNDS) { skill(b.skills); tool(b.tools); for (const q of b.kit) if (q[0] !== '=' && q !== '@tool') expect(getThing(q), q).toBeTruthy(); }
  });
  it('has 37 weapons, 13 kinds of armour, 7 packs and 13 backgrounds, with correct prices', () => { const n = (k: string) => THINGS.filter((t) => t.kind === k).length; expect([n('weapon'), n('armor'), n('pack'), BACKGROUNDS.length - 1]).toEqual([37, 13, 7, 13]); expect(getThing('plate')!.cp).toBe(150000); expect(getThing('dart')!.cp).toBe(5); expect(money(1234)).toBe('12 gp 3 sp 4 cp'); expect(new Set(THINGS.map((t) => t.id)).size).toBe(THINGS.length); expect(THINGS.filter((t) => !Number.isFinite(t.cp) || t.cp <= 0).map((t) => t.id)).toEqual([]); });
  it('does not name anything from the first app', () => { const all = JSON.stringify([THINGS, CLASS_RULES, BACKGROUNDS, WORDS, RACE_LIST.map((r) => raceRules(r.id))]); expect(all).not.toMatch(/Azeroth|\bmage\b|shaman|musket|libram|handbook/i); expect(all).not.toMatch(/—|–/); });
});
