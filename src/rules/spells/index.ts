import data from './spells.json';
import listData from './lists.json';
import type { Ability } from '../types';

export interface SpellRoll {
  type: string; by: 'slot' | 'level'; at: Record<string, string>;
  /** Number of beams or shards by total level. Each one has its own attack roll. */
  beams?: Record<string, number>;
  /** Number of rays or darts at the lowest slot. One more for each higher slot. */
  rays?: number;
}
export interface Spell {
  id: string; name: string; level: number; school: string; time: string; range: string; comps: string; duration: string;
  conc?: boolean; ritual?: boolean; attack?: string; save?: [Ability, string]; roll?: SpellRoll[];
  text: string; src: 'srd' | 'hb' | 'other'; page?: number; alias?: string;
  /** Only in an earlier version of this app. Saved characters keep it, but nobody can choose it. */
  old?: boolean;
  note?: string;
}
const ALL = data as unknown as Spell[];
export const SPELLS = ALL.filter((s) => !s.old);
const byId = new Map(ALL.map((s) => [s.id, s]));
const { lists, aliases } = listData as { lists: Record<string, string[]>; aliases: Record<string, string> };
export const SPELL_LISTS = lists;
export const slugify = (s: string) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Finds a spell by its id or by any name that the book uses for it. */
export const getSpell = (name: string): Spell | undefined => {
  const id = slugify(name);
  return byId.get(id) ?? byId.get(aliases[id]);
};
export const levelName = (l: number) => (l === 0 ? 'Cantrip' : `Level ${l}`);

/** The dice for a spell when it is cast with a slot of this level by a character of this total level. */
export function spellDice(spell: Spell, slot: number, total: number, mod: number) {
  return (spell.roll ?? []).flatMap((r) => {
    const key = r.by === 'slot' ? slot : total;
    const keys = Object.keys(r.at).map(Number).sort((a, b) => a - b);
    if (r.by === 'level' && key < keys[0]) return [];
    const best = keys.filter((k) => k <= key).at(-1) ?? keys[0];
    const pick = (t: Record<string, number>) => t[Object.keys(t).map(Number).filter((k) => k <= total).at(-1) ?? 1];
    const count = r.beams ? pick(r.beams) : r.rays ? r.rays + Math.max(0, slot - spell.level) : 1;
    const dice = r.at[best].replace(/\+?mod/, mod ? `${mod > 0 ? '+' : ''}${mod}` : '');
    return { dice, type: r.type, count };
  });
}
