/** Puts the questions about the play style into scenes: every question gets a place and a gold thing, and every answer is an object on the ground. */
import { dice } from '../looks';
import { ask, found, isDone, QUESTIONS, type Found } from './quiz';
import { getThing, type Thing } from './things';
import { FOES, GOLDS, PLACES_OF } from './world';
import type { React } from './intent';
import type { Target } from './ways';

/** One answer: the player uses an object on the gold thing. */
export interface Act { thing: string; target: Target; /** The words beside the object. */ short: string; text: string; reply: string; color: string; react: React }
export interface TaleScene { kind: 'tale' | 'lake' | 'door' | 'throne'; title: string; text: string; place: string; gold: string; goldName: string; foe?: { id: string; name: string }; away: { name: string; x: number; y: number }; things: Thing[]; acts: Act[] }
export interface Step { scene: TaleScene; act?: Act }
export const LENGTH = QUESTIONS;
const mix = <T,>(l: readonly T[], r: () => number): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const COLORS = ['#ffe9a0', '#a8d0ff', '#ffc0d8', '#b8f0e8', '#c8b8ff', '#ff9a7a'];
/** The last questions have places of their own: the lake shows the look, the door shows the past, and the hall of the Grey King shows the path. */
const FIXED: Record<string, Pick<TaleScene, 'kind' | 'place' | 'gold' | 'away' | 'foe'>> = {
  look: { kind: 'lake', place: 'lake', gold: 'mirror', away: { name: 'the dark water', x: 400, y: 286 } }, past: { kind: 'door', place: 'door', gold: 'door', away: { name: 'the dark road', x: 410, y: 262 } },
  path: { kind: 'throne', place: 'throne', gold: 'crown', foe: { id: 'king', name: 'the Grey King' }, away: { name: 'the high windows', x: 390, y: 104 } },
};
/** All scenes up to now. The last one has no action yet, unless the adventure is over. */
export function walk(seed: string, answers: number[]): Step[] {
  const r = dice(`${seed}|way`), regions = mix(['road', 'fortress', 'tower', 'city', 'forest'], r), way = [...regions, regions[0]].reduce<typeof PLACES_OF>((l, g) => [...l, mix(PLACES_OF.filter((p) => p.region === g && !l.includes(p)), r)[0]], []), golds = mix(Object.keys(GOLDS).filter((g) => !['crown', 'mirror', 'door'].includes(g)), r), foes = mix(FOES, r);
  return ask(seed, answers).map(({ q, at }, i) => {
    const own = FIXED[q.id], p = way[i], foe = foes.find((f, k) => k >= i && !(p?.roof && f.out)) ?? foes[0], gold = own?.gold ?? golds[i];
    const acts = q.answers.map((x, k): Act => ({ thing: x.thing, target: 'gold', short: x.short, text: x.text, reply: x.reply, color: COLORS[k % COLORS.length], react: 'friend' }));
    // A creature stands there only when the question is about a fight or about friends. In the other scenes, there is more room to look around.
    const scene: TaleScene = own ? { ...own, title: q.title, text: q.ask, goldName: GOLDS[gold], things: acts.map((x) => getThing(x.thing)), acts } : { kind: 'tale', title: q.title, text: q.ask, place: p.id, gold, goldName: GOLDS[gold], ...(q.id === 'fight' || q.id === 'role' || q.id === 'fun' ? { foe: { id: foe.id, name: foe.name } } : {}), away: p.away, things: acts.map((x) => getThing(x.thing)), acts };
    return { scene, act: acts[at] };
  });
}
export const isOver = (steps: Step[]) => steps.length === LENGTH && !!steps.at(-1)!.act;
export const result = (seed: string, answers: number[]): Found => found(ask(seed, answers));
export { isDone, type Found };
