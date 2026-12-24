import { describe, expect, it } from 'vitest';
import { CLASSES, getClass } from '../src/rules/classes';

import { RACES } from '../src/rules/races';
import { BACKGROUNDS } from '../src/rules/backgrounds';
import { FEATS } from '../src/rules/feats';
import { SPELL_LISTS, SPELLS, getSpell, spellDice } from '../src/rules/spells';
import { getArmor, getGear, getWeapon } from '../src/rules/equipment';
import { SKILLS } from '../src/rules/skills';
import { ABILITIES } from '../src/rules/types';
import { derive, modOf, profOf } from '../src/rules/engine';
import { blankCharacter, blankNpc, itemFrom, pointsSpent, readEntry, type Character } from '../src/rules/character';
import { finishFor, quickHero } from '../src/rules/quick';
import { damage, deathSave, heal, longRest, shortRest, slotChoices, spendSlot } from '../src/rules/play';
import { rollD20, rollDice } from '../src/rules/dice';
import { MONSTERS, STATBLOCKS, XP_BY_CR } from '../src/rules/creatures';
import { companions, companionsOf } from '../src/rules/companions';
import { getFeat } from '../src/rules/feats';
import { GLOSSARY } from '../src/rules/glossary';

const skillIds = new Set(SKILLS.map((s) => s.id));
const make = (p: Partial<Character>): Character => ({ ...blankCharacter(), ...p });
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
const base = (str: number, dex: number, con: number, int: number, wis: number, cha: number) => ({ str, dex, con, int, wis, cha });

describe('rules data', () => {
  it('has the 12 classes and 36 subclasses of the player book', () => {
    expect(CLASSES).toHaveLength(12);
    expect(CLASSES.flatMap((c) => c.subclasses)).toHaveLength(36);
  });
  it('points only to skills, items and spells that exist', () => {
    for (const c of CLASSES) {
      for (const s of c.skills.from) expect(skillIds, `${c.id} ${s}`).toContain(s);
      expect(c.skills.from.length).toBeGreaterThanOrEqual(c.skills.choose);
      for (const k of c.kit) expect(getWeapon(k) ?? getArmor(k) ?? getGear(k), `${c.id} kit ${k}`).toBeTruthy();
      expect([...c.quick].sort()).toEqual([...ABILITIES].sort());
      const lists = [c.casting?.list, ...c.subclasses.map((s) => s.casting?.list)].filter(Boolean);
      for (const l of lists) expect(SPELL_LISTS[l!], l).toBeTruthy();
      for (const s of c.subclasses) for (const names of Object.values(s.spells ?? {})) for (const n of names) expect(getSpell(n), `${s.id}: ${n}`).toBeTruthy();
      const fx = [...c.features, ...c.subclasses.flatMap((s) => s.features), ...[...c.choices, ...c.subclasses.flatMap((s) => s.choices ?? [])].flatMap((x) => x.options)];
      for (const f of fx) { for (const n of f.fx?.spells ?? []) expect(getSpell(n), `${c.id} ${f.name}: ${n}`).toBeTruthy(); for (const s of f.fx?.skills ?? []) expect(skillIds).toContain(s); }
    }
    for (const r of RACES) for (const t of [...r.traits, ...r.subraces.flatMap((s) => s.traits)]) { for (const n of t.fx?.spells ?? []) expect(getSpell(n), `${r.id}: ${n}`).toBeTruthy(); for (const s of t.fx?.skills ?? []) expect(skillIds).toContain(s); }
    for (const b of BACKGROUNDS) for (const s of b.skills) expect(skillIds).toContain(s);
    for (const f of FEATS) for (const n of f.fx?.spells ?? []) expect(getSpell(n), f.id).toBeTruthy();
  });
  it('has a clear summary for every spell and dice that can be read', () => {
    expect(SPELLS.length).toBeGreaterThan(480);
    for (const s of SPELLS) {
      expect(s.text.length, s.name).toBeGreaterThan(30);
      expect(s.text, s.name).toMatch(/[.!?]$/);
      for (const r of spellDice(s, Math.max(1, s.level), 20, 3)) expect(r.dice, s.name).toMatch(/^\d+(d\d+)?([+-]\d+)?$/);
    }
    for (const [cls, ids] of Object.entries(SPELL_LISTS)) for (const id of ids) expect(getSpell(id), `${cls} ${id}`).toBeTruthy();
  });
  it('avoids dashes and brand names in all text that people read', () => {
    const all = JSON.stringify([CLASSES, RACES, BACKGROUNDS, FEATS, SPELLS.map((s) => [s.name, s.text]), STATBLOCKS, GLOSSARY]);
    expect(all.match(/.{20}[—–].{20}/)).toBeNull();
    expect(all.match(/Mordenkainen|Bigby|Tenser|Melf|Otiluke|Hadar|Agathys|Tasha|Beholder|Mind Flayer/)).toBeNull();
  });
});

