/** The spells, and how many of them each class has at every level. */
import data from './spells.json';
import { LEVELS, landSpells } from './levels';
import type { Ability, ChoiceDef } from './model';

export interface Spell { id: string; name: string; level: number; school: string; time: string; range: string; comps: string; duration: string; conc?: boolean; ritual?: boolean; save?: string; attack?: boolean; text: string; page: number; classes: string[] }
export const SPELLS = data as Spell[];
const byId = new Map(SPELLS.map((s) => [s.id, s]));
export const getSpell = (id: string) => byId.get(id);
export const spellLevel = (n: number) => (n === 0 ? 'Cantrips' : `Level ${n}`);

const at = (level: number, steps: [number, number][]) => steps.filter(([l]) => l <= level).at(-1)?.[1] ?? 0;
const FULL = ['2', '3', '42', '43', '432', '433', '4331', '4332', '43331', '43332', '433321', '433321', '4333211', '4333211', '43332111', '43332111', '433321111', '433331111', '433332111', '433332211'], HALF = ['', '2', '3', '3', '42', '42', '43', '43', '432', '432', '433', '433', '4331', '4331', '4332', '4332', '43331', '43331', '43332', '43332'], THIRD = ['', '', '2', '3', '3', '3', '42', '42', '42', '43', '43', '43', '432', '432', '432', '433', '433', '433', '4331', '4331'];
const nums = (s: string) => [...s].map(Number);
const BARD = [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22], SORC = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15], LOCK = [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], RANGER = [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11], THIRDS = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13];

