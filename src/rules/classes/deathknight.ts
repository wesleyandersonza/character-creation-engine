import type { ClassDef } from '../types';
import { f, halfSlots, step, steps } from '../helpers';

const day = { max: 1, reset: 'long' as const }, rest = { max: 1, reset: 'short' as const };
const more = '1 or more runic power';

export const deathknight: ClassDef = {
  id: 'deathknight', name: 'Death Knight', page: 132, hitDie: 10, maxLevel: 20, prestige: true,
  blurb: 'A warrior between life and death who fights with rune weapons.',
  playstyle: 'You wear heavy armour and strike with runic power. You can drain life, freeze enemies or lead the dead. This is a hero class, so ask your GM first.',
  quick: ['str', 'cha', 'con', 'dex', 'wis', 'int'],
  saves: ['str', 'con'], armor: ['All armour'], weapons: ['Simple weapons', 'Martial weapons'], tools: [],
  skills: { choose: 2, from: ['athletics', 'deception', 'intimidation', 'investigation', 'perception', 'stealth'] },
  requires: { all: { str: 13, cha: 13 }, text: 'Strength 13 and Charisma 13' },
  multiProfs: ['Light armour', 'Medium armour', 'Simple weapons', 'Martial weapons'],
  equipment: ['A martial weapon, or two shortswords', 'Five javelins, or a simple weapon', 'Scale mail, or chain mail', 'A dungeoneer’s pack, or an explorer’s pack', 'A small object from your past life'],
  kit: ['greatsword', 'javelin', 'chain-mail', 'explorers-pack'],
  subclassLevel: 3, subclassWord: 'Malignant presence', asi: [4, 8, 12, 16, 19],
  casting: {
    ability: 'cha', progress: 'half', list: 'deathknight', page: 134, slots: halfSlots,
    known: steps({ 2: 2, 3: 3, 5: 4, 7: 5, 9: 6, 11: 7, 13: 8, 15: 9, 17: 10, 19: 11 }),
    style: 'You know a fixed number of spells and can cast any of them. At each new level, you may exchange one spell for another.',
  },
  resources: [{ id: 'runic', name: 'Runic power', reset: 'long', text: 'Dice that pay for your strikes. You gain 1 when you hit with a death knight cantrip.', max: (c) => 1 + c.prof }],
  columns: [{ name: 'Runic die', text: 'Roll this die for each point of runic power that you spend.', value: step({ 1: '1d4', 5: '1d6', 9: '1d8', 13: '1d10', 17: '1d12' }, '') }],
  choices: [
    {
      id: 'dk-style', name: 'Fighting style', noun: 'fighting style', page: 134, count: steps({ 2: 1 }), help: 'Choose the way you like to fight. The benefit is always on.',
      options: [
        { name: 'Defense', text: 'You gain +1 Armour Class while you wear armour.' },
        { name: 'Grave Warden', text: 'You know the cantrips Shadow Bolt and Blade Ward.', fx: { spells: ['Shadow Bolt', 'Blade Ward'] } },
        { name: 'Great Weapon Fighting', text: 'With a weapon in both hands, you can attack without your proficiency bonus. If you hit, you add twice that bonus to the damage.' },
        { name: 'Two-Weapon Fighting', text: 'When you fight with a weapon in each hand, you add your ability modifier to the damage of the second attack.' },
        { name: 'Versatile Weapon Fighting', text: 'You gain +1 to attack and damage rolls when a versatile weapon is your only weapon.' },
        { name: 'Protection', kind: 'reaction', text: 'When someone within 10 feet is attacked, the attack has disadvantage.' },
      ],
    },
    {
      id: 'runes', name: 'Weapon rune', noun: 'rune', page: 139, count: steps({ 6: 1, 17: 2 }), help: 'Choose the rune on your weapon. You can change it after each long rest.',
      options: [
        { name: 'Cinderglacier', text: 'Your spells deal more damage equal to your Charisma modifier.' },
        { name: 'Fallen Crusader', text: 'After a critical hit or a kill, you roll a runic die, regain twice the result and gain 1 runic power.' },
        { name: 'Lichsworn', text: 'You gain +2 to spell attacks and to your spell save DC.', fx: { dc: 2 } },
        { name: 'Spellwarding', text: 'You add your Charisma modifier to saving throws.', fx: { allSaves: (c) => Math.max(0, c.mod.cha) } },
        { name: 'Swordbreaking', text: 'You gain +1 Armour Class.', fx: { ac: 1 } },
        { name: 'Wraithwalk', text: 'You are 10 feet faster and add your Charisma modifier to initiative.', fx: { speed: 10, init: (c) => Math.max(1, c.mod.cha) } },
        { name: 'Razorice', text: 'Your rune weapon has +1 to attack and damage rolls. Set this bonus on the weapon in the Gear tab.' },
        { name: 'Stoneskin Gargoyle', text: 'You have 1 more hit point for each level. After a short rest, you gain temporary hit points equal to your level.', fx: { hpPerLevel: 1 } },
        { name: 'Necromancy', text: 'You have more mana equal to your proficiency bonus.' },
        { name: 'Nerubian Carapace', text: 'An enemy that hits you in melee takes necrotic damage equal to your Charisma modifier.' },
      ],
    },
  ],
  features: [
    f(1, 134, 'Dark Rebirth', 'passive', 'You are both a humanoid and an undead. Four hours of quiet rest are enough for you. You have advantage against effects that turn undead. You can see in the dark.', { fx: { senses: ['Darkvision 60 ft'] } }),
    f(1, 134, 'Rune Weapons', 'special', 'In 1 hour, you bind one two-handed weapon or two one-handed weapons to you. Nobody can take them from your hands. A bonus action calls them back.'),
    f(1, 134, 'Death Coil', 'action', 'You send death magic at a creature within 120 feet. An undead regains the result of your runic dice. For others, make a spell attack to deal the result plus your Charisma modifier.', { cost: more }),
    f(1, 134, 'Runic Strike', 'special', 'You add runic dice to a weapon attack as necrotic damage. If you miss, you keep the dice.', { cost: more }),
    f(3, 135, 'Undead Constitution', 'passive', 'You are immune to disease and cannot be poisoned. You take half damage from poison.', { fx: { resist: ['Poison'] } }),
    f(5, 135, 'Horn of Winter', 'special', 'When you roll initiative, you regain runic power equal to your proficiency bonus. Friends within 60 feet gain a d4. They can add it to a failed attack or save in the next 10 minutes. From level 18, you can use the horn in every fight.', { uses: day }),
    f(6, 135, 'On a Pale Horse', 'special', 'You call an undead horse with a ritual. From level 13, it can be a flying steed.', { fx: { spells: ['Find Steed'] } }),
    f(10, 135, 'Will of the Grave', 'passive', 'Nothing can charm or frighten you while you are awake. You grow older very slowly.'),
    f(14, 135, 'Unholy Aura', 'passive', 'Friends within 30 feet add your proficiency bonus to initiative.'),
    f(20, 135, 'Master of Death', 'passive', 'You gain 1 runic power at the start of each turn. If you die, you return after 24 hours while your weapons exist.'),
  ],
  subclasses: [
    {
      id: 'blood', name: 'Blood', page: 136, blurb: 'Drinks the life of enemies and protects others.',
      features: [
        f(3, 136, 'Red Thirst', 'passive', 'Your Runic Strike taunts its target until the end of your next turn. You know the cantrip Heart Strike and the spell Death Grip. Targets have disadvantage against your Death Grip and are taunted.', { fx: { spells: ['Heart Strike', 'Death Grip'] } }),
        f(3, 136, 'Death Strike', 'passive', 'Your Runic Strike heals you. You regain the result of the runic dice plus your Charisma modifier.'),
        f(5, 136, 'Blood Shield', 'passive', 'Healing above your maximum becomes temporary hit points for 1 minute. You can have up to half of your maximum hit points.'),
        f(7, 136, 'Dancing Rune Weapon', 'bonus', 'A copy of your weapon fights beside you for as many rounds as your proficiency bonus. Each turn, it helps you to dodge and protect friends, or it gives you one more attack.', { uses: day }),
        f(9, 136, 'Purgatory', 'special', 'When you would drop to 0 hit points, you keep 1. You also gain temporary hit points equal to twice your level.', { uses: day }),
        f(11, 136, 'Blood Boil', 'action', 'Enemies within 20 feet suffer Blood Plague and take your runic dice as fire damage. They take it again each time their save fails.', { cost: more, uses: rest }),
        f(15, 136, 'Vampiric Blood', 'passive', 'Each effect that heals you gives twice your Charisma modifier more.'),
      ],
    },
    {
      id: 'frost', name: 'Frost', page: 136, blurb: 'Freezes and breaks enemies with cold strikes.',
      choices: [{
        id: 'executioner', name: 'Frigid Executioner', noun: 'way of fighting', page: 136, count: steps({ 3: 1 }), help: 'Choose how you fight. You also know the cantrip Frost Strike.',
        options: [
          { name: 'Killing Machine', text: 'You can attack with a second weapon when your cantrip includes a melee attack. When your attack misses, you can add the runic dice to your off-hand attack.', fx: { spells: ['Frost Strike'] } },
          { name: 'Might of the Frozen Wastes', text: 'Your two-handed weapons add your Charisma modifier to damage. Your Runic Strike has advantage.', fx: { spells: ['Frost Strike'] } },
        ],
      }],
      features: [
        f(3, 136, 'Obliterate', 'passive', 'Your Runic Strike deals cold damage. If you miss, the target still takes half of the runic dice.'),
        f(5, 137, 'Inexorable Assault', 'special', 'When you spend all of your runic power on one Runic Strike, you attack once more this round.'),
        f(7, 137, 'Pillar of Frost', 'special', 'For as many rounds as your proficiency bonus, your cold dice show their highest number and you can repeat one missed attack each turn.', { uses: day }),
        f(9, 137, 'Icebound Fortitude', 'reaction', 'You add a runic die to your Armour Class for the round and take half damage from the attack.', { cost: '1 runic power', uses: rest }),
        f(11, 137, 'Frost Scythe', 'special', 'Your runic dice also hurt a second enemy in your reach, if the attack roll would hit it.'),
        f(15, 137, 'Breath of Sindragosa', 'action', 'Ice fills a 15-foot cone. Creatures make a Dexterity save against a runic die plus your level. A success halves it. You can continue on later turns for 1 runic power each.', { cost: '1 runic power', uses: rest }),
      ],
    },
    {
      id: 'unholy', name: 'Unholy', page: 137, blurb: 'Spreads disease and commands the dead.',
      features: [
        f(3, 137, 'Plaguebringer', 'passive', 'You know the cantrip Scourge Strike. The book also gives you “Decompose”, but does not describe it, so ask your GM. A target with one of your diseases takes one more runic die of damage from your strikes.', { fx: { spells: ['Scourge Strike'] } }),
        f(3, 138, 'All Will Serve', 'special', 'After a rest, or for your best spell slot, you raise a ghoul. It obeys you and acts after you. A bonus action gives it an order. It grows stronger with you.'),
        f(3, 138, 'Festering Strike', 'special', 'Your Runic Strike gives a disease for up to 1 minute. At the end of each turn, the target makes a save or takes a runic die plus your Charisma modifier. Blood Plague stops healing and taunts (Constitution). Crypt Blight disturbs concentration (Wisdom). Frost Fever slows and stops reactions (Dexterity).'),
        f(5, 138, 'Outbreak', 'reaction', 'When a sick creature dies, its disease moves to another creature within 30 feet.'),
        f(7, 138, 'Dark Transformation', 'bonus', 'Until the end of your next turn, your ghoul attacks at once, attacks twice and adds your runic die to its damage.', { uses: day }),
        f(9, 138, 'Death Pact', 'reaction', 'Your ghoul dies in your place. You gain temporary hit points equal to twice your level until the end of your next turn.'),
        f(11, 138, 'Bursting Sores', 'special', 'You end a disease to hurt all enemies within 15 feet of the target. They take as many runic dice as your proficiency bonus.'),
        f(15, 138, 'Summon Gargoyle', 'bonus', 'A gargoyle fights for you until the end of your next turn. Each further round costs 1 runic power.', { cost: '1 runic power', uses: day }),
      ],
    },
  ],
};