describe('numbers on the sheet', () => {
  it('knows modifiers and proficiency bonuses', () => {
    expect([1, 8, 9, 10, 11, 15, 20].map(modOf)).toEqual([-5, -1, -1, 0, 0, 2, 5]);
    expect([1, 4, 5, 9, 13, 17, 20].map(profOf)).toEqual([2, 2, 3, 4, 5, 6, 6]);
  });
  it('works out a level 1 orc warrior', () => {
    const c = make({ race: 'orc', subrace: 'warrior-clan', base: base(15, 13, 14, 8, 12, 10), classSkills: ['athletics', 'survival'], items: [itemFrom('longsword', true), itemFrom('chain-mail', true), itemFrom('shield', true)] });
    const d = derive(c);
    expect(d.prof).toBe(2);
    expect(d.ac.value).toBe(18);
    expect(d.hpMax.value).toBe(10 + d.mod.con);
    expect(d.saves.str.value).toBe(d.mod.str + 2);
    expect(d.saves.dex.value).toBe(1);
    expect(d.skills.athletics.value).toBe(d.mod.str + 2);
    const sword = d.attacks.find((a) => a.name === 'Longsword')!;
    expect(sword.hit).toBe(d.mod.str + 2);
    expect(sword.dice).toBe(`1d8+${d.mod.str}`);
  });
  it('uses the best Armour Class for a monk and drops it when a shield is held', () => {
    const monk = make({ race: 'human', raceBonus: ['dex', 'wis'], classes: [{ id: 'monk', level: 2 }], base: base(10, 15, 13, 8, 15, 12) });
    const d = derive(monk);
    expect(d.ac.value).toBe(10 + 3 + 3);
    expect(d.speed.value).toBe(40);
    const held = derive({ ...monk, items: [itemFrom('shield', true)] });
    expect(held.ac.value).toBe(10 + 3 + 2);
    expect(held.speed.value).toBe(30);
    expect(held.warnings.join(' ')).toMatch(/not proficient with shields/);
  });
  it('limits Dexterity in medium armour and uses Strength with a tower shield', () => {
    const c = make({ race: 'human', base: base(16, 18, 10, 10, 10, 10), items: [itemFrom('half-plate', true)] });
    expect(derive(c).ac.value).toBe(17);
    expect(derive({ ...c, items: [{ ...itemFrom('shield', true), ref: 'tower-shield', name: 'Tower shield' }] }).ac.value).toBe(10 + 3 + 2);
  });
  it('stops ability score improvements at 20', () => {
    const c = make({ race: 'orc', base: base(18, 10, 10, 10, 10, 10), classes: [{ id: 'warrior', sub: 'arms', level: 8 }], asi: { 'warrior:4': { kind: 'asi', a: 'str', b: 'str' }, 'warrior:8': { kind: 'asi', a: 'str', b: 'str' } } });
    expect(derive(c).scores.str.value).toBe(20);
  });
  it('gives the right spell slots', () => {
    const at = (id: string, level: number, sub?: string) => derive(make({ classes: [{ id, sub, level }] }));
    expect(at('mage', 5, 'fire').slots).toEqual([4, 3, 2]);
    expect(at('paladin', 1).slots).toEqual([]);
    expect(at('paladin', 5, 'holy').slots).toEqual([4, 2]);
    expect(at('priest', 20, 'holy').slots).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]);
    expect(at('warlock', 5, 'affliction').pact).toEqual({ count: 2, level: 3 });
    expect(at('druid', 2, 'feral').slots).toEqual([3]);
    expect(at('druid', 5, 'balance').slots).toEqual([4, 3, 2]);
    const two = derive(make({ classes: [{ id: 'mage', sub: 'fire', level: 3 }, { id: 'paladin', sub: 'holy', level: 4 }] }));
    expect(two.slots).toEqual([4, 3, 2]);
    const both = derive(make({ classes: [{ id: 'warlock', sub: 'affliction', level: 3 }, { id: 'priest', sub: 'holy', level: 3 }] }));
    expect(both.slots).toEqual([4, 2]);
    expect(both.pact).toEqual({ count: 2, level: 2 });
  });
  it('lets the player replace any number', () => {
    const d = derive(make({ overrides: { ac: 25, 'skill:arcana': 9 } }));
    expect(d.ac.value).toBe(25);
    expect(d.ac.changed).toBe(true);
    expect(d.ac.worked).not.toBe(25);
    expect(d.skills.arcana.value).toBe(9);
  });
  it('builds a complete hero for every class, subclass and level', () => {
    for (const def of CLASSES) for (const sub of def.subclasses) for (let level = 1; level <= def.maxLevel; level++) {
      const c = quickHero(def.id, sub.id, level), d = derive(c), at = `${def.id}/${sub.id} ${level}`;
      expect(d.level, at).toBe(level);
      expect(d.hpMax.value, at).toBeGreaterThanOrEqual(level);
      expect(d.ac.value, at).toBeGreaterThanOrEqual(9);
      expect(d.ac.value, at).toBeLessThanOrEqual(22);
      expect(d.warnings.filter((w) => !/hero class|Stealth|needs Strength/.test(w)), at).toEqual([]);
      for (const x of d.choices) expect(x.picked.length, `${at} ${x.choice.id}`).toBe(Math.min(x.count, x.choice.options.length));
      expect(c.classSkills, at).toHaveLength(def.skills.choose);
      for (const k of d.casters) {
        const mine = c.spells.filter((s) => s.cls === k.cls).map((s) => getSpell(s.id)!);
        expect(mine.filter((s) => s.level === 0).length, `${at} cantrips`).toBe(k.cantrips);
        if (k.known !== undefined) expect(mine.filter((s) => s.level > 0 && (def.id !== 'warlock' || s.level <= 5)).length, `${at} known`).toBe(k.known);
        if (k.prepared !== undefined) expect(mine.filter((s) => s.level > 0).length, `${at} prepared`).toBe(k.prepared);
        expect(Math.max(0, ...mine.map((s) => s.level)), at).toBeLessThanOrEqual(k.maxLevel);
      }
      const keys = d.features.map((f) => f.key);
      expect(new Set(keys).size, `${at} feature keys`).toBe(keys.length);
      for (const f of d.features) if (f.cost && !/spell slot/.test(f.cost.text)) expect(f.cost.key, `${at} ${f.name} cost "${f.cost.text}"`).toBeTruthy();
      expect(plain(readEntry(plain(c))), at).toEqual(plain(c));
    }
  }, 60_000);
  it('finishes a half-built character without losing choices', () => {
    const c = make({ classes: [{ id: 'priest', sub: 'holy', level: 3 }], classSkills: ['religion'], spells: [{ id: 'sacred-flame', cls: 'priest', prepared: true }] });
    const done = finishFor(c);
    expect(done.classSkills).toContain('religion');
    expect(done.spells[0].id).toBe('sacred-flame');
    expect(done.classSkills).toHaveLength(getClass('priest').skills.choose);
  });
  it('counts point buy', () => { expect(pointsSpent(base(15, 15, 15, 8, 8, 8))).toBe(27); expect(pointsSpent(base(15, 14, 13, 12, 10, 8))).toBe(27); });
});

