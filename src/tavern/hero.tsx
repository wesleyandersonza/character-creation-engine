/** One character: the close view at the table with everything to manage it, and the character sheet. */
import { useState, type ReactNode } from 'react';
import { safeName, saveUrl } from '../app/save';
import { go } from '../app/route';
import { Btn, Dialog, Field, Foot, Glyph, say, Select, Stepper, Toggle } from '../ui/controls';
import { x, xStat } from '../ui/explain';
import type { Stat } from '../rules/engine';
import { BOOK, getClass, subFor } from './basics';
import { Belongs, Box, ClassSelect, Later, lineOf, RaceSelect, SubSelect, titleOf, Token } from './bits';
import { Cut } from './Cut';
import { Place, StepNav } from './make';
import { getBackground } from './rules/backgrounds';
import { getThing, itemKey, itemName, KIND_NAMES, pile, THINGS } from './rules/gear';
import { ABILITIES, ABILITY_NAMES, ABILITY_TEXT, ALIGNMENTS, nameOf, SKILLS, type Item } from './rules/model';
import { able, fillOpen, kitOf, work, type Work } from './rules/work';
import { act, FrontPicture, WalkScene } from './Scene';
import { armorText, Features, Glance, signed, SpellFacts, StepBody, stepsFor, thingText, weaponText } from './steps';
import { build, changeHero, copyHero, floorOf, getState, removeHero, toFile, undo, useTavern, type Hero } from './store';

