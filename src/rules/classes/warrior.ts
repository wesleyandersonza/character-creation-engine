import type { ClassDef, Option } from '../types';
import { f, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const };
const rp = (n: number) => `${n} rage point${n > 1 ? 's' : ''}`;
const styles: Option[] = [
  { name: 'Defense', text: 'You gain +1 Armour Class while you wear armour.' },
  { name: 'Great Weapon Fighting', text: 'With a two-handed or versatile weapon, you can attack without your proficiency bonus. If you hit, you add twice that bonus to the damage.' },
  { name: 'Interception', kind: 'reaction', text: 'When someone within 10 feet is hit, the damage is lower by 1d10 plus your proficiency bonus.' },
  { name: 'Protection', kind: 'reaction', text: 'When someone within 10 feet is attacked, the attack has disadvantage. You must hold a shield.' },
  { name: 'Sentinel Fighting', text: 'With a reach weapon, you can make an opportunity attack when an enemy comes within your reach, or moves 5 feet or more inside it.' },
  { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
  { name: 'Versatile Weapon Fighting', text: 'You gain +1 to attack and damage rolls when a versatile weapon is your only weapon.' },
];
const tech = { max: (c: { level: number }) => steps({ 5: 2, 13: 3, 19: 4 })(c.level), reset: 'long' as const };
const use = (n: string) => `1 use of ${n} Techniques`;

export const warrior: ClassDef = {
  id: 'warrior', name: 'Warrior', page: 122, hitDie: 10, maxLevel: 20,
  blurb: 'A master of weapons who turns anger into strength.',
  playstyle: 'You fight at the front and can take many hits. Your hits give you rage points, and you spend them on special attacks. This is a good class for new players.',
  quick: ['str', 'con', 'dex', 'wis', 'cha', 'int'],
  saves: ['str', 'con'], armor: ['All armour', 'Shields'], weapons: ['Simple weapons', 'Martial weapons', 'Firearms'], tools: [],
  skills: { choose: 2, from: ['acrobatics', 'animal', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival'] },
  requires: { any: { str: 13, dex: 13 }, text: 'Strength 13 or Dexterity 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields', 'Simple weapons', 'Martial weapons'],
  equipment: ['Chain mail, or leather armour with a longbow and 20 arrows', 'A martial weapon and a shield, or two martial weapons', 'A light crossbow and 20 bolts, or two handaxes', 'A dungeoneer’s pack, or an explorer’s pack'],
  kit: ['longsword', 'shield', 'chain-mail', 'handaxe', 'handaxe', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Martial archetype', asi: [4, 8, 12, 16, 19],
  resources: [{
    id: 'rage', name: 'Rage points', reset: 'short', start: 'empty',
    text: 'You begin each fight with none. You gain 1 for each melee hit of your Attack action, if none of these attacks spent rage. You lose them when the fight ends.',
    max: (c) => steps({ 1: 2, 3: 3, 5: 4, 7: 5, 9: 6, 11: 7, 13: 8, 15: 9, 17: 10 })(c.level),
  }],
  columns: [],
  choices: [
    { id: 'warrior-style', name: 'Fighting style', noun: 'fighting style', page: 124, count: steps({ 1: 1 }), help: 'Choose the way you like to fight. The benefit is always on.', options: styles },
    {
      id: 'rage-features', name: 'Rage maneuvers', noun: 'maneuver', page: 128, count: steps({ 1: 2, 6: 3, 13: 4, 17: 5 }),
      help: 'You always know Heroic Strike. Choose the others here. You use a maneuver when you hit with a weapon, unless its text says something else.',
      options: [
        { name: 'Anger Management', minLevel: 6, kind: 'special', cost: rp(1), text: 'You change your stance without a bonus action.' },
        { name: 'Battle Shout', kind: 'bonus', cost: rp(2), text: 'Friends who hear you have advantage on their next attack until your next turn.' },
        { name: 'Berserker’s Rage', only: ['fury'], kind: 'bonus', cost: rp(2), text: 'You end one condition on yourself. This does not work when you are grappled or unconscious.' },
        { name: 'Cleave', kind: 'special', cost: rp(2), text: 'If your attack roll would also hit another enemy in your reach, both take the damage.' },
        { name: 'Charge', kind: 'bonus', cost: rp(1), text: 'You run up to your speed next to an enemy, without opportunity attacks. In the first round, this gives you 1 rage point and costs nothing.' },
        { name: 'Disarm', kind: 'special', cost: rp(2), text: 'The target makes a Strength save or drops one object that you choose.' },
        { name: 'Execute', minLevel: 11, kind: 'special', cost: rp(4), text: 'The target dies if it has fewer hit points than four times your level. A DC 12 Insight check tells you if it does.' },
        { name: 'Hamstring', kind: 'special', cost: rp(1), text: 'The target moves at half speed until the end of your next turn.' },
        { name: 'Heroic Leap', kind: 'bonus', cost: rp(2), text: 'You jump up to your speed. Creatures within 10 feet of your landing make a Dexterity save against 1d10 plus your level. A success halves it.' },
        { name: 'Ignore Pain', only: ['protection'], kind: 'reaction', cost: rp(2), text: 'You take half of the physical damage this turn.' },
        { name: 'Mortal Strike', only: ['arms'], kind: 'special', cost: rp(2), text: 'Your two-handed weapon ignores resistance and deals 1d10 more. Each attack that you give up this turn adds 2d10.' },
        { name: 'Pummel', kind: 'special', cost: rp(1), text: 'The target has disadvantage on a concentration save that this attack causes.' },
        { name: 'Raging Blow', only: ['fury'], kind: 'special', cost: rp(2), text: 'You add your proficiency bonus to the damage once for each melee hit that you made this turn.' },
        { name: 'Rend', kind: 'special', cost: rp(2), text: 'The target makes a Constitution save or bleeds for 1 minute. It loses 1d6 hit points now and each turn. This is 2d6 from level 7 and 3d6 from level 13.' },
        { name: 'Storm Bolt', minLevel: 5, kind: 'special', cost: rp(2), text: 'In place of one attack, you throw a hammer at a target within 30 feet. It makes a Constitution save. It is stunned until the end of your next turn, or incapacitated if it succeeds.' },
        { name: 'Sunder Armor', kind: 'special', cost: rp(1), text: 'The next friend who hits the target adds your proficiency bonus and rolls the damage twice, keeping the better result.' },
        { name: 'Taunting Strike', kind: 'special', cost: rp(2), text: 'The target makes a Wisdom save or is taunted until the end of your next turn.' },
      ],
    },
  ],
  features: [
    f(1, 124, 'Inner Rage', 'passive', 'Your hits build rage, and you spend it on maneuvers. When one asks for a saving throw, the number to reach is 8 plus your proficiency bonus plus your Strength modifier.'),
    f(1, 129, 'Heroic Strike', 'special', 'You roll the damage dice of a weapon again and keep the result that you prefer. You can add this to another maneuver.', { cost: rp(1) }),
    f(2, 124, 'Victory Rush', 'reaction', 'When you drop an enemy to 0 hit points, you spend 1 Hit Die to heal. From level 10, you can spend 2.'),
    f(5, 124, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action. This becomes three times at level 11 and four times at level 17.', { fx: { attacks: 2 } }),
    f(6, 125, 'Stance Mastery', 'special', 'Choose a stance when you roll initiative. A bonus action changes it. Battle: enemies have disadvantage on opportunity attacks, and you can slow one. Berserker: you roll Victory Rush with advantage, also after a critical hit. Defensive: you use Constitution for saves against damage, and can lower damage by your level.'),
    f(10, 125, 'Bloodrage', 'special', 'You gain 3 rage points at once.', { uses: { max: (c) => (c.level >= 14 ? 2 : 1), reset: 'short' } }),
    f(11, 124, 'Extra Attack (three)', 'passive', 'You attack three times when you take the Attack action.', { fx: { attacks: 3 } }),
    f(17, 124, 'Extra Attack (four)', 'passive', 'You attack four times when you take the Attack action.', { fx: { attacks: 4 } }),
    f(20, 125, 'Rallying Cry', 'special', 'Friends within 60 feet gain 20 temporary hit points. Each can use a reaction to take one action.', { uses: { max: 1, reset: 'short' } }),
  ],
  subclasses: [
    {
      id: 'arms', name: 'Arms', page: 125, blurb: 'Uses a large weapon with skill and controls the fight.',
      choices: [{ id: 'arms-style', name: 'Second fighting style', noun: 'fighting style', page: 126, count: steps({ 11: 1 }), help: 'Your experience gives you one more fighting style.', options: styles }],
      features: [
        f(3, 125, 'Tactician', 'passive', 'You can Help or Disengage with a bonus action. Your first maneuver each turn costs 1 rage less. You are proficient in Insight.', { fx: { skills: ['insight'] } }),
        f(3, 125, 'Slam', 'passive', 'You add your Constitution modifier to the damage of two-handed weapons.'),
        f(5, 125, 'Arms Techniques', 'special', 'You know three strong maneuvers: Colossus Smash, Bladestorm and Overpower. You can use them only a few times a day.', { uses: tech }),
        f(5, 125, 'Colossus Smash', 'special', 'You hit so hard that all friends add your Strength modifier to damage against the target until your next turn. This also costs 2 rage points.', { cost: use('Arms') }),
        f(5, 125, 'Bladestorm', 'action', 'You attack each enemy within 10 feet, and can do it again on your next turn for free. This also costs 2 rage points.', { cost: use('Arms') }),
        f(5, 125, 'Overpower', 'reaction', 'When a melee attack hits you, your Armour Class is 5 higher. If it now misses, you attack the enemy. This also costs 2 rage points.', { cost: use('Arms') }),
        f(7, 125, 'Deadly Calm', 'special', 'Until the end of your next turn, maneuvers cost 2 rage less.', { uses: day }),
        f(9, 126, 'Die by the Sword', 'bonus', 'Until the end of your next turn, you can use Overpower for free once each turn.', { uses: day }),
        f(15, 126, 'Deep Wounds', 'reaction', 'A creature that you hit with a maneuver bleeds. At the start of its turn, you can deal your weapon damage to it. Healing stops this.'),
      ],
    },
    {
      id: 'fury', name: 'Fury', page: 126, blurb: 'Attacks wildly with a weapon in each hand.',
      features: [
        f(3, 126, 'Frothing Berserker', 'passive', 'You are proficient in Intimidation and can use Strength for it. Off-hand hits also give rage. You can use any melee weapon in each hand. A two-handed weapon in one hand has -2 to attack rolls. You ignore one level of exhaustion.', { fx: { skills: ['intimidation'] } }),
        f(3, 126, 'Death Wish', 'special', 'On your first attack, you can choose to have advantage on Strength attacks this turn. Attacks against you then have advantage until your next turn.'),
        f(5, 126, 'Fury Techniques', 'special', 'You know three strong maneuvers: Rampage, Bloodthirst and Whirlwind. You can use them only a few times a day.', { uses: tech }),
        f(5, 126, 'Rampage', 'special', 'You take the Attack action twice this turn. Neither gives you rage. This also costs 2 rage points.', { cost: use('Fury') }),
        f(5, 126, 'Bloodthirst', 'reaction', 'When you hit in melee, you use Victory Rush. This also costs 2 rage points.', { cost: use('Fury') }),
        f(5, 126, 'Whirlwind', 'action', 'You strike each enemy in your reach with both weapons. This also costs 2 rage points.', { cost: use('Fury') }),
        f(7, 127, 'Recklessness', 'special', 'For up to 1 minute, each of your hits is a critical hit. You gain one level of exhaustion at the end of each of your turns, and you can stop then.', { uses: day }),
        f(9, 127, 'Enraged Regeneration', 'passive', 'If you have less than half of your hit points at the end of your turn, you regain your Constitution modifier for each rage point that you gained this turn.'),
        f(11, 127, 'Thirst for Blood', 'passive', 'Your melee critical hits roll one more weapon die.'),
        f(15, 127, 'War Machine', 'passive', 'Your Strength and Constitution, and their limits, rise by 2.', { fx: { ability: { str: 2, con: 2 } } }),
      ],
    },
    {
      id: 'protection', name: 'Protection', page: 127, blurb: 'Uses a shield to block, strike and protect.',
      features: [
        f(3, 127, 'Vigilance', 'passive', 'You are proficient in Perception and notice hidden creatures with advantage. Shield Block and Shield Slam give you 1 rage. You know Taunting Strike. It costs 1 rage and allows no save.', { fx: { skills: ['perception'] } }),
        f(3, 127, 'Shield Block', 'bonus', 'The next physical damage against you is lower by your level plus your Constitution modifier.'),
        f(3, 127, 'Shield Slam', 'bonus', 'After the Attack action, you hit with your shield for 1d4 plus Strength. A magic shield adds its bonus.'),
        f(5, 128, 'Protection Techniques', 'special', 'You know three strong maneuvers: Shield Wall, Spell Reflect and Thunder Clap. You can use them only a few times a day.', { uses: tech }),
        f(5, 128, 'Shield Wall', 'bonus', 'You take half of all damage until your next turn. This also costs 2 rage points.', { cost: use('Protection') }),
        f(5, 128, 'Spell Reflect', 'reaction', 'A spell that failed against only you turns back to its caster. This also costs 2 rage points.', { cost: use('Protection') }),
        f(5, 128, 'Thunder Clap', 'action', 'Creatures within 15 feet make a Wisdom save against 2d12 plus your level in thunder damage. Those who fail also move at half speed. A success halves the damage. This also costs 2 rage points.', { cost: use('Protection') }),
        f(7, 128, 'Avatar', 'special', 'For 1 minute, you are large and your reach is 5 feet longer. You take half of the first damage each round, have advantage on Strength checks and can use Thunder Clap for free each turn.', { uses: day }),
        f(9, 128, 'Intervene', 'reaction', 'When someone within 10 feet is hit, the damage is lower by 1d10 plus your proficiency bonus. If you already had the style Interception, ask your GM about its mastery.'),
        f(11, 128, 'Indomitable', 'passive', 'Critical hits against you are normal hits. You have advantage against falling prone.'),
        f(15, 128, 'Revenge', 'passive', 'You have advantage against an enemy that missed you since your last turn.'),
      ],
    },
  ],
};
