/**
 * The engine of the adventure. It puts scenes together, and it chooses what to ask.
 * All actions have an intention, and only the intention gives points. After every action, the engine knows better which classes fit the player.
 * The next scene then offers things whose intentions tell these classes apart. So a scene is never written for one class, and no two adventures are the same.
 * The same seed and the same answers always give the same adventure, so an unfinished one can go on later.
 */
import { CLASSES, getClass, RACE_LIST } from '../basics';
import { dice } from '../art/px';
import { CLASS_RULES } from '../rules/classes';
import { ALIGNMENTS } from '../rules/model';
import { raceRules } from '../rules/races';
import { DOOR, DOOR_TEXT, LAKE, LAKE_TEXT, THRONE, type Fixed } from './end';
import { INTENTS, type Intent, type Mark, type React } from './intent';
import { getThing, THINGS, type Quality, type Thing } from './things';
import { FOES, GOLDS, OPENERS, PLACES_OF, TROUBLES, type Foe, type Place, type Trouble } from './world';
import { WAYS, type Target, type Way } from './ways';

/** One thing that the player can do: use a thing on a target. */
export interface Act { thing: string; target: Target; text: string; end: string; reply: string; intent?: Intent; /** The people, the past or the subclass that belongs to this action. */ gives?: string; lost?: boolean; way?: number; color: string; react?: React }
export interface TaleScene { kind: 'tale' | 'lake' | 'door' | 'throne'; title: string; text: string; place: string; gold: string; goldName: string; foe?: { id: string; name: string }; away: { name: string; x: number; y: number }; things: Thing[]; acts: Act[] }
export interface Step { scene: TaleScene; act?: Act }
/** Seven scenes that are put together, and then the lake, the door and the throne. */
export const TALES = 7, LENGTH = TALES + 3;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Puts the names into a text. At the start of a sentence, they get a capital letter. */
const say = (s: string, w: Record<string, string>) => s.replace(/\{([A-Z])\}/g, (_, k: string, at: number) => (/(^|[.!?]”? |“)$/.test(s.slice(0, at)) ? cap(w[k] ?? '') : w[k] ?? ''));
type Rnd = () => number;
const pick = <T,>(l: readonly T[], r: Rnd): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const heavy = <T,>(l: readonly T[], k: (t: T) => number, r: Rnd): T => { const w = l.map(k), all = w.reduce((a, b) => a + b, 0); let q = r() * all; for (let i = 0; i < l.length; i++) if ((q -= w[i]) <= 0) return l[i]; return l[l.length - 1]; };
const mix = <T,>(l: readonly T[], r: Rnd): T[] => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

/** The points of all classes, the best one first. */
export function points(steps: Step[]): [string, number][] { const m = new Map<string, number>(CLASSES.map((c) => [c.id, 0])); for (const s of steps) if (s.act?.intent) for (const [c, n] of Object.entries(INTENTS[s.act.intent].points)) m.set(c, m.get(c)! + n); return [...m].sort((a, b) => b[1] - a[1]); }
/** How well a class still fits, as a share of 1. At the start, all classes are equal. */
export function chances(steps: Step[]): Map<string, number> { const p = points(steps), top = p[0][1], w = p.map(([c, n]) => [c, Math.exp((n - top) / 3.2)] as const), all = w.reduce((a, [, n]) => a + n, 0); return new Map(w.map(([c, n]) => [c, n / all])); }

