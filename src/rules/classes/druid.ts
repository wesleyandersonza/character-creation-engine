import type { Choice, ClassDef } from '../types';
import { f, fullSlots, halfSlots, step, steps } from '../helpers';

const formCaster = (l: number) => (l === 2 ? [3] : l < 2 ? fullSlots(l) : halfSlots(l));
const formCantrips = steps({ 1: 2, 10: 3 });
const formPoints = {
  id: 'affinity',
  name: 'Affinity points',
  text: 'Points that power your animal-form abilities, such as Renewal and Displacer Beast. You get them all back after a short or long rest.',
  max: (c: { level: number }) => (c.level < 2 ? 0 : c.level),
  reset: 'short' as const,
};
const extra = (l: number) => (l < 2 ? 0 : [2, 3, 7, 11, 15].filter((x) => l >= x).length);

const feralChoice: Choice = {
  id: 'feral-affinity', name: 'Feral affinities', noun: 'affinity', page: 49, count: extra,
  help: 'Choose abilities that you pay for with affinity points. You learn one more at levels 3, 7, 11 and 15.',
  options: [
    { name: 'Feline Swiftness', kind: 'bonus', cost: '1 affinity point', text: 'Take the Dash action as a bonus action. Your jump distance is doubled for the turn.' },
    { name: 'Ferocious Bite', kind: 'special', cost: '2 affinity points', text: 'When you hit a creature with a bite attack, the bite deals an extra 1d8 plus your Dexterity modifier piercing damage.' },
    { name: 'Primal Fury', kind: 'bonus', cost: '1 affinity point', text: 'Straight after you take the Attack action on your turn, make one claw attack as a bonus action.' },
    { name: 'Rake', kind: 'reaction', cost: '1 affinity point', text: 'When a creature misses you with a melee weapon attack, make an opportunity attack against it. A hit deals extra damage equal to your druid level.' },
    { name: 'Survival Instincts', kind: 'special', cost: '2 affinity points', text: 'When you take damage, reduce that damage by your druid level.' },
  ],
};
const guardianChoice: Choice = {
  id: 'guardian-affinity', name: 'Guardian affinities', noun: 'affinity', page: 50, count: extra,
  help: 'Choose abilities that you pay for with affinity points. You learn one more at levels 3, 7, 11 and 15.',
  options: [
    { name: 'Bramblefur', kind: 'reaction', cost: '1 affinity point', text: 'When you take damage, reduce it by your druid level. The attacker takes the amount you prevented as bludgeoning damage.' },
    { name: 'Demoralizing Roar', kind: 'action', cost: '2 affinity points', text: 'Each enemy within 30 feet makes a Wisdom saving throw. On a failure it is frightened for 1 minute, and it repeats the saving throw at the end of each of its turns. A creature that succeeds is immune to your roar for 24 hours.' },
    { name: 'Mangle', kind: 'special', cost: '1 affinity point', text: 'When you hit with a claw attack, the target makes a Strength saving throw. On a failure it is knocked prone.' },
    { name: 'Mighty Bash', kind: 'special', cost: '1 affinity point', text: 'When you hit with a claw attack, the target makes a Constitution saving throw. On a failure it is stunned until the end of your next turn.' },
    { name: 'Pack Defender', kind: 'reaction', cost: '2 affinity points', text: 'When an ally is the target of a melee weapon attack, move up to 20 feet towards that ally. The attack against them has disadvantage, and opportunity attacks against you while you move have disadvantage.' },
  ],
};

