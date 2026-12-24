import type { ClassDef, Option } from '../types';
import { f, steps } from '../helpers';

const styles: Option[] = [
  { name: 'Defense', text: 'While you wear armour, you gain +1 to your Armour Class.' },
  { name: 'Dueling', text: 'When you hold a melee weapon in one hand and no other weapon, you deal +2 damage with it.' },
  { name: 'Great Weapon Fighting', text: 'When you roll a 1 or 2 on a damage die for a melee weapon held in two hands, you can reroll that die. You must use the new roll.' },
  { name: 'Protection', kind: 'reaction', text: 'When a creature that you can see attacks someone within 5 feet of you, you give that attack disadvantage. You must be holding a shield.' },
  { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
];

export const warrior: ClassDef = {
  id: 'warrior', name: 'Warrior', page: 96, hitDie: 10, maxLevel: 20,
  blurb: 'A master of weapons who turns anger into strength.',
  playstyle: 'You fight at the front and can take many hits. You enter a rage and spend rage points on special attacks. This is a good class for new players.',
  quick: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
  saves: ['str', 'con'], armor: ['All armour', 'Shields'], weapons: ['Simple weapons', 'Martial weapons', 'Firearms'], tools: [],
  skills: { choose: 2, from: ['acrobatics', 'animal', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] },
  requires: { any: { str: 13, dex: 13 }, text: 'Strength 13 or Dexterity 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields', 'Simple weapons', 'Martial weapons'],
  equipment: ['Chain mail, or leather armour with a longbow and 20 arrows', 'A martial weapon and a shield, or two martial weapons', 'A light crossbow and 20 bolts, or two handaxes', 'A dungeoneer’s pack, or an explorer’s pack'],
  kit: ['longsword', 'shield', 'chain-mail', 'handaxe', 'handaxe', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Martial stance', asi: [4, 8, 12, 14, 16, 19],
  resources: [
    {
      id: 'rages', name: 'Rages', reset: 'long',
      text: 'The number of times that you can enter a rage before you need a long rest.',
      max: (c) => steps({ 2: 2, 3: 3, 6: 4, 12: 5, 17: 6 })(c.level),
    },
    {
      id: 'rage', name: 'Rage points', reset: 'short',
      text: 'Points that you spend on rage abilities while you are in a rage. You begin each rage with the number in your Rage Reserve. You gain 1 more when you hit with a melee attack that you did not spend points on. You can never have more points than your warrior level.',
      max: (c) => (c.level < 2 ? 0 : c.level),
    },
  ],
  columns: [{ name: 'Rage Reserve', text: 'The number of rage points that you have when a rage begins.', value: (l) => (l < 2 ? 'None' : String(Math.ceil(l / 2))) }],
  choices: [
    {
      id: 'warrior-style', name: 'Fighting style', noun: 'fighting style', page: 98, count: steps({ 1: 1 }),
      help: 'Choose the way you like to fight. The benefit is always on.', options: styles,
    },
    {
      id: 'rage-features', name: 'Rage abilities', noun: 'rage ability', page: 98, count: steps({ 2: 2, 7: 3, 10: 4, 15: 5 }),
      help: 'Choose abilities that you pay for with rage points while you are in a rage.',
      options: [
        { name: 'Berserker Rage', kind: 'action', cost: '3 rage points', text: 'You end one effect that is making you charmed or frightened.' },
        { name: 'Charge', kind: 'action', cost: '2 rage points', text: 'You take the Dash action. If you move at least 20 feet straight towards a target, you can make one weapon attack against it with advantage.' },
        { name: 'Deep Wounds', kind: 'special', cost: '3 rage points', text: 'When you hit with a piercing or slashing weapon, the target makes a Constitution saving throw. On a failure, healing on it is reduced by your warrior level for 1 minute. It repeats the saving throw at the end of each of its turns.' },
        { name: 'Disarm', kind: 'special', cost: '2 rage points', text: 'Decide before you attack. If you hit, the target drops its weapon in an empty space of your choice within 10 feet of it.' },
        { name: 'Execute', kind: 'special', cost: '6 rage points', text: 'When you hit with a weapon, you deal extra damage equal to your warrior level.' },
        { name: 'Hamstring', kind: 'special', cost: '3 rage points', text: 'Decide before you attack. If you hit, the target makes a Constitution saving throw. Until the start of your next turn, its speed is 0 on a failure, or half on a success.' },
        { name: 'Ignore Pain', kind: 'reaction', cost: '2 rage points', text: 'When a weapon hits you, you take half damage from nonmagical bludgeoning, piercing and slashing attacks until the start of your next turn.' },
        { name: 'Raging Blow', kind: 'special', cost: '1 or more rage points', text: 'When you roll damage for a weapon attack, reroll one damage die for each point that you spend. You must use the new rolls.' },
      ],
    },
  ],
  features: [
    f(1, 98, 'Second Wind', 'bonus', 'You regain 1d10 plus your warrior level hit points.', { uses: { max: 1, reset: 'short' } }),
    f(2, 98, 'Rage', 'bonus', 'You enter a rage for 1 minute and gain rage points to spend. The rage ends early if you fall unconscious, or if a turn passes in which you did not attack an enemy or take damage. When a rage ability asks for a saving throw, the difficulty is 8 + your proficiency bonus + your Strength modifier.', { cost: '1 rage' }),
    f(5, 98, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
    f(6, 99, 'Action Surge', 'special', 'You take one extra action on your turn. You can do this once each turn.', { uses: { max: (c) => (c.level >= 17 ? 2 : 1), reset: 'short' } }),
    f(10, 99, 'Dauntless', 'passive', 'You have advantage on initiative rolls. If you are surprised, you can still act on your first turn when you enter a rage on that turn.', { fx: { adv: ['Advantage on initiative rolls'] } }),
    f(20, 98, 'Extra Attack (2)', 'passive', 'You attack three times when you take the Attack action.', { fx: { attacks: 3 } }),
  ],
  subclasses: [
    {
      id: 'arms', name: 'Arms', page: 99,
      blurb: 'Swings huge weapons with patience, skill and crushing force.',
      choices: [{
        id: 'arms-style', name: 'Second fighting style', noun: 'fighting style', page: 99, count: steps({ 9: 1 }),
        help: 'Choose a second way to fight. Do not choose the one that you already have.', options: styles,
      }],
      features: [
        f(3, 99, 'Overpower', 'passive', 'When you hit with a weapon that you are proficient with, you deal extra damage. The extra damage is 1d4, then 1d6 at level 10, 1d8 at level 16 and 1d10 at level 20.'),
        f(7, 99, 'Seasoned Soldier', 'special', 'After you watch or talk to a creature for 1 minute outside combat, you learn how it compares with you in two ways. Choose from Strength, Dexterity, Constitution, Armour Class, current hit points, total class levels or warrior levels.'),
        f(11, 99, 'Colossus Smash', 'special', 'Decide before you take the Attack action. If one of your weapon attacks hits, your allies have advantage on weapon attacks against that creature until the start of your next turn.', { cost: '2 rage points' }),
        f(15, 99, 'Improved Critical', 'passive', 'Your weapon attacks are critical hits on a roll of 19 or 20.'),
        f(18, 99, 'Opportunity Strikes', 'reaction', 'You get an extra reaction on every other creature’s turn. You can use it only for an opportunity attack, and not on a turn when you use your normal reaction.'),
      ],
    },
    {
      id: 'fury', name: 'Fury', page: 99,
      blurb: 'Loses all caution in a storm of fast, savage attacks.',
      features: [
        f(3, 99, 'Rampage', 'bonus', 'You have advantage on weapon attacks until the end of your turn. You also gain 5 temporary hit points. This becomes 10 at level 10 and 15 at level 15.', { uses: { max: 3, reset: 'long' } }),
        f(7, 99, 'Titan’s Grip', 'passive', 'You can hold a two-handed melee weapon in one hand if you are proficient with it. Versatile weapons deal their larger damage in one hand.'),
        f(9, 99, 'Tireless Rampage', 'passive', 'When you roll initiative and have no uses of Rampage left, you regain one use.'),
        f(11, 99, 'Bloodthirst', 'special', 'Decide before you take the Attack action. Your first hit this turn adds twice your ability modifier to its damage.', { cost: '1 rage point' }),
        f(15, 100, 'Into the Fray', 'passive', 'You can make an opportunity attack when a creature moves 5 feet or more within your reach. If you hit, its speed becomes 0 until the end of the turn.'),
        f(18, 100, 'Anger Management', 'reaction', 'When damage would reduce you to 0 hit points, you stay awake and take an extra turn at once. Damage during that turn still causes failed death saving throws. You fall unconscious at the end of it if you still have 0 hit points.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'protection', name: 'Protection', page: 100,
      blurb: 'Holds the line with a shield and dares enemies to try.',
      features: [
        f(3, 100, 'Taunt', 'action', 'Creatures of your choice within 30 feet make a Wisdom saving throw against 8 + your Strength modifier + your proficiency bonus. On a failure, they have disadvantage on attacks against anyone except you for 1 minute. They repeat the saving throw at the end of each of their turns.', { uses: { max: 1, reset: 'short' } }),
        f(7, 100, 'Intercept', 'reaction', 'When an attack hits you or a creature that you can see within 5 feet, roll 1d8 and add it to the target’s AC against that attack. If it still hits, the target takes half damage. You need a melee weapon or a shield.', { uses: { max: (c) => Math.max(1, c.mod.con), reset: 'long' } }),
        f(9, 100, 'Never Surrender', 'passive', 'You can use Second Wind twice between rests. When you succeed on a death saving throw, you can use Second Wind even though you are unconscious.'),
        f(11, 100, 'Shield Slam', 'bonus', 'Straight after you hit with a melee attack on your turn, you attack with your shield. A hit deals bludgeoning damage equal to your warrior level. The target also makes a Constitution saving throw or is stunned until the end of its next turn.', { cost: '3 rage points' }),
        f(15, 100, 'Unstoppable Force', 'passive', 'Critical hits against you become normal hits. Attempts to knock you prone have disadvantage, and you can be pushed only half as far.'),
        f(18, 100, 'Last Stand', 'passive', 'At the start of each of your turns, you regain 5 plus your Constitution modifier hit points if you have half of your hit points or fewer. This does not work at 0 hit points.'),
      ],
    },
  ],
};
