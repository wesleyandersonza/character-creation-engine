import type { ClassDef } from '../types';
import { f, fullSlots, steps } from '../helpers';

const savant = (school: string) =>
  f(2, 61, `${school} Savant`, 'passive', `You need only half the usual gold and time to copy a spell of the ${school.toLowerCase()} school into your spellbook.`);

export const mage: ClassDef = {
  id: 'mage', name: 'Mage', page: 58, hitDie: 6, maxLevel: 20,
  blurb: 'A scholar of magic who shapes arcane power, fire and frost.',
  playstyle: 'You have many powerful spells but few hit points. Stay far away from enemies and use your spells to control or damage them.',
  quick: ['int', 'con', 'dex', 'wis', 'cha', 'str'],
  saves: ['int', 'wis'], armor: [], weapons: ['Simple weapons'], tools: [],
  skills: { choose: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] },
  requires: { all: { int: 13 }, text: 'Intelligence 13' },
  multiProfs: [],
  equipment: ['A quarterstaff, or a dagger', 'A component pouch, or an arcane focus', 'A scholar’s pack, or an explorer’s pack', 'A spellbook'],
  kit: ['quarterstaff', 'arcane-focus', 'scholars-pack', 'spellbook'],
  subclassLevel: 2, subclassWord: 'Arcane study', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'int', progress: 'full', list: 'mage', page: 60,
    cantrips: steps({ 1: 3, 4: 4, 11: 5 }),
    prepared: (c) => Math.max(1, c.mod.int + c.level), preparedText: 'your Intelligence modifier plus your mage level',
    slots: fullSlots,
    style: 'Your spells are written in a spellbook. It begins with six level 1 spells, and you add two more each time you gain a mage level. After each long rest, you choose which spells from your book to prepare.',
  },
  resources: [],
  columns: [],
  choices: [{
    id: 'metamagic', name: 'Metamagic', noun: 'metamagic', page: 61, count: steps({ 3: 2 }),
    help: 'Choose two ways to change your spells as you cast them.',
    options: [
      { name: 'Careful Spell', kind: 'special', cost: '1 use of Metamagic', text: 'Protect your friends from your own spell. Choose a number of creatures up to your Intelligence modifier. They automatically succeed on their saving throws.' },
      { name: 'Empowered Spell', kind: 'special', cost: '1 use of Metamagic', text: 'When you roll damage for a spell, reroll a number of dice up to your Intelligence modifier. You must use the new rolls.' },
      { name: 'Extended Spell', kind: 'special', cost: '1 use of Metamagic', text: 'When a spell lasts for 1 minute or longer, double the time that it lasts, up to 24 hours.' },
      { name: 'Distant Spell', kind: 'special', cost: '1 use of Metamagic', text: 'Double the range of a spell. If the spell has a range of touch, its range becomes 30 feet.' },
      { name: 'Quickened Spell', kind: 'special', cost: '1 use of Metamagic', text: 'Cast a spell as a bonus action when it normally takes 1 action.' },
      { name: 'Subtle Spell', kind: 'special', cost: '1 use of Metamagic', text: 'Cast a spell without speaking or moving your hands.' },
    ],
  }],
  features: [
    f(1, 60, 'Spellcasting', 'passive', 'You cast mage spells with Intelligence. Your cantrips are free to cast. Other spells use a spell slot, and you get your slots back after a long rest. You can cast a spell as a ritual if it has the ritual tag and is in your spellbook.'),
    f(1, 61, 'Arcane Recovery', 'special', 'After a short rest, you recover some used spell slots. Their levels can add up to half your mage level, rounded up. You cannot recover slots of level 6 or higher this way.', { uses: { max: 1, reset: 'long' } }),
    f(3, 61, 'Metamagic', 'special', 'You change a spell as you cast it, using one of the two effects that you chose.', { uses: { max: (c) => (c.level >= 15 ? 2 : 1), reset: 'short' } }),
    f(18, 61, 'Spell Mastery', 'special', 'Choose one level 1 spell and one level 2 spell from your spellbook. While they are prepared, you can cast them at their lowest level without using a spell slot. You can change them with 8 hours of study.'),
    f(20, 61, 'Signature Spells', 'special', 'Choose two level 3 spells from your spellbook. They are always prepared and do not count towards your limit. You can cast each one once without a spell slot, and again after a short or long rest.', { uses: { max: 2, reset: 'short' } }),
  ],
  subclasses: [
    {
      id: 'arcane', name: 'Arcane', page: 61,
      blurb: 'Pours raw magical energy into every spell, with some risk.',
      features: [
        savant('Abjuration'),
        f(2, 61, 'Unstable Surge', 'special', 'After you cast a spell with a spell slot, roll a d20. On a 1, your magic surges. Roll a surge die and read the result on the Unstable Surge table in the handbook. The die is a d8 for spell levels 1 and 2, a d10 for levels 3 and 4, a d12 for levels 5 and 6, and a d20 for level 7 or higher.'),
        f(6, 62, 'Potent Cantrip', 'passive', 'A creature that succeeds on its saving throw against your damaging cantrip still takes half the damage.'),
        f(10, 62, 'Presence of Mind', 'passive', 'While you concentrate on a spell, you have +2 to your Armour Class and to all saving throws.'),
        f(14, 62, 'Overpowered', 'special', 'When you cast a damaging mage spell of level 5 or lower, you can deal its maximum damage. The first use is safe. If you do it again before a long rest, you take 2d12 psychic damage for each level of the spell. This cost grows by 1d12 each time.'),
      ],
    },
    {
      id: 'fire', name: 'Fire', page: 62,
      blurb: 'Burns enemies with bold and explosive magic.',
      features: [
        savant('Evocation'),
        f(2, 62, 'Combustion', 'bonus', 'You wrap yourself in fire for 1 minute. You give off bright light for 30 feet. A creature within 5 feet that touches you or hits you with a melee attack takes fire damage equal to your Intelligence modifier. You also add your Intelligence modifier when you roll fire damage on your turn.', { uses: { max: 1, reset: 'short' } }),
        f(6, 62, 'Blazing Soul', 'reaction', 'When you are reduced to 0 hit points, you stay at 1 hit point. Each creature within 10 feet takes fire damage equal to half your mage level plus your Intelligence modifier. This damage doubles if Combustion is active, and Combustion then ends.', { uses: { max: 1, reset: 'long' } }),
        f(10, 63, 'Empowered Evocation', 'passive', 'You add your Intelligence modifier to the damage of your mage spells from the evocation school.'),
        f(14, 63, 'Hot Streak', 'special', 'Once each turn, when a damage die for your spell shows its highest number, roll that die again and add the result.'),
      ],
    },
    {
      id: 'frost', name: 'Frost', page: 63,
      blurb: 'Slows and traps enemies with ice, and protects allies.',
      features: [
        savant('Conjuration'),
        f(2, 63, 'Cold Snap', 'passive', 'When you hit a creature with a spell that deals cold damage, it makes a Constitution saving throw. On a failure its speed drops by 10 feet for 1 minute.'),
        f(6, 63, 'Ice Barrier', 'bonus', 'Ice covers a creature that you can see within 60 feet. For 1 minute, it takes half damage from nonmagical bludgeoning, piercing and slashing attacks. The effect ends if you use it again.', { uses: { max: 2, reset: 'long' } }),
        f(10, 63, 'Frigid Winds', 'passive', 'You have resistance to cold damage, which means you take half. When you cast a cold damage spell with a spell slot, creatures of your choice within 10 feet cannot take reactions until their next turn.', { fx: { resist: ['Cold'] } }),
        f(14, 63, 'Ice Familiar', 'action', 'You know the find familiar spell and need no materials for it. Your familiar is made of ice. As an action, you can turn it into an ice elemental for 1 minute while you concentrate. It uses the water elemental statistics, is immune to cold, deals slashing damage and can cast sleet storm once.', { uses: { max: 1, reset: 'long' }, fx: { spells: ['find familiar'] } }),
      ],
    },
  ],
};