describe('the two source books', () => {
  it('has complete creatures with a page number', () => {
    expect(MONSTERS).toHaveLength(179); expect(new Set(MONSTERS.map((m) => m.name)).size).toBe(179);
    for (const m of MONSTERS) {
      expect(m.page, m.name).toBeGreaterThan(0); expect(XP_BY_CR[m.cr], m.name).toBeTruthy(); expect(m.ac, m.name).toBeGreaterThan(4); expect(m.hp, m.name).toBeGreaterThan(0);
      for (const a of m.actions) { expect(a.text, `${m.name} ${a.name}`).toBeTruthy(); if (a.dice) expect(a.dice, `${m.name} ${a.name}`).toMatch(/^\d*d\d+([+-]\d+)?$|^\d+$/); }
    }
  });
  it('works out companions for each level', () => {
    const at = (level: number, name: string) => companions(level).find((s) => s.name === name)!;
    expect([at(1, 'Imp').hp, at(20, 'Imp').hp]).toEqual([6, 63]);
    expect(at(9, 'Undead minion')).toMatchObject({ ac: 16, hp: 60 });
    expect(at(9, 'Felguard').actions[0]).toMatchObject({ hit: 7, dice: '1d6+4' });
    for (const s of [1, 10, 20].flatMap(companions)) { const n = blankNpc(s); expect(plain(readEntry(plain(n)))).toEqual(plain(n)); }
  });
  it('shows a hero only their own companions, with their own bonuses', () => {
    const w = quickHero('warlock', 'demonology', 9, 'human'), d = derive(w), own = companionsOf(w, d);
    expect(own.map((s) => s.name).sort()).toEqual([...w.choices.demons, ...w.choices['greater-demons']].sort());
    const imp = own.find((s) => s.name === 'Imp')!; expect(w.choices.grimoire).toEqual(['Grimoire of Servitude']);
    expect(imp).toMatchObject({ ac: 10 + d.prof, hp: 3 + 27 + 9 * d.mod.con }); expect(imp.actions[0].hit).toBe(d.casters[0].attack.value);
    const names = (cls: string, sub: string, level: number) => { const c = quickHero(cls, sub, level); return companionsOf(c, derive(c)).map((s) => s.name); };
    expect(names('mage', 'frost', 10)).toEqual(['Water elemental (mage)']); expect(names('mage', 'frost', 11)).toEqual(['Greater water elemental']); expect(names('mage', 'fire', 11)).toEqual([]);
    expect(names('deathknight', 'unholy', 15)).toHaveLength(2); expect(names('hunter', 'survival', 3)).toHaveLength(2); expect(names('priest', 'holy', 9)).toEqual([]);
  });
  it('gives a druid the animal forms with the right numbers', () => {
    const c = make({ race: 'human', base: base(10, 16, 14, 10, 16, 10), classes: [{ id: 'druid', sub: 'feral', level: 5 }] }), d = derive(c), cat = d.forms.find((f) => f.id === 'cat')!, bear = d.forms.find((f) => f.id === 'bear')!;
    expect(d.forms.map((f) => f.id)).toEqual(['cat', 'bear', 'moonkin']);
    expect(cat.ac).toBe(12 + d.mod.dex); expect(bear.ac).toBe(12 + d.mod.dex + d.mod.con);
    expect(cat.attacks[0]).toMatchObject({ hit: d.mod.dex + 3, dice: `1d8+${d.mod.dex}` }); expect(cat.attacks[1]).toMatchObject({ hit: d.mod.dex, dice: `1d10+${d.mod.dex + 6}` });
  });
  it('lets a warlock choose the ability for spells and saves', () => {
    const c = make({ race: 'human', base: base(8, 12, 14, 12, 10, 16), classes: [{ id: 'warlock', level: 3 }], choices: { 'warlock-ability': ['Charisma'] } }), d = derive(c);
    expect(d.casters[0].casting.ability).toBe('cha'); expect([d.saves.cha.proficient, d.saves.int.proficient, d.saves.wis.proficient]).toEqual([true, false, true]);
    expect(d.pact).toEqual({ count: 2, level: 2 });
    expect(derive({ ...c, choices: {} }).casters[0].casting.ability).toBe('int');
  });
  it('opens a character from the first version and asks for what is missing', () => {
    const old = { ...plain(quickHero('demonhunter', 'havoc', 8, 'night-elf', 'Old Hero')), classes: [{ id: 'demonhunter', sub: 'wrath', level: 8 }], subrace: 'gone', background: 'gone', asi: { 'demonhunter:4': { kind: 'feat', feat: 'battlemage' } }, spells: [{ id: 'demon-skin', cls: 'warlock', prepared: true }] };
    const c = readEntry(old) as Character, d = derive(c), say = todo(c, d).map((t) => t.text).join(' ');
    expect(c.name).toBe('Old Hero'); expect(c.classes[0]).toEqual({ id: 'demonhunter', sub: undefined, level: 8 }); expect(getFeat('battlemage')).toBeUndefined();
    expect(say).toMatch(/Choose a .* for your demon hunter/); expect(say).toMatch(/Finish your ability score improvement for demon hunter level 4/);
    expect(getSpell('demon-skin')?.name).toBe('Demon Skin');
  });
});

