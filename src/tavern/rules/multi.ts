/** The optional rule for more than one class (Player's Handbook, pages 163 to 165). */
import { getClass, subFor } from '../basics';
import { ABILITY_NAMES, ALL_SKILLS, toolIds, type Ability, type Build, type ChoiceDef, type ClassLevel, type Scores } from './model';
import { CLASS_RULES } from './classes';

/** One class of a character with its own level. "pre" stands before the names of its choices, so that two classes never share an answer. */
export interface Slice { cls: string; sub?: string; level: number; pre: string; /** The answers that belong to this class. */ picks: Record<string, string[]> }
export const slicesOf = (b: Build): Slice[] => (!b.cls ? [] : [{ cls: b.cls, sub: subFor(b.cls, b.sub, b.level), level: b.level, pre: '', picks: b.picks }, ...(b.more ?? []).map((m): Slice => { const pre = `${m.cls}:`; return { cls: m.cls, sub: subFor(m.cls, m.sub, m.level), level: m.level, pre, picks: Object.fromEntries(Object.entries(b.picks).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(pre.length), v])) }; })]);
/** The level of the whole character. */
export const totalOf = (b: Pick<Build, 'level' | 'more'>) => b.level + (b.more ?? []).reduce((n, m) => n + m.level, 0);
/** "Wizard 3, Fighter 2" */
export const classLine = (b: Pick<Build, 'cls' | 'level' | 'more'>, join = ', ') => [{ cls: b.cls, level: b.level }, ...(b.more ?? [])].map((c) => `${getClass(c.cls)?.name ?? ''} ${c.level}`).join(join);
/** Takes out everything that is not possible: a class two times, and more than 20 levels. */
export function tidy(cls: string, level: number, more: ClassLevel[] = []): ClassLevel[] { let left = 20 - level; const seen = new Set([cls]), out: ClassLevel[] = []; for (const m of cls ? more : []) { if (left < 1 || seen.has(m.cls) || !getClass(m.cls)) continue; seen.add(m.cls); const l = Math.max(1, Math.min(left, m.level)); left -= l; out.push({ cls: m.cls, level: l, ...(subFor(m.cls, m.sub, l) ? { sub: m.sub } : {}) }); } return out; }

/** The scores that must be 13 or higher. One of the abilities in a group is enough. */
const NEED: Record<string, Ability[][]> = { barbarian: [['str']], bard: [['cha']], cleric: [['wis']], druid: [['wis']], fighter: [['str', 'dex']], monk: [['dex'], ['wis']], paladin: [['str'], ['cha']], ranger: [['dex'], ['wis']], rogue: [['dex']], sorcerer: [['cha']], warlock: [['cha']], wizard: [['int']] };
export const needText = (cls: string) => NEED[cls].map((g) => g.map((a) => ABILITY_NAMES[a]).join(' or ')).join(' and ') + ' 13';
const fits = (cls: string, s: Scores) => NEED[cls].every((g) => g.some((a) => s[a] >= 13));
/** Why this class cannot be added now. Both the new class and the old ones need their scores. */
export function whyNot(cls: string, b: Build, s: Scores): string | undefined { const old = [b.cls, ...(b.more ?? []).map((m) => m.cls)].find((c) => !fits(c, s)); return totalOf(b) >= 20 ? 'level 20 is the highest level' : !fits(cls, s) ? `needs ${needText(cls)}` : old ? `the ${getClass(old)!.name.toLowerCase()} needs ${needText(old)} for this` : undefined; }
/** Another class gives fewer proficiencies than the first one. */
export const GAIN: Record<string, { armor: string[]; weapons: string[]; tools?: string[] }> = {
  barbarian: { armor: ['Shield'], weapons: ['Simple', 'Martial'] }, bard: { armor: ['Light'], weapons: [] }, cleric: { armor: ['Light', 'Medium', 'Shield'], weapons: [] }, druid: { armor: ['Light', 'Medium', 'Shield'], weapons: [] }, fighter: { armor: ['Light', 'Medium', 'Shield'], weapons: ['Simple', 'Martial'] }, monk: { armor: [], weapons: ['Simple', 'shortsword'] },
  paladin: { armor: ['Light', 'Medium', 'Shield'], weapons: ['Simple', 'Martial'] }, ranger: { armor: ['Light', 'Medium', 'Shield'], weapons: ['Simple', 'Martial'] }, rogue: { armor: ['Light'], weapons: [], tools: ['thieves-tools'] }, sorcerer: { armor: [], weapons: [] }, warlock: { armor: ['Light'], weapons: ['Simple'] }, wizard: { armor: [], weapons: [] },
};
export function gainChoices(cls: string): ChoiceDef[] {
  const skill = (from: string[]): ChoiceDef => ({ id: 'class.skill', kind: 'skill', name: 'Skill of your new class', count: 1, from, page: 164 });
  return cls === 'bard' ? [skill(ALL_SKILLS), { id: 'class.tool', kind: 'tool', name: 'Musical instrument', count: 1, page: 164, from: toolIds('instrument') }] : cls === 'ranger' || cls === 'rogue' ? [skill(CLASS_RULES[cls].skills.from)] : [];
}
/** One more level in a class that the character has, or in a new one. */
export const levelIn = (b: Build, cls: string): Partial<Build> => (cls === b.cls ? { level: b.level + 1 } : { more: (b.more ?? []).some((m) => m.cls === cls) ? b.more.map((m) => (m.cls === cls ? { ...m, level: m.level + 1 } : m)) : [...(b.more ?? []), { cls, level: 1 }] });
export const levelOf = (b: Build, cls: string) => (cls === b.cls ? b.level : b.more?.find((m) => m.cls === cls)?.level ?? 0);
