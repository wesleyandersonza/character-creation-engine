import type { Ability } from './types';
import { ABILITIES } from './types';
import { CLASSES, getClass } from './classes';
import { OLD_SUBRACES, RACES, getRace } from './races';
import { BACKGROUNDS, OLD_BACKGROUNDS } from './backgrounds';
import { SKILLS } from './skills';
import { ARMOR, GEAR, WEAPONS } from './equipment';
import { STATBLOCKS, type NpcAction, type NpcTrait, type Statblock } from './creatures';

export interface ClassEntry { id: string; sub?: string; level: number }
export interface AsiPick { kind: 'asi' | 'feat'; a?: Ability; b?: Ability; feat?: string; featAbility?: Ability }
export interface Item {
  uid: string;
  /** Id of a weapon, armour or gear entry. Empty for the player's own items. */
  ref?: string;
  kind: 'weapon' | 'armor' | 'gear';
  name: string; qty: number; weight: number; note: string;
  /** Held or worn, so that it counts for attacks and Armour Class. */
  on: boolean;
  /** Magic bonus, for example 1 for a +1 weapon. */
  bonus: number;
  dice?: string; type?: string; ability?: Ability; ranged?: boolean;
}
export interface SpellPick { id: string; cls: string; prepared: boolean }
export interface CustomSpell { uid: string; name: string; level: number; text: string }
export interface Coins { cp: number; sp: number; ep: number; gp: number; pp: number }
export type StoryKey = 'trait' | 'ideal' | 'bond' | 'flaw' | 'backstory' | 'appearance' | 'allies' | 'treasure' | 'notes' | 'age' | 'height' | 'weight' | 'eyes' | 'skin' | 'hair';
export const STORY_KEYS: StoryKey[] = ['trait', 'ideal', 'bond', 'flaw', 'backstory', 'appearance', 'allies', 'treasure', 'notes', 'age', 'height', 'weight', 'eyes', 'skin', 'hair'];
export type BonusKey = 'ac' | 'init' | 'speed' | 'saves' | 'hit' | 'damage' | 'dc';
export const BONUS_KEYS: BonusKey[] = ['ac', 'init', 'speed', 'saves', 'hit', 'damage', 'dc'];

export interface Character {
  v: 1; kind: 'hero'; id: string; updated: number; backedUp: number;
  name: string; player: string; portrait?: string;
  race: string; subrace?: string; raceBonus: (Ability | '')[]; raceSkills: string[];
  background: string; backgroundSkills: string[]; alignment: string; faction: string; xp: number;
  classes: ClassEntry[];
  /** "array": the numbers of this one-shot. "manual": the player keeps other numbers. */
  method: 'array' | 'manual'; base: Record<Ability, number>;
  asi: Record<string, AsiPick>;
  classSkills: string[]; expertise: string[]; skillSet: Record<string, 0 | 1 | 2>; saveSet: Partial<Record<Ability, boolean>>;
  choices: Record<string, string[]>;
  spells: SpellPick[]; customSpells: CustomSpell[];
  overrides: Record<string, number>; bonus: Partial<Record<BonusKey, number>>;
  hp: number | null; tempHp: number; hitDiceUsed: Record<string, number>; death: { ok: number; fail: number };
  used: Record<string, number>; slotsUsed: number[]; pactUsed: number; manaUsed: number;
  concentration: string; conditions: string[]; exhaustion: number; inspired: boolean;
  items: Item[]; coins: Coins;
  extraProfs: string; extraLanguages: string; extraFeatures: string;
  story: Record<StoryKey, string>;
  useMana: boolean; useHeroPoints: boolean;
}

export interface Npc extends Statblock {
  v: 1; kind: 'npc'; id: string; updated: number; backedUp: number;
  hpNow: number; tempHp: number; conditions: string[]; notes: string; style: string; portrait?: string;
}
export type Entry = Character | Npc;

