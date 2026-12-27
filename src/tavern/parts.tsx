/** The parts of a character sheet. Every edition of the app uses them. */
import { useState, type ReactNode } from 'react';
import { Btn, Field, say, Select, Stepper, Toggle } from '../ui/controls';
import { x, xStat } from '../ui/explain';
import type { Stat } from '../rules/engine';
import { BOOK } from './basics';
import { Cut, cutOf } from './Cut';
import { MagicFacts, SpellList } from './SpellBook';
import { getBackground } from './rules/backgrounds';
import { getThing, itemKey, itemName, KIND_NAMES, pile, THINGS } from './rules/gear';
import { ABILITIES, ABILITY_NAMES, ABILITY_TEXT, ALIGNMENTS, nameOf, SKILLS, type Item } from './rules/model';
import { abilityRolls } from './rules/dice';
import { totalOf } from './rules/multi';
import { Rolls } from './Rolls';
import { able, type Work } from './rules/work';
import { armorText, Features, signed, thingText, weaponText } from './steps';
import { changeHero, type Hero } from './store';

/** A heading with the woodcut that belongs to it. */
export const Head = ({ name }: { name: string }) => { const cut = cutOf(name); return <h3 className="cut-head">{cut && <Cut name={cut} size="small" />}{name}</h3>; };
export const PARTS = [{ id: 'numbers', name: 'Numbers' }, { id: 'features', name: 'Features' }, { id: 'spells', name: 'Spells' }, { id: 'equipment', name: 'Equipment' }, { id: 'story', name: 'Story' }];
export const Num = ({ name, s, plus, term, children }: { name: string; s: Stat; plus?: boolean; term: string; children?: ReactNode }) => <span className="num" {...xStat(term, s)}><span>{name}</span><b>{plus ? signed(s.value) : s.value}</b>{children}</span>;
export function Numbers({ w }: { w: Work }) {
  return <>
    <div className="nums sheet-nums"><Num name="Armour Class" s={w.ac} term="ac" /><Num name="Hit points" s={w.hp} term="hp" /><Num name="Initiative" s={w.init} plus term="initiative" /><Num name="Speed" s={w.speed} term="speed"><small>feet</small></Num><span className="num" {...x('prof')}><span>Proficiency bonus</span><b>{signed(w.prof)}</b></span><Num name="Passive Perception" s={w.passive} term="passive" /></div>
    {w.warnings.map((t) => <p key={t} className="note">{t}</p>)}
    <h3>Ability scores</h3><div className="nums sheet-nums">{ABILITIES.map((a) => <span key={a} className="num" {...xStat('scores', w.score[a], { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a] })}><span>{ABILITY_NAMES[a]}</span><b>{signed(w.mod[a])}</b><small>{w.score[a].value}</small></span>)}</div>
    <div className="grid two"><div><h3 {...x('save')}>Saving throws</h3><ul className="lines">{ABILITIES.map((a) => <li key={a} {...xStat('save', w.saves[a], { title: `${ABILITY_NAMES[a]} saving throw` })}><Dot on={w.saveProf.includes(a) ? 1 : 0} /><span>{ABILITY_NAMES[a]}</span><b>{signed(w.saves[a].value)}</b></li>)}</ul>
      <h3>Attacks</h3><ul className="lines attacks">{w.attacks.map((a) => <li key={a.id} {...xStat('attack', a.hit, { title: `Attack: ${a.name}` })}><span><b>{a.name}</b><br /><span>{a.damage} {a.type}</span>{a.notes.length > 0 && <><br /><span className="soft">{a.notes.join('. ')}</span></>}{!a.good && <><br /><span className="tag">Not proficient</span></>}</span><b>{signed(a.hit.value)}</b></li>)}</ul></div>
      <div><h3 {...x('skill')}>Skills</h3><ul className="lines">{SKILLS.map((s) => <li key={s.id} {...xStat('skill', w.skill[s.id], { title: s.name, what: s.text })}><Dot on={w.twice.has(s.id) ? 2 : w.skills.has(s.id) ? 1 : 0} /><span>{s.name} <span className="soft">({ABILITY_NAMES[s.ability]})</span></span><b>{signed(w.skill[s.id].value)}</b></li>)}</ul></div></div>
    <h3 {...x('prof')}>Proficiencies and languages</h3>
    <dl className="facts wide">{([['Armour', armorText(w.armor)], ['Weapons', weaponText(w.weapons)], ['Tools', [...w.tools.keys()].map((t) => `${nameOf('tool', t)}${w.twice.has(t) ? ' (counts double)' : ''}`).join(', ') || 'none'], ['Languages', [...w.langs.keys()].join(', ')], ['Senses', w.senses.join(', ')], ['Half damage from', w.resist.join(', ')], ['Size', w.size]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>;
}
const Dot = ({ on }: { on: 0 | 1 | 2 }) => <><span className={`mark m${on}`} aria-hidden="true" />{on > 0 && <span className="sr">{on > 1 ? 'Counts double: ' : 'Proficient: '}</span>}</>;
export function Things({ h, w, short }: { h: Hero; w: Work; /** Only the coins and the new objects. */ short?: boolean }) {
  const [add, setAdd] = useState('torch'), [own, setOwn] = useState(''), gear = (g: Item[]) => changeHero(h.id, { gear: g }, 'gear'), gp = Math.floor(h.purse / 100), sp = Math.floor((h.purse % 100) / 10), cp = h.purse % 10, purse = (g: number, s: number, c: number) => changeHero(h.id, { purse: g * 100 + s * 10 + c }, 'purse');
  const wearIt = (i: Item) => { const kind = getThing(i.id)!.armor!.type === 'Shield'; gear(h.gear.map((q) => { const a = getThing(q.id)?.armor; return !a || (a.type === 'Shield') !== kind ? q : { ...q, worn: q === i ? !i.worn : false }; })); };
  const lb = h.gear.reduce((n, i) => n + (getThing(i.id)?.lb ?? 0) * i.n, 0);
  return <>
    {short ? null : h.gear.length ? <ul className="goods">{h.gear.map((i) => { const t = getThing(i.id), name = itemName(i); return <li key={itemKey(i)}><span><b>{name}</b>{t?.weapon && !able(t, w) && <> <span className="tag">Not proficient</span></>}<br /><span className="soft">{t ? thingText(t) : ''}</span></span><div className="row tight">{t?.armor && <Toggle on={!!i.worn} set={() => wearIt(i)}><span aria-hidden="true">In use</span><span className="sr">In use: {name}</span></Toggle>}<Stepper label={name} hide value={i.n} min={0} max={999} keys={false} set={(n) => gear(n ? h.gear.map((q) => (q === i ? { ...q, n } : q)) : h.gear.filter((q) => q !== i))} /></div></li>; })}</ul> : <p>Nothing yet.</p>}
    <p className="soft">All known objects weigh {Math.round(lb * 10) / 10} pounds. {h.name} can carry {w.score.str.value * 15} pounds. If you set a number to 0, the object goes away.</p>
    <h3>Coins</h3><div className="grid three"><Stepper label="Gold (gp)" value={gp} min={0} max={9999} by={[1, 10]} purse set={(n) => purse(n, sp, cp)} /><Stepper label="Silver (sp)" value={sp} min={0} max={9} set={(n) => purse(gp, n, cp)} /><Stepper label="Copper (cp)" value={cp} min={0} max={9} set={(n) => purse(gp, sp, n)} /></div>
    <h3>Add something</h3><div className="row end-line"><Select label="Object from the book" value={add} set={setAdd} options={THINGS.map((t) => ({ value: t.id, label: t.name, group: KIND_NAMES[t.kind] }))} /><Btn glyph="add" onClick={() => { gear(pile([...h.gear, { id: add, n: 1 }])); say(`${itemName({ id: add, n: 1 })} is added.`); }}>Add</Btn></div>
    <form className="row end-line" onSubmit={(e) => { e.preventDefault(); const name = own.trim().slice(0, 120); if (name) { gear(pile([...h.gear, { id: 'own', name, n: 1 }])); setOwn(''); } }}><Field label="Something else" value={own} set={setOwn} /><Btn glyph="add" type="submit" disabled={!own.trim()}>Add this</Btn></form></>;
}
/** What a class and a race can do. */
export function FeatureList({ w, h }: { w: Work; h: Hero }) {
  return <>
        {w.table.length > 0 && <dl className="facts">{w.table.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {w.sources.map((s) => { const mine = w.choices.filter((c) => c.kind === 'other' && c.picked.length && c.id !== 'bg.two' && !/(^|:)asi\.\d+$/.test(c.id) && s.choices.some((q) => q.id === c.id)).flatMap((c) => c.picked.map((id) => ({ c, o: c.options!.find((q) => q.id === id)! }))); return <section key={s.step + s.name}><Head name={s.name} />{mine.length > 0 && <ul className="plain-list features">{mine.map(({ c, o }) => <li key={c.id + o.id}><b>{c.name}: {o.name}</b>{o.text && <><br />{o.text}</>}<Rolls list={abilityRolls(o.name, { w, race: h.race, total: totalOf(h), at: s.at })} /></li>)}</ul>}<Features list={s.features} own={{ w, race: h.race, total: totalOf(h), at: s.at }} /></section>; })}
        <p className="soft">The page numbers belong to the {BOOK}. The texts are short summaries.</p>
  </>;
}
export function Magic({ h, w }: { h: Hero; w: Work }) {
  return <>
        {w.casts.length ? <>{w.casts.map((c) => <div key={c.cls}>{w.casts.length > 1 && <h3>{c.name}</h3>}<div className="nums sheet-nums"><Num name="Spell save DC" s={c.dc} term="dc" /><Num name="Spell attack" s={c.hit} plus term="spell-attack" /></div></div>)}<MagicFacts w={w} /></> : <p>The class of {h.name} has no spells at this level.</p>}
        {(w.casts.length > 0 || w.spells.size > 0) && <SpellList w={w} h={h} />}
  </>;
}
export function Story({ h }: { h: Hero }) {
  const g = getBackground(h.background), write = (k: 'traits' | 'ideal' | 'bond' | 'flaw' | 'notes') => (v: string) => changeHero(h.id, { [k]: v }, k);
  return <>{g && <><Head name={g.name} /><Features list={[g.feature]} /></>}{h.align && <p><b>Alignment:</b> {ALIGNMENTS.find((a) => a.id === h.align)!.name}</p>}<Field area label="Personality trait" value={h.traits} set={write('traits')} /><Field area label="Ideal" value={h.ideal} set={write('ideal')} /><Field area label="Bond" value={h.bond} set={write('bond')} /><Field area label="Flaw" value={h.flaw} set={write('flaw')} /><Field area label="Notes" hint="Write anything that you want to remember about this character." value={h.notes} set={write('notes')} /></>;
}
