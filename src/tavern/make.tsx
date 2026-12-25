/** Everything that happens at the bar: the three ways to make a character, and the moment when the new character stands there. */
import { useState, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Field, Foot, Glyph, Pick, say, Stepper } from '../ui/controls';
import { CLASSES, EASE, getClass, guess, NAMES, RACE_LIST, recommend, SAMPLE, subFor, WAYS, type Wish } from './basics';
import { Box, CampaignSelect, ClassSelect, floorName, Later, lineOf, RaceSelect, SubSelect, titleOf, Token } from './bits';
import { Cut } from './Cut';
import { act } from './Scene';
import { addHero, floorOf, getState, GROUND, newDraft, setDraft, useTavern, type Draft, type Hero, type Way } from './store';

const WAY: Record<Way, { name: string; line: string; first: string; again: string }> = {
  game: { name: 'Let’s play a game...', line: 'Answer a few questions about a small adventure. The barkeep then suggests a class for you.', first: 'new/game/1', again: 'the game' },
  story: { name: 'Let me tell you a story...', line: 'Build your character step by step, and make every choice yourself.', first: 'new/story/race', again: 'your story' },
  guess: { name: 'Take a guess...', line: 'Choose what matters to you. The barkeep does the rest.', first: 'new/guess/wishes', again: 'the guess' },
};
export function Bar({ floor }: { floor: string }) {
  const draft = useTavern((s) => s.draft), campaigns = useTavern((s) => s.campaigns);
  const start = (way: Way) => { setDraft(newDraft(way, floor === GROUND ? null : floor)); go(WAY[way].first); };
  const resume = draft && (draft.cls || draft.race || draft.name || draft.answers.length > 0) ? draft : null;
  return (
    <>
      <h1>At the bar</h1>
      <p className="says">“A new face! {floor === GROUND ? '' : `Someone for ${floorName(floor, campaigns)}, I think. `}Tell me who you are.”</p>
      {resume && <div className="note"><p><b>You have an unfinished character.</b> If you start again, the app forgets it.</p><Btn look="main" onClick={() => go(resume.way === 'game' && resume.answers.length < SAMPLE.length ? `new/game/${resume.answers.length + 1}` : resume.cls && resume.race ? `new/${resume.way}/finish` : resume.way === 'game' ? 'new/game/result' : resume.way === 'story' && resume.race ? 'new/story/class' : WAY[resume.way].first)}>Go on with {WAY[resume.way].again}</Btn></div>}
      <div className="start">{(['game', 'story', 'guess'] as const).map((w) => <button key={w} type="button" className="big" onClick={() => start(w)}><Glyph name={{ game: 'dice', story: 'book', guess: 'star' }[w]} /><b>{WAY[w].name}</b><span>{WAY[w].line}</span></button>)}</div>
      <Btn onClick={() => go(`floor/${floor}`)}>Back to the room</Btn>
    </>
  );
}

const change = (d: Draft, part: Partial<Draft>) => {
  const n = { ...d, ...part };
  // The path of another class does not fit any more.
  setDraft({ ...n, sub: subFor(n.cls, n.sub, n.level) });
};
const cancel = (d: Draft) => <Btn look="quiet" onClick={() => go(`floor/${d.campaign ?? GROUND}/bar`)}>Back to the bar</Btn>;

// ---- 1. "Let's play a game" ----
function Game({ d, step }: { d: Draft; step: string }) {
  const no = Number(step), q = SAMPLE[no - 1];
  if (q && no <= d.answers.length + 1) {
    const last = SAMPLE[no - 2]?.choices[d.answers[no - 2]];
    const answer = (i: number) => { change(d, { answers: [...d.answers.slice(0, no - 1), i], cls: '' }); go(no < SAMPLE.length ? `new/game/${no + 1}` : 'new/game/result'); };
    return (
      <>
        <h1>{WAY.game.name}</h1>
        <p className="soft">Question {no} of {SAMPLE.length}. These are sample questions. The complete adventure comes in a later stage.</p>
        {last && <p className="says">“{last.reply}”</p>}
        <Box title={q.ask}><p>{q.scene}</p><div className="stack">{q.choices.map((c, i) => <button key={c.text} type="button" className="btn answer" aria-pressed={d.answers[no - 1] === i} onClick={() => answer(i)}>{c.text}</button>)}</div></Box>
        <div className="row">{no > 1 && <Btn onClick={() => go(`new/game/${no - 1}`)}>Question before</Btn>}{cancel(d)}</div>
      </>
    );
  }
  if (d.answers.length < SAMPLE.length) return <Lost to={`new/game/${d.answers.length + 1}`} text="Some questions are still open." word="Go to the next question" />;
  const best = recommend(d.answers).slice(0, 3), reply = SAMPLE.at(-1)!.choices[d.answers.at(-1)!]?.reply;
  return (
    <>
      <h1>The barkeep has an idea</h1>
      <p className="says">“{reply} Let me think. I would say that you are a {getClass(best[0])!.name.toLowerCase()}.”</p>
      <Box title="Classes that fit your answers" k="class"><p>The first class fits best. You can also choose one of the others.</p>
        <div className="picks">{best.map((id) => <ClassCard key={id} id={id} on={d.cls === id} pick={() => change(d, { cls: id })} />)}</div></Box>
      <Foot><Btn onClick={() => go(`new/game/${SAMPLE.length}`)}>Question before</Btn><Btn look="main" disabled={!d.cls} onClick={() => go('new/game/finish')}>{d.cls ? `Go on as a ${getClass(d.cls)!.name.toLowerCase()}` : 'Choose a class first'}</Btn></Foot>
    </>
  );
}
const ClassCard = ({ id, on, pick }: { id: string; on: boolean; pick: () => void }) => { const c = getClass(id)!; return <button type="button" className="pick" aria-pressed={on} onClick={pick}><Cut name={id} /><b>{c.name}</b><span>{c.line}</span><span className="tag">{WAYS[c.way]}</span><span className="tag">{EASE[c.ease]}</span></button>; };

