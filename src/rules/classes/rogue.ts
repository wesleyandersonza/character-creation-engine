import type { ClassDef, Ctx } from '../types';
import { f, step, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const }, rest = { max: 1, reset: 'short' as const };
const en = (n: number) => `${n} energy`;
const more = '1 or more energy';
const ENERGY = 'Power for your gambits and finishers. Once each turn, a hit with a light melee weapon gives you 1, unless it was an opener. From level 5 you also gain 1 at the start of your turn, and from level 11 you gain 2. Outside a fight, it returns by 1 each minute.';
const AS = ['assassin'], OU = ['outlaw'], SU = ['subtlety'];

export const rogue: ClassDef = {
  id: 'rogue', name: 'Rogue', page: 98, hitDie: 8, maxLevel: 20,
  blurb: 'A quick and silent fighter who strikes from the shadows.',
  playstyle: 'You hide, open the fight with one very strong hit, then use energy for clever tricks. You are also the best at skills such as sneaking and picking locks.',
  quick: ['dex', 'con', 'int', 'cha', 'wis', 'str'],
  saves: ['dex', 'int'], armor: ['Light armour'], weapons: ['Simple weapons', 'Hand crossbows', 'Longswords', 'Rapiers', 'Shortswords'], tools: ['Thieves’ tools'],
  skills: { choose: 3, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight'] },
  requires: { all: { dex: 13 }, text: 'Dexterity 13' },
  multiProfs: ['Light armour', 'Thieves’ tools', 'One skill from the rogue list'],
  equipment: ['A rapier, a shortsword or a dagger', 'A shortbow and 20 arrows, a shortsword or darts', 'A burglar’s pack, a dungeoneer’s pack or an explorer’s pack', 'Leather armour, a dagger and thieves’ tools'],
  kit: ['shortsword', 'shortbow', 'arrows', 'leather', 'dagger', 'dagger', 'thieves-tools', 'burglars-pack'],
  subclassLevel: 3, subclassWord: 'Roguish specialization', asi: [4, 8, 10, 12, 16, 19],
  resources: [{ id: 'energy', name: 'Energy', reset: 'short', text: ENERGY, max: (c) => (c.level < 3 ? 0 : Math.max(1, c.mod.con + c.prof)) }],
  columns: [{ name: 'Opener damage', text: 'Extra damage on your first attack of a turn when you attack from Stealth.', value: step({ 1: '2d6', 2: '3d6', 4: '4d6', 5: '5d6', 7: '6d6', 8: '7d6', 10: '8d6', 11: '9d6', 13: '10d6', 14: '11d6', 16: '12d6', 17: '13d6', 19: '14d6', 20: '15d6' }, '') }],
  choices: [{
    id: 'gambits', name: 'Thieves’ gambits', noun: 'gambit', page: 105, count: steps({ 3: 1, 6: 2, 10: 3, 14: 4 }),
    help: 'You always know Evasion, Sprint and Vanish. Choose the others here. You pay for them with energy.',
    options: [
      { name: 'Acrobatic Strikes', only: OU, kind: 'special', cost: en(1), text: 'Your reach is 10 feet for 1 minute.' },
      { name: 'Cold Blood', only: SU, text: 'You can reroll each 1 and 2 on the damage dice of a finisher.' },
      { name: 'Kidney Shot', only: SU, kind: 'special', cost: more, uses: rest, text: 'You use this in place of Eviscerate. It deals 1d4, and the target makes a Constitution save or is stunned for a round. Each point of energy makes the save harder by 1.' },
      { name: 'Pistol Shot', only: OU, kind: 'action', cost: en(1), text: 'You draw a pistol and shoot. If you hit, you gain 2 energy. You can also shoot with no energy, and then you gain 1.' },
      { name: 'Poisoned Knife', only: AS, minLevel: 6, kind: 'action', cost: en(1), text: 'You throw a poisoned knife for 1d4 plus Dexterity. A bonus action throws a second one. It carries your special poison, and your deadly poison deals double damage.' },
      { name: 'Roll the Bones', only: OU, kind: 'reaction', cost: en(1), uses: rest, text: 'When you roll initiative, roll 2d6 and choose one result for 1 minute. 1: you move 10 feet further and safely. 2: an extra bonus action to Dash or Dodge. 3: off-hand hits add Charisma. 4: critical hits on 19 and 20. 5: 1 energy each turn. 6: once each turn, reroll a miss with advantage.' },
      { name: 'Rupture', only: AS, kind: 'bonus', cost: '2 or more energy', uses: rest, text: 'When you hit a target that bleeds from Garrote, the bleeding grows by one die for every 2 energy.' },
      { name: 'Sap', kind: 'special', cost: en(1), uses: rest, text: 'From Stealth, a weaker target within 10 feet makes a Wisdom save. If it fails, it is incapacitated for 1 minute or until it takes damage.' },
      { name: 'Shadowy Duel', only: SU, kind: 'bonus', cost: en(1), uses: rest, text: 'You and a target within 15 feet disappear from all others for as many rounds as your proficiency bonus. You have advantage on attacks against the target.' },
      { name: 'Shiv', only: AS, minLevel: 6, kind: 'special', cost: en(1), text: 'When you hit in two-weapon fighting, you give the target one of your special poisons. If it already has one, that poison becomes stronger.' },
      { name: 'Shroud of Concealment', kind: 'special', cost: en(3), uses: rest, text: 'When you enter Stealth, friends within 15 feet share it for as many rounds as your proficiency bonus.' },
      { name: 'Smoke Bomb', kind: 'special', cost: en(2), uses: rest, text: 'You cast Fog Cloud around you for 1 minute. You and your friends can see through it.' },
      { name: 'Dismantle', kind: 'special', cost: en(1), uses: rest, text: 'When you hit, the target makes a Strength save or drops one object that you choose.' },
    ],
  }],
  features: [
    f(1, 100, 'Expertise', 'passive', 'Choose one skill, or thieves’ tools. You add double your proficiency bonus. You choose one more at level 6. Set these on the sheet.'),
    f(1, 100, 'Openers', 'special', 'Your first attack of a turn from Stealth deals much more damage. You cannot use an opener and a finisher in the same turn.'),
    f(1, 100, 'Stealth', 'special', 'You add double your proficiency bonus to Stealth. When you hide outside a fight, creatures more than 30 feet away cannot see you. You then move at half speed. An attack ends this.', { fx: { skills: ['stealth'], expertise: ['stealth'] } }),
    f(2, 100, 'Fleet Footed', 'passive', 'Your speed is 10 feet higher. From level 17, it is 20 feet higher.', { fx: { speed: (c) => (c.level >= 17 ? 20 : 10) } }),
    f(2, 100, 'Hit and Run', 'passive', 'A creature that you attack in melee cannot make opportunity attacks against you this turn.'),
    f(3, 100, 'Energy', 'special', 'You spend energy on gambits and finishers. When one asks for a saving throw, the number to reach is 8 plus your proficiency bonus plus your Constitution modifier.'),
    f(3, 100, 'Evasion', 'bonus', 'Attacks against you have disadvantage for 1 minute.', { cost: en(2), uses: rest }),
    f(3, 100, 'Sprint', 'bonus', 'For 1 minute, you can Dash for free each turn. Enemies cannot make opportunity attacks against you.', { cost: en(1), uses: rest }),
    f(3, 100, 'Vanish', 'bonus', 'You hide at once with advantage. If it works, you are in Stealth.', { cost: en(2), uses: rest }),
    f(4, 101, 'Tricks of the Trade', 'special', 'When your finisher deals damage, a friend within 30 feet taunts the enemy until your next turn.'),
    f(5, 101, 'Feint', 'reaction', 'You take half damage from an attack by someone you can see.'),
    f(7, 101, 'Cloak of Shadows', 'passive', 'When a save would halve damage from magic, a success means that you take none.'),
    f(11, 101, 'Without a Trace', 'special', 'After a turn without hostile actions, you can hide and enter Stealth if no enemy is near and nothing hurts you.'),
    f(13, 101, 'Thistle Tea', 'bonus', 'You drink a special tea and gain energy equal to your proficiency bonus.', { uses: day }),
    f(15, 101, 'Preparation', 'special', 'All of your used gambits are ready again.', { uses: day }),
    f(18, 101, 'Elusive', 'passive', 'No attack has advantage against you while you can act.'),
    f(20, 101, 'Honor Among Thieves', 'reaction', 'When a friend scores a critical hit or defeats an enemy, you attack an enemy in your reach. This attack counts as a roll of 20.'),
  ],
  subclasses: [
    {
      id: 'assassin', name: 'Assassin', page: 102, blurb: 'Uses daggers, bleeding wounds and strong poisons.',
      features: [
        f(3, 102, 'Builder: Mutilate', 'passive', 'When you hit with two daggers in the same turn, you gain 1 more energy.'),
        f(3, 102, 'Finisher: Envenom', 'bonus', 'After a hit, you deal 1d6 more poison damage for each point of energy. The target makes a Constitution save or is poisoned until your next turn.', { cost: more }),
        f(3, 102, 'Opener: Garrote', 'passive', 'Your opener makes the target bleed for 1 minute or until it is healed. Each turn it takes 1d4 for each point of your proficiency bonus.'),
        f(3, 102, 'Assassin’s Intuition', 'passive', 'You are proficient with the poisoner’s kit. You can always cast Detect Poison and Disease. Your poison ignores resistance.', { fx: { profs: ['Poisoner’s kit'], spells: ['Detect Poison and Disease'] } }),
        f(5, 102, 'Deadly Poisons', 'special', 'Your attacks deal 1d6 more poison damage. This is 2d6 from level 9 and 3d6 from level 13. You can also put one special poison on your weapons for 1 hour. One disturbs concentration, one slows by 10 feet, and one halves healing and stops reactions.', { uses: { max: (c) => c.prof, reset: 'long' } }),
        f(7, 103, 'Vendetta', 'special', 'Until the end of your next turn, you have advantage against one target and disadvantage against others. You gain 1 energy now and on your next turn. Envenom needs no action.', { uses: day }),
        f(9, 103, 'Leeching Poison', 'passive', 'You gain temporary hit points equal to half of the damage from your deadly poison.'),
        f(11, 103, 'Poison Bomb', 'action', 'An enemy within 15 feet explodes in poison gas. Enemies within 10 feet of it take your deadly poison dice for each point of energy. A Constitution save halves this.', { cost: more, uses: rest }),
        f(15, 103, 'Venomous Wounds', 'passive', 'You gain 1 energy when an enemy takes damage from Garrote, once each round.'),
      ],
    },
    {
      id: 'outlaw', name: 'Outlaw', page: 103, blurb: 'Fights openly with blades, a pistol and dirty tricks.',
      resources: [{ id: 'energy', name: 'Energy', reset: 'short', text: ENERGY, max: (c: Ctx) => Math.max(1, Math.max(c.mod.con, c.mod.cha, c.mod.int) + c.prof) }],
      features: [
        f(3, 103, 'Builder: Sinister Strike', 'passive', 'You can fight with two weapons even if your main weapon is not light. Weapons that are not light also give you energy.'),
        f(3, 103, 'Finisher: Between the Eyes', 'bonus', 'You shoot your pistol for 1 energy. If you hit, each further point deals 1d6 more damage. A target within 10 feet makes a Constitution save or is incapacitated until the end of its next turn.', { cost: more }),
        f(3, 103, 'Opener: Ambush', 'passive', 'With a light melee weapon, your opener is a critical hit on 17 or higher.'),
        f(3, 103, 'Dirty Tricks', 'passive', 'You own a pistol, ignore its reload property and can use it next to enemies. You are proficient with firearms, and in Deception or Persuasion. You can use Charisma or Intelligence for your energy.', { fx: { profs: ['Firearms'], skills: ['deception'] } }),
        f(5, 103, 'Slice and Dice', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
        f(7, 103, 'Adrenaline Rush', 'special', 'For as many rounds as your proficiency bonus, your off-hand attacks twice. Your first three attacks each round can give you energy.', { uses: day }),
        f(9, 103, 'Crimson Vial', 'bonus', 'You spend up to 2 Hit Dice and regain hit points, as in a short rest.'),
        f(11, 104, 'Killing Spree', 'action', 'You teleport between enemies within 20 feet and attack one for each point of energy. End next to one of them.', { cost: more, uses: rest }),
        f(15, 104, 'Ruthlessness', 'passive', 'A finisher that deals damage gives you 2 energy back.'),
      ],
    },
    {
      id: 'subtlety', name: 'Subtlety', page: 104, blurb: 'Moves unseen through the shadows and strikes again and again.',
      features: [
        f(3, 104, 'Builder: Backstab', 'passive', 'With a dagger in each hand, your damage die is a d8 when you have advantage, or when a friend is next to the target.'),
        f(3, 104, 'Finisher: Eviscerate', 'special', 'After you hit in two-weapon fighting, you deal 1d8 more damage for each point of energy.', { cost: more }),
        f(3, 104, 'Opener: Shadowstep', 'special', 'Your opener carries you next to an enemy within 20 feet. Its dice are d8s.'),
        f(3, 104, 'Master of Shadows', 'passive', 'You are proficient in Sleight of Hand. You can see better in the dark. Enemies notice you only within 15 feet.', { fx: { skills: ['sleight'] } }),
        f(5, 104, 'Subterfuge', 'passive', 'After an opener, you count as hidden until your next turn. You move at full speed in Stealth.'),
        f(7, 104, 'Shadow Dance', 'bonus', 'Until the end of your next turn, you can use openers as if you were in Stealth, with 2d6 less damage. Your attacks are necrotic and ignore resistance. Attacks against you have disadvantage.', { uses: day }),
        f(9, 104, 'Cheat Death', 'special', 'When you would drop to 0 hit points, you regain twice your level. You also always start with one successful death save.', { uses: day }),
        f(11, 104, 'Shuriken Storm', 'action', 'Enemies within 10 feet make a Dexterity save against 1d4 plus Dexterity plus your proficiency bonus. You gain 1 energy for each one that fails.', { cost: en(1) }),
        f(15, 104, 'Premeditation', 'passive', 'You can use a finisher and an opener in the same turn. Backstab deals a d10.'),
      ],
    },
  ],
};
