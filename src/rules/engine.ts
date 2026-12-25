import type { Ability, Casting, Choice, Ctx, Feature, Fx, Kind, Num, Option, Reset } from './types';
import { ABILITIES } from './types';
import { getClass, getSubclass } from './classes';
import { getRace, getSubrace, LANGUAGES, raisesOf } from './races';
import { getBackground } from './backgrounds';
import { getFeat } from './feats';
import { ABILITY_NAMES, SKILLS, skillName } from './skills';
import { armorProficient, getArmor, getWeapon, weaponAbility, weaponProficient, type Weapon } from './equipment';
import { fullSlots, steps } from './helpers';
import { FORMS } from './creatures';
import type { Character, Item } from './character';

export interface Part { label: string; value: number }
export interface Stat { key: string; value: number; worked: number; parts: Part[]; changed: boolean; note?: string }
export interface FeatureRow {
  key: string; name: string; text: string; kind: Kind; page?: number; source: string; level: number;
  uses?: { max: number; used: number; reset: Reset; pool: boolean };
  /** What the feature costs, and the tracker that pays for it. */
  cost?: { text: string; key?: string; amount: number; open: boolean };
}
export interface ResourceRow { key: string; name: string; text: string; max: number; used: number; reset: Reset; source: string; start?: 'empty' }
export interface AttackRow {
  key: string; name: string; hit: number; hitParts: Part[]; dice: string; type: string; two?: string; range: string;
  props: string[]; note?: string; proficient: boolean; from: string;
}
export interface Caster {
  cls: string; name: string; ability: Ability; dc: Stat; attack: Stat; casting: Casting; level: number;
  cantrips: number; known?: number; prepared?: number; maxLevel: number; extra: string[];
}
export interface Derived {
  level: number; prof: number; scores: Record<Ability, Stat>; mod: Record<Ability, number>;
  saves: Record<Ability, Stat & { proficient: boolean }>;
  skills: Record<string, Stat & { rank: 0 | 1 | 2; auto: 0 | 1 | 2 }>;
  passive: Stat; init: Stat; speed: Stat; ac: Stat; hpMax: Stat; hp: number;
  hitDice: { cls: string; die: number; total: number; used: number }[];
  attacksPerAction: number; attacks: AttackRow[];
  casters: Caster[]; slots: number[]; pact: { count: number; level: number }; mana: number;
  granted: { spell: string; from: string }[];
  resources: ResourceRow[]; features: FeatureRow[]; columns: { name: string; value: string; text: string; source: string }[];
  profs: { armor: string[]; weapons: string[]; tools: string[] };
  languages: string[]; senses: string[]; resist: string[]; adv: string[];
  choices: { cls: string; clsName: string; choice: Choice; count: number; picked: string[] }[];
  asiLevels: { key: string; cls: string; name: string; level: number }[];
  forms: { id: string; name: string; page: number; ac: number; speed: string; text: string; size: string; dc: number; attacks: { name: string; hit: number; dice: string; type: string }[] }[];
  weight: number; capacity: number; warnings: string[];
  /** Points of a bonus or an improvement that do nothing, because the score is already 20. */
  lost: string[];
}

export const modOf = (score: number) => Math.floor((score - 10) / 2);
export const profOf = (level: number) => 2 + Math.floor((Math.max(1, level) - 1) / 4);
export const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const join = (dice: string, n: number) => (n ? `${dice}${n > 0 ? '+' : ''}${n}` : dice);

const PACT_COUNT = steps({ 1: 1, 2: 2, 7: 3, 12: 4, 17: 5 });
const PACT_LEVEL = steps({ 1: 1, 3: 2, 5: 3, 7: 4, 9: 5 });
export const MANA_COST = [0, 1, 3, 5, 7, 9, 11, 13, 15, 17];
const MANA_FULL = [0, 3, 6, 9, 12, 16, 20, 24, 28, 33, 38, 43, 48, 54, 60, 66, 72, 79, 86, 93, 100];
const MANA_HALF = [0, 0, 2, 3, 4, 5, 7, 9, 11, 13, 15, 18, 21, 24, 27, 30, 34, 38, 42, 46, 50];
const MANA_CLASSES = ['druid', 'mage', 'paladin', 'priest', 'shaman'];

const totalLevel = (c: Character) => c.classes.reduce((n, x) => n + x.level, 0);
const sum = (parts: Part[]) => parts.reduce((n, p) => n + p.value, 0);

