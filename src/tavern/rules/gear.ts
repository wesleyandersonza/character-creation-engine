/** Everything that can be carried, worn or bought. */
import { ARMOR, GEAR, WEAPONS, type Armor, type Weapon } from '../../rules/equipment';
import { TOOLS, type Item } from './model';

export interface Thing { id: string; name: string; cp: number; lb: number; kind: 'weapon' | 'armor' | 'tool' | 'pack' | 'gear'; text?: string; contains?: string[]; weapon?: Weapon; armor?: Armor }
const COIN: Record<string, number> = { cp: 1, sp: 10, gp: 100 };
const cp = (cost: string) => { const [n, unit] = cost.replace(',', '').split(' '); return Math.round(Number(n) * COIN[unit]); };
/** These things belong to the first app, or they are tools with an entry of their own. */
const SKIP = new Set(['flintlock-bullets', 'blunderbuss-shot', 'ammo-pouch', 'libram', 'shamanic-totem', 'playing-cards', ...TOOLS.map((t) => t.id)]);
const more: Thing[] = [
  { id: 'diplomats-pack', name: 'Diplomat’s pack', cp: 3900, lb: 36, kind: 'pack', contains: ['Chest', 'Cases for maps and scrolls (2)', 'Fine clothes', 'Ink and pen', 'Lamp', 'Oil (2 flasks)', 'Paper (5 sheets)', 'Perfume', 'Sealing wax', 'Soap'] },
  { id: 'entertainers-pack', name: 'Entertainer’s pack', cp: 4000, lb: 38, kind: 'pack', contains: ['Backpack', 'Bedroll', 'Costumes (2)', 'Candles (5)', 'Rations (5 days)', 'Waterskin', 'Disguise kit'] },
];
const book = (id: string, t?: string) => (id === 'spellbook' ? 'The book in which a wizard writes spells.' : t);
export const THINGS: Thing[] = [
  ...WEAPONS.filter((w) => w.group === 'Simple' || w.group === 'Martial').map((w): Thing => ({ id: w.id, name: w.name, cp: cp(w.cost), lb: w.weight, kind: 'weapon', weapon: w })),
  ...ARMOR.map((a): Thing => ({ id: a.id, name: a.type === 'Shield' || / mail$|shirt$|plate$/i.test(a.name) ? a.name : `${a.name} armour`, cp: cp(a.cost), lb: a.weight, kind: 'armor', armor: a })),
  ...TOOLS.filter((t) => t.gp > 0).map((t): Thing => ({ id: t.id, name: t.name, cp: Math.round(t.gp * 100), lb: t.lb, kind: 'tool' })),
  ...GEAR.filter((g) => !SKIP.has(g.id)).map((g): Thing => ({ id: g.id, name: g.name, cp: cp(g.cost), lb: g.weight, kind: g.contains ? 'pack' : 'gear', text: book(g.id, g.text), contains: g.contains })), ...more,
];
const byId = new Map(THINGS.map((t) => [t.id, t]));
export const getThing = (id: string) => byId.get(id);
export const itemName = (i: Item) => (i.id === 'own' ? i.name ?? 'Object' : getThing(i.id)?.name ?? 'Object');
export const itemKey = (i: Item) => (i.id === 'own' ? `own:${i.name}` : i.id);
export const KIND_NAMES: Record<Thing['kind'], string> = { weapon: 'Weapons', armor: 'Armour', pack: 'Packs', gear: 'Adventuring gear', tool: 'Tools' };
/** Puts equal things together. */
export function pile(list: Item[]): Item[] { const m = new Map<string, Item>(); for (const i of list) { const k = itemKey(i), o = m.get(k); m.set(k, o ? { ...o, n: o.n + i.n, worn: o.worn || i.worn } : i); } return [...m.values()]; }
/** "3 gp 5 sp" */
export const money = (n: number) => { const p = [[Math.floor(n / 100), 'gp'], [Math.floor((n % 100) / 10), 'sp'], [n % 10, 'cp']].filter(([q]) => q) as [number, string][]; return p.length ? p.map(([q, u]) => `${q.toLocaleString('en-GB')} ${u}`).join(' ') : '0 gp'; };

/** The weapons behind a "?" in the first equipment of a class. */
export const WILD: Record<string, { name: string; fits: (w: Weapon) => boolean }> = {
  '?simple': { name: 'Simple weapon', fits: (w) => w.group === 'Simple' }, '?simple-melee': { name: 'Simple melee weapon', fits: (w) => w.group === 'Simple' && !w.ranged },
  '?martial': { name: 'Martial weapon', fits: (w) => w.group === 'Martial' }, '?martial-melee': { name: 'Martial melee weapon', fits: (w) => w.group === 'Martial' && !w.ranged },
};
