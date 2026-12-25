import { describe, expect, it } from 'vitest';
import { blankNpc, readEntry } from '../src/rules/character';
import { companions } from '../src/rules/companions';
import { MONSTERS, PEOPLE } from '../src/rules/creatures';
import { detailOf, joinKind, kindOf, KINDS, knownKind } from '../src/rules/kinds';
import { styleOf } from '../src/theme';

describe('kinds of creatures', () => {
  it('knows the kind of every ready-made creature', () => {
    const all = [...MONSTERS, ...PEOPLE, ...companions(1), ...companions(20)];
    expect(all.length).toBeGreaterThan(230);
    for (const m of all) expect(knownKind(m.type), `${m.name}: ${m.type}`).toBeDefined();
  });
  it.each([['Humanoid (gnoll)', 'humanoid'], ['Construct (undead)', 'construct'], ['Fiend (demon)', 'fiend'], ['Undead (any troll)', 'undead'], ['swarm of tiny beasts', 'swarm'], ['a pack of beasts', 'beast'], ['two monstrosities', 'monstrosity'], ['BEAST', 'beast']])('reads %s', (type, id) => expect(kindOf(type).id).toBe(id));
  it('treats a text without a kind as a humanoid and keeps the text', () => { expect(knownKind('Goblin')).toBeUndefined(); expect(kindOf('Goblin').id).toBe('humanoid'); expect(detailOf('Goblin')).toBe('Goblin'); expect(joinKind('Humanoid', detailOf('Goblin'))).toBe('Humanoid (Goblin)'); });
  it('changes the kind and keeps the tribe', () => { expect(joinKind('Undead', detailOf('Humanoid (gnoll)'))).toBe('Undead (gnoll)'); expect(joinKind('Beast', detailOf('Beast'))).toBe('Beast'); expect(joinKind('Beast', '')).toBe('Beast'); });
  it('lets a person type several words, one letter at a time', () => {
    let type = 'Humanoid'; for (const letter of 'frost troll') type = joinKind('Humanoid', detailOf(type) + letter);
    expect(type).toBe('Humanoid (frost troll)');
  });
  it('gives a saved NPC the picture of its kind and keeps the look that the GM chose', () => {
    const n = readEntry({ ...blankNpc(MONSTERS.find((m) => m.name === 'Raptor')), style: 'mage/fire' })!;
    expect(styleOf(n)).toEqual({ cls: 'mage', sub: 'fire', kind: 'beast' });
    expect(KINDS).toHaveLength(15);
  });
});
