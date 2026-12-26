/** One page that makes a character. The player chooses the race and the class, and the app fills in the rest. Every other choice has a page of its own. */
import { useEffect } from 'react';
import { go } from '../../app/route';
import { Btn, Field, Foot, Select, Stepper } from '../../ui/controls';
import { x } from '../../ui/explain';
import { CLASSES, getClass, guess, NAMES, RACE_LIST, subFor } from '../../tavern/basics';
import { lineOf, SubCards } from '../../tavern/bits';
import { Cut } from '../../tavern/Cut';
import { BACKGROUNDS } from '../../tavern/rules/backgrounds';
import { EMPTY, SKILLS } from '../../tavern/rules/model';
import { classLine, tidy, totalOf } from '../../tavern/rules/multi';
import { fillOpen, kitOf, kitTodo, work } from '../../tavern/rules/work';
import { Glance, signed, StepBody, stepsFor, type StepId } from '../../tavern/steps';
import { addHero, getState, newDraft, setDraft, useTavern, type Draft } from '../../tavern/store';
import { Campaign } from './Campaign';

const fit = (d: Draft): Draft => ({ ...d, sub: subFor(d.cls, d.sub, d.level), more: tidy(d.cls, d.level, d.more) });
/** Changes one of the main choices. The app then fills in everything that is open. */
const main = (d: Draft, part: Partial<Draft>) => {
  // Another class has other choices, and it needs other scores. What the player wrote stays.
  const other = part.cls !== undefined && part.cls !== d.cls, n = fit({ ...d, ...part, ...(other ? { base: d.method === 'array' ? null : d.base, sub: undefined, picks: {}, gear: [], purse: 0 } : {}) });
  setDraft(n.race && n.cls ? fillOpen(n) as Draft : n);
};
/** Makes a complete character by chance. */
export const surprise = (level = getState().draft?.level ?? 1) => { const d = getState().draft ?? newDraft('guess', null); setDraft(fillOpen({ ...d, ...EMPTY, ...guess({ way: 'any', ease: 'any', level }) }) as Draft); };

export function Maker({ step }: { step: string }) {
  const saved = useTavern((s) => s.draft); useEffect(() => { if (!saved) setDraft(newDraft('guess', null)); }, [saved]);
  if (!saved) return <h1>New character</h1>;
  const d = saved, name = stepsFor(d).find((s) => s.id === step);
  if (name) return <><h1>{name.name}</h1><p className="lead">{lineOf(d) ? `${lineOf(d)}, ${getClass(d.cls)?.name.toLowerCase() ?? ''}` : ''}</p><StepBody id={name.id} b={d} set={(part) => setDraft(fit({ ...d, ...part }))} /><Foot><Btn look="main" onClick={() => go('new')}>Done</Btn></Foot></>;
  return <Form d={d} />;
}
function Form({ d }: { d: Draft }) {
  const both = !!(d.race && d.cls), change = (part: Partial<Draft>) => setDraft(fit({ ...d, ...part })), info = getClass(d.cls), need = [!d.race && 'a race', !d.cls && 'a class', !d.name.trim() && 'a name'].filter(Boolean) as string[];
  const make = () => { const h = addHero(d); setDraft(null); go(`sheet/${h.id}`, true); };
  const tiles = (label: string, list: { id: string; name: string }[], now: string, set: (id: string) => void) => <div className="tiles" role="group" aria-label={label}>{list.map((q) => <button key={q.id} type="button" className="tile" aria-pressed={now === q.id} onClick={() => set(q.id)}><Cut name={q.id} /><span>{q.name}</span></button>)}</div>;
  return (
    <div className="maker">
      <div className="maker-form">
        <h1>New character</h1>
        <section><h2 {...x('race')}>Race</h2>{tiles('Race', RACE_LIST, d.race, (race) => main(d, { race }))}</section>
        <section><h2 {...x('class')}>Class</h2>{tiles('Class', CLASSES, d.cls, (cls) => main(d, { cls }))}{info && <p>{info.line}</p>}</section>
        <section><h2>Details</h2>
          <div className="row end-line"><Field label="Name of the character" value={d.name} set={(v) => change({ name: v.slice(0, 80) })} /><Btn onClick={() => change({ name: NAMES.filter((n) => n !== d.name)[Math.floor(Math.random() * (NAMES.length - 1))] })}>Suggest a name</Btn></div>
          <div className="grid two"><Stepper label={d.more.length ? 'Level in this class' : 'Level'} k="level" value={d.level} set={(level) => main(d, { level })} min={1} max={20 - totalOf({ ...d, level: 0 })} by={[1, 5]} />
            <Select label="Background" k="background" value={d.background} set={(background) => main(d, { background })} options={[...(d.background ? [] : [{ value: '', label: both ? 'Choose a background' : 'The app chooses one' }]), ...BACKGROUNDS.map((b) => ({ value: b.id, label: b.name }))]} /></div>
          {info && d.level >= info.subAt && <SubCards cls={d.cls} level={d.level} value={d.sub} set={(sub) => main(d, { sub })} />}
          <Campaign d={d} set={change} /></section>
      </div>
      <aside className="maker-side" aria-label="Your character so far">{both ? <Summary d={d} /> : <><h2>Your character</h2><p>{d.race ? 'Now choose a class.' : d.cls ? 'Now choose a race.' : 'Choose a race and a class.'} Then you see the complete character here.</p></>}</aside>
      <Foot><Btn onClick={() => surprise(d.level)}>Surprise me</Btn><Btn look="main" disabled={need.length > 0} onClick={make}>{need.length ? `Still needed: ${need.join(', ')}` : 'Make the character sheet'}</Btn></Foot>
    </div>
  );
}
const ABOUT: Record<StepId, string> = { race: 'Race', class: 'Skills and class', scores: 'Ability scores', background: 'Background and personality', equipment: 'Equipment', spells: 'Spells' };
function Summary({ d }: { d: Draft }) {
  const b = { ...d, ...kitOf(d) }, w = work(b), todo = [...w.todo, ...kitTodo(d)], good = SKILLS.filter((s) => w.skills.has(s.id));
  return (
    <>
      <div className="hello"><Cut name={d.cls} size="large" /><div><h2>{d.name.trim() || 'Your character'}</h2><p>{lineOf(d)}</p>{d.more.length > 0 && <p>{classLine(d)}</p>}</div></div>
      <Glance b={b} />
      <dl className="facts wide">{([['Good at', good.map((s) => `${s.name} ${signed(w.skill[s.id].value)}`).join(', ')], ['Attacks', w.attacks.slice(0, 3).map((a) => `${a.name} ${signed(a.hit.value)}`).join(', ')]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {todo.length > 0 ? <div className="note"><p><b>Still open:</b> {todo.map((t) => t.text).join('. ')}.</p><Btn onClick={() => setDraft(fillOpen(d) as Draft)}>Choose the rest for me</Btn></div> : <p className="soft">The app has made all other choices. You can change them here:</p>}
      <ul className="links">{stepsFor(d).map((s) => <li key={s.id}><a className="btn" href={`#/new/${s.id}`}>{ABOUT[s.id]}{todo.some((t) => t.step === s.id) && <span className="tag">Open</span>}</a></li>)}</ul>
    </>
  );
}