export const druid: ClassDef = {
  id: 'druid', name: 'Druid', page: 45, hitDie: 8, maxLevel: 20,
  blurb: 'A guardian of nature who casts spells and takes the shape of animals.',
  playstyle: 'You can do a little of everything. Balance and Restoration druids mostly cast spells. Feral and Guardian druids mostly fight as a cat or a bear.',
  quick: ['wis', 'con', 'dex', 'int', 'cha', 'str'],
  saves: ['int', 'wis'], armor: ['Light armour', 'Medium armour'], weapons: ['Simple weapons'], tools: ['Herbalism kit'],
  skills: { choose: 2, from: ['arcana', 'animal', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'] },
  requires: { all: { wis: 13 }, text: 'Wisdom 13' },
  multiProfs: ['Light armour', 'The Nature skill'],
  equipment: ['A quarterstaff, or any simple weapon', 'A dagger, or any simple weapon', 'Leather armour, an explorer’s pack and a druidic focus'],
  kit: ['quarterstaff', 'dagger', 'leather', 'explorers-pack', 'druidic-focus'],
  subclassLevel: 2, subclassWord: 'Druid path', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'wis', progress: 'full', list: 'druid', page: 47,
    cantrips: steps({ 1: 2, 4: 3, 10: 4 }),
    prepared: (c) => Math.max(1, c.mod.wis + c.level), preparedText: 'your Wisdom modifier plus your druid level',
    slots: fullSlots,
    style: 'You prepare a list of spells after each long rest. You may choose any spells from the druid list that your spell slots are high enough to cast.',
  },
  resources: [{
    id: 'affinity', name: 'Affinity points', reset: 'short',
    text: 'Points that power your animal-form abilities, such as Renewal and Displacer Beast. You get them all back after a short or long rest.',
    max: (c) => steps({ 2: 1, 5: 2, 8: 3, 11: 4, 16: 5 })(c.level),
  }],
  columns: [{
    name: 'Animal forms', text: 'The shapes you can take with Shapeshifting.',
    value: step({ 1: 'None', 2: 'Cat, bear', 4: 'Cat, bear, travel', 6: 'Cat, bear, travel, aquatic', 8: 'Cat, bear, travel, aquatic, flight' }, 'None'),
  }],
  choices: [],
  features: [
    f(1, 47, 'Druidic', 'passive', 'You know the secret language of druids. You can speak, read and write it.', { fx: { languages: ['Druidic'] } }),
    f(1, 47, 'Spellcasting', 'passive', 'You cast druid spells with Wisdom. Your cantrips are free to cast. Other spells use a spell slot, and you get your slots back after a long rest. You can cast a prepared spell as a ritual if it has the ritual tag.'),
    f(2, 47, 'Shapeshifting', 'bonus', 'You turn into an animal, as often as you like. You begin with a cat and a bear. You learn a travel form at level 4, an aquatic form at level 6 and a flight form at level 8. You keep your own hit points, saving throws and skills. You cannot cast spells or speak in animal form, but a spell you are already concentrating on continues. You return to normal as a bonus action, or if you fall unconscious.'),
    f(2, 48, 'Displacer Beast', 'action', 'You teleport up to 30 feet to an empty space that you can see. You also take an animal form as part of the same action.', { cost: '1 affinity point' }),
    f(2, 48, 'Renewal', 'bonus', 'While in animal form, you regain 1d6 plus your Wisdom modifier hit points. Add another 1d6 for each extra affinity point you spend.', { cost: '1 or more affinity points' }),
    f(2, 48, 'Stampeding Roar', 'action', 'While in animal form, you roar. You and each ally within 60 feet who can hear you gain 10 feet of speed until the end of their next turn.', { cost: '1 affinity point' }),
    f(18, 48, 'Timeless Body', 'passive', 'You age slowly. Your body ages only 1 year for every 10 years that pass.'),
    f(20, 48, 'Soul of the Forest', 'special', 'You can spend 10 minutes in unspoiled nature to open a gateway to the Emerald Dream. It lasts for 24 hours, and you cannot open another for 7 days. You also have advantage on ability checks to communicate with beasts and plants.'),
  ],
  subclasses: [
    {
      id: 'balance', name: 'Balance', page: 48,
      blurb: 'Draws on the moon, the sun and the stars to cast powerful spells.',
      spells: { 3: ['enhance ability', 'moonbeam'], 5: ['plant growth', 'starsurge'], 7: ['confusion', 'grasping vine'], 9: ['commune with nature', 'wrath of nature'] },
      features: [
        f(2, 48, 'Innervate', 'special', 'During a short rest, you recover some used spell slots. Their levels can add up to half your druid level, rounded up. You cannot recover slots of level 6 or higher this way.', { uses: { max: 1, reset: 'long' } }),
        f(6, 48, 'Moonkin Shapeshift', 'bonus', 'You can take the shape of a moonkin, a large owl-like beast. You count as wearing no armour, but you add your Wisdom modifier to your Armour Class (AC). You can still cast spells in this form. A creature that succeeds on its saving throw against your damaging cantrip still takes half the damage.'),
        f(10, 49, 'Astral Influence', 'passive', 'You have resistance to radiant damage, which means you take half. When you deal damage with a spell in moonkin form, you can spend 1 affinity point to reroll a number of damage dice equal to your Wisdom modifier. You choose which rolls to use.', { fx: { resist: ['Radiant'] } }),
        f(14, 49, 'Fury of Elune', 'reaction', 'When a melee attack hits you, the attacker takes radiant damage equal to your druid level. It also makes a Strength saving throw. On a failure it is pushed up to 20 feet away from you.'),
      ],
    },
    {
      id: 'feral', name: 'Feral', page: 49,
      blurb: 'Hunts in cat form with speed, stealth and sharp claws.',
      casting: { progress: 'half', cantrips: formCantrips, slots: formCaster }, resources: [formPoints], choices: [feralChoice],
      features: [
        f(2, 49, 'Feral Affinity', 'passive', 'You trade some spell power for more affinity points. Your saving throw proficiency in Intelligence changes to Dexterity. You also learn a feral affinity of your choice.', { fx: { saves: ['dex'], dropSaves: ['int'] } }),
        f(2, 49, 'Apex Predator', 'passive', 'You have advantage on initiative rolls. You also have advantage on Dexterity (Stealth) checks in dim light or darkness.', { fx: { adv: ['Advantage on initiative rolls'] } }),
        f(6, 49, 'Razor Claws', 'passive', 'You make one extra bite or claw attack when you take the Attack action. Once each turn, you add your proficiency bonus to the damage of one cat-form attack. Your cat-form attacks count as magical.', { fx: { attacks: 2 } }),
        f(10, 50, 'Prowl', 'action', 'In dim light or darkness, you turn invisible. This ends when you attack, cast a spell or enter bright light.'),
        f(14, 50, 'King of the Jungle', 'action', 'For 1 minute you become a greater hunter. You gain the benefits of the barkskin spell, and your melee weapon attacks are critical hits on a roll of 19 or 20. When another creature hits an enemy within 5 feet of you, you can use your reaction to attack that enemy.', { cost: '3 affinity points' }),
      ],
    },
    {
      id: 'guardian', name: 'Guardian', page: 50,
      blurb: 'Fights as a great bear and stands between danger and friends.',
      casting: { progress: 'half', cantrips: formCantrips, slots: formCaster }, resources: [formPoints], choices: [guardianChoice],
      features: [
        f(2, 50, 'Guardian Affinity', 'passive', 'You trade some spell power for more affinity points. Your saving throw proficiency in Intelligence changes to Constitution. You also learn a guardian affinity of your choice.', { fx: { saves: ['con'], dropSaves: ['int'] } }),
        f(2, 50, 'Blood Frenzy', 'bonus', 'You enter a frenzy for 1 minute and take bear form if you are not in it already. While in the frenzy you take half damage from bludgeoning, piercing and slashing attacks. It ends early if you fall unconscious, or if a turn passes in which you did not attack an enemy or take damage.', { uses: { max: (c) => steps({ 2: 2, 7: 3, 15: 4 })(c.level), reset: 'long' } }),
        f(6, 50, 'Mark of Ursol', 'action', 'While in bear form, you make yourself larger, as the enlarge option of the enlarge/reduce spell. You need no spell components.', { cost: '2 affinity points' }),
        f(10, 50, 'Pulverize', 'passive', 'Your bear bite now deals 2d8 piercing damage and your claws deal 3d6 slashing damage. Once each round, you add your proficiency bonus to the damage of one bear-form attack.'),
        f(14, 51, 'Guardian of Ursoc', 'passive', 'While you are in bear form, enemies within 5 feet of you have disadvantage when they attack anyone except you or another character with this feature. This does not affect enemies that cannot see or hear you, or that cannot be frightened.'),
      ],
    },
    {
      id: 'restoration', name: 'Restoration', page: 51,
      blurb: 'Heals with the slow, strong magic of growing things.',
      spells: { 3: ['barkskin', 'lesser restoration'], 5: ['mass healing word', 'revivify'], 7: ['aura of life', 'guardian of nature'], 9: ['greater restoration', 'raise dead'] },
      features: [
        f(2, 51, 'Rejuvenation', 'bonus', 'You have a pool of healing dice (d6). The number of dice equals your druid level. Choose a creature that you can see within 120 feet and spend up to half your druid level in dice. The creature regains the total as hit points, and gains 1 temporary hit point for each die.', { uses: { max: (c) => c.level, reset: 'long', pool: true } }),
        f(6, 51, 'Ironbark', 'reaction', 'When you or a creature within 30 feet takes acid, cold, fire, lightning or thunder damage, that creature takes half of that damage.'),
        f(10, 51, 'Tranquility', 'action', 'You share out healing equal to five times your druid level among creatures within 30 feet. This cannot raise a creature above half of its maximum hit points.', { uses: { max: 1, reset: 'long' } }),
        f(14, 51, 'Tree of Life', 'action', 'You become a great treant for 1 minute and double in size. When you cast a healing spell on a creature, another creature of your choice within 30 feet of it regains half that amount.', { uses: { max: 1, reset: 'long' } }),
      ],
    },
  ],
};
