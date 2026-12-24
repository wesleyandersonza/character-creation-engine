import type { Ability, Feature } from './types';
import { f } from './helpers';

export interface NaturalAttack { name: string; dice: string; type: string; ability: Ability }
interface Lineage {
  id: string;
  name: string;
  page: number;
  blurb: string;
  ability: Partial<Record<Ability, number>>;
  /** Increases that the player places on abilities of their choice. */
  abilityChoice?: number[];
  skillChoice?: { count: number; from: string[] };
  traits: Feature[];
}
export interface Race extends Lineage {
  faction: 'Alliance' | 'Horde' | 'Independent';
  size: 'Medium' | 'Small';
  speed: number;
  languages: string[];
  extraLanguages: number;
  attacks?: NaturalAttack[];
  names: string[];
  subraces: (Lineage & { faction?: string; languages?: string[] })[];
}

const ALL_SKILLS = ['acrobatics', 'animal', 'arcana', 'athletics', 'deception', 'history', 'insight', 'intimidation', 'investigation', 'medicine', 'nature', 'perception', 'performance', 'persuasion', 'religion', 'sleight', 'stealth', 'survival'];
const WILD = ['animal', 'nature', 'perception', 'stealth', 'survival'];

const dark = (page: number) =>
  f(1, page, 'Darkvision', 'passive', 'You can see in dim light within 60 feet as if it were bright light, and in darkness as if it were dim light. In darkness you see only shades of grey.', { fx: { senses: ['Darkvision 60 ft'] } });
const superDark = (page: number) =>
  f(1, page, 'Superior Darkvision', 'passive', 'Your darkvision reaches 120 feet.', { fx: { senses: ['Darkvision 120 ft'] } });
const sun = (page: number) =>
  f(1, page, 'Sunlight Sensitivity', 'passive', 'In direct sunlight, you have disadvantage on attack rolls and on Perception checks that use sight. This also applies when your target is in direct sunlight.', { fx: { adv: ['Disadvantage on attacks and sight in direct sunlight'] } });
const keen = (page: number) => f(1, page, 'Keen Senses', 'passive', 'You are proficient in the Perception skill.', { fx: { skills: ['perception'] } });
const poison = (page: number, name: string) =>
  f(1, page, name, 'passive', 'You have advantage on saving throws against poison. You take half damage from poison.', { fx: { resist: ['Poison'], adv: ['Advantage against poison'] } });
const build = (page: number) => f(1, page, 'Powerful Build', 'passive', 'You count as one size larger when you work out how much you can carry, push, drag or lift.');
const magicMind = (page: number, name: string) =>
  f(1, page, name, 'passive', 'You have advantage on Intelligence, Wisdom and Charisma saving throws against magic.', { fx: { adv: ['Advantage on Intelligence, Wisdom and Charisma saves against magic'] } });
const resolve = (page: number) =>
  f(1, page, 'Human Resolve', 'special', 'You give yourself advantage on one attack roll, ability check or saving throw.', { uses: { max: 1, reset: 'short' } });

