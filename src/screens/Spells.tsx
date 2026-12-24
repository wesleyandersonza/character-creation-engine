import { useEffect, useState } from 'react';
import type { Character, SpellPick } from '../rules/character';
import { uid } from '../rules/character';
import type { Caster, Derived } from '../rules/engine';
import { signed } from '../rules/engine';
import type { Ability } from '../rules/types';
import { getSpell, levelName, SPELL_LISTS, spellDice, SPELLS, type Spell } from '../rules/spells';
import { ABILITY_NAMES } from '../rules/skills';
import { slotChoices, spendSlot, type SlotChoice } from '../rules/play';
import { undo } from '../app/store';
import { Btn, Dialog, Field, Fold, Panel, Pick, rollCheck, rollDamage, say, Select, Stepper, Toggle } from '../ui/kit';
import { Rich, x, xStat } from '../ui/explain';
import type { Edit } from './Builder';

interface Props { c: Character; d: Derived; edit: Edit }
export const hasMagic = (c: Character, d: Derived) => d.casters.length > 0 || d.granted.length > 0 || c.spells.length > 0 || c.customSpells.length > 0;

const mine = (c: Character, k: Caster) => c.spells.filter((s) => s.cls === k.cls).map((p) => ({ p, s: getSpell(p.id) })).filter((r): r is { p: SpellPick; s: Spell } => !!r.s);
/** Counts what the player has chosen for one class, and what the class allows. */
function counts(c: Character, k: Caster) {
  const list = mine(c, k), top = k.casting.slots(k.level).length;
  const cantrips = list.filter((r) => r.s.level === 0).length;
  const normal = list.filter((r) => r.s.level > 0 && (k.casting.progress !== 'pact' || r.s.level <= top));
  const special = k.casting.progress === 'pact' ? Array.from({ length: Math.max(0, k.maxLevel - Math.max(5, top)) }, (_, i) => i + 6).filter((l) => !list.some((r) => r.s.level === l)) : [];
  return { cantrips, spells: k.known !== undefined ? normal.length : normal.filter((r) => r.p.prepared).length, limit: k.known ?? k.prepared ?? 0, special };
}
export function spellTodo(c: Character, d: Derived): string[] {
  return d.casters.flatMap((k) => {
    const n = counts(c, k), out: string[] = [];
    const more = (x1: number, word: string) => `Choose ${x1} more ${k.name.toLowerCase()} ${word}${x1 > 1 ? 's' : ''}.`;
    if (n.cantrips < k.cantrips) out.push(more(k.cantrips - n.cantrips, 'cantrip'));
    if (n.spells < n.limit) out.push(k.known !== undefined ? more(n.limit - n.spells, 'spell') : `Prepare ${n.limit - n.spells} more ${k.name.toLowerCase()} spell${n.limit - n.spells > 1 ? 's' : ''}.`);
    for (const l of n.special) out.push(`Choose one level ${l} spell for your warlock.`);
    return out;
  });
}

let fullText: Record<string, string[]> | undefined;
function FullText({ id }: { id: string }) {
  const [t, setT] = useState<string[] | undefined>(fullText?.[id]);
  const [failed, setFailed] = useState(false);
  useEffect(() => { let live = true; if (!fullText) import('../rules/spells/full.json').then((m) => { fullText = m.default as unknown as Record<string, string[]>; if (live) setT(fullText[id] ?? []); }).catch(() => live && setFailed(true)); return () => { live = false; }; }, [id]);
  if (failed) return <p>The full text could not load. Connect to the internet once, then try again.</p>;
  if (!t) return <p>The text is loading.</p>;
  return <>{t.map((p, i) => <p key={i}>{p}</p>)}<p className="soft">This text is from the System Reference Document 5.1 by Wizards of the Coast, used under the Creative Commons Attribution 4.0 licence.</p></>;
}
export function SpellDetails({ s }: { s: Spell }) {
  return (
    <>
      <dl className="facts">
        <div><dt>Time</dt><dd>{s.time}</dd></div><div><dt>Range</dt><dd>{s.range}</dd></div><div><dt>Lasts</dt><dd>{s.duration}</dd></div><div {...x('components')}><dt>Needs</dt><dd>{s.comps || 'Nothing'}</dd></div>
      </dl>
      <p><Rich text={s.text} /></p>
      <p className="soft">{levelName(s.level)}, {s.school.toLowerCase()}.{s.alias ? ` The handbook calls this spell “${s.alias}”.` : ''} {s.src === 'hb' ? `Heroes Handbook, page ${s.page}.` : s.src === 'other' ? 'This spell is not in the open rules. Check your Player’s Handbook for the full text.' : ''}</p>
      {s.src === 'srd' && <Fold title="Read the full rules text"><FullText id={s.id} /></Fold>}
    </>
  );
}
const Marks = ({ s }: { s: Spell }) => <>{s.conc && <span className="tag" {...x('concentration')}>Concentration</span>}{s.ritual && <span className="tag" {...x('ritual')}>Ritual</span>}</>;

