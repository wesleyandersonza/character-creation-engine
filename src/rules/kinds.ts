/** The types of creatures in the fifth edition rules. Each type has its own icon in src/theme/bestiary.ts. */
export interface Kind {
  id: string; name: string;
  /** What the type means, for the "?" button and the buttons in the editor. */
  text: string;
  /** The border and colours that a new creature of this type gets. The GM can change them. */
  look: string;
  /** The small sign in the border and in front of the headings. */
  sign: string;
}
export const KINDS: Kind[] = [
  { id: 'aberration', name: 'Aberration', text: 'A strange being that does not belong in this world.', look: 'warlock', sign: 'eye' },
  { id: 'beast', name: 'Beast', text: 'An animal, such as a wolf, a raptor or a spider.', look: 'hunter', sign: 'paw' },
  { id: 'celestial', name: 'Celestial', text: 'A being from a holy place, such as an angel.', look: 'paladin', sign: 'sun' },
  { id: 'construct', name: 'Construct', text: 'A machine or a statue that somebody made and that can move.', look: 'rogue', sign: 'gear' },
  { id: 'dragon', name: 'Dragon', text: 'A dragon, or a relative of the dragons.', look: 'mage/fire', sign: 'claw' },
  { id: 'elemental', name: 'Elemental', text: 'A being of air, earth, fire or water.', look: 'shaman', sign: 'flame' },
  { id: 'fey', name: 'Fey', text: 'A magical being of the forest, such as a wisp.', look: 'priest', sign: 'star' },
  { id: 'fiend', name: 'Fiend', text: 'A demon or a devil.', look: 'demonhunter', sign: 'horns' },
  { id: 'giant', name: 'Giant', text: 'A very large being that looks like a person, such as an ogre.', look: 'warrior/fury', sign: 'foot' },
  { id: 'humanoid', name: 'Humanoid', text: 'A person of any people or tribe, such as a human, a troll or a gnoll.', look: 'warrior', sign: 'person' },
  { id: 'monstrosity', name: 'Monstrosity', text: 'A frightening creature that is not a normal animal.', look: 'monk', sign: 'fang' },
  { id: 'ooze', name: 'Ooze', text: 'A soft, wet mass that moves and swallows what it meets.', look: 'demonhunter/vengeance', sign: 'drop' },
  { id: 'plant', name: 'Plant', text: 'A plant that can move and fight.', look: 'druid', sign: 'leaf' },
  { id: 'swarm', name: 'Swarm', text: 'Many small animals that move and attack as one.', look: 'hunter/survival', sign: 'bug' },
  { id: 'undead', name: 'Undead', text: 'A dead being that moves again, such as a skeleton or a ghost.', look: 'deathknight', sign: 'skull' },
];
/** Finds the type in a text such as "Humanoid (gnoll)" or "swarm of tiny beasts". The first type in the text counts. */
export function knownKind(type: string): Kind | undefined {
  const words = type.toLowerCase().match(/[a-z]+/g) ?? [];
  for (const w of words) { const k = KINDS.find((q) => w === q.id || w === `${q.id}s` || (q.id.endsWith('y') && w === `${q.id.slice(0, -1)}ies`)); if (k) return k; }
  return undefined;
}
/** The type for the picture. A text without a known type counts as a humanoid, because most of the people that a GM invents are humanoids. */
export const kindOf = (type: string): Kind => knownKind(type) ?? KINDS.find((k) => k.id === 'humanoid')!;
/** The words in brackets, such as "gnoll" in "Humanoid (gnoll)". */
export const detailOf = (type: string): string => {
  const k = knownKind(type), text = type.trimStart();
  return !k ? text : text.match(/\(([^)]*)/)?.[1].trimStart() ?? text.replace(new RegExp(`^${k.id}\\b[\\s,]*`, 'i'), '');
};
export const joinKind = (name: string, detail: string): string => { const d = detail.replace(/[()]/g, '').trimStart(); return name && d ? `${name} (${d})` : name || d; };
