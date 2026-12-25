/** Follows the answers of a player through the adventure, and works out who the character is. */
import { CLASSES, getClass, RACE_LIST } from '../basics';
import { CLASS_RULES } from '../rules/classes';
import { raceRules } from '../rules/races';
import { ALIGNMENTS } from '../rules/model';
import { SCENES, type Choice, type GameScene } from './story';

export interface Step { scene: GameScene; choice?: Choice }
/** The classes with their points, the best one first. Equal classes stay in the order in which the story named them. */
export function points(steps: Step[]): [string, number][] { const m = new Map<string, number>(); for (const s of steps) for (const [c, n] of Object.entries(s.choice?.points ?? {})) m.set(c, (m.get(c) ?? 0) + n); return [...m].sort((a, b) => b[1] - a[1]); }
const FIRST = ['start', 'cart', 'fork'];
/** All scenes up to now. The last one has no choice yet, unless the adventure is over. */
export function walk(answers: number[]): Step[] {
  const out: Step[] = []; let id: string | undefined = FIRST[0];
  while (id) {
    const scene: GameScene = SCENES[id], choice: Choice | undefined = scene.choices[answers[out.length] ?? -1]; out.push({ scene, choice }); if (!choice) break;
    const next: string | undefined = choice.to ?? FIRST[FIRST.indexOf(id) + 1]; id = choice.sub ? undefined : next === 'trial' ? `trial-${points(out)[0][0]}` : FIRST.includes(id) || choice.to ? next : undefined;
  }
  return out;
}
export const isOver = (steps: Step[]) => !!steps.at(-1)?.choice;
/** The usual number of scenes. Clerics and wizards have one more. */
export const LENGTH = 10;

/** The kind of a people that fits a class best, by the bonus for its most important scores. */
function bestRace(names: string[], cls: string): string {
  const best = CLASS_RULES[cls].best, fit = (id: string) => { const a = raceRules(id)?.ability ?? {}; return (a[best[0]] ?? 0) * 3 + (a[best[1]] ?? 0) * 1.5 + (a[best[2]] ?? 0); };
  return RACE_LIST.filter((r) => names.includes(r.id.split('/')[0]) && r.id !== 'human/variant').map((r) => [fit(r.id), r.id] as const).sort((a, b) => b[0] - a[0])[0][1];
}
export interface Result { cls: string; sub: string; race: string; background: string; align: string; others: string[] }
export function result(steps: Step[]): Result {
  const list = points(steps), sub = steps.map((s) => s.choice?.sub).find(Boolean) ?? '', cls = list[0][0], signs = steps.flatMap((s) => s.choice?.signs ?? []), n = (x: string) => signs.filter((s) => s === x).length;
  const people = steps.flatMap((s) => s.choice?.race ?? []), past = steps.flatMap((s) => s.choice?.past ?? []), background = CLASS_RULES[cls].backgrounds.find((b) => past.includes(b)) ?? past[0] ?? CLASS_RULES[cls].backgrounds[0];
  const order = n('l') > n('c') ? 'l' : n('c') > n('l') ? 'c' : 'n', heart = n('g') > 0 ? 'g' : 'n', align = order === 'n' && heart === 'n' ? 'n' : `${order}${heart}`;
  return { cls, sub: getClass(cls)!.subs.some((s) => s.id === sub) ? sub : getClass(cls)!.subs[0].id, race: bestRace(people.length ? people : ['human'], cls), background, align: ALIGNMENTS.find((a) => a.id === align)?.id ?? 'n', others: list.slice(1).map(([c]) => c).filter((c) => CLASSES.some((q) => q.id === c)).slice(0, 2) };
}
