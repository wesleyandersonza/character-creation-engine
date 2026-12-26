/** Changing a character that exists: all choices again, and one level more. */
import { useState } from 'react';
import { go } from '../app/route';
import { Btn, Foot, say } from '../ui/controls';
import { CLASSES, getClass, subFor } from './basics';
import { Box, StepNav, SubCards, titleOf } from './bits';
import { edition } from './edition';
import { Cut } from './Cut';
import { classLine, levelIn, levelOf, tidy, totalOf, whyNot } from './rules/multi';
import { type Build } from './rules/model';
import { asiLevels, fillOpen, scoresNow, work, type Work } from './rules/work';
import { armorText, ChoiceBox, Features, signed, StepBody, stepsFor, weaponText } from './steps';
import { build, changeHero, setSettings, undo, useTavern, type Hero } from './store';

/** The steps of the story, for a character that already exists. */
export function Edit({ h, step }: { h: Hero; step?: string }) {
  const list = stepsFor(h).filter((t) => t.id !== 'equipment'), at = list.find((t) => t.id === step)?.id ?? 'race';
  return <><h1>Change {h.name}</h1><p className="lead">Every change is saved at once. You can change the equipment on the sheet.</p><StepNav list={list} now={at} to={(id) => go(`edit/${h.id}/${id}`, true)} />
    <StepBody id={at} b={h} set={(part) => { const n = { ...h, ...part }; changeHero(h.id, { ...part, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) }, 'traits' in part || 'ideal' in part || 'bond' in part || 'flaw' in part ? 'person' : ''); }} />
    <Foot><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Done: go to the sheet</Btn></Foot></>;
}

