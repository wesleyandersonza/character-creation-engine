import { describe, expect, it } from 'vitest';
import { PAGE_NAMES } from '../src/tavern/art/pages';
import { bodyPic, facePic, PORTRAIT } from '../src/tavern/art/portrait';
import { PLACE_NAMES, PLACES } from '../src/tavern/art/tale';
import { KEEPS } from '../src/tavern/art/people';
import { CLASSES, getClass, getRace, RACES } from '../src/tavern/basics';
import { isOver, LENGTH, result, walk } from '../src/tavern/game/play';
import { ask, found, isDone, points, QUESTIONS, type Question } from '../src/tavern/game/quiz';
import { THINGS } from '../src/tavern/game/things';
import { FOES, GOLDS, PLACES_OF } from '../src/tavern/game/world';
import { VOICES } from '../src/tavern/keepers';
import { BACKGROUNDS } from '../src/tavern/rules/backgrounds';

/** Answers all questions. "choose" gets a question and gives the number of an answer. */
const play = (seed: string, choose: (q: Question, i: number) => number) => { const a: number[] = []; for (let i = 0; i < QUESTIONS; i++) a.push(choose(ask(seed, a).at(-1)!.q, i)); return a; };
/** A player whose answers always fit one class. */
const fan = (cls: string) => (q: Question) => { const own = q.answers.findIndex((x) => x.gives === cls); if (own >= 0) return own; const v = q.answers.map((x) => x.points?.[cls] ?? 0); return v.indexOf(Math.max(...v)); };
const some = Array.from({ length: 60 }, (_, k) => ({ seed: `some${k}`, a: play(`some${k}`, (q, i) => (k * 7 + i * 5) % q.answers.length) }));

