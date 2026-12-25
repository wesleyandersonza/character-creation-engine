/** Everything that happens at the bar: the three ways to make a character, and the moment when the new character stands there. */
import { useState, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Field, Foot, Pick, say, Stepper } from '../ui/controls';
import { x } from '../ui/explain';
import { getClass, guess, NAMES, recommend, SAMPLE, subFor, type Wish } from './basics';
import { Box, CampaignSelect, ClassSelect, floorName, lineOf, RaceSelect, SubSelect, titleOf } from './bits';
import { EMPTY } from './rules/model';
import { fillOpen, kitOf, kitTodo, work } from './rules/work';
import { KEEPS } from './art/people';
import { SPOTS } from './art/room';
import { act, type Spot } from './Scene';
import { ClassCard, Glance, StepBody, STEPS, stepsFor, type StepId } from './steps';
import { addHero, floorOf, getState, GROUND, lookOf, newDraft, setDraft, useTavern, type Draft, type Hero, type Way } from './store';

const WAY: Record<Way, { name: string; line: string; first: string; again: string }> = {
  game: { name: 'Let’s play a game...', line: 'Answer a few questions about a small adventure. The barkeep then suggests a class for you.', first: 'new/game/1', again: 'the game' },
  story: { name: 'Let me tell you a story...', line: 'Build your character step by step, and make every choice yourself.', first: 'new/story/race', again: 'your story' },
  guess: { name: 'Take a guess...', line: 'Choose what matters to you. The barkeep does the rest.', first: 'new/guess/wishes', again: 'the guess' },
};
export const startWay = (way: Way, floor: string) => { setDraft(newDraft(way, floor === GROUND ? null : floor)); go(WAY[way].first); };
/** The things on the bar: the dice, the book and the glass ball stand for the three ways. */
export const barSpots = (floor: string): Spot[] => ([['dice', 'game'], ['story', 'story'], ['cards', 'guess']] as const).map(([id, way]) => ({ id, box: SPOTS[id], sign: WAY[way].name, label: WAY[way].name, twin: true, hover: true, press: () => startWay(way, floor) }));
/** The door is open for a new character. */
export const arriveSpots = (h: Hero): Spot[] => [{ id: 'door', box: SPOTS.door, sign: 'Adventure', label: 'Door: go on an adventure', twin: true, press: () => void leave(h) }];
const leave = async (h: Hero) => { await act(h, 'leave'); go(`sheet/${h.id}`); };
export function Bar({ floor }: { floor: string }) {
  const draft = useTavern((s) => s.draft), campaigns = useTavern((s) => s.campaigns);
  const resume = draft && (draft.cls || draft.race || draft.name || draft.answers.length > 0) ? draft : null;
  const keep = KEEPS[useTavern((s) => lookOf(s, floor).who)];
  return (
    <section className="talk">
      <h1 className="sr">At the bar</h1>
      <p className="speech"><b>{keep.name}</b>“A new face! {floor === GROUND ? '' : `Someone for ${floorName(floor, campaigns)}, I think. `}How do you want to tell me who you are?”</p>
      <div className="replies" data-tour="ways">
        {resume && <button type="button" className="reply" onClick={() => go(resume.way === 'game' && resume.answers.length < SAMPLE.length ? `new/game/${resume.answers.length + 1}` : resume.cls && resume.race ? `new/${resume.way}/finish` : resume.way === 'game' ? 'new/game/result' : resume.way === 'story' && resume.race ? 'new/story/class' : WAY[resume.way].first)}><b>Go on with {WAY[resume.way].again}</b><span>You have an unfinished character. If you start again, the app forgets it.</span></button>}
        {(['game', 'story', 'guess'] as const).map((w) => <button key={w} type="button" className="reply" onClick={() => startWay(w, floor)}><b>{WAY[w].name}</b><span>{WAY[w].line}</span></button>)}
        <button type="button" className="reply" onClick={() => go(`floor/${floor}`)}><b>Back to the room</b></button>
      </div>
    </section>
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
      <section className="talk">
        <h1 className="small-head">{WAY.game.name}</h1>
        <p className="soft">Question {no} of {SAMPLE.length}. These are sample questions. The complete adventure comes in a later stage.</p>
        {last && <p className="speech">“{last.reply}”</p>}
        <h2>{q.ask}</h2><p>{q.scene}</p>
        <div className="replies">{q.choices.map((c, i) => <button key={c.text} type="button" className="reply answer" aria-pressed={d.answers[no - 1] === i} onClick={() => answer(i)}>{c.text}</button>)}</div>
        <div className="row">{no > 1 && <Btn onClick={() => go(`new/game/${no - 1}`)}>Question before</Btn>}{cancel(d)}</div>
      </section>
    );
  }
  if (d.answers.length < SAMPLE.length) return <Lost to={`new/game/${d.answers.length + 1}`} text="Some questions are still open." word="Go to the next question" />;
  const best = recommend(d.answers).slice(0, 3), reply = SAMPLE.at(-1)!.choices[d.answers.at(-1)!]?.reply;
  return (
    <section className="talk">
      <h1>The barkeep has an idea</h1>
      <p className="speech">“{reply} Let me think. I would say that you are a {getClass(best[0])!.name.toLowerCase()}.”</p>
      <h2 {...x('class')}>Classes that fit your answers</h2><p>The first class fits best. You can also choose one of the others.</p>
      <div className="picks">{best.map((id) => <ClassCard key={id} id={id} on={d.cls === id} pick={() => change(d, { cls: id })} />)}</div>
      <div className="row between"><Btn onClick={() => go(`new/game/${SAMPLE.length}`)}>Question before</Btn><Btn look="main" disabled={!d.cls} onClick={() => go('new/game/finish')}>{d.cls ? `Go on as a ${getClass(d.cls)!.name.toLowerCase()}` : 'Choose a class first'}</Btn></div>
    </section>
  );
}

