import type { ClassDef } from '../types';
import { f, fullSlots, step, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const };
const lp = (n: number) => `${n} light point${n > 1 ? 's' : ''}`;
const more = '1 or more light points';
const channel = '1 use of Channel Divinity';

export const priest: ClassDef = {
  id: 'priest', name: 'Priest', page: 90, hitDie: 6, maxLevel: 20,
  blurb: 'A servant of the Light or the Shadow who heals and harms with words of power.',
  playstyle: 'You keep your friends alive or trouble the minds of your enemies. You have few hit points and no armour, so stay behind stronger friends.',
  quick: ['cha', 'con', 'wis', 'dex', 'int', 'str'],
  saves: ['wis', 'cha'], armor: [], weapons: ['Simple weapons'], tools: ['Healer’s kit'],
  skills: { choose: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] },
  requires: { all: { cha: 13 }, text: 'Charisma 13' },
  multiProfs: ['One skill from the priest list'],
  equipment: ['A mace, or a quarterstaff', 'A priest’s pack, or an explorer’s pack', 'A holy symbol and two daggers'],
  kit: ['mace', 'dagger', 'dagger', 'holy-symbol', 'priests-pack'],
  subclassLevel: 2, subclassWord: 'Divine calling', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'cha', progress: 'full', list: 'priest', page: 92, cantrips: step({ 4: 4, 10: 5 }, 3), slots: fullSlots,
    prepared: (c) => Math.max(1, c.mod.cha + c.level), preparedText: 'your Charisma modifier plus your priest level',
    style: 'You prepare spells from the whole priest list after each long rest.',
  },
  resources: [{ id: 'light', name: 'Light points', reset: 'long', text: 'Points for your words of power. Shadow priests call them insanity.', max: (c) => steps({ 2: 2, 4: 3, 5: 4, 7: 5, 8: 6, 10: 7, 11: 8, 13: 9, 14: 10, 16: 11, 17: 12, 19: 13, 20: 14 })(c.level) }],
  columns: [],
  choices: [{
    id: 'words', name: 'Words of power', noun: 'word of power', page: 97, count: steps({ 3: 1, 5: 2, 9: 3, 13: 4, 17: 5 }),
    help: 'Choose words that you pay for with light points. Only one word can be active at a time. Your calling gives you one more.',
    options: [
      { name: 'Barrier', kind: 'reaction', cost: lp(2), text: 'Creatures within 15 feet of a point near you gain Protection from Evil and Good for 1 round. They have advantage on saves against evil creatures. Each further round costs 1 point.' },
      { name: 'Chastise', kind: 'action', cost: lp(2), text: 'A creature within 60 feet makes a Wisdom save, or it is incapacitated until the end of your next turn. It is then safe from this word for 24 hours.' },
      { name: 'Death', kind: 'reaction', cost: lp(1), text: 'A hurt creature within 60 feet takes 2d8 plus half of your level in necrotic damage. If it lives, you take the same damage. If it dies, you get the point back.' },
      { name: 'Fortitude', kind: 'special', cost: lp(2), text: 'In a short rest, up to six friends gain temporary hit points equal to your level plus your Charisma modifier. Your own Hit Dice are d8s.', fx: { hpPerLevel: 1 } },
      { name: 'Leap', kind: 'reaction', cost: lp(2), text: 'You pull a friend within 60 feet next to you. This saves them from a fall or an area effect. On your turn, it takes an action and costs 1 point.' },
      { name: 'Pain', kind: 'bonus', cost: more, text: 'After your spell hurts a creature, it takes 1d4 necrotic damage for each point on its next turn. You can spend as many points as your proficiency bonus.' },
      { name: 'Radiance', kind: 'bonus', cost: lp(2), text: 'You share the healing of one spell among up to three friends near the target. Each also regains your Charisma modifier plus the spell level.' },
      { name: 'Salvation', kind: 'reaction', cost: lp(1), text: 'A creature within 60 feet repeats a failed concentration save.' },
      { name: 'Serenity', kind: 'bonus', cost: more, text: 'Your healing spell gives 1d6 more hit points for each point. You can spend as many points as your proficiency bonus.' },
      { name: 'Shield', kind: 'reaction', cost: lp(1), text: 'A hurt friend within 60 feet gains temporary hit points equal to half of your level plus your Charisma modifier.' },
      { name: 'Solace', kind: 'special', text: 'When you turn light points into mana, a target within 60 feet takes radiant damage. The amount is your Charisma modifier for each point.' },
      { name: 'Void', kind: 'special', cost: lp(2), text: 'A creature that you hurt with psychic or necrotic damage has disadvantage on its next save.' },
    ],
  }],
  features: [
    f(1, 92, 'Spellcasting', 'passive', 'You cast priest spells with Charisma. Cantrips are free. Other spells use a spell slot, which returns after a long rest.'),
    f(2, 92, 'Channel Divinity', 'special', 'You use divine power for one of your channel effects. Saving throws use your priest spell save DC.', { uses: { max: (c) => steps({ 2: 1, 6: 2, 18: 3 })(c.level), reset: 'short' } }),
    f(2, 92, 'Shackle Undead', 'action', 'Undead within 30 feet make a Wisdom save. Those who fail are stunned for 1 minute or until they take damage.', { cost: channel }),
    f(3, 92, 'Enlightenment', 'bonus', 'You turn light points into the same amount of mana. You can use up to half of your level at once.', { cost: more }),
    f(7, 93, 'Body and Soul', 'special', 'A friend that you target with a word of power can use a reaction to move 10 feet safely.'),
    f(10, 93, 'Divine Intervention', 'action', 'You ask your higher power for help and roll d100. If the result is not above twice your priest level, help comes, and your GM decides how. After a success, you must wait 7 days.', { uses: day }),
    f(11, 93, 'Blessed Recovery', 'special', 'When you take a critical hit or roll a 1 on a save against damage, you regain 1d8 plus your priest level.'),
    f(15, 93, 'Twins of the Sun Priestess', 'passive', 'When you concentrate on Haste for a friend, you gain its benefits too. You can use the extra action for a cantrip.'),
    f(20, 93, 'Apotheosis', 'passive', 'Your Charisma and its limit rise by 4. Add this on the sheet yourself. You regain 4 light points after a short rest.'),
  ],
  subclasses: [
    {
      id: 'discipline', name: 'Discipline', page: 93, blurb: 'Balances light and shadow, and protects with shields.',
      spells: { 2: ['Inner Fire'], 3: ['Holy Fire'], 5: ['Divine Star'], 7: ['Void Shift'] },
      features: [
        f(2, 93, 'Confessor', 'passive', 'You are proficient in Insight and can use Charisma to notice lies. When you do this, a roll below 8 counts as 8.', { fx: { skills: ['insight'] } }),
        f(2, 97, 'Word of power: Shield', 'reaction', 'A hurt friend within 60 feet gains temporary hit points equal to half of your level plus your Charisma modifier.', { cost: lp(1) }),
        f(2, 93, 'Shadow Mend', 'passive', 'When you heal a creature with 0 hit points, your dice count as their highest number. You know the cantrip Spare the Dying and cast it with a bonus action.', { fx: { spells: ['Spare the Dying'] } }),
        f(2, 94, 'Penance', 'action', 'You send three bolts at a target within 60 feet. For a friend, each bolt heals 1d6 plus your level, and nearby enemies are hurt. For an enemy, each bolt deals 1d8 plus your level, and nearby friends are healed. The enemy makes a Constitution save for half damage.', { cost: channel }),
        f(4, 94, 'Atonement', 'passive', 'When your spell of level 1 or higher hurts an enemy, a friend within 60 feet regains 1d6 for each spell level.'),
        f(8, 94, 'Rapture', 'action', 'Until the end of your next turn, you can use Shield once in each enemy turn without a reaction. Atonement and Penance have their highest result. One Channel Divinity is free.', { uses: day }),
        f(12, 94, 'Pain Suppression', 'reaction', 'A creature that is hit takes half of all damage until your next turn. This does not help against psychic damage.', { cost: lp(3) }),
        f(14, 94, 'Spirit Shell', 'special', 'Healing above the maximum becomes temporary hit points for 1 minute.', { cost: lp(1) }),
      ],
    },
    {
      id: 'holy', name: 'Holy', page: 94, blurb: 'Heals wounds and saves friends from death.',
      spells: { 2: ['Angelic Feather', 'Cure Wounds'], 3: ['Shining Force'], 5: ['Mass Healing Word'], 7: ['Death Ward'] },
      features: [
        f(2, 94, 'Miracle Worker', 'passive', 'You are proficient in Medicine, always have a healer’s kit and have the feat Healer.', { fx: { skills: ['medicine'] } }),
        f(2, 97, 'Word of power: Serenity', 'bonus', 'Your healing spell gives 1d6 more hit points for each point. You can spend as many points as your proficiency bonus.', { cost: more }),
        f(2, 95, 'Renewed Faith', 'passive', 'When you heal with mana, you can roll one die again and keep the better result. Your Cure Wounds reaches 30 feet.'),
        f(2, 95, 'Sanctify', 'action', 'Friends within 10 feet of a point regain hit points equal to three times your priest level.', { cost: channel }),
        f(4, 95, 'Echoes of Light', 'passive', 'A creature that you heal with a spell slot regains 1d4 more for each spell level on its next turn.'),
        f(8, 95, 'Divine Hymn', 'action', 'You share four times your level in hit points among up to four creatures within 30 feet. You can do this again on your next turn.', { uses: day }),
        f(10, 95, 'Guardian Spirit', 'reaction', 'A creature within 60 feet that drops to 0 hit points keeps 1. Nothing can hurt it until its turn. Your next healing spell of up to level 3 on it has its highest result.', { cost: lp(5) }),
        f(14, 95, 'Spirit of Redemption', 'special', 'When you drop to 0 hit points, you become a spirit until your death saves end. Nothing can hurt you, and you can only heal your friends.'),
      ],
    },
    {
      id: 'shadow', name: 'Shadow', page: 95, blurb: 'Uses the void to hurt minds and drain life.',
      spells: { 2: ['Dark Void'], 3: ['Vampiric Embrace'], 5: ['Vampiric Touch'], 7: ['Evard’s Black Tentacles'] },
      features: [
        f(2, 95, 'Master Manipulator', 'passive', 'You are proficient in Deception. You have advantage when you hide your feelings, or resist divination with Wisdom.', { fx: { skills: ['deception'] } }),
        f(2, 97, 'Word of power: Pain', 'bonus', 'After your spell hurts a creature, it takes 1d4 necrotic damage for each point on its next turn. You can spend as many points as your proficiency bonus.', { cost: more }),
        f(2, 95, 'Shadowform', 'bonus', 'Shadow covers you until you end it. You add your Charisma modifier to necrotic cantrips and ignore necrotic resistance. Your Armour Class is 10 plus Dexterity plus Charisma. Most of your healing is weaker.', { fx: { unarmoredAC: { calc: (c) => 10 + c.mod.dex + c.mod.cha, text: '10 + Dexterity + Charisma (Shadowform)', shield: false } } }),
        f(2, 96, 'Devouring Plague', 'special', 'Your necrotic or psychic spell against one target deals its highest damage. The next attack against the target has advantage.', { cost: channel }),
        f(4, 96, 'Shadowy Apparitions', 'bonus', 'When you spend insanity on a word against an enemy, an image of you appears for 1 minute. You can have two. They protect you like Mirror Image. With a bonus action, one attacks within 60 feet for 1d6 plus your level and disappears.'),
        f(8, 96, 'Mindbender', 'special', 'You cast Shadowfiend without preparing it. It needs no concentration and stays until the end of your next turn. It gives you 1 insanity each turn when it deals damage.', { uses: day, fx: { spells: ['Shadowfiend'] } }),
        f(10, 96, 'Dispersion', 'reaction', 'You become shadow and take half damage, except from psychic damage. You can stay so for as many rounds as your proficiency bonus, but you can only Dash or Dodge.'),
        f(14, 96, 'Surrender to Madness', 'special', 'After Devouring Plague, you can use Channel Divinity for free next turn. You must make a DC 17 Wisdom save, or you take half of your maximum hit points as psychic damage. The number rises by 1 each time.'),
      ],
    },
  ],
};
