import type { ClassDef } from '../types';
import { f, fullSlots, step, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const };
const totem = '1 use of Totemist';
/** Enhancement shamans have fewer spell slots than the other two bindings. */
const ENH = [[3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2]];

export const shaman: ClassDef = {
  id: 'shaman', name: 'Shaman', page: 106, hitDie: 8, maxLevel: 20,
  blurb: 'A speaker with spirits who commands earth, fire, wind and water.',
  playstyle: 'You place totems that help friends or trouble enemies. Elemental shamans cast from far away, Enhancement shamans fight up close, and Restoration shamans heal.',
  quick: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
  saves: ['str', 'wis'], armor: ['Light armour', 'Medium armour', 'Shields'], weapons: ['Simple weapons'], tools: ['Herbalism kit'],
  skills: { choose: 2, from: ['animal', 'arcana', 'history', 'insight', 'medicine', 'nature', 'perception', 'survival'] },
  requires: { all: { wis: 13 }, text: 'Wisdom 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields'],
  equipment: ['Scale mail, or studded leather', 'A mace and a shield, or two martial weapons', 'A dungeoneer’s pack, or an explorer’s pack', 'A holy symbol'],
  kit: ['mace', 'shield', 'scale-mail', 'holy-symbol', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Shamanic binding', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'wis', progress: 'full', list: 'shaman', page: 108, cantrips: step({ 4: 3, 10: 4 }, 2), slots: fullSlots,
    known: steps({ 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 10, 8: 11, 9: 12, 10: 14, 11: 15, 13: 16, 14: 18, 15: 19, 17: 20, 18: 22 }),
    style: 'You know a fixed number of spells and can cast any of them. At each new shaman level, you may exchange one spell for another.',
  },
  resources: [], columns: [{ name: 'Totem dice', text: 'Roll these dice when a totem power uses d4s.', value: step({ 2: '1d4', 5: '2d4', 11: '3d4', 17: '4d4' }, '') }],
  choices: [{
    id: 'totems', name: 'Totems', noun: 'totem', page: 113, count: steps({ 2: 2, 6: 4, 12: 6 }),
    help: 'Choose the totems that you can place. Your binding gives you one more. At each new level, you can exchange one.',
    options: [
      { name: 'Earthbind Totem', kind: 'bonus', text: 'The ground within 15 feet is difficult terrain for enemies until your next turn.' },
      { name: 'Healing Stream Totem', kind: 'bonus', text: 'A creature within 30 feet of the totem regains hit points equal to your totem dice.' },
      { name: 'Searing Totem', kind: 'bonus', text: 'The totem shoots fire at a target within 60 feet. Make a ranged spell attack. It deals your totem dice plus your Wisdom modifier.' },
      { name: 'Grace of Air Totem', kind: 'reaction', text: 'A creature within 15 feet has advantage on one Strength, Dexterity or Constitution save.' },
      { name: 'Grounding Totem', minLevel: 6, kind: 'reaction', text: 'When a harmful spell targets a creature within 10 feet, the caster makes a Wisdom save. If it fails, the spell must target the totem or is lost.' },
      { name: 'Magma Totem', kind: 'bonus', text: 'Enemies within 10 feet make a Dexterity save against your totem dice plus your Wisdom modifier in fire damage. A success halves it.' },
      { name: 'Resistance Totem', kind: 'reaction', text: 'A creature within 15 feet takes half damage from one attack with cold, fire, lightning, poison or thunder.' },
      { name: 'Strength of Earth Totem', kind: 'reaction', text: 'A creature within 15 feet has advantage on one Strength or Dexterity check.' },
      { name: 'Tranquil Mind Totem', minLevel: 6, kind: 'reaction', text: 'A creature within 10 feet has advantage on one concentration save.' },
      { name: 'Wind Rush Totem', kind: 'bonus', text: 'Creatures within 15 feet are 20 feet faster until your next turn and ignore ordinary difficult terrain. You can choose as many as your Wisdom modifier.' },
      { name: 'Stoneclaw Totem', kind: 'bonus', text: 'The totem taunts a creature within 15 feet until your next turn. It has four times your level in hit points.' },
      { name: 'Tremor Totem', kind: 'reaction', text: 'A creature within 10 feet has advantage on one save against charm or fear.' },
    ],
  }],
  features: [
    f(1, 108, 'Kalimag', 'passive', 'You speak the language of elementals. You can leave messages in stone and water that only you and other shamans notice.', { fx: { languages: ['Kalimag'] } }),
    f(1, 108, 'Weapon Imbuements', 'passive', 'You can make the hand movements of a spell while you hold a one-handed weapon.'),
    f(2, 108, 'Totemist', 'bonus', 'You place a totem within 15 feet. It stays for 1 minute and works at once. It has twice your level in hit points, and its Armour Class is your spell save DC. Later, a bonus action or a reaction uses its power again.', { uses: { max: (c) => steps({ 2: 2, 6: 3, 12: 4 })(c.level), reset: 'long' } }),
    f(4, 108, 'Ghost Wolf', 'bonus', 'You become a ghostly animal for up to half of your level in hours. Your speed is 50 feet. An attack or a spell changes you back.', { uses: { max: 2, reset: 'short' } }),
    f(8, 109, 'Totemic Projection', 'bonus', 'You move a totem to another place. You can place and move totems up to 30 feet away.'),
    f(10, 109, 'Summon Earth Elemental', 'action', 'An earth elemental fights for you for 1 minute. Enemies that it hits are taunted. From level 18, it is a greater one.', { uses: day, fx: { spells: ['Conjure Elemental'] } }),
    f(13, 109, 'Spirit Wolf', 'passive', 'As a ghostly animal, you can Dash with a bonus action and add your Wisdom modifier to your Armour Class. You take half of the first physical damage each round.'),
    f(14, 109, 'Totemic Mastery', 'passive', 'You can have two totems. One bonus action uses both.'),
    f(17, 109, 'Bloodlust / Heroism', 'special', 'You cast Haste on three creatures at once.', { uses: day }),
    f(20, 109, 'Reincarnation', 'special', 'Old age does not weaken you. If you die and your body remains, you can return within 24 hours with 1 hit point. You must then wait 7 days.'),
  ],
  subclasses: [
    {
      id: 'elemental', name: 'Elemental', page: 109, blurb: 'Throws lava and lightning from a safe distance.',
      spells: { 3: ['Thunderwave', 'Lava Burst'], 5: ['Lesser Chain Lightning', 'Lightning Bolt'], 7: ['Stormkeeper'], 9: ['Maelstrom', 'Conjure Elemental'] },
      features: [
        f(3, 109, 'Totem of Wrath', 'reaction', 'A friend within 60 feet of the totem rolls their damage again and keeps the better result.', { cost: totem }),
        f(3, 109, 'Elemental Overload', 'passive', 'When a damage die of your spell shows its highest number, you roll it once more and add the result.'),
        f(5, 109, 'Lightning Rod', 'passive', 'You take half damage from lightning and thunder. When you cast such a spell, creatures of your choice within 10 feet of one target take twice the spell level in damage.', { fx: { resist: ['Lightning', 'Thunder'] } }),
        f(7, 110, 'Ascendance', 'bonus', 'Until the end of your next turn, each 1 on your damage dice counts as the highest number. Once each turn, you cast Lava Burst for free, two levels below your highest spell level.', { uses: day }),
        f(9, 110, 'Master of the Elements', 'passive', 'Your damage ignores resistance. Creatures that are immune take half. Vulnerable creatures take two and a half times the damage.'),
        f(11, 110, 'Thunderstorm', 'reaction', 'When an enemy comes within 5 feet, you cast Thunderwave at level 2 or higher.'),
        f(15, 110, 'Primal Elementalist', 'passive', 'You can call any kind of elemental. It has more hit points equal to your level, uses your spell attack and adds your proficiency bonus to its damage.'),
      ],
    },
    {
      id: 'enhancement', name: 'Enhancement', page: 110, blurb: 'Fights up close with weapons full of storm and fire.',
      spells: { 3: ['Lightning Shield'], 5: ['Haste'], 9: ['Wind Shear'] },
      casting: {
        progress: 'half', slots: (l: number) => (l < 3 ? fullSlots(l) : ENH[Math.floor((Math.min(20, l) - 3) / 2)]), cantrips: step({ 7: 3, 19: 4 }, 2),
        known: steps({ 1: 4, 2: 5, 3: 3, 5: 4, 7: 5, 9: 6, 11: 7, 13: 8, 15: 9, 17: 10, 19: 11 }),
      },
      choices: [{
        id: 'assault', name: 'Elemental Assault', noun: 'weapon cantrip', page: 110, count: steps({ 3: 1 }), help: 'Choose the cantrip that fills your weapon with power.',
        options: [
          { name: 'Frostbrand', text: 'Your weapon carries ice.', fx: { spells: ['Frostbrand'] } }, { name: 'Earthliving', text: 'Your weapon carries healing power.', fx: { spells: ['Earthliving'] } },
          { name: 'Flametongue', text: 'Your weapon carries fire.', fx: { spells: ['Flametongue'] } }, { name: 'Rockbiter', text: 'Your weapon carries the weight of stone.', fx: { spells: ['Rockbiter'] } },
        ],
      }],
      features: [
        f(3, 110, 'Windfury Totem', 'reaction', 'A melee attack by a friend within 30 feet of the totem has advantage.', { cost: totem }),
        f(3, 110, 'Totem Warrior', 'passive', 'You are proficient with martial weapons and can cast through them. Wisdom can replace Dexterity in your Armour Class. When you use your weapon cantrip, you can also attack with a second weapon for free.', { fx: { profs: ['Martial weapons'], acFrom: 'wis' } }),
        f(3, 111, 'Maelstrom Weapons', 'special', 'Once each turn, when you hit in melee, you can spend a spell slot. Lava Lash deals 2d6 more fire damage. Healing Surge heals a creature within 30 feet for 2d6 with a bonus action. Higher slots add 1d6 for each level, up to 5d6. After two hits, you can cast a spell with a bonus action.'),
        f(5, 111, 'Doom Winds', 'passive', 'Haste is a level 2 spell for you. Your Windfury Totem can also let a friend repeat a missed attack.'),
        f(7, 111, 'Feral Spirits', 'bonus', 'Two spirit wolves fight beside you until the end of your next turn. Their hits count for Maelstrom Weapons.', { uses: day }),
        f(9, 111, 'Overflowing Maelstrom', 'special', 'You learn two more ways to spend a slot. Crash Lightning deals 2d4 lightning to the target and two others near it. Lesser Chain Heal gives 2d4 hit points to up to three friends. Higher slots add 1d4 for each level, up to 5d4.'),
        f(11, 111, 'Molten Assault', 'passive', 'Your melee weapons deal 1d8 more fire damage.'),
        f(15, 111, 'Elemental Spirits', 'passive', 'The weapon cantrips of your spirit wolves grow with your level.'),
      ],
    },
    {
      id: 'restoration', name: 'Restoration', page: 111, blurb: 'Heals friends with waves and rain.',
      spells: { 3: ['Earth Shield', 'Cure Wounds'], 5: ['Chain Heal'], 9: ['Healing Rain'] },
      features: [
        f(3, 111, 'Cleansing Totem', 'bonus', 'A creature within 30 feet is no longer blinded, deafened, paralyzed, petrified or poisoned.', { cost: totem }),
        f(3, 112, 'Deep Healing', 'passive', 'A badly wounded target regains three more hit points for each spell level.'),
        f(5, 112, 'Riptide', 'bonus', 'After a spell of level 3 or higher, you cast Cure Wounds with a range of 30 feet. It must be at least 2 levels lower.'),
        f(7, 112, 'Healing Tide', 'special', 'You know the Healing Stream Totem. One of them can be stronger until the end of your next turn: it heals three creatures, uses d6s and has five times your level in hit points.', { uses: day }),
        f(9, 112, 'Tidal Waves', 'passive', 'After Riptide, your next Chain Heal within 1 minute reaches a fourth target and does not grow weaker.'),
        f(11, 112, 'Improved Cleansing Totem', 'special', 'The totem can also end a spell on a friend. Make a Wisdom check. The number to reach is 12 plus the spell level.'),
        f(15, 112, 'Spirit Link Totem', 'reaction', 'A friend within 15 feet can use a reaction to share damage equally with all friends in the circle.', { uses: { max: 1, reset: 'short' } }),
      ],
    },
  ],
};
