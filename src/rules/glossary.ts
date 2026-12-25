/**
 * The explanations behind the "?" button. Each entry says what the thing is and
 * how to use it on the sheet. Words that a new player may not know are explained here.
 */
import { PRESET_TEXT } from './character';

export interface Term {
  title: string;
  /** What it means in the game. */
  what: string;
  /** What to do with it on this sheet. */
  how?: string;
  see?: string[];
}
const t = (title: string, what: string, how?: string, see?: string[]): Term => ({ title, what, how, see });

export const GLOSSARY: Record<string, Term> = {
  // The numbers at the top of the sheet
  hp: t('Hit points', 'Hit points show how much harm you can take. When you take damage, you lose hit points. At 0 hit points you fall unconscious.', 'Choose the hit point box to open the number pad. Enter the amount, then choose Damage or Heal.', ['temp-hp', 'death-saves', 'hit-dice']),
  'temp-hp': t('Temporary hit points', 'Temporary hit points are a shield in front of your real hit points. Damage removes them first. They do not add together: if you gain new ones, you keep the higher number.', 'Open the hit point box, enter the amount, then choose Temporary.', ['hp']),
  ac: t('Armour Class', 'Armour Class (AC) shows how hard you are to hit. An attacker rolls a d20 and adds a bonus. The attack hits if the total is equal to your Armour Class or higher.', 'The sheet works out the best Armour Class from what you wear. Change your armour in the Gear tab. For a magic item or a spell that protects you, use “Extra bonuses” in the same tab.', ['override']),
  initiative: t('Initiative', 'Initiative decides who acts first in a fight. Everyone rolls a d20 and adds their initiative bonus. The highest total goes first.', 'Choose the initiative box when your GM says “roll initiative”.'),
  speed: t('Speed', 'Speed is the number of feet that you can move on your turn. One square on a battle map is usually 5 feet.', 'You can divide your movement. For example, you can move, attack and then move again.', ['dash']),
  prof: t('Proficiency bonus', 'The proficiency bonus is a number that you add when you do something that you are trained in. It grows from +2 at level 1 to +6 at level 17.', 'The sheet adds it for you wherever a filled circle appears.', ['proficient']),
  proficient: t('Proficient', 'If you are proficient in something, you are trained in it. You add your proficiency bonus to the roll.', 'A filled circle means proficient. A double circle means that you add the bonus twice. An empty circle means that you add nothing.', ['prof']),
  'passive-perception': t('Passive Perception', 'Passive Perception shows what you notice without trying. Your GM compares it with hidden things, such as traps or creatures that sneak.', 'Tell your GM this number at the start of the game. You do not roll for it.'),
  'hit-dice': t('Hit Dice', 'Hit Dice let you heal when you rest. You have one for each level. The size of the die depends on your class.', 'Take a short rest and choose how many dice to spend. You regain the total plus your Constitution modifier for each die.', ['short-rest', 'long-rest']),
  'death-saves': t('Death saving throws', 'At 0 hit points you roll a d20 at the start of each of your turns. A result of 10 or higher is a success. Three successes mean that you are stable. Three failures mean that you die.', 'Choose “Roll death save” and the sheet marks the result. A 20 gives you 1 hit point. A 1 counts as two failures.', ['hp', 'stable']),
  stable: t('Stable', 'A stable creature has 0 hit points but is no longer dying. It is unconscious and does not make death saving throws.'),
  inspiration: t('Inspiration', 'Your GM can give you inspiration when you play your character well. You either have it or you do not.', 'Spend it to gain advantage on one attack roll, ability check or saving throw. Then turn the marker off.', ['advantage']),
  'hero-point': t('Hero Point', 'Some groups use Hero Points in place of inspiration. Your GM gives you one for a very brave action. You can hold only one.', 'Spend it to turn one attack roll, spell attack, saving throw or physical skill check into a success. You can also act next out of turn, or become stable after a failed death saving throw. Agree with your GM that you use this rule.', ['inspiration']),
  xp: t('Experience points', 'Experience points (XP) measure progress towards the next level. Many one-shot games do not use them.', 'Write the number here if your GM gives you experience points.'),
  level: t('Level', 'Your level shows how powerful your character is, from 1 to 20. A new level gives you more hit points and new features.', 'Your GM will tell you the level for a one-shot game. Choose “Change level” to move up or down.'),
  // Rolls
  d20: t('The d20', 'A d20 is a die with twenty sides. You roll it for almost everything: attacks, ability checks and saving throws. High is good.', 'Choose any button with a dice sign to roll. The die rolls over a small tray. Choose the tray if you do not want to wait. The app adds your bonus and shows how it worked out the total.'),
  dice: t('How to read dice', 'The letter “d” means die. The number after it is the number of sides. “2d6 + 3” means that you roll two six-sided dice, add them together and then add 3.', 'On the tray, the bright number on each die is the number that counts. You can also roll your own dice at the table.'),
  modifier: t('Ability modifier', 'The modifier is the bonus that comes from an ability score. A score of 10 or 11 gives +0. Every 2 points above that give 1 more.', 'You add the modifier to rolls. The sheet does this for you.'),
  check: t('Ability check', 'An ability check shows if you can do something difficult. Roll a d20 and add your ability modifier. You also add your proficiency bonus if a skill that you are proficient in applies.', 'Choose the ability or the skill to roll. Tell your GM the total.', ['dc']),
  dc: t('Difficulty Class', 'The Difficulty Class (DC) is the number that you must reach. An easy task is 10, a medium task is 15 and a hard task is 20.'),
  save: t('Saving throw', 'A saving throw shows if you avoid or resist danger, such as a trap, poison or a spell. Roll a d20 and add your saving throw bonus.', 'Your GM tells you which ability to use. Choose that saving throw to roll it.', ['dc']),
  advantage: t('Advantage and disadvantage', 'With advantage, you roll two d20s and use the higher one. With disadvantage, you roll two and use the lower one. If you have both, they cancel and you roll one die.', 'Roll as usual. Then choose “Advantage” or “Disadvantage” in the result box. The app rolls the second die and uses the correct one.'),
  critical: t('Critical hit', 'If the d20 shows a 20 on an attack, you hit, and you roll all the damage dice twice. If it shows a 1, you miss.', 'When you roll a 20 to hit, the result box offers “Critical damage”.'),
  attack: t('Attack', 'To attack, roll a d20 and add your attack bonus. You hit if the total is equal to the target’s Armour Class or higher. Then you roll damage.', 'Choose “To hit” first. If your GM says that you hit, choose “Damage”.', ['ac', 'critical']),
  damage: t('Damage', 'Damage is the number of hit points that the target loses. Each type of damage, such as fire or slashing, can work better or worse against some creatures.'),
  // Turn
  action: t('Action', 'You have one action on each of your turns. The most common actions are Attack, Cast a Spell, Dash, Disengage, Dodge, Help, Hide, Ready, Search and Use an Object.', undefined, ['bonus-action', 'reaction']),
  'bonus-action': t('Bonus action', 'A bonus action is a quick extra action. You can use one on your turn, but only if a feature or a spell gives you something to do with it.'),
  reaction: t('Reaction', 'A reaction is a quick answer to something that happens, even on another person’s turn. You have one between the start of one of your turns and the start of the next.', undefined, ['opportunity']),
  opportunity: t('Opportunity attack', 'When an enemy moves away from you and out of your reach, you can use your reaction to make one melee attack against it. Enemies can do the same to you.', undefined, ['disengage']),
  passive: t('Always on', 'You do not need to do anything to use this. It works all the time.'),
  special: t('Special timing', 'This feature has its own timing. The description tells you when you can use it.'),
  dash: t('Dash', 'You use your action to move again. This doubles how far you can move on this turn.'),
  disengage: t('Disengage', 'You use your action to move away safely. Enemies cannot make opportunity attacks against you on this turn.'),
  dodge: t('Dodge', 'You use your action to defend yourself. Until your next turn starts, attacks against you have disadvantage and you have advantage on Dexterity saving throws.'),
  help: t('Help', 'You use your action to help a friend. They have advantage on their next check for that task, or on their next attack against an enemy within 5 feet of you.'),
  hide: t('Hide', 'You use your action to make a Stealth check. If enemies do not notice you, you have advantage on your next attack.'),
  ready: t('Ready', 'You use your action to wait for something to happen. You choose the event and what you will do. When it happens, you use your reaction to do it.'),
  concentration: t('Concentration', 'Some spells last only while you concentrate. You can concentrate on one spell at a time. When you take damage, make a Constitution saving throw. The DC is 10 or half of the damage, whichever is higher. If you fail, the spell ends.', 'The sheet shows which spell you concentrate on. Choose “Roll to keep it” after you take damage.'),
  // Rest
  'short-rest': t('Short rest', 'A short rest is at least 1 hour of quiet time. You can spend Hit Dice to heal, and some features return.', 'Choose “Short rest” in the Play tab. The sheet restores the correct features.', ['hit-dice']),
  'long-rest': t('Long rest', 'A long rest is at least 8 hours, mostly sleep. You regain all hit points, spell slots and most features. You also regain half of your Hit Dice.', 'Choose “Long rest” in the Play tab.', ['hit-dice']),
  exhaustion: t('Exhaustion', 'Exhaustion has six levels. Level 1 gives disadvantage on ability checks. Level 2 halves your speed. Level 3 gives disadvantage on attacks and saves. Level 4 halves your hit point maximum. Level 5 reduces your speed to 0. Level 6 is death.', 'Use plus and minus to change the level. A long rest with food and water removes one level.'),
  bloodied: t('Bloodied', 'A creature is bloodied when it has fewer than half of its hit points. Your GM can use this word to show how badly an enemy is hurt.'),
  consequences: t('Roll with consequences', 'This is an optional rule for a very risky moment. Roll two d20s and use the one that is further from 10. The result is then very good or very bad.', 'Your GM tells you when to use it.'),
  // Magic
  spell: t('Spell', 'A spell is a magic effect. To cast one, you usually use an action and a spell slot. Cantrips do not use slots.', 'Choose a spell to read what it does. Then choose “Cast”.', ['slot', 'cantrip']),
  cantrip: t('Cantrip', 'A cantrip is a simple spell that you can cast as often as you like. It does not use a spell slot. Many cantrips become stronger at levels 5, 11 and 17.'),
  slot: t('Spell slot', 'A spell slot is the energy that you spend to cast a spell. Slots have levels. A spell needs a slot of its own level or higher. When a slot is used, it returns after a rest.', 'Each mark is one slot. Choose Use when you cast a spell and Restore if you made a mistake.', ['long-rest']),
  'spell-dc': t('Spell save DC', 'When your spell asks a creature to make a saving throw, this is the number that it must reach. It is 8 + your proficiency bonus + your spellcasting ability modifier.', 'Tell this number to your GM when you cast such a spell.'),
  'spell-attack': t('Spell attack bonus', 'Some spells need an attack roll. You add this number to the d20. It is your proficiency bonus + your spellcasting ability modifier.', 'Choose the number to roll.'),
  prepared: t('Prepared spells', 'Some classes choose a list of spells each day. You can cast only the spells that you prepared. You can change the list after a long rest.', 'Mark the spells that you want for today. The sheet shows how many you can choose.'),
  known: t('Spells known', 'Some classes learn a fixed number of spells. You can cast any of them when you have a slot. You can usually change one when you gain a level.', 'Add spells until you reach the number that the sheet shows.'),
  ritual: t('Ritual', 'You can cast a ritual spell without a spell slot if you take 10 minutes longer. Your class must have the ritual casting feature.'),
  components: t('Components', 'V means that you must speak. S means that you must move your hands. M means that you need a material. A focus or a component pouch replaces any material that has no price.'),
  'shadow-magic': t('Shadow magic slots', 'Warlocks and death knights have few spell slots, but the slots are always the highest level that they can use. The slots return after a short rest or a long rest.'),
  mana: t('Mana', 'The player book has an optional rule (page 205) that replaces spell slots with mana points. Each spell costs mana. A higher spell costs more.', 'Turn this on in “Character options”. The sheet then shows a mana counter in place of slots.', ['slot']),
  // Building
  race: t('Race', 'Your race is the people that your character belongs to. It gives you ability score increases and special traits.'),
  class: t('Class', 'Your class is what your character does. It decides your hit points, your weapons and armour, and your most important features.'),
  subclass: t('Subclass', 'A subclass is a special path inside your class. It gives you features that other members of your class do not have. It also changes how this sheet looks.'),
  background: t('Background', 'Your background is what your character did before the adventure. It gives you two skills and some useful items.'),
  alignment: t('Alignment', 'Alignment is a short description of how your character sees right and wrong. “Lawful” people value order. “Chaotic” people value freedom. “Good” people help others. “Evil” people harm others.'),
  feat: t('Feat', 'A feat is a special talent. If your GM allows it, you can take a feat in place of an ability score improvement.'),
  asi: t('Ability score improvement', 'At some levels you can raise one ability score by 2, or two scores by 1 each. A score cannot go above 20 this way.', 'Choose where to put the points in the Edit screen.', ['feat']),
  multiclass: t('Multiclassing', 'A multiclass character has levels in two or more classes. Each class asks for minimum ability scores.', 'Add a second class in the Edit screen. The sheet warns you if a requirement is missing, but it never stops you.'),
  prestige: t('Hero class', 'Death knight and demon hunter are hero classes. Their stories are unusual, and a demon hunter is always a night elf or a blood elf.', 'You can start with one at level 1, but ask your GM first.'),
  'starting-scores': t('Starting scores', `In this one-shot, the Game Master (GM) gives every player the same six numbers: ${PRESET_TEXT}. You give one number to each ability. So every character starts with the same total power.`, 'Choose “Edit” and then “Abilities” to place the numbers. Your race adds its own bonus to them.', ['modifier', 'race']),
  override: t('Your own value', 'The sheet works out this number for you. If your GM gives you a different number, you can write it in.', 'Choose “Change this number”. The sheet marks it with a pencil. Choose “Use the worked-out number” to go back.'),
  attunement: t('Attunement', 'Some magic items work only when you form a bond with them during a short rest. You can have a bond with three items at a time.'),
  // GM
  cr: t('Challenge rating', 'Challenge rating (CR) shows how dangerous a creature is. A group of four characters can usually beat one creature with a challenge rating equal to their level.'),
  npc: t('NPC', 'NPC means non-player character. It is any person or creature that the GM plays.', undefined, ['creature']),
  creature: t('Kind of creature', 'Every person, animal and monster in the game belongs to a kind, such as humanoid, beast or undead. Some spells and features work only on certain kinds. For example, a spell can protect you from undead.', 'Each kind has its own picture. You see it in the list of NPCs, on the sheet and in the PDF.', ['npc']),
  gm: t('GM', 'GM means Game Master. This person tells the story and plays everyone except the players’ characters. Some books say Dungeon Master (DM).'),
  resistance: t('Resistance, vulnerability and immunity', 'A creature with resistance takes half damage of that type. A creature with vulnerability takes double. A creature with immunity takes none.'),
  size: t('Size', 'Size shows how much space a creature fills. The sizes are Tiny, Small, Medium, Large, Huge and Gargantuan. Most people are Medium.'),
};

