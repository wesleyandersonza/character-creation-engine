/** The list of all characters. */
import { go } from '../../app/route';
import { Btn } from '../../ui/controls';
import { Belongs, lineOf, titleOf } from '../../tavern/bits';
import { Cut } from '../../tavern/Cut';
import { OpenFile } from '../../tavern/OpenFile';
import { setDraft, useTavern, type Hero } from '../../tavern/store';
import { getClass, getRace } from '../../tavern/basics';
import { surprise } from './Maker';
import { startQuestions } from './Questions';

const Row = ({ h }: { h: Hero }) => <li><a className="person-row" href={`#/sheet/${h.id}`}><Cut name={h.cls} /><span><b>{titleOf(h)}</b><span>{lineOf(h)}</span><span className="soft">{h.fate ? (h.fate.end === 'fallen' ? 'This character has died.' : 'This character has completed the journey.') : <Belongs h={h} />}</span></span></a></li>;
export function Home() {
  const heroes = useTavern((s) => s.heroes), d = useTavern((s) => s.draft), list = [...heroes].sort((a, b) => Number(!!a.fate) - Number(!!b.fate) || b.updated - a.updated), open = d && (d.cls || d.race || d.name.trim() || (d.way === 'game' && d.answers.length > 0));
  const start = () => { setDraft(null); go('new'); };
  return (
    <>
      <h1>{list.length ? 'Your characters' : 'Make a character in a few minutes'}</h1>
      {!list.length && <p className="lead">Choose a race and a class, or answer nine short questions about how you like to play. The app makes all other choices for you, and you can change every one of them. Then send the finished sheet to your Game Master.</p>}
      <div className="row actions"><Btn look="main" onClick={start}>New character</Btn><Btn onClick={startQuestions}>Help me choose</Btn><Btn onClick={() => { setDraft(null); surprise(); go('new'); }}>Surprise me</Btn><OpenFile>Open a file</OpenFile></div>
      {open && <div className="note"><p>You have started a character: <b>{[d.name.trim(), getRace(d.race)?.name, getClass(d.cls)?.name].filter(Boolean).join(', ') || `question ${d.answers.length + 1} is next`}</b>.</p><Btn onClick={() => go(d.way === 'game' && !d.cls ? `questions/${d.answers.length + 1}` : 'new')}>Continue</Btn></div>}
      {list.length > 0 && <ul className="people">{list.map((h) => <Row key={h.id} h={h} />)}</ul>}
      {!list.length && <div className="show-cuts" aria-hidden="true">{['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'].map((c) => <Cut key={c} name={c} />)}</div>}
    </>
  );
}