/** The numbers to use for a spell that no class of the character gives. */
function numbersFor(d: Derived, cls: string): { ability: Ability; dc: number; hit: number } {
  const k = d.casters.find((q) => q.cls === cls) ?? d.casters[0];
  if (k) return { ability: k.ability, dc: k.dc.value, hit: k.attack.value };
  const ability = (['int', 'wis', 'cha'] as Ability[]).sort((a, b) => d.mod[b] - d.mod[a])[0];
  return { ability, dc: 8 + d.prof + d.mod[ability], hit: d.prof + d.mod[ability] };
}

export function useCast({ c, d, edit }: Props) {
  const [asking, setAsking] = useState<{ s: Spell; cls: string } | null>(null);
  const finish = (s: Spell, cls: string, slot?: SlotChoice) => {
    setAsking(null);
    const n = numbersFor(d, cls), level = slot?.level ?? Math.max(s.level, 1);
    let next = slot ? spendSlot(c, slot) : c;
    if (s.conc) next = { ...next, concentration: s.name };
    if (next !== c) edit(() => next);
    const dice = spellDice(s, level, d.level, d.mod[n.ability]);
    const what = (t: string) => (!t || /heal|hit points/i.test(t) ? t : / to you$/.test(t) ? t.replace(' to you', ' damage to you') : `${t} damage`);
    const damage = dice.map((r) => ({ label: `${s.name}, ${r.dice} ${what(r.type)}`, text: r.dice }));
    const total = Math.max(1, ...dice.map((r) => r.count));
    const attack = (i: number) => rollCheck(total > 1 ? `${s.name}: to hit, ${i} of ${total}` : `${s.name}: to hit`, n.hit, { damage, next: i < total ? { label: `Next attack (${i + 1} of ${total})`, run: () => attack(i + 1) } : undefined });
    const text = [`You cast ${s.name}${slot ? ` with a level ${slot.level} ${slot.kind === 'mana' ? 'mana payment' : 'slot'}` : ''}.`,
      s.save ? `The target makes a ${ABILITY_NAMES[s.save[0]]} saving throw. The DC is ${n.dc}.${/half/i.test(s.save[1]) ? ' On a success it takes half damage.' : ''}` : '',
      s.conc ? `You now concentrate on this spell.${c.concentration && c.concentration !== s.name ? ` ${c.concentration} ends.` : ''}` : ''].filter(Boolean).join(' ');
    say(text, next !== c ? () => undo(c.id) : undefined, [
      ...(s.attack ? [{ label: `To hit ${signed(n.hit)}`, run: () => void attack(1) }] : []),
      ...(!s.attack ? dice.map((r, i) => ({ label: `Roll ${r.dice} ${what(r.type)}${r.count > 1 ? ` (${r.count} times)` : ''}`, run: () => void rollDamage(damage[i].label, r.count > 1 ? Array(r.count).fill(r.dice).join('+') : r.dice) })) : []),
    ]);
  };
  const cast = (s: Spell, cls: string) => (s.level === 0 ? finish(s, cls) : setAsking({ s, cls }));
  const options = asking ? slotChoices(c, asking.s.level) : [];
  const dialog = asking && (
    <Dialog title={`Cast ${asking.s.name}`} close={() => setAsking(null)}>
      <p>Choose the slot that you want to use. {options.length > 1 ? 'A higher slot makes some spells stronger.' : ''}</p>
      <div className="stack">
        {options.map((o) => <Btn key={o.kind + o.level} look={o.left > 0 && o === options.find((q) => q.left > 0) ? 'main' : undefined} disabled={o.left <= 0} onClick={() => finish(asking.s, asking.cls, o)}>{o.label}</Btn>)}
        {!options.some((o) => o.left > 0) && <p><b>You have no free slot for this spell.</b> A rest gives your slots back.</p>}
        <Btn onClick={() => finish(asking.s, asking.cls)}>Cast without a slot{asking.s.ritual ? ', as a ritual' : ''}</Btn>
        <p className="soft">Some features and items let you cast without a slot. A ritual takes 10 minutes longer.</p>
      </div>
    </Dialog>
  );
  return { cast, dialog };
}