// ---- 2. "Let me tell you a story" ----
/** The steps. The other two ways also use them, for a person who wants to change something at the end. */
function Story({ d, step }: { d: Draft; step: StepId }) {
  const list = stepsFor(d), at = Math.max(0, list.findIndex((s) => s.id === step)), s = list[at], next = list[at + 1], before = list[at - 1], story = d.way === 'story', to = (id: string) => go(`new/${d.way}/${id}`);
  const missing = (s.id === 'race' && !d.race) || (s.id === 'class' && !d.cls);
  return (
    <>
      <h1>{WAY[d.way].name}</h1>
      <p className="step-count">Step {at + 1} of {list.length + 1}: <b>{s.name}</b></p>
      <StepNav list={[...list, { id: 'finish', name: 'Finish' }]} now={s.id} to={to} />
      <StepBody id={s.id} b={d} set={(part) => change(d, part)} />
      {story ? <Foot>{before ? <Btn onClick={() => to(before.id)}>Back: {before.name}</Btn> : cancel(d)}<Btn look="main" disabled={missing} onClick={() => to(next?.id ?? 'finish')}>{missing ? `Choose a ${s.id} first` : `Next: ${next?.name ?? 'Finish'}`}</Btn></Foot> : <Foot><Btn look="main" onClick={() => to('finish')}>Done</Btn></Foot>}
    </>
  );
}
export const StepNav = ({ list, now, to }: { list: readonly { id: string; name: string }[]; now: string; to: (id: string) => void }) => <nav className="steps" aria-label="Steps">{list.map((t) => <button key={t.id} type="button" className="btn toggle" aria-current={t.id === now ? 'step' : undefined} onClick={() => to(t.id)}>{t.name}</button>)}</nav>;

// ---- 3. "Take a guess" ----
function Guess({ d }: { d: Draft }) {
  const [w, setW] = useState<Wish>({ way: 'any', ease: 'any', level: d.level });
  return (
    <section className="talk">
      <h1 className="small-head">{WAY.guess.name}</h1>
      <p className="speech">“Give me a hint or two, and I will tell you who you are.”</p>
      <Pick label="How do you want to solve a fight?" value={w.way} set={(way) => setW({ ...w, way })} options={[{ value: 'any', label: 'Surprise me' }, { value: 'weapons', label: 'With weapons' }, { value: 'magic', label: 'With magic' }, { value: 'both', label: 'With both' }]} />
        <Pick label="How many choices do you want to have while you play?" value={w.ease} set={(ease) => setW({ ...w, ease })} options={[{ value: 'any', label: 'Surprise me' }, { value: 'easy', label: 'As few as possible' }]} />
        <Stepper label="Level" k="level" value={w.level} set={(level) => setW({ ...w, level })} min={1} max={20} by={[1, 5]} />
      <div className="row between">{cancel(d)}<Btn look="main" glyph="dice" onClick={() => { setDraft(fillOpen({ ...d, ...EMPTY, ...guess(w) }) as Draft); go('new/guess/finish'); }}>Take a guess</Btn></div>
    </section>
  );
}