export const RACES: Race[] = [
  {
    id: 'human', name: 'Human', page: 9, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Brave and adaptable people who founded the Alliance.',
    ability: {}, abilityChoice: [2, 1], languages: ['Common'], extraLanguages: 1, skillChoice: { count: 1, from: ALL_SKILLS },
    names: ['Aurius Godwin', 'Ilsa Cordell', 'Osric Stanford', 'Lydie Camden', 'Galen Brewston', 'Helena Ledger', 'Jesper Ayrole', 'Mara Swale'],
    traits: [
      f(1, 10, 'Versatility', 'passive', 'You are proficient in one extra skill or tool of your choice.'),
      resolve(10),
    ], subraces: [],
  },
  {
    id: 'dwarf', name: 'Dwarf', page: 11, faction: 'Alliance', size: 'Medium', speed: 25,
    blurb: 'Tough mountain folk who love stone, steel and a good fire.',
    ability: { con: 2 }, languages: ['Common', 'Dwarven'], extraLanguages: 0,
    names: ['Garrim Thunderforge', 'Helge Broadmail', 'Barab Thornsteel', 'Krona Hammergrim', 'Wendel Madpride', 'Imli Thunderforge'],
    traits: [
      f(1, 12, 'Steady Pace', 'passive', 'Heavy armour does not reduce your speed.'),
      dark(12),
      f(1, 12, 'Stonecunning', 'passive', 'When you make a History check about stonework, you add double your proficiency bonus, even if you are not proficient in History.'),
    ],
    subraces: [
      {
        id: 'dark-iron', name: 'Dark Iron', page: 12, blurb: 'Cunning dwarves with fire in their blood.', ability: { int: 1 },
        traits: [
          f(1, 12, 'Fireblood', 'action', 'You cast lesser restoration on yourself. It cures a disease or a condition such as poisoned.', { uses: { max: 1, reset: 'long' } }),
          f(1, 12, 'Forged in Flames', 'passive', 'You take half damage from fire.', { fx: { resist: ['Fire'] } }),
          superDark(12), sun(12),
        ],
      },
      {
        id: 'ironforge', name: 'Ironforge', page: 12, blurb: 'Disciplined dwarves of the snowy mountains.', ability: { str: 1 },
        traits: [
          f(1, 12, 'Dwarven Toughness', 'passive', 'You have 1 extra hit point for each of your levels.', { fx: { hpPerLevel: 1 } }),
          f(1, 12, 'Ironforge Training', 'passive', 'You are proficient with light armour, battleaxes, heavy crossbows and firearms.', { fx: { profs: ['Light armour', 'Battleaxes', 'Heavy crossbows', 'Firearms'] } }),
          f(1, 12, 'Stoneform', 'reaction', 'When a melee weapon hits you, you take half damage from bludgeoning, piercing and slashing attacks until the start of your next turn.', { uses: { max: 1, reset: 'long' } }),
        ],
      },
      {
        id: 'wildhammer', name: 'Wildhammer', page: 12, blurb: 'Untamed dwarves who ride gryphons.', ability: { wis: 1 },
        traits: [
          f(1, 12, 'Brave Beyond Reason', 'passive', 'You have advantage on saving throws against being frightened.', { fx: { adv: ['Advantage against being frightened'] } }),
          f(1, 12, 'Gryphon Rider', 'passive', 'You are proficient in Animal Handling. You have advantage on Animal Handling checks with gryphons.', { fx: { skills: ['animal'] } }),
          poison(12, 'Dwarven Resilience'),
        ],
      },
    ],
  },
  {
    id: 'night-elf', name: 'Night Elf', page: 13, faction: 'Alliance', size: 'Medium', speed: 35,
    blurb: 'Ancient forest people who follow the moon goddess Elune.',
    ability: { dex: 2, wis: 1 }, languages: ['Common', 'Darnassian'], extraLanguages: 0,
    names: ['Eiron Moonlance', 'Astaia Shadewhisper', 'Lanoth Briarbow', 'Keina Nightrunner', 'Andissiel Moonblade', 'Alathea Bearwalker'],
    traits: [
      dark(14), keen(14), poison(14, 'Nature Resistance'),
      f(1, 14, 'Shadowmeld', 'passive', 'You can try to hide when only leaves, rain, snow, mist or similar natural things partly cover you.'),
      f(1, 14, 'Kaldorei Weapon Training', 'passive', 'You are proficient with longbows, kaldorei moonglaives, kaldorei moon swords and warglaives.', { fx: { profs: ['Longbows', 'Kaldorei moonglaives', 'Kaldorei moon swords', 'Warglaives'] } }),
    ], subraces: [],
  },
  {
    id: 'gnome', name: 'Gnome', page: 15, faction: 'Alliance', size: 'Small', speed: 25,
    blurb: 'Small, curious inventors who are loyal to their friends.',
    ability: { int: 2, cha: 1 }, languages: ['Common', 'Gnomish'], extraLanguages: 0,
    names: ['Kazbo Greatgear', 'Fixi Airslicer', 'Mikosh Togglefield', 'Nefti Spinpistol', 'Finlis Bombtosser', 'Mekin Stormhammer'],
    traits: [
      f(1, 16, 'Artificer’s Lore', 'passive', 'You add double your proficiency bonus to History checks about magic items, alchemy and machines.'),
      dark(16),
      f(1, 16, 'Escape Artist', 'passive', 'You can move through the space of any creature that is larger than you.'),
      magicMind(16, 'Gnome Cunning'),
      f(1, 16, 'Gnomish Engineering', 'special', 'You are proficient with tinker’s tools. With 1 hour and 10 gold pieces, you can build a small clockwork device: a toy, a fire starter or a music box. It works for 24 hours. You can have three devices at once.', { fx: { profs: ['Tinker’s tools'] } }),
    ], subraces: [],
  },
  {
    id: 'draenei', name: 'Draenei', page: 17, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Exiles from another world who are guided by the holy naaru.',
    ability: { wis: 2 }, languages: ['Common', 'Draenei'], extraLanguages: 0,
    names: ['Meolphi', 'Eshaatt', 'Broruk', 'Asara', 'Ocdam', 'Nerii', 'Midirgerd', 'Velbus'],
    traits: [f(1, 18, 'Shadow Resistance', 'passive', 'You take half damage from necrotic attacks.', { fx: { resist: ['Necrotic'] } })],
    subraces: [
      {
        id: 'broken', name: 'Broken', page: 18, blurb: 'Changed by fel magic and cut off from the Light.', ability: { con: 1 },
        traits: [
          dark(18),
          f(1, 18, 'Elemental Bond', 'passive', 'You know the frostbite cantrip. You cast spells from this trait with Wisdom.', { fx: { spells: ['frostbite'] } }),
          f(3, 18, 'Elemental Bond: earth tremor', 'action', 'You cast earth tremor without a spell slot.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['earth tremor'] } }),
          f(5, 18, 'Elemental Bond: gust of wind', 'action', 'You cast gust of wind without a spell slot.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['gust of wind'] } }),
        ],
      },
      {
        id: 'exodar', name: 'Exodar', page: 18, blurb: 'Survivors of the ship that crashed on Azeroth.', ability: { str: 1 },
        traits: [
          f(1, 18, 'Gemcutting', 'passive', 'You are proficient with jeweler’s tools.', { fx: { profs: ['Jeweler’s tools'] } }),
          f(1, 18, 'Gift of the Naaru', 'action', 'You touch a creature and it regains hit points equal to your level.', { uses: { max: 1, reset: 'long' } }),
          f(1, 18, 'Heroic Presence', 'action', 'You cast heroism or divine favor without a spell slot. You can cast each one once between rests. You use Wisdom for them.', { uses: { max: 2, reset: 'short' }, fx: { spells: ['heroism', 'divine favor'] } }),
        ],
      },
      {
        id: 'lightforged', name: 'Lightforged', page: 18, blurb: 'Soldiers whose bodies are filled with holy light.', ability: { cha: 1 },
        traits: [
          f(1, 18, 'Forged of Light', 'passive', 'While you wear no armour, your Armour Class is 12 + your Dexterity modifier. You can also use a shield.', { fx: { unarmoredAC: { calc: (c) => 12 + c.mod.dex, text: '12 + Dexterity (Forged of Light)', shield: true } } }),
          f(1, 18, 'Holy Resistance', 'passive', 'You take half damage from radiant attacks.', { fx: { resist: ['Radiant'] } }),
          f(1, 18, 'Light’s Judgement', 'passive', 'You know the light cantrip. You cast spells from this trait with Wisdom.', { fx: { spells: ['light'] } }),
          f(3, 18, 'Light’s Judgement: guiding bolt', 'action', 'You cast guiding bolt without a spell slot.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['guiding bolt'] } }),
          f(5, 18, 'Light’s Judgement: branding smite', 'bonus', 'You cast branding smite without a spell slot.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['branding smite'] } }),
        ],
      },
    ],
  },
  {
    id: 'worgen', name: 'Worgen', page: 19, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'People of Gilneas who live with a wolf curse.',
    ability: { str: 2, dex: 1 }, languages: ['Common'], extraLanguages: 1, skillChoice: { count: 1, from: WILD },
    attacks: [{ name: 'Bite', dice: '1d6', type: 'piercing', ability: 'str' }],
    names: ['Tobias Greymane', 'Celestine Mistmantle', 'Vincent Darkwalker', 'Tess Hayward', 'Gerard Moonfang', 'Amelia Bloodfang'],
    traits: [
      dark(20),
      f(1, 20, 'Hunter’s Lore', 'passive', 'You are proficient in one skill of your choice: Animal Handling, Nature, Perception, Stealth or Survival.'),
      f(1, 20, 'Two Forms', 'special', 'You can take your old human shape with 1 minute of effort, and return to worgen form freely on your turn. In human form you lose your worgen traits. If you attack or cast a harmful spell, you become a worgen at once.'),
      f(1, 20, 'Worgen Form', 'passive', 'In worgen form, your speed is 35 feet and you can climb at 20 feet. Your bite is a natural weapon that deals 1d6 plus your Strength modifier piercing damage.', { fx: { setSpeed: 35 } }),
      f(1, 20, 'Viciousness', 'bonus', 'You make a bite attack. If it hits, you also gain temporary hit points equal to your Constitution modifier (at least 1).', { uses: { max: 1, reset: 'short' } }),
    ], subraces: [],
  },
  {
    id: 'void-elf', name: 'Void Elf', page: 21, faction: 'Alliance', size: 'Medium', speed: 30,
    blurb: 'Exiled elves who carry the whispers of the Void.',
    ability: { dex: 1, con: 1, int: 1 }, languages: ['Common', 'Thalassian'], extraLanguages: 0,
    names: ['Mariel Voidworn', 'Freja Duskblood', 'Viridiel Gloomwalker', 'Coria Darkvein', 'Eraeth Morncloud', 'Setori Voidheart'],
    traits: [
      dark(22), keen(22),
      f(1, 22, 'Chill of Night', 'passive', 'You take half damage from necrotic attacks.', { fx: { resist: ['Necrotic'] } }),
      f(1, 22, 'Spatial Rift', 'bonus', 'You teleport up to 30 feet to an empty space that you can see. From level 3, you also take half damage from everything until the start of your next turn.', { uses: { max: 1, reset: 'long' } }),
    ], subraces: [],
  },
  {
    id: 'orc', name: 'Orc', page: 25, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Proud warriors who value strength and honour.',
    ability: { str: 1, con: 1 }, languages: ['Common', 'Orcish'], extraLanguages: 0,
    names: ['Drog Steelflame', 'Igrim Foebinder', 'Karg Twinthunder', 'Zuri Aridfire', 'Thurg Coldbrass', 'Sherge Gravepride'],
    traits: [
      dark(26),
      f(1, 26, 'Relentless Endurance', 'special', 'When you are reduced to 0 hit points but not killed, you stay at 1 hit point.', { uses: { max: 1, reset: 'long' } }),
    ],
    subraces: [
      {
        id: 'hunter-clan', name: 'Hunter Clans', page: 26, blurb: 'Patient ambushers such as the Shattered Hand.', ability: { dex: 1 },
        traits: [
          f(1, 26, 'Agility', 'special', 'You double your speed until the end of your turn. You can do this again after you spend a turn without moving.'),
          f(1, 26, 'Ambusher', 'passive', 'You are proficient in the Stealth skill.', { fx: { skills: ['stealth'] } }),
        ],
      },
      {
        id: 'mystic-clan', name: 'Mystic Clans', page: 26, blurb: 'Quiet nomads who speak with spirits and shadow.', ability: { wis: 1 },
        traits: [
          f(1, 26, 'Ancestral Call', 'special', 'You cast augury without materials. The spirits tell you if a plan will bring good or bad results. You use Wisdom for it.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['augury'] } }),
          f(1, 26, 'Mystic Lore', 'passive', 'You are proficient in the Arcana skill.', { fx: { skills: ['arcana'] } }),
        ],
      },
      {
        id: 'warrior-clan', name: 'Warrior Clans', page: 26, blurb: 'Fierce fighters such as the Warsong and the Frostwolves.', ability: { str: 1 },
        traits: [
          build(26),
          f(1, 26, 'Savage Attacks', 'passive', 'When you score a critical hit with a melee weapon, you roll one extra weapon damage die.'),
        ],
      },
    ],
  },
  {
    id: 'forsaken', name: 'Forsaken', page: 27, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Undead people who broke free from the Lich King.',
    ability: { con: 1 }, languages: ['Common', 'Gutterspeak'], extraLanguages: 0,
    names: ['Alexi Barton', 'Jandice Camden', 'Norwyn Godwin', 'Illucia Hayden', 'Othmar Grave', 'Malina Barton'],
    traits: [
      dark(28),
      f(1, 28, 'Cannibalism', 'special', 'You spend 1 minute eating the body of a humanoid that died in the last hour. You regain hit points equal to your level plus your Constitution modifier.', { uses: { max: 1, reset: 'short' } }),
      f(1, 28, 'Touch of the Grave', 'passive', 'You do not sleep. You rest for 4 hours in place of 8 hours of sleep.'),
      f(1, 28, 'Undead', 'passive', 'You count as both a humanoid and an undead creature. You do not need food or water. You take half damage from poison and have advantage on saving throws against being poisoned.', { fx: { resist: ['Poison'], adv: ['Advantage against being poisoned'] } }),
      f(1, 28, 'Will of the Forsaken', 'passive', 'You have advantage on saving throws against being charmed and against effects that turn undead. Magic cannot put you to sleep.', { fx: { adv: ['Advantage against being charmed or turned'] } }),
    ],
    subraces: [
      {
        id: 'forsaken-elf', name: 'Forsaken Elf', page: 28, blurb: 'Once a high elf of Quel’Thalas.', ability: { int: 1 }, languages: ['Thalassian'],
        traits: [f(1, 28, 'Quel’dorei Legacy', 'special', 'You cast magic missile or shield without a spell slot. You can cast each one once between rests. You use Intelligence for them.', { uses: { max: 2, reset: 'short' }, fx: { spells: ['magic missile', 'shield'] } })],
      },
      {
        id: 'forsaken-human', name: 'Forsaken Human', page: 28, blurb: 'Once a proud human of Lordaeron.', ability: {}, abilityChoice: [1],
        traits: [resolve(28)],
      },
    ],
  },
  {
    id: 'tauren', name: 'Tauren', page: 29, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Large, peaceful people with horns who honour the Earth Mother.',
    ability: { str: 2 }, languages: ['Common', 'Taur-ahe'], extraLanguages: 0,
    attacks: [{ name: 'Horns', dice: '1d6', type: 'piercing', ability: 'str' }],
    names: ['Turok Thunderhoof', 'Atepa Stormhorn', 'Hruon Plainstalker', 'Pakuna Spiritwalker', 'Garaddon Stonebreaker', 'Halona Quillsplitter'],
    traits: [
      f(1, 30, 'Horns', 'passive', 'Your horns are natural weapons. A hit deals 1d6 plus your Strength modifier piercing damage.'),
      build(30),
      f(1, 30, 'Tauren Weapon Training', 'passive', 'You are proficient with halberds, tauren totems, shortbows and longbows.', { fx: { profs: ['Halberds', 'Tauren totems', 'Shortbows', 'Longbows'] } }),
    ],
    subraces: [
      {
        id: 'highmountain', name: 'Highmountain', page: 30, blurb: 'Mountain tauren with great antlers.', ability: { wis: 1 },
        traits: [
          f(1, 30, 'Mountaineer', 'passive', 'You are used to high places and cold weather.'),
          f(1, 30, 'Rugged Tenacity', 'reaction', 'When you take damage, roll a d12 and add your Constitution modifier. Reduce the damage by the total.', { uses: { max: 1, reset: 'short' } }),
        ],
      },
      {
        id: 'mulgore', name: 'Mulgore', page: 30, blurb: 'Honourable hunters of the golden plains.', ability: { wis: 1 },
        traits: [
          f(1, 30, 'Endurance', 'passive', 'You have 1 extra hit point for each of your levels.', { fx: { hpPerLevel: 1 } }),
          f(1, 30, 'War Stomp', 'action', 'You stamp on the ground and cast earth tremor without a spell slot. You use Strength for it.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['earth tremor'] } }),
        ],
      },
      {
        id: 'winter', name: 'Winter (Taunka)', page: 30, blurb: 'Northern tauren who bend nature to their will.', ability: { con: 1 },
        traits: [
          f(1, 30, 'Cold Resistance', 'passive', 'You take half damage from cold.', { fx: { resist: ['Cold'] } }),
          f(1, 30, 'Natural Athlete', 'passive', 'You are proficient in the Athletics skill.', { fx: { skills: ['athletics'] } }),
          f(1, 30, 'Tundra Walker', 'passive', 'Ice and snow do not slow you down.'),
        ],
      },
    ],
  },
  {
    id: 'troll', name: 'Troll', page: 31, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Tall, quick people of old empires who heal fast.',
    ability: { dex: 1 }, languages: ['Common', 'Zandali'], extraLanguages: 0,
    names: ['Vol', 'Xullah', 'Maaho', 'Zhokre', 'Vazkono', 'Mith', 'Akash', 'Ruso'],
    traits: [dark(32), f(1, 32, 'Regeneration', 'passive', 'When you spend a Hit Die after a short rest, you add double your Constitution modifier to it.')],
    subraces: [
      {
        id: 'forest', name: 'Forest', page: 32, blurb: 'Green trolls who rule the deep woods.', ability: { con: 2 }, faction: 'Independent or Horde', skillChoice: { count: 2, from: WILD },
        traits: [
          f(1, 32, 'Mask of the Wild', 'passive', 'You have advantage on Stealth checks when plants partly hide you.'),
          f(1, 32, 'Wilderness Knowledge', 'passive', 'You are proficient in two skills of your choice: Animal Handling, Nature, Perception, Stealth or Survival.'),
        ],
      },
      {
        id: 'ice', name: 'Ice', page: 32, blurb: 'Hard trolls from the frozen north.', ability: { str: 2 }, faction: 'Independent',
        traits: [
          f(1, 32, 'Frostworn Skin', 'passive', 'You take half damage from cold.', { fx: { resist: ['Cold'] } }),
          build(32),
          f(1, 32, 'Tundra Walker', 'passive', 'Ice and snow do not slow you down.'),
        ],
      },
      {
        id: 'jungle', name: 'Jungle', page: 32, blurb: 'Fierce trolls who know the secrets of voodoo.', ability: { con: 1, wis: 1 },
        traits: [
          f(1, 32, 'Berserking', 'passive', 'When you score a critical hit with a weapon, you can reroll one damage die and use either result.'),
          f(1, 32, 'Gurubashi Weapon Training', 'passive', 'You are proficient with handaxes, javelins and spears.', { fx: { profs: ['Handaxes', 'Javelins', 'Spears'] } }),
          f(1, 32, 'Voodoo Shuffle', 'passive', 'You ignore difficult terrain that is not magical. Your speed is 35 feet.', { fx: { setSpeed: 35 } }),
        ],
      },
      {
        id: 'zandalari', name: 'Zandalari', page: 32, blurb: 'Proud trolls who serve the loa, their spirit gods.', ability: { wis: 1, cha: 1 },
        traits: [
          f(1, 32, 'Ancient Lore', 'passive', 'You are proficient in the History skill.', { fx: { skills: ['history'] } }),
          f(1, 32, 'Loa’s Embrace', 'passive', 'You know the guidance cantrip. You cast spells from this trait with Wisdom.', { fx: { spells: ['guidance'] } }),
          f(3, 32, 'Loa’s Embrace: guiding hand', 'special', 'You cast guiding hand without a spell slot. The hand looks like a tiny animal that stands for your loa.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['guiding hand'] } }),
          f(5, 32, 'Loa’s Embrace: enhance ability', 'action', 'You cast enhance ability without a spell slot.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['enhance ability'] } }),
        ],
      },
    ],
  },
  {
    id: 'blood-elf', name: 'Blood Elf', page: 33, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Elegant elves with a strong hunger for magic.',
    ability: { dex: 2, int: 1 }, languages: ['Common', 'Thalassian'], extraLanguages: 1,
    names: ['Athaniar Coldtrail', 'Driana Dawntrick', 'Malanior Solarmind', 'Melanion Glowvein', 'Tharama Nightfeast', 'Amorly Darkgift'],
    traits: [
      dark(34), keen(34),
      f(1, 34, 'Arcane Affinity', 'special', 'You cast detect magic or magic weapon without a spell slot. You can cast each one once between rests. You use Intelligence for them.', { uses: { max: 2, reset: 'short' }, fx: { spells: ['detect magic', 'magic weapon'] } }),
      f(1, 34, 'Cantrip', 'passive', 'You know one cantrip of your choice from the mage list. You cast it with Intelligence. Add it on the Spells page.'),
      f(1, 34, 'Quel’dorei Weapon Training', 'passive', 'You are proficient with longbows, sin’dorei warblades and warglaives.', { fx: { profs: ['Longbows', 'Sin’dorei warblades', 'Warglaives'] } }),
    ], subraces: [],
  },
  {
    id: 'goblin', name: 'Goblin', page: 35, faction: 'Horde', size: 'Small', speed: 30,
    blurb: 'Clever traders and engineers who like explosions.',
    ability: { int: 1, cha: 2 }, languages: ['Common', 'Goblin'], extraLanguages: 1,
    names: ['Fivinkle Cogbeast', 'Klasi Saltsnipe', 'Gilmaxle Brokenblast', 'Twinkle Slyfire', 'Rolaz Shifttale', 'Teexma Deadknob'],
    traits: [
      dark(36),
      f(1, 36, 'Best Deals Anywhere', 'passive', 'You have advantage on ability checks to judge the price of an item.'),
      f(1, 36, 'Goblin Engineering', 'special', 'You are proficient with tinker’s tools. With 1 hour and 10 gold pieces, you can build one explosive device that lasts 24 hours. A Rocket Jump launches a person 30 feet. A Rocket Blast makes creatures within 10 feet of a point roll a DC 11 Dexterity saving throw or be blinded until their next turn.', { fx: { profs: ['Tinker’s tools'] } }),
      f(1, 36, 'Living Through Chemistry', 'passive', 'You are proficient with alchemist’s supplies.', { fx: { profs: ['Alchemist’s supplies'] } }),
      f(1, 36, 'Mechanical Familiarity', 'passive', 'You are proficient with firearms.', { fx: { profs: ['Firearms'] } }),
      f(1, 36, 'Time Is Money', 'bonus', 'You shout at an ally. The ally can use a reaction to move up to its speed without causing opportunity attacks.', { uses: { max: 1, reset: 'short' } }),
    ], subraces: [],
  },
  {
    id: 'nightborne', name: 'Nightborne', page: 37, faction: 'Horde', size: 'Medium', speed: 30,
    blurb: 'Elves of a hidden city, changed by its ancient magic.',
    ability: { dex: 1, int: 2 }, languages: ['Common', 'Shalassian'], extraLanguages: 0,
    names: ['Silgryn Luneastre', 'Arluelle Astravar', 'Vanthir Moonblade', 'Noressa Silverleaf', 'Absolon Swiftmeadow', 'Theryn Astravar'],
    traits: [
      superDark(38), sun(38), keen(38), magicMind(38, 'Mental Warding'),
      f(1, 38, 'Lorekeeper', 'passive', 'You are proficient in Arcana and with calligrapher’s supplies.', { fx: { skills: ['arcana'], profs: ['Calligrapher’s supplies'] } }),
    ], subraces: [],
  },
  {
    id: 'pandaren', name: 'Pandaren', page: 41, faction: 'Independent', size: 'Medium', speed: 30,
    blurb: 'Kind, wise bear folk who enjoy food, rest and balance.',
    ability: { wis: 1, cha: 2 }, languages: ['Common', 'Mogu'], extraLanguages: 0,
    attacks: [{ name: 'Iron palms', dice: '1d4', type: 'bludgeoning', ability: 'str' }],
    names: ['Tian Fu Wisespear', 'Sujin Mellowcoil', 'Gao Drumfriends', 'Li Calmbrow', 'Xun Ming Ironshadow', 'Zemin Caskriver'],
    traits: [
      f(1, 42, 'Gourmand', 'passive', 'You are proficient with cook’s utensils and brewer’s supplies.', { fx: { profs: ['Cook’s utensils', 'Brewer’s supplies'] } }),
      f(1, 42, 'Iron Palms', 'passive', 'Your unarmed strikes deal 1d4 plus your Strength modifier bludgeoning damage.'),
      poison(42, 'Pandaren Resilience'),
      f(1, 42, 'Pandaren Weapon Training', 'passive', 'You are proficient with clubs, quarterstaffs and spears.', { fx: { profs: ['Clubs', 'Quarterstaffs', 'Spears'] } }),
      f(1, 42, 'Quaking Palm', 'special', 'When you hit with an unarmed strike, the target makes a Constitution saving throw. On a failure it is stunned until the end of your next turn. The difficulty uses your Wisdom.', { uses: { max: 1, reset: 'long' } }),
    ], subraces: [],
  },
];
export const getRace = (id: string) => RACES.find((r) => r.id === id) ?? RACES[0];
export const getSubrace = (r: Race, id?: string) => (r.subraces.length ? r.subraces.find((s) => s.id === id) ?? r.subraces[0] : undefined);

export const LANGUAGES = ['Common', 'Orcish', 'Dwarven', 'Gnomish', 'Draenei', 'Gutterspeak', 'Taur-ahe', 'Zandali', 'Goblin', 'Darnassian', 'Mogu', 'Shalassian', 'Thalassian', 'Celestial', 'Draconic', 'Eredun', 'Giant', 'Kalimag', 'Low Common', 'Pandaren'];
