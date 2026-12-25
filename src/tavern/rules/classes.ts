/** What each class gives at level 1. All texts are short summaries that were written for this app. */
import { ALL_SKILLS, toolIds, type Ability, type ChoiceDef, type Feature, type Fx, type Opt } from './model';
import { DRAGONS } from './races';

export interface Casting { ability: Ability; cantrips: number; /** How many spells of level 1 a character knows or prepares. */ spells: number | 'mod'; how: 'knows' | 'prepares'; book?: number; slots: number; rest: 'long' | 'short' }
export interface ClassRules {
  page: number; armor: string[]; weapons: string[]; saves: [Ability, Ability]; skills: { count: number; from: string[] };
  /** The abilities from the most useful to the least useful. */ best: Ability[];
  features: Feature[]; choices?: ChoiceDef[]; subs?: Record<string, { features: Feature[]; choices?: ChoiceDef[] }>;
  casting?: Casting;
  /** The first equipment. Each group is one choice, and each choice is a list of things. "?" stands for a weapon or a tool that the player chooses. */
  kit: string[][][]; gold: [number, number]; /** Weapons that the app chooses if the player does not. */ arms: string[]; backgrounds: string[];
}
const f = (page: number, name: string, text: string, fx?: Fx): Feature => ({ page, name, text, fx });
const o = (id: string, name: string, text: string, fx?: Fx): Opt => ({ id, name, text, fx });
const all = ['Light', 'Medium', 'Heavy', 'Shield'], light = ['Light'], mid = ['Light', 'Medium', 'Shield'], few = ['dagger', 'dart', 'sling', 'quarterstaff', 'light-crossbow'], sly = ['Simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'];
const spells = (page: number, text: string) => f(page, 'Spellcasting', text), heavy = (page: number) => f(page, 'Bonus Proficiency', 'You can also use heavy armour well.', { armor: ['Heavy'] }), war = (page: number) => f(page, 'Bonus Proficiencies', 'You can also use martial weapons and heavy armour well.', { armor: ['Heavy'], weapons: ['Martial'] });

const STYLES: Opt[] = [
  o('archery', 'Archery', 'Your attack rolls with ranged weapons are 2 higher.', { rangedHit: 2 }), o('defense', 'Defence', 'Your Armour Class is 1 higher while you wear armour.', { acArmor: 1 }),
  o('dueling', 'Duelling', 'You deal 2 more damage with a melee weapon in one hand, if you hold no other weapon.', { duel: 2 }), o('great', 'Great Weapon Fighting', 'When a damage die of your two-handed melee weapon shows 1 or 2, you can roll it again once.'),
  o('protection', 'Protection', 'While you hold a shield, you can use your reaction to give disadvantage to an attack against someone next to you.'), o('two', 'Two-Weapon Fighting', 'When you attack with a second weapon, you add your ability modifier to that damage too.'),
];
const FOES = ['Aberrations', 'Beasts', 'Celestials', 'Constructs', 'Dragons', 'Elementals', 'Fey', 'Fiends', 'Giants', 'Monstrosities', 'Oozes', 'Plants', 'Undead', 'Two kinds of humanoids'].map((n) => ({ id: n.toLowerCase().replace(/ /g, '-'), name: n }));
const LANDS = ['Arctic', 'Coast', 'Desert', 'Forest', 'Grassland', 'Mountain', 'Swamp', 'Underdark'].map((n) => ({ id: n.toLowerCase(), name: n }));