// ---- The last page of all three ways ----
function Finish({ d }: { d: Draft }) {
  const ready = !!(d.race && d.cls && d.name.trim());
  const make = () => { const h = addHero(d); setDraft(null); go(`floor/${floorOf(getState(), h)}/arrive/${h.id}`, true); };
  const back = { game: 'new/game/result', story: `new/story/${stepsFor(d).at(-1)!.id}`, guess: 'new/guess/wishes' }[d.way], todo = d.race && d.cls ? [...work(d).todo, ...kitTodo(d)] : [], auto = d.way !== 'story';
  // Outside the story, the barkeep looks after the small choices when the race, the class or the level changes.
  const main = (part: Partial<Draft>) => { const n = { ...d, ...part, ...(auto && part.cls && d.method === 'array' ? { base: null } : {}) }; if (auto && n.race && n.cls) setDraft(fillOpen({ ...n, sub: subFor(n.cls, n.sub, n.level) }) as Draft); else change(d, n); };
  return (
    <>
      <h1>Who are you?</h1>
      <p className="lead">Check your character. You can still change everything on this page.</p>
      <Box title="Name"><Field label="Name of the character" value={d.name} set={(name) => change(d, { name: name.slice(0, 80) })} /><Btn glyph="dice" onClick={() => change(d, { name: NAMES.filter((n) => n !== d.name)[Math.floor(Math.random() * (NAMES.length - 1))] })}>Choose a name for me</Btn></Box>
      <Box title="Race, class and level"><div className="grid two"><RaceSelect value={d.race} set={(race) => main({ race })} /><ClassSelect value={d.cls} set={(cls) => main({ cls })} /><Stepper label="Level" k="level" value={d.level} set={(level) => main({ level })} min={1} max={20} by={[1, 5]} /><SubSelect cls={d.cls} level={d.level} value={d.sub} set={(sub) => change(d, { sub })} /></div></Box>
      {d.race && d.cls && <Box title="Your character so far" action={<div className="row tight">{stepsFor(d).filter((t) => t.id !== 'race').map((t) => <Btn key={t.id} glyph="edit" onClick={() => go(`new/${d.way}/${t.id}`)}>{t.name}</Btn>)}</div>}><Glance b={{ ...d, ...kitOf(d) }} />
        {todo.length > 0 ? <div className="note"><div><p><b>Some choices are still open.</b> You can make them now or later.</p><ul className="todo">{todo.map((t) => <li key={t.text}><span>{t.text}</span><Btn onClick={() => go(`new/${d.way}/${t.step}`)} aria-label={`Choose now: ${t.text}`}>Choose now</Btn></li>)}</ul></div><Btn look="main" glyph="dice" onClick={() => { setDraft(fillOpen(d) as Draft); say('The barkeep made the open choices for you.'); }}>Choose the rest for me</Btn></div> : <p className="soft">All choices are made.</p>}</Box>}
      <Box title="Campaign" k="campaign"><Place d={d} set={(p) => change(d, p)} /></Box>
      <Foot><Btn onClick={() => go(back)}>Back</Btn><Btn look="main" disabled={!ready} onClick={make}>{ready ? 'Make this character' : `Still needed: ${[!d.name.trim() && 'name', !d.race && 'race', !d.cls && 'class'].filter(Boolean).join(', ')}`}</Btn></Foot>
    </>
  );
}
/** The campaign of a character, and whether this is the main character or a backup. */
export function Place({ d, set }: { d: Pick<Hero, 'campaign' | 'role'>; set: (p: Partial<Pick<Hero, 'campaign' | 'role'>>) => void }) {
  const known = useTavern((s) => s.campaigns).some((c) => c.id === d.campaign);
  return <><CampaignSelect value={d.campaign} set={(campaign) => set({ campaign, role: campaign ? d.role : 'main' })} />{known ? <Pick label="Role in this campaign" k="backup" value={d.role} set={(role) => set({ role })} options={[{ value: 'main', label: 'Main character' }, { value: 'backup', label: 'Backup character' }]} /> : <p className="soft">You can add the character to a campaign later. To start a new campaign, go up the stairs.</p>}</>;
}
const Lost = ({ to, text, word }: { to: string; text: string; word: string }): ReactNode => <><h1>One step back</h1><p className="lead">{text}</p><Btn look="main" onClick={() => go(to, true)}>{word}</Btn></>;

export function Make({ way, step = '' }: { way: string; step?: string }) {
  const d = useTavern((s) => s.draft);
  if (!d || d.way !== way) return <Lost to={`floor/${GROUND}/bar`} text="There is no unfinished character here. Talk to the barkeep to start." word="Go to the bar" />;
  if (step === 'finish') return <Finish d={d} />;
  const s = STEPS.find((q) => q.id === step)?.id; if (s) return <Story d={d} step={s} />;
  return way === 'game' ? <Game d={d} step={step} /> : way === 'story' ? <Story d={d} step="race" /> : <Guess d={d} />;
}

/** The new character stands at the bar, and the player decides what happens next. */
export function Arrive({ h, floor }: { h: Hero; floor: string }) {
  const keep = KEEPS[useTavern((s) => lookOf(s, floor).who)];
  return (
    <section className="talk">
      <h1>{titleOf(h)}</h1><p className="soft">{lineOf(h)}</p>
      <p className="speech"><b>{keep.name}</b>“Welcome, {h.name}. Do you want to sit down, or is there an adventure waiting?”</p>
      <div className="replies">
        <button type="button" className="reply" data-tour="rest" onClick={async () => { await act(h, 'sit'); say(h.role === 'backup' ? `${h.name} waits at the bar with the other backup characters.` : `${h.name} sits down at the long table.`); go(`floor/${floor}`, true); }}><b>Rest</b><span>{h.role === 'backup' ? 'Wait at the bar until the group needs you.' : 'Sit down at the table with the others.'}</span></button>
        <button type="button" className="reply" onClick={() => void leave(h)}><b>Adventure</b><span>Go through the door on the right, and open the character sheet.</span></button>
      </div>
    </section>
  );
}
