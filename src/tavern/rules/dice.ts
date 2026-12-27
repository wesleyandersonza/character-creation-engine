/** The dice of spells and abilities: what to roll, how it grows, and what a saving throw changes. For a character, the numbers are filled in. */
import type { Ability } from './model';
import { ABILITY_NAMES } from './model';
import type { Spell } from './magic';
import type { Slice } from './multi';
import type { Work } from './work';

/** One line, such as "Damage: 8d6 fire". */
export type Line = [label: string, text: string];
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`), step = (level: number, l: [number, number][]) => l.filter(([n]) => n <= level).at(-1)?.[1] ?? 0;

// ---- Spells ----
/**
 * Each line: spell | rolls | attack or save | note.
 * A roll is "label=dice kind". "^1d6" is what each higher slot level adds, "/2" means every two levels, "/1/6" means at most six dice, and "^c" is a cantrip that grows at levels 5, 11 and 17. "M" is the modifier of the spell ability.
 * "A" is an attack roll. "half" and "none" say how much damage a successful save leaves. An ability before it is a save that comes later or that the list of spells does not name.
 */
const TABLE = `
acid-splash|Damage=1d6 acid^c|none
chill-touch|Damage=1d8 necrotic^c|A
eldritch-blast|Each beam=1d10 force|A|You have one beam. There are two from level 5, three from level 11 and four from level 17. Each beam has its own attack roll.
fire-bolt|Damage=1d10 fire^c|A
guidance|Added to one check=1d4
poison-spray|Damage=1d12 poison^c|none
produce-flame|Damage=1d8 fire^c|A
ray-of-frost|Damage=1d8 cold^c|A
resistance|Added to one save=1d4
sacred-flame|Damage=1d8 radiant^c|none
shillelagh|Weapon damage=1d8+M bludgeoning||Attack with your weapon and your spell ability.
shocking-grasp|Damage=1d8 lightning^c|A
thorn-whip|Damage=1d6 piercing^c|A
vicious-mockery|Damage=1d4 psychic^c|none
aid|More hit points=5^5
armor-of-agathys|Temporary hit points=5^5;Damage to an attacker=5 cold^5
arms-of-hadar|Damage=2d6 necrotic^1d6|half
bane|Taken away from attacks and saves=1d4|cha
bless|Added to attacks and saves=1d4
burning-hands|Damage=3d6 fire^1d6|half
chromatic-orb|Damage=3d8 of your energy^1d8|A
color-spray|Hit points of creatures that it blinds=6d10^2d10
cure-wounds|Healing=1d8+M^1d8
dissonant-whispers|Damage=3d6 psychic^1d6|half
divine-favor|Extra damage of each weapon hit=1d4 radiant
ensnaring-strike|Damage at the start of each turn=1d6 piercing^1d6
false-life|Temporary hit points=1d4+4^5
guiding-bolt|Damage=4d6 radiant^1d6|A
hail-of-thorns|Damage=1d10 piercing^1d10/1/6|half|The highest damage is 6d10.
healing-word|Healing=1d4+M^1d4
hellish-rebuke|Damage=2d10 fire^1d10|half
hex|Extra damage of each hit=1d6 necrotic
hunters-mark|Extra damage of each weapon hit=1d6
inflict-wounds|Damage=3d10 necrotic^1d10|A
magic-missile|Each dart=1d4+1 force||You have three darts, and one more for each slot level above 1. They always hit.
ray-of-sickness|Damage=2d8 poison^1d8|A,con
searing-smite|Extra damage of the hit=1d6 fire^1d6;Damage at the start of each turn=1d6 fire|con none
sleep|Hit points of creatures that fall asleep=5d8^2d8
thunderous-smite|Extra damage of the hit=2d6 thunder|str
thunderwave|Damage=2d8 thunder^1d8|half
witch-bolt|Damage=1d12 lightning^1d12|A|Later turns deal 1d12 lightning damage.
wrathful-smite|Extra damage of the hit=1d6 psychic|wis
acid-arrow|Damage at once=4d4 acid^1d4;Damage at the end of its next turn=2d4 acid^1d4|A|If you miss, only half of the first damage counts.
alter-self|Damage of natural weapons=1d6
branding-smite|Extra damage of the hit=2d6 radiant^1d6
cloud-of-daggers|Damage=4d4 slashing^2d4
cordon-of-arrows|Each arrow=1d6 piercing|none
enhance-ability|Temporary hit points (Bear’s Endurance)=2d6
enlarge-reduce|Weapon damage, more or less=1d4
flame-blade|Damage=3d6 fire^1d6/2|A
flaming-sphere|Damage=2d6 fire^1d6|dex half
heat-metal|Damage=2d8 fire^1d8|con|The save is only about dropping the object. The damage has no save.
mirror-image|Whether an attack hits a copy=1d20||With three copies, it is 6 or higher. With two, it is 8 or higher. With one, it is 11 or higher.
moonbeam|Damage=2d10 radiant^1d10|half
phantasmal-force|Damage on each of your turns=1d6 psychic
prayer-of-healing|Healing for each creature=2d8+M^1d8
scorching-ray|Each ray=2d6 fire|A|You have three rays, and one more for each slot level above 2. Each ray has its own attack roll.
shatter|Damage=3d8 thunder^1d8|half
spike-growth|Damage for every 5 feet=2d4 piercing
spiritual-weapon|Damage=1d8+M force^1d8/2|A
web|Damage if the web burns=2d4 fire
aura-of-vitality|Healing with each bonus action=2d6
bestow-curse|Extra damage, if you choose this curse=1d8 necrotic
blinding-smite|Extra damage of the hit=3d8 radiant|con
blink|At the end of each of your turns=1d20||On 11 or higher, you go to another plane until your next turn.
call-lightning|Damage=3d10 lightning^1d10|dex half|In a real storm, the damage is 1d10 higher.
conjure-barrage|Damage=3d8 of the weapon|half
crusaders-mantle|Extra damage of each weapon hit=1d4 radiant
elemental-weapon|Extra damage of each hit=1d4 of your energy||With a slot of level 5 or 6, it is 2d4 and +2 to attack rolls. With level 7 or higher, it is 3d4 and +3.
fireball|Damage=8d6 fire^1d6|half
glyph-of-warding|Damage of the runes=5d8 of your energy^1d8|dex half
hunger-of-hadar|Damage at the start of a turn=2d6 cold;Damage at the end of a turn=2d6 acid|none|The save counts only for the acid damage.
lightning-arrow|Damage of the arrow=4d8 lightning^1d8;Damage near the target=2d8 lightning^1d8|half|If you miss, the arrow still deals half damage. The save is for the creatures near the target.
lightning-bolt|Damage=8d6 lightning^1d6|half
mass-healing-word|Healing for each creature=1d4+M^1d4
meld-into-stone|Damage to you, if the stone is destroyed=6d6 bludgeoning
slow|To cast a spell with 1 action=1d20|wis|A slowed creature rolls this. On 11 or higher, its spell works only on its next turn.
spirit-guardians|Damage=3d8 radiant or necrotic^1d8|wis half
vampiric-touch|Damage=3d6 necrotic^1d6|A|You get back half of the damage as hit points.
wind-wall|Damage=3d8 bludgeoning|half
black-tentacles|Damage=3d6 bludgeoning|none
blight|Damage=8d8 necrotic^1d8|half
confusion|What the creature does on each turn=1d10|wis|If it walks, a d8 shows the direction.
control-water|Damage of the whirlpool=2d8 bludgeoning|str half
dimension-door|Damage to you, if the place is not free=4d6 force
faithful-hound|Damage of a bite=4d8 piercing|A
fire-shield|Damage to an attacker=2d8 fire or cold
guardian-of-faith|Damage=20 radiant|half
ice-storm|Damage=2d8 bludgeoning^1d8;More damage=4d6 cold|half
phantasmal-killer|Damage at the end of each turn=4d10 psychic^1d10|none
staggering-smite|Extra damage of the hit=4d6 psychic|wis
wall-of-fire|Damage=5d8 fire^1d8|half|The save counts only when the wall appears.
animate-objects|Tiny object=1d4+4;Small object=1d8+2;Medium object=2d6+1;Large object=2d10+2;Huge object=2d12+4
arcane-hand|Clenched Fist=4d8 force^2d8;Grasping Hand=2d6+M bludgeoning^2d6|A
arcane-sword|Damage=3d10 force|A
banishing-smite|Extra damage of the hit=5d10 force
cloudkill|Damage=5d8 poison^1d8|half
cone-of-cold|Damage=8d8 cold^1d8|half
conjure-volley|Damage=8d8 of the weapon|half
contact-other-plane|Damage to you, if you fail=6d6 psychic|none|You make this save yourself. The DC is 15.
destructive-wave|Damage=5d6 thunder;More damage=5d6 radiant or necrotic|half
dream|Damage of a nightmare=3d6 psychic|none
flame-strike|Damage=4d6 fire;More damage=4d6 radiant|half|A higher slot adds 1d6 for each level above 5, to the fire or to the radiant damage.
geas|Damage when it disobeys, once a day=5d10 psychic
insect-plague|Damage=4d10 piercing^1d10|half
mass-cure-wounds|Healing for each creature=3d8+M^1d8
reincarnate|The new race=1d100||The table is in the book.
blade-barrier|Damage=6d10 slashing|half
chain-lightning|Damage=10d8 lightning|half|The lightning jumps to three more targets, and to one more for each slot level above 6.
circle-of-death|Damage=8d6 necrotic^2d6|half
disintegrate|Damage=10d6+40 force^3d6|none
forbiddance|Damage=5d10 radiant or necrotic
freezing-sphere|Damage=10d6 cold^1d6|half
harm|Damage=14d6 necrotic|half
heal|Healing=70^10
heroes-feast|More hit points=2d10
sunbeam|Damage=6d8 radiant|half
wall-of-ice|Damage when it appears=10d6 cold^2d6;Damage of the cold air=5d6 cold^1d6|half|The cold air needs a Constitution save.
wall-of-thorns|Damage=7d8 piercing^1d8;Damage inside the wall=7d8 slashing^1d8|half
delayed-blast-fireball|Damage=12d6 fire^1d6|half|The damage grows by 1d6 at the end of each of your turns while you wait.
finger-of-death|Damage=7d8+30 necrotic|half
fire-storm|Damage=7d10 fire|half
prismatic-spray|Colour for each target=1d8;Damage of colours 1 to 5=10d6|half|Colours 6 and 7 have other effects. With an 8, two colours hit the target.
regenerate|Healing at once=4d8+15
teleport|How well you arrive=1d100;Damage of a mishap=3d10 force||The Game Master rolls, and the table is in the book.
control-weather|Until the weather changes, times 10 minutes=1d4
earthquake|Damage of a falling building=5d6 bludgeoning|dex half|A total of 1d6 cracks open, and each one is 1d10 times 10 feet deep.
feeblemind|Damage=4d6 psychic||The save does not change this damage.
incendiary-cloud|Damage=10d8 fire|half
sunburst|Damage=12d6 radiant|half
tsunami|Damage at first=6d10 bludgeoning|half|In later rounds, it is 5d10, and it becomes 1d10 lower each round.
mass-heal|Healing, shared by all=700
meteor-swarm|Damage=20d6 fire;More damage=20d6 bludgeoning|half
prismatic-wall|Damage of each of the first five layers=10d6|dex half
storm-of-vengeance|Round 1=2d6 thunder;Round 2=1d6 acid;Round 3, six lightning bolts=10d6 lightning;Round 4=2d6 bludgeoning;Rounds 5 to 10=1d6 cold||The thunder needs a Constitution save (no damage on a success). The lightning needs a Dexterity save (half damage). The others have no save.
time-stop|Turns in a row=1d4+1
weird|Damage at the end of each turn=4d10 psychic|none
wish|Damage to you for each level of a later spell=1d10 necrotic||This happens only if you wish for something else than another spell. Your Strength then also falls to 3 for 2d4 days.
`;
interface Dice { n: number; die: number; plus: number; mod?: boolean }
interface Roll { label: string; dice: Dice; kind: string; up?: Dice; every: number; most: number; cantrip?: boolean }
interface Info { rolls: Roll[]; attack: boolean; save?: Ability; good?: 'half' | 'none'; note?: string }
const parse = (t: string): Dice => { const d = /^(\d+)d(\d+)/.exec(t), plus = /(?:^|\+)(\d+)$/.exec(t.replace(/\+M/, '')); return { n: d ? Number(d[1]) : 0, die: d ? Number(d[2]) : 0, plus: !d || t.includes('+') ? Number(plus?.[1] ?? 0) : 0, mod: t.includes('+M') }; };
const INFO = new Map(TABLE.trim().split('\n').map((l): [string, Info] => {
  const [id, rolls, hit = '', note] = l.split('|'), words = hit.split(/[ ,]/);
  return [id, { attack: words.includes('A'), save: words.find((q) => q in ABILITY_NAMES) as Ability | undefined, good: words.find((q) => q === 'half' || q === 'none') as Info['good'], note, rolls: rolls.split(';').map((r) => { const [label, rest] = r.split('='), [body, up] = rest.split('^'), [dice, ...kind] = body.split(' '), [more, every, most] = (up ?? '').split('/'); return { label, dice: parse(dice), kind: kind.join(' '), every: Number(every ?? 1), most: Number(most ?? 99), cantrip: more === 'c', up: more && more !== 'c' ? parse(more) : undefined }; }) }];
}));
export const SPELL_DICE = INFO;
const write = (d: Dice, mod?: number) => { const plus = d.plus + (d.mod ? mod ?? 0 : 0); return `${d.n ? `${d.n}d${d.die}` : ''}${d.n && plus ? ` ${plus < 0 ? '−' : '+'} ${Math.abs(plus)}` : d.n ? '' : plus}${d.mod && mod === undefined ? ' + your spell ability modifier' : ''}`; };
const grown = (r: Roll, spell: number, slot: number, level: number): Dice => { if (r.cantrip) return { ...r.dice, n: r.dice.n * step(level, [[1, 1], [5, 2], [11, 3], [17, 4]]) }; const k = r.up ? Math.max(0, Math.floor((slot - spell) / r.every)) : 0; return r.up ? { ...r.dice, n: Math.min(r.most, r.dice.n + r.up.n * k), plus: r.dice.plus + r.up.plus * k } : r.dice; };
const what = (r: Roll, d: Dice, mod?: number) => `${write(d, mod)}${r.kind ? ` ${r.kind}` : ''}`;

/** The numbers of the character who casts the spell. */
export interface Caster { level: number; mod: number; dc: number; hit: number; /** The highest slot. */ max: number }
const CASTS: Record<string, Ability> = { bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int' };
/** Who casts this spell: a class of the character, the race or a feat. */
export function casterOf(w: Work, race: string, level: number, s: Spell, from = ''): Caster {
  const feat = from.startsWith('Magic Initiate') ? w.choices.find((c) => c.name === 'Magic Initiate: class')?.picked[0] : undefined, own = from.startsWith('Your race') ? (race === 'gnome/forest' ? 'int' : 'cha') : from.startsWith('High Elf') ? 'int' : feat ? CASTS[feat] : undefined;
  const c = w.casts.find((q) => from.startsWith(q.name)) ?? w.casts.find((q) => s.classes.includes(q.cls)) ?? w.casts[0], a: Ability = own ?? c?.ability ?? CASTS[s.classes[0]] ?? 'cha', pact = w.magics.find((m) => m.cls === 'warlock')?.magic.max ?? 0;
  return { level, mod: w.mod[a], dc: 8 + w.prof + w.mod[a], hit: w.prof + w.mod[a], max: Math.max(w.slots.length, pact) };
}
/** Everything about the dice of a spell. With a character, the lines have the numbers of this character. */
export function spellRolls(s: Spell, c?: Caster, slot = s.level): Line[] {
  const i = INFO.get(s.id), out: Line[] = [], save = i?.save ?? (s.save as Ability | undefined), beams = s.id === 'eldritch-blast' && c ? step(c.level, [[1, 1], [5, 2], [11, 3], [17, 4]]) : 0;
  if (i?.attack || s.attack) out.push(['Attack roll', c ? `d20 ${signed(c.hit)}` : 'd20 + your spell attack bonus']);
  if (save && s.id !== 'contact-other-plane' && (c || i?.good || !s.save || save !== s.save)) out.push(['Saving throw', `${ABILITY_NAMES[save]}${c ? `, DC ${c.dc}` : ''}${i?.good === 'half' ? '. Half damage on a success' : i?.good === 'none' ? '. No damage on a success' : ''}`]);
  for (const r of i?.rolls ?? []) out.push([beams > 1 ? `Each of your ${beams} beams` : r.label, what(r, grown(r, s.level, slot, c?.level ?? 1), c?.mod)]);
  const grow = i?.rolls.filter((r) => r.up) ?? [], first = i?.rolls.find((r) => r.cantrip);
  if (first && !c) out.push(['Higher levels', [5, 11, 17].map((l) => `${write(grown(first, 0, 0, l))} from level ${l}`).join(', ')]);
  // With a character, only the slots count that the character has.
  if (grow.length && c && slot === s.level && c.max > s.level) out.push(['With a higher slot', Array.from({ length: c.max - s.level }, (_, k) => s.level + k + 1).filter((l) => (l - s.level) % grow[0].every === 0).map((l) => `level ${l}: ${grow.map((r) => write(grown(r, s.level, l, c.level), c.mod)).join(' and ')}`).join(', ')]);
  else if (grow.length && !c) out.push(['With a higher slot', `${[...new Set(grow.map((r) => write(r.up!)))].join(' and ')} more for ${grow[0].every > 1 ? 'every two slot levels' : 'each slot level'} above ${s.level}`]);
  if (i?.note) out.push(['Note', beams ? 'Each beam has its own attack roll.' : i.note.replace(/\.$/, '')]); return out.filter(([, t]) => t);
}
/** The most important dice in a few words, for the line with the name of the spell. */
export function spellShort(s: Spell, c?: Caster, slot = s.level): string {
  const i = INFO.get(s.id); if (!i) return ''; const n = s.id === 'eldritch-blast' ? step(c?.level ?? 1, [[1, 1], [5, 2], [11, 3], [17, 4]]) : s.id === 'magic-missile' ? 3 + slot - 1 : s.id === 'scorching-ray' ? 3 + slot - 2 : 1;
  const show = i.rolls.length > 1 && i.rolls[1].label === 'More damage' ? i.rolls.slice(0, 2) : i.rolls.slice(0, 1); return `${n > 1 ? `${n} × ` : ''}${show.map((r) => what(r, grown(r, s.level, slot, c?.level ?? 1), c ? c.mod : undefined)).join(' and ')}`.replace(' + your spell ability modifier', ' + modifier');
}

// ---- Abilities ----
/** The numbers for an ability: the level in the class that gives it, and the character. */
interface Own { l: number; total: number; w: Work; race: string }
type Rule = { all: Line[]; mine?: (o: Own) => Line[] };
const dc = (o: Own, ...a: Ability[]) => 8 + o.w.prof + Math.max(...a.map((q) => o.w.mod[q])), one = (n: number) => Math.max(1, n), add = (dice: string, n: number) => `${dice}${n ? ` ${n < 0 ? '−' : '+'} ${Math.abs(n)}` : ''}`;
const inspire = (l: number) => `1d${step(l, [[1, 6], [5, 8], [10, 10], [15, 12]])}`, power = (l: number) => `1d${step(l, [[1, 8], [10, 10], [18, 12]])}`, fist = (l: number) => `1d${step(l, [[1, 4], [5, 6], [11, 8], [17, 10]])}`;
const INSPIRE = '1d6, 1d8 from level 5, 1d10 from level 10, 1d12 from level 15', POWER = '1d8, 1d10 from level 10, 1d12 from level 18';
const save = (a: string, text: string, by: (o: Own) => number, more?: (o: Own) => Line[], lines: Line[] = []): Rule => ({ all: [['Saving throw', `${a}. DC: ${text}`], ...lines], mine: (o) => [['Saving throw', `${a}, DC ${by(o)}`], ...(more?.(o) ?? [])] });
const holy = (a: string, more?: (o: Own) => Line[], lines: Line[] = []) => save(a, 'your spell save DC', (o) => 8 + o.w.prof + o.w.mod[o.w.casts.find((c) => c.cls === 'cleric' || c.cls === 'paladin')?.ability ?? 'wis'], more, lines);
const ki = (a: string, more?: (o: Own) => Line[], lines: Line[] = []) => save(a, '8 + your proficiency bonus + your Wisdom modifier', (o) => dc(o, 'wis'), more, lines);
const RULES: Record<string, Rule> = {
  Rage: { all: [['Extra damage', '+2, +3 from level 9, +4 from level 16']], mine: ({ l }) => [['Extra damage', `+${step(l, [[1, 2], [9, 3], [16, 4]])} on each melee hit with Strength`]] },
  'Brutal Critical': { all: [['Critical hit', '1 more weapon die, 2 from level 13, 3 from level 17']], mine: ({ l }) => [['Critical hit', `${step(l, [[9, 1], [13, 2], [17, 3]])} more weapon ${l < 13 ? 'die' : 'dice'}`]] },
  'Relentless Rage': { all: [['Saving throw', 'Constitution, DC 10']], mine: ({ w }) => [['Saving throw', `d20 ${signed(w.saves.con.value)} for Constitution, DC 10`]] },
  'Intimidating Presence': save('Wisdom', '8 + your proficiency bonus + your Charisma modifier', (o) => dc(o, 'cha')),
  'Bardic Inspiration': { all: [['Inspiration die', INSPIRE]], mine: ({ l }) => [['Inspiration die', inspire(l)]] },
  'Song of Rest': { all: [['More healing', '1d6, 1d8 from level 9, 1d10 from level 13, 1d12 from level 17']], mine: ({ l }) => [['More healing', `1d${step(l, [[2, 6], [9, 8], [13, 10], [17, 12]])}`]] },
  'Cutting Words': { all: [['Lower the roll by', INSPIRE]], mine: ({ l }) => [['Lower the roll by', inspire(l)]] },
  'Combat Inspiration': { all: [['Inspiration die', INSPIRE]], mine: ({ l }) => [['Inspiration die', inspire(l)]] },
  'Peerless Skill': { all: [['Added to the check', INSPIRE]], mine: ({ l }) => [['Added to the check', inspire(l)]] },
  'Channel Divinity: Turn Undead': holy('Wisdom'), 'Channel Divinity: Read Thoughts': holy('Wisdom'), 'Channel Divinity: Charm Animals and Plants': holy('Wisdom'), 'Channel Divinity: Turn the Unholy': holy('Wisdom'), 'Channel Divinity: Turn the Faithless': holy('Wisdom'), 'Channel Divinity: Abjure Enemy': holy('Wisdom'), 'Channel Divinity: Nature’s Wrath': holy('Strength or Dexterity'),
  'Channel Divinity: Preserve Life': { all: [['Healing', '5 hit points for each cleric level']], mine: ({ l }) => [['Healing', `${l * 5} hit points, shared`]] },
  'Channel Divinity: Radiance of the Dawn': holy('Constitution. Half damage on a success', ({ l }) => [['Damage', `2d10 + ${l} radiant`]], [['Damage', '2d10 + your cleric level, radiant']]),
  'Channel Divinity: Guided Strike': { all: [['Attack roll', '+10']] }, 'Channel Divinity: War God’s Blessing': { all: [['Attack roll', '+10']] },
  'Channel Divinity: Sacred Weapon': { all: [['Attack roll', 'add your Charisma modifier']], mine: ({ w }) => [['Attack roll', `${signed(one(w.mod.cha))} more`]] },
  'Divine Intervention': { all: [['Roll', '1d100. Your cleric level or lower is a success']], mine: ({ l }) => [['Roll', l >= 20 ? 'not needed at level 20' : `1d100. A result from 1 to ${l} is a success`]] },
  'Disciple of Life': { all: [['More healing', '2 + the level of the spell']] }, 'Blessed Healer': { all: [['Healing for you', '2 + the level of the spell']] },
  'Potent Spellcasting': { all: [['Cantrip damage', 'add your Wisdom modifier']], mine: ({ w }) => [['Cantrip damage', `${signed(w.mod.wis)}`]] },
  'Divine Strike': { all: [['Extra damage', '1d8, 2d8 from level 14']], mine: ({ l }) => [['Extra damage', l >= 14 ? '2d8' : '1d8']] },
  'Wrath of the Storm': holy('Dexterity. Half damage on a success', () => [['Damage', '2d8 lightning or thunder']], [['Damage', '2d8 lightning or thunder']]),
  'Combat Wild Shape': { all: [['Healing', '1d8 for each level of the slot']] },
  'Second Wind': { all: [['Healing', '1d10 + your fighter level']], mine: ({ l }) => [['Healing', `1d10 + ${l}`]] },
  Survivor: { all: [['Healing', '5 + your Constitution modifier on each turn']], mine: ({ w }) => [['Healing', `${5 + w.mod.con} on each turn`]] },
  'Combat Superiority': save('it depends on the manoeuvre', '8 + your proficiency bonus + your Strength or Dexterity modifier', (o) => dc(o, 'str', 'dex'), ({ l }) => [['Superiority die', power(l)]], [['Superiority die', POWER]]),
  'Martial Arts': { all: [['Damage of a fist', '1d4, 1d6 from level 5, 1d8 from level 11, 1d10 from level 17, + your modifier']], mine: ({ l, w }) => [['Damage of a fist', `${add(fist(l), Math.max(w.mod.str, w.mod.dex))} bludgeoning`]] },
  Ki: { all: [['Flurry of Blows', 'two attack rolls with your fists']], mine: ({ l, w }) => { const m = Math.max(w.mod.str, w.mod.dex); return [['Flurry of Blows', `two attacks: d20 ${signed(m + w.prof)}, damage ${add(fist(l), m)}`]]; } },
  'Deflect Missiles': { all: [['Lower the damage by', '1d10 + your Dexterity modifier + your monk level']], mine: ({ l, w }) => [['Lower the damage by', add('1d10', l + w.mod.dex)]] },
  'Slow Fall': { all: [['Lower the damage by', '5 times your monk level']], mine: ({ l }) => [['Lower the damage by', String(l * 5)]] },
  'Stunning Strike': ki('Constitution'), 'Open Hand Technique': ki('Dexterity (falls down) or Strength (pushed)'),
  'Wholeness of Body': { all: [['Healing', '3 times your monk level']], mine: ({ l }) => [['Healing', `${l * 3} hit points`]] },
  'Quivering Palm': ki('Constitution', () => [['Damage on a success', '10d10 necrotic']], [['Damage on a success', '10d10 necrotic']]),
  'Lay on Hands': { all: [['Healing', '5 hit points for each paladin level']], mine: ({ l }) => [['Healing', `${l * 5} hit points in the pool`]] },
  'Divine Smite': { all: [['Extra damage', '2d8 radiant with a slot of level 1, 3d8 with level 2, 4d8 with level 3, and 5d8 with level 4 or higher'], ['Against fiends and undead', '1d8 more']] },
  'Aura of Protection': { all: [['Saving throws', 'add your Charisma modifier, at least 1']], mine: ({ w }) => [['Saving throws', `+${one(w.mod.cha)}`]] },
  'Improved Divine Smite': { all: [['Extra damage of each melee hit', '1d8 radiant']] }, 'Holy Nimbus': { all: [['Damage', '10 radiant at the start of their turn']] }, 'Elder Champion': { all: [['Healing', '10 at the start of each of your turns']] },
  'Avenging Angel': holy('Wisdom'),
  'Foe Slayer': { all: [['Attack or damage roll', 'add your Wisdom modifier']], mine: ({ w }) => [['Attack or damage roll', signed(w.mod.wis)]] },
  'Colossus Slayer': { all: [['Extra damage', '1d8, once on each turn']] },
  'Sneak Attack': { all: [['Extra damage', '1d6, and 1d6 more at every second rogue level, up to 10d6']], mine: ({ l }) => [['Extra damage', `${Math.ceil(l / 2)}d6`]] },
  'Death Strike': save('Constitution', '8 + your proficiency bonus + your Dexterity modifier', (o) => dc(o, 'dex')),
  'Spell Thief': save('the ability of the caster', 'your spell save DC', (o) => dc(o, 'int')),
  'Wild Magic Surge': { all: [['Roll', '1d20. On a 1, roll 1d100 on the table in the book']] },
  'Bend Luck': { all: [['Added or taken away', '1d4']] },
  'Elemental Affinity': { all: [['Damage', 'add your Charisma modifier']], mine: ({ w }) => [['Damage', signed(w.mod.cha)]] },
  'Draconic Presence': save('Wisdom', 'your spell save DC', (o) => dc(o, 'cha')), 'Fey Presence': save('Wisdom', 'your spell save DC', (o) => dc(o, 'cha')), 'Dark Delirium': save('Wisdom', 'your spell save DC', (o) => dc(o, 'cha')),
  'Dark One’s Blessing': { all: [['Temporary hit points', 'your Charisma modifier + your warlock level']], mine: ({ l, w }) => [['Temporary hit points', String(one(w.mod.cha + l))]] },
  'Dark One’s Own Luck': { all: [['Added to the check or save', '1d10']] }, 'Hurl Through Hell': { all: [['Damage', '10d10 psychic']] },
  'Arcane Ward': { all: [['Hit points of the ward', '2 times your wizard level + your Intelligence modifier']], mine: ({ l, w }) => [['Hit points of the ward', String(l * 2 + w.mod.int)]] },
  Portent: { all: [['Roll after a long rest', '2d20, 3d20 from level 14']], mine: ({ l }) => [['Roll after a long rest', l >= 14 ? '3d20' : '2d20']] },
  'Hypnotic Gaze': save('Wisdom', 'your spell save DC', (o) => dc(o, 'int')), 'Instinctive Charm': save('Wisdom', 'your spell save DC', (o) => dc(o, 'int')), 'Command Undead': save('Charisma', 'your spell save DC', (o) => dc(o, 'int')),
  'Empowered Evocation': { all: [['Damage', 'add your Intelligence modifier']], mine: ({ w }) => [['Damage', signed(w.mod.int)]] },
  Overchannel: { all: [['Damage to you after the first time', '2d12 necrotic for each level of the spell. It is 1d12 higher each time']] },
  'Breath Weapon': { all: [['Damage', '2d6, 3d6 from level 6, 4d6 from level 11, 5d6 from level 16'], ['Saving throw', 'Dexterity or Constitution. Half damage on a success']], mine: (o) => { const d = o.w.choices.find((c) => c.id === 'race.dragon'), t = d?.options?.find((q) => d.picked.includes(q.id))?.text ?? '', type = /acid|lightning|fire|poison|cold/i.exec(t)?.[0].toLowerCase(), a = /Dexterity|Constitution/.exec(t)?.[0] ?? 'Dexterity or Constitution'; return [['Damage', `${step(o.total, [[1, 2], [6, 3], [11, 4], [16, 5]])}d6${type ? ` ${type}` : ''}`], ['Saving throw', `${a}, DC ${dc(o, 'con')}. Half damage on a success`]]; } },
  'Savage Attacks': { all: [['Critical hit', '1 more weapon die']] },
  // Manoeuvres and disciplines
  ...Object.fromEntries(['Commander’s Strike', 'Distracting Strike', 'Evasive Footwork', 'Feinting Attack', 'Lunging Attack', 'Manoeuvring Attack', 'Precision Attack', 'Riposte', 'Sweeping Attack'].map((n): [string, Rule] => [n, { all: [['Superiority die', POWER]], mine: ({ l }) => [['Superiority die', power(l)]] }])),
  ...Object.fromEntries(([['Disarming Attack', 'Strength'], ['Goading Attack', 'Wisdom'], ['Menacing Attack', 'Wisdom'], ['Pushing Attack', 'Strength'], ['Trip Attack', 'Strength']] as const).map(([n, a]): [string, Rule] => [n, save(a, '8 + your proficiency bonus + your Strength or Dexterity modifier', (o) => dc(o, 'str', 'dex'), ({ l }) => [['Superiority die', power(l)]], [['Superiority die', POWER]])])),
  Parry: { all: [['Lower the damage by', `the superiority die (${POWER}) + your Dexterity modifier`]], mine: ({ l, w }) => [['Lower the damage by', add(power(l), w.mod.dex)]] }, Rally: { all: [['Temporary hit points', `the superiority die (${POWER}) + your Charisma modifier`]], mine: ({ l, w }) => [['Temporary hit points', add(power(l), w.mod.cha)]] },
  'Fangs of the Fire Snake': { all: [['Extra damage for 1 more ki', '1d10 fire']] },
  'Fist of Unbroken Air': ki('Strength. Half damage on a success', () => [['Damage', '3d10 bludgeoning, and 1d10 more for each extra ki point']], [['Damage', '3d10 bludgeoning, and 1d10 more for each extra ki point']]), 'Water Whip': ki('Dexterity. Half damage on a success', () => [['Damage', '3d10 bludgeoning, and 1d10 more for each extra ki point']], [['Damage', '3d10 bludgeoning, and 1d10 more for each extra ki point']]),
  'Agonizing Blast': { all: [['Damage of each beam', 'add your Charisma modifier']], mine: ({ w }) => [['Damage of each beam', signed(w.mod.cha)]] }, Lifedrinker: { all: [['Extra damage', 'your Charisma modifier, necrotic']], mine: ({ w }) => [['Extra damage', `${one(w.mod.cha)} necrotic`]] },
  // Feats
  Healer: { all: [['Healing', '1d6 + 4 + the number of Hit Dice of the creature']] }, 'Martial Adept': { all: [['Superiority die', '1d6']] }, 'Polearm Master': { all: [['Damage of the other end', '1d4 bludgeoning + your Strength modifier']], mine: ({ w }) => [['Damage of the other end', `${add('1d4', w.mod.str)} bludgeoning`]] }, 'Tavern Brawler': { all: [['Damage of a fist', '1d4 + your Strength modifier']], mine: ({ w }) => [['Damage of a fist', add('1d4', w.mod.str)]] },
  'Inspiring Leader': { all: [['Temporary hit points', 'your level + your Charisma modifier']], mine: ({ total, w }) => [['Temporary hit points', String(total + w.mod.cha)]] }, Durable: { all: [['Healing of a Hit Die', 'at least 2 times your Constitution modifier']], mine: ({ w }) => [['Healing of a Hit Die', `at least ${one(w.mod.con) * 2}`]] },
  'Great Weapon Master': { all: [['Attack roll', '−5'], ['Damage', '+10']] }, Sharpshooter: { all: [['Attack roll', '−5'], ['Damage', '+10']] },
};
export const ABILITY_DICE = Object.keys(RULES);
/** The dice of an ability in general, or with the numbers of a character. "at" is the class that gives the ability. */
export function abilityRolls(name: string, own?: { w: Work; race: string; total: number; at?: Slice | { level: number } }): Line[] {
  const r = RULES[name]; if (!r) return []; return own && r.mine ? r.mine({ w: own.w, race: own.race, total: own.total, l: own.at?.level ?? own.total }) : r.all;
}
/** The dice of a power that is counted on the page for the fight. */
export function useRolls(name: string, own: { w: Work; race: string; total: number }): Line[] {
  const level = (n: string) => own.w.sources.find((s) => s.features.some((f) => f.name === n))?.at, look = (n: string) => abilityRolls(n, { ...own, at: level(n) });
  if (name === 'Luck points') return [['Roll', '1 more d20']]; if (name === 'Superiority dice') return look('Combat Superiority'); if (name === 'Ki points') return look('Ki');
  if (name !== 'Channel Divinity') return look(name); return own.w.sources.flatMap((s) => s.features).filter((f) => f.name.startsWith('Channel Divinity: ')).flatMap((f) => look(f.name).map(([k, t]): Line => [`${f.name.slice(18)}, ${k.toLowerCase()}`, t]));
}
/** The lines as one text, for the PDF. */
export const inWords = (l: Line[]) => l.map(([k, t]) => `${k}: ${t}.`).join(' ');