describe('play', () => {
  const hero = quickHero('priest', 'holy', 5, 'human', 'Test');
  const max = derive(hero).hpMax.value;
  it('takes damage from temporary hit points first', () => {
    const { c } = damage({ ...hero, tempHp: 5 }, 8);
    expect(c.tempHp).toBe(0);
    expect(derive(c).hp).toBe(max - 3);
    expect(derive(heal(c, 99).c).hp).toBe(max);
  });
  it('asks for a concentration roll, and ends concentration at 0 hit points', () => {
    const c = { ...hero, concentration: 'Bless' };
    expect(damage(c, 4).say).toMatch(/DC is 10/);
    expect(damage(c, 26).say).toMatch(/DC is 13|0 hit points/);
    expect(damage(c, max).c.concentration).toBe('');
  });
  it('handles death saving throws', () => {
    const down = damage(hero, max).c;
    expect(derive(down).hp).toBe(0);
    expect(deathSave(down, 1).c.death.fail).toBe(2);
    expect(derive(deathSave(down, 20).c).hp).toBe(1);
    expect(deathSave({ ...down, death: { ok: 2, fail: 0 } }, 12).say).toMatch(/stable/);
    expect(heal({ ...down, death: { ok: 1, fail: 2 } }, 3).c.death).toEqual({ ok: 0, fail: 0 });
  });
  it('spends slots and gets them back after rests', () => {
    const s = slotChoices(hero, 1)[0];
    const c = spendSlot(hero, s);
    expect(slotChoices(c, 1)[0].left).toBe(s.left - 1);
    expect(slotChoices(shortRest(c, []).c, 1)[0].left).toBe(s.left - 1);
    expect(slotChoices(longRest(c).c, 1)[0].left).toBe(s.left);
    const lock = quickHero('warlock', 'affliction', 5);
    const p = slotChoices(lock, 1)[0];
    expect(p).toMatchObject({ kind: 'pact', level: 3, left: 2 });
    expect(slotChoices(shortRest(spendSlot(lock, p), []).c, 1)[0].left).toBe(2);
  });
  it('spends mana when the option is on', () => {
    const c = { ...hero, useMana: true };
    expect(derive(c).mana).toBe(16);
    expect(spendSlot(c, slotChoices(c, 3).find((x) => x.level === 3)!).manaUsed).toBe(5);
  });
  it('uses Hit Dice in a short rest and returns half in a long rest', () => {
    const hurt = damage(hero, 20).c;
    const r = shortRest(hurt, [{ cls: 'priest', rolls: [4, 4, 4] }]).c;
    expect(r.hitDiceUsed.priest).toBe(3);
    expect(derive(r).hp).toBe(Math.min(max, max - 20 + 3 * (4 + derive(hero).mod.con)));
    expect(longRest(r).c.hitDiceUsed.priest).toBe(1);
  });
});

