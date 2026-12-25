/**
 * The names and basic numbers of 5th edition that the pages need now: races, classes and subclasses, with their page in the Player's Handbook.
 * The complete rules (scores, features, equipment and spells) come in the next stage. The short descriptions were written for this app.
 */
export const BOOK = 'Player’s Handbook (2014)';

export interface Named { id: string; name: string; page: number }
export interface Race extends Named { line: string; kinds?: Named[] }
export interface ClassInfo extends Named {
  line: string; die: number;
  /** The level at which a character chooses a subclass, and what this class calls it. */
  subAt: number; subWord: string; subs: Named[];
  /** Whether the class uses weapons, magic or both, and whether it is easy to play: 1 is easy, and 3 has many choices. */
  way: 'weapons' | 'magic' | 'both'; ease: 1 | 2 | 3;
}
const n = (id: string, name: string, page: number): Named => ({ id, name, page });

export const RACES: Race[] = [
  { ...n('dwarf', 'Dwarf', 18), line: 'Strong people of the mountains, known for stonework and long memories.', kinds: [n('hill', 'Hill dwarf', 20), n('mountain', 'Mountain dwarf', 20)] },
  { ...n('elf', 'Elf', 21), line: 'Graceful people who live for centuries and have sharp senses.', kinds: [n('high', 'High elf', 23), n('wood', 'Wood elf', 24), n('drow', 'Drow (dark elf)', 24)] },
  { ...n('halfling', 'Halfling', 26), line: 'Small, cheerful people with a lot of luck.', kinds: [n('lightfoot', 'Lightfoot halfling', 28), n('stout', 'Stout halfling', 28)] },
  { ...n('human', 'Human', 29), line: 'People who learn fast and can become good at anything.' },
  { ...n('dragonborn', 'Dragonborn', 32), line: 'Proud people with scales, who can breathe fire, cold or another energy.' },
  { ...n('gnome', 'Gnome', 35), line: 'Small, curious people who love to invent and to discover.', kinds: [n('forest', 'Forest gnome', 37), n('rock', 'Rock gnome', 37)] },
  { ...n('half-elf', 'Half-elf', 38), line: 'People with a human and an elven parent. They are charming and flexible.' },
  { ...n('half-orc', 'Half-orc', 40), line: 'People with a human and an orc parent. They are strong and hard to defeat.' },
  { ...n('tiefling', 'Tiefling', 42), line: 'People with horns and a tail, because of an old pact in their family.' },
];

