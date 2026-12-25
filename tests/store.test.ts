import { beforeAll, describe, expect, it } from 'vitest';
import { quickHero } from '../src/rules/quick';
import { blankNpc, npcTemplates } from '../src/rules/character';

const data = new Map<string, string>();
let store: typeof import('../src/app/store');
beforeAll(async () => {
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), key: (i: number) => [...data.keys()][i], get length() { return data.size; } },
    window: { addEventListener() {}, setTimeout: (f: () => void, n: number) => setTimeout(f, n) }, document: { addEventListener() {}, hidden: false },
  });
  data.set('cce:entry:broken', '{not json');
  store = await import('../src/app/store');
});
describe('saving', () => {
  it('ignores damaged data and saves a character', () => {
    expect(store.allEntries()).toEqual([]);
    const c = quickHero('mage', 'fire', 5);
    store.save(c); store.flushNow();
    expect(JSON.parse(data.get(`cce:entry:${c.id}`)!).name).toBe(c.name);
    expect(store.needsBackup(store.getEntry(c.id)!)).toBe(true);
    store.markBackedUp([c.id]);
    expect(store.needsBackup(store.getEntry(c.id)!)).toBe(false);
  });
  it('remembers the name and role of the person', () => {
    expect(store.getProfile()).toBeNull();
    store.setProfile({ name: '  Sam ', role: 'gm' });
    expect(store.getProfile()).toMatchObject({ role: 'gm' }); expect(store.getProfile()!.name.trim()).toBe('Sam');
    expect(JSON.parse(data.get('cce:profile')!).role).toBe('gm');
  });
  it('keeps its characters apart from the first app, and opens the files of that app', () => {
    // Both apps can have the same start of the address. The browser then gives them one shared storage.
    expect([...data.keys()].filter((k) => !k.startsWith('cce:'))).toEqual([]);
    const c = quickHero('hunter', 'marksman', 4), file = JSON.stringify({ app: 'character-sheet-manager-5e', version: 1, entries: [c] });
    expect(store.fromFile(file)).toMatchObject([{ id: c.id, name: c.name, base: c.base }]);
  });
  it('undoes changes one by one', () => {
    const c = quickHero('druid', 'feral', 3);
    store.save(c);
    expect(store.canUndo(c.id)).toBe(false);
    store.save({ ...c, tempHp: 5 }); store.save({ ...c, tempHp: 9 });
    store.undo(c.id); expect((store.getEntry(c.id) as typeof c).tempHp).toBe(5);
    store.undo(c.id); expect((store.getEntry(c.id) as typeof c).tempHp).toBe(0);
    expect(store.undo(c.id)).toBe(false);
  });
  it('joins quick edits of one box into one undo step', () => {
    const c = quickHero('druid', 'feral', 3);
    store.save(c);
    for (const name of ['A', 'An', 'Ann']) store.save({ ...c, name }, 'name');
    store.undo(c.id); expect(store.getEntry(c.id)!.name).toBe(c.name);
  });
  it('keeps everything in a file and in a link', async () => {
    const c = quickHero('warlock', 'demonology', 9), n = blankNpc(npcTemplates[3]);
    const clean = (x: unknown) => JSON.parse(JSON.stringify(x));
    expect(clean(store.fromFile(store.toFile([c, n])))).toEqual(clean([c, n]));
    for (const e of [c, n]) { const code = await store.toLink(e); expect(code).toMatch(/^[\w-]+$/); expect(code.length).toBeLessThan(6000); expect(clean(await store.fromLink(code))).toEqual(clean(e)); }
    expect(await store.fromLink('nonsense')).toBeNull();
    expect(store.fromFile('hello')).toEqual([]);
  });
  it('adds a second copy when the character is already here', () => {
    const c = quickHero('rogue', 'outlaw', 2);
    store.save(c);
    const [copy] = store.bringIn([c]);
    expect(copy.id).not.toBe(c.id); expect(copy.name).toBe(`${c.name} (imported)`);
  });
});
