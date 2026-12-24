import type { ClassDef, Option } from '../types';
import { f, step, steps } from '../helpers';

const mark = step({ 1: '1d4', 7: '1d6', 12: '1d8', 17: '1d10' }, '1d4');
const one = '1 focus die';

/** Traps and bombs. Survival hunters prepare them, and other hunters can learn one. */
const GEAR: Option[] = [
  { name: 'Explosive Trap', kind: 'bonus', text: 'Creatures within 15 feet make a Dexterity save against fire damage. Creatures next to the trap have disadvantage, also take thunder damage, and fly back 15 feet if they fail. A success halves the damage.' },
  { name: 'Freezing Trap', kind: 'bonus', text: 'The creature makes a Constitution save against cold damage. If it fails, it is petrified for 1 minute or until it takes damage. It repeats the save at the end of each of its turns.' },
  { name: 'Tar Trap', kind: 'bonus', text: 'The creature makes a Dexterity save against acid damage. Tar covers the ground within 10 feet for 1 minute. The tar is difficult terrain, and creatures in it must pass a Dexterity save or fall prone.' },
  { name: 'Steel Trap', kind: 'bonus', text: 'The creature makes a Dexterity save against bludgeoning or piercing damage. If it fails, it is restrained for 1 minute. It can use an action to try to get free with Athletics or Acrobatics.' },
  { name: 'Flash Bomb', kind: 'special', text: 'Creatures make a Constitution save against radiant damage. Those who fail are blinded until the end of their next turn.' },
  { name: 'Icy Bomb', kind: 'special', text: 'Creatures make a Dexterity save against cold or piercing damage. Those who fail also fall prone.' },
  { name: 'Virulent Bomb', kind: 'special', text: 'Creatures make a Constitution save against poison damage. A poison cloud stays for 1 minute. Enemies who enter it or end their turn in it repeat the save, and are poisoned if they fail.' },
  { name: 'Wildfire Bomb', kind: 'special', text: 'Creatures make a Dexterity save against fire damage plus your Wisdom modifier. Those who fail burn, and take the damage again at the start of their turn.' },
  { name: 'Pheromone Bomb', kind: 'special', text: 'Creatures make a Wisdom save against psychic damage. Attacks against those who fail have advantage until the end of your next turn.' },
];
const BM = ['beast-master'], MM = ['marksman'], SV = ['survival'];

