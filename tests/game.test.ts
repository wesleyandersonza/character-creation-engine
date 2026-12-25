import { describe, expect, it } from 'vitest';
import { CLASSES, getClass, getRace } from '../src/tavern/basics';
import { isOver, LENGTH, points, result, walk } from '../src/tavern/game/play';
import { PLACE_NAMES, PLACES, THING_NAMES, THING_WORDS } from '../src/tavern/art/tale';
import { SCENES } from '../src/tavern/game/story';
import { getBackground } from '../src/tavern/rules/backgrounds';

/** Every way through the adventure up to the last scene, and then every ending. */
function* all(answers: number[] = []): Generator<number[]> { const s = walk(answers), last = s.at(-1)!; if (last.choice) { yield answers; return; } const few = last.scene.id === 'lake' || last.scene.id === 'memory'; for (let i = 0; i < (few ? 1 : last.scene.choices.length); i++) yield* all([...answers, i]); }
describe('the adventure', () => {
  it('has a picture for every scene', () => { for (const s of Object.values(SCENES)) { expect(PLACES[s.place], s.place).toBeDefined(); expect(PLACE_NAMES[s.place], s.place).toBeTruthy(); expect(THING_NAMES, s.thing).toContain(s.thing); expect(THING_WORDS[s.thing], s.thing).toBeTruthy(); } });
  it('remembers the subclass for a later level', async () => { const { readHero } = await import('../src/tavern/store'); expect(readHero({ id: 'a', race: 'human', cls: 'fighter', wish: 'champion', level: 1 })).toMatchObject({ wish: 'champion', sub: undefined }); expect(readHero({ id: 'a', race: 'human', cls: 'fighter', wish: 'evocation' })!.wish).toBe(''); });
  it('has complete scenes that lead somewhere', () => {
    expect(Object.keys(SCENES).length).toBeGreaterThanOrEqual(44); const said = new Set<string>();
    for (const s of Object.values(SCENES)) { expect(s.ask, s.id).toMatch(/\?$/); expect(s.text.length, s.id).toBeGreaterThan(60); expect(s.place && s.thing && s.title, s.id).toBeTruthy(); expect(s.choices.length, s.id).toBeGreaterThan(1); for (const c of s.choices) { expect(c.reply.length, c.text).toBeGreaterThan(10); expect(said.has(c.reply), c.reply).toBe(false); said.add(c.reply); if (c.to && c.to !== 'trial') expect(SCENES[c.to], c.to).toBeDefined(); expect(!!c.sub || !!c.to || ['start', 'cart'].includes(s.id), `${s.id}: ${c.text}`).toBe(true); } }
    for (const c of CLASSES) { const t = SCENES[`trial-${c.id}`]; expect(t, c.id).toBeDefined(); const subs = new Set(t.choices.flatMap((q) => (q.sub ? [q.sub] : SCENES[q.to!].choices.map((p) => p.sub!)))); expect([...subs].sort(), c.id).toEqual(c.subs.map((s) => s.id).sort()); }
  });
  it('reaches all 12 classes and all 40 subclasses, and every scene', () => {
    const cls = new Map<string, number>(), subs = new Set<string>(), seen = new Set<string>(); let n = 0;
    for (const a of all()) { n++; const s = walk(a), r = result(s); if (r.cls !== points(s)[0][0]) throw new Error('class'); if (!s.at(-1)!.scene.choices.some((c) => c.sub === r.sub)) throw new Error('sub'); cls.set(r.cls, (cls.get(r.cls) ?? 0) + 1 / s.at(-1)!.scene.choices.length); subs.add(`${r.cls}/${r.sub}`); for (const q of s) seen.add(q.scene.id); if (s.length < LENGTH || s.length > LENGTH + 1) throw new Error(`length ${s.length}`); }
    expect(n).toBeGreaterThan(5000); expect(cls.size).toBe(12); expect(subs.size).toBe(40); expect(seen.size).toBe(Object.keys(SCENES).length); const total = [...cls.values()].reduce((x, y) => x + y, 0); for (const [c, k] of cls) expect(k / total, c).toBeGreaterThan(0.04);
  });
  it('follows the wish of the player on each road', () => { for (const [road, who] of [[0, 'barbarian'], [0, 'fighter'], [0, 'paladin'], [0, 'monk'], [1, 'wizard'], [1, 'sorcerer'], [1, 'warlock'], [1, 'cleric'], [2, 'rogue'], [2, 'bard'], [3, 'druid'], [3, 'ranger']] as const) { let a: number[] = []; for (let s = walk(a); !isOver(s); s = walk(a)) { const l = s.at(-1)!.scene, p = l.choices.map((c) => c.points[who] ?? 0); a = [...a, l.id === 'fork' ? road : Math.max(0, p.indexOf(Math.max(...p)))]; } expect(result(walk(a)).cls).toBe(who); } });
  it('gives people, a past and an alignment that exist', () => { for (let r = 0; r < 6; r++) for (let p = 0; p < 5; p++) { const s = walk([0, 0, r % 4, 1, 1, 1, 1, r, p, 0, 0]), q = result(s); expect(isOver(s)).toBe(true); expect(getRace(q.race)).toBeDefined(); expect(getBackground(q.background)).toBeDefined(); expect(getClass(q.cls)!.subs.some((x) => x.id === q.sub)).toBe(true); } });
  it('stays calm with strange answers', () => { expect(walk([9])).toHaveLength(1); expect(isOver(walk([]))).toBe(false); expect(walk([0, 0, 0, 77])).toHaveLength(4); });
});
