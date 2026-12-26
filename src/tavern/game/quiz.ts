/**
 * The questions that find a class: they ask how the player likes to play, and never what a character would do.
 * The first five questions give points to the classes. The sixth shows the four best classes, and the player decides.
 * The last three find the look, the past and the subclass. Every edition uses these questions, with its own pictures.
 */
import { CLASSES, getClass, RACE_LIST, SUB_LINE } from '../basics';
import { dice } from '../looks';
import { BACKGROUNDS } from '../rules/backgrounds';
import { CLASS_RULES } from '../rules/classes';
import { raceRules } from '../rules/races';

/** "short" stands beside the picture, and "text" is the complete answer. "thing" is the object for the editions with scenes. */
export interface Answer { short: string; text: string; thing: string; /** What the barkeep says. It hints at the way that the player goes. */ reply: string; points?: Record<string, number>; gives?: string }
export interface Question { id: string; title: string; ask: string; answers: Answer[] }
type Rnd = () => number;
const pick = <T,>(l: readonly T[], r: Rnd): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const mix = <T,>(l: readonly T[], r: Rnd): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
/** "fighter 3, monk 1" */
const pts = (s: string) => Object.fromEntries(s.split(', ').map((p) => { const [c, n] = p.split(' '); return [c, Number(n)]; }));
const a = (thing: string, short: string, text: string, points: string, reply: string): Answer => ({ thing, short, text, points: pts(points), reply });