const fits = (w: Way, t: Thing, foe: Foe, trouble: Trouble) => w.needs.some((q) => t.is.includes(q)) && (!w.only.length || w.only.some((o) => foe.is.includes(o as never) || trouble.is.includes(o)));
/** Chooses the things of a scene and what they can do. Every class that is still possible should find something that it would do. */
function offer(pool: Thing[], first: Thing[], foe: Foe, trouble: Trouble, chance: Map<string, number>, used: Set<number>, shown: Map<string, number>, r: Rnd): { thing: Thing; way: Way }[] {
  const best = new Map<string, number>(), intents = new Set<Intent>(), targets = new Map<Target, number>(), out: { thing: Thing; way: Way }[] = [], tired = new Map(WAYS.map((w) => [w.id, used.has(w.id) ? 0.5 : 0]));
  // Half of the interest is for all classes, and half is for those that fit now.
  const want = (c: string) => 0.5 / 12 + 0.5 * chance.get(c)!, worth = (w: Way) => { let v = intents.has(w.intent) ? -0.5 : 0.35; for (const [c, n] of Object.entries(INTENTS[w.intent].points)) v += want(c) * 12 * Math.max(0, n - (best.get(c) ?? 0)) * 0.2; return v - tired.get(w.id)! - (targets.get(w.target) ?? 0) * 0.12; };
  const plan = (t: Thing) => { const l = WAYS.filter((w) => fits(w, t, foe, trouble)).map((w) => ({ w, v: worth(w) + r() * 0.3 })).sort((a, b) => b.v - a.v), got: { w: Way; v: number }[] = []; for (const q of l) if (got.length < 3 && !got.some((g) => g.w.target === q.w.target || g.w.intent === q.w.intent) && (got.length < 2 || q.v > 0.9)) got.push(q); return { t, got, v: got.reduce((a, g, i) => a + g.v * (i < 2 ? 1 : 0.4), 0) + (got.length > 1 ? 0.5 : -1) - (shown.get(t.id) ?? 0) * 0.45 }; };
  const take = (t: Thing, got: { w: Way }[]) => { for (const { w } of got) { out.push({ thing: t, way: w }); intents.add(w.intent); targets.set(w.target, (targets.get(w.target) ?? 0) + 1); for (const [c, n] of Object.entries(INTENTS[w.intent].points)) best.set(c, Math.max(best.get(c) ?? 0, n)); } };
  for (const t of first) { const p = plan(t); if (p.got.length) take(t, p.got); }
  const rest = pool.filter((t) => !first.includes(t)), n = 4 + (first.length > 1 ? 1 : 0); let have = new Set(out.map((o) => o.thing.id)).size;
  while (have < n && rest.length) { const all = rest.map(plan).sort((a, b) => b.v + (trouble.likes.some((q) => b.t.is.includes(q)) ? 0.3 : 0) - a.v - (trouble.likes.some((q) => a.t.is.includes(q)) ? 0.3 : 0)); const p = all[0]; rest.splice(rest.indexOf(p.t), 1); if (!p.got.length) break; take(p.t, p.got); have++; }
  return out;
}
/** The road of this adventure: it begins outside, and then it goes through three of the four regions. */
function route(r: Rnd): Place[] { const of = (g: string) => mix(PLACES_OF.filter((p) => p.region === g), r); return [of('road')[0], ...mix(['fortress', 'tower', 'city', 'forest'], r).slice(0, 3).flatMap((g) => of(g).slice(0, 2))]; }

function fixed(kind: TaleScene['kind'], rows: Fixed[], more: Omit<TaleScene, 'kind' | 'things' | 'acts'>, r: Rnd): TaleScene {
  const acts = rows.map((f): Act => ({ thing: f.thing, target: f.target, text: f.text, end: f.end, reply: f.reply, gives: f.gives, color: '#ffe9a0', react: 'rest' }));
  return { kind, ...more, things: mix([...new Set(rows.map((f) => f.thing))], r).map(getThing), acts };
}
/** At the door, there is room for five things. Those that fit the class come first. */
function past(cls: string, r: Rnd): Fixed[] { const best = CLASS_RULES[cls].backgrounds, ids = [...new Set(DOOR.map((f) => f.thing))], score = (id: string) => DOOR.filter((f) => f.thing === id).reduce((a, f) => a + (best.includes(f.gives) ? 1 : 0), 0) + r() * 1.4, five = ids.map((id) => [id, score(id)] as const).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id); return DOOR.filter((f) => five.includes(f.thing)); }
/** At the lake, two things are missing in every adventure, but the people who fit the class are always there. */
function people(cls: string, r: Rnd): Fixed[] { const best = CLASS_RULES[cls].best, ids = [...new Set(LAKE.map((f) => f.thing))], fit = (g: string) => Math.max(...RACE_LIST.filter((q) => q.id.split('/')[0] === g).map((q) => { const a = raceRules(q.id)?.ability ?? {}; return (a[best[0]] ?? 0) * 2 + (a[best[1]] ?? 0); })), score = (id: string) => LAKE.filter((f) => f.thing === id).reduce((a, f) => Math.max(a, fit(f.gives)), 0) * 0.4 + r() * 2, five = ids.map((id) => [id, score(id)] as const).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id); return LAKE.filter((f) => five.includes(f.thing)); }

