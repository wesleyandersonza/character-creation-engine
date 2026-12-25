import type { Ability } from './types';
import { ABILITIES } from './types';
import { getClass, getSubclass } from './classes';
import { RACES, getRace, getSubrace, raiseOptions, raisesOf } from './races';
import { BACKGROUNDS } from './backgrounds';
import { addItem, blankCharacter, itemFrom, PRESET, uid, type Character, type Item } from './character';
import { derive, LIMIT } from './engine';
import { SKILLS } from './skills';
import { getSpell, SPELL_LISTS } from './spells';
import { getFeat } from './feats';
import { todo } from './todo';

/** Useful spells that a new player can understand quickly, best first. */
const GOOD: Record<string, string[]> = {
  druid: ['solar-wrath', 'lunar-strike', 'guidance', 'thorn-whip', 'mending', 'druidcraft', 'healing-word', 'moonfire-sunfire', 'entangle', 'rejuvenation', 'cure-wounds', 'faerie-fire', 'goodberry', 'cyclone', 'moonbeam', 'lesser-restoration', 'starsurge', 'wild-charge', 'barkskin', 'conjure-animals', 'solar-beam', 'new-moon', 'nourish', 'revivify', 'mass-healing-word', 'freedom-of-movement', 'starfall', 'blight', 'greater-restoration', 'wild-growth', 'heal', 'sunbeam', 'regenerate', 'sunburst', 'foresight'],
  mage: ['fire-bolt', 'arcane-blast', 'mage-hand', 'ray-of-frost', 'prestidigitation', 'shield', 'mage-armor', 'magic-missile', 'frost-nova', 'frostfire-bolt', 'detect-magic', 'misty-step', 'mirror-image', 'scorching-ray', 'fire-blast', 'deep-freeze', 'invisibility', 'living-bomb', 'fireball', 'counterspell', 'blizzard', 'haste', 'arcane-barrage', 'ice-block', 'dimension-door', 'polymorph', 'cone-of-cold', 'wall-of-force', 'pyroblast', 'disintegrate', 'glacial-spike', 'comet-storm', 'teleport', 'ice-nova', 'blast-wave', 'meteor-swarm', 'time-stop'],
  paladin: ['cure-wounds', 'blessing-of-protection', 'divine-favor', 'blessing-of-might', 'command', 'repentance', 'hammer-of-justice', 'bestow-faith', 'branding-smite', 'lesser-restoration', 'find-steed', 'aid', 'sacred-shield', 'holy-wrath', 'divine-shield', 'revivify', 'dispel-magic', 'mass-healing-word', 'death-ward', 'guardian-of-faith', 'mass-cure-wounds', 'raise-dead', 'seal-of-fury'],
  priest: ['sacred-flame', 'mind-flay', 'light', 'guidance', 'thaumaturgy', 'spare-the-dying', 'cure-wounds', 'healing-word', 'bless', 'guiding-bolt', 'dark-void', 'sanctuary', 'inner-fire', 'angelic-feather', 'holy-fire', 'mind-blast', 'prayer-of-healing', 'hold-person', 'lesser-restoration', 'aid', 'divine-star', 'revivify', 'mass-healing-word', 'mind-sear', 'shining-force', 'dispel-magic', 'void-shift', 'death-ward', 'guardian-of-faith', 'freedom-of-movement', 'mass-cure-wounds', 'shadow-crash', 'greater-restoration', 'raise-dead', 'heal', 'true-seeing', 'divine-word', 'resurrection', 'holy-aura', 'mass-heal'],
  shaman: ['lightning-blast', 'flametongue', 'earthliving', 'shocking-grasp', 'frostbrand', 'rockbiter', 'healing-word', 'lightning-shield', 'cure-wounds', 'elemental-shock', 'thunderwave', 'lava-burst', 'earth-shield', 'gust-of-wind', 'heat-metal', 'wellspring', 'lesser-restoration', 'chain-heal', 'lesser-chain-lightning', 'lightning-bolt', 'earthen-spike', 'call-lightning', 'haste', 'stormkeeper', 'stoneskin', 'polymorph', 'healing-rain', 'sundering', 'conjure-elemental', 'chain-lightning', 'elemental-blast', 'regenerate', 'earthquake', 'cataclysm', 'storm-of-vengeance', 'foresight'],
  warlock: ['shadow-bolt', 'incinerate', 'chill-touch', 'diabolism', 'mage-hand', 'corruption', 'hellish-rebuke', 'demonbolt', 'fel-armor', 'burning-hands', 'drain-life', 'immolate', 'hold-person', 'darkness', 'scorching-ray', 'fear', 'conflagrate', 'drain-soul', 'mortal-coil', 'dispel-magic', 'banishment', 'shadowfury', 'netherward', 'rain-of-fire', 'hold-monster', 'cloudkill', 'ritual-of-summoning', 'channel-demonfire', 'circle-of-death', 'finger-of-death', 'phantom-singularity', 'cataclysm', 'demiplane', 'rain-of-chaos', 'weird'],
  deathknight: ['icy-touch', 'chains-of-ice', 'death-grip', 'dread-favor', 'command', 'corpse-explosion', 'howling-blast', 'anti-magic-shell', 'hold-person', 'freezing-touch', 'asphyxiate', 'soul-reaper', 'animate-dead', 'vampiric-touch', 'death-and-decay', 'summon-undead', 'blight', 'death-ward', 'army-of-the-dead', 'unholy-weapon', 'hold-monster', 'frost-strike', 'heart-strike'],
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
    if (k.cls === 'warlock') for (let l = 6; l <= k.maxLevel; l++) { const s = spells.some((p) => p.cls === k.cls && getSpell(p.id)?.level === l) ? undefined : list.find((x) => x.level === l && !have(x.id)); if (s) spells.push({ id: s.id, cls: k.cls, prepared: true }); }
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
/** Places the numbers of this one-shot. The most useful ability of the class gets the highest one. */
export function suggestedScores(classId: string): Record<Ability, number> {
  const order = getClass(classId).quick;
  return Object.fromEntries(ABILITIES.map((a) => [a, PRESET[order.indexOf(a)]])) as Record<Ability, number>;
}
export function fillRaceBonus(c: Character): Character {
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  const order = getClass(c.classes[0].id).quick;
  const raises = raisesOf(race, sub);
  const picks: (Ability | '')[] = raises.map((_, i) => c.raceBonus[i] ?? '');
  raises.forEach((_, i) => { picks[i] ||= raiseOptions(race, sub, i, picks, order).sort((x, y) => Number(picks.includes(x)) - Number(picks.includes(y)))[0] ?? ''; });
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
  rogue: [['vulpera', ''], ['goblin', ''], ['night-elf', ''], ['forsaken', '']], shaman: [['orc', ''], ['tauren', ''], ['draenei', '']], warlock: [['gnome', ''], ['forsaken', ''], ['orc', '']],
  warrior: [['orc', ''], ['dwarf', ''], ['human', '']], deathknight: [['human', ''], ['orc', ''], ['forsaken', '']], demonhunter: [['night-elf', ''], ['blood-elf', '']],
};
const STORY: Record<string, string> = { druid: 'cenarion-protector', hunter: 'tribal-member', mage: 'kirin-tor', monk: 'lorewalker', paladin: 'argent-crusader', priest: 'acolyte', rogue: 'ravenholdt', shaman: 'earthen-ring', warlock: 'double-agent', warrior: 'battleground-veteran', deathknight: 'argent-crusader', demonhunter: 'renegade-defector' };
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
const above = (c: Character, a: Ability) => derive(c).scores[a].parts.some((p) => p.label === LIMIT);
/** Moves the points that are lost above 20 to the next useful ability. An improvement that the player has not chosen yet stays open. */
export function moveLost(c: Character): Character {
  let out = c;
  const order = getClass(c.classes[0].id).quick, keys = derive(c).asiLevels.map((l) => l.key).reverse();
  for (const a of ABILITIES) for (const key of keys) {
    const p = out.asi[key];
    if (p?.kind !== 'asi' || (p.a !== a && p.b !== a) || !above(out, a)) continue;
    const { [key]: _lost, ...rest } = out.asi; out = { ...out, asi: rest };
  }
  // Some feats raise an ability by 1, and the player chooses which one.
  for (const key of keys) {
    const p = out.asi[key], a = p?.kind === 'feat' ? p.featAbility : undefined;
    if (!a || !above(out, a)) continue;
    const other = order.find((o) => o !== a && getFeat(p!.feat ?? '')?.ability?.includes(o) && derive(out).scores[o].value < 20);
    if (other) out = { ...out, asi: { ...out.asi, [key]: { ...p!, featAbility: other } } };
  }
  return { ...out, asi: Object.fromEntries(Object.entries(fillImprovements(out).asi).filter(([key]) => c.asi[key])) };
}
/**
 * Gives the numbers of this one-shot to a character that has other ones. The abilities keep their order, so the best one stays the best.
 * A character that was complete stays complete.
 */
export function takePreset(c: Character): Character {
  const order = getClass(c.classes[0].id).quick, rank = [...ABILITIES].sort((a, b) => c.base[b] - c.base[a] || order.indexOf(a) - order.indexOf(b));
  const old = derive(c), out = moveLost({ ...c, method: 'array', base: Object.fromEntries(ABILITIES.map((a) => [a, PRESET[rank.indexOf(a)]])) as Record<Ability, number>, hp: c.hp !== null && c.hp >= old.hpMax.value ? null : c.hp });
  return todo(c, old).length ? out : pickSpells(out);
}