export const CLASS_RULES: Record<string, ClassRules> = {
  barbarian: {
    page: 48, armor: mid, weapons: ['Simple', 'Martial'], saves: ['str', 'con'], skills: { count: 2, from: ['animal', 'athletics', 'intimidation', 'nature', 'perception', 'survival'] }, best: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
    features: [f(48, 'Rage', 'Use a bonus action to start a rage for 1 minute. You have advantage on Strength checks and Strength saving throws, your Strength attacks in melee deal 2 more damage, and bludgeoning, piercing and slashing damage is halved. You cannot do this in heavy armour, and you cannot cast spells while you rage. You can rage twice, and again after a long rest.'), f(48, 'Unarmoured Defence', 'Without armour, your Armour Class is 10 + your Dexterity modifier + your Constitution modifier. You can use a shield.', { bare: { base: 10, plus: ['dex', 'con'], shield: true } })],
    kit: [[['greataxe'], ['?martial-melee']], [['handaxe*2'], ['?simple']], [['explorers-pack', 'javelin*4']]], gold: [2, 10], arms: ['greatsword', 'battleaxe', 'maul', 'handaxe'], backgrounds: ['outlander', 'folk-hero', 'soldier', 'sailor'],
  },
  bard: {
    page: 53, armor: light, weapons: sly, saves: ['dex', 'cha'], skills: { count: 3, from: ALL_SKILLS }, best: ['cha', 'dex', 'con', 'wis', 'int', 'str'],
    features: [spells(52, 'You cast spells with Charisma. A musical instrument can be your focus, which replaces simple materials.'), f(53, 'Bardic Inspiration', 'Use a bonus action to inspire someone within 60 feet. In the next 10 minutes, they can add a d6 to one check, attack roll or saving throw. You can do this as many times as your Charisma modifier (at least once), and again after a long rest.')],
    choices: [{ id: 'class.tool', kind: 'tool', name: 'Musical instruments', count: 3, page: 52, from: toolIds('instrument') }], casting: { ability: 'cha', cantrips: 2, spells: 4, how: 'knows', slots: 2, rest: 'long' },
    kit: [[['rapier'], ['longsword'], ['?simple']], [['entertainers-pack'], ['diplomats-pack']], [['lute'], ['?instrument']], [['leather', 'dagger']]], gold: [5, 10], arms: ['dagger', 'light-crossbow'], backgrounds: ['entertainer', 'charlatan', 'noble', 'guild-artisan'],
  },
  cleric: {
    page: 58, armor: mid, weapons: ['Simple'], saves: ['wis', 'cha'], skills: { count: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] }, best: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
    features: [spells(58, 'You cast spells with Wisdom. You prepare your spells each day from the complete list of the cleric. Your holy symbol is your focus.')], casting: { ability: 'wis', cantrips: 3, spells: 'mod', how: 'prepares', slots: 2, rest: 'long' },
    subs: {
      knowledge: { features: [f(59, 'Blessings of Knowledge', 'You learn two languages and two skills about knowledge. Your proficiency bonus counts double for these skills.')], choices: [{ id: 'sub.lang', kind: 'lang', name: 'Blessings of Knowledge: languages', count: 2, page: 59 }, { id: 'sub.skill', kind: 'skill', name: 'Blessings of Knowledge: skills', count: 2, page: 59, from: ['arcana', 'history', 'nature', 'religion'], twice: true }] },
      life: { features: [heavy(60), f(60, 'Disciple of Life', 'When a spell of level 1 or higher heals someone, it gives back 2 more hit points, plus the level of the spell.')] },
      light: { features: [f(61, 'Bonus Cantrip', 'You also know the cantrip light.'), f(61, 'Warding Flare', 'When a creature within 30 feet attacks you, you can use your reaction to give disadvantage to the attack. You can do this as many times as your Wisdom modifier (at least once), and again after a long rest.')] },
      nature: { features: [f(62, 'Acolyte of Nature', 'You learn one more cantrip, from the list of the druid, and one skill about nature.'), heavy(62)], choices: [{ id: 'sub.skill', kind: 'skill', name: 'Acolyte of Nature', count: 1, page: 62, from: ['animal', 'nature', 'survival'] }] },
      tempest: { features: [war(62), f(62, 'Wrath of the Storm', 'When a creature within 5 feet hits you, you can use your reaction to strike back. It takes 2d8 lightning or thunder damage, or half of it with a Dexterity saving throw. You can do this as many times as your Wisdom modifier (at least once), and again after a long rest.')] },
      trickery: { features: [f(63, 'Blessing of the Trickster', 'Use your action to touch another person. For 1 hour, they have advantage on Stealth checks.')] },
      war: { features: [war(63), f(63, 'War Priest', 'When you use your action to attack, you can use a bonus action for one more weapon attack. You can do this as many times as your Wisdom modifier (at least once), and again after a long rest.')] },
    },
    kit: [[['mace'], ['warhammer!']], [['scale-mail'], ['leather'], ['chain-mail!']], [['light-crossbow', 'bolts'], ['?simple']], [['priests-pack'], ['explorers-pack']], [['shield', 'holy-symbol']]], gold: [5, 10], arms: ['mace', 'spear'], backgrounds: ['acolyte', 'hermit', 'folk-hero', 'sage'],
  },
  druid: {
    page: 66, armor: mid, weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'], saves: ['int', 'wis'], skills: { count: 2, from: ['arcana', 'animal', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] }, best: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
    features: [f(66, 'Druidic', 'You know the secret language of the druids, and you can leave hidden messages in it.', { langs: ['Druidic'], tools: ['herbalism-kit'] }), spells(66, 'You cast spells with Wisdom. You prepare your spells each day from the complete list of the druid.'), f(65, 'No Metal', 'Druids do not wear armour or use shields that are made of metal.')], casting: { ability: 'wis', cantrips: 2, spells: 'mod', how: 'prepares', slots: 2, rest: 'long' },
    kit: [[['shield'], ['?simple']], [['scimitar'], ['?simple-melee']], [['leather', 'explorers-pack', 'druidic-focus']]], gold: [2, 10], arms: ['quarterstaff', 'spear'], backgrounds: ['hermit', 'outlander', 'folk-hero', 'sage'],
  },
  fighter: {
    page: 72, armor: all, weapons: ['Simple', 'Martial'], saves: ['str', 'con'], skills: { count: 2, from: ['acrobatics', 'animal', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] }, best: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
    features: [f(72, 'Fighting Style', 'You have a special way to fight.'), f(72, 'Second Wind', 'Use a bonus action to get back 1d10 hit points, plus your fighter level. You can do this once, and again after a short or long rest.')], choices: [{ id: 'class.style', kind: 'other', name: 'Fighting Style', count: 1, page: 72, options: STYLES }],
    kit: [[['chain-mail'], ['leather', 'longbow', 'arrows']], [['?martial', 'shield'], ['?martial', '?martial']], [['light-crossbow', 'bolts'], ['handaxe*2']], [['dungeoneers-pack'], ['explorers-pack']]], gold: [5, 10], arms: ['longsword', 'battleaxe', 'warhammer', 'greatsword'], backgrounds: ['soldier', 'noble', 'folk-hero', 'sailor'],
  },
  monk: {
    page: 78, armor: [], weapons: ['Simple', 'shortsword'], saves: ['str', 'dex'], skills: { count: 2, from: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'] }, best: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    features: [f(78, 'Unarmoured Defence', 'Without armour and shield, your Armour Class is 10 + your Dexterity modifier + your Wisdom modifier.', { bare: { base: 10, plus: ['dex', 'wis'], shield: false } }), f(78, 'Martial Arts', 'You can use Dexterity for your fists and for monk weapons, which are shortswords and simple melee weapons that are not heavy or two-handed. Their damage die is at least a d4. After such an attack, you can hit once more with your fist as a bonus action. This works without armour and shield.', { martial: true })],
    choices: [{ id: 'class.tool', kind: 'tool', name: 'Craft or musical instrument', count: 1, page: 78, from: toolIds('artisan', 'instrument') }], kit: [[['shortsword'], ['?simple']], [['dungeoneers-pack'], ['explorers-pack']], [['dart*10']]], gold: [5, 1], arms: ['quarterstaff', 'spear'], backgrounds: ['hermit', 'acolyte', 'outlander', 'urchin'],
  },
  paladin: {
    page: 84, armor: all, weapons: ['Simple', 'Martial'], saves: ['wis', 'cha'], skills: { count: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] }, best: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
    features: [f(84, 'Divine Sense', 'Use your action to feel where celestials, fiends and undead are within 60 feet, and also holy or cursed places. You can do this 1 + your Charisma modifier times, and again after a long rest.'), f(84, 'Lay on Hands', 'You have a pool of 5 hit points for each level. Use your action to touch someone and give them any number of these points. For 5 points, you can cure a disease or a poison. The pool is full again after a long rest.')],
    kit: [[['?martial', 'shield'], ['?martial', '?martial']], [['javelin*5'], ['?simple-melee']], [['priests-pack'], ['explorers-pack']], [['chain-mail', 'holy-symbol']]], gold: [5, 10], arms: ['longsword', 'warhammer', 'greatsword', 'mace'], backgrounds: ['noble', 'soldier', 'acolyte', 'folk-hero'],
  },
  ranger: {
    page: 91, armor: mid, weapons: ['Simple', 'Martial'], saves: ['str', 'dex'], skills: { count: 3, from: ['animal', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] }, best: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
    features: [f(91, 'Favoured Enemy', 'You have advantage when you follow the tracks of your favoured enemies, and when you try to remember facts about them. You also learn one language that they speak.'), f(91, 'Natural Explorer', 'You know one kind of land very well. There, your proficiency bonus counts double for Intelligence and Wisdom checks with your skills. Your group travels faster, does not get lost and finds more food.')],
    choices: [{ id: 'class.foe', kind: 'other', name: 'Favoured Enemy', count: 1, page: 91, options: FOES }, { id: 'class.lang', kind: 'lang', name: 'Language of your enemies', count: 1, page: 91 }, { id: 'class.land', kind: 'other', name: 'Natural Explorer', count: 1, page: 91, options: LANDS }],
    kit: [[['scale-mail'], ['leather']], [['shortsword*2'], ['?simple-melee', '?simple-melee']], [['dungeoneers-pack'], ['explorers-pack']], [['longbow', 'arrows']]], gold: [5, 10], arms: ['handaxe', 'dagger'], backgrounds: ['outlander', 'folk-hero', 'hermit', 'sailor'],
  },
  rogue: {
    page: 96, armor: light, weapons: sly, saves: ['dex', 'int'], skills: { count: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight', 'stealth'] }, best: ['dex', 'con', 'cha', 'int', 'wis', 'str'],
    features: [f(96, 'Expertise', 'Your proficiency bonus counts double for two of your skills, or for one skill and thieves’ tools.', { tools: ['thieves-tools'] }), f(96, 'Sneak Attack', 'Once on each turn, you deal 1d6 more damage when you hit with a finesse or ranged weapon. You need advantage on the attack, or a friend must be within 5 feet of the target. It does not work if you have disadvantage.'), f(96, 'Thieves’ Cant', 'You know the secret words and signs of thieves.', { langs: ['Thieves’ Cant'] })],
    choices: [{ id: 'class.expert', kind: 'expert', name: 'Expertise', count: 2, page: 96, help: 'You can choose only from what you are already proficient in.' }],
    kit: [[['rapier'], ['shortsword']], [['shortbow', 'arrows'], ['shortsword']], [['burglars-pack'], ['dungeoneers-pack'], ['explorers-pack']], [['leather', 'dagger*2', 'thieves-tools']]], gold: [4, 10], arms: ['dagger'], backgrounds: ['criminal', 'urchin', 'charlatan', 'sailor'],
  },
  sorcerer: {
    page: 101, armor: [], weapons: few, saves: ['con', 'cha'], skills: { count: 2, from: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'] }, best: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    features: [spells(101, 'You cast spells with Charisma. An arcane focus replaces simple materials.')], casting: { ability: 'cha', cantrips: 4, spells: 2, how: 'knows', slots: 2, rest: 'long' },
    subs: {
      draconic: { features: [f(102, 'Dragon Ancestor', 'You can speak, read and write Draconic. Your proficiency bonus counts double for Charisma checks with dragons.', { langs: ['Draconic'] }), f(102, 'Draconic Resilience', 'You have 1 more hit point for each level. Without armour, your Armour Class is 13 + your Dexterity modifier.', { hpLevel: 1, bare: { base: 13, plus: ['dex'], shield: true } })], choices: [{ id: 'sub.dragon', kind: 'other', name: 'Dragon Ancestor', count: 1, page: 102, options: DRAGONS.map((d) => ({ id: d.id, name: d.name, text: `${d.text!.split(' ')[0]} damage` })) }] },
      wild: { features: [f(103, 'Wild Magic Surge', 'After you cast a spell of level 1 or higher, the GM can ask you to roll a d20. On a 1, something surprising happens. The table is in the book.'), f(103, 'Tides of Chaos', 'You can give yourself advantage on one attack roll, check or saving throw. You can do this once, and again after a long rest or after a Wild Magic Surge.')] },
    },
    kit: [[['light-crossbow', 'bolts'], ['?simple']], [['component-pouch'], ['arcane-focus']], [['dungeoneers-pack'], ['explorers-pack']], [['dagger*2']]], gold: [3, 10], arms: ['quarterstaff'], backgrounds: ['hermit', 'charlatan', 'noble', 'outlander'],
  },
  warlock: {
    page: 107, armor: light, weapons: ['Simple'], saves: ['wis', 'cha'], skills: { count: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] }, best: ['cha', 'con', 'dex', 'wis', 'int', 'str'],
    features: [f(107, 'Pact Magic', 'You cast spells with Charisma. You have only a few spell slots, but they come back after a short rest. An arcane focus replaces simple materials.')], casting: { ability: 'cha', cantrips: 2, spells: 2, how: 'knows', slots: 1, rest: 'short' },
    subs: {
      archfey: { features: [f(108, 'Fey Presence', 'Use your action to charm or frighten all creatures in a 10-foot cube that starts at you, until the end of your next turn. A Wisdom saving throw stops this. You can do this once, and again after a short or long rest.')] },
      fiend: { features: [f(109, 'Dark One’s Blessing', 'When you reduce an enemy to 0 hit points, you get temporary hit points: your Charisma modifier + your warlock level (at least 1).')] },
      oldone: { features: [f(110, 'Awakened Mind', 'You can speak into the mind of any creature that you see within 30 feet, if it understands a language.')] },
    },
    kit: [[['light-crossbow', 'bolts'], ['?simple']], [['component-pouch'], ['arcane-focus']], [['scholars-pack'], ['dungeoneers-pack']], [['leather', '?simple', 'dagger*2']]], gold: [4, 10], arms: ['quarterstaff', 'mace'], backgrounds: ['charlatan', 'criminal', 'sage', 'noble'],
  },
  wizard: {
    page: 114, armor: [], weapons: few, saves: ['int', 'wis'], skills: { count: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] }, best: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
    features: [spells(114, 'You cast spells with Intelligence. Your spellbook holds six spells of level 1, and each day you prepare some of them. An arcane focus replaces simple materials.'), f(115, 'Arcane Recovery', 'Once a day, after a short rest, you get back some used spell slots. Their levels together can be up to half of your wizard level, rounded up.')], casting: { ability: 'int', cantrips: 3, spells: 'mod', how: 'prepares', book: 6, slots: 2, rest: 'long' },
    kit: [[['quarterstaff'], ['dagger']], [['component-pouch'], ['arcane-focus']], [['scholars-pack'], ['explorers-pack']], [['spellbook']]], gold: [4, 10], arms: ['dagger'], backgrounds: ['sage', 'hermit', 'noble', 'guild-artisan'],
  },
};