export interface Magic {
  ability: Ability; list: string; cantrips: number; /** The number of slots for each spell level. */ slots: number[]; max: number; rest: 'long' | 'short';
  known: number; /** Spells in the book of a wizard. */ book: number; prepared: number; how: 'knows' | 'prepares'; /** How many of the spells that a bard knows can come from any class. */ any: number;
}
/** The magic of a class at this level, or nothing if the class has none yet. */
export function magicOf(cls: string, sub: string | undefined, level: number, mod: (a: Ability) => number): Magic | undefined {
  const i = level - 1, base = (ability: Ability, slots: string, cantrips: number, more: Partial<Magic> = {}): Magic => { const s = nums(slots); return { ability, list: cls, cantrips, slots: s, max: s.length, rest: 'long', known: 0, book: 0, prepared: 0, how: 'knows', any: 0, ...more }; };
  const three = at(level, [[1, 2], [4, 3], [10, 4]]), cleric = at(level, [[1, 3], [4, 4], [10, 5]]), daily = (a: Ability, n: number) => Math.max(1, mod(a) + n);
  switch (cls) {
    case 'bard': return base('cha', FULL[i], three, { known: BARD[i], any: at(level, [[10, 2], [14, 4], [18, 6]]) });
    case 'cleric': return base('wis', FULL[i], cleric, { how: 'prepares', prepared: daily('wis', level) });
    case 'druid': return base('wis', FULL[i], three, { how: 'prepares', prepared: daily('wis', level) });
    case 'sorcerer': return base('cha', FULL[i], at(level, [[1, 4], [4, 5], [10, 6]]), { known: SORC[i] });
    case 'wizard': return base('int', FULL[i], cleric, { how: 'prepares', prepared: daily('int', level), book: 6 + i * 2 });
    case 'warlock': { const max = Math.min(5, Math.ceil(level / 2)), n = at(level, [[1, 1], [2, 2], [11, 3], [17, 4]]); return { ...base('cha', '', three, { known: LOCK[i], rest: 'short' }), slots: Array.from({ length: max }, (_, k) => (k === max - 1 ? n : 0)), max }; }
    case 'paladin': return level < 2 ? undefined : base('cha', HALF[i], 0, { how: 'prepares', prepared: daily('cha', Math.floor(level / 2)) });
    case 'ranger': return level < 2 ? undefined : base('wis', HALF[i], 0, { known: RANGER[i] });
    case 'fighter': return sub === 'eldritch' && level >= 3 ? base('int', THIRD[i], at(level, [[3, 2], [10, 3]]), { known: THIRDS[i], list: 'wizard' }) : undefined;
    case 'rogue': return sub === 'trickster' && level >= 3 ? base('int', THIRD[i], at(level, [[3, 2], [10, 3]]), { known: THIRDS[i], list: 'wizard' }) : undefined;
    default: return undefined;
  }
}
const CASTS: Record<string, number> = { bard: 1, cleric: 1, druid: 1, sorcerer: 1, wizard: 1, paladin: 2, ranger: 2 };
/** The slots of all classes together. A warlock keeps the pact slots apart. With only one other class, its own table counts. */
export function sharedSlots(all: { cls: string; sub?: string; level: number; magic: Magic }[]): number[] {
  const list = all.filter((c) => c.cls !== 'warlock'); if (list.length < 2) return list[0]?.magic.slots ?? [];
  const n = list.reduce((s, c) => s + Math.floor(c.level / (CASTS[c.cls] ?? 3)), 0); return nums(FULL[Math.max(1, Math.min(20, n)) - 1]);
}
/** The choices of spells of a class. */
export function spellChoices(cls: string, sub: string | undefined, level: number, m: Magic, picks: Record<string, string[]>): ChoiceDef[] {
  const out: ChoiceDef[] = [], more = LEVELS[cls].subs[sub ?? '']?.list?.split(' '), help = sub === 'eldritch' ? 'Most of them must be from the schools of abjuration and evocation. Spells from levels 8, 14 and 20 can be from any school.' : sub === 'trickster' ? 'Most of them must be from the schools of enchantment and illusion. Spells from levels 8, 14 and 20 can be from any school.' : undefined;
  const add = (id: string, name: string, count: number, spells: NonNullable<ChoiceDef['spells']>, text?: string) => { if (count > 0) out.push({ id, kind: 'spell', name, count, spells, help: text }); }, own = { lists: [m.list], min: 1, max: m.max };
  add('spell.c', 'Cantrips', m.cantrips, { lists: [m.list], min: 0, max: 0 }); if (cls === 'cleric' && sub === 'nature') add('spell.nature', 'Acolyte of Nature: druid cantrip', 1, { lists: ['druid'], min: 0, max: 0 }); if (cls === 'druid' && sub === 'land') add('spell.land', 'Bonus Cantrip', 1, { lists: ['druid'], min: 0, max: 0 }); if (picks['class.pact']?.[0] === 'tome' && level >= 3) add('spell.tome', 'Book of Shadows: cantrips of any class', 3, { lists: ALL, min: 0, max: 0 });
  add('spell.k', 'Spells that you know', m.known - m.any, { ...own, more }, help); add('spell.any', 'Magical Secrets: spells of any class', m.any, { lists: ALL, min: 0, max: m.max }); if (cls === 'bard' && sub === 'lore' && level >= 6) add('spell.lore', 'Additional Magical Secrets: spells of any class', 2, { lists: ALL, min: 0, max: m.max });
  add('spell.b', 'Spells in your book', m.book, own); if (cls === 'wizard') add('spell.p', 'Spells that you prepare', m.prepared, { ...own, only: 'spell.b' }, 'You can prepare only spells from your book. You can change this list after each long rest.'); else add('spell.p', 'Spells that you prepare', m.prepared, own, 'You can change this list after each long rest.');
  if (cls === 'warlock') [11, 13, 15, 17].forEach((l, i) => { if (level >= l) add(`spell.arcanum.${i + 6}`, `Mystic Arcanum: a spell of level ${i + 6}`, 1, { lists: ['warlock'], min: i + 6, max: i + 6 }); }); return out;
}
const ALL = ['bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'];
/** Spells that come without a choice, from the race or the subclass. */
export function givenSpells(race: string, cls: string, sub: string | undefined, level: number, picks: Record<string, string[]>): { id: string; from: string }[] {
  const out: { id: string; from: string }[] = [], add = (ids: string, from: string) => ids.split(' ').forEach((id) => { if (id && !out.some((o) => o.id === id)) out.push({ id, from }); });
  // A race looks at the level of the whole character, and a class looks at its own level. So this is called once for each.
  const RACE: Record<string, [number, string][]> = { 'elf/drow': [[1, 'dancing-lights'], [3, 'faerie-fire'], [5, 'darkness']], tiefling: [[1, 'thaumaturgy'], [3, 'hellish-rebuke'], [5, 'darkness']], 'gnome/forest': [[1, 'minor-illusion']] };
  for (const [l, ids] of RACE[race] ?? []) if (level >= l) add(ids, l === 1 ? 'Your race' : 'Your race, once a day'); if (cls === 'cleric' && sub === 'light') add('light', 'Light Domain');
  const s = LEVELS[cls]?.subs[sub ?? ''], always = cls === 'druid' && sub === 'land' ? landSpells(picks['sub.land']?.[0] ?? '') : s?.always ?? {}; for (const [l, ids] of Object.entries(always)) if (level >= Number(l)) add(ids, 'Your subclass, always ready'); return out;
}