export function Slots({ c, d, edit }: Props) {
  if (!d.slots.length && !d.pact.count) return null;
  const row = (label: string, max: number, used: number, choice: SlotChoice, k: string) => (
    <li key={label}>
      <span className="slot-name" {...x(k)}><b>{label}</b><span>{max - used} of {max} left</span></span>
      <span className="pips" aria-hidden="true">{Array.from({ length: max }, (_, i) => <i key={i} className={i < max - used ? 'full' : ''} />)}</span>
      <span className="row tight"><Btn disabled={used >= max} onClick={() => edit(spendSlot(c, choice))} aria-label={`Use one: ${label}`}>Use</Btn><Btn disabled={used <= 0} onClick={() => edit(spendSlot(c, choice, -1))} aria-label={`Restore one: ${label}`}>Restore</Btn></span>
    </li>
  );
  return (
    <Panel title={c.useMana && d.mana ? 'Mana and slots' : 'Spell slots'} k={c.useMana && d.mana ? 'mana' : 'slot'} tip="A slot is used when you cast a spell. The sheet does this for you. Use these buttons to correct the number.">
      <ul className="slots">
        {c.useMana && d.mana > 0
          ? <li><Stepper label="Mana left" value={Math.max(0, d.mana - c.manaUsed)} set={(n) => edit({ manaUsed: d.mana - n }, 'mana')} min={0} max={d.mana} by={[1, 5]} show={`${Math.max(0, d.mana - c.manaUsed)} of ${d.mana}`} k="mana" /></li>
          : d.slots.map((n, i) => (n ? row(`Level ${i + 1}`, n, Math.min(n, c.slotsUsed[i] ?? 0), { kind: 'slot', level: i + 1, left: 0, label: '' }, 'slot') : null))}
        {d.pact.count > 0 && row(`Shadow magic, level ${d.pact.level}`, d.pact.count, Math.min(d.pact.count, c.pactUsed), { kind: 'pact', level: d.pact.level, left: 0, label: '' }, 'shadow-magic')}
      </ul>
    </Panel>
  );
}