export const hunter: ClassDef = {
  id: 'hunter', name: 'Hunter', page: 57, hitDie: 10, maxLevel: 20,
  blurb: 'A tracker of the wild who marks one enemy and hunts it down.',
  playstyle: 'You mark a target, then attack it from far away or up close. Many hunters fight beside a tame beast. Focus dice pay for your special attacks.',
  quick: ['dex', 'wis', 'con', 'str', 'int', 'cha'],
  saves: ['str', 'dex'], armor: ['Light armour', 'Medium armour'], weapons: ['Simple weapons', 'Martial weapons', 'Firearms'], tools: [],
  skills: { choose: 3, from: ['animal', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] },
  requires: { any: { dex: 13, str: 13 }, text: 'Dexterity 13 or Strength 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Simple weapons', 'Martial weapons', 'One skill from the hunter list'],
  equipment: ['Scale mail, or leather armour', 'Two shortswords, or two simple melee weapons', 'A dungeoneer’s pack, or an explorer’s pack', 'A longbow and 20 arrows, or a musket and 20 bullets'],
  kit: ['longbow', 'shortsword', 'shortsword', 'leather', 'arrows', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Hunter archetype', asi: [4, 8, 12, 16, 19],
  resources: [{
    id: 'focus', name: 'Focus dice', reset: 'short',
    text: 'Dice that pay for your focus techniques. Each die has the same size as your Hunter’s Mark die. You also get 1 back when you score a critical hit with a weapon, or when you defeat a dangerous enemy with an attack that used no focus.',
    max: (c) => steps({ 2: 2, 3: 3, 5: 4, 7: 5, 9: 6, 11: 7, 13: 8, 15: 9, 17: 10 })(c.level),
  }],
  columns: [{ name: 'Hunter’s Mark and focus die', text: 'Roll this die for the extra damage against your marked target, and for each focus die that you spend.', value: mark }],
  choices: [
    {
      id: 'hunter-style', name: 'Fighting style', noun: 'fighting style', page: 58, count: steps({ 2: 1 }),
      help: 'Choose the way you like to fight. The benefit is always on.',
      options: [
        { name: 'Archery', text: 'You gain +2 to attack rolls with bows.' },
        { name: 'Close Quarters Shooter', text: 'With a shortbow, light crossbow or pistol, nearby enemies do not give you disadvantage. You can make opportunity attacks with these weapons. Cover helps your targets less within 30 feet.' },
        { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
        { name: 'Great Weapon Fighting', text: 'With a two-handed or versatile weapon, you can attack without your proficiency bonus. If you hit, you add twice that bonus to the damage.' },
        { name: 'Munitions', text: 'You ignore the loading property. When a damage die of a loading weapon shows 3 or less, count it as 4.' },
        { name: 'Sentinel Fighting', text: 'With a reach weapon, you can make an opportunity attack when an enemy comes within your reach, or moves 5 feet or more inside it.' },
      ],
    },
    {
      id: 'focus-attacks', name: 'Focus techniques', noun: 'focus technique', page: 64, count: steps({ 2: 1, 4: 2, 6: 3, 10: 4, 14: 5, 18: 6 }),
      help: 'Choose techniques that you pay for with focus dice. Say that you use one before you roll. You can use only one on each attack. Your archetype gives you one more.',
      options: [
        { name: 'Aimed Shot', only: MM, minLevel: 6, kind: 'bonus', cost: one, text: 'You take aim. Your next ranged weapon attack this turn has advantage. If it hits, add the focus die to the damage twice.' },
        { name: 'Carve', only: SV, minLevel: 6, kind: 'action', cost: one, text: 'You attack up to three targets within your reach. Roll damage once, add the focus die, and use it for every target that you hit.' },
        { name: 'Chimera Shot', only: MM, minLevel: 6, kind: 'special', cost: one, text: 'One of your ranged attacks hits two targets within 10 feet of each other. Use one attack roll for both. One takes poison damage and the other takes cold damage. Add the focus die to one of them.' },
        { name: 'Beast Cleave', only: BM, minLevel: 6, kind: 'special', cost: '1 or more focus dice', text: 'Your pet uses its action to strike every enemy next to it. They make a Dexterity save against its normal damage plus your focus dice. You can spend as many dice as your proficiency bonus.' },
        { name: 'Concussive Shot / Wing Clip', only: ['marksman', 'survival'], kind: 'special', cost: one, text: 'On a hit, the target makes a Constitution save. Its speed is 0 until the end of its next turn, or half if it succeeds.' },
        { name: 'Disengage', only: ['beast-master', 'marksman'], kind: 'reaction', cost: one, text: 'When an enemy ends its move next to you, you jump up to 20 feet away in a straight line. Opportunity attacks against you have disadvantage.' },
        { name: 'Harpoon', only: SV, kind: 'bonus', cost: one, text: 'You pull yourself next to an enemy within 30 feet. On your first turn in a fight this is free, and your first attack has advantage.' },
        { name: 'Trap Dabbling', only: ['beast-master', 'marksman'], text: 'You learn one trap from the survival gear list. You can use it twice between long rests. You can choose another trap after each long rest.' },
        { name: 'Intimidate', only: BM, kind: 'special', cost: one, text: 'When your pet attacks, add the focus die to its damage. The target makes a Wisdom save, or it is frightened of your pet until the end of the pet’s next turn.' },
        { name: 'Serpent Sting', only: SV, kind: 'special', cost: one, text: 'On a hit, add the focus die as poison damage. The target is poisoned until the end of its next turn.' },
        { name: 'Misdirect', kind: 'special', cost: one, text: 'Add the focus die to the attack roll. If you hit, a friend within 30 feet of the target taunts it until the end of your next turn.' },
        { name: 'Kill Shot', minLevel: 10, kind: 'action', cost: '1 or more focus dice', text: 'You make one weapon attack and add all the dice that you spend to the damage. You can spend as many as your proficiency bonus. If the target dies, you get 2 focus dice back.' },
        { name: 'Expose Weakness', minLevel: 6, kind: 'bonus', cost: one, text: 'When you mark an enemy, all friends also gain the benefits of your Hunter’s Mark until the start of your next turn. You can do this once a minute.' },
        { name: 'Chakrams', only: SV, minLevel: 6, kind: 'action', cost: one, text: 'You throw a melee weapon at a target within 30 feet and add the focus die to the damage. Everyone in a 10-foot wide line on the way makes a Dexterity save or takes the normal weapon damage.' },
        { name: 'Murder of Crows', only: BM, minLevel: 6, kind: 'action', cost: one, text: 'Birds attack a target within 60 feet for 1 minute. They deal damage equal to your focus die plus your Wisdom modifier now, and at the start of each of your turns. You must concentrate on them.' },
        { name: 'Primal Magic', text: 'You can cast a few spells: Mend Pet and Flare. From level 3 you add Feign Death on yourself, Cause Fear on beasts, and Tracking. From level 5 you add Animal Messenger and Pass without Trace. You can cast as many each day as your Wisdom modifier. Each further spell costs 1 focus die.', fx: { spells: ['Mend Pet', 'Flare'] } },
        { name: 'Binding Shot', minLevel: 4, kind: 'special', cost: one, text: 'In place of one attack, you shoot at a point within 30 feet. A creature that tries to leave the 10-foot circle makes a Strength save. The focus die makes the save harder. On a failure its speed is 0 for the round.' },
        { name: 'Tranquilizing Shot', minLevel: 6, kind: 'special', text: 'One of your attacks deals no damage. If it hits, it works like a level 3 Dispel Magic, and the target loses mana equal to one roll of your focus die.' },
      ],
    },
    {
      id: 'aspects', name: 'Animal aspects', noun: 'aspect', page: 59, count: steps({ 4: 1, 8: 2, 12: 3 }),
      help: 'Choose the animals that you can imitate. Only one aspect is active at a time. A bonus action changes to another one.',
      options: [
        { name: 'Aspect of the Chameleon', kind: 'bonus', text: 'You can take the Hide action as a bonus action. You can hide even when little covers you.' },
        { name: 'Aspect of the Cheetah', kind: 'bonus', text: 'Your speed is 5 feet higher. You can take the Dash action as a bonus action.' },
        { name: 'Aspect of the Fox', kind: 'bonus', text: 'You can take the Disengage action as a bonus action. Difficult terrain that is not magical does not slow you down.' },
        { name: 'Aspect of the Monkey', kind: 'bonus', text: 'You can take the Dodge action as a bonus action. You can climb 15 feet.' },
        { name: 'Aspect of the Turtle', kind: 'reaction', text: 'When an attacker that you can see hits you, you take half of the damage.' },
        { name: 'Aspect of the Viper', text: 'When a critical hit or a kill gives you 1 focus die back, you get 2.' },
      ],
    },
  ],
  features: [
    f(1, 58, 'Hunter’s Mark', 'special', 'Once on your turn, you mark a creature that you can see within 120 feet. This needs no action and lasts 1 hour. Once each turn, a weapon hit from you or your pet deals extra damage to it. You have advantage on Perception and Survival checks to find it.'),
    f(1, 58, 'Thrill of the Hunt', 'passive', 'You have advantage on initiative. On your first turn in a fight, you have advantage on attacks against creatures that have not acted yet.', { fx: { adv: ['Advantage on initiative'] } }),
    f(2, 58, 'Animal Empathy', 'action', 'You can share simple ideas with a beast. You understand its mood, its needs, and what would stop it from attacking.'),
    f(2, 58, 'Focus', 'special', 'You spend focus dice on focus techniques. When a technique asks for a saving throw, the number to reach is 8 plus your proficiency bonus plus your Wisdom modifier.'),
    f(3, 58, 'Tame Beast', 'special', 'You can tame a beast that your GM allows. This takes hours or days. It becomes your pet, acts on your turn and follows your orders. It has two skills and one talent, and it gains a second talent at level 6. Its ability scores improve when yours do. From level 7 you can have two pets, but only one at your side.'),
    f(13, 59, 'Readiness', 'passive', 'You can use Bestial Wrath, Trueshot or Aspect of the Eagle twice before you need to rest.'),
    f(17, 59, 'Honed Senses', 'reaction', 'When your marked target attacks you or forces you to make a saving throw, you attack it first with a weapon. If you hit, you have advantage on the save, or it has disadvantage on its attack.', { cost: one }),
    f(20, 59, 'Aspect of the Wild', 'special', 'Once on each of your turns, you add your Wisdom modifier to the attack roll and the damage of one attack by you or your pet. You can decide after you see the roll.'),
  ],
  subclasses: [
    {
      id: 'beast-master', name: 'Beast Master', page: 60,
      blurb: 'Shares a deep bond with a powerful animal companion.',
      choices: [{
        id: 'dire-beast', name: 'Dire Beast', noun: 'pet family', page: 61, count: steps({ 11: 1 }),
        help: 'Choose the family of your pet. It also decides what Command Pet does at level 15.',
        options: [
          { name: 'Cunning', text: 'You and your pet are 10 feet faster. Command Pet: a friend within 30 feet of your pet repeats a save against a harmful effect and adds your focus die. If it succeeds, the friend can use a reaction to attack or to move safely.', fx: { speed: 10 } },
          { name: 'Ferocity', text: 'When your pet deals damage, it regains hit points equal to your Wisdom modifier. Command Pet: until your next turn, friends within 60 feet of your pet add your focus die to their attack or damage rolls.' },
          { name: 'Tenacity', text: 'You and your pet are proficient in one more saving throw. Command Pet: your pet takes half of all damage and taunts all enemies within 15 feet until your next turn.' },
        ],
      }],
      features: [
        f(3, 60, 'Eyes of the Beast', 'passive', 'You are proficient in Animal Handling. If you already were, you add double your proficiency bonus. You can cast Beast Sense on your pet as a ritual.', { fx: { skills: ['animal'], spells: ['Beast Sense'] } }),
        f(3, 60, 'Animal Handler', 'bonus', 'You can Help your pet with a bonus action. Your pet has one more talent and adds your proficiency bonus to its damage.'),
        f(3, 65, 'Kill Command', 'special', 'You use this when you Help your pet. If its next attack hits, it adds your Wisdom modifier and the focus die to the damage.', { cost: one }),
        f(5, 60, 'Kindred Spirits', 'special', 'When you hit a creature on your turn, your pet can use its reaction to attack the same creature.'),
        f(7, 60, 'Bestial Wrath', 'special', 'Until the end of your next turn, your pet makes one more attack and takes half damage from ordinary weapons. Kill Command is free.', { uses: { max: (c) => (c.level >= 13 ? 2 : 1), reset: 'long' } }),
        f(9, 60, 'Spirit Bond', 'passive', 'Each time you spend a focus die, your pet regains 1 hit point plus your Wisdom modifier.'),
        f(15, 61, 'Command Pet', 'bonus', 'Your pet uses the great power of its family. Read your choice under Dire Beast.', { cost: one, uses: { max: 1, reset: 'long' } }),
      ],
    },
    {
      id: 'marksman', name: 'Marksman', page: 63,
      blurb: 'Hits distant targets with great accuracy, often without a pet.',
      choices: [{
        id: 'area-denial', name: 'Area Denial', noun: 'attack', page: 63, count: steps({ 11: 1 }),
        help: 'Choose one way to shoot at many enemies. They make a Dexterity save against your weapon damage plus 1 focus die. A success halves it.',
        options: [
          { name: 'Volley', kind: 'action', cost: '2 focus dice', text: 'Your shots rain on creatures within 10 feet of a point in your range.' },
          { name: 'Barrage', kind: 'action', cost: '2 focus dice', text: 'Your shots hit every creature in a 30-foot cone.' },
        ],
      }],
      features: [
        f(3, 63, 'Dead Eye', 'passive', 'You are proficient in Perception. If you already were, you add double your proficiency bonus. You know the cantrip Eyes of the Eagle.', { fx: { skills: ['perception'], spells: ['Eyes of the Eagle'] } }),
        f(3, 63, 'Lone Wolf', 'passive', 'These benefits work while you have no active pet. Your Hunter’s Mark die is one size larger. You add your Strength modifier to damage with bows, or your Intelligence modifier with loading weapons. When both dice of an attack with advantage would hit, you may add a focus die to the damage.'),
        f(3, 65, 'Steady Shot', 'reaction', 'When a ranged attack would miss, you add the focus die to the attack roll.', { cost: one }),
        f(5, 63, 'Double Tap', 'passive', 'You attack twice when you take the Attack action. This works while you have no active pet. From level 15 you attack three times.', { fx: { attacks: 2 } }),
        f(7, 63, 'Trueshot', 'bonus', 'For as many rounds as your proficiency bonus, your ranged attacks have advantage and you can reroll one of the dice. Your first focus technique each turn is free.', { uses: { max: (c) => (c.level >= 13 ? 2 : 1), reset: 'long' } }),
        f(9, 63, 'Exhilaration', 'action', 'You spend Hit Dice to regain hit points, as in a short rest. You can spend as many as your proficiency bonus. You can also do this in place of one attack.', { uses: { max: 1, reset: 'long' } }),
        f(15, 63, 'Rapid Fire', 'passive', 'Double Tap gives you two extra attacks in place of one.', { fx: { attacks: 3 } }),
      ],
    },
    {
      id: 'survival', name: 'Survival', page: 61,
      blurb: 'Fights up close with blades, traps and bombs.',
      choices: [{
        id: 'survival-gear', name: 'Survival gear', noun: 'trap or bomb', page: 62, count: steps({ 3: 2, 7: 3, 15: 4 }),
        help: 'Choose the traps and bombs that you prepared after your last long rest. You can use each one twice.',
        options: GEAR.map((o) => ({ ...o, uses: { max: 2, reset: 'long' as const } })),
      }],
      features: [
        f(3, 61, 'Born to be Wild', 'passive', 'You are proficient in Survival. If you already were, you add double your proficiency bonus. You can cast Pass without Trace once a day. All melee weapons count as finesse weapons for you. Weapons that already have finesse count as light.', { fx: { skills: ['survival'], spells: ['Pass without Trace'] } }),
        f(3, 61, 'Survivalist’s Cunning', 'special', 'You throw a bomb up to 30 feet in place of one attack. It affects creatures within 5 feet. You place a trap next to you with a bonus action. The damage is one d8 for each point of your proficiency bonus.'),
        f(3, 64, 'Mongoose Bite', 'special', 'Your first melee attack on your turn reaches 5 feet further and adds the focus die to the damage. Each Mongoose Bite adds one more die to the next one, up to your proficiency bonus.', { cost: one }),
        f(5, 61, 'Coordinated Assault', 'passive', 'You attack twice when you take the Attack action. You must hold a melee weapon, and your pet must be within 5 feet of the target.', { fx: { attacks: 2 } }),
        f(7, 61, 'Aspect of the Eagle', 'special', 'Until the end of your next turn, your speed is 15 feet higher and Mongoose Bite reaches 25 feet further on every attack. Melee attacks on enemies that are not next to you have advantage.', { uses: { max: (c) => (c.level >= 13 ? 2 : 1), reset: 'long' } }),
        f(9, 61, 'Natural Mending', 'passive', 'When you spend a focus die, you gain temporary hit points equal to the roll plus your Wisdom modifier.'),
        f(11, 61, 'Guerrilla Tactics', 'passive', 'You throw bombs up to 60 feet, and they affect creatures within 10 feet. Your traps also react when an enemy moves next to them.'),
        f(15, 62, 'Terms of Engagement', 'reaction', 'When an enemy sets off your trap, you attack it with a weapon. You can place traps up to 30 feet away.'),
      ],
    },
  ],
};