/** What the player leaves behind: friends, and those who are afraid now. */
export const friends = (steps: Step[]) => [...new Set(steps.filter((s) => s.act?.react === 'friend' && s.scene.foe).map((s) => s.scene.foe!.name))];
const listed = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const memory = new Map<string, { answers: string; steps: Step[] }>();
/** All scenes up to now. The last one has no action yet, unless the adventure is over. */
export function walk(seed: string, answers: number[]): Step[] {
  const key = answers.join(), old = memory.get(seed); if (old?.answers === key) return old.steps;
  const r0 = dice(`${seed}|way`), way = route(r0), golds = mix(Object.keys(GOLDS).filter((g) => !['crown', 'mirror', 'door'].includes(g)), r0), foes = mix(FOES, r0), out: Step[] = [], used = new Set<number>(), said = new Set<string>(), seen = new Set<string>(), shown = new Map<string, number>(); let helped = -9;
  for (let i = 0; i < LENGTH; i++) {
    // The dice of a scene do not depend on the answers. So a small change of mind does not change the whole world.
    const r = dice(`${seed}|${i}`), last = out.at(-1), mark: Mark | 'start' = last?.act?.intent ? INTENTS[last.act.intent].mark : 'start'; let scene: TaleScene;
    const cls = points(out)[0][0];
    if (i < TALES) {
      const p = way[i], open = seen, foe = foes.find((f) => !open.has(f.id) && !(p.roof && f.out)) ?? foes[0], fresh = TROUBLES.filter((t) => !out.some((s) => s.scene.title === t.title) && !t.not?.includes(foe.id) && !(t.id === 'beast' && !foe.is.includes('beast')) && !(['riddle', 'trade', 'duel', 'lost'].includes(t.id) && foe.is.includes('beast'))), trouble = heavy(fresh, (t) => (t.after.includes(mark as Mark) ? 3 : 1), r); seen.add(foe.id);
      const g = golds[i], w: Record<string, string> = { F: foe.name, G: GOLDS[g], A: p.away.name, L: last?.scene.foe?.name ?? '' };
      // A friend from an earlier scene can come back and bring something.
      const pal = friends(out.slice(0, -1)).at(-1), help = !!pal && i - helped > 2 && r() < 0.75, near = THINGS.filter((t) => t.where === 'all' || t.where === (p.roof ? 'in' : 'out')), kept = last?.act && !last.act.lost ? getThing(last.act.thing) : undefined, pool = mix(near, r).slice(0, 15), gift = help ? pool.find((t) => t !== kept) : undefined; if (help) helped = i;
      const acts = offer(pool, [...(kept ? [kept] : []), ...(gift ? [gift] : [])], foe, trouble, chances(out), used, shown, r), opener = heavy(OPENERS[mark].filter((o) => !said.has(o) && (mark !== 'friend' || !/\{L\}/.test(o) || last?.act?.react === 'friend')), () => 1, r) ?? OPENERS[mark].at(-1)!; said.add(opener); for (const t of new Set(acts.map((a) => a.thing.id))) shown.set(t, (shown.get(t) ?? 0) + 1);
      const at = /(are|stand|stood|people.*also|arrived) \{P\}|up \{P\}/.test(opener) ? p.at : p.to, text = [say(opener, { ...w, P: at }), pick(p.lines, r), say(pick(trouble.texts, r), w), ...(gift ? [say(pick(OPENERS.ally, r), { ...w, L: pal!, T: gift.name })] : kept ? [say('You still have {T}.', { T: kept.name })] : [])].join(' ');
      const reply = (n: Intent) => { const l = INTENTS[n].says, a = l.filter((q) => !said.has(q)); return pick(a.length ? a : l, r); };
      scene = { kind: 'tale', title: trouble.title, text, place: p.id, gold: g, goldName: GOLDS[g], foe: { id: foe.id, name: foe.name }, away: p.away, things: [...new Set(acts.map((a) => a.thing))], acts: acts.map(({ thing, way: k }) => ({ thing: thing.id, target: k.target, text: say(k.text, { ...w, T: thing.name }), end: say(pick(k.ends, r), { ...w, T: thing.name }), reply: reply(k.intent), intent: k.intent, lost: k.lost, way: k.id, color: INTENTS[k.intent].color, react: INTENTS[k.intent].react })) };
      // The creature reacts to what really happens, and not only to the intention.
      for (const a of scene.acts) { used.add(a.way!); if (/friends|gives (you|the gold)|opens its hand|breathes out|smiles/.test(a.end) && a.react !== 'gone') a.react = 'friend'; }
    } else if (i === TALES) scene = fixed('lake', people(cls, r), { title: 'The lake that shows your face', text: pick(LAKE_TEXT, r), place: 'lake', gold: 'mirror', goldName: GOLDS.mirror, away: { name: 'the dark water', x: 400, y: 286 } }, r);
    else if (i === TALES + 1) scene = fixed('door', past(cls, r), { title: 'The door to yesterday', text: pick(DOOR_TEXT, r), place: 'door', gold: 'door', goldName: GOLDS.door, away: { name: 'the dark road', x: 410, y: 262 } }, r);
    else {
      const pals = friends(out), loud = out.filter((s) => s.act?.intent && INTENTS[s.act.intent].mark === 'noise').length, debt = out.some((s) => s.act?.intent === 'bargain'), crowd = pals.length ? `${cap(listed(pals))} ${pals.length > 1 ? 'have' : 'has'} come with you, and you are not alone.` : loud > 2 ? 'His servants have heard about you, and all of them have run away.' : 'Nobody has seen you come, and his servants look the wrong way.';
      scene = fixed('throne', THRONE.filter((f) => getClass(cls)!.subs.some((s) => s.id === f.gives)), { title: 'The Grey King', text: (`At the end of the valley, the Grey King sits on his throne. Between you floats the gold crown with all the colours that he took. ${crowd}${debt ? ' The voice in the dark is with you too, and it is curious.' : ''} “What are you?” asks the King.`), place: 'throne', gold: 'crown', goldName: GOLDS.crown, foe: { id: 'king', name: 'the Grey King' }, away: { name: 'the high windows', x: 390, y: 104 } }, r);
    }
    const act = scene.acts[answers[i] ?? -1]; out.push({ scene, act }); if (!act) break; said.add(act.reply);
  }
  if (memory.size > 40) memory.clear(); memory.set(seed, { answers: key, steps: out }); return out;
}
export const isOver = (steps: Step[]) => steps.length === LENGTH && !!steps.at(-1)!.act;