/** One level higher: first the class, if the group allows more than one, then what comes, and then the new choices. */
export function LevelUp({ h }: { h: Hero }) {
  // "old" is the character before this page changed anything.
  const [old] = useState(h), [cls, setCls] = useState(h.cls), multi = useTavern((s) => s.settings.multi), from = totalOf(old), done = totalOf(h) > from, before = work(old), next = { ...old, ...levelIn(old, cls) }, w = work(done ? h : next), info = getClass(cls)!, at = levelOf(next, cls), fresh = at === 1, many = next.more.length > 0, name = info.name.toLowerCase();
  const set = (part: Partial<Build>) => { const n = { ...h, ...part }; changeHero(h.id, { ...part, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) }); }, sub = cls === h.cls ? h.sub : h.more.find((m) => m.cls === cls)?.sub, setSub = (id: string | undefined) => set(cls === h.cls ? { sub: id } : { more: h.more.map((m) => (m.cls === cls ? { ...m, sub: id } : m)) });
  const news = w.sources.filter((s) => s.at?.cls === cls).flatMap((s) => s.features.filter((f) => f.level === at)), grown = w.table.filter(([k, v]) => before.table.find(([q]) => q === k)?.[1] !== v), slots = w.slots.map((n, i) => ({ n, i, was: before.slots[i] ?? 0 })).filter((q) => q.n !== q.was), pact = (q: Work) => { const m = q.magics.find((c) => c.cls === 'warlock')?.magic; return m ? `${m.slots.at(-1)} of level ${m.max}` : 'none'; };
  const had = new Map(before.choices.map((c) => [c.id, c.count])), open = done ? w.choices.filter((c) => c.step !== 'background' && c.step !== 'race' && (c.open > 0 || !had.has(c.id) || had.get(c.id)! < c.count)) : [], learned = fresh ? ([['Armour', [...w.armor].filter((a) => !before.armor.has(a))], ['Weapons', [...w.weapons].filter((a) => !before.weapons.has(a))]] as const).filter(([, l]) => l.length) : [];
  if (from >= 20) return <><h1>{titleOf(h)}</h1><p className="lead">Level 20 is the highest level.</p><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Go to the sheet</Btn></>;
  const now = scoresNow(old), mine = [old.cls, ...old.more.map((m) => m.cls)], others = CLASSES.filter((c) => !mine.includes(c.id)).map((c) => ({ c, no: whyNot(c.id, old, now) })), wish = cls === h.cls ? info.subs.find((s) => s.id === h.wish) : undefined;
  return <><div className="hello"><Cut name={cls} size="large" /><div><h1>{done ? `${h.name} is now level ${from + 1}` : `${h.name}: from level ${from} to level ${from + 1}`}</h1><p className="lead">{many ? `${classLine(next)}. ` : ''}{done ? 'Make the new choices here. You can also do this later.' : 'This is what the next level brings.'}</p></div></div>
    {!done && (multi || mine.length > 1) && <Box title="Which class goes up?" k="multi"><div className="picks" role="group" aria-label="Your classes">{mine.map((id) => <button key={id} type="button" className="pick" aria-pressed={cls === id} onClick={() => setCls(id)}><Cut name={id} /><b>{getClass(id)!.name}</b><span>From level {levelOf(old, id)} to level {levelOf(old, id) + 1}</span></button>)}</div>
      {multi && <><h3>Or a new class</h3><p>The scores for your old class and for the new one must be 13 or higher.</p><div className="row tight" role="group" aria-label="New class">{others.map(({ c, no }) => <button key={c.id} type="button" className="btn toggle" aria-pressed={cls === c.id} disabled={!!no} onClick={() => setCls(c.id)}>{c.name}{no && <span className="soft"> ({no})</span>}</button>)}</div></>}</Box>}
    {!done && !multi && mine.length === 1 && <p className="row"><Btn onClick={() => setSettings({ multi: true })}>My group allows more than one class</Btn></p>}
    <Box title={many ? `New as a ${name} of level ${at}` : `New at level ${at}`}><dl className="facts"><div><dt>Hit points</dt><dd>{before.hp.value} → {w.hp.value}</dd></div>{w.prof !== before.prof && <div><dt>Proficiency bonus</dt><dd>{signed(before.prof)} → {signed(w.prof)}</dd></div>}{learned.map(([k, l]) => <div key={k}><dt>{k}</dt><dd>{k === 'Armour' ? armorText(l) : weaponText(l)}</dd></div>)}{grown.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}{slots.map((q) => <div key={q.i}><dt>Spell slots of level {q.i + 1}</dt><dd>{q.was} → {q.n}</dd></div>)}{pact(w) !== pact(before) && <div><dt>{w.slots.length ? 'Slots of your pact' : 'Spell slots'}</dt><dd>{pact(before)} → {pact(w)}</dd></div>}</dl>{news.length > 0 ? <Features list={news} /> : <p>{asiLevels(cls, at).includes(at) ? 'You can make your scores higher, or take a feat.' : 'There are no new features at this level.'}</p>}</Box>
    {done && at >= info.subAt && !sub && <Box title="Subclass" k="subclass">{wish && <p className="speech">“I remember your adventure. I think that you belong to this path: {wish.name}.” <Btn onClick={() => set({ sub: h.wish })}>Choose {wish.name}</Btn></p>}<SubCards cls={cls} level={at} value={sub} set={setSub} wish={wish?.id} /></Box>}
    {open.length > 0 && <Box title="Your new choices">{open.map((c) => <ChoiceBox key={c.id} c={c} b={h} set={set} />)}</Box>}
    <Foot>{done ? <><Btn glyph="dice" onClick={() => { const n = build(fillOpen(h)); changeHero(h.id, { ...n, gear: h.gear, purse: h.purse }); say(`${edition.helper} made the open choices for you.`, undo); }}>Choose the rest for me</Btn><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Done: go to the sheet</Btn></> : <><Btn onClick={() => go(`sheet/${h.id}`)}>Not now</Btn><Btn look="main" glyph="level" onClick={() => { set(levelIn(old, cls)); window.scrollTo(0, 0); }}>{many ? `Go up as a ${name}` : `Go up to level ${from + 1}`}</Btn></>}</Foot></>;
}
