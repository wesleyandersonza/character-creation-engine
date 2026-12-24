import type { Character, Npc } from './character';
import { derive, MANA_COST } from './engine';

/** What happens to a character during a game. Each function returns a new copy. */
export interface Outcome { c: Character; say: string }

export function damage(c: Character, amount: number): Outcome {
  const d = derive(c);
  const fromTemp = Math.min(c.tempHp, amount), rest = amount - fromTemp;
  const before = d.hp, hp = Math.max(0, before - rest);
  const next: Character = { ...c, tempHp: c.tempHp - fromTemp, hp };
  let say = `You take ${amount} damage. You have ${hp} of ${d.hpMax.value} hit points.`;
  if (before > 0 && hp === 0) {
    next.death = { ok: 0, fail: 0 };
    if (rest - before >= d.hpMax.value) say = 'The damage is so high that your character dies at once. Talk to your GM.';
    else say = 'You are at 0 hit points and fall unconscious. Roll a death saving throw at the start of each of your turns.';
    if (c.concentration) { next.concentration = ''; say += ` You lose concentration on ${c.concentration}.`; }
  } else if (before === 0 && rest > 0) {
    next.death = { ...c.death, fail: Math.min(3, c.death.fail + 1) };
    say = 'Damage at 0 hit points counts as one failed death saving throw. A critical hit counts as two.';
  } else if (c.concentration && amount > 0) {
    say += ` To keep concentration on ${c.concentration}, make a Constitution saving throw. The DC is ${Math.max(10, Math.floor(amount / 2))}.`;
  }
  return { c: next, say };
}
export function heal(c: Character, amount: number): Outcome {
  const d = derive(c), hp = Math.min(d.hpMax.value, d.hp + amount);
  return { c: { ...c, hp, death: hp > 0 ? { ok: 0, fail: 0 } : c.death }, say: `You regain ${hp - d.hp} hit points. You have ${hp} of ${d.hpMax.value}.` };
}
export function giveTemp(c: Character, amount: number): Outcome {
  const tempHp = Math.max(c.tempHp, amount);
  return { c: { ...c, tempHp }, say: amount > c.tempHp ? `You have ${tempHp} temporary hit points.` : `You keep your ${tempHp} temporary hit points, because that is the higher number.` };
}
export function deathSave(c: Character, roll: number): Outcome {
  if (roll === 20) return { c: { ...c, hp: 1, death: { ok: 0, fail: 0 } }, say: 'You rolled a 20. You wake up with 1 hit point.' };
  const ok = Math.min(3, c.death.ok + (roll >= 10 ? 1 : 0));
  const fail = Math.min(3, c.death.fail + (roll === 1 ? 2 : roll < 10 ? 1 : 0));
  const say = ok >= 3 ? 'That is your third success. You are stable. You are unconscious, but you no longer roll.'
    : fail >= 3 ? 'That is your third failure. Your character dies. Talk to your GM about what happens next.'
      : roll >= 10 ? `You rolled ${roll}. That is a success. You have ${ok} of 3.` : roll === 1 ? `You rolled a 1. That counts as two failures. You have ${fail} of 3.` : `You rolled ${roll}. That is a failure. You have ${fail} of 3.`;
  return { c: { ...c, death: { ok, fail } }, say };
}

function restore(c: Character, long: boolean): Character {
  const d = derive(c);
  const used = { ...c.used };
  for (const r of d.resources) if (long || r.reset === 'short') delete used[r.key];
  for (const f of d.features) if (f.uses && (long || f.uses.reset === 'short')) delete used[f.key];
  return { ...c, used, pactUsed: 0 };
}
/** Spends Hit Dice. "rolled" holds the results that the player or the app rolled. */
export function shortRest(c: Character, dice: { cls: string; rolls: number[] }[]): Outcome {
  const d = derive(c);
  let healed = 0;
  const hitDiceUsed = { ...c.hitDiceUsed };
  for (const x of dice) for (const r of x.rolls) { healed += Math.max(0, r + d.mod.con); hitDiceUsed[x.cls] = (hitDiceUsed[x.cls] ?? 0) + 1; }
  const hp = Math.min(d.hpMax.value, d.hp + healed);
  const next = { ...restore(c, false), hitDiceUsed, hp, death: hp > 0 ? { ok: 0, fail: 0 } : c.death };
  return { c: next, say: `You finish a short rest. ${healed ? `You regain ${hp - d.hp} hit points.` : 'You did not spend any Hit Dice.'} Features that return after a short rest are ready.` };
}
export function longRest(c: Character): Outcome {
  const d = derive(c);
  let back = Math.max(1, Math.floor(d.level / 2));
  const hitDiceUsed = { ...c.hitDiceUsed };
  for (const h of [...d.hitDice].sort((a, b) => b.die - a.die)) { const n = Math.min(back, h.used); hitDiceUsed[h.cls] = h.used - n; back -= n; }
  const next: Character = { ...restore(c, true), hp: null, tempHp: 0, hitDiceUsed, slotsUsed: [], manaUsed: 0, death: { ok: 0, fail: 0 }, concentration: '', exhaustion: Math.max(0, c.exhaustion - 1) };
  return { c: next, say: 'You finish a long rest. Your hit points, spell slots and features are ready. You regain up to half of your Hit Dice.' };
}

export interface SlotChoice { kind: 'slot' | 'pact' | 'mana'; level: number; left: number; label: string }
/** The slots that can pay for a spell of this level right now. */
export function slotChoices(c: Character, spellLevel: number): SlotChoice[] {
  const d = derive(c), out: SlotChoice[] = [];
  if (c.useMana && d.mana) {
    const left = d.mana - c.manaUsed;
    d.slots.forEach((n, i) => { const l = i + 1; if (n && l >= spellLevel) out.push({ kind: 'mana', level: l, left: Math.floor(left / MANA_COST[l]), label: `Level ${l} for ${MANA_COST[l]} mana` }); });
  } else d.slots.forEach((n, i) => { const l = i + 1, left = n - (c.slotsUsed[i] ?? 0); if (n && l >= spellLevel) out.push({ kind: 'slot', level: l, left, label: `Level ${l} slot, ${left} left` }); });
  if (d.pact.count && d.pact.level >= spellLevel) { const left = d.pact.count - c.pactUsed; out.push({ kind: 'pact', level: d.pact.level, left, label: `Shadow magic slot (level ${d.pact.level}), ${left} left` }); }
  return out;
}
export function spendSlot(c: Character, s: SlotChoice, by = 1): Character {
  if (s.kind === 'pact') return { ...c, pactUsed: Math.max(0, c.pactUsed + by) };
  if (s.kind === 'mana') return { ...c, manaUsed: Math.max(0, c.manaUsed + by * MANA_COST[s.level]) };
  const slotsUsed = Array.from({ length: 9 }, (_, i) => c.slotsUsed[i] ?? 0);
  slotsUsed[s.level - 1] = Math.max(0, slotsUsed[s.level - 1] + by);
  return { ...c, slotsUsed };
}

export function npcDamage(n: Npc, amount: number): Npc {
  const t = Math.min(n.tempHp, amount);
  return { ...n, tempHp: n.tempHp - t, hpNow: Math.max(0, n.hpNow - (amount - t)) };
}
export const npcHeal = (n: Npc, amount: number): Npc => ({ ...n, hpNow: Math.min(n.hp, n.hpNow + amount) });
