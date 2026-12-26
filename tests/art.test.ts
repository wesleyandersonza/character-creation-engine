import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FEET, person, PW } from '../src/tavern/art/people';
import { Pic, ramp } from '../src/tavern/art/px';
import { hueOf } from '../src/tavern/looks';
import { RH, RW, SEATS, seatBox, seatsFor } from '../src/tavern/art/room';
import { CLASSES, RACE_LIST, RACES } from '../src/tavern/basics';

it('has a woodcut for every race and class, and keeps the files small', () => { for (const n of [...RACES, ...CLASSES].map((x) => x.id).concat('mug')) { const f = `src/tavern/icons/${n}.png`; expect(existsSync(f), n).toBe(true); expect(statSync(f).size, n).toBeLessThan(25_000); } });
describe('people', () => {
  const ink = (p: Pic) => { let n = 0; for (let i = 3; i < p.d.length; i += 4) if (p.d[i]) n++; return n; };
  it('can be drawn for every race and class, and always stand on the same line', () => {
    const seen = new Set<string>();
    for (const r of RACE_LIST) for (const c of CLASSES) {
      const h = { id: 'one', race: r.id, cls: c.id }, p = person(h, 'front'); expect(ink(p), `${r.id} ${c.id}`).toBeGreaterThan(250); seen.add(`${r.id.split('/')[0]}${p.d.join('')}`);
      let last = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < PW; x++) if (p.has(x, y)) last = y; expect(Math.abs(last - FEET), `${r.id} ${c.id}`).toBeLessThanOrEqual(2);
    }
    expect(seen.size).toBeGreaterThanOrEqual(9 * 12);
  });
  it('move their legs while they walk, and look the same every time', () => { const h = { id: 'x', race: 'human', cls: 'ranger' }; expect(person(h, 'side', 1).d.join()).not.toBe(person(h, 'side', 5).d.join()); expect(person({ ...h }, 'side', 1).d.join()).toBe(person(h, 'side', 1).d.join()); });
});
it('has chairs that do not cover each other, inside the picture', () => {
  expect(seatsFor(true)).toHaveLength(13); expect(seatsFor(false)).toHaveLength(4);
  for (const [i, a] of SEATS.entries()) { const b = seatBox(i); expect(b.x >= 0 && b.x + b.w <= RW && b.y >= 0 && b.y + b.h <= RH, String(i)).toBe(true); for (const c of SEATS.slice(i + 1)) if (c.view === a.view && c.main === a.main) expect(Math.abs(a.x - c.x)).toBeGreaterThanOrEqual(24); }
});
it('gives each floor its own steady colour', () => { expect(hueOf('ground')).toBe(hueOf('ground')); expect(hueOf('some-campaign')).toBe(hueOf('some-campaign')); expect(ramp(hueOf('x'))).toHaveLength(5); });
