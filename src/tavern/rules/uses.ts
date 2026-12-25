/** Powers that a character can use only a few times before a rest. */
import type { Build } from './model';
import { slicesOf } from './multi';
import type { Work } from './work';

export type Cost = 'action' | 'bonus' | 'reaction' | 'free';
export interface Use { id: string; name: string; max: number; rest: 'short' | 'long'; cost: Cost; /** A pool of points instead of single uses, such as Lay on Hands. */ pool?: boolean; text: string }
/** This many uses means that there is no limit. */
export const FREE = 99;
const step = (level: number, l: [number, number][]) => l.filter(([n]) => n <= level).at(-1)?.[1] ?? 0;

export function usesOf(b: Build, w: Work): Use[] {
  const out: Use[] = [], all = w.sources.flatMap((s) => s.features), text = (n: string) => all.find((f) => f.name === n || f.name.startsWith(n))?.text ?? '', m = (a: keyof Work['mod']) => Math.max(1, w.mod[a]);
  const add = (id: string, name: string, max: number, rest: Use['rest'], cost: Cost, more: Partial<Use> = {}) => { if (max > 0) out.push({ id, name, max, rest, cost, text: text(name), ...more }); };
  let holy = 0;
  for (const { cls, sub, level: l, picks } of slicesOf(b)) switch (cls) {
    case 'barbarian': add('rage', 'Rage', l >= 20 ? FREE : step(l, [[1, 2], [3, 3], [6, 4], [12, 5], [17, 6]]), 'long', 'bonus'); break;
    case 'bard': add('inspire', 'Bardic Inspiration', m('cha'), l >= 5 ? 'short' : 'long', 'bonus'); break;
    case 'cleric': holy = Math.max(holy, step(l, [[2, 1], [6, 2], [18, 3]])); if (l >= 10) add('intervene', 'Divine Intervention', 1, 'long', 'action'); if (sub === 'war') add('war', 'War Priest', m('wis'), 'long', 'bonus'); if (sub === 'light') add('flare', 'Warding Flare', m('wis'), 'long', 'reaction'); if (sub === 'tempest') add('wrath', 'Wrath of the Storm', m('wis'), 'long', 'reaction'); break;
    case 'druid': if (l >= 2) add('shape', 'Wild Shape', l >= 20 ? FREE : 2, 'short', sub === 'moon' ? 'bonus' : 'action'); if (sub === 'land' && l >= 2) add('nature', 'Natural Recovery', 1, 'long', 'free'); break;
    case 'fighter': add('wind', 'Second Wind', 1, 'short', 'bonus'); add('surge', 'Action Surge', step(l, [[2, 1], [17, 2]]), 'short', 'free'); add('indom', 'Indomitable', step(l, [[9, 1], [13, 2], [17, 3]]), 'long', 'free'); if (sub === 'battlemaster') add('dice', 'Superiority dice', step(l, [[3, 4], [7, 5], [15, 6]]), 'short', 'free', { text: text('Combat Superiority') }); break;
    case 'monk': if (l >= 2) add('ki', 'Ki points', l, 'short', 'free', { text: text('Ki'), pool: true }); break;
    case 'paladin': add('hands', 'Lay on Hands', l * 5, 'long', 'action', { pool: true }); add('sense', 'Divine Sense', Math.max(1, 1 + w.mod.cha), 'long', 'action'); if (l >= 3) holy = Math.max(holy, 1); if (l >= 14) add('cleanse', 'Cleansing Touch', m('cha'), 'long', 'action'); break;
    case 'rogue': if (l >= 20) add('stroke', 'Stroke of Luck', 1, 'short', 'free'); break;
    case 'sorcerer': if (l >= 2) add('sorcery', 'Sorcery points', l, 'long', 'free', { text: text('Font of Magic'), pool: true }); if (sub === 'wild') add('tides', 'Tides of Chaos', 1, 'long', 'free'); break;
    case 'warlock': if (sub === 'fiend') { if (l >= 6) add('luck', 'Dark One’s Own Luck', 1, 'short', 'free'); if (l >= 14) add('hurl', 'Hurl Through Hell', 1, 'long', 'free'); } if (sub === 'archfey') { add('fey', 'Fey Presence', 1, 'short', 'action'); if (l >= 6) add('misty', 'Misty Escape', 1, 'short', 'reaction'); } for (const n of [6, 7, 8, 9]) if ((picks[`spell.arcanum.${n}`] ?? []).length) add(`arcanum.${n}`, `Mystic Arcanum, level ${n}`, 1, 'long', 'free', { text: text('Mystic Arcanum') }); break;
    case 'wizard': add('recover', 'Arcane Recovery', 1, 'long', 'free'); if (sub === 'divination' && l >= 2) add('portent', 'Portent', l >= 14 ? 3 : 2, 'long', 'free'); if (sub === 'conjuration' && l >= 6) add('swap', 'Benign Transposition', 1, 'long', 'action'); if (sub === 'illusion' && l >= 10) add('copy', 'Illusory Self', 1, 'short', 'reaction'); break;
  }
  if (holy) add('channel', 'Channel Divinity', holy, 'short', 'action');
  if (b.race === 'dragonborn') add('breath', 'Breath Weapon', 1, 'short', 'action'); if (b.race === 'half-orc') add('endure', 'Relentless Endurance', 1, 'long', 'free');
  for (const [id, from] of w.spells) if (from === 'Your race, once a day') add(`race.${id}`, 'Spell of your race', 1, 'long', 'free', { text: '' });
  if (w.choices.some((c) => c.id.endsWith('feat') && c.picked.includes('lucky'))) add('lucky', 'Luck points', 3, 'long', 'free', { text: 'For one point, roll one more d20 for an attack, check or save, or against an attack on you, and choose the result.' });
  return out;
}