/** The kind of a people that fits a class best, by the bonus for its most important scores. */
function bestRace(name: string, cls: string): string {
  const best = CLASS_RULES[cls].best, fit = (id: string) => { const a = raceRules(id)?.ability ?? {}; return (a[best[0]] ?? 0) * 3 + (a[best[1]] ?? 0) * 1.5 + (a[best[2]] ?? 0); };
  return RACE_LIST.filter((r) => r.id.split('/')[0] === name && r.id !== 'human/variant').map((r) => [fit(r.id), r.id] as const).sort((a, b) => b[0] - a[0])[0][1];
}
export interface Result { cls: string; sub: string; race: string; background: string; align: string; others: string[]; /** What the player did most, in words. */ did: string[] }
export function result(steps: Step[]): Result {
  const list = points(steps), cls = list[0][0], gave = (k: string) => steps.find((s) => s.scene.kind === k)?.act?.gives ?? '', intents = steps.flatMap((s) => s.act?.intent ?? []), n = (x: string) => intents.filter((i) => INTENTS[i].signs.includes(x)).length;
  const order = n('l') > n('c') + 1 ? 'l' : n('c') > n('l') + 1 ? 'c' : 'n', heart = n('g') > 1 ? 'g' : 'n', align = order === 'n' && heart === 'n' ? 'n' : `${order}${heart}`, count = new Map<Intent, number>(); intents.forEach((i) => count.set(i, (count.get(i) ?? 0) + 1));
  return { cls, sub: gave('throne') || getClass(cls)!.subs[0].id, race: bestRace(gave('lake') || 'human', cls), background: gave('door') || CLASS_RULES[cls].backgrounds[0], align: ALIGNMENTS.find((a) => a.id === align)?.id ?? 'n', others: list.slice(1, 3).map(([c]) => c), did: [...count].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i]) => INTENTS[i].did) };
}
export type { Quality };
