import type { ClassDef } from '../types';
import { f, fullSlots, steps } from '../helpers';

export const priest: ClassDef = {
  id: 'priest', name: 'Priest', page: 75, hitDie: 6, maxLevel: 20,
  blurb: 'A healer who carries the power of the Light, the Void, or both.',
  playstyle: 'You keep your friends alive and strengthen them with magic. You have few hit points and no armour, so stay behind stronger allies.',
  quick: ['wis', 'con', 'cha', 'dex', 'int', 'str'],
  saves: ['wis', 'cha'], armor: [], weapons: ['Simple weapons'], tools: ['Healer’s kit'],
  skills: { choose: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] },
  requires: { all: { wis: 13 }, text: 'Wisdom 13' },
  multiProfs: ['One skill from the priest list'],
  equipment: ['A mace, or a quarterstaff', 'A priest’s pack, or an explorer’s pack', 'A holy symbol and two daggers'],
  kit: ['mace', 'dagger', 'dagger', 'holy-symbol', 'priests-pack'],
  subclassLevel: 1, subclassWord: 'Divine priesthood', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'wis', progress: 'full', list: 'priest', page: 77,
    cantrips: steps({ 1: 3, 4: 4, 10: 5 }),
    prepared: (c) => Math.max(1, c.mod.wis + c.level), preparedText: 'your Wisdom modifier plus your priest level',
    slots: fullSlots,
    style: 'You prepare a list of spells after each long rest. You may choose any spells from the priest list that your spell slots are high enough to cast.',
  },
  resources: [{
    id: 'light', name: 'Light points', reset: 'long',
    text: 'Points that power your words of power. As a bonus action, you can also turn them into a spell slot (2 points for level 1, 3 for level 2, 5 for level 3, 6 for level 4, 7 for level 5). You can also turn a spell slot into points equal to its level. You get all your points back after a long rest.',
    max: (c) => (c.level < 2 ? 0 : c.level),
  }],
  columns: [],
  choices: [{
    id: 'words', name: 'Words of power', noun: 'word of power', page: 78, count: steps({ 3: 2, 10: 3, 14: 4, 17: 5 }),
    help: 'Choose words that you pay for with light points. Speaking a word takes an action. Only one word can be active at a time, and you can end it as a bonus action.',
    options: [
      { name: 'Barrier', kind: 'action', cost: '2 light points', text: 'A creature within 30 feet gains the benefit of the protection from evil and good spell. You must concentrate on this word.' },
      { name: 'Chastise', kind: 'action', cost: '2 light points', text: 'Choose a point within 60 feet. Allies within 10 feet of it have advantage on attacks until the start of your next turn. Their weapon hits deal radiant damage in place of normal damage.' },
      { name: 'Fortitude', kind: 'action', cost: '2 light points', text: 'A creature within 60 feet takes half damage from everything for up to 1 minute. You must concentrate on this word.' },
      { name: 'Pain', kind: 'action', cost: '1 light point', text: 'A creature within 60 feet makes a Constitution saving throw. On a failure it has disadvantage on attacks until the end of its next turn.' },
      { name: 'Sanctify', kind: 'action', cost: '2 light points', text: 'A creature within 30 feet gains the benefit of the sanctuary spell. You must concentrate on this word.' },
      { name: 'Shield', kind: 'action', cost: '2 light points', text: 'A creature within 60 feet gains temporary hit points equal to your priest level plus your Wisdom modifier.' },
    ],
  }],
  features: [
    f(1, 77, 'Spellcasting', 'passive', 'You cast priest spells with Wisdom. Your cantrips are free to cast. Other spells use a spell slot, and you get your slots back after a long rest. You can cast a prepared spell as a ritual if it has the ritual tag.'),
    f(2, 77, 'Channel Divinity', 'special', 'You use holy energy to create a strong effect. You know Shackle Undead and one effect from your priesthood. Each time, choose one of them.', { uses: { max: (c) => steps({ 2: 1, 6: 2, 18: 3 })(c.level), reset: 'short' } }),
    f(2, 77, 'Shackle Undead', 'action', 'Each undead creature within 30 feet that can see or hear you makes a Wisdom saving throw. On a failure it is stunned for 1 minute, or until it takes damage.', { cost: 'Channel Divinity' }),
    f(2, 77, 'Lightwell', 'bonus', 'You have light points. As a bonus action, you can turn points into a spell slot, or turn a spell slot into points.'),
    f(10, 78, 'Divine Intervention', 'action', 'You ask a higher power for help and describe what you need. Roll a d100. If the result is equal to or lower than your priest level, help arrives in a form that your GM chooses. After a success, wait 7 days to ask again. After a failure, wait until you finish a long rest. At level 20, you always succeed.', { uses: { max: 1, reset: 'long' } }),
  ],
  subclasses: [
    {
      id: 'discipline', name: 'Discipline', page: 78,
      blurb: 'Balances Light and shadow, to heal friends and weaken enemies.',
      spells: { 1: ['cure wounds', 'inflict wounds'], 3: ['darkness', 'spiritual weapon'], 5: ['animate dead', 'vampiric touch'], 7: ['death ward', 'guardian of faith'], 9: ['contagion', 'raise dead'] },
      features: [
        f(1, 78, 'Shadow Mend', 'passive', 'When you heal a creature that is at 0 hit points with a spell, use the highest number on every die. You also know the spare the dying cantrip. You can cast it as a bonus action at a range of 30 feet.', { fx: { spells: ['spare the dying'] } }),
        f(2, 78, 'Penance', 'action', 'You send holy light at a target within 60 feet. An ally regains 1d10 plus twice your priest level, but not above half of its maximum hit points. An enemy makes a Constitution saving throw. It takes necrotic damage equal to three times your priest level on a failure, or half on a success.', { cost: 'Channel Divinity' }),
        f(6, 78, 'Atonement', 'passive', 'When you deal damage to a creature with a spell that uses a slot, an ally within 30 feet of you regains hit points equal to 2 plus the level of the spell.'),
        f(8, 78, 'Potent Spellcasting', 'passive', 'You add your Wisdom modifier to the damage of your priest cantrips.'),
        f(17, 78, 'Pain Suppression', 'reaction', 'When an attack or spell hits a creature, it takes half damage from everything except psychic damage until the end of the turn.', { cost: '4 light points' }),
      ],
    },
    {
      id: 'holy', name: 'Holy', page: 79,
      blurb: 'Heals wounds and pulls friends out of danger.',
      spells: { 1: ['bless', 'cure wounds'], 3: ['lesser restoration', 'spiritual weapon'], 5: ['beacon of hope', 'revivify'], 7: ['death ward', 'guardian of faith'], 9: ['mass cure wounds', 'raise dead'] },
      features: [
        f(1, 79, 'Echoes of Life', 'passive', 'When you heal a creature with a spell that uses a slot, it regains extra hit points equal to 2 plus the level of the spell.'),
        f(2, 79, 'Prayer of Healing', 'action', 'You share out healing equal to five times your priest level among creatures within 30 feet. This cannot raise a creature above half of its maximum hit points. It does not work on undead or constructs.', { cost: 'Channel Divinity' }),
        f(6, 79, 'Perseverance', 'passive', 'When you use a spell slot to heal another creature, you also regain hit points equal to 2 plus the level of the spell.'),
        f(8, 79, 'Leap of Faith', 'action', 'You pull a creature within 60 feet to an empty space within 5 feet of you. This does not cause opportunity attacks. A creature that does not want to move makes a Strength saving throw to resist.', { cost: '2 light points' }),
        f(17, 79, 'Guardian Spirit', 'reaction', 'When a creature dies, you return it to life at once. It regains hit points equal to twice your priest level and cannot take damage until the start of its next turn.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'shadow', name: 'Shadow', page: 79,
      blurb: 'Listens to the Void and breaks minds with dark magic.',
      spells: { 1: ['arms of hadar', 'hex'], 3: ['mind blast', 'phantasmal force'], 5: ['fear', 'hunger of hadar'], 7: ['black tentacles', 'phantasmal killer'], 9: ['negative energy flood', 'wall of force'] },
      features: [
        f(1, 79, 'Legacy of the Void', 'passive', 'You learn one necromancy cantrip of your choice from any spell list. When you cast a necromancy cantrip at one creature, you can also target a second creature within 5 feet of the first.'),
        f(2, 79, 'Surrender to Madness', 'bonus', 'The Void surrounds you for 1 minute. You add your Wisdom modifier to your AC. You can use your reaction to give an attack against you disadvantage. Your damaging spells of level 5 or lower use the highest number on every die. At the end of each turn, make a DC 10 Wisdom saving throw. The DC rises by 1 each turn. On a failure, the effect ends and you take psychic damage equal to half of your maximum hit points.', { cost: 'Channel Divinity' }),
        f(6, 79, 'Inescapable Corruption', 'passive', 'Necrotic damage from your spells ignores resistance to necrotic damage.'),
        f(8, 79, 'Void Eruption', 'special', 'Once on each of your turns, when you hit with a weapon, you deal an extra 1d8 necrotic damage. This becomes 2d8 at level 14.'),
        f(17, 79, 'Improved Legacy of the Void', 'passive', 'When you cast a necromancy spell of level 1 to 5 at one creature, you can also target a second creature within 5 feet of the first. If the spell uses up materials, you need them for each target.'),
      ],
    },
  ],
};
