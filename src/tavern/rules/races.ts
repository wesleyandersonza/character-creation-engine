/** The traits of the races. All texts are short summaries that were written for this app. The page shows where the full rule is. */
import { LANGS, type ChoiceDef, type Feature, type Fx, type Opt, type Scores } from './model';

export interface RaceRules { ability: Partial<Scores>; size: 'Medium' | 'Small'; speed: number; langs: string[]; features: Feature[]; choices?: ChoiceDef[] }
type Kind = Pick<RaceRules, 'ability' | 'features' | 'choices'> & { speed?: number };
const f = (page: number, name: string, text: string, fx?: Fx): Feature => ({ page, name, text, fx });
const dark = (page: number, feet = 60) => f(page, feet > 60 ? 'Superior Darkvision' : 'Darkvision', `You can see in the dark up to ${feet} feet away. In complete darkness you see only shades of grey.`, { senses: [`Darkvision ${feet} feet`] });
const fey = (page: number) => f(page, 'Fey Ancestry', 'You have advantage on saving throws against being charmed, and magic cannot put you to sleep.');
const lang = (id: string, page: number): ChoiceDef => ({ id, kind: 'lang', name: 'Extra language', count: 1, page });

/** The ten kinds of dragons, with the energy of their breath. "line" is a narrow line, and the others are a cone. */
export const DRAGONS: Opt[] = ([['Black', 'acid', 'line', 'Dexterity'], ['Blue', 'lightning', 'line', 'Dexterity'], ['Brass', 'fire', 'line', 'Dexterity'], ['Bronze', 'lightning', 'line', 'Dexterity'], ['Copper', 'acid', 'line', 'Dexterity'], ['Gold', 'fire', 'cone', 'Dexterity'], ['Green', 'poison', 'cone', 'Constitution'], ['Red', 'fire', 'cone', 'Dexterity'], ['Silver', 'cold', 'cone', 'Constitution'], ['White', 'cold', 'cone', 'Constitution']] as const)
  .map(([n, type, shape, save]) => ({ id: n.toLowerCase(), name: `${n} dragon`, text: `${type[0].toUpperCase()}${type.slice(1)} in a ${shape === 'line' ? 'line, 5 by 30 feet' : 'cone of 15 feet'}. Others use a ${save} saving throw.`, fx: { resist: [type] } }));

