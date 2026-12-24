import { describe, expect, it } from 'vitest';
import { contrast, palette } from '../src/theme/palette';
import { CLASSES } from '../src/rules/classes';
import { damageTypes, WEAPONS } from '../src/rules/equipment';
import { STATBLOCKS } from '../src/rules/creatures';
import { SPELLS, spellDice } from '../src/rules/spells';
import { rollD20, rollDice } from '../src/rules/dice';
import { DICE, solid } from '../src/dice/solids';
import { crowd, LAND, nameOf, plan, pose, reads, ROLL, SETTLE, TOTAL } from '../src/dice/plan';
import { DESIGNS, looksOf, paintFor, type Look } from '../src/dice/looks';

const FACES: Record<number, [number, number]> = { 4: [4, 3], 6: [6, 4], 8: [8, 3], 10: [10, 4], 12: [12, 5], 20: [20, 3] };
const trays = [[330, 170], [460, 208], [460, 288]];
/** Every quantity of each kind of die that a weapon, spell, creature or rest can ask for. A critical hit rolls the dice of an attack twice. */
function needed() {
  const need = new Map<number, Set<number>>(DICE.map((d) => [d, new Set([1])]));
  const add = (text: string, twice: boolean) => { const n = new Map<number, number>(); for (const [, k, s] of text.matchAll(/(\d*)d(\d+)/g)) n.set(Number(s), (n.get(Number(s)) ?? 0) + Number(k || 1)); for (const [s, k] of n) { need.get(s)!.add(k); if (twice) need.get(s)!.add(k * 2); } };
  for (const w of WEAPONS) add(w.dice, true);
  for (const s of STATBLOCKS) for (const a of s.actions) if (a.dice) add(a.dice, a.hit !== undefined);
  for (const s of SPELLS) for (let slot = s.level; slot <= 9; slot++) for (const level of [1, 5, 11, 17]) for (const r of spellDice(s, slot, level, 0)) { add(r.dice, !!s.attack); if (!s.attack && r.count > 1) add(Array(r.count).fill(r.dice).join('+'), false); }
  for (const c of CLASSES) for (let k = 1; k <= 20; k++) need.get(c.hitDie)!.add(k);
  need.get(20)!.add(2);
  return need;
}

describe('dice', () => {
  it('has six correct shapes, and opposite faces add up as on real dice', () => {
    for (const s of DICE) {
      const d = solid(s); expect(d.faces, `d${s}`).toHaveLength(FACES[s][0]); expect(d.faces.every((f) => f.v.length === FACES[s][1]), `d${s} corners`).toBe(true);
      expect([...d.label].sort((a, b) => a - b)).toEqual(Array.from({ length: s }, (_, i) => i + 1));
      if (s > 4) d.faces.forEach((f, i) => { const back = d.faces.findIndex((g) => g.n.every((v, k) => Math.abs(v + f.n[k]) < 1e-3)); expect(d.label[i] + d.label[back], `d${s}`).toBe(s + 1); });
    }
  });
  it('rolls for three seconds and settles for one second', () => { expect([ROLL, SETTLE, TOTAL]).toEqual([3, 1, 4]); expect(LAND).toBeGreaterThan(3); expect(LAND).toBeLessThan(4); });
  it('shows every number of every die', () => {
    for (const s of DICE) for (let value = 1; value <= s; value++) { const p = plan([{ sides: s, value }], 460, 208); expect(reads(p, p.paths[0]), `d${s} shows ${value}`).toBe(value); }
  });
  it('has a standard roll for every combination in the app, inside the tray and with space between the dice', () => {
    const crowds = new Set<string>();
    for (const [sides, counts] of needed()) for (const n of counts) for (const [w, h] of n > 12 ? trays.slice(2) : trays.slice(0, 2)) {
      const dice = Array.from({ length: n }, (_, i) => ({ sides, value: (i % sides) + 1 })), p = plan(dice, w, h), name = `${n}d${sides} ${w}x${h}`; crowds.add(`${sides} ${crowd(n)}`);
      const end = p.paths.map((d) => pose(p, d, TOTAL));
      p.paths.forEach((d, i) => { expect(reads(p, d), name).toBe(dice[i].value); });
      for (const e of end) { expect(e.x, name).toBeGreaterThan(0.95); expect(e.x, name).toBeLessThan(p.width - 0.95); expect(e.z, name).toBeGreaterThan(1.3); expect(e.z, name).toBeLessThan(p.depth - 0.7); }
      let near = 9; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) near = Math.min(near, Math.hypot(end[i].x - end[j].x, end[i].z - end[j].z)); expect(near, `${name} is not crowded`).toBeGreaterThan(1.7);
      // Every die moves during the three seconds, and lies still at the end.
      p.paths.forEach((d, i) => { const z = pose(p, d, 3.99); let way = 0; for (let t = 0.2; t < 3; t += 0.2) { const a = pose(p, d, t), b = pose(p, d, t + 0.2); way += Math.hypot(a.x - b.x, a.z - b.z); } expect(way, `${name} rolls`).toBeGreaterThan(6); expect(Math.hypot(z.x - end[i].x, z.z - end[i].z), `${name} rests`).toBeLessThan(0.06); });
    }
    expect(crowds.size).toBeGreaterThanOrEqual(26);
  }, 30_000);
  it('makes the same roll for the same dice, whatever the numbers are', () => {
    const a = plan([{ sides: 6, value: 1 }, { sides: 6, value: 2 }], 460, 208), b = plan([{ sides: 6, value: 5 }, { sides: 6, value: 6 }], 460, 208);
    for (const t of [0.5, 1.5, 3, 4]) expect(pose(a, a.paths[1], t).x).toBeCloseTo(pose(b, b.paths[1], t).x, 5);
  });
  it('leaves the first d20 on the tray for advantage', () => {
    const first = plan([{ sides: 20, value: 7 }], 460, 208), both = plan([{ sides: 20, value: 7, still: true }, { sides: 20, value: 18 }], 460, 208);
    const a = pose(first, first.paths[0], TOTAL), b = pose(both, both.paths[0], 0.1);
    expect(a.x * first.size).toBeCloseTo(b.x * both.size, 0); expect(both.paths.map((d) => reads(both, d))).toEqual([7, 18]);
  });
  it('keeps a list of the dice for the tray', () => {
    expect(nameOf(rollDice('x', '2d6+1d8+3').set)).toBe('2d6+1d8'); expect(rollDice('x', '2d6', true).set).toHaveLength(4);
    const r = rollD20('x', 2, 'adv'); expect(r.set.filter((d) => !d.out).map((d) => d.value)).toContain(r.d20);
  });
  it('has a design for every damage type, with numbers that are easy to read', () => {
    for (const t of damageTypes) expect(looksOf(t), t).toEqual([t.toLowerCase()]);
    expect(looksOf('fire and necrotic')).toEqual(['fire', 'necrotic']); expect(looksOf('healing, first target')).toEqual(['healing']); expect(looksOf('temporary hit points')).toEqual(['ward']); expect(looksOf('chosen type')).toEqual(['plain']);
    for (const c of CLASSES) for (const s of c.subclasses) for (const tone of ['light', 'dark'] as const) { const q = paintFor('plain', palette(c.id, s.id, tone)); expect(contrast(q.ink, q.shades[17]), `${c.id}/${s.id}`).toBeGreaterThanOrEqual(4.5); }
    for (const l of Object.keys(DESIGNS) as Look[]) { const q = paintFor(l, palette('mage', undefined, 'light')); expect(contrast(q.ink, q.shades[17]), l).toBeGreaterThanOrEqual(4.5); }
  });
});
