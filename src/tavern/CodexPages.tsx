/** The codex inside the crystal ball: subjects, entries, and "Ponder", which answers questions. */
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Field, Fold, Select } from '../ui/controls';
import { CLASSES } from './basics';
import { CATS, getEntry, inCat, ponder, type Entry, type Part } from './codex';
import { Rolls } from './Rolls';
import { Cut } from './Cut';
import { isDiving } from './Scene';

const ASK = ['How do I heal?', 'What can I do on my turn?', 'What happens when I fall to 0 hit points?', 'Which spells use fire?', 'How far can I jump?'];
const to = (e: Entry) => go(`codex/${e.cat}/${e.id}`), catName = (id: string) => CATS.find((c) => c.id === id)?.name ?? '';
export function PonderBox({ start = '' }: { start?: string }) {
  const [q, setQ] = useState(start), ok = !!q.trim(); useEffect(() => setQ(start), [start]);
  return <form className="ponder" role="search" onSubmit={(e) => { e.preventDefault(); if (ok) go(`codex/ponder/${encodeURIComponent(q.trim().slice(0, 200))}`); }}><Field label="Ask a question, or write a word" value={q} set={setQ} /><Btn look="main" type="submit" glyph="spells" disabled={!ok}>Ponder</Btn></form>;
}
const Row = ({ e, note, text }: { e: Entry; note?: string; text?: string }) => <li><button type="button" className={`entry ${e.cut ? 'with-cut' : ''}`} onClick={() => to(e)}>{e.cut && <Cut name={e.cut} size="small" />}<b>{e.name}</b><span>{text ?? e.line}</span>{note && <small>{note}</small>}</button></li>;

