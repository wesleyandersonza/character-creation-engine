import type { ClassDef } from '../types';
import { f, fullSlots, steps } from '../helpers';

export const shaman: ClassDef = {
  id: 'shaman', name: 'Shaman', page: 84, hitDie: 8, maxLevel: 20,
  blurb: 'A speaker to the elements who calls on fire, water, earth and air.',
  playstyle: 'You place totems that help allies or harm enemies. Elemental shamans cast from far away, Enhancement shamans fight up close, and Restoration shamans heal.',
  quick: ['wis', 'con', 'str', 'dex', 'cha', 'int'],
  saves: ['str', 'wis'], armor: ['Light armour', 'Medium armour', 'Shields'], weapons: ['Simple weapons', 'Martial weapons'], tools: ['Herbalism kit'],
  skills: { choose: 2, from: ['animal', 'arcana', 'history', 'insight', 'medicine', 'nature', 'perception', 'survival'] },
  requires: { all: { wis: 13 }, text: 'Wisdom 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Shields'],
  equipment: ['Scale mail, or studded leather', 'A mace and a shield, or two martial weapons', 'A dungeoneer’s pack, or an explorer’s pack', 'A holy symbol'],
  kit: ['mace', 'shield', 'scale-mail', 'holy-symbol', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Shamanic binding', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'wis', progress: 'full', list: 'shaman', page: 86,
    cantrips: steps({ 1: 2, 4: 3, 10: 4 }),
    known: steps({ 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 10, 8: 11, 9: 12, 10: 14, 11: 15, 14: 18, 13: 16, 15: 19, 17: 20, 18: 22 }),
    slots: fullSlots,
    style: 'You know a fixed number of spells and can cast any of them. Each time you gain a shaman level, you may replace one spell with another.',
  },
  resources: [], columns: [],
  choices: [{
    id: 'totems', name: 'Totems', noun: 'totem', page: 89, count: steps({ 2: 2, 6: 4, 12: 6 }),
    help: 'Choose the totems that you can summon. When a totem needs a bonus action, its first use is free on the turn that you summon it.',
    options: [
      { name: 'Earthbind Totem', kind: 'bonus', text: 'The ground within 15 feet of the totem becomes difficult terrain until the start of your next turn. Creatures move at half speed there.' },
      { name: 'Resistance Totem', kind: 'reaction', text: 'When an attack deals cold, fire, lightning, poison or thunder damage to a creature within 15 feet of the totem, that creature takes half of that damage.' },
      { name: 'Searing Totem', kind: 'bonus', text: 'The totem throws fire at a target within 60 feet of it. Make a ranged spell attack. A hit deals 1d6 fire damage. The damage becomes 2d6 at level 5, 3d6 at level 11 and 4d6 at level 17.' },
      { name: 'Wind Rush Totem', kind: 'bonus', text: 'Choose creatures within 15 feet of the totem, up to your Wisdom modifier. They gain 15 feet of speed and ignore nonmagical difficult terrain until the start of your next turn.' },
      { name: 'Grounding Totem', kind: 'reaction', minLevel: 6, text: 'When a harmful spell targets a creature within 10 feet of the totem, the caster makes a Wisdom saving throw. On a failure the caster must choose a new target or lose the spell.' },
      { name: 'Magma Totem', kind: 'bonus', minLevel: 6, text: 'Each creature within 10 feet of the totem makes a Dexterity saving throw. It takes 2d8 fire damage on a failure, or half on a success.' },
      { name: 'Tranquil Mind Totem', kind: 'reaction', minLevel: 6, text: 'When a creature within 10 feet of the totem rolls to keep concentrating on a spell, it has advantage.' },
      { name: 'Tremor Totem', kind: 'reaction', minLevel: 6, text: 'When a creature within 10 feet of the totem rolls a saving throw against being charmed or frightened, it has advantage.' },
      { name: 'Grace of Air Totem', kind: 'reaction', minLevel: 12, text: 'When a creature within 15 feet of the totem makes a Dexterity check or saving throw, it has advantage.' },
      { name: 'Healing Tide Totem', kind: 'bonus', minLevel: 12, text: 'A creature within 15 feet of the totem gains temporary hit points equal to half your shaman level until the start of your next turn.' },
      { name: 'Strength of the Earth Totem', kind: 'reaction', minLevel: 12, text: 'When a creature within 15 feet of the totem makes a Strength check or saving throw, it has advantage.' },
      { name: 'Totem of Wrath', kind: 'reaction', minLevel: 12, text: 'When an ally within 15 feet of the totem rolls damage, they reroll a number of dice up to your Wisdom modifier. They must use the new rolls.' },
    ],
  }],
  features: [
    f(1, 86, 'Kalimag', 'passive', 'You speak Kalimag, the language of elementals. You can hide messages in rocks and pools of water that only shamans notice.', { fx: { languages: ['Kalimag'] } }),
    f(1, 86, 'Spellcasting', 'passive', 'You cast shaman spells with Wisdom. Your cantrips are free to cast. Other spells use a spell slot, and you get your slots back after a long rest. You can cast a spell that you know as a ritual if it has the ritual tag.'),
    f(2, 86, 'Totemist', 'bonus', 'You summon a totem that you know to an empty space within 15 feet. It lasts for 1 minute, until it is destroyed, or until you summon another. It uses your spell save difficulty and spell attack bonus.', { uses: { max: (c) => steps({ 2: 1, 6: 2, 12: 3 })(c.level), reset: 'short' } }),
    f(5, 86, 'Ghost Form', 'action', 'You take the ghostly shape of your spirit animal for a number of hours equal to half your shaman level. Your speed becomes 50 feet, and you add your Wisdom modifier to your unarmoured AC. You return to normal if you attack, cast a spell or fall unconscious.', { uses: { max: 2, reset: 'short' } }),
    f(10, 87, 'Totemic Projection', 'action', 'You move your totem to an empty space within range that you can see. You can now summon and move totems up to 30 feet away.'),
    f(18, 87, 'Far Sight', 'special', 'You spend 1 minute searching for a creature that you have seen before. Roll a d100, or roll twice and use the lower result if you know it well or hold something it owns. If the result is lower than your shaman level, you see where it is and the shortest way there.', { uses: { max: 1, reset: 'long' } }),
    f(20, 87, 'Reincarnation', 'special', 'You no longer suffer from old age. If you die and your body is not destroyed, you can return to life within 24 hours with 1 hit point. After you use this, wait 7 days to use it again.'),
  ],
  subclasses: [
    {
      id: 'elemental', name: 'Elemental', page: 87,
      blurb: 'Throws lightning, fire and stone from a distance.',
      spells: { 3: ['earth tremor', 'witch bolt'], 5: ['dust devil', 'gust of wind'], 9: ['call lightning', 'tidal wave'], 13: ['control water', 'storm sphere'], 17: ['maelstrom', 'wall of stone'] },
      choices: [{
        id: 'echo', name: 'Echo of the Elements', noun: 'damage type', page: 87, count: steps({ 3: 1 }),
        help: 'Choose one type of damage. You always take half damage from it.',
        options: [
          { name: 'Cold', text: 'You have resistance to cold damage.', fx: { resist: ['Cold'] } },
          { name: 'Fire', text: 'You have resistance to fire damage.', fx: { resist: ['Fire'] } },
          { name: 'Lightning', text: 'You have resistance to lightning damage.', fx: { resist: ['Lightning'] } },
          { name: 'Thunder', text: 'You have resistance to thunder damage.', fx: { resist: ['Thunder'] } },
          { name: 'Bludgeoning', text: 'You have resistance to bludgeoning damage from nonmagical attacks.', fx: { resist: ['Bludgeoning (nonmagical)'] } },
        ],
      }],
      features: [
        f(3, 87, 'Resurgence', 'passive', 'When you cast a cold, fire, lightning or thunder damage spell with a slot of level 2 or higher, you regain one used slot of a lower level. Between long rests, the regained slots can add up to half your shaman level.', { uses: { max: (c) => Math.floor(c.level / 2), reset: 'long', pool: true } }),
        f(6, 87, 'Aftershock', 'bonus', 'When you miss with a cantrip attack, you repeat the attack against a different target within 30 feet of the first.'),
        f(14, 87, 'Ascendance', 'action', 'You become a living element for 1 minute. You are immune to the damage type from Echo of the Elements. You can fly at your normal speed, but you fall if you end your turn in the air. Your spell attacks are critical hits on a roll of 19 or 20.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'enhancement', name: 'Enhancement', page: 87,
      blurb: 'Fills weapons with storm and flame, then charges in.',
      spells: { 3: ['absorb elements', 'searing smite'], 5: ['flame blade', 'warding wind'], 9: ['elemental weapon', 'haste'], 13: ['fire shield', 'stoneskin'], 17: ['control winds', 'far step'] },
      choices: [{
        id: 'shaman-style', name: 'Fighting style', noun: 'fighting style', page: 88, count: steps({ 3: 1 }),
        help: 'Choose the way you like to fight. The benefit is always on.',
        options: [
          { name: 'Defense', text: 'While you wear armour, you gain +1 to your Armour Class.' },
          { name: 'Great Weapon Fighting', text: 'When you roll a 1 or 2 on a damage die for a melee weapon held in two hands, you can reroll that die. You must use the new roll.' },
          { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
        ],
      }],
      features: [
        f(3, 88, 'Stormstrike', 'special', 'Once on your turn, when you hit with a melee attack, you can use a spell slot to deal extra lightning damage. The extra damage is 2d6 for a level 1 slot, plus 1d6 for each higher slot level, up to 5d6. If you are fighting with two weapons, you also attack with the other weapon as part of the same action.', { cost: '1 spell slot' }),
        f(6, 88, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
        f(14, 88, 'Feral Spirit', 'action', 'You call one greater or two lesser spirit wolves within 60 feet. They fight for you while you concentrate. Their statistics are in Appendix B of the handbook.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'restoration', name: 'Restoration', page: 88,
      blurb: 'Heals with waves of living water.',
      spells: { 3: ['bless', 'cure wounds'], 5: ['aid', 'lesser restoration'], 9: ['remove curse', 'revivify'], 13: ['death ward', 'watery sphere'], 17: ['greater restoration', 'reincarnate'] },
      features: [
        f(3, 88, 'Riptide', 'action', 'You have a pool of healing dice (d6). The number of dice equals your shaman level. Choose a creature that you can see within 60 feet and spend up to half your shaman level in dice. The creature regains the total as hit points.', { uses: { max: (c) => c.level, reset: 'long', pool: true } }),
        f(3, 88, 'Astral Shift', 'reaction', 'When a weapon or spell attack targets you, attacks against you have disadvantage until the start of your next turn.', { uses: { max: 1, reset: 'short' } }),
        f(6, 88, 'Tidal Waves', 'passive', 'When you use Riptide, another creature within 15 feet of the target regains hit points equal to your Wisdom modifier plus the number of dice you spent.'),
        f(14, 88, 'Spirit Link', 'action', 'You link three willing creatures within 10 feet to yourself for 1 minute. When a linked creature takes damage, you can use your reaction to share that damage equally between everyone who is linked. The link breaks for a creature that moves more than 60 feet away.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
  ],
};