export interface Condition { id: string; name: string; text: string }
export const CONDITIONS: Condition[] = [
  { id: 'blinded', name: 'Blinded', text: 'You cannot see. You fail checks that need sight. Your attacks have disadvantage, and attacks against you have advantage.' },
  { id: 'charmed', name: 'Charmed', text: 'You cannot attack the creature that charmed you. It has advantage on social checks with you.' },
  { id: 'deafened', name: 'Deafened', text: 'You cannot hear. You fail checks that need hearing.' },
  { id: 'frightened', name: 'Frightened', text: 'You have disadvantage on checks and attacks while you can see the thing that you fear. You cannot choose to move closer to it.' },
  { id: 'grappled', name: 'Grappled', text: 'A creature holds you and your speed is 0. You can use your action to escape with Athletics or Acrobatics.' },
  { id: 'incapacitated', name: 'Incapacitated', text: 'You cannot take actions or reactions.' },
  { id: 'invisible', name: 'Invisible', text: 'Nobody can see you without special senses. Your attacks have advantage, and attacks against you have disadvantage.' },
  { id: 'paralysed', name: 'Paralysed', text: 'You cannot move, speak or act. You fail Strength and Dexterity saves. Attacks against you have advantage, and a hit from within 5 feet is a critical hit.' },
  { id: 'petrified', name: 'Petrified', text: 'You are turned to stone. You cannot move, speak or act. Attacks against you have advantage. You resist all damage.' },
  { id: 'poisoned', name: 'Poisoned', text: 'You have disadvantage on attack rolls and ability checks.' },
  { id: 'prone', name: 'Prone', text: 'You are lying on the ground. Your attacks have disadvantage. Attacks from within 5 feet have advantage, and attacks from further away have disadvantage. Standing up costs half of your speed.' },
  { id: 'restrained', name: 'Restrained', text: 'Your speed is 0. Your attacks have disadvantage, attacks against you have advantage, and you have disadvantage on Dexterity saves.' },
  { id: 'stunned', name: 'Stunned', text: 'You cannot move or act, and you can hardly speak. You fail Strength and Dexterity saves. Attacks against you have advantage.' },
  { id: 'taunted', name: 'Taunted', text: 'An enemy makes you angry, so you concentrate on it. Your attacks against anyone else have disadvantage. Your spells must include that enemy as a target. You can move straight to it without opportunity attacks. This condition comes from the player book, page 204.' },
  { id: 'unconscious', name: 'Unconscious', text: 'You are asleep or knocked out. You drop what you hold and fall prone. You fail Strength and Dexterity saves. Attacks have advantage, and a hit from within 5 feet is a critical hit.' },
];
