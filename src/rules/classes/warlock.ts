import type { ClassDef } from '../types';
import { f, pactSlots, step, steps } from '../helpers';

const count = steps({ 1: 1, 2: 2, 10: 3, 16: 4 });
const slotLevel = steps({ 1: 1, 3: 2, 5: 3, 7: 4, 9: 5 });
const day = { max: 1, reset: 'long' as const }, rest = { max: 1, reset: 'short' as const };
const shard = '1 soul shard', ember = '1 burning ember';

export const warlock: ClassDef = {
  id: 'warlock', name: 'Warlock', page: 114, hitDie: 8, maxLevel: 20,
  blurb: 'A student of forbidden magic who commands demons.',
  playstyle: 'You have few spell slots, but they are always at their highest level and return after a short rest. A demon fights beside you, or gives you its power.',
  quick: ['int', 'con', 'dex', 'cha', 'wis', 'str'],
  saves: ['int', 'wis'], armor: [], weapons: ['Daggers', 'Darts', 'Slings', 'Quarterstaffs', 'Light crossbows'], tools: [],
  skills: { choose: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] },
  requires: { any: { int: 13, cha: 13 }, text: 'Intelligence 13 or Charisma 13' },
  multiProfs: [],
  equipment: ['A quarterstaff, or a dagger', 'A component pouch, or an arcane focus', 'A scholar’s pack, or an explorer’s pack'],
  kit: ['quarterstaff', 'dagger', 'arcane-focus', 'explorers-pack'],
  subclassLevel: 2, subclassWord: 'Fel study', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'int', pick: 'warlock-ability', progress: 'pact', list: 'warlock', page: 115,
    cantrips: steps({ 1: 2, 4: 3, 10: 4 }),
    known: steps({ 1: 2, 2: 3, 4: 4, 6: 5, 8: 6, 10: 7, 12: 8, 14: 9, 16: 10, 18: 11, 19: 12, 20: 13 }),
    slots: pactSlots(count, slotLevel),
    style: 'You know a fixed number of spells and can cast any of them. All your spell slots have the same level, and you get them back after a short or long rest. At each new level, you may exchange one spell for another.',
  },
  resources: [{ id: 'soul', name: 'Soul shards', reset: 'long', text: 'Pieces of trapped souls. You spend them to call a demon or to make a magic stone.', max: (c) => (c.level < 3 ? 0 : Math.max(1, c.mod.int, c.mod.cha)) }],
  columns: [{ name: 'Demons that you can call', text: 'How many kinds of lesser and greater demons you know.', value: step({ 1: '2 lesser', 5: '3 lesser', 9: '4 lesser, 1 greater', 13: '4 lesser, 2 greater', 17: '4 lesser, 3 greater' }, '') }],
  choices: [
    {
      id: 'warlock-ability', name: 'Source of your magic', noun: 'ability', page: 115, count: steps({ 1: 1 }), help: 'Choose the ability for your spells. You cannot change it later. You are also proficient in its saving throws.',
      options: [
        { name: 'Intelligence', text: 'You studied dark magic for years. You cast with Intelligence.' },
        { name: 'Charisma', text: 'You bend demons to your will. You cast with Charisma.', fx: { saves: ['cha'], dropSaves: ['int'] } },
      ],
    },
    {
      id: 'grimoire', name: 'Grimoire', noun: 'grimoire', page: 116, count: steps({ 1: 1 }), help: 'A grimoire is a book of dark magic. Choose how you use your demon.',
      options: [
        { name: 'Grimoire of Servitude', text: 'Your demon is stronger. It adds your proficiency bonus to its Armour Class, uses your spell attack bonus, and has more hit points: your Constitution modifier for each level.' },
        { name: 'Grimoire of Sacrifice', kind: 'action', text: 'You consume your demon. You gain its skills and spells, and hit points equal to twice your level. Once each turn, a cantrip deals more damage equal to your spellcasting modifier. Once between short rests, you can cast one spell of the demon without a slot.' },
      ],
    },
    {
      id: 'demons', name: 'Lesser demons', noun: 'demon', page: 116, count: steps({ 1: 2, 5: 3, 9: 4 }), help: 'Choose the demons that you can call. Their numbers are on your sheet, in the Play tab.',
      options: [
        { name: 'Imp', text: 'A tiny fire demon. It can become invisible, and you can see through its eyes.' },
        { name: 'Voidwalker', text: 'A demon of shadow that protects you. Enemies that it hits have trouble with attacks against others.' },
        { name: 'Succubus', text: 'A demon that charms enemies and changes its shape.' },
        { name: 'Felhunter', text: 'A demon hound that disturbs the magic of others.' },
        { name: 'Felguard', only: ['demonology'], text: 'A strong demon soldier with a heavy weapon.' },
      ],
    },
    {
      id: 'greater-demons', name: 'Greater demons', noun: 'greater demon', page: 118, count: steps({ 9: 1, 13: 2, 17: 3 }), help: 'Choose a stronger form of a demon that you already know.',
      options: [
        { name: 'Fel imp', text: 'The stronger form of the imp. It can fly.' }, { name: 'Voidlord', text: 'The stronger form of the voidwalker.' },
        { name: 'Shivarra', text: 'The stronger form of the succubus.' }, { name: 'Observer', text: 'The stronger form of the felhunter. It also attacks from far away.' },
        { name: 'Wrathguard', only: ['demonology'], text: 'The stronger form of the felguard. It can hit two enemies.' },
      ],
    },
  ],
  features: [
    f(1, 114, 'Eredun', 'passive', 'You speak Eredun, the language of demons. You add twice your proficiency bonus to Charisma checks with demons.', { fx: { languages: ['Eredun'] } }),
    f(1, 116, 'Demonic Summoning', 'special', 'You call one demon at the end of a rest. You can also spend 1 soul shard and 1 minute. You can have only one demon at a time.'),
    f(2, 116, 'Life Tap', 'bonus', 'You use 1 Hit Die and take 1d8 necrotic damage plus your level. You regain one spell slot, which you must use this turn.'),
    f(3, 116, 'Soulstone', 'action', 'You make a stone for a friend. When the friend falls to 0 hit points within 100 feet, you can use a reaction: they have hit points equal to your level. From level 9, they also gain twice your level as temporary hit points.', { cost: shard }),
    f(3, 116, 'Healthstone', 'action', 'You make a stone that heals. A bonus action uses it: 1d6 hit points for every 2 warlock levels. From level 9, the dice are d10s.', { cost: shard }),
    f(3, 116, 'Firestone', 'action', 'You make a stone that helps one spell attack. That attack is a critical hit on 18, 19 or 20. From level 9, it is also critical on 16 and 17.', { cost: shard }),
    f(3, 116, 'Spellstone', 'action', 'You make a stone against one enemy. As a bonus action, it has disadvantage on its next save within 60 feet. From level 9, you can also use a reaction to make it roll again.', { cost: shard }),
    f(7, 118, 'Demonic Circle', 'special', 'You use all your movement to draw a circle that lasts 10 minutes. When you are attacked or must make a save within 60 feet of it, a reaction moves you there. You can do this once each minute. From level 12, two circles make a gate for your friends.'),
    f(9, 118, 'Greater Demons', 'passive', 'You can call stronger forms of your demons. Choose them in the list of greater demons.'),
    f(11, 118, 'Shadow Mastery', 'special', 'You cast one level 6 spell without a slot. You gain a level 7 spell at level 13, a level 8 spell at level 15 and a level 9 spell at level 17. You can cast each of them once between long rests.', { uses: { max: (c) => steps({ 11: 1, 13: 2, 15: 3, 17: 4 })(c.level), reset: 'long' } }),
    f(18, 118, 'Major Demonic Summoning', 'special', 'With three helpers and a ritual of 10 minutes, you call a doomguard or an infernal. It obeys you for 1 hour. After that, it attacks everyone. The ritual also has a price, so read the page first.'),
    f(20, 118, 'Dark Soul', 'special', 'You use 1 minute to regain all your spell slots.', { uses: day }),
  ],
  subclasses: [
    {
      id: 'affliction', name: 'Affliction', page: 118, blurb: 'Weakens enemies with curses and sickness.',
      spells: { 1: ['Corruption'], 3: ['Drain Life'], 5: ['Bestow Curse'], 7: ['Blight'], 9: ['Cloudkill'] },
      features: [
        f(2, 118, 'Haunt', 'bonus', 'You mark a creature within 30 feet for 1 minute. You add your proficiency bonus to damage against it, and it has disadvantage on saves against your spells.', { uses: { max: 2, reset: 'short' } }),
        f(2, 118, 'Unstable Affliction', 'passive', 'When a creature succeeds on a save against your spell, it still takes psychic damage. The damage is the spell level plus half of your warlock level.'),
        f(4, 118, 'Siphon Life', 'passive', 'You regain hit points equal to your level when your Haunt begins and when it ends.'),
        f(6, 118, 'Curse of Agony', 'special', 'You cast a stronger form of Bestow Curse.', { uses: day }),
        f(10, 118, 'Seed of Corruption', 'bonus', 'You put a hidden seed in a creature. Later, it bursts and gives Corruption to enemies within 15 feet, as if you used a level 3 slot.', { uses: rest }),
        f(14, 118, 'Nightfall', 'bonus', 'After a spell from a slot deals necrotic or psychic damage, you cast a cantrip or your demon attacks.'),
      ],
    },
    {
      id: 'demonology', name: 'Demonology', page: 118, blurb: 'Leads a group of demons and can become one.',
      spells: { 1: ['Demonbolt'], 3: ['Doom'], 7: ['Demonic Tyrant'], 9: ['Summon Greater Demon'] },
      features: [
        f(2, 118, 'Fel Influence', 'passive', 'You know the cantrip Friends. A small demonic mark appears on your body. The book also names a level 3 spell, Implosion, but does not describe it.', { fx: { spells: ['Friends'] } }),
        f(2, 119, 'Master Demonologist', 'passive', 'You can also call a felguard. With servitude, your demon is stronger and gives you its free spell twice. With sacrifice, you can keep one demon at your side as well.'),
        f(2, 119, 'Wild Imps', 'passive', 'When your spell attack is a critical hit or your spell kills an enemy, a small imp appears for 1 minute. Each imp throws fire within 60 feet for 1d4 damage. You can have as many as your proficiency bonus.'),
        f(4, 119, 'Soul Link', 'reaction', 'When you take damage, your demon takes half of it.'),
        f(6, 119, 'Metamorphosis', 'bonus', 'Until the end of your next turn, you become a demon. You fly at twice your speed, your cantrips deal 1d4 necrotic and 1d4 fire damage more, 1d4+1 imps appear, and you gain temporary hit points equal to twice your level.', { uses: day }),
        f(10, 119, 'Demonic Pact', 'special', 'You cast Summon Greater Demon without a slot. Your spells that call demons last 1 minute without concentration.', { uses: day }),
        f(14, 119, 'Hand of Gul’dan', 'passive', 'Each spell slot that you use also calls a wild imp. Your imps now deal 1d8 damage within 120 feet.'),
      ],
    },
    {
      id: 'destruction', name: 'Destruction', page: 120, blurb: 'Uses wild fire that can surprise everyone.',
      spells: { 1: ['Hellish Rebuke'], 3: ['Immolate'], 5: ['Conflagrate'], 7: ['Banishment'], 9: ['Rain of Fire'] },
      resources: [{ id: 'embers', name: 'Burning embers', reset: 'short', text: 'Small flames that pay for your strongest attacks. You have 1 at the start of a fight, and gain 1 when your spell attack is a critical hit.', max: () => 5 }],
      features: [
        f(2, 120, 'The Twisting Nether', 'passive', 'Roll a d20 each time you use a spell slot. On a 1, something strange happens: your GM uses the table on page 121. On a 20, you roll twice on the table and choose.'),
        f(2, 120, 'Shadowburn', 'bonus', 'Your spell burns stronger. It deals 1d4 more necrotic damage for each of its damage dice. If the target dies, you gain 2 embers.', { cost: ember }),
        f(2, 120, 'Chaos Bolt', 'action', 'One creature within 120 feet makes a save. It takes 1d8 psychic damage, and 1d8 more for each level of your highest spell slot.', { cost: ember }),
        f(2, 120, 'Searing Pain', 'special', 'When you cast Incinerate, you can take damage equal to your level. The spell then deals the same amount of extra damage.', { fx: { spells: ['Incinerate'] } }),
        f(4, 120, 'Sacrificial Pact', 'reaction', 'Your demon takes damage equal to twice your level, and you gain the same number of temporary hit points.', { uses: day }),
        f(6, 120, 'Backdraft', 'bonus', 'After you kill a strong enemy, or after a critical hit against you, you can cast a cantrip as a bonus action.'),
        f(10, 120, 'Emberstorm', 'special', 'You learn four more uses for your embers. Fire and Brimstone spreads a cantrip to more enemies. Ember Tap heals like Cure Wounds at your best slot level. Flames of Xoroth brings your demon back. Burning Rush lets you Dash and Disengage at once.', { cost: ember }),
        f(14, 121, 'Power Overwhelming', 'special', 'After a long rest, roll twice on the table on page 121. Keep one result, and use it when you want.', { uses: day }),
      ],
    },
  ],
};
