import type { Character, SpellPick } from './character';
import type { Caster, Derived } from './engine';
import { getClass } from './classes';
import { getRace, getSubrace } from './races';
import { getFeat } from './feats';
import { getSpell, type Spell } from './spells';

const mine = (c: Character, k: Caster) => c.spells.filter((s) => s.cls === k.cls).map((p) => ({ p, s: getSpell(p.id) })).filter((r): r is { p: SpellPick; s: Spell } => !!r.s);
/** Counts what the player has chosen for one class, and what the class allows. */
export function counts(c: Character, k: Caster) {
  const list = mine(c, k), top = k.casting.slots(k.level).length;
  const cantrips = list.filter((r) => r.s.level === 0).length;
  const normal = list.filter((r) => r.s.level > 0 && (k.casting.progress !== 'pact' || r.s.level <= top));
  const special = k.casting.progress === 'pact' ? Array.from({ length: Math.max(0, k.maxLevel - Math.max(5, top)) }, (_, i) => i + 6).filter((l) => !list.some((r) => r.s.level === l)) : [];
  return { cantrips, spells: k.known !== undefined ? normal.length : normal.filter((r) => r.p.prepared).length, limit: k.known ?? k.prepared ?? 0, special };
}
function spellTodo(c: Character, d: Derived): string[] {
  return d.casters.flatMap((k) => {
    const n = counts(c, k), out: string[] = [];
    const more = (x1: number, word: string) => `Choose ${x1} more ${k.name.toLowerCase()} ${word}${x1 > 1 ? 's' : ''}.`;
    if (n.cantrips < k.cantrips) out.push(more(k.cantrips - n.cantrips, 'cantrip'));
    if (n.spells < n.limit) out.push(k.known !== undefined ? more(n.limit - n.spells, 'spell') : `Prepare ${n.limit - n.spells} more ${k.name.toLowerCase()} spell${n.limit - n.spells > 1 ? 's' : ''}.`);
    for (const l of n.special) out.push(`Choose one level ${l} spell for your warlock.`);
    return out;
  });
}

/** What is still missing, in plain words, by step. */
export function todo(c: Character, d: Derived): { step: string; text: string }[] {
  const out: { step: string; text: string }[] = [];
  const add = (step: string, text: string) => out.push({ step, text });
  const race = getRace(c.race), sub = getSubrace(race, c.subrace);
  if (race.subraces.length && !sub) add('race', `Choose a subrace for your ${race.name.toLowerCase()}.`);
  const slots = [...(race.abilityChoice ?? []), ...(sub?.abilityChoice ?? [])].length;
  if (c.raceBonus.slice(0, slots).filter(Boolean).length < slots) add('race', 'Choose which abilities your race raises.');
  const rs = (race.skillChoice?.count ?? 0) + (sub?.skillChoice?.count ?? 0);
  if (c.raceSkills.length < rs) add('race', `Choose ${rs - c.raceSkills.length} more skill${rs - c.raceSkills.length > 1 ? 's' : ''} from your race.`);
  for (const e of c.classes) if (e.level >= getClass(e.id).subclassLevel && !e.sub) add('class', `Choose a ${getClass(e.id).subclassWord.toLowerCase()} for your ${getClass(e.id).name.toLowerCase()}.`);
  const need = getClass(c.classes[0].id).skills.choose - c.classSkills.length;
  if (need > 0) add('skills', `Choose ${need} more skill${need > 1 ? 's' : ''} from your class.`);
  if (c.background === 'custom' && c.backgroundSkills.length < 2) add('skills', 'Choose two skills for your custom background.');
  for (const a of d.asiLevels) { const p = c.asi[a.key]; if (!p || (p.kind === 'asi' ? !p.a || !p.b : !p.feat || (getFeat(p.feat)?.ability && !p.featAbility))) add('options', `Finish your ability score improvement for ${a.name.toLowerCase()} level ${a.level}.`); }
  for (const o of d.choices) if (o.picked.length < o.count) add('options', `Choose ${o.count - o.picked.length} more ${o.choice.noun}${o.count - o.picked.length > 1 ? 's' : ''} (${o.choice.name}).`);
  for (const t of spellTodo(c, d)) add('spells', t);
  if (!c.items.length) add('gear', 'Take the starting equipment, or add your own.');
  if (!c.name.trim()) add('story', 'Give your character a name.');
  return out;
}

