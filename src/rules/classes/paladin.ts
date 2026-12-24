import type { ClassDef } from '../types';
import { f, halfSlots, steps } from '../helpers';

const channel = { max: 1, reset: 'short' as const };

export const paladin: ClassDef = {
  id: 'paladin', name: 'Paladin', page: 69, hitDie: 10, maxLevel: 20,
  blurb: 'A holy warrior who protects the weak with steel and the Light.',
  playstyle: 'You wear heavy armour, fight in melee and support your friends. You can heal with a touch and turn spell slots into powerful hits.',
  quick: ['str', 'cha', 'con', 'wis', 'dex', 'int'],
  saves: ['wis', 'cha'], armor: ['All armour', 'Shields'], weapons: ['Simple weapons', 'Martial weapons'], tools: [],
  skills: { choose: 2, from: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'] },
  requires: { all: { str: 13, cha: 13 }, text: 'Strength 13 and Charisma 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields', 'Simple weapons', 'Martial weapons'],
  equipment: ['A greatsword, or any martial weapon', 'A priest’s pack, or an explorer’s pack', 'Chain mail, a shield and a holy symbol'],
  kit: ['longsword', 'chain-mail', 'shield', 'holy-symbol', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Sacred oath', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'cha', progress: 'half', list: 'paladin', page: 71,
    prepared: (c) => (c.level < 2 ? 0 : Math.max(1, c.mod.cha + Math.floor(c.level / 2))),
    preparedText: 'your Charisma modifier plus half your paladin level',
    slots: halfSlots,
    style: 'From level 2, you prepare a list of spells after each long rest. You may choose any spells from the paladin list that your spell slots are high enough to cast.',
  },
  resources: [], columns: [],
  choices: [{
    id: 'paladin-style', name: 'Fighting style', noun: 'fighting style', page: 71, count: steps({ 2: 1 }),
    help: 'Choose the way you like to fight. The benefit is always on.',
    options: [
      { name: 'Defense', text: 'While you wear armour, you gain +1 to your Armour Class.' },
      { name: 'Dueling', text: 'When you hold a melee weapon in one hand and no other weapon, you deal +2 damage with it.' },
      { name: 'Great Weapon Fighting', text: 'When you roll a 1 or 2 on a damage die for a melee weapon held in two hands, you can reroll that die. You must use the new roll.' },
      { name: 'Protection', kind: 'reaction', text: 'When a creature that you can see attacks someone within 5 feet of you, you give that attack disadvantage. You must be holding a shield.' },
    ],
  }],
  features: [
    f(1, 71, 'Divine Sense', 'action', 'Until the end of your next turn, you know where any celestial, fiend or undead creature is within 60 feet, unless it is behind total cover. You also sense holy and unholy places and objects.', { uses: { max: (c) => Math.max(1, 1 + c.mod.cha), reset: 'long' } }),
    f(1, 71, 'Lay on Hands', 'action', 'You have a pool of healing equal to 5 times your paladin level. Touch a creature and restore any amount from the pool. You can also spend 5 points from the pool to cure one disease or poison. This does not work on undead or constructs.', { uses: { max: (c) => c.level * 5, reset: 'long', pool: true } }),
    f(2, 71, 'Spellcasting', 'passive', 'You cast paladin spells with Charisma. Spells use a spell slot, and you get your slots back after a long rest.'),
    f(2, 71, 'Crusader Strike', 'special', 'When you hit with a melee weapon, you can use a spell slot to deal extra radiant damage. The extra damage is 2d8 for a level 1 slot, plus 1d8 for each higher slot level, up to 5d8. Add another 1d8 against undead and fiends.', { cost: '1 spell slot' }),
    f(3, 72, 'Divine Aura', 'action', 'You create one holy aura around yourself for 1 hour. It reaches 10 feet, or 30 feet from level 18. Choose one effect for you and your allies inside it. Courage: you cannot be charmed or frightened. Devotion: add your Charisma modifier to saving throws. Protection: reduce weapon damage by your Charisma modifier. Resistance: take half damage from spells. Crusader: weapon hits deal extra radiant damage equal to your Charisma modifier.', { uses: { max: (c) => steps({ 3: 1, 6: 2, 10: 3, 14: 4, 17: 5 })(c.level), reset: 'long' } }),
    f(3, 72, 'Channel Divinity', 'special', 'Your oath gives you two holy effects. Each time you use Channel Divinity, choose one of them.', { uses: channel }),
    f(5, 72, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
    f(11, 72, 'Improved Crusader Strike', 'passive', 'Every hit with a melee weapon deals an extra 1d8 radiant damage.'),
    f(14, 72, 'Cleansing Touch', 'action', 'You end one spell on yourself or on a willing creature that you touch.', { uses: { max: (c) => Math.max(1, c.mod.cha), reset: 'long' } }),
  ],
  subclasses: [
    {
      id: 'holy', name: 'Holy', page: 72,
      blurb: 'Brings the healing warmth of the Light to the battlefield.',
      spells: { 3: ['protection from evil and good', 'sanctuary'], 5: ['lesser restoration', 'zone of truth'], 9: ['beacon of hope', 'revivify'], 13: ['death ward', 'guardian of faith'], 17: ['holy weapon', 'mass cure wounds'] },
      features: [
        f(3, 73, 'Light of Dawn', 'action', 'You share out healing equal to three times your paladin level among creatures within 30 feet. This cannot raise a creature above half of its maximum hit points. It does not work on undead or constructs.', { cost: 'Channel Divinity' }),
        f(3, 73, 'Light’s Hammer', 'action', 'Choose a point within 30 feet. Allies within 10 feet of it regain hit points equal to your paladin level. Enemies there make a Constitution saving throw. They take radiant damage equal to your paladin level on a failure, or half on a success.', { cost: 'Channel Divinity' }),
        f(7, 73, 'Soothing Hand', 'passive', 'Your Lay on Hands works at a range of 30 feet. You no longer need to touch the target.'),
        f(15, 73, 'Divine Shield', 'special', 'When you are reduced to 0 hit points and not killed at once, you stay at 1 hit point.', { uses: { max: 1, reset: 'long' } }),
        f(20, 73, 'Lightbringer', 'action', 'For 1 minute you shine with bright light. You can cast paladin spells that take 1 action as a bonus action. Enemies within 10 feet have disadvantage on saving throws against your paladin spells and Channel Divinity.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'protection', name: 'Protection', page: 73,
      blurb: 'Stands as a living shield between allies and harm.',
      spells: { 3: ['sanctuary', 'shield of faith'], 5: ['branding smite', 'warding bond'], 9: ['aura of vitality', 'life transference'], 13: ['aura of purity', 'death ward'], 17: ['banishing smite', 'reincarnate'] },
      features: [
        f(3, 74, 'Avenger’s Shield', 'action', 'You throw a shining copy of your shield at a target within 60 feet. It makes a Constitution saving throw. It takes radiant damage equal to your paladin level on a failure, or half on a success. If it is concentrating on a spell, it has disadvantage on the roll to keep concentrating.', { cost: 'Channel Divinity' }),
        f(3, 74, 'Consecration', 'action', 'Each creature of your choice that you can see within 30 feet makes a Wisdom saving throw. On a failure it cannot choose to move more than 30 feet away from you.', { cost: 'Channel Divinity' }),
        f(7, 74, 'Holy Shield', 'reaction', 'When a creature within 5 feet of you takes damage, you take that damage in its place. You cannot reduce this damage.'),
        f(15, 74, 'Guarded by the Light', 'passive', 'If you end your turn in combat with fewer than half of your hit points, you regain 1d6 plus half your paladin level. You must not be incapacitated.'),
        f(20, 74, 'Ardent Defender', 'action', 'For 1 minute you take half damage from everything. You and allies within 30 feet have advantage on Wisdom saving throws, and those allies have advantage on death saving throws.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'retribution', name: 'Retribution', page: 74,
      blurb: 'Judges and punishes the wicked with heavy blows.',
      spells: { 3: ['compelled duel', 'searing smite'], 5: ['flame blade', 'magic weapon'], 9: ['blinding smite', 'holy wrath'], 13: ['banishment', 'staggering smite'], 17: ['destructive wave', 'dispel evil and good'] },
      features: [
        f(3, 74, 'Templar’s Verdict', 'bonus', 'Choose a creature that you can see within 10 feet. You have advantage on attacks against it for 1 minute, or until it falls to 0 hit points or becomes unconscious.', { cost: 'Channel Divinity' }),
        f(3, 74, 'Weapon of Justice', 'action', 'A holy weapon strikes an enemy within 30 feet. It makes a Constitution saving throw. On a failure it is stunned for a number of rounds equal to your Charisma modifier, or until it takes damage. It repeats the saving throw at the end of each of its turns.', { cost: 'Channel Divinity' }),
        f(7, 74, 'Divine Weapon', 'passive', 'Your weapon attacks count as magical. This helps you to hurt creatures that resist ordinary attacks.'),
        f(15, 74, 'Relentless Avenger', 'reaction', 'When a creature under your Templar’s Verdict makes an attack, you can make a melee weapon attack against it if it is close enough.'),
        f(20, 74, 'Divine Judgement', 'action', 'For 1 minute you take half damage from nonmagical bludgeoning, piercing and slashing attacks. You make one extra attack when you take the Attack action. Your melee weapon attacks are critical hits on a roll of 19 or 20.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
  ],
};
