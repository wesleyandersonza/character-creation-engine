import type { ClassDef } from '../types';
import { f, steps } from '../helpers';

export const demonhunter: ClassDef = {
  id: 'demonhunter', name: 'Demon Hunter', page: 108, hitDie: 6, maxLevel: 15, prestige: true,
  blurb: 'A blind and marked fighter who uses demonic power against demons.',
  playstyle: 'You move very fast, wear no armour and fight with a glaive in each hand. This is a prestige class. The handbook expects you to reach level 5 in other classes first.',
  quick: ['dex', 'int', 'con', 'str', 'wis', 'cha'],
  saves: ['dex'], armor: [], weapons: ['Simple weapons', 'Martial weapons', 'Warglaives'], tools: [],
  skills: { choose: 1, from: ['acrobatics', 'insight', 'investigation', 'perception', 'stealth', 'survival'] },
  requires: { all: { dex: 13, int: 13 }, text: 'Dexterity 13, Intelligence 13 and character level 5' },
  multiProfs: ['Simple weapons', 'Martial weapons', 'Warglaives'],
  equipment: ['A pair of warglaives'],
  kit: ['warglaive', 'warglaive', 'explorers-pack'],
  subclassLevel: 1, subclassWord: 'Demonic mark', asi: [3, 7, 11, 14],
  resources: [{
    id: 'chaos', name: 'Chaos points', reset: 'short',
    text: 'Points that power your demonic abilities. You get them all back after a short or long rest.',
    max: (c) => (c.level < 2 ? 0 : 3 + Math.floor((c.level - 1) / 2)),
  }],
  columns: [{ name: 'Felblade damage', text: 'Extra fire damage that you can deal once each turn with Felblade Attack.', value: (l) => `${Math.floor((l - 1) / 3) + 1}d6` }],
  choices: [],
  features: [
    f(1, 110, 'Blind Sight', 'passive', 'You see without eyes. You can see normally for 120 feet, in light, darkness and magical darkness. You sense things beyond that distance, but they are blurred. This replaces any darkvision or sunlight sensitivity from your race.', { fx: { senses: ['Sight in all darkness 120 ft'] } }),
    f(1, 110, 'Illidari Fighting', 'passive', 'You can draw or put away two weapons at once. You add your ability modifier to the damage of your second attack when you fight with two weapons. You can use Strength or Dexterity with warglaives.'),
    f(1, 110, 'Felblade Attack', 'special', 'Once each turn, you deal extra fire damage when you hit with an attack. You need advantage on the attack. You can also do it without advantage when another enemy of the target is within 5 feet of it and you do not have disadvantage.'),
    f(1, 110, 'Unarmored Defense', 'passive', 'While you wear no armour, your Armour Class is 10 + your Dexterity modifier + your Intelligence modifier.', { fx: { unarmoredAC: { calc: (c) => 10 + c.mod.dex + c.mod.int, text: '10 + Dexterity + Intelligence (Unarmored Defense)', shield: false } } }),
    f(2, 110, 'Chaos', 'special', 'You spend chaos points to use demonic abilities. When an ability asks for a saving throw, the difficulty is 8 + your proficiency bonus + your Intelligence modifier.'),
    f(2, 110, 'Demon’s Bite', 'bonus', 'Straight after you take the Attack action, you attack once with each weapon that you hold.', { cost: '1 chaos point' }),
    f(2, 110, 'Fel Rush', 'bonus', 'You teleport up to 30 feet to an empty space that you can see.', { cost: '1 chaos point' }),
    f(2, 110, 'Evasion', 'passive', 'When a Dexterity saving throw would halve damage, you take no damage on a success and half damage on a failure.'),
    f(4, 110, 'Chaos-Empowered Strikes', 'passive', 'Your weapon attacks count as magical. This helps you to hurt creatures that resist ordinary attacks.'),
    f(4, 110, 'Demon Wings', 'reaction', 'When you fall, wings carry you down safely at 60 feet each round. From level 9, you can spend 2 chaos points to fly at your normal speed for 1 hour. You show or hide the wings as a bonus action.'),
    f(6, 111, 'Eternal Hunter', 'passive', 'You have advantage on ability checks to know about a demon or to track it. From level 10, you also have advantage on saving throws against the spells and abilities of fiends.'),
    f(12, 111, 'Spectral Sight', 'action', 'You cast detect magic. While it lasts, you also have truesight, so illusions and invisible creatures cannot hide from you.', { cost: '2 chaos points' }),
    f(15, 111, 'Metamorphosis', 'action', 'You take your demon shape for 10 minutes. The powers that you gain depend on your demonic mark.', { uses: { max: 1, reset: 'long' } }),
  ],
  subclasses: [
    {
      id: 'havoc', name: 'Havoc', page: 111,
      blurb: 'Dances between enemies and leaves ruin behind.',
      features: [
        f(1, 111, 'Shattered Souls', 'passive', 'When you roll a 20 on an attack, you regain hit points equal to your demon hunter level and 1d4 chaos points.'),
        f(5, 111, 'Blade Dance', 'special', 'When you take the Attack action, you can teleport up to 10 feet before each attack. If you attack at least two different creatures, you can make one more attack against a third creature.'),
        f(8, 111, 'Demon’s Flurry', 'special', 'Once on each of your turns, when you miss with a weapon attack, you can make another weapon attack.'),
        f(13, 111, 'Eye Beam', 'action', 'You fire a beam 50 feet long and 5 feet wide. Each creature in it makes a Dexterity saving throw. It takes 5d10 fire and 5d10 force damage on a failure, or half on a success.', { cost: '3 chaos points' }),
        f(15, 111, 'Metamorphosis: Havoc', 'special', 'You leap up to 60 feet as you change. Creatures within 5 feet of your landing make a Dexterity saving throw and take 5d8 fire damage, or half on a success. You make one extra attack with the Attack action. Anyone who hits you takes fire damage equal to half the damage they dealt.'),
      ],
    },
    {
      id: 'vengeance', name: 'Vengeance', page: 111,
      blurb: 'Grows spikes and scales, and keeps standing.',
      choices: [{
        id: 'sigil', name: 'Sigil', noun: 'sigil', page: 112, count: steps({ 8: 1 }),
        help: 'Choose one magical mark. You can use it once between rests.',
        options: [
          { name: 'Sigil of Chains', kind: 'action', text: 'A creature within 60 feet makes a Strength saving throw. On a failure it is restrained for 1 minute. It repeats the saving throw at the end of each of its turns.' },
          { name: 'Sigil of Misery', kind: 'action', text: 'Choose a point within 30 feet. Each creature within 10 feet of it makes a Constitution saving throw. On a failure it is incapacitated for 1 minute. It repeats the saving throw at the end of each of its turns and when it takes damage.' },
          { name: 'Sigil of Silence', kind: 'action', text: 'Each creature of your choice within 10 feet makes a Wisdom saving throw. On a failure it cannot speak or cast spells that need words for 1 minute. It repeats the saving throw at the end of each of its turns.' },
        ],
      }],
      features: [
        f(1, 111, 'Demon Spikes', 'reaction', 'When a melee attack hits you, you take half damage from it.', { uses: { max: (c) => Math.max(1, c.mod.int), reset: 'short' } }),
        f(5, 112, 'Last Resort', 'special', 'When you are reduced to 0 hit points, you can stay at 1 hit point. The first use is safe. If you use it again before a long rest, you gain two levels of exhaustion.'),
        f(8, 112, 'Sigil', 'action', 'You use the sigil that you chose.', { uses: { max: 1, reset: 'short' } }),
        f(13, 112, 'Demonic Wards', 'passive', 'After each long rest, choose cold, fire, lightning, necrotic or thunder. You take half damage from that type until your next long rest.'),
        f(15, 111, 'Metamorphosis: Vengeance', 'special', 'Creatures of your choice within 5 feet make a Constitution saving throw or are stunned until the start of your next turn. You take half damage from everything and grow larger, as with the enlarge option of the enlarge/reduce spell.'),
      ],
    },
    {
      id: 'wrath', name: 'Wrath', page: 112,
      blurb: 'Throws glaives and fel fire from far away.',
      features: [
        f(1, 112, 'Bonus Cantrips', 'passive', 'You know the fel flame and green-flame blade cantrips. You cast them with Intelligence.', { fx: { spells: ['fel flame', 'green-flame blade'] } }),
        f(1, 112, 'Thrown Weapons', 'passive', 'You can throw warglaives and finesse weapons. The normal range is 20 feet and the long range is 60 feet. The weapon returns to your hand after each attack.'),
        f(5, 112, 'War Magic', 'bonus', 'When you use your action to cast a cantrip, you can make a weapon attack as a bonus action. You can also spend 1 chaos point to use Demon’s Bite in its place.'),
        f(5, 112, 'Fel Barrage', 'action', 'You throw 5 pieces of fel at creatures that you can see within 120 feet. Each piece always hits and deals 2d4 fire damage. You can aim them at one creature or several.', { cost: '2 chaos points' }),
        f(8, 112, 'Reflective Instincts', 'reaction', 'When an ally hits a creature within 20 feet of you, you make a ranged weapon attack against it.'),
        f(13, 112, 'Fiery Brand', 'action', 'You cast banishment, fire shield or wall of fire.', { uses: { max: 1, reset: 'long' } }),
        f(15, 111, 'Metamorphosis: Wrath', 'special', 'You cast magic missile at level 4 as you change. The darts deal fire damage that cannot be reduced. You can fly at 60 feet. Your ranged weapon attacks are critical hits on a roll of 19 or 20.'),
      ],
    },
  ],
};