/** Each question has more than one wording, so that a second game does not sound the same. */
const STYLE: { id: string; title: string; asks: string[]; answers: Answer[] }[] = [
  { id: 'fight', title: 'In a fight', asks: ['A fight begins. Where do you like to be?', 'Think of a big fight in a game. Which place do you like best?'], answers: [
    a('sword', 'In front', 'In front, close to the enemy.', 'barbarian 3, fighter 3, paladin 3, monk 2, cleric 1', 'In front, where it is loud. I will put some bandages aside.'),
    a('bow', 'Far away', 'Far away, where I can see everything.', 'ranger 3, wizard 3, sorcerer 3, warlock 3, fighter 1', 'A clear view, and clean boots. That is clever.'),
    a('herbs', 'With friends', 'Beside my friends, so that I can help them.', 'cleric 3, bard 3, druid 3, paladin 1', 'Every group needs somebody like you. Most groups notice it too late.'),
    a('cloak', 'Out of sight', 'Somewhere the enemy does not look.', 'rogue 4, monk 3, ranger 1, warlock 1', 'Where did you go? Ah, there you are. Please do not do that.')] },
  { id: 'magic', title: 'Magic', asks: ['How much magic do you want to use?', 'Spells are fun, but they need some reading. How many do you want?'], answers: [
    a('spear', 'No magic', 'None. I like weapons, muscles and skill.', 'barbarian 3, fighter 3, rogue 3, monk 2', 'Good steel does not need a magic word.'),
    a('candle', 'A little', 'A little, together with my weapons.', 'paladin 3, ranger 3, monk 2, rogue 1, fighter 1', 'A bit of both. You like to have something in your other hand.'),
    a('scroll', 'Often', 'Often. I want a spell for many situations.', 'bard 3, cleric 3, druid 3, warlock 2', 'A spell for every day of the week. I like that.'),
    a('crystal', 'All the time', 'All the time. Magic is the reason why I play.', 'wizard 3, sorcerer 3, warlock 3, druid 1', 'I will move the glasses away from you. It is only a precaution.')] },
  { id: 'turn', title: 'Your turn', asks: ['It is your turn. How many choices do you like to have?', 'Some players like a simple turn, and some like a long list. What do you like?'], answers: [
    a('stone', 'Few', 'Few. I want to act quickly and roll the dice.', 'barbarian 3, fighter 3, rogue 2, ranger 1, sorcerer 1, warlock 1', 'Simple is good. The dice are getting warm already.'),
    a('knife', 'Some', 'Some. A few good tricks are enough.', 'monk 3, paladin 3, ranger 2, warlock 3, rogue 2, sorcerer 2', 'A few tricks, and you know them well. That is a good plan.'),
    a('book', 'Many', 'Many. I enjoy finding the best answer.', 'wizard 3, druid 3, cleric 3, bard 3, sorcerer 1', 'You are a person who reads the menu to the last page.')] },
  { id: 'fun', title: 'The best part', asks: ['Which part of the game do you enjoy most?', 'After a good evening of play, what do you talk about on the way home?'], answers: [
    a('hammer', 'The fights', 'Exciting fights and big hits.', 'fighter 3, barbarian 3, sorcerer 2, paladin 2, monk 2', 'My chairs are nervous now. They have good reasons.'),
    a('mask', 'The talking', 'Talking, acting and funny voices.', 'bard 4, warlock 2, paladin 2, sorcerer 2, cleric 1', 'I would like to hear the funny voices later.'),
    a('staff', 'The journey', 'Exploring new places and meeting creatures.', 'ranger 3, druid 3, monk 2, barbarian 1, cleric 1', 'The road calls you. Please take an umbrella.'),
    a('glass', 'The secrets', 'Finding secrets and solving puzzles.', 'wizard 3, rogue 3, warlock 2, cleric 2', 'You have already seen the hidden door behind me. I can tell.')] },
  { id: 'role', title: 'In your group', asks: ['What do you like to do for your group?', 'Your friends are happy that you are there. Why?'], answers: [
    a('shield', 'Protect them', 'I protect them, and I can take a hit.', 'paladin 4, fighter 3, barbarian 2, cleric 1', 'A wall with a heartbeat. People sleep well beside you.'),
    a('bottle', 'Heal and help', 'I heal them, and I make them stronger.', 'cleric 4, druid 3, bard 3, paladin 1', 'They will live longer because of you. Some of them will even say thank you.'),
    a('torch', 'Hit hard', 'I end the fight quickly with a lot of damage.', 'sorcerer 4, barbarian 2, rogue 2, warlock 3, fighter 1, ranger 1, monk 2', 'Short fights, and then early dinner. I understand you.'),
    a('rope', 'Solve problems', 'I open the locked door, find the way, or have the right idea.', 'rogue 3, wizard 3, ranger 3, bard 2, monk 1, druid 1', 'There is always a way, and you are the one who finds it.')] },
];
/** How a class feels at the table, in the words of a player. */
const HERO: Record<string, [thing: string, text: string, reply: string]> = {
  barbarian: ['hammer', 'I become angry, I hit very hard, and almost nothing stops me.', 'A barbarian! I will hide the good plates.'], bard: ['flute', 'I sing, talk and joke, and my magic makes everybody better.', 'A bard! The stage is over there, and the first drink is free.'],
  cleric: ['candle', 'A god gives me power, and I use it to heal and to fight.', 'A cleric! My back feels better already.'], druid: ['branch', 'I use the magic of nature, and I can become an animal.', 'A druid! Animals sleep in front of the fire, please, and not on the table.'],
  fighter: ['spear', 'I am good with every weapon, and I can attack more often than others.', 'A fighter! At last, somebody who can hold a sword the right way.'], monk: ['staff', 'I am fast, I fight with my hands and feet, and I stay calm.', 'A monk! The quiet table is yours.'],
  paladin: ['shield', 'I wear heavy armour, keep my promise, and hit evil with holy light.', 'A paladin! I will polish the best mug.'], ranger: ['bow', 'I know the wild, I follow every track, and my arrows hit.', 'A ranger! Your boots tell me everything.'],
  rogue: ['knife', 'I am quick and quiet, and I hit where it hurts most.', 'A rogue! Welcome. I have counted the spoons.'], sorcerer: ['torch', 'I was born with magic, and I can bend my spells.', 'A sorcerer! The bucket of water is behind you.'],
  warlock: ['skull', 'Something strange and powerful gives me magic, and it wants something back.', 'A warlock! Your friend can have a chair too, if it uses one.'], wizard: ['book', 'I collect spells in a book, and I have the right one for every problem.', 'A wizard! The library is upstairs. Please bring everything back.'],
};
const LOOKS: { thing: string; short: string; text: string; reply: string; races: string[] }[] = [
  { thing: 'cloak', short: 'Ordinary', text: 'Like a person from any village.', reply: 'The most dangerous kind. Nobody expects anything.', races: ['human'] },
  { thing: 'branch', short: 'Graceful', text: 'Graceful, with pointed ears.', reply: 'How old are you? No, please do not tell me.', races: ['elf', 'half-elf'] },
  { thing: 'bread', short: 'Small', text: 'Small, quick and friendly.', reply: 'I will find you a higher chair, and a second breakfast.', races: ['halfling', 'gnome'] },
  { thing: 'hammer', short: 'Strong', text: 'Strong and hard to push over.', reply: 'I will bring the chair that does not break.', races: ['dwarf', 'half-orc'] },
  { thing: 'mask', short: 'Unusual', text: 'Unusual, with horns or scales.', reply: 'People will look at you. Let them look.', races: ['tiefling', 'dragonborn'] },
];
const PASTS: { thing: string; short: string; text: string; reply: string; from: string[] }[] = [
  { thing: 'candle', short: 'Helped people', text: 'A quiet or helpful life, for a temple, a village or alone.', reply: 'A good heart. It will be useful out there.', from: ['acolyte', 'folk-hero', 'hermit'] },
  { thing: 'coin', short: 'Broke rules', text: 'A life with tricks, secrets and a few broken rules.', reply: 'I did not hear that, and I did not see you.', from: ['criminal', 'charlatan', 'urchin'] },
  { thing: 'rope', short: 'Hard work', text: 'Hard work with my hands, on a ship, in an army or in the wild.', reply: 'Honest work. I can see it in your hands.', from: ['soldier', 'sailor', 'outlander', 'guild-artisan'] },
  { thing: 'book', short: 'A good name', text: 'A life with books, a stage or a famous family.', reply: 'I should have cleaned the good chair.', from: ['sage', 'noble', 'entertainer'] },
];
/** The question for the subclass can need up to five objects. */
const PATHS = ['crystal', 'chain', 'feather', 'flag', 'coin'];

