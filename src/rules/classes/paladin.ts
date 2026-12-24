import type { ClassDef } from '../types';
import { f, halfSlots, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const };
const power = '3 holy power';

export const paladin: ClassDef = {
  id: 'paladin', name: 'Paladin', page: 83, hitDie: 10, maxLevel: 20,
  blurb: 'A holy knight who fights and heals with the power of the Light.',
  playstyle: 'You wear heavy armour, fight in melee and protect your friends. Your hits give you holy power, which you spend on strong effects.',
  quick: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
  saves: ['wis', 'cha'], armor: ['All armour', 'Shields'], weapons: ['Simple weapons', 'Martial weapons'], tools: [],
  skills: { choose: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] },
  requires: { all: { str: 13, cha: 13 }, text: 'Strength 13 and Charisma 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields', 'Simple weapons', 'Martial weapons'],
  equipment: ['A greatsword, or any martial weapon', 'A priest’s pack, or an explorer’s pack', 'Chain mail, a shield and a holy symbol'],
  kit: ['longsword', 'chain-mail', 'shield', 'holy-symbol', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Sacred oath', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'cha', progress: 'half', list: 'paladin', page: 85, slots: halfSlots,
    prepared: (c) => (c.level < 2 ? 0 : Math.max(1, c.mod.cha + Math.floor(c.level / 2))), preparedText: 'your Charisma modifier plus half of your paladin level',
    style: 'From level 2, you prepare spells from the paladin list after each long rest.',
  },
  resources: [
    { id: 'hands', name: 'Lay on Hands', reset: 'long', text: 'Healing points for your touch. You have 5 for each paladin level.', max: (c) => c.level * 5 },
    { id: 'holy', name: 'Holy power', reset: 'short', text: 'Power for your Channel Divinity. In each round, your first melee hit and your first critical hit each give you 1.', max: (c) => steps({ 3: 3, 5: 4 })(c.level) },
  ],
  columns: [],
  choices: [{
    id: 'paladin-style', name: 'Fighting style', noun: 'fighting style', page: 85, count: steps({ 2: 1 }),
    help: 'Choose the way you like to fight. The benefit is always on.',
    options: [
      { name: 'Blessed Fighter', text: 'You know the cantrips Sacred Flame and Word of Radiance. You use Charisma for them.', fx: { spells: ['Sacred Flame', 'Word of Radiance'] } },
      { name: 'Defense', text: 'You gain +1 Armour Class while you wear armour.' },
      { name: 'Dueling', text: 'You deal 2 more damage with a one-handed melee weapon when your other hand holds no weapon.' },
      { name: 'Great Weapon Fighting', text: 'With a two-handed or versatile weapon, you can attack without your proficiency bonus. If you hit, you add twice that bonus to the damage.' },
      { name: 'Sentinel Fighting', text: 'With a reach weapon, you can make an opportunity attack when an enemy comes within your reach, or moves 5 feet or more inside it.' },
      { name: 'Versatile Weapon Fighting', text: 'You gain +1 to attack and damage rolls when a versatile weapon is your only weapon.' },
    ],
  }],
  features: [
    f(1, 85, 'Divine Sense', 'action', 'Until the end of your next turn, you know where celestials, fiends and undead are within 60 feet. You also sense holy and unholy places.'),
    f(1, 85, 'Lay on Hands', 'action', 'You touch a creature and give it hit points from your pool. For 5 points, you can end one disease or poison in place of healing.', { cost: '1 or more lay on hands' }),
    f(3, 86, 'Channel Divinity', 'special', 'You spend holy power on the effects of your oath. Saving throws use your paladin spell save DC.'),
    f(4, 86, 'Blessed Hands', 'special', 'One of your blessing spells needs no concentration.', { uses: { max: (c) => (c.level >= 18 ? 2 : 1), reset: 'long' } }),
    f(5, 86, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action. After you use Channel Divinity, you can make one melee attack with a bonus action.', { fx: { attacks: 2 } }),
    f(7, 86, 'Avenging Wrath', 'special', 'You grow wings of light until the end of your next turn. You gain 3 holy power, and 2 more after each Channel Divinity. Your attacks are critical hits on 18 to 20 and deal 1d8 more radiant damage.', { uses: { max: 1, reset: 'long' } }),
    f(10, 86, 'Divine Steed', 'bonus', 'You Dash and Disengage together.', { uses: { max: 1, reset: 'short' } }),
    f(14, 86, 'Turn Evil', 'passive', 'Protection from Evil and Good always protects you.', { fx: { spells: ['Protection from Evil and Good'] } }),
    f(17, 87, 'Reckoning', 'reaction', 'When you take a critical hit, you attack the enemy at once. If you hit, your oath strike works as if you spent a level 2 spell slot.'),
    f(20, 87, 'Holy Avenger', 'passive', 'Avenging Wrath also returns after a short rest. The first two hits and critical hits in each round give you holy power.'),
  ],
  subclasses: [
    {
      id: 'holy', name: 'Holy', page: 87, blurb: 'Heals friends while standing beside them in the fight.',
      resources: [{ id: 'hands', name: 'Lay on Hands', reset: 'long', text: 'Healing points for your touch. Holy paladins have 7 for each level and can use them up to 15 feet away.', max: (c) => c.level * 7 }],
      features: [
        f(3, 87, 'Word of Glory', 'action', 'A friend within 30 feet regains 1d10 hit points for every two paladin levels, rounded up.', { cost: power }),
        f(3, 87, 'Holy Prism', 'action', 'Light passes through a target within 30 feet. An enemy takes 2d8 plus twice your level, and three friends near it regain half of that. A friend regains 1d6 for every two levels, and three enemies near them take the same amount. Enemies make a Wisdom save for half damage.', { cost: power }),
        f(3, 87, 'Judgment of Light', 'special', 'When your melee attack hits, you spend a spell slot to mark the enemy until the end of your next turn. Each friend who hurts it regains 1d6 plus your Charisma modifier once. Higher slots add 1d6 for each level.'),
        f(3, 87, 'Illumination', 'passive', 'When you spend mana on a spell, you gain 1 holy power for each spell level.'),
        f(5, 87, 'Crusader’s Might', 'bonus', 'You can attack after you use Lay on Hands. When you heal a friend within 15 feet, one of them also gains temporary hit points equal to your Charisma modifier.'),
        f(5, 88, 'Light of the Martyr', 'special', 'Your healing spell works one level higher. You take 1d6 psychic damage for each friend that you heal.'),
        f(6, 86, 'Concentration Aura', 'reaction', 'When a friend within 30 feet fails to keep concentration, you add your Charisma modifier to the roll. The range doubles at level 13.'),
        f(9, 88, 'Glimmer of Light', 'special', 'When you spend enough Lay on Hands points, a glimmer stays on the target for 1 minute. You need as many points as your level. The next glimmer makes the old one heal half of your level.'),
        f(11, 88, 'Aura Mastery', 'reaction', 'You use all three paladin auras for as many rounds as your Charisma modifier. You also have two more reactions for them.'),
        f(15, 88, 'Ultimate Sacrifice', 'reaction', 'When a friend would drop to 0 hit points, you cast Blessing of Sacrifice. The friend takes no damage, and you take half.', { uses: day }),
      ],
    },
    {
      id: 'protection', name: 'Protection', page: 88, blurb: 'Protects friends with a shield and holds enemies in place.',
      features: [
        f(3, 88, 'Avenger’s Shield', 'action', 'You throw your shield at an enemy within 30 feet, then at a second one near it. From level 5, there is a third. Each makes a Dexterity save against 2d6 plus your level in radiant damage. A success halves it.', { cost: power }),
        f(3, 88, 'Consecration', 'action', 'The ground within 15 feet is holy until the end of your next turn. It slows enemies. They make a Dexterity save against radiant damage equal to your Charisma modifier plus your proficiency bonus.', { cost: power }),
        f(3, 89, 'Shield of the Righteous', 'bonus', 'When you hit, you spend a spell slot to deal 1d4 more radiant damage for each slot level and taunt the target. You also reduce the next physical damage by your Strength modifier for each slot level.'),
        f(5, 89, 'Righteous Fury', 'passive', 'An enemy that you hit more than once in a turn is taunted until your next turn.'),
        f(6, 86, 'Devotion Aura', 'reaction', 'When an attack hits a friend within 15 feet, the damage is lower by your proficiency bonus. The range doubles at level 13.'),
        f(9, 89, 'Ardent Defender', 'special', 'When you would drop to 0 hit points, you have twice your paladin level in hit points. You take half of all damage until the end of your next turn.', { uses: day }),
        f(11, 89, 'Holy Shield', 'passive', 'A creature that misses you in melee takes 1d8 plus half of your level in radiant damage.'),
        f(15, 89, 'Seraphim', 'passive', 'You gain up to 3 holy power when you roll initiative.'),
      ],
    },
    {
      id: 'retribution', name: 'Retribution', page: 89, blurb: 'Punishes evil with heavy weapons and holy fire.',
      features: [
        f(3, 89, 'Divine Storm', 'action', 'Up to three creatures within 10 feet make a Dexterity save against your weapon damage plus 1d8 radiant. This is 2d8 from level 5. A success halves the damage. A single enemy has disadvantage.', { cost: power }),
        f(3, 89, 'Hammer of Wrath', 'special', 'In place of one attack, you throw a hammer at a badly wounded enemy within 30 feet. It makes a Constitution save against the damage of a critical weapon hit plus 2d6 radiant. A success halves it.', { cost: power }),
        f(3, 89, 'Templar’s Verdict', 'bonus', 'When you hit in melee, you spend a spell slot to deal 2d8 more radiant damage. Higher slots add 1d8 for each level, up to 5d8. Undead and fiends take 1d8 more.'),
        f(3, 85, 'Art of War', 'passive', 'You can use Lay on Hands up to 15 feet away as part of a Channel Divinity action.'),
        f(5, 89, 'Pursuit of Justice', 'special', 'When no enemy is within 20 feet and you use Divine Steed, you gain Blessing of Might and 15 feet of speed this turn. End your move near an enemy.'),
        f(6, 86, 'Aura of Reckoning', 'reaction', 'When a friend within 60 feet drops to 0 hit points, you move 15 feet and can attack the enemy who did it. Your next melee hit is a critical hit. The range doubles at level 13.'),
        f(9, 89, 'Blade of Justice', 'passive', 'You add your Charisma modifier to the damage of two-handed melee weapons.'),
        f(11, 89, 'Eye for an Eye', 'reaction', 'When an enemy in your reach hits a friend, you attack it.'),
        f(15, 89, 'Wake of Ashes', 'bonus', 'Your Divine Storm becomes a 30-foot cone. You can then gain 3 holy power.', { uses: day }),
      ],
    },
  ],
};
