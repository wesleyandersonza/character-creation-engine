import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CLASSES, getClass, getRace, guess, RACE_LIST, RACES, subFor } from '../src/tavern/basics';
import { WORDS } from '../src/tavern/words';

describe('the basics of 5th edition', () => {
  it('has the 9 races, 12 classes and 40 subclasses of the book', () => {
    expect(RACES).toHaveLength(9); expect(CLASSES).toHaveLength(12);
    expect(Object.fromEntries(CLASSES.map((c) => [c.id, c.subs.length]))).toEqual({ barbarian: 2, bard: 2, cleric: 7, druid: 2, fighter: 3, monk: 3, paladin: 3, ranger: 2, rogue: 3, sorcerer: 2, warlock: 3, wizard: 8 });
    expect(new Set(RACE_LIST.map((r) => r.id)).size).toBe(RACE_LIST.length);
  });
  it('gives a subclass only from the right level', () => {
    expect(subFor('wizard', 'evocation', 1)).toBeUndefined(); expect(subFor('wizard', 'evocation', 2)).toBe('evocation'); expect(subFor('fighter', 'evocation', 5)).toBeUndefined(); expect(subFor('cleric', 'life', 1)).toBe('life');
  });
  it('explains words that point to other words that exist', () => { for (const [k, w] of Object.entries(WORDS)) for (const s of w.see ?? []) expect(WORDS[s], `${k} > ${s}`).toBeDefined(); });
});
describe('the quick guess', () => {
  it('guesses a complete character that fits the wishes', () => {
    for (const way of ['any', 'weapons', 'magic', 'both'] as const) for (const ease of ['any', 'easy'] as const) for (const level of [1, 2, 3, 20]) for (const r of [0, 0.35, 0.7, 0.999]) {
      const g = guess({ way, ease, level }, () => r), c = getClass(g.cls)!;
      expect(getRace(g.race)).toBeDefined(); expect(g.name).toBeTruthy(); if (way !== 'any') expect(c.way).toBe(way);
      expect(!!subFor(g.cls, g.sub, level)).toBe(level >= c.subAt);
    }
  });
});