// ---- 2. "Let me tell you a story" ----
const STEPS = [{ id: 'race', name: 'Race' }, { id: 'class', name: 'Class' }, { id: 'scores', name: 'Ability scores' }, { id: 'background', name: 'Background' }, { id: 'equipment', name: 'Equipment' }, { id: 'spells', name: 'Spells' }, { id: 'finish', name: 'Finish' }];
const COMING: Record<string, { title: string; list: string[] }> = {
  scores: { title: 'Ability scores', list: ['Place the standard numbers, use points, or roll dice.', 'See how the race changes each number.', 'Get a suggestion that fits the class.'] },
  background: { title: 'Background', list: ['Choose one of the 13 backgrounds of the book, or make your own.', 'Choose skills, languages and alignment.', 'Write about personality, ideals, bonds and flaws.'] },
  equipment: { title: 'Equipment', list: ['Choose the starting equipment of the class and the background.', 'Or start with gold and buy the equipment.'] },
  spells: { title: 'Spells', list: ['Choose cantrips and spells from the list of the class.', 'This step will appear only for classes with magic.'] },
};
function Story({ d, step }: { d: Draft; step: string }) {
  const at = Math.max(0, STEPS.findIndex((s) => s.id === step)), s = STEPS[at], next = STEPS[at + 1], before = STEPS[at - 1], later = COMING[s.id];
  const missing = (s.id === 'race' && !d.race) || (s.id === 'class' && !d.cls);
  return (
    <>
      <h1>{WAY.story.name}</h1>
      <p className="step-count">Step {at + 1} of {STEPS.length}: <b>{s.name}</b></p>
      <nav className="steps" aria-label="Steps">{STEPS.map((t) => <button key={t.id} type="button" className="btn toggle" aria-current={t.id === s.id ? 'step' : undefined} onClick={() => go(`new/story/${t.id}`)}>{t.name}</button>)}</nav>
      {s.id === 'race' && <Box title="Which people do you come from?" k="race"><div className="picks">{RACE_LIST.map((r) => <button key={r.id} type="button" className="pick" aria-pressed={d.race === r.id} onClick={() => change(d, { race: r.id })}><Cut name={r.id} /><b>{r.name}</b><span>{r.line}</span></button>)}</div></Box>}
      {s.id === 'class' && <><Box title="What do you do best?" k="class"><div className="picks">{CLASSES.map((c) => <ClassCard key={c.id} id={c.id} on={d.cls === c.id} pick={() => change(d, { cls: c.id })} />)}</div></Box>
        <Box title="Level and subclass" k="level"><Stepper label="Level" k="level" value={d.level} set={(level) => change(d, { level })} min={1} max={20} by={[1, 5]} /><SubSelect cls={d.cls} level={d.level} value={d.sub} set={(sub) => change(d, { sub })} /></Box></>}
      {later && <Box title={later.title} k={s.id}><Later><p>Here you will be able to:</p><ul>{later.list.map((l) => <li key={l}>{l}</li>)}</ul></Later></Box>}
      <Foot>{before ? <Btn onClick={() => go(`new/story/${before.id}`)}>Back: {before.name}</Btn> : cancel(d)}<Btn look="main" disabled={missing} onClick={() => go(`new/story/${next.id}`)}>{missing ? `Choose a ${s.id} first` : `Next: ${next.name}`}</Btn></Foot>
    </>
  );
}

