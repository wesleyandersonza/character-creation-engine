import type { Ability } from './types';
import { ABILITIES } from './types';
import { getClass, getSubclass } from './classes';
import { RACES, getRace, getSubrace } from './races';
import { BACKGROUNDS } from './backgrounds';
import { addItem, blankCharacter, itemFrom, STANDARD, uid, type Character, type Item } from './character';
import { derive } from './engine';
import { SKILLS } from './skills';
import { getSpell, SPELL_LISTS } from './spells';

/** Useful spells that a new player can understand quickly, best first. */
const GOOD: Record<string, string[]> = {
  druid: ['solar-wrath', 'produce-flame', 'guidance', 'shillelagh', 'healing-word', 'starfire', 'entangle', 'cure-wounds', 'faerie-fire', 'goodberry', 'cyclone', 'moonbeam', 'pass-without-trace', 'lesser-restoration', 'barkskin', 'starsurge', 'call-lightning', 'conjure-animals', 'dispel-magic', 'ice-storm', 'polymorph', 'freedom-of-movement', 'mass-cure-wounds', 'insect-plague', 'greater-restoration', 'starfall', 'heal', 'sunbeam', 'fire-storm', 'regenerate', 'sunburst', 'storm-of-vengeance'],
  mage: ['flurry', 'fire-bolt', 'light', 'mage-hand', 'prestidigitation', 'ray-of-frost', 'frostfire-bolt', 'shield', 'mage-armor', 'magic-missile', 'sleep', 'detect-magic', 'misty-step', 'mirror-image', 'scorching-ray', 'invisibility', 'web', 'blizzard', 'fireball', 'counterspell', 'fly', 'haste', 'arcane-barrage', 'ice-block', 'arcane-explosion', 'dimension-door', 'cone-of-cold', 'wall-of-force', 'telekinesis', 'disintegrate', 'chain-lightning', 'pyroblast', 'glacial-spike', 'teleport', 'ice-nova', 'blast-wave', 'meteor-swarm', 'time-stop'],
  paladin: ['bless', 'cure-wounds', 'shield-of-faith', 'divine-favor', 'command', 'repentance', 'lesser-restoration', 'branding-smite', 'find-steed', 'aid', 'holy-wrath', 'revivify', 'aura-of-vitality', 'dispel-magic', 'divine-shield', 'death-ward', 'banishment', 'flame-strike', 'holy-weapon', 'raise-dead'],
  priest: ['sacred-flame', 'light', 'guidance', 'thaumaturgy', 'spare-the-dying', 'cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'dark-void', 'sanctuary', 'divine-star', 'mind-blast', 'prayer-of-healing', 'shining-force', 'hold-person', 'lesser-restoration', 'revivify', 'mass-healing-word', 'spirit-guardians', 'dispel-magic', 'shadow-crash', 'void-shift', 'death-ward', 'banishment', 'mass-cure-wounds', 'greater-restoration', 'flame-strike', 'raise-dead', 'heal', 'sunbeam', 'divine-word', 'resurrection', 'holy-aura', 'mass-heal'],
  shaman: ['lightning-blast', 'invoke-elements', 'guidance', 'thorn-whip', 'shocking-grasp', 'elemental-shock', 'healing-word', 'cure-wounds', 'thunderwave', 'faerie-fire', 'bless', 'chain-heal', 'lava-burst', 'gust-of-wind', 'heat-metal', 'lesser-restoration', 'lesser-chain-lightning', 'earthen-spike', 'call-lightning', 'fly', 'dispel-magic', 'ice-storm', 'stoneskin', 'wall-of-fire', 'healing-rain', 'mass-cure-wounds', 'conjure-elemental', 'chain-lightning', 'heal', 'fire-storm', 'earthquake', 'storm-of-vengeance'],
  warlock: ['shadow-bolt', 'fel-flame', 'mage-hand', 'eldritch-blast', 'poison-spray', 'minor-illusion', 'hellish-rebuke', 'charm-person', 'burning-hands', 'demon-skin', 'soulwell', 'misty-step', 'hold-person', 'darkness', 'invisibility', 'counterspell', 'fear', 'fireball', 'vampiric-touch', 'demonfire', 'banishment', 'blight', 'dimension-door', 'ritual-of-summoning', 'hold-monster', 'cloudkill', 'shadowfury', 'circle-of-death', 'finger-of-death', 'cataclysm', 'power-word-kill'],
  deathknight: ['icy-touch', 'command', 'false-life', 'inflict-wounds', 'chains-of-ice', 'death-grip', 'frost-strike', 'hold-person', 'mind-freeze', 'asphyxiate', 'vampiric-touch', 'animate-dead', 'blight', 'death-ward', 'death-chain', 'cloudkill'],
};

/** Chooses spells until every number on the sheet is used. */
export function pickSpells(c: Character): Character {
  const d = derive(c);
  const spells = [...c.spells];
  const known = new Set(d.granted.map((g) => getSpell(g.spell)?.id));
  for (const k of d.casters) {
    const have = (id: string) => known.has(id) || spells.some((s) => s.id === id && s.cls === k.cls) || k.extra.some((e) => getSpell(e)?.id === id);
    const order = [...(GOOD[k.casting.list] ?? []), ...(SPELL_LISTS[k.casting.list] ?? []).filter((id) => getSpell(id)?.src !== 'other')];
    const list = [...new Set(order)].filter((id) => SPELL_LISTS[k.casting.list]?.includes(id)).map((id) => getSpell(id)!);
    const countOf = (cantrip: boolean) => spells.filter((s) => s.cls === k.cls && (getSpell(s.id)?.level === 0) === cantrip).length;
    for (const s of list) if (s.level === 0 && countOf(true) < k.cantrips && !have(s.id)) spells.push({ id: s.id, cls: k.cls, prepared: true });
    const want = k.known ?? k.prepared ?? 0;
    const top = Math.min(k.maxLevel, k.casting.slots(k.level).length);
    // Take turns between spell levels, highest first, so that every slot has a use.
    const byLevel = Array.from({ length: top }, (_, i) => list.filter((s) => s.level === top - i && !have(s.id)));
    for (let guard = 0; countOf(false) < want && byLevel.some((l) => l.length) && guard < 60; guard++)
      for (const l of byLevel) { const s = l.shift(); if (s && countOf(false) < want) spells.push({ id: s.id, cls: k.cls, prepared: true }); }
    if (k.cls === 'warlock') for (let l = 6; l <= k.maxLevel; l++) { const s = list.find((x) => x.level === l && !have(x.id)); if (s) spells.push({ id: s.id, cls: k.cls, prepared: true }); }
  }
  return { ...c, spells };
}

/** Raises the most useful abilities at every level that allows it. Keeps choices that the player already made. */
export function fillImprovements(c: Character): Character {
  let out = c;
  const order = getClass(c.classes[0].id).quick;
  for (const a of derive(c).asiLevels) {
    if (out.asi[a.key]) continue;
    const s = derive(out).scores;
    const main = order.find((x) => s[x].value < 20) ?? 'con';
    const second = s[main].value === 19 ? order.find((x) => x !== main && s[x].value < 20 && s[x].value % 2 === 1) ?? order.find((x) => x !== main && s[x].value < 20) ?? 'con' : main;
    out = { ...out, asi: { ...out.asi, [a.key]: { kind: 'asi', a: main, b: second } } };
  }
  return out;
}
export function fillChoices(c: Character): Character {
  const choices = { ...c.choices };
  for (const x of derive(c).choices) {
    const picked = [...x.picked];
    const taken = new Set([...picked, ...(x.choice.id.endsWith('-style') ? Object.entries(choices).filter(([k]) => k !== x.choice.id).flatMap(([, v]) => v) : [])]);
    for (const o of x.choice.options) if (picked.length < x.count && !taken.has(o.name) && (o.minLevel ?? 0) <= (c.classes.find((e) => e.id === x.cls)?.level ?? 1)) picked.push(o.name);
    choices[x.choice.id] = picked.slice(0, x.count);
  }
  return { ...c, choices };
}
export function suggestedScores(classId: string): Record<Ability, number> {
  const order = getClass(classId).quick;
  return Object.fromEntries(ABILITIES.map((a) => [a, STANDARD[order.indexOf(a)]])) as Record<Ability, number>;
}
export function fillRaceBonus(c: Character): Character {
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  const slots = [...(race.abilityChoice ?? []), ...(sub?.abilityChoice ?? [])];
  const order = getClass(c.classes[0].id).quick;
  const picks: (Ability | '')[] = [];
  slots.forEach((_, i) => picks.push(c.raceBonus[i] || (order.find((a) => !picks.includes(a) && !c.raceBonus.includes(a)) ?? 'con')));
  return { ...c, raceBonus: picks };
}
export function fillSkills(c: Character): Character {
  const def = getClass(c.classes[0].id), bg = BACKGROUNDS.find((b) => b.id === c.background)!;
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  const fixed = new Set([...(bg.id === 'custom' ? c.backgroundSkills : bg.skills), ...[...race.traits, ...(sub?.traits ?? [])].flatMap((t) => t.fx?.skills ?? [])]);
  const favourites = ['perception', 'stealth', 'athletics', 'arcana', 'insight', 'persuasion', 'survival', 'medicine', 'religion', 'nature', 'investigation', 'acrobatics'];
  const choose = (from: string[], n: number, have: string[]) => {
    const out = have.filter((s) => from.includes(s)).slice(0, n);
    for (const s of [...favourites.filter((x) => from.includes(x)), ...from]) if (out.length < n && !out.includes(s) && !fixed.has(s)) out.push(s);
    return out;
  };
  // The race often has the shortest list, so it chooses first. Skills that the player already chose stay.
  c.classSkills.forEach((s) => fixed.add(s));
  const rc = [race.skillChoice, sub?.skillChoice].filter((x) => !!x);
  const raceSkills = rc.length ? choose([...new Set(rc.flatMap((x) => x!.from))], rc.reduce((n, x) => n + x!.count, 0), c.raceSkills) : [];
  raceSkills.forEach((s) => fixed.add(s));
  const classSkills = choose(def.skills.from, def.skills.choose, c.classSkills);
  classSkills.forEach((s) => fixed.add(s));
  const backgroundSkills = bg.id === 'custom' ? choose(SKILLS.map((s) => s.id), 2, c.backgroundSkills) : [];
  return { ...c, classSkills, backgroundSkills, raceSkills };
}
export function startingItems(classId: string, backgroundId: string): Item[] {
  let items: Item[] = [];
  let armour = 0;
  for (const id of getClass(classId).kit) {
    const it = itemFrom(id);
    it.on = it.kind === 'weapon' || (it.kind === 'armor' && ++armour <= 2);
    items = addItem(items, it);
  }
  // A shield needs a free hand, so a two-handed weapon stays in the pack.
  for (const g of BACKGROUNDS.find((b) => b.id === backgroundId)?.gear ?? []) items = addItem(items, { uid: uid(), kind: 'gear', name: g, qty: 1, weight: 0, note: '', on: false, bonus: 0 });
  return items;
}
const FITS: Record<string, [string, string][]> = {
  druid: [['night-elf', ''], ['tauren', ''], ['troll', '']], hunter: [['night-elf', ''], ['orc', ''], ['troll', '']], mage: [['gnome', ''], ['blood-elf', ''], ['human', '']],
  monk: [['pandaren', ''], ['human', ''], ['troll', '']], paladin: [['human', ''], ['draenei', ''], ['blood-elf', '']], priest: [['draenei', ''], ['human', ''], ['forsaken', '']],
  rogue: [['goblin', ''], ['night-elf', ''], ['forsaken', '']], shaman: [['orc', ''], ['tauren', ''], ['draenei', '']], warlock: [['gnome', ''], ['forsaken', ''], ['orc', '']],
  warrior: [['orc', ''], ['dwarf', ''], ['human', '']], deathknight: [['human', ''], ['orc', ''], ['forsaken', '']], demonhunter: [['night-elf', ''], ['blood-elf', '']],
};
const STORY: Record<string, string> = { druid: 'village-healer', hunter: 'tribal-member', mage: 'kirin-tor', monk: 'caravan-guide', paladin: 'acolyte', priest: 'acolyte', rogue: 'harbor-smuggler', shaman: 'tribal-member', warlock: 'double-agent', warrior: 'war-veteran', deathknight: 'war-veteran', demonhunter: 'war-veteran' };
const any = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Makes a complete character that is ready to play. */
export function quickHero(classId: string, subId: string | undefined, level: number, raceId?: string, name?: string): Character {
  const def = getClass(classId);
  const lvl = Math.min(def.maxLevel, Math.max(1, level));
  const race = RACES.find((r) => r.id === raceId) ?? getRace(any(FITS[classId] ?? [['human', '']])[0]);
  const bg = BACKGROUNDS.find((b) => b.id === STORY[classId]) ?? BACKGROUNDS[0];
  const sub = lvl >= def.subclassLevel ? (getSubclass(classId, subId) ?? def.subclasses[0]).id : undefined;
  let c: Character = {
    ...blankCharacter(), name: name?.trim() || any(race.names), race: race.id, subrace: race.subraces[0]?.id,
    faction: race.faction === 'Independent' ? any(['Alliance', 'Horde']) : race.faction,
    background: bg.id, classes: [{ id: classId, sub, level: lvl }], base: suggestedScores(classId), method: 'array', raceBonus: [],
    items: startingItems(classId, bg.id), coins: { cp: 0, sp: 0, ep: 0, gp: bg.gold, pp: 0 },
  };
  c.items = addItem(c.items, itemFrom('healing-potion'));
  c.story = { ...c.story, trait: any(bg.ideas.trait), ideal: any(bg.ideas.ideal), bond: any(bg.ideas.bond), flaw: any(bg.ideas.flaw) };
  c = fillSkills(fillRaceBonus(c));
  c = fillImprovements(c);
  c = fillChoices(c);
  return pickSpells(c);
}
/** Fills only what is still empty in a character that the player is building. */
export const finishFor = (c: Character) => pickSpells(fillChoices(fillImprovements(fillSkills(fillRaceBonus(c)))));