/** "School of Evocation" becomes "Evocation". */
const shortPath = (n: string) => { const t = n.replace(/^(School|Path|College|Circle|Way|Oath) of (the )?|^The | Domain$| Origin$/g, ''); return t.charAt(0).toUpperCase() + t.slice(1); };

/** The points of all classes, the best one first. */
export function points(given: { q: Question; at: number }[]): [string, number][] {
  const m = new Map(CLASSES.map((c) => [c.id, 0])); for (const { q, at } of given) for (const [c, n] of Object.entries(q.answers[at].points ?? {})) m.set(c, m.get(c)! + n);
  return [...m].sort((x, y) => y[1] - x[1]);
}
/** The kind of a people that fits a class well, by the bonus for its most important scores. The dice decide between those that are close. */
function raceFor(names: string[], cls: string, r: Rnd): string {
  const best = CLASS_RULES[cls].best, fit = (id: string) => { const q = raceRules(id)?.ability ?? {}; return (q[best[0]] ?? 0) * 3 + (q[best[1]] ?? 0) * 1.5 + (q[best[2]] ?? 0); };
  const luck = new Map(names.map((n) => [n, r() * 7])); return RACE_LIST.filter((q) => names.includes(q.id.split('/')[0]) && q.id !== 'human/variant').map((q) => [fit(q.id) + luck.get(q.id.split('/')[0])!, q.id] as const).sort((x, y) => y[0] - x[0])[0][1];
}
const pastFor = (ids: string[], cls: string, r: Rnd) => CLASS_RULES[cls].backgrounds.find((b) => ids.includes(b)) ?? pick(ids.filter((b) => BACKGROUNDS.some((q) => q.id === b)), r);

export const QUESTIONS = STYLE.length + 4;
/** All questions up to the first one without an answer. The same seed gives the same wording and order again. */
export function ask(seed: string, given: number[]): { q: Question; at: number }[] {
  const r0 = dice(`${seed}|order`), order = [STYLE[0], ...mix(STYLE.slice(1), r0)], out: { q: Question; at: number }[] = []; let cls = '';
  for (let i = 0; i < QUESTIONS; i++) {
    const r = dice(`${seed}|q${i}`); let q: Question;
    if (i < order.length) { const s = order[i]; q = { id: s.id, title: s.title, ask: pick(s.asks, r), answers: s.answers }; }
    else if (i === order.length) q = { id: 'hero', title: 'Your hero', ask: pick(['Now I have an idea. Which of these sounds like the most fun?', 'Four heroes would suit you. Which one do you want to play?'], r), answers: points(out).slice(0, 4).map(([c]) => ({ thing: HERO[c][0], short: getClass(c)!.name, text: HERO[c][1], reply: HERO[c][2], gives: c })) };
    else if (i === order.length + 1) q = { id: 'look', title: 'Your look', ask: pick(['How should your character look?', 'Look into the mirror. Whom do you want to see?'], r), answers: LOOKS.map((l) => ({ ...l, gives: raceFor(l.races, cls, r) })) };
    else if (i === order.length + 2) q = { id: 'past', title: 'Your past', ask: pick(['What did your character do before the adventures?', 'Everybody comes from somewhere. Which life did your character leave behind?'], r), answers: PASTS.map((p) => ({ ...p, gives: pastFor(p.from, cls, r) })) };
    else { const c = getClass(cls)!, subs = c.subs.length > 5 ? mix(c.subs, r).slice(0, 5) : c.subs; q = { id: 'path', title: 'Your path', ask: `One last question. Which kind of ${c.name.toLowerCase()} do you want to be${c.subAt > 1 ? ' later' : ''}?`, answers: subs.map((s, k) => ({ thing: PATHS[k], short: shortPath(s.name), text: SUB_LINE[s.id], reply: 'Now I know who you are.', gives: s.id })) }; }
    const at = q.answers[given[i] ?? -1] ? given[i] : -1; out.push({ q, at }); if (at < 0) break; if (q.id === 'hero') cls = q.answers[at].gives!;
  }
  return out;
}
export const isDone = (l: { at: number }[]) => l.length === QUESTIONS && l.at(-1)!.at >= 0;
export interface Found { cls: string; sub: string; race: string; background: string; others: string[]; /** The answers about the play style, in short words. */ said: string[] }
export function found(l: { q: Question; at: number }[]): Found {
  const gave = (id: string) => { const s = l.find((x) => x.q.id === id)!; return s.q.answers[s.at].gives!; }, cls = gave('hero');
  return { cls, sub: gave('path'), race: gave('look'), background: gave('past'), others: points(l).map(([c]) => c).filter((c) => c !== cls).slice(0, 2), said: l.filter((x) => x.q.answers[x.at].points).map((x) => `${x.q.title}: ${x.q.answers[x.at].short.toLowerCase()}`) };
}
