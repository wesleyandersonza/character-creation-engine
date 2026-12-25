/** What changes in a fight: hit points, the turn, spell slots and powers. Nothing here rolls dice. It only keeps count. */
import { getSpell, type Spell } from './magic';
import type { Cost, Use } from './uses';
import type { Work } from './work';

export interface Fight {
  /** Lost hit points, so that a new level does not disturb the number. */ hurt: number; temp: number; used: Record<string, number>; /** Used slots of each spell level. */ slots: number[]; pact: number; dice: number;
  action: boolean; bonus: boolean; reaction: boolean; moved: number; /** Extra feet from Dash. */ dash: number; /** Attacks that are left in the Attack action. */ hits: number; round: number;
  good: number; bad: number; /** The spell that needs concentration. */ conc: string; states: string[];
}
export const calm = (): Fight => ({ hurt: 0, temp: 0, used: {}, slots: [], pact: 0, dice: 0, action: false, bonus: false, reaction: false, moved: 0, dash: 0, hits: 0, round: 1, good: 0, bad: 0, conc: '', states: [] });
export function readFight(x: unknown): Fight | null {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null; const r = x as Record<string, unknown>, n = (v: unknown, max = 9999) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0), used = r.used && typeof r.used === 'object' ? Object.entries(r.used as object).slice(0, 60).map(([k, v]) => [k.slice(0, 40), n(v)]) : [];
  return { hurt: n(r.hurt), temp: n(r.temp), used: Object.fromEntries(used), slots: (Array.isArray(r.slots) ? r.slots : []).slice(0, 9).map((v) => n(v, 9)), pact: n(r.pact, 9), dice: n(r.dice, 20), action: r.action === true, bonus: r.bonus === true, reaction: r.reaction === true, moved: n(r.moved), dash: n(r.dash), hits: n(r.hits, 9), round: Math.max(1, n(r.round)), good: n(r.good, 3), bad: n(r.bad, 3), conc: typeof r.conc === 'string' && getSpell(r.conc) ? r.conc : '', states: (Array.isArray(r.states) ? r.states : []).filter((s): s is string => typeof s === 'string').slice(0, 20).map((s) => s.slice(0, 40)) };
}
const pay = (cost: Cost): Partial<Fight> => (cost === 'free' ? {} : { [cost]: true });
export const hpNow = (f: Fight, max: number) => Math.max(0, max - f.hurt);
/** Damage takes temporary hit points first. At 0 hit points, it counts as a failed death save. */
export function damage(f: Fight, n: number, max: number): Fight { if (n <= 0) return f; if (hpNow(f, max) === 0) return { ...f, bad: Math.min(3, f.bad + 1) }; const soft = Math.min(f.temp, n), hurt = Math.min(max, f.hurt + n - soft); return { ...f, temp: f.temp - soft, hurt, ...(hurt >= max ? { conc: '' } : {}) }; }
export const heal = (f: Fight, n: number, max: number): Fight => (n <= 0 ? f : { ...f, hurt: Math.max(0, Math.min(f.hurt, max) - n), good: 0, bad: 0 });
export const nextTurn = (f: Fight): Fight => ({ ...f, action: false, bonus: false, reaction: false, moved: 0, dash: 0, hits: 0, round: f.round + 1 });
/** How many attacks one Attack action has. */
export const attacksOf = (w: Work) => { const row = w.table.find(([k]) => k.startsWith('Attacks in one action'))?.[1]; return Math.max(Number(row) || 1, w.sources.some((s) => s.features.some((q) => q.name === 'Extra Attack')) ? 2 : 1); };
/** The first attack uses the action. The others belong to the same action. */
export const attack = (f: Fight, n: number): Fight => (f.hits > 0 ? { ...f, hits: f.hits - 1 } : { ...f, action: true, hits: n - 1 });
export const left = (f: Fight, u: Use) => Math.max(0, u.max - (f.used[u.id] ?? 0));
export const spend = (f: Fight, u: Use, n = 1): Fight => ({ ...f, used: { ...f.used, [u.id]: Math.max(0, Math.min(u.max, (f.used[u.id] ?? 0) + n)) }, ...(n > 0 ? pay(u.cost) : {}), ...(n > 0 && u.id === 'surge' ? { action: false, hits: 0 } : {}) });

// ---- Spells ----
export const costOf = (s: Spell): Cost => (/bonus/i.test(s.time) ? 'bonus' : /reaction/i.test(s.time) ? 'reaction' : /^1 action/i.test(s.time) ? 'action' : 'free');
export interface Slot { id: string; level: number; pact?: boolean; left: number; max: number }
export function slotsOf(f: Fight, w: Work): Slot[] { const p = w.magics.find((m) => m.cls === 'warlock')?.magic, n = p?.slots.at(-1) ?? 0; return [...w.slots.map((max, i): Slot => ({ id: `s${i + 1}`, level: i + 1, max, left: Math.max(0, max - (f.slots[i] ?? 0)) })).filter((s) => s.max > 0), ...(p ? [{ id: 'pact', level: p.max, pact: true, max: n, left: Math.max(0, n - f.pact) }] : [])].sort((a, b) => a.level - b.level); }
export const takeSlot = (f: Fight, s: Slot, n = 1): Fight => { if (s.pact) return { ...f, pact: Math.max(0, Math.min(s.max, f.pact + n)) }; const slots = Array.from({ length: 9 }, (_, i) => f.slots[i] ?? 0); slots[s.level - 1] = Math.max(0, Math.min(s.max, slots[s.level - 1] + n)); return { ...f, slots }; };
/** Casts a spell: it uses the slot, the action, and the concentration if the spell needs it. A cantrip and a ritual need no slot. */
export const cast = (f: Fight, s: Spell, slot?: Slot, ritual = false): Fight => ({ ...(slot ? takeSlot(f, slot) : f), ...(ritual ? {} : pay(costOf(s))), ...(s.conc ? { conc: s.id } : {}) });

// ---- Rests ----
export const shortRest = (f: Fight, uses: Use[]): Fight => ({ ...f, pact: 0, used: Object.fromEntries(Object.entries(f.used).filter(([k]) => uses.find((u) => u.id === k)?.rest !== 'short')), action: false, bonus: false, reaction: false, moved: 0, dash: 0, hits: 0, round: 1 });
/** Everything comes back, and half of the Hit Dice (at least one). */
export const longRest = (f: Fight, level: number): Fight => ({ ...calm(), dice: Math.max(0, f.dice - Math.max(1, Math.floor(level / 2))), states: f.states });