const ALL: ClassInfo[] = [
  { ...n('barbarian', 'Barbarian', 46), die: 12, way: 'weapons', ease: 1, subAt: 3, subWord: 'path', line: 'Fights with rage and takes a lot of damage before falling.', subs: [n('berserker', 'Path of the Berserker', 49), n('totem', 'Path of the Totem Warrior', 50)] },
  { ...n('bard', 'Bard', 51), die: 8, way: 'magic', ease: 3, subAt: 3, subWord: 'college', line: 'Uses music and words as magic, and helps everyone in the group.', subs: [n('lore', 'College of Lore', 54), n('valor', 'College of Valor', 55)] },
  { ...n('cleric', 'Cleric', 56), die: 8, way: 'both', ease: 2, subAt: 1, subWord: 'domain', line: 'Serves a god, heals friends and fights with holy magic.', subs: [n('knowledge', 'Knowledge Domain', 59), n('life', 'Life Domain', 60), n('light', 'Light Domain', 60), n('nature', 'Nature Domain', 61), n('tempest', 'Tempest Domain', 62), n('trickery', 'Trickery Domain', 62), n('war', 'War Domain', 63)] },
  { ...n('druid', 'Druid', 64), die: 8, way: 'magic', ease: 3, subAt: 2, subWord: 'circle', line: 'Uses the magic of nature and can change into an animal.', subs: [n('land', 'Circle of the Land', 68), n('moon', 'Circle of the Moon', 69)] },
  { ...n('fighter', 'Fighter', 70), die: 10, way: 'weapons', ease: 1, subAt: 3, subWord: 'archetype', line: 'Is good with every weapon and every kind of armour.', subs: [n('champion', 'Champion', 72), n('battlemaster', 'Battle Master', 73), n('eldritch', 'Eldritch Knight', 74)] },
  { ...n('monk', 'Monk', 76), die: 8, way: 'weapons', ease: 2, subAt: 3, subWord: 'way', line: 'Fights fast with hands and feet, and trains body and mind.', subs: [n('hand', 'Way of the Open Hand', 79), n('shadow', 'Way of Shadow', 80), n('elements', 'Way of the Four Elements', 80)] },
  { ...n('paladin', 'Paladin', 82), die: 10, way: 'both', ease: 2, subAt: 3, subWord: 'oath', line: 'Fights in heavy armour and follows a holy promise.', subs: [n('devotion', 'Oath of Devotion', 85), n('ancients', 'Oath of the Ancients', 86), n('vengeance', 'Oath of Vengeance', 87)] },
  { ...n('ranger', 'Ranger', 89), die: 10, way: 'both', ease: 2, subAt: 3, subWord: 'archetype', line: 'Hunts and finds the way in wild places, often with a bow.', subs: [n('hunter', 'Hunter', 93), n('beastmaster', 'Beast Master', 93)] },
  { ...n('rogue', 'Rogue', 94), die: 8, way: 'weapons', ease: 1, subAt: 3, subWord: 'archetype', line: 'Moves in silence, opens locks and attacks at the right moment.', subs: [n('thief', 'Thief', 97), n('assassin', 'Assassin', 97), n('trickster', 'Arcane Trickster', 97)] },
  { ...n('sorcerer', 'Sorcerer', 99), die: 6, way: 'magic', ease: 2, subAt: 1, subWord: 'origin', line: 'Was born with magic and can change how a spell works.', subs: [n('draconic', 'Draconic Bloodline', 102), n('wild', 'Wild Magic', 103)] },
  { ...n('warlock', 'Warlock', 105), die: 8, way: 'magic', ease: 2, subAt: 1, subWord: 'patron', line: 'Has a pact with a powerful being and gets magic from it.', subs: [n('archfey', 'The Archfey', 108), n('fiend', 'The Fiend', 109), n('oldone', 'The Great Old One', 109)] },
  { ...n('wizard', 'Wizard', 112), die: 6, way: 'magic', ease: 3, subAt: 2, subWord: 'tradition', line: 'Studies magic and collects spells in a book.', subs: [n('abjuration', 'School of Abjuration', 115), n('conjuration', 'School of Conjuration', 116), n('divination', 'School of Divination', 116), n('enchantment', 'School of Enchantment', 117), n('evocation', 'School of Evocation', 117), n('illusion', 'School of Illusion', 118), n('necromancy', 'School of Necromancy', 118), n('transmutation', 'School of Transmutation', 119)] },
];
export const CLASSES = ALL;
export const WAYS = { weapons: 'Weapons', magic: 'Magic', both: 'Weapons and magic' };
export const EASE = { 1: 'Easy to start with', 2: 'Some choices', 3: 'Many choices' };

export const getClass = (id: string) => CLASSES.find((c) => c.id === id);
export const getSub = (cls: string, sub?: string) => getClass(cls)?.subs.find((s) => s.id === sub);
/** A race is written as "elf/high" when it has more than one kind, and as "human" when it does not. */
export const RACE_LIST = RACES.flatMap((r) => (r.id === 'human' ? [{ id: 'human', name: 'Human', page: r.page, line: r.line, group: r.name }, { id: 'human/variant', name: 'Human (variant)', page: 31, line: 'A human with one feat and one skill in place of six small bonuses. This is an optional rule.', group: r.name }] : r.kinds ? r.kinds.map((k) => ({ id: `${r.id}/${k.id}`, name: k.name, page: k.page, line: r.line, group: r.name })) : [{ id: r.id, name: r.name, page: r.page, line: r.line, group: r.name }]));
export const getRace = (id: string) => RACE_LIST.find((r) => r.id === id);
/** A subclass counts only from the level at which the class chooses it. */
export const subFor = (cls: string, sub: string | undefined, level: number) => { const c = getClass(cls); return c && level >= c.subAt && getSub(cls, sub) ? sub : undefined; };

