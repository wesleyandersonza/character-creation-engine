import type { ClassDef } from '../types';
import { f, steps } from '../helpers';

export const rogue: ClassDef = {
  id: 'rogue', name: 'Rogue', page: 80, hitDie: 8, maxLevel: 20,
  blurb: 'A quick and quiet expert who strikes when the enemy is distracted.',
  playstyle: 'You strike once each turn for heavy damage, then move away. You are also the best at skills such as sneaking and picking locks.',
  quick: ['dex', 'int', 'con', 'cha', 'wis', 'str'],
  saves: ['dex', 'int'], armor: ['Light armour'], weapons: ['Simple weapons', 'Hand crossbows', 'Longswords', 'Rapiers', 'Shortswords'], tools: ['Thieves’ tools'],
  skills: { choose: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight', 'stealth'] },
  requires: { all: { dex: 13 }, text: 'Dexterity 13' },
  multiProfs: ['Light armour', 'Thieves’ tools', 'One skill from the rogue list'],
  equipment: ['A rapier, or a shortsword', 'A shortbow and 20 arrows, or a shortsword', 'A burglar’s pack, a dungeoneer’s pack or an explorer’s pack', 'Leather armour, two daggers and thieves’ tools'],
  kit: ['rapier', 'shortbow', 'arrows', 'leather', 'dagger', 'dagger', 'thieves-tools', 'burglars-pack'],
  subclassLevel: 3, subclassWord: 'Roguish specialization', asi: [4, 8, 10, 12, 16, 19],
  resources: [],
  columns: [{ name: 'Sneak Attack damage', text: 'Extra damage that you can deal once each turn with Sneak Attack.', value: (l) => `${Math.ceil(l / 2)}d6` }],
  choices: [],
  features: [
    f(1, 82, 'Expertise', 'choice', 'Choose two skills that you are proficient in, or one skill and thieves’ tools. Your proficiency bonus is doubled for them. You choose two more at level 6. Mark them with Expert on the Skills list.'),
    f(1, 82, 'Sneak Attack', 'special', 'Once each turn, you deal extra damage when you hit with a finesse or ranged weapon. You need advantage on the attack. You can also do it without advantage when another enemy of the target is within 5 feet of it and you do not have disadvantage.'),
    f(1, 82, 'Thieves’ Cant', 'passive', 'You know a secret mix of words, signs and symbols that criminals use to pass messages.', { fx: { languages: ['Thieves’ Cant'] } }),
    f(2, 82, 'Cunning Action', 'bonus', 'You take the Dash, Disengage or Hide action as a bonus action on each of your turns.'),
    f(5, 82, 'Uncanny Dodge', 'reaction', 'When an attacker that you can see hits you, you halve the damage of that attack.'),
    f(7, 82, 'Evasion', 'passive', 'When a Dexterity saving throw would halve damage, you take no damage on a success and half damage on a failure.'),
    f(11, 82, 'Reliable Talent', 'passive', 'When you make an ability check that uses your proficiency bonus, treat a roll of 9 or lower as a 10.'),
    f(14, 82, 'Blindsense', 'passive', 'If you can hear, you know where hidden and invisible creatures are within 10 feet of you.'),
    f(15, 82, 'Slippery Mind', 'passive', 'You are proficient in Wisdom saving throws.', { fx: { saves: ['wis'] } }),
    f(18, 82, 'Elusive', 'passive', 'No attack against you has advantage while you are able to act.'),
    f(20, 82, 'Stroke of Luck', 'special', 'You turn a missed attack into a hit. Or, when you fail an ability check, you treat the roll as a 20.', { uses: { max: 1, reset: 'short' } }),
  ],
  subclasses: [
    {
      id: 'assassin', name: 'Assassin', page: 82,
      blurb: 'Ends fights early with poison and surprise.',
      features: [
        f(3, 82, 'Assassin’s Intuition', 'passive', 'You have advantage on attacks against creatures that have not acted yet in the combat. Your first hit on a creature in the first round deals extra damage equal to your rogue level.'),
        f(9, 82, 'Poisoned Knife', 'special', 'You are proficient with the poisoner’s kit. When you use Sneak Attack, the target makes a Constitution saving throw against 8 + your Intelligence modifier + your proficiency bonus. On a failure, the Sneak Attack damage becomes poison damage and the target is poisoned for 1 minute. It also cannot heal, or loses 10 feet of speed, or cannot take reactions (you choose). On a success, it takes half of that damage.', { uses: { max: (c) => Math.max(1, c.mod.int), reset: 'short' }, fx: { profs: ['Poisoner’s kit'] } }),
        f(13, 83, 'Venomous Wounds', 'passive', 'A creature poisoned by your Poisoned Knife has disadvantage on one type of saving throw that you choose.'),
        f(17, 83, 'Seal Fate', 'special', 'When you hit a creature with a weapon, it makes a Constitution saving throw against 8 + your Strength or Dexterity modifier + your proficiency bonus. On a failure, the damage is doubled and it also fails its saving throw against Poisoned Knife.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'outlaw', name: 'Outlaw', page: 83,
      blurb: 'Fights face to face with dirty tricks and a loaded pistol.',
      features: [
        f(3, 83, 'Firearm Intrigue', 'passive', 'You are proficient with firearms.', { fx: { profs: ['Firearms'] } }),
        f(3, 83, 'Hit and Run', 'passive', 'When you make a melee attack against a creature, it cannot make opportunity attacks against you for the rest of your turn. You can also use Sneak Attack without advantage on a creature within 5 feet of you, if no other creature is within 5 feet of you and you do not have disadvantage.'),
        f(9, 83, 'Quick Combatant', 'passive', 'Your speed increases by 10 feet.', { fx: { speed: 10 } }),
        f(13, 83, 'Misdirection', 'reaction', 'When you are attacked while another creature is within 5 feet of you, you make the attack target that creature.', { uses: { max: (c) => Math.max(1, c.mod.dex), reset: 'short' } }),
        f(17, 83, 'Adrenaline Rush', 'passive', 'You take two turns in the first round of combat. Your second turn is at your initiative minus 10. This does not work when you are surprised.'),
      ],
    },
    {
      id: 'subtlety', name: 'Subtlety', page: 83,
      blurb: 'Moves through shadows, strikes unseen and disappears again.',
      features: [
        f(3, 83, 'Symbols of Death', 'bonus', 'You place a symbol on a creature that you can see for 1 minute. You can use Sneak Attack against it without advantage, as long as you do not have disadvantage.', { uses: { max: (c) => Math.max(1, c.mod.dex), reset: 'short' } }),
        f(3, 83, 'Nightblade', 'passive', 'You can see in the dark up to 60 feet, or 30 feet further than your race allows. You have advantage on Stealth checks when you move no more than half your speed that turn.', { fx: { senses: ['Darkvision 60 ft (or 30 ft more than your race allows)'] } }),
        f(9, 83, 'Shadowstep', 'bonus', 'You teleport up to 30 feet to a space beside a creature that you can see. If you hit that creature this turn, its speed is halved until the start of your next turn.', { uses: { max: (c) => steps({ 9: 2, 13: 3, 17: 4 })(c.level), reset: 'short' } }),
        f(13, 83, 'Cloak of Shadows', 'reaction', 'When a creature attacks you without advantage, you give that attack disadvantage. You must decide before you know the result.'),
        f(17, 83, 'Veil of Deceit', 'passive', 'Nobody can read your thoughts unless you allow it. Magic that detects lies always shows that you are truthful if you wish, and it cannot force you to tell the truth.'),
      ],
    },
  ],
};
