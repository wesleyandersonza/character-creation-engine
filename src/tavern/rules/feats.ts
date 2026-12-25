/** The 42 feats. They are an optional rule: the Game Master decides if the group uses them. All texts are short summaries that were written for this app. */
import { LANGS, toolIds, type Ability, type ChoiceDef, type Fx, type Opt } from './model';
import { MANEUVERS } from './levels';

/** "up" is a list of abilities, of which one is 1 higher. "min" is what a character needs before this feat. */
export interface Feat extends Opt { page: number; up?: Ability[]; score?: [Ability[], number]; armor?: string; magic?: boolean }
const f = (page: number, name: string, text: string, more: Partial<Feat> = {}): Feat => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, text, page, ...more });
const body: Ability[] = ['str', 'dex'], fx = (e: Fx) => ({ fx: e });
export const FEATS: Feat[] = [
  f(165, 'Actor', 'You have advantage on Deception and Performance checks when you pretend to be someone else, and you can copy voices.', { up: ['cha'] }),
  f(165, 'Alert', 'Your initiative is 5 higher. Nobody can surprise you while you are awake, and hidden attackers have no advantage.', fx({ init: 5 })),
  f(165, 'Athlete', 'You climb without slowing down, stand up quickly and need only a short run to jump.', { up: body }),
  f(165, 'Charger', 'After you Dash, use a bonus action to attack in melee or push. After a straight run, the attack deals 5 more damage or pushes 10 feet.'),
  f(165, 'Crossbow Expert', 'You ignore the loading property of crossbows, you can shoot at a creature next to you, and you can attack with a hand crossbow as a bonus action.'),
  f(165, 'Defensive Duelist', 'With a finesse weapon, use your reaction to add your proficiency bonus to your Armour Class against one hit.', { score: [['dex'], 13] }),
  f(165, 'Dual Wielder', 'With a melee weapon in each hand, your Armour Class is 1 higher. The two weapons do not have to be light.'),
  f(166, 'Dungeon Delver', 'You find secret doors and traps more easily, and traps hurt you less.'),
  f(166, 'Durable', 'When you use a Hit Die, you get back at least two times your Constitution modifier.', { up: ['con'] }),
  f(166, 'Elemental Adept', 'Your spells ignore resistance to one kind of energy, and a 1 on their damage dice counts as a 2.', { magic: true }),
  f(167, 'Grappler', 'You have advantage on attacks against a creature that you hold, and you can pin it.', { score: [['str'], 13] }),
  f(167, 'Great Weapon Master', 'After a critical hit or a kill in melee, attack once more as a bonus action. With a heavy weapon, you can take −5 on the attack to deal 10 more damage.'),
  f(167, 'Healer', 'Your healer’s kit gives 1 hit point back when you save someone. Once between rests, it heals a creature for 1d6 + 4 plus its number of Hit Dice.'),
  f(167, 'Heavily Armored', 'You can use heavy armour well.', { up: ['str'], armor: 'Medium', ...fx({ armor: ['Heavy'] }) }),
  f(167, 'Heavy Armor Master', 'In heavy armour, nonmagical bludgeoning, piercing and slashing damage is 3 lower for you.', { up: ['str'], armor: 'Heavy' }),
  f(167, 'Inspiring Leader', 'A speech of 10 minutes gives up to six friends temporary hit points: your level plus your Charisma modifier.', { score: [['cha'], 13] }),
  f(167, 'Keen Mind', 'You always know where north is and what time it is, and you remember everything of the last month.', { up: ['int'] }),
  f(167, 'Lightly Armored', 'You can use light armour well.', { up: body, ...fx({ armor: ['Light'] }) }),
  f(167, 'Linguist', 'You learn three languages, and you can write in secret codes.', { up: ['int'] }),
  f(167, 'Lucky', 'You have 3 luck points a day. For one point, roll one more d20 for an attack, check or save, or against an attack on you, and choose the result.'),
  f(168, 'Mage Slayer', 'When a creature next to you casts a spell, use your reaction to attack it. You disturb its concentration, and you have advantage on saves against its spells.'),
  f(168, 'Magic Initiate', 'You learn two cantrips and one spell of level 1 from one class. You can cast this spell once a day.'),
  f(168, 'Martial Adept', 'You learn two manoeuvres of the Battle Master, and you have one superiority die, a d6.'),
  f(168, 'Medium Armor Master', 'Medium armour does not disturb your Stealth, and you can add up to 3 from Dexterity to it.', { armor: 'Medium', ...fx({ mediumDex: 3 }) }),
  f(168, 'Mobile', 'Your speed is 10 feet higher. After you attack a creature in melee, it cannot attack you when you move away.', fx({ speed: 10 })),
  f(168, 'Moderately Armored', 'You can use medium armour and shields well.', { up: body, armor: 'Light', ...fx({ armor: ['Medium', 'Shield'] }) }),
  f(168, 'Mounted Combatant', 'On a mount, you have advantage against smaller creatures on foot, and you protect your mount.'),
  f(168, 'Observant', 'You can read lips. Your passive Perception and passive Investigation are 5 higher.', { up: ['int', 'wis'], ...fx({ passive: 5 }) }),
  f(168, 'Polearm Master', 'With a glaive, halberd or quarterstaff, attack with the other end for 1d4 as a bonus action. You can also attack creatures that come near.'),
  f(168, 'Resilient', 'One ability is 1 higher, and you are proficient in its saving throws.', { up: ['str', 'dex', 'con', 'int', 'wis', 'cha'] }),
  f(169, 'Ritual Caster', 'You get a book with two rituals of level 1 from one class, and you can add more. Write them in your notes.', { score: [['int', 'wis'], 13] }),
  f(169, 'Savage Attacker', 'Once on each turn, roll the damage of a melee weapon again and choose the result.'),
  f(169, 'Sentinel', 'A creature that you hit with an opportunity attack stops moving. You can also attack a creature next to you that attacks someone else.'),
  f(170, 'Sharpshooter', 'You shoot far and around cover without a penalty. You can take −5 on the attack to deal 10 more damage.'),
  f(170, 'Shield Master', 'After you attack, push a creature with your shield as a bonus action. Your shield also helps you against spells.'),
  f(170, 'Skilled', 'You learn three skills or tools.'),
  f(170, 'Skulker', 'You can hide in dim light. A missed shot does not show where you are, and dim light does not disturb your sight.', { score: [['dex'], 13] }),
  f(170, 'Spell Sniper', 'Your spells with an attack roll reach two times as far and ignore most cover. You learn one cantrip with an attack roll.', { magic: true }),
  f(170, 'Tavern Brawler', 'You fight well with your fists and with any object. After a hit, you can grab the target as a bonus action.', { up: ['str', 'con'] }),
  f(170, 'Tough', 'You have 2 more hit points for each level.', fx({ hpLevel: 2 })),
  f(170, 'War Caster', 'You have advantage on saves to keep your concentration, you can cast with full hands, and you can cast a spell as an opportunity attack.', { magic: true }),
  f(170, 'Weapon Master', 'You learn to use four weapons well.', { up: body }),
];
export const getFeat = (id?: string) => FEATS.find((x) => x.id === id);
const NAMES: Record<Ability, string> = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
export const needs = (x: Feat) => [x.score && `${x.score[0].map((a) => NAMES[a]).join(' or ')} ${x.score[1]}`, x.armor && `${x.armor.toLowerCase()} armour`, x.magic && 'a spell'].filter(Boolean).join(', ');
const CASTERS: Opt[] = ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'].map((n) => ({ id: n.toLowerCase(), name: n }));
const ENERGY: Opt[] = ['Acid', 'Cold', 'Fire', 'Lightning', 'Thunder'].map((n) => ({ id: n.toLowerCase(), name: n }));
/** The small choices that belong to a feat. "id" is the beginning of their names, so that two feats do not share an answer. */
export function featChoices(x: Feat, id: string, picks: Record<string, string[]>, weapons: Opt[]): ChoiceDef[] {
  const c = { page: x.page }, out: ChoiceDef[] = []; if (x.up) out.push({ ...c, id: `${id}.up`, kind: 'ability', name: `${x.name}: one score that is 1 higher`, count: 1, from: x.up });
  if (x.id === 'linguist') out.push({ ...c, id: `${id}.lang`, kind: 'lang', name: 'Linguist: languages', count: 3, from: LANGS }); if (x.id === 'skilled') out.push({ ...c, id: `${id}.skill`, kind: 'both', name: 'Skilled: skills or tools', count: 3, from: toolIds('artisan', 'instrument', 'game', 'other') });
  if (x.id === 'martial-adept') out.push({ ...c, id: `${id}.move`, kind: 'other', name: 'Martial Adept: manoeuvres', count: 2, options: MANEUVERS }); if (x.id === 'elemental-adept') out.push({ ...c, id: `${id}.energy`, kind: 'other', name: 'Elemental Adept: energy', count: 1, options: ENERGY });
  if (x.id === 'weapon-master') out.push({ ...c, id: `${id}.arms`, kind: 'other', name: 'Weapon Master: weapons', count: 4, options: weapons });
  if (x.id === 'magic-initiate') { const cls = picks[`${id}.class`]?.[0]; out.push({ ...c, id: `${id}.class`, kind: 'other', name: 'Magic Initiate: class', count: 1, options: CASTERS }); if (cls) out.push({ ...c, id: `${id}.c`, kind: 'spell', name: 'Magic Initiate: cantrips', count: 2, spells: { lists: [cls], min: 0, max: 0 } }, { ...c, id: `${id}.s`, kind: 'spell', name: 'Magic Initiate: spell', count: 1, spells: { lists: [cls], min: 1, max: 1 } }); }
  if (x.id === 'spell-sniper') out.push({ ...c, id: `${id}.c`, kind: 'spell', name: 'Spell Sniper: cantrip', count: 1, spells: { lists: CASTERS.map((q) => q.id), min: 0, max: 0, attack: true } }); return out;
}