describe('what the tavern remembers', () => {
  const box = new Map<string, string>();
  let full = false;
  const load = async () => { vi.resetModules(); return import('../src/tavern/store'); };
  beforeEach(() => {
    box.clear(); full = false;
    vi.stubGlobal('localStorage', { get length() { return box.size; }, key: (i: number) => [...box.keys()][i] ?? null, getItem: (k: string) => box.get(k) ?? null, removeItem: (k: string) => void box.delete(k), setItem: (k: string, v: string) => { if (full) throw new Error('full'); box.set(k, v); } });
  });
  const someone = { name: 'Radagast', race: 'human', cls: 'wizard', level: 1, campaign: null, role: 'main' as const };

  it('keeps characters and campaigns after the app closes, and leaves other data alone', async () => {
    box.set('csm5e:entry:1', 'first app'); box.set('cce:entry:1', 'old version');
    const a = await load(), c = a.addCampaign('The Lost Mine'), h = a.addHero({ ...someone, campaign: c.id, role: 'backup' });
    const b = await load();
    expect(b.getState().heroes).toEqual([h]); expect(b.getState().campaigns).toEqual([c]); expect(b.titleOf(h)).toBe('Radagast the Wizard'); expect(b.floorOf(b.getState(), h)).toBe(c.id);
    expect(box.get('csm5e:entry:1')).toBe('first app'); expect(box.get('cce:entry:1')).toBe('old version');
  });
  it('moves the characters to the ground floor when a floor closes, and undo brings everything back', async () => {
    const s = await load(), c = s.addCampaign('One'); s.addHero({ ...someone, campaign: c.id, role: 'backup' });
    s.removeCampaign(c.id);
    expect(s.heroesOn(s.getState(), s.GROUND)).toHaveLength(1); expect(s.getState().heroes[0].role).toBe('main');
    s.undo(); expect(s.getState().campaigns).toEqual([c]); expect(s.heroesOn(s.getState(), c.id)[0].role).toBe('backup');
    expect((await load()).getState().campaigns).toHaveLength(1);
  });
  it('keeps the look of a character from the draft on, and never uses an id twice', async () => {
    const s = await load(), d = { ...s.newDraft('guess', null), ...someone }; s.setDraft(d); expect((await load()).getState().draft?.id).toBe(d.id);
    expect(s.addHero(d).id).toBe(d.id); expect(s.addHero(d).id).not.toBe(d.id);
  });
  it('counts quick typing as one step', async () => {
    const s = await load(), h = s.addHero(someone); for (const n of ['R', 'Ra', 'Rad']) s.changeHero(h.id, { name: n }, 'name');
    s.undo(); expect(s.getState().heroes[0].name).toBe('Radagast');
  });
  it('makes as many characters and campaigns as somebody likes, in a fixed order', async () => {
    const s = await load(); for (let i = 0; i < 60; i++) { s.addCampaign(`C${i}`); s.addHero({ ...someone, name: `H${i}` }); }
    expect(s.floors(s.getState().campaigns).map((c) => c.name)).toEqual(Array.from({ length: 60 }, (_, i) => `C${i}`)); expect((await load()).getState().heroes).toHaveLength(60);
  });
  it('says when the device is full, and saves again when there is space', async () => {
    const s = await load(); full = true; const h = s.addHero(someone); expect(s.getState().problem).toBe(true); expect(s.getState().heroes).toHaveLength(1);
    full = false; s.addCampaign('Later'); expect(s.getState().problem).toBe(false); expect((await load()).getState().heroes.map((x) => x.id)).toEqual([h.id]);
  });
  it('opens its own files, never changes an existing character, and refuses other files', async () => {
    const s = await load(), c = s.addCampaign('One'), h = s.addHero({ ...someone, campaign: c.id }), file = s.toFile([h]);
    const again = s.fromFile(file); expect(again).toMatchObject({ rooms: [] }); expect(s.getState().heroes).toHaveLength(2); expect(s.getState().heroes[0]).toEqual(h); expect(s.getState().heroes[1].id).not.toBe(h.id);
    box.clear(); const fresh = await load(); expect(fresh.fromFile(file)).toMatchObject({ rooms: [{}] }); expect(fresh.getState().heroes).toEqual([h]);
    expect(s.fromFile('{"entries":[]}')).toBe('old'); for (const bad of ['', '[]', 'x', '{"heroes":[{"id":"1","cls":"shaman","race":"orc"}]}']) expect(s.fromFile(bad)).toBe('unknown');
  });
});
describe('the walls in the cellar', () => {
  it('keep a frame, its words and the name of the campaign, and leave the floor', async () => {
    const s = await import('../src/tavern/store'), c = s.addCampaign('The Lost Mine'), h = s.addHero({ name: 'Alda', race: 'human', cls: 'bard', campaign: c.id }); expect(s.heroesOn(s.getState(), c.id).map((q) => q.id)).toContain(h.id);
    s.endStory(h, 'fallen', ' She sang. '); s.removeCampaign(c.id); const now = s.getState().heroes.find((q) => q.id === h.id)!; expect(now.fate).toMatchObject({ end: 'fallen', words: 'She sang.', story: 'The Lost Mine' }); expect(s.heroesOn(s.getState(), 'ground').map((q) => q.id)).not.toContain(h.id); expect(s.onWall(s.getState().heroes, 'fallen')[0].id).toBe(h.id); expect(s.readHero(JSON.parse(JSON.stringify(now)))!.fate).toEqual(now.fate); expect(s.copyHero(now).fate).toBeNull(); expect(s.readHero({ id: 'x', race: 'human', cls: 'bard', fate: { end: 'other' } })!.fate).toBeNull();
  });
});
