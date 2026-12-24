import type { ClassDef } from '../types';
import { f, step, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const }, rest = { max: 1, reset: 'short' as const };
const fp = (n: number) => `${n} fel point${n > 1 ? 's' : ''}`;

export const demonhunter: ClassDef = {
  id: 'demonhunter', name: 'Demon Hunter', page: 140, hitDie: 8, maxLevel: 20, prestige: true,
  blurb: 'A blind hunter who fights demons with the power of a demon inside.',
  playstyle: 'You are fast and attack with warglaives or a twinblade. Fel points give you more attacks and quick moves. This is a hero class for night elves and blood elves, so ask your GM first.',
  quick: ['dex', 'con', 'str', 'wis', 'cha', 'int'],
  saves: ['dex', 'str'], armor: ['Light armour'], weapons: ['Simple weapons', 'Martial weapons', 'Warglaives', 'Twinblades'], tools: [],
  skills: { choose: 2, from: ['acrobatics', 'insight', 'investigation', 'perception', 'stealth', 'survival'] },
  requires: { all: { dex: 13, con: 13 }, text: 'Dexterity 13 and Constitution 13' },
  multiProfs: ['Light armour', 'Simple weapons', 'Martial weapons', 'Warglaives', 'Twinblades'],
  equipment: ['A pair of warglaives, or a twinblade', 'Leather armour', 'A mask or a cloth for your eyes'],
  kit: ['warglaive', 'warglaive', 'leather', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Demonic mark', asi: [4, 8, 12, 16, 19],
  resources: [{ id: 'fel', name: 'Fel points', reset: 'short', text: 'Power from the demon inside you. It pays for your fel abilities.', max: (c) => steps({ 2: 2, 4: 3, 7: 4, 10: 5, 13: 6, 16: 7, 19: 8 })(c.level) }],
  columns: [{ name: 'Chaos die', text: 'Roll this die for your fel abilities. It deals double damage to a fiend once each turn.', value: step({ 2: '1d4', 5: '1d6', 9: '1d8', 13: '1d10', 17: '1d12' }, '') }],
  choices: [
    {
      id: 'illidari', name: 'Illidari path', noun: 'path', page: 142, count: steps({ 1: 1 }), help: 'Choose the weapons that you trained with. Some later features depend on this.',
      options: [
        { name: 'Executioner', text: 'With a twinblade, you gain +1 Armour Class. You can also attack without your proficiency bonus and add twice that bonus to the damage. From level 2, Constitution can replace Dexterity in your Armour Class in light armour. From level 13, you reroll damage dice of 1, and your damage dice are one size larger.', fx: { acFrom: 'con' } },
        { name: 'Slayer', text: 'You can fight with two weapons that are not light, also with thrown weapons. An opportunity attack with a warglaive gives you a second attack. From level 2, you are proficient in all saves against spells. From level 13, you repeat one missed melee attack each turn.' },
      ],
    },
    {
      id: 'mutations', name: 'Fel mutations', noun: 'mutation', page: 146, count: steps({ 3: 1, 6: 2, 14: 3 }), help: 'Choose how the demon changes your body. The “greater” benefit works during Metamorphosis or The Demon Within. Your mark gives you one more.',
      options: [
        { name: 'Master of the Twinblade', text: 'For Executioners. Your twinblade reaches 5 feet further and can knock the target prone in place of the extra damage. Greater: you do both.' },
        { name: 'Soul Rending', minLevel: 6, text: 'After a greater soul fragment, Havoc keeps extra healing as temporary hit points, and Vengeance has advantage on the next Attack action. Greater: every creature that you help to kill gives a fragment.' },
        { name: 'Dread Wings', kind: 'reaction', text: 'You glide when you fall and land safely. Greater: you fly 10 feet for each point of your proficiency bonus.' },
        { name: 'Master of the Glaive', text: 'For Slayers. You throw weapons twice as far. A thrown glaive can jump to a second target within 10 feet. Greater: within 15 feet.' },
        { name: 'Demon Spikes', text: 'You have advantage to start or escape a grapple. Creatures that you grapple take felfire damage equal to your Constitution modifier. Greater: add your chaos die, and enemies that hit you in melee also take the damage.' },
        { name: 'Infernal Might', text: 'You carry twice as much and have advantage on Strength checks and saves. Greater: you grow by one size and can push a target once each turn.' },
        { name: 'Empowered Wards', text: 'When a spell fails completely against you, you turn it back to its caster. Greater: you have advantage on saves against spells, and spell attacks against you have disadvantage.' },
      ],
    },
  ],
  features: [
    f(1, 142, 'Spectral Sight', 'passive', 'You are blind but see with magic. You see normally in every darkness within 120 feet. Nothing can blind you. Your passive Perception is 15 plus your Perception bonus.', { fx: { senses: ['Darkvision 120 ft'] } }),
    f(1, 142, 'Illidari Training', 'passive', 'You have advantage on attacks against fiends, and on Wisdom and Intelligence rolls about them.', { fx: { adv: ['Advantage against fiends'] } }),
    f(2, 142, 'Fel', 'special', 'You spend fel points on fel abilities. When one asks for a saving throw, the number to reach is 8 plus your proficiency bonus plus your Constitution modifier.'),
    f(2, 142, 'Demon’s Bite', 'special', 'When you attack with a bonus action, you attack twice. Both attacks add your chaos die to the damage.', { cost: fp(1) }),
    f(2, 142, 'Momentum', 'bonus', 'You take the Disengage or Dash action.', { cost: fp(1) }),
    f(2, 142, 'Blur', 'reaction', 'When you are attacked, you gain the benefit of the Dodge action.', { cost: fp(2) }),
    f(4, 143, 'Shattered Souls', 'special', 'After a critical hit or the death of a dangerous enemy, you take a greater soul fragment. You regain hit points equal to your level, and 1 fel point. This works once each round.'),
    f(5, 143, 'Extra Attack', 'passive', 'You attack twice when you take the Attack action.', { fx: { attacks: 2 } }),
    f(7, 143, 'Metamorphosis', 'special', 'You leap 30 feet as a demon and hurt enemies within 10 feet with your chaos die. Until the end of your next turn, Demon’s Bite is free and your mutations are greater. Havoc scores critical hits on 18 or higher against one target. Vengeance can use this in place of falling unconscious.', { uses: { max: (c) => (c.level >= 17 ? 2 : 1), reset: 'long' } }),
    f(10, 143, 'The Demon Within', 'bonus', 'One of your mutations is greater for as many rounds as your chaos die shows. From level 18, it stays until you change it.', { cost: fp(1) }),
    f(12, 144, 'Pierce the Veil', 'action', 'You see everything as it truly is for 1 minute.', { cost: fp(2), fx: { spells: ['True Seeing'] } }),
    f(13, 144, 'Illidari Mastery', 'passive', 'You ignore disadvantage against fiends that are not hidden. Your Illidari path also gives a new benefit.'),
    f(17, 144, 'Demonic Origins', 'passive', 'You grow older very slowly. You can use Metamorphosis twice between long rests.'),
    f(20, 144, 'Prepared', 'passive', 'You take two turns in the first round: one on initiative 30 and one on your roll. If you start a fight without fel points, you gain 2.'),
  ],
  subclasses: [
    {
      id: 'havoc', name: 'Havoc', page: 144, blurb: 'Moves like lightning and cuts through many enemies.',
      features: [
        f(3, 144, 'Demonic Presence', 'passive', 'You are proficient in Acrobatics and add your proficiency bonus to initiative.', { fx: { skills: ['acrobatics'], init: (c) => c.prof } }),
        f(3, 146, 'Hellish Agility', 'passive', 'You are faster by 5 feet for each point of your proficiency bonus. Greater: after 20 feet in a straight line, your melee attack adds your chaos die.', { fx: { speed: (c) => 5 * c.prof } }),
        f(3, 144, 'Fel Rush', 'special', 'When you use Momentum, you can Dash and Disengage together. You move exactly half of your speed in a straight line. Enemies that you pass take your chaos die.'),
        f(5, 144, 'Chaos Strike', 'passive', 'When both attacks of Demon’s Bite hit, you get the fel point back.'),
        f(7, 144, 'Eye Beam', 'action', 'Felfire burns a line of 30 by 10 feet. Creatures make a Dexterity save against eight chaos dice. A success halves the damage.', { cost: fp(2), uses: day }),
        f(9, 145, 'Cover of Darkness', 'reaction', 'When a friend within 15 feet is attacked, you cast Darkness on your place. Friends inside have half cover.', { cost: fp(2), uses: day, fx: { spells: ['Darkness'] } }),
        f(11, 145, 'Blade Dance', 'special', 'Your attacks this turn reach enemies within 10 feet. If you attack two creatures, you can attack a third, and all three attacks add your chaos die.', { cost: fp(1) }),
        f(15, 145, 'Mana Burn', 'bonus', 'A spellcaster within 60 feet makes a Constitution save against your chaos die plus your level. If it fails, its next spell hurts it with 10 damage for each spell level.', { cost: fp(1) }),
      ],
    },
    {
      id: 'vengeance', name: 'Vengeance', page: 145, blurb: 'Endures heavy hits and draws enemies away from friends.',
      choices: [{
        id: 'sigil', name: 'Second sigil', noun: 'sigil', page: 146, count: steps({ 9: 1 }), help: 'You always know Sigil of Flames. Choose one more. Between rests, you can use a sigil once.',
        options: [
          { name: 'Sigil of Chains', kind: 'bonus', text: 'Creatures within 15 feet of a point up to 60 feet away make a Dexterity save. Those who fail are pulled together and lose their next move.' },
          { name: 'Sigil of Misery', kind: 'action', text: 'Creatures within 10 feet of a point up to 30 feet away make a Wisdom save or are frightened for 1 minute.' },
          { name: 'Sigil of Silence', kind: 'action', text: 'Creatures within 10 feet of you make a Wisdom save. Those who fail cannot speak or cast spells with words for 1 minute.' },
        ],
      }],
      features: [
        f(3, 145, 'Void Reaver', 'passive', 'You are proficient in Intimidation and can use Strength for it.', { fx: { skills: ['intimidation'] } }),
        f(3, 147, 'Fel Hide', 'passive', 'You have 1 more hit point for each level. You add your Constitution or Strength modifier to your Armour Class, if it is not already in it. Greater: you take half of all physical damage.', { fx: { hpPerLevel: 1, acPlus: ['con', 'str'] } }),
        f(3, 145, 'Soul Cleave', 'passive', 'A target that Demon’s Bite hits is taunted until your next turn. You regain hit points equal to one chaos die.'),
        f(3, 145, 'Infernal Strike', 'special', 'When you Dash with Momentum, you leap over everything below 30 feet. Enemies within 10 feet of your landing take one chaos die.'),
        f(5, 145, 'Soul Barrier', 'passive', 'Extra healing becomes temporary hit points, up to twice your level. Each kill also gives a lesser soul fragment that heals one chaos die.'),
        f(7, 146, 'Fel Devastation', 'action', 'Creatures in a 20-foot cone make a Dexterity save against six chaos dice. A success halves the damage. You regain half of the roll, and the targets are taunted for 1 round.', { uses: day }),
        f(9, 146, 'Sigil of Flames', 'action', 'Creatures within 15 feet of a point up to 60 feet away make a Dexterity save against four chaos dice. A success halves the damage. They are taunted until your next turn.', { uses: rest }),
        f(11, 146, 'Spirit Bomb', 'special', 'When you take a greater soul fragment, enemies within 15 feet take two chaos dice plus your level. A Dexterity save halves this.', { cost: fp(1) }),
        f(15, 146, 'Illidan’s Grasp', 'special', 'In place of one attack, an enemy within 30 feet makes a Strength save against three chaos dice. It is stunned until the end of your next turn, or takes half and is grappled. You can then throw it 30 feet for the same damage.', { cost: fp(2) }),
      ],
    },
  ],
};
