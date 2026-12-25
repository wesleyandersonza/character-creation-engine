/** The words that all rules share: abilities, skills, tools and languages, and the form of a character. */
import type { Ability } from '../../rules/types';
import { SKILLS } from '../../rules/skills';
export { ABILITIES, type Ability } from '../../rules/types';
export { ABILITY_NAMES, ABILITY_TEXT, SKILLS, skillName } from '../../rules/skills';

export type Scores = Record<Ability, number>;
export type Method = 'array' | 'points' | 'dice' | 'own';
/** One thing that a character carries. "own" is something that the player wrote. */
export interface Item { id: string; n: number; name?: string; worn?: boolean }
export interface ClassLevel { cls: string; sub?: string; level: number }
/** All choices that make a character. The app works out every number from them. */
export interface Build {
  /** "cls", "sub" and "level" belong to the first class. "more" has the other classes, in the order in which the character learned them. */
  race: string; cls: string; sub?: string; level: number; more: ClassLevel[];
  base: Scores | null; method: Method;
  background: string;
  /** The answer to each small choice, for example "class.skill": ["arcana", "history"]. */
  picks: Record<string, string[]>;
  align: string; traits: string; ideal: string; bond: string; flaw: string;
  /** Whether the first equipment comes from the class and the background, or is bought with gold. */
  funds: 'kit' | 'gold';
  gear: Item[]; /** In copper pieces. */ purse: number;
}
export const EMPTY: Build = { race: '', cls: '', level: 1, more: [], base: null, method: 'array', background: '', picks: {}, align: '', traits: '', ideal: '', bond: '', flaw: '', funds: 'kit', gear: [], purse: 0 };

/** What a trait or a feature changes on the sheet. */
export interface Fx {
  ability?: Partial<Scores>; skills?: string[]; tools?: string[]; langs?: string[]; armor?: string[]; weapons?: string[];
  speed?: number; hpLevel?: number; resist?: string[]; senses?: string[];
  /** Armour Class without armour. */ bare?: { base: number; plus: Ability[]; shield: boolean };
  acArmor?: number; rangedHit?: number; duel?: number; steady?: boolean; martial?: boolean;
  init?: number; passive?: number; saves?: Ability[]; /** Extra speed without armour and shield. */ fast?: number; /** Half of the proficiency bonus for other skills: all of them, or only those of the body. */ jack?: boolean; athlete?: boolean;
  /** Strength and Constitution +4, up to 24. */ champion?: boolean; /** Charisma on all saving throws. */ aura?: boolean; mediumDex?: number;
}
export interface Feature { name: string; text: string; page: number; fx?: Fx }
export interface Opt { id: string; name: string; text?: string; fx?: Fx; /** The lowest level of the class. */ min?: number; /** Another choice that must come first, such as a pact. */ need?: string }
export type ChoiceKind = 'skill' | 'tool' | 'lang' | 'expert' | 'ability' | 'other' | 'weapon' | 'spell' | /** Skills and tools together. */ 'both';
export interface ChoiceDef {
  id: string; kind: ChoiceKind; name: string; count: number; help?: string; page?: number;
  /** For skills, tools and languages: the ids that a player can choose. Without it, everything of this kind. */
  from?: string[]; options?: Opt[];
  /** Which spells fit: the class lists, the levels, more spells from a patron, or only spells that another choice has. */
  spells?: { lists: string[]; min: number; max: number; more?: string[]; only?: string; attack?: boolean };
  /** The chosen skills also count double (the Knowledge Domain). */ twice?: boolean;
}

const slug = (n: string) => n.toLowerCase().replace(/’/g, '').replace(/[^a-z]+/g, '-');
export interface Tool { id: string; name: string; group: 'artisan' | 'instrument' | 'game' | 'other'; gp: number; lb: number }
const tools = (group: Tool['group'], list: string): Tool[] => list.split(', ').map((x) => { const [, name, gp, lb] = /^(.+) ([\d.]+)\/([\d.]+)$/.exec(x)!; return { id: slug(name), name, group, gp: Number(gp), lb: Number(lb) }; });
export const TOOLS: Tool[] = [
  ...tools('artisan', 'Alchemist’s supplies 50/8, Brewer’s supplies 20/9, Calligrapher’s supplies 10/5, Carpenter’s tools 8/6, Cartographer’s tools 15/6, Cobbler’s tools 5/5, Cook’s utensils 1/8, Glassblower’s tools 30/5, Jeweller’s tools 25/2, Leatherworker’s tools 5/5, Mason’s tools 10/8, Painter’s supplies 10/5, Potter’s tools 10/3, Smith’s tools 20/8, Tinker’s tools 50/10, Weaver’s tools 1/5, Woodcarver’s tools 1/5'),
  ...tools('instrument', 'Bagpipes 30/6, Drum 6/3, Dulcimer 25/10, Flute 2/1, Lute 35/2, Lyre 30/2, Horn 3/2, Pan flute 12/2, Shawm 2/1, Viol 30/1'),
  ...tools('game', 'Dice set 0.1/0, Dragonchess set 1/0.5, Playing card set 0.5/0, Three-Dragon Ante set 1/0'),
  ...tools('other', 'Disguise kit 25/3, Forgery kit 15/5, Herbalism kit 5/3, Navigator’s tools 25/2, Poisoner’s kit 50/2, Thieves’ tools 25/1, Vehicles (land) 0/0, Vehicles (water) 0/0'),
];
export const toolIds = (...g: Tool['group'][]) => TOOLS.filter((t) => g.includes(t.group)).map((t) => t.id);
export const LANGS = ['Common', 'Dwarvish', 'Elvish', 'Giant', 'Gnomish', 'Goblin', 'Halfling', 'Orc', 'Abyssal', 'Celestial', 'Draconic', 'Deep Speech', 'Infernal', 'Primordial', 'Sylvan', 'Undercommon'];
/** Druidic and Thieves' Cant are secret, so nobody can choose them. */
export const ALIGNMENTS: Opt[] = [
  { id: 'lg', name: 'Lawful good', text: 'You do what is right, and you respect rules and promises.' }, { id: 'ng', name: 'Neutral good', text: 'You help others as well as you can.' }, { id: 'cg', name: 'Chaotic good', text: 'You follow your own heart, and it is kind.' },
  { id: 'ln', name: 'Lawful neutral', text: 'You follow the law, a tradition or your own code.' }, { id: 'n', name: 'Neutral', text: 'You prefer not to take a side.' }, { id: 'cn', name: 'Chaotic neutral', text: 'Your freedom is more important to you than anything else.' },
  { id: 'le', name: 'Lawful evil', text: 'You take what you want, inside the limits of a code.' }, { id: 'ne', name: 'Neutral evil', text: 'You do whatever helps you, and you do not care about others.' }, { id: 'ce', name: 'Chaotic evil', text: 'You act with violence, from greed or hate.' },
];
export const nameOf = (kind: ChoiceKind, id: string): string => (kind === 'skill' || kind === 'expert' || kind === 'both' ? SKILLS.find((s) => s.id === id)?.name ?? TOOLS.find((t) => t.id === id)?.name : kind === 'tool' ? TOOLS.find((t) => t.id === id)?.name : id) ?? id;
export const ALL_SKILLS = SKILLS.map((s) => s.id);