// ---- 3. "Take a guess" ----
function Guess({ d }: { d: Draft }) {
  const [w, setW] = useState<Wish>({ way: 'any', ease: 'any', level: d.level });
  return (
    <>
      <h1>{WAY.guess.name}</h1>
      <p className="says">“Give me a hint or two, and I will tell you who you are.”</p>
      <Box title="Your hints"><Pick label="How do you want to solve a fight?" value={w.way} set={(way) => setW({ ...w, way })} options={[{ value: 'any', label: 'Surprise me' }, { value: 'weapons', label: 'With weapons' }, { value: 'magic', label: 'With magic' }, { value: 'both', label: 'With both' }]} />
        <Pick label="How many choices do you want to have while you play?" value={w.ease} set={(ease) => setW({ ...w, ease })} options={[{ value: 'any', label: 'Surprise me' }, { value: 'easy', label: 'As few as possible' }]} />
        <Stepper label="Level" k="level" value={w.level} set={(level) => setW({ ...w, level })} min={1} max={20} by={[1, 5]} /></Box>
      <Foot>{cancel(d)}<Btn look="main" glyph="dice" onClick={() => { change(d, guess(w)); go('new/guess/finish'); }}>Take a guess</Btn></Foot>
    </>
  );
}

// ---- The last page of all three ways ----
function Finish({ d }: { d: Draft }) {
  const ready = !!(d.race && d.cls && d.name.trim());
  const make = () => { const h = addHero(d); setDraft(null); go(`floor/${floorOf(getState(), h)}/arrive/${h.id}`, true); };
  const back = { game: 'new/game/result', story: 'new/story/spells', guess: 'new/guess/wishes' }[d.way];
  return (
    <>
      <h1>Who are you?</h1>
      <p className="lead">Check your character. You can still change everything on this page.</p>
      <Box title="Name"><Field label="Name of the character" value={d.name} set={(name) => change(d, { name: name.slice(0, 80) })} /><Btn glyph="dice" onClick={() => change(d, { name: NAMES.filter((n) => n !== d.name)[Math.floor(Math.random() * (NAMES.length - 1))] })}>Choose a name for me</Btn></Box>
      <Box title="Race, class and level"><div className="grid two"><RaceSelect value={d.race} set={(race) => change(d, { race })} /><ClassSelect value={d.cls} set={(cls) => change(d, { cls })} /><Stepper label="Level" k="level" value={d.level} set={(level) => change(d, { level })} min={1} max={20} by={[1, 5]} /><SubSelect cls={d.cls} level={d.level} value={d.sub} set={(sub) => change(d, { sub })} /></div></Box>
      <Box title="Campaign" k="campaign"><Place d={d} set={(p) => change(d, p)} /></Box>
      <Foot><Btn onClick={() => go(back)}>Back</Btn><Btn look="main" disabled={!ready} onClick={make}>{ready ? 'Make this character' : `Still needed: ${[!d.name.trim() && 'name', !d.race && 'race', !d.cls && 'class'].filter(Boolean).join(', ')}`}</Btn></Foot>
    </>
  );
}
/** The campaign of a character, and whether this is the main character or a backup. */
export function Place({ d, set }: { d: Pick<Hero, 'campaign' | 'role'>; set: (p: Partial<Pick<Hero, 'campaign' | 'role'>>) => void }) {
  const known = useTavern((s) => s.campaigns).some((c) => c.id === d.campaign);
  return <><CampaignSelect value={d.campaign} set={(campaign) => set({ campaign, role: campaign ? d.role : 'main' })} />{known ? <Pick label="Role in this campaign" k="backup" value={d.role} set={(role) => set({ role })} options={[{ value: 'main', label: 'Main character' }, { value: 'backup', label: 'Backup character' }]} /> : <p className="soft">You can add the character to a campaign later. To start a new campaign, use the stairs.</p>}</>;
}
const Lost = ({ to, text, word }: { to: string; text: string; word: string }): ReactNode => <><h1>One step back</h1><p className="lead">{text}</p><Btn look="main" onClick={() => go(to, true)}>{word}</Btn></>;

export function Make({ way, step = '' }: { way: string; step?: string }) {
  const d = useTavern((s) => s.draft);
  if (!d || d.way !== way) return <Lost to={`floor/${GROUND}/bar`} text="There is no unfinished character here. Talk to the barkeep to start." word="Go to the bar" />;
  if (step === 'finish') return <Finish d={d} />;
  return way === 'game' ? <Game d={d} step={step} /> : way === 'story' ? <Story d={d} step={step} /> : <Guess d={d} />;
}

/** The new character stands at the bar, and the player decides what happens next. */
export function Arrive({ h, floor }: { h: Hero; floor: string }) {
  return (
    <>
      <h1>{titleOf(h)}</h1>
      <div className="figure"><Token h={h} /><span className="token"><Cut name={h.race} /></span><p>{lineOf(h)}</p></div>
      <p className="says">“Welcome, {h.name}. Do you want to sit down, or is there an adventure waiting?”</p>
      <div className="start">
        <button type="button" className="big" onClick={async () => { await act(h, 'sit'); say(`${h.name} sits down at the ${h.role === 'backup' ? 'table for backup characters' : 'long table'}.`); go(`floor/${floor}`, true); }}><Glyph name="person" /><b>Rest</b><span>Sit down at the table with the others.</span></button>
        <button type="button" className="big" onClick={async () => { await act(h, 'leave'); go(`sheet/${h.id}`); }}><Glyph name="road" /><b>Adventure</b><span>Go through the door on the right, and open the character sheet.</span></button>
      </div>
    </>
  );
}
