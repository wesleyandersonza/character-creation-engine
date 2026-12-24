import type { ClassDef } from '../types';
import { f, step, steps } from '../helpers';

const mark = step({ 1: 'None', 2: '1d4', 7: '1d6', 12: '1d8', 17: '1d10' }, 'None');

export const hunter: ClassDef = {
  id: 'hunter', name: 'Hunter', page: 52, hitDie: 10, maxLevel: 20,
  blurb: 'A skilled tracker who fights with a loyal animal companion.',
  playstyle: 'You mark one enemy and hunt it down, usually with a bow or firearm. You do not cast spells. You use focus points for special attacks.',
  quick: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
  saves: ['str', 'dex'], armor: ['Light armour', 'Medium armour'], weapons: ['Simple weapons', 'Martial weapons', 'Firearms'], tools: [],
  skills: { choose: 3, from: ['animal', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] },
  requires: { any: { dex: 13, str: 13 }, text: 'Dexterity 13 or Strength 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Simple weapons', 'Martial weapons', 'One skill from the hunter list'],
  equipment: ['Scale mail, or leather armour', 'Two shortswords, or two simple melee weapons', 'A dungeoneer’s pack, or an explorer’s pack', 'A longbow and a quiver of 20 arrows'],
  kit: ['longbow', 'shortsword', 'shortsword', 'leather', 'arrows', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Hunter archetype', asi: [4, 8, 12, 16, 19],
  resources: [{
    id: 'focus', name: 'Focus points', reset: 'short',
    text: 'Points that pay for your focused attacks. You get them all back after a short or long rest. You also get 1 back when you roll a 20 on a weapon attack, or when you defeat a dangerous enemy (your GM decides).',
    max: (c) => steps({ 2: 2, 3: 3, 6: 4, 9: 5, 12: 6, 15: 7, 18: 8 })(c.level),
  }],
  columns: [{ name: 'Hunter’s Mark damage', text: 'Extra damage that you deal once each turn to the creature you have marked.', value: mark }],
  choices: [
    {
      id: 'hunter-style', name: 'Fighting style', noun: 'fighting style', page: 54, count: steps({ 2: 1 }),
      help: 'Choose the way you like to fight. The benefit is always on.',
      options: [
        { name: 'Archery', text: 'You gain +2 to attack rolls with ranged weapons.' },
        { name: 'Close Quarters Shooter', text: 'You can shoot at enemies within 5 feet of you without disadvantage. Your ranged attacks ignore half cover and three-quarters cover within 30 feet. You also gain +1 to ranged attack rolls.' },
        { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
        { name: 'Great Weapon Fighting', text: 'When you roll a 1 or 2 on a damage die for a melee weapon held in two hands, you can reroll that die. You must use the new roll.' },
      ],
    },
    {
      id: 'focus-attacks', name: 'Focused attacks', noun: 'focused attack', page: 54, count: steps({ 2: 2, 6: 3, 10: 4, 14: 5, 18: 6 }),
      help: 'Choose special attacks that you pay for with focus points. Say that you are using one before you roll. You can use only one on each attack.',
      options: [
        { name: 'Aimed Attack', kind: 'special', cost: '1 focus point', text: 'On a hit, the target also makes a Strength saving throw. On a failure it is knocked prone.' },
        { name: 'Carving Strike', kind: 'special', cost: '1 focus point', text: 'Make a melee attack, and also roll to hit each creature directly on either side of the target. Roll damage once. Every creature you hit takes that damage.' },
        { name: 'Concussive Attack', kind: 'special', cost: '1 focus point', text: 'On a hit, the target also makes a Constitution saving throw. On a failure it has disadvantage on attacks until the end of its next turn.' },
        { name: 'Disarming Attack', kind: 'special', cost: '1 focus point', text: 'On a hit, the target also makes a Strength saving throw. On a failure it drops one held object of your choice, which lands 10 feet away.' },
        { name: 'Disengaging Attack', kind: 'bonus', cost: '1 focus point', text: 'Straight after you take the Attack action, you take the Disengage action as a bonus action. You can then move away safely.' },
        { name: 'Resorting Attack', kind: 'reaction', cost: '1 focus point', text: 'When a creature misses you with a weapon attack, you make a weapon attack against it.' },
        { name: 'Piercing Shot', kind: 'special', cost: '1 focus point', text: 'When your ranged attack hits, you also attack every creature in a line directly behind the target, within the weapon’s normal range. Those extra attacks have disadvantage.' },
        { name: 'Steady Attack', kind: 'special', cost: '1 focus point', text: 'You have advantage on one weapon attack roll.' },
      ],
    },
  ],
  features: [
    f(1, 54, 'Animal Empathy', 'action', 'You can share simple ideas with a beast through sounds and gestures. You can also tell its mood, its needs and how to calm it. This does not work on a beast that you attacked in the last 10 minutes.'),
    f(1, 54, 'Natural Explorer', 'passive', 'You ignore difficult terrain that is not magical. You have advantage on initiative rolls. On your first turn in combat, you have advantage on attacks against creatures that have not acted yet. You also travel, track and find food in the wild more easily.', { fx: { adv: ['Advantage on initiative rolls'] } }),
    f(2, 54, 'Hunter’s Mark', 'bonus', 'Choose a creature that you can see within 120 feet. It is marked for 1 hour, or until you mark another creature. Once each turn, when you hit it with a weapon, you deal extra damage. You also have advantage on Perception and Survival checks to find it.'),
    f(2, 54, 'Focus', 'special', 'You use focus points to add an effect to an attack. When an effect asks for a saving throw, the difficulty is 8 + your proficiency bonus + your Wisdom modifier.'),
    f(3, 55, 'Animal Companion', 'special', 'You bond with a beast that is Medium or smaller, with a challenge rating of 1/2 or lower. It obeys you and rolls its own initiative. It uses your proficiency bonus, which it also adds to its AC and damage. It gains a hit die for each of your levels above 3. If it dies, you can bond with a new beast over 8 hours.'),
    f(5, 55, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
    f(8, 55, 'Fleet of Foot', 'passive', 'When you take the Dash action, difficult terrain does not slow you. Ordinary plants do not slow you or hurt you.'),
    f(9, 55, 'Know Your Prey', 'action', 'You learn two facts about your marked target within 120 feet. Choose from its creature type, Armour Class, speed, weaknesses, resistances, immunities or senses. You can study each creature once every 24 hours.'),
    f(13, 55, 'Hide in Plain Sight', 'bonus', 'You can take the Hide action as a bonus action. Nobody can track you without magic unless you allow it.'),
    f(17, 55, 'Honed Senses', 'passive', 'You can attack creatures that you cannot see without disadvantage. You also know where invisible creatures are within 30 feet, unless they are hidden from you.'),
    f(20, 55, 'Aspect of the Wild', 'special', 'Once on each of your turns, you can add your Wisdom modifier to one attack roll or one damage roll. You can decide after you see the roll.'),
  ],
  subclasses: [
    {
      id: 'beast-master', name: 'Beast Master', page: 56,
      blurb: 'Shares a deep bond with a powerful animal companion.',
      choices: [{
        id: 'aspect-wilds', name: 'Aspect of the Wilds', noun: 'aspect', page: 56, count: steps({ 11: 1 }),
        help: 'Choose one benefit that you have learned from your companion.',
        options: [
          { name: 'Pack Tactics', kind: 'passive', text: 'You have advantage on attacks against a creature if one of your allies is within 5 feet of it.' },
          { name: 'Pounce', kind: 'special', text: 'If you move at least 20 feet straight towards a creature and hit it with a melee attack, it makes a Strength saving throw. On a failure it is knocked prone.' },
          { name: 'Rampage', kind: 'bonus', text: 'When you reduce a creature to 0 hit points on your turn, you can move up to half your speed and attack again with the same weapon.' },
        ],
      }],
      features: [
        f(3, 56, 'Dire Tamer', 'passive', 'You can tame Large beasts with a challenge rating of 1 or lower.'),
        f(7, 56, 'Kindred Spirit', 'reaction', 'When you hit a creature on your turn, your companion can use its reaction to attack the same creature if it is close enough. You can also use your own reaction to warn your companion when it is attacked, so that it takes half damage.'),
        f(15, 56, 'One of the Pack', 'special', 'When damage would reduce you to 0 hit points, your companion can use its reaction to call to you. If you can hear it, you regain hit points equal to your hunter level.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'marksman', name: 'Marksman', page: 57,
      blurb: 'Strikes from far away with careful, deadly shots.',
      choices: [{
        id: 'multiattack', name: 'Multiattack', noun: 'attack', page: 57, count: steps({ 11: 1 }),
        help: 'Choose one way to shoot many enemies with a single action.',
        options: [
          { name: 'Barrage', kind: 'action', text: 'Make a ranged attack against any number of creatures in a 30-foot cone. Roll a separate attack for each target. You need ammunition for each one.' },
          { name: 'Volley', kind: 'action', text: 'Make a ranged attack against any number of creatures within 10 feet of a point in your weapon’s range. Roll a separate attack for each target. You need ammunition for each one.' },
        ],
      }],
      features: [
        f(3, 57, 'Careful Aim', 'bonus', 'Choose a creature that you can see within range. Until the end of your turn, your ranged attacks against it ignore half and three-quarters cover. Each hit deals extra damage equal to 2 plus half your hunter level.', { uses: { max: 3, reset: 'short' } }),
        f(7, 57, 'Aspect of the Eagle', 'bonus', 'You can take the Search action as a bonus action. You also gain proficiency in Perception, Investigation or Survival. If you already have all three, you double your proficiency bonus for one of them.'),
        f(15, 57, 'Marksman’s Focus', 'passive', 'When you roll initiative and have no uses of Careful Aim left, you regain one use.'),
      ],
    },
    {
      id: 'survival', name: 'Survival', page: 57,
      blurb: 'Hunts up close with fierce and brutal attacks.',
      choices: [{
        id: 'aspect-beast', name: 'Aspect of the Beast', noun: 'aspect', page: 57, count: steps({ 15: 1 }),
        help: 'Choose the beast whose strengths you take on.',
        options: [
          { name: 'Cheetah', kind: 'passive', text: 'When a Dexterity saving throw would halve damage, you take no damage on a success and half damage on a failure.' },
          { name: 'Monkey', kind: 'reaction', text: 'When a creature misses you with a melee attack, you make it repeat that attack against another creature of your choice.' },
          { name: 'Turtle', kind: 'reaction', text: 'When an attacker that you can see hits you, you halve the damage of that attack.' },
        ],
      }],
      features: [
        f(3, 57, 'Predator', 'passive', 'You add your Wisdom modifier to initiative rolls. On your first turn of each combat, your speed increases by 10 feet and you can make one extra attack. If the extra attack hits, it deals an extra 1d8 damage.', { fx: { init: (c) => c.mod.wis } }),
        f(7, 57, 'Camouflage', 'special', 'You can cast pass without trace as a ritual, without material components. You need fresh mud, plants, soot or similar natural materials.'),
        f(11, 57, 'Marked Counter', 'reaction', 'When your marked target makes you roll a saving throw, you attack it first. If you hit, you have advantage on that saving throw.'),
      ],
    },
  ],
};
