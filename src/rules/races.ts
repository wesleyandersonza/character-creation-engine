import type { Ability, Feature } from './types';
import { ABILITY_NAMES } from './skills';
import { f } from './helpers';

export interface NaturalAttack { name: string; dice: string; type: string; ability: Ability }
/** An increase that the player places. Without "from", every ability is possible. */
export interface Raise { add: number; from?: Ability[] }
export interface Lineage {
  id: string;
  name: string;
  page: number;
  blurb: string;
  ability: Partial<Record<Ability, number>>;
  /** Increases that the player places on abilities of their choice. */
  abilityChoice?: Raise[];
  skillChoice?: { count: number; from: string[] };
  traits: Feature[];
}
export interface Race extends Lineage {
  faction: 'Alliance' | 'Horde' | 'Independent';
  size: 'Medium' | 'Small';
  speed: number;
  languages: string[];
  extraLanguages: number;
  /** The player may place two of the increases on the same ability. */
  twice?: boolean;
  /** Heavy armour does not slow this race down. */
  steady?: boolean;
  attacks?: NaturalAttack[];
  names: string[];
  subraces: (Lineage & { faction?: string; languages?: string[] })[];
}

const ALL_SKILLS = ['acrobatics', 'animal', 'arcana', 'athletics', 'deception', 'history', 'insight', 'intimidation', 'investigation', 'medicine', 'nature', 'perception', 'performance', 'persuasion', 'religion', 'sleight', 'stealth', 'survival'];
const WILD = ['animal', 'nature', 'perception', 'stealth', 'survival'];
const MIND = ['arcana', 'history', 'investigation', 'nature', 'religion'];

const dark = (page: number) =>
  f(1, page, 'Darkvision', 'passive', 'You can see in dim light within 60 feet as if it were bright light, and in darkness as if it were dim light. In darkness you see only shades of grey.', { fx: { senses: ['Darkvision 60 ft'] } });
const superDark = (page: number) =>
  f(1, page, 'Superior Darkvision', 'passive', 'Your darkvision reaches 120 feet.', { fx: { senses: ['Darkvision 120 ft'] } });
const build = (page: number) => f(1, page, 'Powerful Build', 'passive', 'You count as one size larger when you work out how much you can carry, push, drag or lift.');
const half = (page: number, name: string, type: string) => f(1, page, name, 'passive', `You take half damage from ${type.toLowerCase()} damage.`, { fx: { resist: [type] } });