export const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`);
/**
 * The starting scores of this one-shot. The Game Master gives every player the same six numbers, and each player places them on the six abilities.
 * To use other numbers in another game, change this line. Write them from the highest to the lowest. The usual numbers in the 5th edition rules are 15, 14, 13, 12, 10 and 8.
 */
export const PRESET = [18, 16, 14, 12, 10, 8];
/** The numbers as text: "18, 16, 14, 12, 10 and 8". */
export const PRESET_TEXT = `${PRESET.slice(0, -1).join(', ')} and ${PRESET.at(-1)}`;
/** Whether a character has exactly these numbers, in any order. */
export const usesPreset = (b: Record<Ability, number>) => ABILITIES.map((a) => b[a]).sort((x, y) => y - x).join() === PRESET.join();

export function itemFrom(ref: string, on = false): Item {
  const weapon = WEAPONS.find((x) => x.id === ref);
  const armor = ARMOR.find((x) => x.id === ref);
  const gear = GEAR.find((x) => x.id === ref);
  const x = weapon ?? armor ?? gear;
  return {
    uid: uid(), ref: x ? ref : undefined, kind: weapon ? 'weapon' : armor ? 'armor' : 'gear',
    name: x?.name ?? ref, qty: 1, weight: x?.weight ?? 0, note: '', on, bonus: 0,
  };
}
/** Adds an item, or raises the number of an item that is already in the list. */
export function addItem(items: Item[], item: Item): Item[] {
  const same = item.kind !== 'armor' && items.find((i) => i.ref && i.ref === item.ref && !i.note && i.bonus === item.bonus);
  return same ? items.map((i) => (i === same ? { ...i, qty: i.qty + item.qty } : i)) : [...items, item];
}

const blankStory = () => Object.fromEntries(STORY_KEYS.map((k) => [k, ''])) as Record<StoryKey, string>;

export function blankCharacter(): Character {
  return {
    v: 1, kind: 'hero', id: uid(), updated: Date.now(), backedUp: 0,
    name: '', player: '', race: 'human', raceBonus: [], raceSkills: [], background: 'custom', backgroundSkills: [],
    alignment: '', faction: 'Alliance', xp: 0,
    classes: [{ id: 'warrior', level: 1 }], method: 'array',
    base: { str: PRESET[0], dex: PRESET[2], con: PRESET[1], int: PRESET[5], wis: PRESET[3], cha: PRESET[4] },
    asi: {}, classSkills: [], expertise: [], skillSet: {}, saveSet: {}, choices: {}, spells: [], customSpells: [],
    overrides: {}, bonus: {}, hp: null, tempHp: 0, hitDiceUsed: {}, death: { ok: 0, fail: 0 }, used: {},
    slotsUsed: [], pactUsed: 0, manaUsed: 0, concentration: '', conditions: [], exhaustion: 0, inspired: false,
    items: [], coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }, extraProfs: '', extraLanguages: '', extraFeatures: '',
    story: blankStory(), useMana: false, useHeroPoints: false,
  };
}
export function blankNpc(from?: Statblock): Npc {
  const s: Statblock = from ?? {
    name: '', role: '', group: '', source: '', size: 'Medium', type: 'Humanoid', faction: '', ac: 12, hp: 11, hpDice: '2d8+2', speed: '30 ft',
    scores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, saves: {}, skills: {}, senses: '', languages: 'Common', cr: '1/8',
    resist: '', immune: '', vulnerable: '', traits: [], actions: [],
  };
  return { ...structuredClone(s), v: 1, kind: 'npc', id: uid(), updated: Date.now(), backedUp: 0, hpNow: s.hp, tempHp: 0, conditions: [], notes: '', style: '' };
}

// ---- Reading files that may be old, damaged or edited by hand ----
type Raw = Record<string, unknown>;
const obj = (x: unknown): Raw => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Raw) : {});
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const str = (x: unknown, max = 20000) => (typeof x === 'string' ? x.slice(0, max) : '');
const num = (x: unknown, d = 0, lo = -9999, hi = 9999999) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x * 100) / 100)) : d);
const int = (x: unknown, d = 0, lo = -9999, hi = 9999999) => Math.round(num(x, d, lo, hi));
const strs = (x: unknown, max = 60) => arr(x).filter((s): s is string => typeof s === 'string').slice(0, 200).map((s) => s.slice(0, max));
const one = <T extends string>(x: unknown, list: readonly T[], d: T): T => (list.includes(x as T) ? (x as T) : d);
const ability = (x: unknown): Ability | '' => (ABILITIES.includes(x as Ability) ? (x as Ability) : '');
const map = <T>(x: unknown, fn: (v: unknown) => T): Record<string, T> =>
  Object.fromEntries(Object.entries(obj(x)).filter(([k]) => k !== '__proto__').slice(0, 300).map(([k, v]) => [k.slice(0, 80), fn(v)]));
const picture = (x: unknown) => (typeof x === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 1_500_000 ? x : undefined);
const DICE = /^\d{0,2}d\d{1,3}([+-]\d{1,3})?$|^\d{1,3}$/;
const dice = (x: unknown) => { const s = str(x, 12).replace(/\s+/g, ''); return DICE.test(s) ? s : ''; };
const scores = (x: unknown, d = 10) => Object.fromEntries(ABILITIES.map((a) => [a, int(obj(x)[a], d, 1, 30)])) as Record<Ability, number>;
const skillIds = SKILLS.map((s) => s.id);
const skills = (x: unknown) => strs(x).filter((s) => skillIds.includes(s));

function readCharacter(r: Raw): Character {
  const b = blankCharacter();
  const race = RACES.some((x) => x.id === r.race) ? (r.race as string) : b.race;
  const classes = arr(r.classes).map(obj).filter((c) => CLASSES.some((x) => x.id === c.id)).slice(0, 6).map((c) => {
    const def = getClass(c.id as string);
    return { id: def.id, sub: def.subclasses.some((s) => s.id === c.sub) ? (c.sub as string) : undefined, level: int(c.level, 1, 1, def.maxLevel) };
  }).filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
  const story = obj(r.story);
  const death = obj(r.death), coins = obj(r.coins);
  return {
    ...b,
    id: str(r.id, 80) || b.id, updated: int(r.updated, b.updated, 0, 1e14), backedUp: int(r.backedUp, 0, 0, 1e14),
    name: str(r.name, 120), player: str(r.player, 120), portrait: picture(r.portrait),
    race, subrace: getRace(race).subraces.find((s) => s.id === (OLD_SUBRACES[r.subrace as string] ?? r.subrace))?.id,
    raceBonus: arr(r.raceBonus).slice(0, 4).map(ability), raceSkills: skills(r.raceSkills),
    background: BACKGROUNDS.some((x) => x.id === r.background) ? (r.background as string) : OLD_BACKGROUNDS[r.background as string] ?? 'custom', backgroundSkills: skills(r.backgroundSkills),
    alignment: str(r.alignment, 60), faction: str(r.faction, 60) || b.faction, xp: int(r.xp, 0, 0),
    classes: classes.length ? classes : b.classes,
    method: one(r.method === 'buy' ? 'array' : r.method, ['array', 'manual'] as const, 'manual'), base: scores(r.base),
    asi: map(r.asi, (v) => {
      const p = obj(v);
      return { kind: one(p.kind, ['asi', 'feat'] as const, 'asi'), a: ability(p.a) || undefined, b: ability(p.b) || undefined, feat: str(p.feat, 60) || undefined, featAbility: ability(p.featAbility) || undefined };
    }),
    classSkills: skills(r.classSkills), expertise: skills(r.expertise),
    skillSet: Object.fromEntries(Object.entries(obj(r.skillSet)).filter(([k, v]) => skillIds.includes(k) && [0, 1, 2].includes(v as number))) as Record<string, 0 | 1 | 2>,
    saveSet: Object.fromEntries(Object.entries(obj(r.saveSet)).filter(([k, v]) => ability(k) && typeof v === 'boolean')),
    choices: map(r.choices, (v) => strs(v, 80)),
    spells: arr(r.spells).map(obj).filter((s) => str(s.id)).slice(0, 400).map((s) => ({ id: str(s.id, 80), cls: str(s.cls, 40), prepared: s.prepared === true })),
    customSpells: arr(r.customSpells).map(obj).slice(0, 100).map((s) => ({ uid: str(s.uid, 80) || uid(), name: str(s.name, 120), level: int(s.level, 0, 0, 9), text: str(s.text, 4000) })),
    overrides: map(r.overrides, (v) => int(v, 0)), bonus: Object.fromEntries(BONUS_KEYS.map((k) => [k, int(obj(r.bonus)[k], 0, -50, 200)] as const).filter(([, v]) => v)),
    hp: typeof r.hp === 'number' ? int(r.hp, 0, 0) : null, tempHp: int(r.tempHp, 0, 0), hitDiceUsed: map(r.hitDiceUsed, (v) => int(v, 0, 0, 20)),
    death: { ok: int(death.ok, 0, 0, 3), fail: int(death.fail, 0, 0, 3) },
    used: map(r.used, (v) => int(v, 0, 0)), slotsUsed: arr(r.slotsUsed).slice(0, 9).map((v) => int(v, 0, 0, 20)), pactUsed: int(r.pactUsed, 0, 0, 10), manaUsed: int(r.manaUsed, 0, 0, 200),
    concentration: str(r.concentration, 120), conditions: strs(r.conditions, 30), exhaustion: int(r.exhaustion, 0, 0, 6), inspired: r.inspired === true,
    items: arr(r.items).map(obj).slice(0, 300).map((i) => ({
      uid: str(i.uid, 80) || uid(), ref: str(i.ref, 60) || undefined, kind: one(i.kind, ['weapon', 'armor', 'gear'] as const, 'gear'),
      name: str(i.name, 160), qty: int(i.qty, 1, 0, 99999), weight: num(i.weight, 0, 0, 9999), note: str(i.note, 1000), on: i.on === true, bonus: int(i.bonus, 0, -10, 10),
      dice: dice(i.dice) || undefined, type: str(i.type, 30) || undefined, ability: ability(i.ability) || undefined, ranged: i.ranged === true || undefined,
    })),
    coins: { cp: int(coins.cp, 0, 0), sp: int(coins.sp, 0, 0), ep: int(coins.ep, 0, 0), gp: int(coins.gp, 0, 0), pp: int(coins.pp, 0, 0) },
    extraProfs: str(r.extraProfs), extraLanguages: str(r.extraLanguages), extraFeatures: str(r.extraFeatures),
    story: Object.fromEntries(STORY_KEYS.map((k) => [k, str(story[k])])) as Record<StoryKey, string>,
    useMana: r.useMana === true, useHeroPoints: r.useHeroPoints === true,
  };
}
function readNpc(r: Raw): Npc {
  const b = blankNpc();
  const text = (k: keyof Npc, max = 400) => str(r[k as string], max);
  return {
    ...b, id: text('id', 80) || b.id, updated: int(r.updated, b.updated, 0, 1e14), backedUp: int(r.backedUp, 0, 0, 1e14),
    name: text('name', 120), role: text('role'), group: text('group', 40), source: text('source'), size: text('size', 30) || b.size, type: text('type', 60) || b.type, faction: text('faction', 60),
    ac: int(r.ac, b.ac, 0, 99), hp: int(r.hp, b.hp, 1, 9999), hpDice: text('hpDice', 20), hpNow: int(r.hpNow, int(r.hp, b.hp, 1, 9999), 0, 9999), tempHp: int(r.tempHp, 0, 0, 9999),
    speed: text('speed', 120), scores: scores(r.scores), cr: text('cr', 10), page: int(r.page, 0, 0, 999) || undefined, senses: text('senses'), languages: text('languages'),
    saves: Object.fromEntries(Object.entries(obj(r.saves)).filter(([k, v]) => ability(k) && typeof v === 'number').map(([k, v]) => [k, int(v, 0, -20, 40)])),
    skills: Object.fromEntries(Object.entries(obj(r.skills)).filter(([k, v]) => skillIds.includes(k) && typeof v === 'number').map(([k, v]) => [k, int(v, 0, -20, 40)])),
    resist: text('resist'), immune: text('immune'), vulnerable: text('vulnerable'),
    traits: arr(r.traits).map(obj).slice(0, 40).map((t): NpcTrait => ({ name: str(t.name, 120), text: str(t.text, 4000) })),
    actions: arr(r.actions).map(obj).slice(0, 40).map((a): NpcAction => ({
      name: str(a.name, 120), kind: one(a.kind, ['action', 'bonus', 'reaction', 'special'] as const, 'action'), text: str(a.text, 4000),
      hit: typeof a.hit === 'number' ? int(a.hit, 0, -20, 40) : undefined, dice: dice(a.dice) || undefined, type: str(a.type, 30) || undefined,
    })),
    conditions: strs(r.conditions, 30), notes: str(r.notes), style: str(r.style, 60), portrait: picture(r.portrait),
  };
}
/** Turns any object into a safe character or NPC, or returns null when it is neither. */
export function readEntry(x: unknown): Entry | null {
  const r = obj(x);
  if (r.kind === 'hero' && Array.isArray(r.classes)) return readCharacter(r);
  if (r.kind === 'npc') return readNpc(r);
  return null;
}
export const npcTemplates = STATBLOCKS;
