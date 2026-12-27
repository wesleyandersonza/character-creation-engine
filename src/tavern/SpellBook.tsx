/** Choosing spells, and showing them on the sheet. */
import { useState } from 'react';
import { ABILITY_NAMES, type Build } from './rules/model';
import { getSpell, spellLevel, type Spell } from './rules/magic';
import type { Choice, Work } from './rules/work';
import { Btn, Field, Fold, Pick } from '../ui/controls';
import { x } from '../ui/explain';
import { Rolls } from './Rolls';
import { casterOf, spellRolls, spellShort } from './rules/dice';
import { totalOf } from './rules/multi';

const Tags = ({ s }: { s: Spell }) => <><span className="tag">{s.school}</span>{s.conc && <> <span className="tag" {...x('concentration')}>Concentration</span></>}{s.ritual && <> <span className="tag" {...x('ritual')}>Ritual</span></>}</>;
const SAVES = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' } as Record<string, string>;
export const spellFacts = (s: Spell) => [s.time, s.range, s.duration, s.save ? `${SAVES[s.save]} save` : '', s.attack ? 'attack roll' : ''].filter(Boolean).join('. ');

/** One choice of spells. The list shows one level at a time, so that it stays short. */
export function SpellChoice({ c, b, set }: { c: Choice; b: Build; set: (p: Partial<Build>) => void }) {
  const { min, max } = c.spells!, [level, setLevel] = useState(min), [find, setFind] = useState(''), now = Math.min(max, Math.max(min, level)), full = c.open <= 0;
  const put = (id: string) => set({ picks: { ...b.picks, [c.id]: c.picked.includes(id) ? c.picked.filter((p) => p !== id) : c.count === 1 ? [id] : [...c.picked, id] } });
  const word = find.trim().toLowerCase(), rows = c.rows.filter((r) => (word ? `${r.name} ${r.spell!.school}`.toLowerCase().includes(word) : r.spell!.level === now));
  return (
    <div className="choice-box" role="group" aria-label={c.name}>
      <h3>{c.name}</h3>
      <p role="status" className={c.open > 0 ? 'open' : 'soft'}>{c.open > 0 ? `Choose ${c.picked.length ? `${c.open} more` : c.count === 1 ? 'one' : c.count}.` : 'Complete. To change it, take a spell back.'} {c.help}</p>
      {c.picked.length > 0 && <div className="row tight chosen">{c.picked.map((id) => <button key={id} type="button" className="btn toggle" aria-pressed onClick={() => put(id)} aria-label={`Take back: ${getSpell(id)!.name}`}><span aria-hidden="true">✓</span>{getSpell(id)!.name}</button>)}</div>}
      <Fold title={<b>{c.open > 0 ? 'Show the spells' : 'Change your spells'}</b>} open={c.open > 0 && c.picked.length === 0 && c.rows.length < 400 && c.id === 'spell.c'}>
        {max > min && !word && <Pick label="Level of the spell" value={String(now)} set={(v) => setLevel(Number(v))} options={Array.from({ length: max - min + 1 }, (_, i) => ({ value: String(min + i), label: min + i === 0 ? 'Cantrips' : String(min + i) }))} />}
        <Field label="Find a spell by name or school" value={find} set={setFind} />
        <ul className="goods">{rows.map((r) => { const s = r.spell!, on = c.picked.includes(r.id); return <li key={r.id}><span><b>{s.name}</b> {word && <span className="tag">{s.level === 0 ? 'Cantrip' : `Level ${s.level}`}</span>} <Tags s={s} /><br /><span className="soft">{spellFacts(s)}. Page {s.page}.</span><br />{s.text}<Rolls list={spellRolls(s)} /></span><Btn look={on ? 'main' : undefined} aria-pressed={on} disabled={(!!r.taken || (full && c.count > 1)) && !on} aria-label={`${on ? 'Take back' : 'Choose'}: ${s.name}`} onClick={() => put(r.id)}>{on ? 'Take back' : r.taken ? 'You have it' : 'Choose'}</Btn></li>; })}</ul>
        {rows.length === 0 && <p>{c.spells!.only ? 'First choose spells for your book.' : 'No spell fits.'}</p>}
      </Fold>
    </div>
  );
}
export function MagicFacts({ w }: { w: Work }) {
  const pact = w.magics.find((q) => q.cls === 'warlock')?.magic, last = pact?.slots.length ?? 0, many = w.magics.length > 1; if (!w.magics.length) return null;
  return <>{w.magics.map(({ name, magic: m }) => <div key={name}>{many && <h3>{name}</h3>}<dl className="facts">{[['Ability', ABILITY_NAMES[m.ability]], ['Highest spell level', many ? String(m.max) : ''], ['Cantrips', m.cantrips ? String(m.cantrips) : ''], ['Spells that you know', m.how === 'knows' && m.known ? String(m.known) : ''], ['Spells in your book', m.book ? String(m.book) : ''], ['Spells that you prepare', m.prepared ? String(m.prepared) : '']].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>)}
    {w.slots.length > 0 && <><h3 {...x('slot')}>Spell slots</h3><div className="nums sheet-nums">{w.slots.map((n, i) => (n > 0 ? <span key={i} className="num"><span>Level {i + 1}</span><b>{n}</b></span> : null))}</div><p className="soft">They come back after a long rest.{many && ' You can use them for the spells of all your classes. A slot can have a higher level than your spells.'}</p></>}
    {pact && <><h3 {...x('slot')}>{w.slots.length ? 'Slots of your pact' : 'Spell slots'}</h3><div className="nums sheet-nums"><span className="num"><span>Level {last}</span><b>{pact.slots[last - 1]}</b></span></div><p className="soft">All {w.slots.length ? 'slots of your pact' : 'your slots'} are of level {last}. They come back after a short or long rest.</p></>}</>;
}
/** The spells that a wizard has prepared from the book. */
export const preparedOf = (w: Work) => new Set(w.choices.filter((c) => c.kind === 'spell' && c.spells?.only).flatMap((c) => c.picked));
/** All spells of a character by level. The text opens when somebody chooses the name. */
export function SpellList({ w, h }: { w: Work; h: Build }) {
  const all = [...w.spells].map(([id, from]) => ({ s: getSpell(id)!, from })).filter((q) => q.s).sort((p, q) => p.s.level - q.s.level || p.s.name.localeCompare(q.s.name)), ready = preparedOf(w), by = (s: Spell, from: string) => casterOf(w, h.race, totalOf(h), s, from);
  if (!all.length) return <p>No spells yet.</p>;
  return <>{[...new Set(all.map((q) => q.s.level))].map((l) => <section key={l}><h3>{spellLevel(l)}</h3>{all.filter((q) => q.s.level === l).map(({ s, from }) => <Fold key={s.id} title={<span className="fold-title"><b>{s.name}</b>{ready.has(s.id) && <span className="tag">Prepared</span>}{spellShort(s) && <span className="tag dice">{spellShort(s, by(s, from))}</span>}<Tags s={s} /></span>}><p>{s.text}</p><Rolls list={spellRolls(s, by(s, from))} /><p className="soft">{spellFacts(s)}. {s.comps}. Page {s.page}.</p><p className="soft">{from}.</p></Fold>)}</section>)}</>;
}
