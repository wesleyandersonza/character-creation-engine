export type Ability = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
export const ABILITIES: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

/** How a feature is used on a turn. "passive" means it is always on. */
export type Kind = 'passive' | 'action' | 'bonus' | 'reaction' | 'special' | 'choice';
export type Reset = 'short' | 'long';

/** The numbers a rule may need when it works something out. */
export interface Ctx {
  /** Level in the class that owns the rule. For races and feats, the total level. */
  level: number;
  total: number;
  prof: number;
  mod: Record<Ability, number>;
}
export type Num = number | ((c: Ctx) => number);

export interface Uses {
  max: Num;
  reset: Reset;
  /** A pool is spent in any amount (points or hit points). */
  pool?: boolean;
}

/** Effects that the sheet applies to its numbers without being asked. */
export interface Fx {
  hpPerLevel?: number;
  speed?: Num;
  setSpeed?: number;
  /** Extra speed that stops while armour or a shield is worn. */
  speedNoArmor?: Num;
  unarmoredAC?: { calc: (c: Ctx) => number; text: string; shield: boolean };
  init?: Num;
  /** Extra Armour Class while armour is worn. */
  armorAC?: number;
  /** Extra Armour Class at all times. */
  ac?: Num;
  /** This ability can replace Dexterity in the Armour Class. */
  acFrom?: Ability;
  /** The best of these is added to the Armour Class, if it is not already in it. */
  acPlus?: Ability[];
  /** Raises spell attacks and the spell save DC. */
  dc?: number;
  skills?: string[];
  expertise?: string[];
  saves?: Ability[];
  dropSaves?: Ability[];
  allSaves?: Num;
  profs?: string[];
  languages?: string[];
  resist?: string[];
  senses?: string[];
  /** Notes about advantage, shown beside saving throws. */
  adv?: string[];
  attacks?: number;
  ability?: Partial<Record<Ability, number>>;
  spells?: string[];
}

export interface Feature {
  level: number;
  name: string;
  kind: Kind;
  text: string;
  page: number;
  uses?: Uses;
  fx?: Fx;
  /** What it costs, for example "1 focus point". */
  cost?: string;
}

export interface Option {
  name: string;
  text: string;
  kind?: Kind;
  cost?: string;
  minLevel?: number;
  /** Only for these subclasses. */
  only?: string[];
  uses?: Uses;
  fx?: Fx;
}

export interface Choice {
  id: string;
  name: string;
  /** One of these options, in plain words, for example "focused attack". */
  noun: string;
  page: number;
  help: string;
  count: (level: number) => number;
  options: Option[];
}

export interface Resource {
  id: string;
  name: string;
  text: string;
  max: Num;
  reset: Reset;
  /** This tracker is empty after a rest and fills up in play. */
  start?: 'empty';
}

export interface Column {
  name: string;
  value: (level: number) => string;
  text: string;
}

export interface Casting {
  ability: Ability;
  /** The id of a choice that lets the player use another ability. */
  pick?: string;
  progress: 'full' | 'half' | 'pact';
  list: string;
  page: number;
  cantrips?: (level: number) => number;
  /** Spells known (fixed number). */
  known?: (level: number) => number;
  /** Spells prepared each day. */
  prepared?: (c: Ctx) => number;
  preparedText?: string;
  /** slots[level][spellLevel - 1] */
  slots: (level: number) => number[];
  style: string;
}

export interface Subclass {
  id: string;
  name: string;
  page: number;
  blurb: string;
  features: Feature[];
  spells?: Record<number, string[]>;
  choices?: Choice[];
  resources?: Resource[];
  casting?: Partial<Casting>;
  /** Replaces a resource of the class that has the same id. */
}

export interface ClassDef {
  id: string;
  name: string;
  page: number;
  hitDie: number;
  maxLevel: number;
  prestige?: boolean;
  blurb: string;
  playstyle: string;
  /** Best ability first. Used by the "suggested scores" button. */
  quick: Ability[];
  saves: Ability[];
  armor: string[];
  weapons: string[];
  tools: string[];
  skills: { choose: number; from: string[] };
  requires: { any?: Partial<Record<Ability, number>>; all?: Partial<Record<Ability, number>>; text: string };
  multiProfs: string[];
  equipment: string[];
  /** Item ids for the "starting kit" button. */
  kit: string[];
  subclassLevel: number;
  subclassWord: string;
  casting?: Casting;
  resources: Resource[];
  columns: Column[];
  choices: Choice[];
  features: Feature[];
  asi: number[];
  subclasses: Subclass[];
}