export function saveFile(heroes: Hero[], name: string) {
  const file = `${safeName(name)}-${new Date().toISOString().slice(0, 10)}.json`, url = URL.createObjectURL(new Blob([toFile(heroes)], { type: 'application/json' }));
  saveUrl(url, file); setTimeout(() => URL.revokeObjectURL(url), 10_000);
  say(`Your file is saved as ${file}. Keep it in a safe place.`);
}
/** A name must not be empty, so an empty box keeps the last name. */
function NameField({ h }: { h: Hero }) {
  const [name, setName] = useState(h.name);
  return <><Field label="Name of the character" value={name} set={(v) => { setName(v); if (v.trim()) changeHero(h.id, { name: v.trim().slice(0, 80) }, 'name'); }} />{!name.trim() && <p role="alert">Enter a name. Until then, the name stays {h.name}.</p>}</>;
}
export function Close({ h, floor }: { h: Hero; floor: string }) {
  const [open, setOpen] = useState<'' | 'change' | 'place' | 'remove'>(''), shut = () => setOpen('');
  // Another campaign means another floor, so the address of this page changes too.
  const move = (p: Partial<Hero>) => { changeHero(h.id, p); go(`floor/${floorOf(getState(), { ...h, ...p })}/hero/${h.id}`, true); };
  const kind = (p: Partial<Hero>) => { const n = { ...h, ...p }; changeHero(h.id, { ...p, sub: subFor(n.cls, n.sub, n.level) }); };
  return (
    <>
      <h1>{titleOf(h)}</h1>
      <div className="figure"><Token h={h} /><span className="token"><Cut name={h.race} /></span><div><p>{lineOf(h)}</p><p className="soft"><Belongs h={h} /></p></div></div>
      <div className="start">
        <button type="button" className="big" onClick={async () => { await act(h, 'leave'); go(`sheet/${h.id}`); }}><Glyph name="road" /><b>Adventure</b><span>Go through the door on the right, and open the character sheet.</span></button>
        <button type="button" className="big" onClick={() => go(`floor/${floor}`)}><Glyph name="person" /><b>Stay at the table</b><span>Go back to the room.</span></button>
      </div>
      <Glance b={h} />
      <Box title="Manage this character">
        <div className="row">
          <Btn glyph="edit" onClick={() => setOpen('change')}>Change name, race or class</Btn>
          <Btn glyph="book" onClick={() => go(`edit/${h.id}/race`)}>Change all choices</Btn>
          <Btn glyph="level" onClick={() => setOpen('place')}>Change the campaign</Btn>
          <Btn glyph="copy" onClick={() => { const c = copyHero(h); say(`${c.name} sits down at the same table.`); go(`floor/${floor}`); }}>Make a copy</Btn>
          <Btn glyph="share" onClick={() => saveFile([h], h.name)}>Save a file</Btn>
          <Btn onClick={() => setOpen('remove')}>Remove</Btn>
        </div>
      </Box>
      {open === 'change' && <Dialog title={`Change ${h.name}`} close={shut}><NameField h={h} /><RaceSelect value={h.race} set={(race) => kind({ race })} /><ClassSelect value={h.cls} set={(cls) => kind({ cls })} /><Stepper label="Level" value={h.level} set={(level) => kind({ level })} min={1} max={20} by={[1, 5]} /><SubSelect cls={h.cls} level={h.level} value={h.sub} set={(sub) => kind({ sub })} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
      {open === 'place' && <Dialog title={`The campaign of ${h.name}`} close={shut}><Place d={h} set={move} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
      {open === 'remove' && (
        <Dialog title={`Remove ${h.name}?`} close={shut}>
          <p>This takes {h.name} off this device. If you may need this character again, save a file first.</p>
          <div className="stack"><Btn look="main" onClick={shut}>Keep {h.name}</Btn><Btn onClick={() => saveFile([h], h.name)}>Save a file first</Btn>
            <Btn look="bad" onClick={() => { shut(); removeHero(h.id); go(`floor/${floor}`, true); say(`${h.name} is removed.`, undo, undefined, true); }}>Remove {h.name}</Btn></div>
        </Dialog>
      )}
    </>
  );
}

/** The steps of the story, for a character that already exists. */
export function Edit({ h, step }: { h: Hero; step?: string }) {
  const list = stepsFor(h).filter((t) => t.id !== 'equipment'), at = list.find((t) => t.id === step)?.id ?? 'race';
  return <><h1>Change {h.name}</h1><p className="lead">Every change is saved at once. You can change the equipment on the sheet.</p><StepNav list={list} now={at} to={(id) => go(`edit/${h.id}/${id}`, true)} />
    <StepBody id={at} b={h} set={(part) => { const n = { ...h, ...part }; changeHero(h.id, { ...part, sub: subFor(n.cls, n.sub, n.level) }, 'traits' in part || 'ideal' in part || 'bond' in part || 'flaw' in part ? 'person' : ''); }} />
    <Foot><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Done: go to the sheet</Btn></Foot></>;
}

const PARTS = [{ id: 'numbers', name: 'Numbers' }, { id: 'features', name: 'Features' }, { id: 'spells', name: 'Spells' }, { id: 'equipment', name: 'Equipment' }, { id: 'story', name: 'Story' }];
const Num = ({ name, s, plus, term, children }: { name: string; s: Stat; plus?: boolean; term: string; children?: ReactNode }) => <span className="num" {...xStat(term, s)}><span>{name}</span><b>{plus ? signed(s.value) : s.value}</b>{children}</span>;
function Numbers({ w }: { w: Work }) {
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
function Things({ h, w }: { h: Hero; w: Work }) {
  const [add, setAdd] = useState('torch'), [own, setOwn] = useState(''), gear = (g: Item[]) => changeHero(h.id, { gear: g }, 'gear'), gp = Math.floor(h.purse / 100), sp = Math.floor((h.purse % 100) / 10), cp = h.purse % 10, purse = (g: number, s: number, c: number) => changeHero(h.id, { purse: g * 100 + s * 10 + c }, 'purse');
  const wearIt = (i: Item) => { const kind = getThing(i.id)!.armor!.type === 'Shield'; gear(h.gear.map((q) => { const a = getThing(q.id)?.armor; return !a || (a.type === 'Shield') !== kind ? q : { ...q, worn: q === i ? !i.worn : false }; })); };
  const lb = h.gear.reduce((n, i) => n + (getThing(i.id)?.lb ?? 0) * i.n, 0);
  return <>
    {h.gear.length ? <ul className="goods">{h.gear.map((i) => { const t = getThing(i.id), name = itemName(i); return <li key={itemKey(i)}><span><b>{name}</b>{t?.weapon && !able(t, w) && <> <span className="tag">Not proficient</span></>}<br /><span className="soft">{t ? thingText(t) : ''}</span></span><div className="row tight">{t?.armor && <Toggle on={!!i.worn} set={() => wearIt(i)}><span aria-hidden="true">In use</span><span className="sr">In use: {name}</span></Toggle>}<Stepper label={name} hide value={i.n} min={0} max={999} keys={false} set={(n) => gear(n ? h.gear.map((q) => (q === i ? { ...q, n } : q)) : h.gear.filter((q) => q !== i))} /></div></li>; })}</ul> : <p>Nothing yet.</p>}
    <p className="soft">All known objects weigh {Math.round(lb * 10) / 10} pounds. {h.name} can carry {w.score.str.value * 15} pounds. If you set a number to 0, the object goes away.</p>
    <h3>Coins</h3><div className="grid three"><Stepper label="Gold (gp)" value={gp} min={0} max={9999} by={[1, 10]} purse set={(n) => purse(n, sp, cp)} /><Stepper label="Silver (sp)" value={sp} min={0} max={9} set={(n) => purse(gp, n, cp)} /><Stepper label="Copper (cp)" value={cp} min={0} max={9} set={(n) => purse(gp, sp, n)} /></div>
    <h3>Add something</h3><div className="row end-line"><Select label="Object from the book" value={add} set={setAdd} options={THINGS.map((t) => ({ value: t.id, label: t.name, group: KIND_NAMES[t.kind] }))} /><Btn glyph="add" onClick={() => { gear(pile([...h.gear, { id: add, n: 1 }])); say(`${itemName({ id: add, n: 1 })} is added.`); }}>Add</Btn></div>
    <form className="row end-line" onSubmit={(e) => { e.preventDefault(); const name = own.trim().slice(0, 120); if (name) { gear(pile([...h.gear, { id: 'own', name, n: 1 }])); setOwn(''); } }}><Field label="Something else" value={own} set={setOwn} /><Btn glyph="add" type="submit" disabled={!own.trim()}>Add this</Btn></form></>;
}
export function Sheet({ h, part }: { h: Hero; part?: string }) {
  const at = PARTS.find((p) => p.id === part)?.id ?? 'numbers', floor = floorOf(useTavern((s) => s), h), [near, setNear] = useState(false), w = work(h), g = getBackground(h.background), edit = (step: string) => go(`edit/${h.id}/${step}`), write = (k: 'traits' | 'ideal' | 'bond' | 'flaw' | 'notes') => (v: string) => changeHero(h.id, { [k]: v }, k);
  return (
    <>
      <div className="strip">
        <button type="button" className="front-small" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onClick={() => go(`floor/${floor}`)}><FrontPicture hover={near} /><b>Back to the tavern</b></button>
        <WalkScene h={h} />
      </div>
      <div className="hello"><Cut name={h.cls} size="large" /><div><h1>{titleOf(h)}</h1><p className="lead">{lineOf(h)}{g ? `, ${g.name.toLowerCase()}` : ''}. <Belongs h={h} />.</p></div><Cut name={h.race} size="large" /></div>
      {w.todo.length > 0 && <div className="note"><div><p><b>Some choices are still open:</b></p><ul className="todo">{w.todo.map((t) => <li key={t.text}><span>{t.text}</span><Btn onClick={() => edit(t.step)} aria-label={`Choose now: ${t.text}`}>Choose now</Btn></li>)}</ul></div><Btn look="main" glyph="dice" onClick={() => { const n = build(fillOpen(h)), empty = !h.gear.length && !h.purse; changeHero(h.id, { ...n, ...(empty ? kitOf(n) : { gear: h.gear, purse: h.purse }) }); say('The barkeep made the open choices for you.', undo); }}>Choose the rest for me</Btn></div>}
      {h.level > 1 && <p className="soft">This sheet has the features of level 1. The features of higher levels come in a later stage.</p>}
      <nav className="steps" aria-label="Parts of the sheet">{PARTS.map((p) => <button key={p.id} type="button" className="btn toggle" aria-current={p.id === at ? 'page' : undefined} onClick={() => go(`sheet/${h.id}/${p.id}`, true)}>{p.name}</button>)}</nav>
      <Box title={PARTS.find((p) => p.id === at)!.name} k={{ numbers: 'numbers', features: 'feature', spells: 'spells', equipment: 'equipment', story: 'personality' }[at]} action={<Btn glyph="edit" onClick={() => edit({ numbers: 'scores', features: 'class', spells: 'class', equipment: 'class', story: 'background' }[at]!)}>Change choices</Btn>}>
        {at === 'numbers' && <Numbers w={w} />}
        {at === 'features' && w.sources.map((s) => { const mine = w.choices.filter((c) => c.kind === 'other' && c.picked.length && c.id !== 'bg.two' && s.choices.some((q) => q.id === c.id)); return <section key={s.step + s.name}><h3>{s.name}</h3>{mine.length > 0 && <ul className="plain-list features">{mine.map((c) => { const o = c.options!.find((q) => q.id === c.picked[0])!; return <li key={c.id}><b>{c.name}: {o.name}</b>{o.text && <><br />{o.text}</>}</li>; })}</ul>}<Features list={s.features} /></section>; })}
        {at === 'features' && <p className="soft">The page numbers belong to the {BOOK}. The texts are short summaries.</p>}
        {at === 'spells' && (w.spell ? <><div className="nums sheet-nums"><Num name="Spell save DC" s={w.spell.dc} term="dc" /><Num name="Spell attack" s={w.spell.hit} plus term="spell-attack" /></div><SpellFacts s={w.spell} /><Later><p>Here you will choose your spells and see them.</p></Later></> : <p>{getClass(h.cls)!.name}s do not cast spells at level 1.</p>)}
        {at === 'equipment' && <Things h={h} w={w} />}
        {at === 'story' && <>{g && <><h3>{g.name}</h3><Features list={[g.feature]} /></>}{h.align && <p><b>Alignment:</b> {ALIGNMENTS.find((a) => a.id === h.align)!.name}</p>}<Field area label="Personality trait" value={h.traits} set={write('traits')} /><Field area label="Ideal" value={h.ideal} set={write('ideal')} /><Field area label="Bond" value={h.bond} set={write('bond')} /><Field area label="Flaw" value={h.flaw} set={write('flaw')} /><Field area label="Notes" hint="Write anything that you want to remember about this character." value={h.notes} set={write('notes')} /></>}
      </Box>
    </>
  );
}