interface Row { s: Spell; cls: string; from: string; ready: boolean }
export function Spells(p: Props) {
  const { c, d, edit } = p;
  const { cast, dialog } = useCast(p);
  const [change, setChange] = useState(false), [all, setAll] = useState(false);
  const rows: Row[] = [];
  const push = (r: Row) => { const old = rows.find((q) => q.s.id === r.s.id); if (!old) rows.push(r); else if (r.ready) old.ready = true; };
  for (const g of d.granted) { const s = getSpell(g.spell); if (s) push({ s, cls: '', from: g.from, ready: true }); }
  for (const k of d.casters) for (const e of k.extra) { const s = getSpell(e); if (s) push({ s, cls: k.cls, from: 'Always prepared', ready: true }); }
  for (const q of c.spells) { const s = getSpell(q.id); if (s) push({ s, cls: q.cls, from: d.casters.find((k) => k.cls === q.cls)?.name ?? 'Added', ready: q.prepared || s.level === 0 }); }
  const shown = rows.filter((r) => all || r.ready).sort((a, b) => a.s.level - b.s.level || a.s.name.localeCompare(b.s.name));
  const resting = rows.length - rows.filter((r) => r.ready).length;
  return (
    <>
      {d.casters.length > 0 && (
        <Panel title="Your magic" k="spell">
          <div className="magic">{d.casters.map((k) => (
            <div key={k.cls} className="magic-row"><h3>{k.name}</h3><p>You cast with <b {...x(`ability:${k.ability}`)}>{ABILITY_NAMES[k.ability]}</b>.</p>
              <div className="nums"><span className="num" {...xStat('spell-dc', k.dc, { edit: { value: k.dc.value, worked: k.dc.worked, changed: k.dc.changed, set: (n) => edit(override(c, k.dc.key, n)) } })}><b>{k.dc.value}{k.dc.changed && <Pencil />}</b><span>Spell save DC</span></span>
                <button type="button" className="num btn" onClick={() => rollCheck(`${k.name} spell attack`, k.attack.value)} {...xStat('spell-attack', k.attack, { edit: { value: k.attack.value, worked: k.attack.worked, changed: k.attack.changed, set: (n) => edit(override(c, k.attack.key, n)) } })}><b>{signed(k.attack.value)}</b><span>Spell attack</span></button></div>
            </div>
          ))}</div>
        </Panel>
      )}
      <Slots {...p} />
      <Panel title="Spells" k="spell" tip="Choose a spell name to read what it does. Choose “Cast” to use it." action={<Btn glyph="edit" onClick={() => setChange(true)}>Change my spells</Btn>}>
        {resting > 0 && <Toggle on={all} set={setAll} k="prepared">Show the {resting} spell{resting > 1 ? 's' : ''} that you have not prepared</Toggle>}
        {!shown.length && <p>You have no spells yet. Choose “Change my spells” to add some.</p>}
        {[...new Set(shown.map((r) => r.s.level))].map((l) => (
          <div key={l}><h3 {...x(l ? 'slot' : 'cantrip')}>{l ? `Level ${l}` : 'Cantrips'}</h3>
            {shown.filter((r) => r.s.level === l).map((r) => <Fold key={r.s.id} title={<span className="fold-title"><b>{r.s.name}</b><Marks s={r.s} />{!r.ready && <span className="tag">Not prepared</span>}</span>} side={<Btn look="main" onClick={() => cast(r.s, r.cls)} aria-label={`Cast ${r.s.name}`}>Cast</Btn>}><SpellDetails s={r.s} /><p className="soft">From: {r.from}.</p></Fold>)}</div>
        ))}
        {c.customSpells.map((s) => <Fold key={s.uid} title={<b>{s.name || 'My spell'}</b>}><p className="soft">{levelName(s.level)}, added by you.</p><p className="pre">{s.text}</p></Fold>)}
      </Panel>
      {change && <Dialog wide title="Change my spells" close={() => setChange(false)}><SpellChooser {...p} /></Dialog>}
      {dialog}
    </>
  );
}
export const Pencil = () => <span className="pencil" title="You changed this number"><span aria-hidden="true">✎</span><span className="sr"> changed by you</span></span>;
export const override = (c: Character, key: string, n: number | null): Partial<Character> => { const { [key]: _old, ...rest } = c.overrides; return { overrides: n === null ? rest : { ...rest, [key]: n } }; };