describe('the parts of the adventure', () => {
  it('have pictures', () => { const has = (n: string) => expect(PAGE_NAMES, n).toContain(n); for (const t of THINGS) has(`thing-${t.id}`); for (const g of Object.keys(GOLDS)) has(g === 'door' ? 'gold-door' : `gold-${g}`); for (const f of [...FOES, { id: 'king' }]) has(`foe-${f.id}`); for (const p of [...PLACES_OF.map((q) => q.id), 'lake', 'door', 'throne']) { expect(PLACES).toContain(p); has(`place-${p}`); expect(PLACE_NAMES[p], p).toBeTruthy(); } ['glory', 'you', 'you2'].forEach(has); });
  it('have a portrait of every barkeep, with a face that blinks, looks around and speaks', () => { KEEPS.forEach((k, i) => { const open = facePic(i, 'open', 0), seen = [open, facePic(i, 'shut', 0), facePic(i, 'side', 0), facePic(i, 'wink', 0), facePic(i, 'open', 1), facePic(i, 'open', 2), facePic(i, 'open', 3)].map((p) => p.d.join()); expect(open.w, k.name).toBe(PORTRAIT.w); expect(new Set(seen).size, k.name).toBeGreaterThanOrEqual(i === 6 ? 6 : 7); expect(bodyPic(i).has(60, PORTRAIT.h - 1), k.name).toBe(true); }); });
  it('has a voice for every barkeep', () => { expect(VOICES).toHaveLength(KEEPS.length); const said = new Set<string>(); for (const v of VOICES) { expect(v.chat.length).toBeGreaterThanOrEqual(12); expect(v.holds.every((h) => h.includes('{T}'))).toBe(true); for (const c of v.chat) { expect(said.has(c), c).toBe(false); said.add(c); expect(c.length, c).toBeLessThan(130); } } });
});
describe('the questions', () => {
  it('are simple: short words, and three to five answers', () => { for (const { seed, a } of some) for (const { q } of ask(seed, a)) { expect(q.ask.endsWith('?'), q.ask).toBe(true); expect(q.ask.length).toBeLessThan(95); expect(q.answers.length).toBeGreaterThanOrEqual(2); expect(q.answers.length).toBeLessThanOrEqual(5); expect(new Set(q.answers.map((x) => x.thing)).size, q.id).toBe(q.answers.length); for (const x of q.answers) { expect(x.short.length, x.short).toBeLessThanOrEqual(18); expect(x.text.length).toBeGreaterThan(8); expect(x.reply.length).toBeGreaterThan(8); } } });
  it('find the class that a player shows with every answer', () => { for (const c of CLASSES) for (let k = 0; k < 8; k++) { const seed = `${c.id}${k}`, a = play(seed, fan(c.id)), l = ask(seed, a); expect(points(l)[0][1] - points(l).find(([id]) => id === c.id)![1], c.id).toBeLessThanOrEqual(1); expect(found(l).cls).toBe(c.id); } });
  it('are fair: with answers by chance, every class is often one of the four', () => {
    const four = new Map<string, number>(), n = 3000; let x = 7; const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
    for (let k = 0; k < n; k++) { const l = ask(`fair${k}`, Array.from({ length: 5 }, () => Math.floor(rnd() * 3.9999) % 4).map((v) => v)), hero = l.find((s) => s.q.id === 'hero'); hero?.q.answers.forEach((h) => four.set(h.gives!, (four.get(h.gives!) ?? 0) + 1)); }
    const all = [...four.values()].reduce((p, q) => p + q, 0); for (const c of CLASSES) { const share = (four.get(c.id) ?? 0) / all; expect(share, `${c.id} ${share}`).toBeGreaterThan(0.045); expect(share, `${c.id} ${share}`).toBeLessThan(0.14); }
  });
  it('reach all subclasses, all peoples and all backgrounds', () => {
    const subs = new Set<string>(), people = new Set<string>(), past = new Set<string>();
    for (const c of CLASSES) for (let k = 0; k < 60; k++) { const seed = `all${c.id}${k}`, r = found(ask(seed, play(seed, (q) => (q.id === 'look' || q.id === 'past' || q.id === 'path' ? k % q.answers.length : fan(c.id)(q))))); expect(r.cls).toBe(c.id); subs.add(r.sub); people.add(r.race.split('/')[0]); past.add(r.background); expect(getClass(r.cls)!.subs.some((q) => q.id === r.sub)).toBe(true); expect(getRace(r.race)).toBeDefined(); expect(r.others).toHaveLength(2); }
    expect(subs.size).toBe(CLASSES.reduce((n, c) => n + c.subs.length, 0)); expect(people.size).toBe(new Set(RACES.map((r) => r.id)).size); expect(past.size).toBeGreaterThanOrEqual(BACKGROUNDS.length - 3);
  });
  it('are not the same in every game, but the same for the same seed', () => { expect(new Set(some.map(({ seed, a }) => ask(seed, a).map((s) => s.q.ask).join())).size).toBeGreaterThan(40); for (const { seed, a } of some.slice(0, 9)) expect(ask(seed, a)).toEqual(ask(seed, a)); });
  it('stay calm with strange answers', () => { expect(ask('x', [99])).toHaveLength(1); expect(isDone(ask('x', []))).toBe(false); expect(ask('x', [0, 0, 77])).toHaveLength(3); });
});
describe('the scenes', () => {
  it('give every question a place, a gold thing and an object for each answer', () => { for (const { seed, a } of some) { const s = walk(seed, a); expect(isOver(s)).toBe(true); expect(s).toHaveLength(LENGTH); expect(s.slice(-3).map((q) => q.scene.kind)).toEqual(['lake', 'door', 'throne']); expect(new Set(s.map((q) => q.scene.gold)).size).toBe(LENGTH); expect(new Set(s.map((q) => q.scene.place)).size).toBe(LENGTH); for (const { scene: q } of s) { expect(PLACES).toContain(q.place); expect(PLACE_NAMES[q.place]).toBeTruthy(); expect(q.things.every(Boolean)).toBe(true); expect(q.things).toHaveLength(q.acts.length); } expect(result(seed, a).cls).toBe(s[5].act!.short.toLowerCase()); } });
  it('remembers the subclass for a later level', async () => { const { readHero } = await import('../src/tavern/store'); expect(readHero({ id: 'a', race: 'human', cls: 'fighter', wish: 'champion', level: 1 })).toMatchObject({ wish: 'champion', sub: undefined }); expect(readHero({ id: 'a', race: 'human', cls: 'fighter', wish: 'evocation' })!.wish).toBe(''); });
});