export const RACE_RULES: Record<string, RaceRules & { kinds?: Record<string, Kind> }> = {
  dwarf: {
    ability: { con: 2 }, size: 'Medium', speed: 25, langs: ['Common', 'Dwarvish'],
    features: [dark(20), f(20, 'Dwarven Resilience', 'You have advantage on saving throws against poison, and poison damage is halved for you.', { resist: ['poison'] }), f(20, 'Dwarven Combat Training', 'You can use battleaxes, handaxes, light hammers and warhammers well.', { weapons: ['battleaxe', 'handaxe', 'light-hammer', 'warhammer'] }), f(20, 'Stonecunning', 'When you study old stonework, you count as proficient in History, and your proficiency bonus counts double.'), f(20, 'Steady Speed', 'Heavy armour never makes you slower.', { steady: true })],
    choices: [{ id: 'race.tool', kind: 'tool', name: 'Craft of your people', count: 1, page: 20, from: ['smiths-tools', 'brewers-supplies', 'masons-tools'] }],
    kinds: { hill: { ability: { wis: 1 }, features: [f(20, 'Dwarven Toughness', 'You have 1 more hit point for each level.', { hpLevel: 1 })] }, mountain: { ability: { str: 2 }, features: [f(20, 'Dwarven Armour Training', 'You can use light and medium armour well.', { armor: ['Light', 'Medium'] })] } },
  },
  elf: {
    ability: { dex: 2 }, size: 'Medium', speed: 30, langs: ['Common', 'Elvish'],
    features: [dark(23), f(23, 'Keen Senses', 'You are proficient in Perception.', { skills: ['perception'] }), fey(23), f(23, 'Trance', 'You do not sleep. Four hours of deep meditation give you the same rest as eight hours of sleep.')],
    kinds: {
      high: { ability: { int: 1 }, features: [f(23, 'Elf Weapon Training', 'You can use longswords, shortswords, shortbows and longbows well.', { weapons: ['longsword', 'shortsword', 'shortbow', 'longbow'] }), f(23, 'High Elf Cantrip', 'You know one cantrip of the wizard. You use Intelligence for it.')], choices: [lang('race.lang', 23)] },
      wood: { ability: { wis: 1 }, speed: 35, features: [f(24, 'Elf Weapon Training', 'You can use longswords, shortswords, shortbows and longbows well.', { weapons: ['longsword', 'shortsword', 'shortbow', 'longbow'] }), f(24, 'Fleet of Foot', 'Your speed is 35 feet.'), f(24, 'Mask of the Wild', 'You can try to hide behind leaves, rain, snow or mist, even if they cover you only a little.')] },
      drow: { ability: { cha: 1 }, features: [dark(24, 120), f(24, 'Sunlight Sensitivity', 'In direct sunlight, you have disadvantage on attack rolls and on Perception checks that need sight.'), f(24, 'Drow Magic', 'You know the cantrip dancing lights. You get more spells at levels 3 and 5. You use Charisma for them.'), f(24, 'Drow Weapon Training', 'You can use rapiers, shortswords and hand crossbows well.', { weapons: ['rapier', 'shortsword', 'hand-crossbow'] })] },
    },
  },
  halfling: {
    ability: { dex: 2 }, size: 'Small', speed: 25, langs: ['Common', 'Halfling'],
    features: [f(28, 'Lucky', 'When you roll a 1 on a d20 for an attack, a check or a saving throw, you can roll again. You must use the new roll.'), f(28, 'Brave', 'You have advantage on saving throws against being frightened.'), f(28, 'Halfling Nimbleness', 'You can move through the space of any creature that is larger than you.')],
    kinds: { lightfoot: { ability: { cha: 1 }, features: [f(28, 'Naturally Stealthy', 'You can try to hide behind a creature that is larger than you.')] }, stout: { ability: { con: 1 }, features: [f(28, 'Stout Resilience', 'You have advantage on saving throws against poison, and poison damage is halved for you.', { resist: ['poison'] })] } },
  },
  human: { ability: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, size: 'Medium', speed: 30, langs: ['Common'], features: [f(31, 'Good at Everything', 'Each of your ability scores is 1 higher.')], choices: [lang('race.lang', 31)],
    kinds: { variant: { ability: {}, features: [f(31, 'Variant Human', 'Two scores of your choice are 1 higher, and you get one skill and one feat. This is an optional rule, so ask your Game Master.')], choices: [{ id: 'race.ability', kind: 'ability', name: 'Two scores that are 1 higher', count: 2, page: 31, from: ['str', 'dex', 'con', 'int', 'wis', 'cha'] }, { id: 'race.skill', kind: 'skill', name: 'Extra skill', count: 1, page: 31 }] } } },
  dragonborn: {
    ability: { str: 2, cha: 1 }, size: 'Medium', speed: 30, langs: ['Common', 'Draconic'],
    features: [f(34, 'Breath Weapon', 'Use your action to breathe out the energy of your dragon. Everyone in the area makes a saving throw. They take 2d6 damage, or half of it if they succeed. The DC is 8 + your Constitution modifier + your proficiency bonus. You can do this once, and again after a short or long rest.'), f(34, 'Damage Resistance', 'Damage from the energy of your dragon is halved for you.')],
    choices: [{ id: 'race.dragon', kind: 'other', name: 'Dragon in your family', count: 1, page: 34, options: DRAGONS }],
  },
  gnome: {
    ability: { int: 2 }, size: 'Small', speed: 25, langs: ['Common', 'Gnomish'], features: [dark(37), f(37, 'Gnome Cunning', 'You have advantage on Intelligence, Wisdom and Charisma saving throws against magic.')],
    kinds: { forest: { ability: { dex: 1 }, features: [f(37, 'Natural Illusionist', 'You know the cantrip minor illusion. You use Intelligence for it.'), f(37, 'Speak with Small Beasts', 'You can share simple ideas with small animals.')] }, rock: { ability: { con: 1 }, features: [f(37, 'Artificer’s Lore', 'For History checks about magic items, alchemy and machines, add twice your proficiency bonus.'), f(37, 'Tinker', 'With one hour and 10 gp of material, you can build a tiny machine: a toy, a fire starter or a music box.', { tools: ['tinkers-tools'] })] } },
  },
  'half-elf': {
    ability: { cha: 2 }, size: 'Medium', speed: 30, langs: ['Common', 'Elvish'], features: [dark(39), fey(39)],
    choices: [{ id: 'race.ability', kind: 'ability', name: 'Two scores that are 1 higher', count: 2, page: 39, from: ['str', 'dex', 'con', 'int', 'wis'] }, { id: 'race.skill', kind: 'skill', name: 'Skill Versatility', count: 2, page: 39 }, lang('race.lang', 39)],
  },
  'half-orc': { ability: { str: 2, con: 1 }, size: 'Medium', speed: 30, langs: ['Common', 'Orc'], features: [dark(41), f(41, 'Menacing', 'You are proficient in Intimidation.', { skills: ['intimidation'] }), f(41, 'Relentless Endurance', 'When you fall to 0 hit points but do not die at once, you can stay at 1 hit point. You can do this once, and again after a long rest.'), f(41, 'Savage Attacks', 'When you score a critical hit with a melee weapon, roll one more damage die of the weapon.')] },
  tiefling: { ability: { cha: 2, int: 1 }, size: 'Medium', speed: 30, langs: ['Common', 'Infernal'], features: [dark(43), f(43, 'Hellish Resistance', 'Fire damage is halved for you.', { resist: ['fire'] }), f(43, 'Infernal Legacy', 'You know the cantrip thaumaturgy. You get more spells at levels 3 and 5. You use Charisma for them.')] },
};
/** The complete rules of a race such as "elf/high". */
export function raceRules(id: string): RaceRules | undefined {
  const [a, k] = id.split('/'), plain = RACE_RULES[a]; if (!plain) return undefined;
  // The variant human does not have the usual bonus of the human.
  const r = k === 'variant' ? { ...plain, ability: {}, features: [] } : plain;
  const kind = k ? r.kinds?.[k] : undefined, ability: Partial<Scores> = { ...r.ability }; for (const [q, n] of Object.entries(kind?.ability ?? {})) ability[q as keyof Scores] = (ability[q as keyof Scores] ?? 0) + n;
  // The better darkvision of the drow replaces the usual one.
  const features = [...r.features.filter((x) => !(k === 'drow' && x.name === 'Darkvision')), ...(kind?.features ?? [])];
  return { ability, size: r.size, speed: kind?.speed ?? r.speed, langs: r.langs, features, choices: [...(r.choices ?? []), ...(kind?.choices ?? [])] };
}
export const isLang = (x: string) => LANGS.includes(x);