export function SpellChooser({ c, d, edit }: Props) {
  const tabs = [...d.casters.map((k) => ({ value: k.cls, label: k.name })), { value: 'any', label: 'Any class' }, { value: 'own', label: 'My own' }];
  const [tab, setTab] = useState(tabs[0].value);
  const [level, setLevel] = useState('0');
  const [find, setFind] = useState('');
  const k = d.casters.find((q) => q.cls === tab);
  const top = k ? k.maxLevel : 9;
  const lv = Math.min(Number(level), top);
  const ids = k ? new Set(SPELL_LISTS[k.casting.list]) : null;
  const list = SPELLS.filter((s) => (find.trim() ? s.name.toLowerCase().includes(find.trim().toLowerCase()) && s.level <= top : s.level === lv) && (!ids || ids.has(s.id)));
  const cls = k?.cls ?? d.casters[0]?.cls ?? 'other';
  const n = k && counts(c, k);
  const always = new Set([...(k?.extra ?? []), ...d.granted.map((g) => g.spell)].map((e) => getSpell(e)?.id));
  const set = (spells: SpellPick[]) => edit({ spells });
  return (
    <div className="chooser">
      <Pick label="Which list?" value={tab} set={(t) => { setTab(t); setLevel('0'); }} options={tabs} />
      {k && n && (
        <div className="note" role="status"><p>{k.cantrips > 0 && <>Cantrips: <b>{n.cantrips} of {k.cantrips}</b>. </>}{n.limit > 0 && <>{k.known !== undefined ? 'Spells known' : 'Spells prepared'}: <b>{n.spells} of {n.limit}</b>. </>}{n.special.length > 0 && <>Also choose one spell of level {n.special.join(', and one of level ')}. </>}</p>
          {k.known === undefined && k.prepared !== undefined && <p>{k.cls === 'mage' ? 'Add spells to your spellbook. Then mark the ones that you have prepared for today.' : 'You can prepare any spell from this list. Add the spells that you like, then mark the ones for today.'} You can prepare {k.casting.preparedText}.</p>}</div>
      )}
      {tab === 'any' && <p>Use this list when a feature, a feat or your GM gives you a spell from another class.</p>}
      {tab === 'own' ? <OwnSpells c={c} edit={edit} /> : (
        <>
          <div className="field" role="group" aria-label="Spell level"><span className="label">Spell level</span><div className="row">{Array.from({ length: top + 1 }, (_, l) => <button key={l} type="button" className="btn toggle" aria-pressed={!find && lv === l} onClick={() => { setLevel(String(l)); setFind(''); }}>{l ? l : 'Cantrips'}</button>)}</div></div>
          <Field label="Or find a spell by name" value={find} set={setFind} />
          {!list.length && <p>No spell matches.</p>}
          {list.map((s) => {
            const pick = c.spells.find((q) => q.id === s.id && (q.cls === cls || tab === 'any')), got = always.has(s.id);
            return <Fold key={s.id} title={<span className="fold-title"><b>{s.name}</b>{find && <span className="tag">{levelName(s.level)}</span>}<Marks s={s} /></span>}
              side={got ? <span className="tag">You always have it</span> : <span className="row tight"><Toggle on={!!pick} set={(v) => set(v ? [...c.spells, { id: s.id, cls, prepared: k?.known !== undefined || s.level === 0 || !n || n.spells < n.limit }] : c.spells.filter((q) => q !== pick))}><span className="sr">{s.name}: </span>{pick ? 'Added' : 'Add'}</Toggle>
                {pick && k?.prepared !== undefined && s.level > 0 && <Toggle on={pick.prepared} k="prepared" set={(v) => set(c.spells.map((q) => (q === pick ? { ...q, prepared: v } : q)))}><span className="sr">{s.name}: </span>Prepared</Toggle>}</span>}><SpellDetails s={s} /></Fold>;
          })}
        </>
      )}
    </div>
  );
}
function OwnSpells({ c, edit }: { c: Character; edit: Edit }) {
  const put = (id: string, patch: Partial<Character['customSpells'][number]>) => edit({ customSpells: c.customSpells.map((s) => (s.uid === id ? { ...s, ...patch } : s)) }, `own-${id}`);
  return (
    <>
      <p>Write a spell that is not in the app, for example one from another book.</p>
      {c.customSpells.map((s) => (
        <div className="panel" key={s.uid}><Field label="Spell name" value={s.name} set={(name) => put(s.uid, { name })} /><Select label="Level" value={String(s.level)} set={(l) => put(s.uid, { level: Number(l) })} options={Array.from({ length: 10 }, (_, l) => ({ value: String(l), label: levelName(l) }))} /><Field area label="What it does" value={s.text} set={(text) => put(s.uid, { text })} /><Btn onClick={() => edit({ customSpells: c.customSpells.filter((q) => q.uid !== s.uid) })}>Remove this spell</Btn></div>
      ))}
      <Btn glyph="add" onClick={() => edit({ customSpells: [...c.customSpells, { uid: uid(), name: '', level: 1, text: '' }] })}>Add my own spell</Btn>
    </>
  );
}
