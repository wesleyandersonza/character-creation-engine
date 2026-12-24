import type { ClassDef } from '../types';
import { f, pactSlots, steps } from '../helpers';

const count = steps({ 1: 1, 2: 2, 5: 3, 12: 4 });
const slotLevel = steps({ 1: 1, 3: 2, 5: 3, 7: 4, 9: 5 });

export const deathknight: ClassDef = {
  id: 'deathknight', name: 'Death Knight', page: 102, hitDie: 10, maxLevel: 15, prestige: true,
  blurb: 'A warrior raised from death who wields runes and dark magic.',
  playstyle: 'You fight in heavy armour with a rune weapon and a few powerful spells. This is a prestige class. The handbook expects you to reach level 5 in other classes first.',
  quick: ['str', 'cha', 'con', 'dex', 'wis', 'int'],
  saves: ['str'], armor: ['All armour'], weapons: ['Simple weapons', 'Martial weapons'], tools: [],
  skills: { choose: 0, from: [] },
  requires: { all: { str: 13, cha: 13 }, text: 'Strength 13, Charisma 13, character level 5, and proficiency with heavy armour or martial weapons' },
  multiProfs: ['All armour', 'Simple weapons', 'Martial weapons'],
  equipment: ['This class does not give you extra equipment.'],
  kit: ['greatsword', 'chain-mail', 'explorers-pack'],
  subclassLevel: 2, subclassWord: 'Presence', asi: [3, 7, 11, 14],
  casting: {
    ability: 'cha', progress: 'pact', list: 'deathknight', page: 104,
    known: steps({ 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 11: 11, 13: 12, 15: 13 }),
    slots: pactSlots(count, slotLevel),
    style: 'You know a fixed number of spells and can cast any of them. All your spell slots have the same level, and you get them back after a short or long rest. Each time you gain a level in this class, you may replace one spell with another.',
  },
  resources: [], columns: [],
  choices: [{
    id: 'runes', name: 'Runic empowerments', noun: 'rune', page: 106, count: steps({ 2: 2, 5: 3, 8: 4, 11: 5, 14: 6 }),
    help: 'Choose the runes that are carved into your rune weapon.',
    options: [
      { name: 'Rune of Festering', kind: 'passive', text: 'You are immune to disease and cannot be poisoned.', fx: { resist: ['Immune to disease and the poisoned condition'] } },
      { name: 'Rune of Five Fates', kind: 'special', text: 'You can cast bane with a death knight spell slot, once between long rests.' },
      { name: 'Rune of Influence', kind: 'passive', text: 'You are proficient in Intimidation and Persuasion.', fx: { skills: ['intimidation', 'persuasion'] } },
      { name: 'Rune of Necromancy', kind: 'passive', text: 'You learn two cantrips from the warlock spell list. You cast them with Charisma.' },
      { name: 'Rune of Razorice', kind: 'passive', text: 'Your rune weapon has +1 to attack rolls and damage rolls.' },
      { name: 'Rune of Shadow Armor', kind: 'action', text: 'You can cast mage armor on yourself as often as you like, without a spell slot or materials.' },
      { name: 'Rune of the Blade Caller', kind: 'bonus', text: 'You call your rune weapon to your hand from anywhere on the same plane.' },
      { name: 'Rune of the Fallen Crusader', kind: 'passive', text: 'Your weapon attacks are critical hits on a roll of 19 or 20.' },
      { name: 'Rune of the Lich', kind: 'passive', text: 'You have advantage on saving throws against being charmed. Magic cannot put you to sleep.', fx: { adv: ['Advantage against being charmed'] } },
      { name: 'Rune of the Scourge', kind: 'action', text: 'You can cast false life on yourself at level 1 as often as you like, without a spell slot or materials.' },
      { name: 'Rune of the Shadows', kind: 'action', text: 'You can cast darkness once between long rests, without a spell slot or materials.' },
      { name: 'Rune of the Stoneskin Gargoyle', kind: 'passive', text: 'You gain +1 to your Armour Class while you hold your rune weapon.' },
      { name: 'Rune of the Thirsting Blade', kind: 'passive', text: 'You attack twice with your rune weapon when you take the Attack action.', fx: { attacks: 2 } },
      { name: 'Rune of the Val’kyr', kind: 'action', text: 'You can cast detect magic as often as you like, without a spell slot.' },
      { name: 'Rune of Misfortune', kind: 'special', minLevel: 5, text: 'You can cast bestow curse with a death knight spell slot, once between long rests.' },
      { name: 'Rune of the Caller', kind: 'special', minLevel: 5, text: 'You can cast animate dead with a death knight spell slot, once between long rests.' },
      { name: 'Rune of Dread', kind: 'special', minLevel: 7, text: 'You can cast confusion with a death knight spell slot, once between long rests.' },
      { name: 'Rune of Asphyxiate', kind: 'action', minLevel: 9, text: 'You can cast hold monster as often as you like, without a spell slot or materials. You can use it on each creature once between long rests.' },
      { name: 'Rune of the Grave', kind: 'action', minLevel: 9, text: 'You can cast speak with dead as often as you like, without a spell slot.' },
    ],
  }],
  features: [
    f(1, 104, 'Lingering Death', 'passive', 'Dead Gaze: you can see in normal and magical darkness up to 120 feet. Lost Radiance: your spells deal necrotic damage in place of radiant damage.', { fx: { senses: ['Darkvision 120 ft, also in magical darkness'] } }),
    f(1, 104, 'Rune Weapon', 'special', 'You bind one two-handed weapon or two one-handed weapons to yourself with a ritual of 1 hour. Your rune weapon counts as magical, and only you can use its power.'),
    f(1, 104, 'Shadow Magic', 'passive', 'You cast death knight spells with Charisma. Your spell slots are always at their highest level and return after a short or long rest.'),
    f(2, 104, 'Channel Necromancy', 'special', 'Your presence gives you two dark effects. Each time you use Channel Necromancy, choose one of them.', { uses: { max: 1, reset: 'short' } }),
    f(6, 105, 'Death Strikes', 'passive', 'Every hit with a melee weapon deals an extra 1d8 necrotic damage.'),
    f(8, 105, 'Undeath', 'passive', 'You do not need air, food, water or sleep, but you still need to rest. Your body ages only 1 year for every 10 years that pass.'),
    f(10, 105, 'Antimagic Shell', 'bonus', 'You end one spell that affects you.', { uses: { max: (c) => Math.max(1, c.mod.cha), reset: 'long' } }),
    f(15, 105, 'Master of Death', 'passive', 'If you die, your rune weapon returns you to life after 24 hours. This does not work if the weapon is broken or on another plane.'),
  ],
  subclasses: [
    {
      id: 'blood', name: 'Blood', page: 105,
      blurb: 'Drains life from enemies and simply refuses to fall.',
      features: [
        f(2, 105, 'Dancing Rune Weapon', 'bonus', 'A living copy of your rune weapon fights for you for 1 minute. It uses the statistics of a flying sword, deals the damage of your rune weapon, and has hit points equal to twice your death knight level. It acts on your turn.', { cost: 'Channel Necromancy' }),
        f(2, 105, 'Death and Decay', 'action', 'Each creature of your choice within 20 feet makes a Wisdom saving throw. On a failure it is frightened for 1 minute and must run from you. It repeats the saving throw when it ends its turn out of your sight.', { cost: 'Channel Necromancy' }),
        f(5, 105, 'Rune Tap', 'action', 'For 1 minute, you take half damage from bludgeoning, piercing and slashing attacks. Your runes give no benefits during that time.', { uses: { max: 1, reset: 'short' } }),
        f(9, 105, 'Purgatory', 'passive', 'You do not fall unconscious at 0 hit points. You keep fighting, and you make death saving throws at the start of each of your turns.'),
        f(13, 105, 'Blood Shield', 'passive', 'When Death Strikes deals necrotic damage, you gain the same number of temporary hit points.'),
      ],
    },
    {
      id: 'frost', name: 'Frost', page: 106,
      blurb: 'Brings the killing cold of the far north.',
      features: [
        f(2, 106, 'Obliterate', 'special', 'When you hit with your rune weapon, you deal extra necrotic damage equal to 5 plus twice your death knight level.', { cost: 'Channel Necromancy' }),
        f(2, 106, 'Howling Blast', 'action', 'An icy wind fills a line 60 feet long and 15 feet wide. Each creature in it makes a Constitution saving throw. On a failure it gains one level of exhaustion and has disadvantage on attacks for 1 minute.', { cost: 'Channel Necromancy' }),
        f(5, 106, 'Remorseless Winter', 'bonus', 'You cast armor of agathys on yourself at level 1. It returns at the start of each of your turns until you end it with a bonus action. You also gain temporary hit points equal to your death knight level after each short or long rest.'),
        f(9, 106, 'Icebound', 'reaction', 'You have resistance to cold damage. You can also use up your armor of agathys to take half damage from everything until the end of your next turn. It returns after a short or long rest.', { uses: { max: 1, reset: 'short' }, fx: { resist: ['Cold'] } }),
        f(13, 106, 'Frozen Tomb', 'action', 'A creature within 60 feet makes a Dexterity saving throw. On a failure it takes 8d10 cold damage and turns to ice until the start of your next turn. On a success it takes half damage and does not freeze.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'unholy', name: 'Unholy', page: 106,
      blurb: 'Commands the dead and spreads gloom and decay.',
      features: [
        f(2, 106, 'Control Undead', 'action', 'One undead creature that you can see within 30 feet makes a Wisdom saving throw. On a failure it obeys you for 24 hours. It is immune if its challenge rating is equal to or higher than your death knight level.', { cost: 'Channel Necromancy' }),
        f(2, 106, 'Turn the Holy', 'action', 'Each celestial and fey creature within 30 feet that can see or hear you makes a Wisdom saving throw. On a failure it must run from you for 1 minute, or until it takes damage.', { cost: 'Channel Necromancy' }),
        f(5, 106, 'Raise Ghoul', 'action', 'You can cast animate dead as often as you like, to raise one ghoul. It gains extra hit points equal to your death knight level and adds your proficiency bonus to its weapon damage. A new ghoul replaces the old one.', { fx: { spells: ['animate dead'] } }),
        f(9, 106, 'Unholy Protection', 'passive', 'If you end your turn in combat with fewer than half of your hit points, you regain 1d6 plus half your death knight level. You must not be incapacitated.'),
        f(13, 106, 'Dark Transformation', 'action', 'Gloom fills a 30-foot area around you for 1 minute. Creatures that rely on sight have disadvantage on attacks against you and the allies that you choose. As a bonus action, the shadows make a melee spell attack that deals 3d10 plus your Charisma modifier necrotic damage.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
  ],
};
