import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../src/rules/glossary';
import { GUIDES, RULE_GROUPS } from '../src/rules/guide';
import { lookup, lookupList, TOPICS } from '../src/rules/lookup';

describe('quick reference', () => {
  it('shows every rule in one group, once', () => {
    const keys = RULE_GROUPS.flatMap((g) => g.keys);
    expect(new Set(keys).size).toBe(keys.length);
    expect(Object.keys(GLOSSARY).filter((k) => !keys.includes(k) && !k.includes(':'))).toEqual([]);
    expect(keys.filter((k) => !GLOSSARY[k])).toEqual([]);
  });
  it('has something for every topic, with a name and an explanation', () => {
    const all = lookupList();
    for (const t of TOPICS) expect(all.filter((f) => f.topic === t.id).length, t.name).toBeGreaterThan(4);
    expect(all.filter((f) => !f.title.trim())).toEqual([]);
    expect(all.filter((f) => f.topic !== 'items' && f.text.length < 15).map((f) => f.title)).toEqual([]);
    expect(new Set(all.map((f) => `${f.kind} ${f.id}`)).size).toBe(all.length);
    expect(new Set(GUIDES.map((g) => g.id)).size).toBe(GUIDES.length);
  });
  it.each([['long rest', 'Long rest'], ['PRONE', 'Prone'], ['longsw', 'Longsword'], ['armor class', 'Armour Class'], ['druid', 'Druid'], ['stealth', 'Stealth'], ['cure wounds', 'Cure Wounds'], ['fireball', 'Fireball']])('finds "%s" first', (q, title) => expect(lookup(q)[0]?.title).toBe(title));
  it('can search in one topic, and copes with words that are not there', () => {
    expect(lookup('fire', 'spells').every((f) => f.topic === 'spells')).toBe(true);
    expect(lookup('fire', 'spells').length).toBeGreaterThan(3);
    expect(lookup('  ')).toEqual([]); expect(lookup('xyzzy')).toEqual([]); expect(lookup('(*[')).toEqual([]);
  });
});