/** Names that were made up for this app. */
export const NAMES = ['Alda', 'Bramwell', 'Corrin', 'Dessa', 'Edrik', 'Fenna', 'Garrow', 'Hestia', 'Ismark', 'Jorun', 'Kestrel', 'Lioba', 'Maren', 'Nyle', 'Orsolya', 'Perrin', 'Quilla', 'Rowan', 'Sorrel', 'Tamsin', 'Ulric', 'Verity', 'Wendell', 'Yarrow'];

// ---- "Let's play a game" ----
export interface Choice { text: string; reply: string; to: string[] }
export interface Question { scene: string; ask: string; choices: Choice[] }
/** Three sample questions, to try the order of the pages. The complete story replaces them in a later stage. */
export const SAMPLE: Question[] = [
  { scene: 'The rain is heavy tonight. A stranger runs in and shouts that something with large claws is outside.', ask: 'What do you do?', choices: [
    { text: 'I take the nearest heavy thing and go outside.', reply: 'You do not wait for a plan, I see. Please bring back my chair.', to: ['barbarian', 'fighter', 'paladin'] },
    { text: 'I put out the candles and watch from the window.', reply: 'Quiet feet and open eyes. Such people live longer.', to: ['rogue', 'ranger', 'monk'] },
    { text: 'I ask what it looks like. I may have read about it.', reply: 'A reader! Then you also know why the old books have burn marks.', to: ['wizard', 'cleric', 'bard'] },
    { text: 'I feel the storm in my hands, and I raise them.', reply: 'My hair stands up when you do that. This magic did not come from a school.', to: ['sorcerer', 'warlock', 'druid'] },
  ] },
  { scene: 'The stranger is safe and puts a small locked box on the bar. Nobody has the key.', ask: 'How do you open it?', choices: [
    { text: 'I hit it until it opens.', reply: 'That also works. Mind the glasses.', to: ['barbarian', 'fighter', 'sorcerer'] },
    { text: 'I have a small tool for this.', reply: 'I did not see that tool, and I will not ask where you found it.', to: ['rogue', 'bard', 'ranger'] },
    { text: 'I ask a higher power whether we should open it.', reply: 'A careful heart. The gods like to be asked first.', to: ['cleric', 'paladin', 'druid'] },
    { text: 'I look for hidden signs and read them aloud.', reply: 'The candles turned blue. I hope that you meant to do that.', to: ['wizard', 'warlock', 'monk'] },
  ] },
  { scene: 'The box holds a map. A friend wants to follow it, but the friend is hurt.', ask: 'What do you say?', choices: [
    { text: '“Stay behind me. Nothing will reach you.”', reply: 'I would feel safe behind you too.', to: ['paladin', 'fighter', 'barbarian'] },
    { text: '“Sit down. I can heal this.”', reply: 'Good hands are worth more than gold in this house.', to: ['cleric', 'druid', 'bard'] },
    { text: '“Rest here. I will go ahead and look.”', reply: 'One goes ahead, and all come back. That is how it should be.', to: ['ranger', 'rogue', 'monk'] },
    { text: '“There is a price for power. I will pay it.”', reply: 'I have heard that before. It is an interesting life, and an expensive one.', to: ['warlock', 'sorcerer', 'wizard'] },
  ] },
];
/** The classes that fit the answers best, best first. Equal classes stay in the order of the first answer. */
export function recommend(answers: number[]): string[] {
  const points = new Map<string, number>();
  answers.forEach((a, i) => SAMPLE[i]?.choices[a]?.to.forEach((c, place) => points.set(c, (points.get(c) ?? 0) + 3 - place)));
  return [...points].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

// ---- "Take a guess" ----
export interface Wish { way: 'any' | 'weapons' | 'magic' | 'both'; ease: 'any' | 'easy'; level: number }
/** Builds a random character that fits the wishes. */
export function guess(w: Wish, rnd: () => number = Math.random) {
  const one = <T>(list: T[]) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
  const fit = CLASSES.filter((c) => w.way === 'any' || c.way === w.way), low = Math.min(...fit.map((c) => c.ease));
  const c = one(w.ease === 'easy' ? fit.filter((q) => q.ease === low) : fit);
  return { race: one(RACE_LIST).id, cls: c.id, sub: w.level >= c.subAt ? one(c.subs).id : undefined, level: w.level, name: one(NAMES) };
}
