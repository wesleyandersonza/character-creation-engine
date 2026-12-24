import type { ClassDef } from '../types';
import { f, pactSlots, steps } from '../helpers';

const count = steps({ 1: 1, 2: 2, 7: 3, 12: 4, 17: 5 });
const slotLevel = steps({ 1: 1, 3: 2, 5: 3, 7: 4, 9: 5 });

export const warlock: ClassDef = {
  id: 'warlock', name: 'Warlock', page: 90, hitDie: 8, maxLevel: 20,
  blurb: 'A student of forbidden fel and shadow magic.',
  playstyle: 'You have only a few spell slots, but they are always at their highest level and return after a short rest. Between them, you rely on strong cantrips.',
  quick: ['int', 'con', 'dex', 'cha', 'wis', 'str'],
  saves: ['int', 'wis'], armor: ['Light armour'], weapons: ['Simple weapons', 'Longswords', 'Rapiers', 'Scimitars', 'Shortswords'], tools: [],
  skills: { choose: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] },
  requires: { all: { int: 13 }, text: 'Intelligence 13' },
  multiProfs: ['Simple weapons'],
  equipment: ['A shortsword, or any simple weapon', 'A component pouch, or an arcane focus', 'A scholar’s pack, or a dungeoneer’s pack'],
  kit: ['shortsword', 'leather', 'arcane-focus', 'dungeoneers-pack'],
  subclassLevel: 1, subclassWord: 'Fel study', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'int', progress: 'pact', list: 'warlock', page: 92,
    cantrips: steps({ 1: 3, 4: 4, 10: 5 }),
    known: steps({ 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 11: 11, 13: 12, 15: 13, 17: 14, 19: 15 }),
    slots: pactSlots(count, slotLevel),
    style: 'You know a fixed number of spells and can cast any of them. All your spell slots have the same level, and you get them back after a short or long rest. Each time you gain a warlock level, you may replace one spell with another.',
  },
  resources: [], columns: [],
  choices: [{
    id: 'embrace', name: 'Shadow Embrace', noun: 'embrace', page: 92, count: steps({ 3: 1 }),
    help: 'Choose the gift that the shadow gives you.',
    options: [
      { name: 'Embrace of the Great Dark', kind: 'special', text: 'You receive a grimoire, a book of dark magic. Choose three cantrips from any class. You can cast them while you carry the book. Also choose one spell from any class that is not above your slot level. You can cast it once between long rests without a slot.' },
      { name: 'Embrace of the Shadowlands', kind: 'reaction', text: 'When a creature with a challenge rating of 1/2 or more dies within 90 feet, you trap its soul in a shard. Shards last 8 hours, and you can hold as many as your warlock level. Spend shards to pass a concentration roll (as many as the spell’s level). Or drain a target within 60 feet for 1d4 necrotic damage per shard and heal the same amount (Constitution saving throw for half). Or make a healthstone that heals 1d4 per shard.' },
      { name: 'Embrace of the Twisting Nether', kind: 'special', text: 'With 1 hour and 50 gold pieces of materials, you summon a demon servant: an imp, a voidwalker, a succubus or a felhunter. It obeys you, uses your proficiency bonus and adds it to its AC. It gains hit points for each of your levels above 3. The Non-player characters page has ready-made statistics for each one.' },
    ],
  }],
  features: [
    f(1, 92, 'Shadow Magic', 'passive', 'You cast warlock spells with Intelligence. Your cantrips are free to cast. Your spell slots are always at their highest level and return after a short or long rest.'),
    f(2, 92, 'Life Tap', 'action', 'You trade health for magic. Take 1d6 necrotic damage for each level of your spell slot and regain that slot. Your maximum hit points also drop by the same amount until you finish a long rest.'),
    f(11, 93, 'Fel Arcanum', 'special', 'You can cast one level 6 warlock spell without a spell slot, once between long rests. You gain a level 7 spell at level 13, a level 8 spell at level 15 and a level 9 spell at level 17. Each can be cast once between long rests.', { uses: { max: (c) => steps({ 11: 1, 13: 2, 15: 3, 17: 4 })(c.level), reset: 'long' } }),
    f(20, 93, 'Shadow Master', 'special', 'You spend 1 minute to regain all of your used spell slots.', { uses: { max: 1, reset: 'long' } }),
  ],
  subclasses: [
    {
      id: 'affliction', name: 'Affliction', page: 93,
      blurb: 'Weakens enemies with curses that grow worse and worse.',
      features: [
        f(1, 93, 'Curse of Agony', 'bonus', 'You curse a creature that you can see within 30 feet for 1 minute. You add your proficiency bonus to damage against it, and your attacks against it are critical hits on a roll of 19 or 20.', { uses: { max: 2, reset: 'short' } }),
        f(6, 93, 'Nether Ward', 'reaction', 'When a creature attacks you, you give the attack disadvantage. If it misses, you have advantage on your next attack against that creature before the end of your next turn.', { uses: { max: 1, reset: 'short' } }),
        f(10, 93, 'Unstable Affliction', 'bonus', 'When you damage a creature under your Curse of Agony, choose an affliction. It makes the matching saving throw or suffers until the end of your next turn. Strength: its weapon damage is halved. Dexterity: its attacks have disadvantage. Constitution: it cannot heal. Intelligence: it must use its action to move or to take a bonus action. Wisdom: it walks towards you. Charisma: it is frightened and flees.'),
        f(14, 94, 'Seed of Corruption', 'action', 'A creature that you can see within 60 feet makes a Wisdom saving throw. On a failure it believes that it is lost in the Twisting Nether. It is charmed or frightened (you choose) for 1 minute while you concentrate, or until it takes damage.', { uses: { max: 1, reset: 'short' } }),
      ],
    },
    {
      id: 'demonology', name: 'Demonology', page: 94,
      blurb: 'Calls demons from the Twisting Nether and commands them.',
      features: [
        f(1, 94, 'Fiendish Influence', 'passive', 'You know the friends cantrip. When a fiend targets you with an attack or harmful spell, it makes a Wisdom saving throw. On a failure it must choose another target. On a success, or if you harm it, it is immune to this for 24 hours.', { fx: { spells: ['friends'] } }),
        f(6, 95, 'Wild Imps', 'passive', 'When you roll a 20 on a spell attack, or defeat a dangerous enemy (your GM decides), an imp appears within 30 feet. It obeys you for 1 minute. You can have as many imps as your proficiency bonus.'),
        f(10, 95, 'Demonic Resilience', 'special', 'After a short or long rest, choose one damage type. You take half damage from it until you choose another. Magical and silver weapons ignore this.'),
        f(14, 95, 'Mark of Service', 'action', 'You touch a fiend that is incapacitated. It is charmed by you for up to 24 hours, and you can speak with it by thought while you are on the same plane.'),
      ],
    },
    {
      id: 'destruction', name: 'Destruction', page: 95,
      blurb: 'Joins fel and fire to blow everything apart.',
      features: [
        f(1, 95, 'Ignite', 'action', 'You set fire to a flammable object by touching it.'),
        f(1, 95, 'Chaos Magic', 'bonus', 'When you cast a fire or necrotic damage spell with a spell slot, choose a creature that it hit. All creatures within 10 feet of it take fire or necrotic damage equal to your warlock level.'),
        f(6, 95, 'Havoc', 'special', 'When you use a spell slot on a spell that targets one creature, you target a second creature in range with the same spell. The spell cannot have a range of self.', { uses: { max: 1, reset: 'short' } }),
        f(10, 95, 'Soul Fire', 'passive', 'After you use Life Tap, you can reroll a number of damage dice up to your Intelligence modifier for the next spell that you cast within 1 minute.'),
        f(14, 95, 'Chaos Bolt', 'action', 'A creature within 120 feet makes a Constitution saving throw. It takes 7d8 necrotic damage plus 30 fire damage on a failure, or half on a success. A creature killed this way turns to dust.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
  ],
};
/** Extra spells that each study may choose from (spell level: names). */
export const warlockExpanded: Record<string, string[]> = {
  affliction: ['fog cloud', 'mind blast', 'enlarge/reduce', 'phantasmal force', 'counterspell', 'slow', 'blight', 'vitriolic sphere', 'cloudkill', 'hold monster'],
  demonology: ['charm person', 'sudden awakening', 'find steed', 'mind blast', 'animate dead', 'slow', 'charm monster', 'dominate beast', 'hold monster', 'planar binding'],
  destruction: ['burning hands', 'witch bolt', 'scorcher', 'scorching ray', 'erupting earth', 'flame arrows', 'fire shield', 'wall of fire', 'flame strike', 'planar binding'],
};
