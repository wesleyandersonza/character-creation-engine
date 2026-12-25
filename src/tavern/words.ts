import type { Words } from '../ui/explain';

/** The words that the "?" button explains. The list grows with the rules. */
export const WORDS: Words = {
  campaign: { title: 'Campaign', what: 'A campaign is one long story that a group plays over many evenings.', how: 'In this app, each campaign has its own floor in the tavern. Use the stairs to go to another floor.' },
  gm: { title: 'Game Master', what: 'The Game Master, or GM, tells the story, describes the world and plays everyone who is not a player character. The Dungeon Master of the books is the same person.' },
  backup: { title: 'Backup character', what: 'A backup character is ready to join the campaign if your main character dies or leaves the story.', how: 'Backup characters sit at a small table of their own. Open a character to change this at any time.' },
  race: { title: 'Race', what: 'The race is the people that your character belongs to, such as elves or dwarves. It gives your character a few abilities and changes some scores.', how: 'The page number shows where you can read more.', page: 17 },
  class: { title: 'Class', what: 'The class is what your character does best, such as fighting with weapons or using magic. It has the largest effect on how you play.', page: 45 },
  subclass: { title: 'Subclass', what: 'A subclass is a special path inside your class. Each class has its own word for it, such as domain or school.', how: 'You choose it at level 1, 2 or 3. The class decides which one.' , see: ['class', 'level'] },
  level: { title: 'Level', what: 'The level shows how much experience your character has, from 1 to 20. A new character usually starts at level 1.', how: 'Ask your GM which level the group uses.', page: 15, see: ['gm'] },
  scores: { title: 'Ability scores', what: 'Six numbers describe what your character is good at: Strength, Dexterity, Constitution, Intelligence, Wisdom and Charisma.', page: 12 },
  background: { title: 'Background', what: 'The background says what your character did before the adventures began. It gives skills and a few objects.', page: 125 },
  equipment: { title: 'Equipment', what: 'Equipment is everything that your character carries, such as weapons, armour and rope.', page: 143 },
  spells: { title: 'Spells', what: 'A spell is one piece of magic with a fixed effect. Some classes choose which spells they know or prepare.', page: 201 },
  hitdie: { title: 'Hit Die', what: 'The Hit Die is a die that belongs to your class. It decides how many hit points you get, so a larger die means that you can take more damage.', page: 12, see: ['class'] },
};