export const RACES: Race[] = [
  {
    id: 'human', name: 'Human', page: 8, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Brave and adaptable people who founded the Alliance.',
    ability: {}, abilityChoice: [{ add: 1 }, { add: 1 }, { add: 1 }], twice: true, languages: ['Common'], extraLanguages: 1, skillChoice: { count: 1, from: ALL_SKILLS },
    names: ['Aurius Godwin', 'Ilsa Cordell', 'Osric Stanford', 'Lydie Camden', 'Galen Brewston', 'Helena Ledger', 'Jesper Ayrole', 'Mara Swale'],
    traits: [
      f(1, 9, 'Diplomacy', 'passive', 'You are proficient in the Persuasion skill.', { fx: { skills: ['persuasion'] } }),
      f(1, 9, 'Versatility', 'passive', 'You are proficient in one extra skill and with one tool of your choice. Write the tool under “Other proficiencies”.'),
      f(1, 9, 'The Human Spirit', 'special', 'When an attack roll, ability check or saving throw fails, you can roll it again with advantage. You also get this use back when one of these rolls fails with a natural 1.', { uses: { max: 1, reset: 'short' } }),
    ], subraces: [],
  },
  {
    id: 'dwarf', name: 'Dwarf', page: 10, faction: 'Alliance', size: 'Medium', speed: 25, steady: true,
    blurb: 'Tough mountain folk who love stone, steel and a good fire.',
    ability: { con: 2 }, languages: ['Common', 'Dwarven'], extraLanguages: 0,
    names: ['Garrim Thunderforge', 'Helge Broadmail', 'Barab Thornsteel', 'Krona Hammergrim', 'Wendel Madpride', 'Imli Thunderforge'],
    traits: [
      f(1, 11, 'Steady Pace', 'passive', 'Heavy armour does not reduce your speed.'),
      dark(11),
      f(1, 11, 'Dwarven Resilience', 'passive', 'You have advantage on saving throws against poison. You take half damage from poison.', { fx: { resist: ['Poison'], adv: ['Advantage against poison'] } }),
    ],
    subraces: [
      {
        id: 'dark-iron', name: 'Dark Iron', page: 11, blurb: 'Cunning dwarves with fire in their blood.', ability: { int: 1 },
        traits: [
          f(1, 11, 'Fireblood', 'action', 'You cast Lesser Restoration on yourself. From level 9, you can cast Greater Restoration on yourself in its place.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['Lesser Restoration'] } }),
          half(11, 'Forged in Flames', 'Fire'), superDark(11),
          f(1, 11, 'Masters of the Forge', 'passive', 'You are proficient with smith’s tools. If you already have this proficiency, you add double your proficiency bonus.', { fx: { profs: ['Smith’s tools'] } }),
        ],
      },
      {
        id: 'ironforge', name: 'Ironforge', page: 11, blurb: 'Disciplined dwarves of the snowy mountains.', ability: { str: 1 },
        traits: [
          f(1, 11, 'Dwarven Toughness', 'passive', 'You have 1 extra hit point for each of your levels.', { fx: { hpPerLevel: 1 } }),
          f(1, 11, 'Ironforge Training', 'passive', 'You are proficient with light armour, battleaxes, heavy crossbows and firearms.', { fx: { profs: ['Light armour', 'Battleaxes', 'Heavy crossbows', 'Firearms'] } }),
          f(1, 11, 'Stoneform', 'reaction', 'When a melee weapon hits you, you take half damage from bludgeoning, piercing and slashing attacks until the start of your next turn.', { uses: { max: 1, reset: 'short' } }),
        ],
      },
      {
        id: 'wildhammer', name: 'Wildhammer', page: 11, blurb: 'Untamed dwarves who ride gryphons.', ability: { wis: 1 },
        traits: [
          f(1, 11, 'Brave Beyond Reason', 'passive', 'You have advantage on saving throws against being frightened.', { fx: { adv: ['Advantage against being frightened'] } }),
          f(1, 11, 'Gryphon Rider', 'passive', 'You are proficient in Animal Handling. You have advantage on Animal Handling checks with gryphons.', { fx: { skills: ['animal'] } }),
          f(1, 11, 'Masters of the Aerie', 'passive', 'You know the cantrip Gust. From level 5, you can also cast Gust of Wind once a day. You use Constitution for these spells, or the spellcasting ability of your class.', { fx: { spells: ['Gust', 'Gust of Wind'] } }),
        ],
      },
    ],
  },
  {
    id: 'night-elf', name: 'Night Elf', page: 12, faction: 'Alliance', size: 'Medium', speed: 35,
    blurb: 'Ancient forest people who follow the moon goddess Elune.',
    ability: { int: 1 }, abilityChoice: [{ add: 2, from: ['dex', 'wis'] }], languages: ['Common', 'Darnassian'], extraLanguages: 0,
    names: ['Eiron Moonlance', 'Astaia Shadewhisper', 'Lanoth Briarbow', 'Keina Nightrunner', 'Andissiel Moonblade', 'Alathea Bearwalker'],
    traits: [
      dark(13), half(13, 'Nature Resistance', 'Poison'),
      f(1, 13, 'Wispsoul', 'passive', 'When you drop to 0 hit points, you start with one successful death saving throw. When you reach your third success, you also regain 1 hit point.'),
      f(1, 13, 'Shadowmeld', 'bonus', 'In dim light or darkness, you become invisible until you move, take an action or use a reaction.', { uses: { max: 1, reset: 'short' } }),
      f(1, 13, 'Kaldorei Weapon Training', 'passive', 'You are proficient with longbows, kaldorei moonglaives and kaldorei moon swords.', { fx: { profs: ['Longbows', 'Kaldorei moonglaives', 'Kaldorei moon swords'] } }),
    ], subraces: [],
  },
  {
    id: 'gnome', name: 'Gnome', page: 14, faction: 'Alliance', size: 'Small', speed: 25,
    blurb: 'Small, curious inventors who are loyal to their friends.',
    ability: { int: 2 }, abilityChoice: [{ add: 1, from: ['str', 'dex', 'con', 'wis', 'cha'] }], languages: ['Common', 'Gnomish'], extraLanguages: 0,
    names: ['Kazbo Greatgear', 'Fixi Airslicer', 'Mikosh Togglefield', 'Nefti Spinpistol', 'Finlis Bombtosser', 'Mekin Stormhammer'],
    traits: [dark(15)],
    subraces: [
      {
        id: 'gnomeregan', name: 'Gnomeregan', page: 15, blurb: 'Clever builders who lost their underground city.', ability: {}, skillChoice: { count: 1, from: MIND },
        traits: [
          f(1, 15, 'Escape Artist', 'passive', 'You can move through the space of any creature that is larger than you. You have advantage on rolls to escape when you are grappled or restrained.', { fx: { adv: ['Advantage to escape a grapple or restraint'] } }),
          f(1, 15, 'Expansive Mind', 'passive', 'You are proficient in one Intelligence skill of your choice. You also add double your proficiency bonus to one Intelligence skill that you are proficient in. Choose that skill on the sheet and set it to “double”.'),
          f(1, 15, 'Arcane Resistance', 'passive', 'You have advantage on Intelligence and Wisdom saving throws against spells.', { fx: { adv: ['Advantage on Intelligence and Wisdom saves against spells'] } }),
        ],
      },
      {
        id: 'mechagnome', name: 'Mechagnome', page: 15, blurb: 'Gnomes who rebuilt parts of their bodies as machines.', ability: {},
        traits: [
          f(1, 15, 'Emergency Failsafe', 'reaction', 'When you drop to 0 hit points, you can spend Hit Dice at once to regain hit points. You can spend as many as your proficiency bonus. You can do this once in each fight.'),
          f(1, 15, 'Hyper-Organic Light Originator', 'passive', 'You know the cantrip Minor Illusion. From level 3, you can also cast Mirror Image once between long rests.', { fx: { spells: ['Minor Illusion', 'Mirror Image'] } }),
          f(1, 15, 'Mastercraft', 'passive', 'You always have every artisan’s tool with you, and you are proficient with all of them.', { fx: { profs: ['All artisan’s tools'] } }),
          f(1, 15, 'Maintenance Mode', 'passive', 'You do not sleep. During a long rest, you repair yourself for 3 hours and have disadvantage on Perception checks in that time. If something interrupts the rest, you continue it and do not start again.'),
        ],
      },
    ],
  },
  {
    id: 'draenei', name: 'Draenei', page: 16, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Exiles from another world who are guided by the holy naaru.',
    ability: { wis: 2 }, languages: ['Common', 'Draenei'], extraLanguages: 0,
    names: ['Meolphi', 'Eshaatt', 'Broruk', 'Asara', 'Ocdam', 'Nerii', 'Midirgerd', 'Velbus'],
    traits: [half(17, 'Shadow Resistance', 'Necrotic')],
    subraces: [
      {
        id: 'exodar', name: 'Exodar', page: 17, blurb: 'Survivors of the ship that crashed on Azeroth.', ability: { str: 1 },
        traits: [
          f(1, 17, 'Gemcutting', 'passive', 'You are proficient with jeweler’s tools.', { fx: { profs: ['Jeweler’s tools'] } }),
          f(1, 17, 'Gift of the Naaru', 'bonus', 'A friend next to you regains hit points equal to your level plus your proficiency bonus. The friend regains the same amount again at the start of their turn.', { uses: { max: 1, reset: 'short' } }),
          f(1, 17, 'Heroic Presence', 'special', 'You cast Heroism or Divine Favor without a spell slot. You use Wisdom for this spell.', { uses: { max: 1, reset: 'short' }, fx: { spells: ['Heroism', 'Divine Favor'] } }),
        ],
      },
      {
        id: 'lightforged', name: 'Lightforged', page: 17, blurb: 'Soldiers whose bodies are filled with holy light.', ability: { cha: 1 },
        traits: [
          f(1, 17, 'Forged of Light', 'passive', 'You are proficient with smith’s tools. While you wear armour, you gain +1 to your Armour Class.', { fx: { profs: ['Smith’s tools'], armorAC: 1 } }),
          half(17, 'Holy Resistance', 'Radiant'),
          f(1, 17, 'Light’s Judgment', 'passive', 'You know the cantrip Light. From level 3 you can cast Guiding Bolt once between long rests, and from level 5 also Branding Smite. The spell level is half of your character level, rounded up. You use Wisdom for these spells.', { fx: { spells: ['Light', 'Guiding Bolt', 'Branding Smite'] } }),
        ],
      },
    ],
  },
  {
    id: 'worgen', name: 'Worgen', page: 18, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'People of Gilneas who can become wolves.',
    ability: { str: 2, dex: 1 }, languages: ['Common'], extraLanguages: 1, skillChoice: { count: 1, from: WILD },
    attacks: [{ name: 'Bite (worgen form)', dice: '1d6', type: 'piercing', ability: 'str' }],
    names: ['Tobias Greymane', 'Celestine Mistmantle', 'Vincent Darkwalker', 'Tess Hayward', 'Gerard Moonfang', 'Amelia Bloodfang'],
    traits: [
      dark(19),
      f(1, 19, 'Two Forms', 'special', 'In 1 minute you take your human form. You return to your worgen form at any time on your turn, without an action. If you attack or use a worgen trait as a human, you change back at once.'),
      f(1, 19, 'Worgen Form', 'passive', 'As a worgen, your speed is 35 feet and you can climb 20 feet. You can bite for 1d6 plus your Strength modifier piercing damage. You have advantage on Perception checks that use smell.', { fx: { adv: ['Advantage on Perception with smell (worgen form)'] } }),
      f(1, 19, 'Running Wild', 'bonus', 'You take the Dash and the Disengage actions together. Your speed is also 10 feet higher for 1 minute. You must be in worgen form.', { uses: { max: 1, reset: 'short' } }),
    ], subraces: [],
  },
  {
    id: 'void-elf', name: 'Void Elf', page: 20, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Elves who study the whispering power of the void.',
    ability: { dex: 2 }, abilityChoice: [{ add: 1, from: ['con', 'int'] }], languages: ['Common', 'Thalassian'], extraLanguages: 0,
    names: ['Mariel Voidworn', 'Freja Duskblood', 'Viridiel Gloomwalker', 'Coria Darkvein', 'Eraeth Morncloud', 'Setori Voidheart'],
    traits: [
      dark(21), half(21, 'Chill of Night', 'Necrotic'),
      f(1, 21, 'Preternatural Calm', 'passive', 'You add your proficiency bonus to saving throws that keep your concentration. You add it even if you are already proficient in Constitution saving throws.', { fx: { adv: ['Add your proficiency bonus to concentration saves'] } }),
      f(1, 21, 'Spatial Rift', 'bonus', 'You open a rift in an empty space that you can see within 30 feet. You teleport there with your reaction when you take damage, or at the start of your next turn. When you teleport, you take half of all damage until the start of your next turn, including the damage that caused it.', { uses: { max: 1, reset: 'long' } }),
    ], subraces: [],
  },
  {
    id: 'orc', name: 'Orc', page: 25, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Strong and proud clans who value honour above all.',
    ability: {}, abilityChoice: [{ add: 1, from: ['str', 'con'] }], languages: ['Common', 'Orcish'], extraLanguages: 0,
    names: ['Drog Steelflame', 'Igrim Foebinder', 'Karg Twinthunder', 'Zuri Aridfire', 'Thurg Coldbrass', 'Sherge Gravepride'],
    traits: [
      dark(26),
      f(1, 26, 'Hardiness', 'special', 'When you would drop to 0 hit points but not die, you keep 1 hit point.', { uses: { max: 1, reset: 'long' } }),
      f(1, 26, 'Blood Fury', 'bonus', 'For as many rounds as your proficiency bonus, you deal extra damage once on each of your turns. The extra damage is half of your level. The first damage that you take in each round also rises by this amount.', { uses: { max: 1, reset: 'long' } }),
    ],
    subraces: [
      {
        id: 'hunter-clan', name: 'Hunter Clans', page: 26, blurb: 'Patient ambushers such as the Shattered Hand.', ability: { dex: 2 },
        traits: [
          f(1, 26, 'Agility', 'special', 'When you move in combat, you can double your speed until the end of the turn. You can do this again after a turn on which you do not move.'),
          f(1, 26, 'Ambusher', 'passive', 'You are proficient in the Stealth skill.', { fx: { skills: ['stealth'] } }),
        ],
      },
      {
        id: 'mystic-clan', name: 'Mystic Clans', page: 26, blurb: 'Quiet nomads who speak with spirits and shadow.', ability: { wis: 2 },
        traits: [
          f(1, 26, 'Ancestral Call', 'special', 'You cast Augury without a spell slot or materials. You use Wisdom for this spell.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['Augury'] } }),
          f(1, 26, 'Mystic Lore', 'passive', 'You know one shaman cantrip of your choice. Add it in the Spells tab.'),
        ],
      },
      {
        id: 'warrior-clan', name: 'Warrior Clans', page: 26, blurb: 'Fierce fighters such as the Warsong and the Frostwolves.', ability: { str: 1, con: 1 },
        traits: [build(26), f(1, 26, 'Savage Attacks', 'passive', 'When a damage die for your melee weapon shows 1, you can roll it again. You must use the new roll.')],
      },
    ],
  },
  {
    id: 'forsaken', name: 'Forsaken', page: 27, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Undead people who won back their free will.',
    ability: { con: 1 }, abilityChoice: [{ add: 2 }], languages: ['Common', 'Gutterspeak'], extraLanguages: 0,
    names: ['Alexi Barton', 'Jandice Camden', 'Norwyn Godwin', 'Illucia Hayden', 'Othmar Grave', 'Malina Barton'],
    traits: [
      f(1, 28, 'Cannibalism', 'special', 'You eat from the body of a humanoid that died in the last hour. This takes 1 minute. You regain hit points equal to your level plus your Constitution modifier.', { uses: { max: 1, reset: 'short' } }),
      f(1, 28, 'Touch of the Grave', 'passive', 'You do not sleep. Four hours of quiet rest give you the same benefit as 8 hours of sleep.'),
      f(1, 28, 'Undead', 'passive', 'You are both a humanoid and an undead. You need no food or water, and you can hold your breath three times as long. You take half damage from poison and have advantage on saving throws against being poisoned.', { fx: { resist: ['Poison'], adv: ['Advantage against being poisoned'] } }),
      f(1, 28, 'Will of the Forsaken', 'special', 'When a saving throw against fear, charm or sleep fails, you roll it again with advantage. You must use the new roll.', { uses: { max: 1, reset: 'short' } }),
      f(1, 28, 'Resolve of Lordaeron', 'passive', 'You are proficient in Constitution saving throws. If your class already gives you this, choose another saving throw and mark it on the sheet.', { fx: { saves: ['con'] } }),
    ], subraces: [],
  },
  {
    id: 'tauren', name: 'Tauren', page: 29, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Large, gentle bull folk who honour the Earth Mother.',
    ability: { con: 1 }, languages: ['Common', 'Taur-ahe'], extraLanguages: 0,
    attacks: [{ name: 'Horns', dice: '1d6', type: 'piercing', ability: 'str' }],
    names: ['Turok Thunderhoof', 'Atepa Stormhorn', 'Hruon Plainstalker', 'Pakuna Spiritwalker', 'Garaddon Stonebreaker', 'Halona Quillsplitter'],
    traits: [
      f(1, 30, 'Horns', 'passive', 'You can attack with your horns. They deal 1d6 plus your Strength modifier piercing damage.'),
      build(30),
      f(1, 30, 'Tauren Weapon Training', 'passive', 'You are proficient with halberds, tauren totems, shortbows and longbows.', { fx: { profs: ['Halberds', 'Tauren totems', 'Shortbows', 'Longbows'] } }),
    ],
    subraces: [
      {
        id: 'highmountain', name: 'Highmountain', page: 30, blurb: 'Mountain tauren with great antlers.', ability: { wis: 2 },
        traits: [
          f(1, 30, 'Bull Rush', 'special', 'You use your movement to run in a straight line through your enemies, up to half of your speed. Make one Athletics check. Each creature on your way falls prone if your result is higher than its Strength saving throw.', { uses: { max: 1, reset: 'long' } }),
          f(1, 30, 'Rugged Tenacity', 'reaction', 'When you take damage, you roll 1d12 and add your Constitution modifier. The damage is lower by this amount.', { uses: { max: 1, reset: 'short' } }),
          f(1, 30, 'Pride of Ironhorn', 'passive', 'You are proficient with the prospector’s kit.', { fx: { profs: ['Prospector’s kit'] } }),
        ],
      },
      {
        id: 'mulgore', name: 'Mulgore', page: 30, blurb: 'Honourable hunters of the golden plains.', ability: { str: 2 },
        traits: [
          f(1, 30, 'Endurance', 'passive', 'You have 1 extra hit point for each of your levels.', { fx: { hpPerLevel: 1 } }),
          f(1, 30, 'War Stomp', 'bonus', 'You stamp on the ground and cast Earth Tremor. You use Constitution for this spell.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['Earth Tremor'] } }),
          f(1, 30, 'Cultivation', 'passive', 'You are proficient with the herbalism kit.', { fx: { profs: ['Herbalism kit'] } }),
        ],
      },
    ],
  },
  {
    id: 'troll', name: 'Troll', page: 31, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Quick, superstitious tribes whose wounds close fast.',
    ability: { dex: 1 }, languages: ['Common', 'Zandali'], extraLanguages: 0,
    names: ['Vol', 'Xullah', 'Maaho', 'Zhokre', 'Vazkono', 'Mith', 'Akash', 'Ruso'],
    traits: [
      dark(32),
      f(1, 32, 'Regeneration', 'passive', 'When you spend Hit Dice in a short rest, you add double your Constitution modifier.'),
      f(1, 32, 'Berserking', 'passive', 'When your attack is a critical hit, you roll one damage die one extra time and add it.'),
    ],
    subraces: [
      {
        id: 'amani', name: 'Amani (Forest)', page: 32, blurb: 'Green trolls of the deep woods.', ability: { con: 1, dex: 1 }, skillChoice: { count: 2, from: WILD },
        traits: [f(1, 32, 'Mask of the Wild', 'passive', 'You have advantage on Stealth checks when plants partly cover you.', { fx: { adv: ['Advantage on Stealth among plants'] } })],
      },
      {
        id: 'drakkari', name: 'Drakkari (Ice)', page: 32, blurb: 'Hard trolls from the frozen north.', ability: { str: 2 }, faction: 'Independent',
        traits: [half(32, 'Frostworn Skin', 'Cold'), build(32), f(1, 32, 'Tundra Walker', 'passive', 'Difficult terrain of ice or snow does not slow you down.')],
      },
      {
        id: 'darkspear', name: 'Darkspear (Jungle)', page: 32, blurb: 'Fierce trolls who know the secrets of voodoo.', ability: { wis: 2 },
        traits: [
          f(1, 32, 'Gurubashi Weapon Training', 'passive', 'You are proficient with handaxes, javelins and spears.', { fx: { profs: ['Handaxes', 'Javelins', 'Spears'] } }),
          f(1, 32, 'Beast Slaying', 'passive', 'You have advantage on Wisdom checks against beasts.', { fx: { adv: ['Advantage on Wisdom checks against beasts'] } }),
          f(1, 32, 'Voodoo Shuffle', 'passive', 'Your speed is 35 feet. Difficult terrain that is not magical does not slow you down.', { fx: { setSpeed: 35 } }),
        ],
      },
      {
        id: 'zandalari', name: 'Zandalari', page: 32, blurb: 'Proud trolls who serve the loa, their spirit gods.', ability: { cha: 2 },
        traits: [
          f(1, 32, 'Ancient Lore', 'passive', 'You are proficient in the History skill.', { fx: { skills: ['history'] } }),
          f(1, 32, 'Loa’s Embrace', 'passive', 'You know the cantrip Guidance. From level 3 you can cast Guiding Hand once between long rests, and from level 5 also Enhance Ability. You use Wisdom for these spells. The hand looks like a tiny animal of your loa.', { fx: { spells: ['Guidance', 'Guiding Hand', 'Enhance Ability'] } }),
        ],
      },
    ],
  },
  {
    id: 'blood-elf', name: 'Blood Elf', page: 33, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Elegant elves who live from the magic of the Sunwell.',
    ability: { dex: 2, int: 1 }, languages: ['Common', 'Thalassian'], extraLanguages: 1,
    names: ['Athaniar Coldtrail', 'Driana Dawntrick', 'Malanior Solarmind', 'Melanion Glowvein', 'Tharama Nightfeast', 'Amorly Darkgift'],
    traits: [
      dark(34),
      f(1, 34, 'Arcane Affinity', 'passive', 'You are proficient in the Arcana skill.', { fx: { skills: ['arcana'] } }),
      f(1, 34, 'Arcane Torrent', 'action', 'You cast Dispel Magic on an enemy within 5 feet. If it works, you get back mana equal to your proficiency bonus, or 1 point of the power that your class uses. You use Intelligence for this spell.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['Dispel Magic'] } }),
      f(1, 34, 'Cantrip', 'passive', 'You know one mage cantrip that does not deal damage. Add it in the Spells tab. You use Intelligence for it.'),
      f(1, 34, 'Quel’dorei Weapon Training', 'passive', 'You are proficient with longbows, sin’dorei warblades and warglaives.', { fx: { profs: ['Longbows', 'Sin’dorei warblades', 'Warglaives'] } }),
    ], subraces: [],
  },
  {
    id: 'goblin', name: 'Goblin', page: 35, faction: 'Horde', size: 'Small', speed: 25,
    blurb: 'Fast-talking traders with a pocket full of explosives.',
    ability: { int: 1 }, abilityChoice: [{ add: 2, from: ['cha', 'dex'] }], languages: ['Common', 'Goblin'], extraLanguages: 1,
    names: ['Fivinkle Cogbeast', 'Klasi Saltsnipe', 'Gilmaxle Brokenblast', 'Twinkle Slyfire', 'Rolaz Shifttale', 'Teexma Deadknob'],
    traits: [
      dark(36),
      f(1, 36, 'Best Deals Anywhere', 'passive', 'You have advantage on checks to find out what an item is worth.'),
      f(1, 36, 'Goblin Engineering', 'bonus', 'You are proficient with tinker’s tools. You can also use one of two rockets. Rocket Jump sends you up to 20 feet in any direction, and enemies cannot make opportunity attacks. Rocket Blast hits a creature within 30 feet: it makes a DC 15 Dexterity saving throw. On a failure it takes 1d12 fire damage for each point of your proficiency bonus and is blinded for one round. On a success it takes half.', { uses: { max: 1, reset: 'short' }, fx: { profs: ['Tinker’s tools'] } }),
      f(1, 36, 'Living Through Chemistry', 'passive', 'You are proficient with alchemist’s supplies.', { fx: { profs: ['Alchemist’s supplies'] } }),
      f(1, 36, 'Mechanical Familiarity', 'passive', 'You are proficient with firearms.', { fx: { profs: ['Firearms'] } }),
      f(1, 36, 'Time is Money', 'bonus', 'You shout at a friend. The friend can use a reaction to move up to their speed.', { uses: { max: 1, reset: 'short' } }),
    ], subraces: [],
  },
  {
    id: 'nightborne', name: 'Nightborne', page: 37, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Elves of a hidden city, changed by its ancient magic.',
    ability: { dex: 1, int: 2 }, languages: ['Common', 'Shalassian'], extraLanguages: 0,
    names: ['Silgryn Luneastre', 'Arluelle Astravar', 'Vanthir Moonblade', 'Noressa Silverleaf', 'Absolon Swiftmeadow', 'Theryn Astravar'],
    traits: [
      superDark(38),
      f(1, 38, 'Ancient History', 'passive', 'You are proficient in the History skill and with calligrapher’s supplies.', { fx: { skills: ['history'], profs: ['Calligrapher’s supplies'] } }),
      f(1, 38, 'Mental Warding', 'passive', 'You have advantage on Intelligence, Wisdom and Charisma saving throws against magic.', { fx: { adv: ['Advantage on Intelligence, Wisdom and Charisma saves against magic'] } }),
      f(1, 38, 'Arcane Pulse', 'bonus', 'Time slows down around you. The speed of every enemy within 15 feet is 15 feet lower until the end of its next turn.', { uses: { max: 1, reset: 'long' } }),
    ], subraces: [],
  },
  {
    id: 'vulpera', name: 'Vulpera', page: 39, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Clever fox folk who travel the desert in caravans.',
    ability: {}, abilityChoice: [{ add: 2, from: ['int', 'dex'] }, { add: 1, from: ['int', 'dex'] }], languages: ['Common'], extraLanguages: 1,
    names: ['Tenko', 'Narhisi', 'Rakasi', 'Mirra', 'Zudi', 'Riva', 'Nuka', 'Kiri'],
    traits: [
      half(40, 'Harsh Environs', 'Fire'),
      f(1, 40, 'Make Camp', 'special', 'You are proficient in the Survival skill. In a short rest, you can prepare a small meal and make a DC 13 Survival check. On a success, you and each friend can roll one spent Hit Die again and use the second roll.', { fx: { skills: ['survival'] } }),
      f(1, 40, 'Bag of Tricks', 'bonus', 'You throw one of two vials. The healing vial helps a friend within 20 feet: they regain 1d8 plus double your level hit points. The unstable vial hits an enemy within 30 feet that you hit with an attack roll: it deals extra d6s of fire, acid or shadow damage, as many as your proficiency bonus.', { uses: { max: 1, reset: 'long' } }),
      f(1, 40, 'Nose for Trouble', 'reaction', 'In the first round of a fight, you take half damage from one source of damage.'),
    ], subraces: [],
  },
  {
    id: 'pandaren', name: 'Pandaren', page: 43, faction: 'Independent', size: 'Medium', speed: 30,
    blurb: 'Kind, wise bear folk who enjoy food, rest and balance.',
    ability: { wis: 1, cha: 2 }, languages: ['Common', 'Mogu'], extraLanguages: 0,
    names: ['Tian Fu Wisespear', 'Sujin Mellowcoil', 'Gao Drumfriends', 'Li Calmbrow', 'Xun Ming Ironshadow', 'Zemin Caskriver'],
    traits: [
      f(1, 44, 'Gourmand', 'passive', 'You are proficient with cook’s utensils and brewer’s supplies.', { fx: { profs: ['Cook’s utensils', 'Brewer’s supplies'] } }),
      f(1, 44, 'Bouncy', 'passive', 'You take no damage for the first 20 feet of a fall.'),
      f(1, 44, 'Inner Peace', 'passive', 'You are proficient in Wisdom saving throws. If your class already gives you this, choose another saving throw and mark it on the sheet.', { fx: { saves: ['wis'] } }),
      f(1, 44, 'Pandaren Weapon Training', 'passive', 'You are proficient with clubs, quarterstaffs and spears.', { fx: { profs: ['Clubs', 'Quarterstaffs', 'Spears'] } }),
      f(1, 44, 'Quaking Palm', 'bonus', 'You strike an enemy next to you with your open hand. It makes a DC 15 Constitution saving throw. On a failure, it is incapacitated until the end of your next turn.', { uses: { max: 1, reset: 'long' } }),
    ], subraces: [],
  },
];
export const getRace = (id: string) => RACES.find((r) => r.id === id) ?? RACES[0];
export const getSubrace = (r: Race, id?: string) => (r.subraces.length ? r.subraces.find((s) => s.id === id) ?? r.subraces[0] : undefined);
/** Every increase that the player places, for the race and the subrace together. */
export const raisesOf = (r: Race, s?: Lineage): Raise[] => [...(r.abilityChoice ?? []), ...(s?.abilityChoice ?? [])];
/** The abilities that are still possible for one of these increases. */
export function raiseOptions(r: Race, s: Lineage | undefined, i: number, now: (Ability | '')[], all: Ability[]): Ability[] {
  const raise = raisesOf(r, s)[i], limit = r.twice ? 2 : 1;
  return all.filter((a) => (!raise?.from || raise.from.includes(a)) && now.filter((x, j) => j !== i && x === a).length < limit);
}
/** For example: "+2 to Dexterity or Wisdom". */
export const raiseText = (r: Raise) => `+${r.add} to ${!r.from ? 'an ability of your choice' : r.from.length > 2 ? `an ability of your choice except ${(Object.keys(ABILITY_NAMES) as Ability[]).filter((a) => !r.from!.includes(a)).map((a) => ABILITY_NAMES[a]).join(' and ')}` : r.from.map((a) => ABILITY_NAMES[a]).join(' or ')}`;
/** Subraces that had another name in the first version of this app. */
export const OLD_SUBRACES: Record<string, string> = { forest: 'amani', ice: 'drakkari', jungle: 'darkspear' };

export const LANGUAGES = ['Common', 'Orcish', 'Dwarven', 'Gnomish', 'Draenei', 'Gutterspeak', 'Taur-ahe', 'Zandali', 'Goblin', 'Darnassian', 'Mogu', 'Shalassian', 'Thalassian', 'Celestial', 'Draconic', 'Eredun', 'Giant', 'Kalimag', 'Low Common', 'Pandaren', 'Vulpera'];
