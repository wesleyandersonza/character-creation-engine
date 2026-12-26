/** The questions about the play style, as plain text. At the end, the app suggests a character. */
import { go } from '../../app/route';
import { Btn, Foot } from '../../ui/controls';
import { getClass, getRace, getSub, subFor } from '../../tavern/basics';
import { Cut } from '../../tavern/Cut';
import { ask, found, isDone, QUESTIONS } from '../../tavern/game/quiz';
import { getBackground } from '../../tavern/rules/backgrounds';
import { EMPTY } from '../../tavern/rules/model';
import { fillOpen } from '../../tavern/rules/work';
import { newDraft, setDraft, useTavern, type Draft } from '../../tavern/store';

/** Begins with the first question. The answers are saved, so a player can go on later. */
export const startQuestions = () => { setDraft(newDraft('game', null)); go('questions/1'); };
export function Questions({ step }: { step: string }) {
  const d = useTavern((s) => s.draft); if (!d || d.way !== 'game') return <><h1>Find your character</h1><p className="lead">Answer {QUESTIONS} short questions about how you like to play. Then the app suggests a character.</p><Btn look="main" onClick={startQuestions}>Start</Btn></>;
  const list = ask(d.id, d.answers), over = isDone(list), no = Math.min(list.length, Math.max(1, Number(step) || 1)), at = list[no - 1];
  if (step === 'result' && over) return <Suggestion d={d} />;
  const answer = (i: number) => { const answers = [...d.answers.slice(0, no - 1), i]; setDraft({ ...d, answers, race: '', cls: '' }); go(no === QUESTIONS ? 'questions/result' : `questions/${no + 1}`); };
  return (
    <div className="ask-page">
      <p className="count" id="count">Question {no} of {QUESTIONS}</p><div className="bar-line" aria-hidden="true"><i style={{ width: `${(no / QUESTIONS) * 100}%` }} /></div>
      <h1>{at.q.ask}</h1>
      <div className="answers">{at.q.answers.map((a, i) => <button key={a.text} type="button" className="answer-line" aria-pressed={at.at === i} onClick={() => answer(i)}>{at.q.id === 'hero' && <Cut name={a.gives!} />}<span>{a.gives && at.q.id !== 'look' && at.q.id !== 'past' ? <><b>{a.short}</b><span>{a.text}</span></> : <b>{a.text}</b>}</span></button>)}</div>
      <p className="row"><Btn look="quiet" onClick={() => go(no > 1 ? `questions/${no - 1}` : '')}>Back</Btn></p>
    </div>
  );
}
function Suggestion({ d }: { d: Draft }) {
  const r = found(ask(d.id, d.answers)), take = (cls: string) => { const own = cls === r.cls, wish = own ? r.sub : ''; const n: Draft = { ...d, ...EMPTY, level: d.level, race: r.race, cls, background: r.background, wish, sub: subFor(cls, wish, d.level) }; setDraft(fillOpen(n) as Draft); go('new'); }, c = getClass(r.cls)!;
  return (
    <>
      <div className="hello"><Cut name={r.cls} size="large" /><div><h1>You are a {c.name.toLowerCase()}</h1><p className="lead">{c.line}</p></div></div>
      <dl className="facts">{[['Race', getRace(r.race)!.name], ['Background', getBackground(r.background)!.name], [d.level < c.subAt ? `Subclass, from level ${c.subAt}` : 'Subclass', getSub(r.cls, r.sub)!.name]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <section className="sheet-part"><h2>These classes also fit</h2><div className="answers">{r.others.map((id) => <button key={id} type="button" className="answer-line" onClick={() => take(id)}><Cut name={id} /><span><b>{getClass(id)!.name}</b><span>{getClass(id)!.line}</span></span></button>)}</div></section>
      <Foot><Btn onClick={() => go(`questions/${QUESTIONS}`)}>Back</Btn><Btn look="main" onClick={() => take(r.cls)}>Make this character</Btn></Foot>
    </>
  );
}