describe('dice', () => {
  it('stays inside the possible results', () => {
    for (let i = 0; i < 500; i++) {
      const r = rollDice('x', '2d6+3');
      expect(r.total).toBeGreaterThanOrEqual(5);
      expect(r.total).toBeLessThanOrEqual(15);
      const c = rollDice('x', '1d8+2', true);
      expect(c.dice).toHaveLength(2);
      expect(c.total).toBeLessThanOrEqual(18);
      const d = rollD20('x', 5, 'adv');
      expect(d.total).toBe(d.d20! + 5);
    }
    expect(rollDice('x', '1d4-5').total).toBe(0);
    expect(rollDice('x', '70').total).toBe(70);
  });
});

describe('reading files', () => {
  it('refuses things that are not characters', () => { for (const x of [null, 5, 'a', [], {}, { kind: 'hero' }, { kind: 'x', classes: [] }]) expect(readEntry(x)).toBeNull(); });
  it('repairs damaged characters', () => {
    const c = readEntry({ kind: 'hero', classes: [{ id: 'nope' }, { id: 'mage', level: 900, sub: 'arms' }], race: 5, base: { str: 'x', dex: 99 }, hp: -4, portrait: 'javascript:alert(1)', items: [{ name: 7, dice: 'rm -rf' }], spells: 'x', choices: { a: [1, 'b'] } }) as Character;
    expect(c.classes).toEqual([{ id: 'mage', level: 20, sub: undefined }]);
    expect(c.base.dex).toBe(30);
    expect(c.base.str).toBe(10);
    expect(c.portrait).toBeUndefined();
    expect(c.items[0].dice).toBeUndefined();
    expect(() => derive(c)).not.toThrow();
  });
  it('keeps every NPC template unchanged', () => { for (const s of STATBLOCKS) { const n = blankNpc(s); expect(plain(readEntry(plain(n)))).toEqual(plain(n)); } });
});

import { todo } from '../src/rules/todo';
import { CLASSES as ALL } from '../src/rules/classes';
describe('a quick character', () => {
  it('leaves nothing unfinished', () => {
    const left = new Set<string>();
    for (const c of ALL) for (const s of c.subclasses) for (let l = 1; l <= c.maxLevel; l++) { const h = quickHero(c.id, s.id, l); for (const t of todo(h, derive(h))) left.add(`${c.id}/${s.id} ${l} ${h.race}: ${t.text}`); }
    expect([...left].slice(0, 60)).toEqual([]);
  });
});