export function CodexHome() {
  // The board appears after the view has arrived inside the ball.
  const [late] = useState(isDiving); return <section className={`mist ${late ? 'late' : ''}`}><h1>The codex</h1><p>The crystal ball knows the rules of the game. Ask it a question, or choose a subject.</p><PonderBox />
    <h2>Subjects</h2><div className="subjects">{CATS.map((c) => <button key={c.id} type="button" className="entry" onClick={() => go(`codex/${c.id}`)}><b>{c.name}</b><span>{c.text}</span></button>)}</div></section>;
}
export function CodexList({ cat }: { cat: string }) {
  const all = inCat(cat), [cls, setCls] = useState(''), [level, setLevel] = useState(''), [word, setWord] = useState(''), spells = cat === 'spells', w = word.trim().toLowerCase();
  const list = all.filter((e) => (!w || e.name.toLowerCase().includes(w)) && (!cls || e.facts.some(([k, v]) => k === 'Classes' && v.split(', ').includes(cls))) && (!level || e.group === level)), groups = [...new Set(all.map((e) => e.group ?? ''))].filter((g) => list.some((e) => (e.group ?? '') === g));
  const sorted = spells || cat === 'feats' || cat === 'conditions' ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : list, long = all.length > 60 && !w && !level;
  return <section className="mist"><Way /><h1>{catName(cat)}</h1>
    {all.length > 30 && <div className={spells ? 'grid three' : ''}><Field label="Find by name" value={word} set={setWord} />{spells && <><Select label="Class" value={cls} set={setCls} options={[{ value: '', label: 'All classes' }, ...CLASSES.filter((c) => all.some((e) => e.words.includes(c.id))).map((c) => ({ value: c.name, label: c.name }))]} /><Select label="Level" value={level} set={setLevel} options={[{ value: '', label: 'All levels' }, ...[...new Set(all.map((e) => e.group!))].sort((a, b) => (a === 'Cantrips' ? -1 : b === 'Cantrips' ? 1 : a.localeCompare(b))).map((g) => ({ value: g, label: g }))]} /></>}</div>}
    {(w || cls || level) && <p role="status">{list.length === 1 ? 'One entry fits.' : `${list.length} entries fit.`}</p>}
    {(spells ? groups.sort((a, b) => (a === 'Cantrips' ? -1 : b === 'Cantrips' ? 1 : a.localeCompare(b))) : groups).map((g) => { const rows = <ul className="entries">{sorted.filter((e) => (e.group ?? '') === g).map((e) => <Row key={e.id} e={e} />)}</ul>; return !g ? <div key="all">{rows}</div> : long ? <Fold key={g} title={<b>{g} <span className="soft">({sorted.filter((e) => e.group === g).length})</span></b>}>{rows}</Fold> : <section key={g}><h2>{g}</h2>{rows}</section>; })}
  </section>;
}
const Way = ({ cat }: { cat?: string }) => <nav className="row tight" aria-label="Way back"><Btn onClick={() => go('codex')}>All subjects</Btn>{cat && <Btn onClick={() => go(`codex/${cat}`)}>{catName(cat)}</Btn>}</nav>;
/** Paragraphs, and lines that belong to a list. */
function Text({ parts }: { parts: Part[] }) {
  const out: ReactNode[] = []; let rows: string[] = []; const end = () => { if (rows.length) out.push(<ul className="plain-list" key={out.length}>{rows.map((r) => { const m = /^([^:]{1,40}): (.+)$/.exec(r); return <li key={r}>{m ? <><b>{m[1]}:</b> {m[2]}</> : r}</li>; })}</ul>); rows = []; };
  for (const p of parts) { if (p.text.startsWith('* ')) { rows.push(p.text.slice(2)); continue; } end(); out.push(p.name ? <section key={out.length}><h2>{p.name} {(p.level || p.page) && <span className="soft">({[p.level && `level ${p.level}`, p.page && `page ${p.page}`].filter(Boolean).join(', ')})</span>}</h2><p>{p.text}</p>{p.rolls && <Rolls list={p.rolls} />}</section> : <div key={out.length}><p>{p.text}</p>{p.rolls && <Rolls list={p.rolls} />}</div>); } end(); return <>{out}</>;
}
export function CodexEntry({ e }: { e: Entry }) {
  const all = inCat(e.cat), at = all.indexOf(e), before = all[at - 1], next = all[at + 1], from = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => { const key = (k: KeyboardEvent) => { if ((k.target as Element).closest?.('input,textarea,select,dialog') || k.altKey || k.ctrlKey || k.metaKey) return; const n = k.key === 'ArrowRight' ? next : k.key === 'ArrowLeft' ? before : undefined; if (n) to(n); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [before, next]);
  // A swipe to the side goes to the next entry or to the one before.
  const up = (p: PointerEvent) => { const f = from.current; from.current = null; if (!f || p.pointerType === 'mouse') return; const dx = p.clientX - f.x, dy = p.clientY - f.y, n = dx < 0 ? next : before; if (n && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) to(n); };
  return <section className="mist one" onPointerDown={(p) => { from.current = { x: p.clientX, y: p.clientY }; }} onPointerUp={up} onPointerCancel={() => { from.current = null; }}><Way cat={e.cat} />
    <div className="hello">{e.cut && <Cut name={e.cut} size="large" />}<div><h1>{e.name}</h1><p className="soft">{e.group ? `${e.group}. ` : ''}{e.page && `Player’s Handbook, page ${e.page}.`}</p></div></div>
    {e.facts.length > 0 && <dl className="facts">{e.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    <Text parts={e.parts} />
    {!!e.list?.length && <><h2>More about this</h2><ul className="entries">{e.list.map((l) => getEntry(l)).filter((q): q is Entry => !!q).map((q) => <Row key={q.id} e={q} />)}</ul></>}
    <div className="row between turn">{before ? <Btn onClick={() => to(before)}>Before: {before.name}</Btn> : <span />}{next && <Btn look="main" onClick={() => to(next)}>Next: {next.name}</Btn>}</div></section>;
}
/** The mist moves for a short time, and then the answer appears. */
export function Ponder({ q, busy }: { q: string; busy: boolean }) {
  const found = useMemo(() => (q ? ponder(q) : []), [q]), [best, ...more] = found, brief = best && (best.part ? [best.part] : best.entry.parts.slice(0, 6));
  return <section className="mist"><Way /><h1>Ponder</h1><PonderBox start={q} />
    {!q && <><h2>For example</h2><div className="subjects">{ASK.map((a) => <button key={a} type="button" className="entry" onClick={() => go(`codex/ponder/${encodeURIComponent(a)}`)}><b>{a}</b></button>)}</div></>}
    {q && <div role="status">{busy ? <p className="soft">The mist moves...</p> : !best ? <p>The mist shows nothing for “{q}”. Try another word, or choose a subject.</p> : <p className="sr">{found.length} entries found. The best one is {best.entry.name}.</p>}</div>}
    {!busy && best && <><section className="answer-box"><h2>{best.entry.name}</h2><p className="soft">{catName(best.entry.cat)}{best.entry.page ? `, page ${best.entry.page}` : ''}</p><Text parts={brief} /><Btn look="main" onClick={() => to(best.entry)}>Open this entry</Btn></section>
      {more.length > 0 && <><h2>The mist also shows</h2><ul className="entries">{more.slice(0, 14).map((f) => <Row key={`${f.entry.cat}/${f.entry.id}`} e={f.entry} note={catName(f.entry.cat)} text={f.part ? `${f.part.name}: ${f.part.text}`.slice(0, 160) : undefined} />)}</ul></>}</>}
  </section>;
}