interface Source { name: string; level: number; fx: Fx }

/** The line in the sum of an ability score that shows how much was lost, because a score cannot go above 20. */
export const LIMIT = 'The limit is 20';

/** Works out every number on the sheet from the choices that the player made. */
export function derive(c: Character): Derived {
  const level = totalLevel(c);
  const prof = profOf(level);
  const race = getRace(c.race), sub = getSubrace(getRace(c.race), c.subrace);
  const bg = getBackground(c.background);
  const warnings: string[] = [];
  const stat = (key: string, parts: Part[], note?: string): Stat => {
    const worked = sum(parts);
    const changed = c.overrides[key] !== undefined;
    return { key, worked, parts: parts.filter((p, i) => p.value !== 0 || i === 0), value: changed ? c.overrides[key] : worked, changed, note };
  };

  // ---- Features that this character has, in one list ----
  const sources: Source[] = [];
  const rawFeatures: { f: Feature; source: string; level: number; prefix: string }[] = [];
  const add = (f: Feature, source: string, lvl: number, prefix: string) => {
    rawFeatures.push({ f, source, level: lvl, prefix });
    if (f.fx) sources.push({ name: f.name, level: lvl, fx: f.fx });
  };
  for (const t of race.traits) if (level >= t.level) add(t, race.name, level, 'race');
  if (sub) for (const t of sub.traits) if (level >= t.level) add(t, sub.name, level, 'race');
  const choices: Derived['choices'] = [];
  const optionRows: { o: Option; choice: Choice; source: string; level: number; prefix: string }[] = [];
  for (const e of c.classes) {
    const def = getClass(e.id), path = getSubclass(e.id, e.sub);
    for (const f of def.features) if (e.level >= f.level) add(f, def.name, e.level, def.id);
    if (path) for (const f of path.features) if (e.level >= f.level) add(f, path.name, e.level, def.id);
    for (const raw of [...def.choices, ...(path?.choices ?? [])]) {
      const choice = { ...raw, options: raw.options.filter((o) => !o.only || o.only.includes(e.sub ?? '')) };
      const count = choice.count(e.level);
      if (!count) continue;
      const picked = (c.choices[choice.id] ?? []).filter((n) => choice.options.some((o) => o.name === n));
      choices.push({ cls: def.id, clsName: path && !def.choices.includes(raw) ? path.name : def.name, choice, count, picked });
      for (const n of picked) {
        const o = choice.options.find((x) => x.name === n)!;
        optionRows.push({ o, choice, source: choice.name, level: e.level, prefix: def.id });
        if (o.fx) sources.push({ name: o.name, level: e.level, fx: o.fx });
      }
    }
    if (e.level >= def.subclassLevel && !path) warnings.push(`Choose a ${def.subclassWord.toLowerCase()} for your ${def.name.toLowerCase()} levels.`);
  }
  const asiLevels = c.classes.flatMap((e) => getClass(e.id).asi.filter((l) => e.level >= l).map((l) => ({ key: `${e.id}:${l}`, cls: e.id, name: getClass(e.id).name, level: l })));
  const picks = asiLevels.map((a) => ({ ...a, pick: c.asi[a.key] }));
  for (const p of picks) {
    const feat = p.pick?.kind === 'feat' && p.pick.feat ? getFeat(p.pick.feat) : undefined;
    if (feat) { rawFeatures.push({ f: { level: p.level, name: feat.name, kind: 'passive', text: feat.text, page: feat.page ?? 0 }, source: 'Feat', level, prefix: 'feat' }); if (feat.fx) sources.push({ name: feat.name, level, fx: feat.fx }); }
  }

  // ---- Ability scores ----
  const scores = {} as Record<Ability, Stat>, lost: string[] = [];
  const raises = raisesOf(race, sub);
  for (const a of ABILITIES) {
    const parts: Part[] = [{ label: 'Starting score', value: c.base[a] }];
    if (race.ability[a]) parts.push({ label: race.name, value: race.ability[a]! });
    if (sub?.ability[a]) parts.push({ label: sub.name, value: sub.ability[a]! });
    const chosen = raises.reduce((t, r, i) => t + (c.raceBonus[i] === a && (!r.from || r.from.includes(a)) ? r.add : 0), 0);
    if (chosen) parts.push({ label: `${race.name} (your choice)`, value: chosen });
    for (const { pick, name, level: l } of picks) {
      if (!pick) continue;
      const v = pick.kind === 'asi' ? (pick.a === a ? 1 : 0) + (pick.b === a ? 1 : 0) : pick.featAbility === a && getFeat(pick.feat ?? '')?.ability?.includes(a) ? 1 : 0;
      if (v) parts.push({ label: pick.kind === 'asi' ? `${name} level ${l}` : getFeat(pick.feat ?? '')!.name, value: v });
    }
    // Improvements cannot take a score above 20.
    const over = sum(parts) - 20;
    if (over > 0 && c.base[a] <= 20) { parts.push({ label: LIMIT, value: -over }); lost.push(`${ABILITY_NAMES[a]} cannot go above 20, so ${over === 1 ? '1 point is' : `${over} points are`} lost.`); }
    for (const s of sources) if (s.fx.ability?.[a]) parts.push({ label: s.name, value: s.fx.ability[a]! });
    scores[a] = stat(`score:${a}`, parts);
  }
  const mod = Object.fromEntries(ABILITIES.map((a) => [a, modOf(scores[a].value)])) as Record<Ability, number>;
  const ctx = (l: number): Ctx => ({ level: l, total: level, prof, mod });
  const n = (v: Num | undefined, l: number) => (typeof v === 'function' ? v(ctx(l)) : v ?? 0);
  const gather = <T>(get: (f: Fx) => T[] | undefined): T[] => [...new Set(sources.flatMap((s) => get(s.fx) ?? []))];

  // ---- What the character is wearing ----
  const worn = c.items.filter((i) => i.on && i.kind === 'armor');
  const armorItem = worn.find((i) => { const a = getArmor(i.ref ?? ''); return a && a.type !== 'Shield'; });
  const shieldItem = worn.find((i) => getArmor(i.ref ?? '')?.type === 'Shield');
  const armor = armorItem && getArmor(armorItem.ref!), shield = shieldItem && getArmor(shieldItem.ref!);

  // ---- Proficiencies ----
  const first = getClass(c.classes[0].id);
  const armorProfs = new Set(first.armor), weaponProfs = new Set(first.weapons), tools = new Set([...first.tools, ...bg.tools]);
  for (const e of c.classes.slice(1)) for (const p of getClass(e.id).multiProfs) {
    if (/armour|shield/i.test(p)) armorProfs.add(p); else if (/weapon|sword|bow|glaive|firearm/i.test(p)) weaponProfs.add(p); else tools.add(p);
  }
  for (const p of gather((f) => f.profs)) {
    if (/armour|shield/i.test(p)) armorProfs.add(p);
    else if (/weapon|sword|bow|axe|hammer|glaive|spear|mace|firearm|totem|warblade/i.test(p)) weaponProfs.add(p); else tools.add(p);
  }
  const extra = c.extraProfs.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
  const armorList = [...armorProfs, ...extra], weaponList = [...weaponProfs, ...extra];

  // ---- Skills and saves ----
  const auto = new Map<string, { rank: 1 | 2; from: string }>();
  const mark = (id: string, from: string, rank: 1 | 2 = 1) => { if (rank > (auto.get(id)?.rank ?? 0)) auto.set(id, { rank, from }); };
  c.classSkills.forEach((s) => mark(s, first.name));
  c.raceSkills.forEach((s) => mark(s, race.name));
  (bg.id === 'custom' ? c.backgroundSkills : bg.skills).forEach((s) => mark(s, bg.name));
  for (const s of sources) { s.fx.skills?.forEach((k) => mark(k, s.name)); s.fx.expertise?.forEach((k) => mark(k, s.name, 2)); }
  const skills = {} as Derived['skills'];
  for (const s of SKILLS) {
    const a = auto.get(s.id)?.rank ?? 0;
    const rank = c.skillSet[s.id] ?? a;
    const parts = [{ label: ABILITY_NAMES[s.ability], value: mod[s.ability] }];
    if (rank) parts.push({ label: rank === 2 ? 'Proficiency bonus, counted twice' : 'Proficiency bonus', value: prof * rank });
    skills[s.id] = { ...stat(`skill:${s.id}`, parts, auto.get(s.id) ? `From ${auto.get(s.id)!.from}` : undefined), rank, auto: a as 0 | 1 | 2 };
  }
  const saveProfs = new Set(first.saves);
  for (const s of sources) { s.fx.saves?.forEach((a) => saveProfs.add(a)); s.fx.dropSaves?.forEach((a) => saveProfs.delete(a)); }
  const allSaves = sources.filter((s) => s.fx.allSaves).map((s) => ({ label: s.name, value: n(s.fx.allSaves, s.level) }));
  const saves = Object.fromEntries(ABILITIES.map((a) => {
    const proficient = c.saveSet[a] ?? saveProfs.has(a);
    const parts = [{ label: ABILITY_NAMES[a], value: mod[a] }];
    if (proficient) parts.push({ label: 'Proficiency bonus', value: prof });
    return [a, { ...stat(`save:${a}`, [...parts, ...allSaves, { label: 'Your bonus', value: c.bonus.saves ?? 0 }]), proficient }];
  })) as Derived['saves'];
  const perception = skills.perception;
  const passive = stat('passive', [{ label: 'Everyone starts with', value: 10 }, { label: 'Perception', value: perception.value }]);
  const init = stat('init', [{ label: 'Dexterity', value: mod.dex }, ...sources.filter((s) => s.fx.init).map((s) => ({ label: s.name, value: n(s.fx.init, s.level) })), { label: 'Your bonus', value: c.bonus.init ?? 0 }]);

  // ---- Speed ----
  const setSpeed = Math.max(0, ...sources.map((s) => s.fx.setSpeed ?? 0));
  const speedParts: Part[] = [{ label: race.name, value: Math.max(race.speed, setSpeed) }];
  for (const s of sources) {
    if (s.fx.speed) speedParts.push({ label: s.name, value: n(s.fx.speed, s.level) });
    if (s.fx.speedNoArmor && !armor && !shield) speedParts.push({ label: s.name, value: n(s.fx.speedNoArmor, s.level) });
  }
  if (armor?.str && scores.str.value < armor.str && !race.steady) {
    speedParts.push({ label: `${armor.name} needs Strength ${armor.str}`, value: -10 });
    warnings.push(`${armor.name} needs Strength ${armor.str}. Your speed is 10 feet lower while you wear it.`);
  }
  const speed = stat('speed', [...speedParts, { label: 'Your bonus', value: c.bonus.speed ?? 0 }]);

  // ---- Armour Class: work out every way and use the best ----
  const shieldParts: Part[] = shield ? [{ label: shieldItem!.name, value: shield.base + shieldItem!.bonus }] : [];
  const swap = sources.map((s) => s.fx.acFrom).find((a) => a && mod[a] > mod.dex);
  const dexKey: Ability = shield?.id === 'tower-shield' ? 'str' : armor && swap ? swap : 'dex';
  const ways: { parts: Part[]; note: string }[] = [];
  if (armor) {
    const body: Part[] = [{ label: armorItem!.name, value: armor.base + armorItem!.bonus }];
    if (armor.maxDex) body.push({ label: `${ABILITY_NAMES[dexKey]}${armor.maxDex < 9 ? ` (no more than +${armor.maxDex})` : ''}`, value: Math.min(armor.maxDex, mod[dexKey]) });
    if (optionRows.some((r) => r.o.name === 'Defense')) body.push({ label: 'Defense fighting style', value: 1 });
    for (const s of sources) if (s.fx.armorAC) body.push({ label: s.name, value: s.fx.armorAC });
    ways.push({ parts: [...body, ...shieldParts], note: `You wear ${armorItem!.name.toLowerCase()}.` });
    if (!armorProficient(armor, armorList)) warnings.push(`You are not proficient with ${armor.name.toLowerCase()}. You have disadvantage on Strength and Dexterity rolls and cannot cast spells while you wear it.`);
  } else {
    ways.push({ parts: [{ label: 'No armour', value: 10 }, { label: ABILITY_NAMES[dexKey], value: mod[dexKey] }, ...shieldParts], note: 'You wear no armour.' });
    for (const s of sources) if (s.fx.unarmoredAC) {
      const u = s.fx.unarmoredAC;
      if (shield && !u.shield) continue;
      ways.push({ parts: [{ label: u.text, value: u.calc(ctx(s.level)) }, ...(u.shield ? shieldParts : [])], note: s.name });
    }
  }
  if (shield && !armorProficient(shield, armorList)) warnings.push('You are not proficient with shields. You have disadvantage on Strength and Dexterity rolls and cannot cast spells while you hold one.');
  if (worn.length > 2 || (armorItem && worn.filter((i) => getArmor(i.ref ?? '')?.type !== 'Shield').length > 1)) warnings.push('You can wear one suit of armour and hold one shield. The sheet uses the first of each.');
  const best = ways.reduce((a, b) => (sum(b.parts) > sum(a.parts) ? b : a));
  const customArmor = worn.filter((i) => !i.ref && i.bonus).map((i) => ({ label: i.name, value: i.bonus }));
  for (const s of sources) {
    if (s.fx.ac) customArmor.push({ label: s.name, value: n(s.fx.ac, s.level) });
    const plus = s.fx.acPlus?.filter((a) => a !== dexKey).sort((a, b) => mod[b] - mod[a])[0];
    if (plus && mod[plus] > 0) customArmor.push({ label: `${s.name} (${ABILITY_NAMES[plus]})`, value: mod[plus] });
  }
  const ac = stat('ac', [...best.parts, ...customArmor, { label: 'Your bonus', value: c.bonus.ac ?? 0 }], best.note);

  // ---- Hit points ----
  const hpParts: Part[] = [];
  c.classes.forEach((e, i) => {
    const die = getClass(e.id).hitDie, name = getClass(e.id).name;
    if (i === 0) hpParts.push({ label: `${name} level 1 (full d${die})`, value: die });
    const rest = e.level - (i === 0 ? 1 : 0);
    if (rest > 0) hpParts.push({ label: `${name}, ${rest} more level${rest > 1 ? 's' : ''} (${die / 2 + 1} each)`, value: rest * (die / 2 + 1) });
  });
  hpParts.push({ label: `Constitution (${signed(mod.con)} each level)`, value: mod.con * level });
  for (const s of sources) if (s.fx.hpPerLevel) hpParts.push({ label: s.name, value: s.fx.hpPerLevel * s.level });
  if (sum(hpParts) < level) hpParts.push({ label: 'You gain at least 1 each level', value: level - sum(hpParts) });
  const hpMax = stat('hpMax', hpParts);
  if (hpMax.value < 1) hpMax.value = 1;
  const hitDice = c.classes.map((e) => ({ cls: e.id, die: getClass(e.id).hitDie, total: e.level, used: Math.min(e.level, c.hitDiceUsed[e.id] ?? 0) }));

  // ---- Magic ----
  const casters: Caster[] = [];
  let full = 0, half = 0, pact = 0;
  const normal: { casting: Casting; level: number }[] = [], pacts: { casting: Casting; level: number }[] = [];
  let mana = 0;
  for (const e of c.classes) {
    const def = getClass(e.id), path = getSubclass(e.id, e.sub);
    if (!def.casting) continue;
    const casting: Casting = { ...def.casting, ...path?.casting };
    if (casting.pick) casting.ability = c.choices[casting.pick]?.includes('Charisma') ? 'cha' : casting.ability;
    const slots = casting.slots(e.level);
    if (casting.progress === 'pact') { pact += e.level; pacts.push({ casting, level: e.level }); }
    else {
      if (casting.progress === 'full') full += e.level; else half += e.level;
      normal.push({ casting, level: e.level });
      if (MANA_CLASSES.includes(e.id)) mana += (casting.progress === 'full' ? MANA_FULL : MANA_HALF)[e.level];
    }
    const cantrips = casting.cantrips?.(e.level) ?? 0;
    if (!slots.length && !cantrips) continue;
    const bonus = { label: 'Your bonus', value: c.bonus.dc ?? 0 }, gifts = sources.filter((s) => s.fx.dc).map((s) => ({ label: s.name, value: s.fx.dc! }));
    const extraSpells = path?.spells ? Object.entries(path.spells).filter(([l]) => e.level >= Number(l)).flatMap(([, s]) => s) : [];
    let maxLevel = slots.length;
    if (e.id === 'warlock' && e.level >= 11) maxLevel = Math.min(9, 6 + Math.floor((Math.min(17, e.level) - 11) / 2));
    casters.push({
      cls: e.id, name: def.name, ability: casting.ability, casting, level: e.level,
      dc: stat(`dc:${e.id}`, [{ label: 'Everyone starts with', value: 8 }, { label: 'Proficiency bonus', value: prof }, { label: ABILITY_NAMES[casting.ability], value: mod[casting.ability] }, ...gifts, bonus]),
      attack: stat(`spellhit:${e.id}`, [{ label: 'Proficiency bonus', value: prof }, { label: ABILITY_NAMES[casting.ability], value: mod[casting.ability] }, ...gifts, bonus]),
      cantrips, known: casting.known?.(e.level), prepared: slots.length ? casting.prepared?.(ctx(e.level)) : undefined, maxLevel, extra: extraSpells,
    });
  }
  const slots = normal.length === 0 ? [] : normal.length === 1 ? normal[0].casting.slots(normal[0].level) : fullSlots(full + Math.floor(half / 2));
  let pactInfo = { count: 0, level: 0 };
  if (pacts.length === 1) { const s = pacts[0].casting.slots(pacts[0].level); pactInfo = { count: s.at(-1) ?? 0, level: s.length }; }
  else if (pacts.length) pactInfo = { count: PACT_COUNT(pact), level: PACT_LEVEL(pact) };
  const granted = sources.flatMap((s) => (s.fx.spells ?? []).map((spell) => ({ spell, from: s.name })));

  // ---- Trackers and features ----
  const resources: ResourceRow[] = [];
  for (const e of c.classes) {
    const def = getClass(e.id), path = getSubclass(e.id, e.sub);
    const list = new Map([...def.resources, ...(path?.resources ?? [])].map((r) => [r.id, r]));
    for (const r of list.values()) {
      const max = Math.max(0, n(r.max, e.level));
      if (!max) continue;
      const key = `${def.id}:${r.id}`;
      const start = r.start === 'empty' ? max : 0;
      resources.push({ key, name: r.name, text: r.text, max, used: Math.min(max, c.used[key] ?? start), reset: r.reset, source: def.name, start: r.start });
    }
  }
  const features: FeatureRow[] = rawFeatures.map(({ f, source, level: l, prefix }) => {
    const key = `${prefix}:${f.name}`;
    const max = f.uses ? Math.max(0, n(f.uses.max, l)) : 0;
    return {
      key, name: f.name, text: f.text, kind: f.kind, page: f.page || undefined, source, level: f.level,
      uses: f.uses && max > 0 ? { max, used: Math.min(max, c.used[key] ?? 0), reset: f.uses.reset, pool: !!f.uses.pool } : undefined,
      cost: f.cost ? { text: f.cost, amount: 0, open: false } : undefined,
    };
  });
  for (const { o, choice, source, prefix, level: l } of optionRows) {
    const key = `${prefix}:${choice.id}:${o.name}`, max = o.uses ? Math.max(0, n(o.uses.max, l)) : 0;
    features.push({
      key, name: o.name, text: o.text, kind: o.kind ?? 'passive', page: choice.page, source, level: 0,
      uses: o.uses && max > 0 ? { max, used: Math.min(max, c.used[key] ?? 0), reset: o.uses.reset, pool: false } : undefined,
      cost: o.cost ? { text: o.cost, amount: 0, open: false } : undefined,
    });
  }
  features.push({ key: 'background', name: bg.feature.name, text: bg.feature.text, kind: 'passive', page: bg.page, source: bg.name, level: 0 });
  // Connect each cost to the tracker that pays for it.
  for (const f of features) {
    if (!f.cost) continue;
    const m = f.cost.text.match(/^(\d+)( or more| to \d+)? (.+?)( to .+)?$/);
    if (m) {
      const one = (w: string) => w.toLowerCase().replace(/dice$/, 'die').replace(/s$/, '');
      const r = resources.find((x) => one(x.name) === one(m[3])) ?? features.find((x) => x.uses && `use of ${x.name}`.toLowerCase() === m[3].toLowerCase());
      f.cost = { text: f.cost.text, key: r?.key, amount: Number(m[1]), open: !!m[2] };
    } else {
      const r = features.find((x) => x.uses && x.name === f.cost!.text);
      f.cost = { text: f.cost.text, key: r?.key, amount: 1, open: false };
    }
  }

  // ---- Attacks ----
  const monk = c.classes.find((e) => e.id === 'monk');
  const martial = monk && !shield && armor?.type !== 'Heavy' && armor?.type !== 'Medium' ? getClass('monk').columns[0].value(monk.level) : '';
  const bestMelee: Ability = mod.dex > mod.str ? 'dex' : 'str';
  const styles = new Set(optionRows.map((r) => r.o.name));
  const attackBonus = c.bonus.hit ?? 0, damageBonus = c.bonus.damage ?? 0;
  const attacks: AttackRow[] = [];
  const held = c.items.filter((i) => i.on && i.kind === 'weapon');
  const sides = (d: string) => Number(d.match(/^1d(\d+)$/)?.[1] ?? 0);
  const makeAttack = (item: Item, w?: Weapon) => {
    let a: Ability = item.ability ?? (w ? weaponAbility(w, mod) : item.ranged ? 'dex' : 'str');
    let dice = item.dice || w?.dice || '1d4';
    let two = w?.versatile;
    if (martial && w && !w.ranged && !item.ability && (w.id === 'shortsword' || (w.group === 'Simple' && !w.props.includes('Heavy') && !w.props.includes('Versatile') && !w.props.includes('Two-handed')))) {
      a = bestMelee; if (sides(martial) > sides(dice)) dice = martial; if (two && sides(martial) > sides(two)) two = martial;
    }
    const proficient = w ? weaponProficient(w, weaponList) : true;
    const hitParts: Part[] = [{ label: ABILITY_NAMES[a], value: mod[a] }];
    if (proficient) hitParts.push({ label: 'Proficiency bonus', value: prof });
    if (item.bonus) hitParts.push({ label: 'Magic weapon', value: item.bonus });
    if (styles.has('Archery') && (w ? /bow/i.test(w.name) && !/crossbow/i.test(w.name) : item.ranged)) hitParts.push({ label: 'Archery fighting style', value: 2 });
    if (attackBonus) hitParts.push({ label: 'Your bonus', value: attackBonus });
    const dueling = styles.has('Dueling') && !(w?.ranged || item.ranged) && !w?.props.includes('Two-handed') ? 2 : 0;
    const plus = mod[a] + item.bonus + damageBonus;
    const range = w?.range ? (w.ranged ? `${w.range[0]}/${w.range[1]} ft` : `${w.props.includes('Reach') ? 10 : 5} ft, or thrown ${w.range[0]}/${w.range[1]} ft`) : item.ranged ? 'Ranged' : `${w?.props.includes('Reach') ? 10 : 5} ft`;
    if (w && !proficient) warnings.push(`You are not proficient with the ${item.name.toLowerCase()}. You do not add your proficiency bonus when you attack with it.`);
    attacks.push({
      key: item.uid, name: item.bonus ? `${item.name} +${item.bonus}` : item.name, hit: sum(hitParts), hitParts, dice: w?.dice === '0' ? '' : join(dice, plus + dueling), two: two && join(two, plus),
      type: item.type || w?.type || 'Bludgeoning', range, props: w?.props ?? [], note: [w?.note, item.note, dueling ? 'The damage includes +2 from the Dueling fighting style. Subtract 2 if you hold a weapon in your other hand.' : '', w?.reload ? `Shots before you reload: ${w.reload}. Misfire: ${w.misfire}.` : ''].filter(Boolean).join(' ') || undefined, proficient, from: 'Weapon',
    });
  };
  for (const item of held) makeAttack(item, getWeapon(item.ref ?? ''));
  for (const na of race.attacks ?? []) {
    const parts = [{ label: ABILITY_NAMES[na.ability], value: mod[na.ability] }, { label: 'Proficiency bonus', value: prof }];
    attacks.push({ key: `race:${na.name}`, name: na.name, hit: sum(parts), hitParts: parts, dice: join(na.dice, mod[na.ability]), type: na.type, range: '5 ft', props: [], proficient: true, from: race.name });
  }
  const fist: Ability = martial ? bestMelee : 'str';
  const fistParts = [{ label: ABILITY_NAMES[fist], value: mod[fist] }, { label: 'Proficiency bonus', value: prof }];
  attacks.push({
    key: 'unarmed', name: 'Unarmed strike', hit: sum(fistParts), hitParts: fistParts, dice: martial ? join(martial, mod[fist]) : String(Math.max(0, 1 + mod.str)), type: 'Bludgeoning', range: '5 ft', props: [], proficient: true,
    from: martial ? 'Martial Arts' : 'Everyone', note: 'A punch, a kick or a headbutt. You always have this attack.',
  });

  // ---- Druid animal forms ----
  const druid = c.classes.find((e) => e.id === 'druid');
  const forms = !druid ? [] : FORMS.filter((f) => druid.level >= f.level).map((f) => ({
    id: f.id, name: f.name, page: f.page, size: f.size, speed: f.speed, text: f.text, ac: f.ac + f.plus.reduce((t, a) => t + mod[a], 0), dc: f.save ? 8 + prof + mod[f.save] : 0,
    attacks: f.attacks.map((a) => {
      const m = a.ability === 'best' ? Math.max(mod.str, mod.dex) : mod[a.ability];
      return { name: a.name, hit: m + (a.prof === 'hit' ? prof : 0), dice: join(a.dice, m + (a.prof === 'damage' ? 2 * prof : 0)), type: a.type };
    }),
  }));

  // ---- Advice that never stops the player ----
  warnings.push(...lost.map((t) => `${t} Choose “Edit” and then “Options” to use another ability.`));
  if (level > 20) warnings.push('A character has 20 levels at most.');
  if (c.classes.length > 1) for (const e of c.classes) {
    const def = getClass(e.id), q = def.requires;
    const ok = (!q.all || Object.entries(q.all).every(([a, v]) => scores[a as Ability].value >= v!)) && (!q.any || Object.entries(q.any).some(([a, v]) => scores[a as Ability].value >= v!));
    if (!ok) warnings.push(`A ${def.name.toLowerCase()} with more than one class usually needs ${q.text}.`);
  }
  for (const e of c.classes) if (getClass(e.id).prestige && level === e.level) warnings.push(`${getClass(e.id).name} is a hero class. Ask your GM before you choose it.`);
  if (c.exhaustion >= 1) warnings.push(['', 'You have disadvantage on ability checks.', 'Your speed is also halved.', 'You also have disadvantage on attacks and saves.', 'Your hit point maximum is also halved.', 'Your speed is also 0.', 'Six levels of exhaustion mean death.'].slice(1, c.exhaustion + 1).join(' ').replace(/^/, 'Exhaustion: '));
  if (armor?.stealth || shield?.stealth) warnings.push(`You have disadvantage on Stealth checks because of your ${(armor?.stealth ? armor : shield)!.name.toLowerCase()}.`);

  const weight = Math.round(c.items.reduce((t, i) => t + i.weight * i.qty, 0) * 10) / 10;
  const capacity = scores.str.value * 15;
  if (weight > capacity) warnings.push('You carry more than you can lift. Leave something behind.');
  const senses = gather((f) => f.senses);
  const farDark = senses.filter((s) => s.startsWith('Darkvision')).sort((a, b) => Number(b.match(/\d+/)) - Number(a.match(/\d+/)));

  return {
    level, prof, scores, mod, saves, skills, passive, init, speed, ac, hpMax, hp: Math.min(hpMax.value, c.hp ?? hpMax.value), hitDice,
    attacksPerAction: Math.max(1, ...sources.map((s) => s.fx.attacks ?? 1)), attacks, casters, slots, pact: pactInfo, mana, granted, resources, features,
    columns: c.classes.flatMap((e) => getClass(e.id).columns.map((x) => ({ name: x.name, value: x.value(e.level), text: x.text, source: getClass(e.id).name }))).filter((x) => x.value && x.value !== 'None'),
    profs: { armor: [...armorProfs], weapons: [...weaponProfs], tools: [...tools] },
    languages: [...new Set([...race.languages, ...(sub?.languages ?? []), ...gather((f) => f.languages), ...c.extraLanguages.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)])],
    senses: [...farDark.slice(0, 1), ...senses.filter((s) => !s.startsWith('Darkvision'))], resist: gather((f) => f.resist), adv: gather((f) => f.adv),
    choices, asiLevels, forms, weight, capacity, lost, warnings: [...new Set(warnings)],
  };
}

/** How many extra languages this character may choose. */
export const languageChoices = (c: Character) => getRace(c.race).extraLanguages + getBackground(c.background).languages;
export const allLanguages = LANGUAGES;
export const describeClasses = (c: Character) =>
  c.classes.map((e) => `${getSubclass(e.id, e.sub)?.name ? `${getSubclass(e.id, e.sub)!.name} ` : ''}${getClass(e.id).name} ${e.level}`).join(' / ');
export const describeRace = (c: Character) => {
  const r = getRace(c.race), s = getSubrace(getRace(c.race), c.subrace);
  return !s ? r.name : s.name.includes(r.name) ? s.name : `${s.name} ${r.name}`;
};
export { skillName };
