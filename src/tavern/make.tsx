/** Everything that happens at the bar: the three ways to make a character, and the moment when the new character stands there. */
import { ANSWER_COLOURS } from './art/pages';
import { colourOf } from './game/colours';
import { useState, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Field, Foot, Pick, say, Stepper } from '../ui/controls';
import { x } from '../ui/explain';
import { getClass, guess, NAMES, getRace, getSub, subFor, type Wish } from './basics';
import { Cut } from './Cut';
import { Box, Place, StepNav, ClassSelect, floorName, lineOf, RaceSelect, SubSelect, titleOf } from './bits';
import { isOver, LENGTH, result, walk, type Found } from './game/play';
import { getBackground } from './rules/backgrounds';
import { EMPTY } from './rules/model';
import { classLine, tidy, totalOf } from './rules/multi';
import { fillOpen, kitOf, kitTodo, work } from './rules/work';
import { KEEPS } from './art/people';
import { SPOTS } from './art/room';
import { CloseUp, type Option } from './CloseUp';
import { act, type Spot } from './Scene';
import { Portrait, rollDice, Tale, TaleEnd } from './Tale';
import { useChatter } from './Chatter';
import { ClassCard, Glance, StepBody, STEPS, stepsFor, type StepId } from './steps';
import { addHero, floorOf, getState, GROUND, lookOf, newDraft, setDraft, useTavern, type Draft, type Hero, type Way } from './store';

const WAY: Record<Way, { name: string; line: string; first: string; again: string }> = {
  game: { name: 'Let’s play a game...', line: 'The crystal dice show you a valley that has lost its colours. The barkeep asks you nine simple questions about how you like to play, and finds a character for you.', first: 'new/game/1', again: 'the game' },
  story: { name: 'Let me tell you a story...', line: 'Build your character step by step, and make every choice yourself.', first: 'new/story/race', again: 'your story' },
  guess: { name: 'Take a guess...', line: 'Choose what matters to you. The barkeep does the rest.', first: 'new/guess/wishes', again: 'the guess' },
};
export const startWay = (way: Way, floor: string) => { if (way === 'game') rollDice(); setDraft(newDraft(way, floor === GROUND ? null : floor)); go(WAY[way].first); };
/** The door is open for a new character. */
export const arriveSpots = (h: Hero): Spot[] => [{ id: 'door', box: SPOTS.door, sign: 'Adventure', label: 'Door: go on an adventure', twin: true, press: () => void leave(h) }];
const leave = async (h: Hero) => { await act(h, 'leave'); go(`sheet/${h.id}`); };
/** The decor and the barkeep of a floor. */
export const useLook = (floor: string) => lookOf(useTavern((s) => s), floor);
export function Bar({ floor }: { floor: string }) {
  const draft = useTavern((s) => s.draft), campaigns = useTavern((s) => s.campaigns);
  const resume = draft && (draft.cls || draft.race || draft.name || draft.answers.length > 0) ? draft : null;
  const { who, decor } = useLook(floor), keep = KEEPS[who], tour = useTavern((s) => s.tour), said = useChatter(!tour, who, []);
  const again = resume && (resume.way === 'game' && !resume.race ? gameStep(resume) : resume.cls && resume.race ? `new/${resume.way}/finish` : resume.way === 'story' && resume.race ? 'new/story/class' : WAY[resume.way].first);
  const options: Option[] = [...([['dice', 'game'], ['story', 'story'], ['cards', 'guess']] as const).map(([id, way]): Option => ({ id, name: WAY[way].name, text: `${WAY[way].line}${resume ? ' If you start, the app forgets your unfinished character.' : ''}`, word: 'Start', act: () => startWay(way, floor) })), ...(resume ? [{ id: 'page' as const, name: `Go on with ${WAY[resume.way].again}`, text: `You have an unfinished character${resume.name ? `: ${resume.name}` : ''}.`, word: 'Go on', act: () => go(again!) }] : [])];
  return <CloseUp title="At the bar" hidden said={said.keep} who={who} decor={decor} options={options} picture={`${keep.name}, ${keep.about}, stands behind the bar. On the bar are three crystal dice, an open book${resume ? ', three cards and an unfinished page' : ' and three cards'}.`} speech={<p className="speech"><b>{keep.name}</b>“A new face! {floor === GROUND ? '' : `Someone for ${floorName(floor, campaigns)}, I think. `}How do you want to tell me who you are?”</p>} />;
}

const change = (d: Draft, part: Partial<Draft>) => {
  const n = { ...d, ...part };
  // The path of another class does not fit any more.
  setDraft({ ...n, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) });
};
const cancel = (d: Draft) => <Btn look="quiet" onClick={() => go(`floor/${d.campaign ?? GROUND}/bar`)}>Back to the bar</Btn>;

// ---- 1. "Let's play a game" ----
/** The address of the scene that is open now. */
const gameStep = (d: Draft) => { const s = walk(d.id, d.answers); return isOver(s) ? 'new/game/result' : `new/game/${s.length}`; };
function Game({ d, step }: { d: Draft; step: string }) {
  const steps = walk(d.id, d.answers), over = isOver(steps), no = Number(step) || 1, at = steps[no - 1], { who, decor } = useLook(d.campaign ?? GROUND);
  if (step !== 'result' && at) {
    const take = (i: number) => { const n = { ...d, answers: [...d.answers.slice(0, no - 1), i], cls: '', race: '', sub: undefined, background: '', picks: {}, base: null, gear: [], purse: 0, wish: '' }; setDraft(n); go(gameStep(n)); };
    return <Tale key={`${d.id}${no}`} scene={at.scene} {...(ANSWER_COLOURS ? { before: colourOf(d.id, d.answers.slice(0, no - 1)), after: at.scene.acts.map((_, i) => colourOf(d.id, [...d.answers.slice(0, no - 1), i])) } : {})} no={no} total={LENGTH} who={who} decor={decor} take={take} back={() => go(no > 1 ? `new/game/${no - 1}` : `floor/${d.campaign ?? GROUND}/bar`)} backLabel={no > 1 ? 'One question back' : 'Back to the bar'} />;
  }
  if (!over) return <Lost to={gameStep(d)} text="There are still a few questions." word="Go on" />;
  return <Ending d={d} r={result(d.id, d.answers)} reply={steps.at(-1)!.act!.reply} things={steps.at(-1)!.scene.things.map((t) => t.id)} who={who} decor={decor} back={`new/game/${steps.length}`} />;
}
/** The colours come back, and the barkeep says who the player is. */
function Ending({ d, r, reply, things, who, decor, back }: { d: Draft; r: Found; reply: string; things: string[]; who: number; decor: string; back: string }) {
  const [cls, setCls] = useState(r.cls), c = getClass(cls)!, mine = cls === r.cls, sub = mine ? getSub(cls, r.sub)! : undefined, early = d.level < c.subAt, article = (w: string) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
  const make = () => { const wish = sub?.id ?? '', n = { ...d, ...EMPTY, level: d.level, cls, race: r.race, background: r.background, wish, sub: subFor(cls, wish, d.level) }; setDraft(fillOpen(n) as Draft); go('new/game/finish'); };
  return (
    <><TaleEnd things={things} tint={ANSWER_COLOURS ? colourOf(d.id, d.answers) : undefined} /><section className="talk tale">
      <div className="teller"><Portrait who={who} decor={decor} words={reply} name={false} /><div><h1>The colours come back</h1>
      <p className="speech"><b>{KEEPS[who].name}</b>“{reply} You took the gold crown, and all the colours flew back into the valley. You are {article(c.name.toLowerCase())}!”</p></div></div>
      <p>{c.line} {r.said.join('. ')}.</p>
      <div className="signs" aria-hidden="true">{[cls, ...(sub ? [`sub-${sub.id}`] : []), r.race, `bg-${r.background}`].map((n) => <Cut key={n} name={n} />)}</div>
      <dl className="facts wide"><div><dt>Class</dt><dd>{c.name}</dd></div>{sub && <div><dt>{early ? `Subclass, from level ${c.subAt}` : 'Subclass'}</dt><dd>{sub.name}</dd></div>}<div><dt>Race</dt><dd>{getRace(r.race)!.name}</dd></div><div><dt>Background</dt><dd>{getBackground(r.background)!.name}</dd></div></dl>
      <h2 {...x('class')}>Classes that fit your answers</h2><p>You chose the first class. The others also fit the way that you like to play.</p>
      <div className="picks">{[r.cls, ...r.others].map((id) => <ClassCard key={id} id={id} on={cls === id} pick={() => setCls(id)} />)}</div>
      <div className="row between"><Btn onClick={() => go(back)}>Question before</Btn><Btn onClick={() => { rollDice(); setDraft(newDraft('game', d.campaign)); go('new/game/1'); }}>Play again</Btn><Btn look="main" onClick={make}>Yes, that is me</Btn></div>
    </section></>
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

// ---- 3. "Take a guess" ----
function Guess({ d }: { d: Draft }) {
  const [w, setW] = useState<Wish>({ way: 'any', ease: 'any', level: d.level });
  const { who, decor } = useLook(d.campaign ?? GROUND), keep = KEEPS[who], more = <div className="grid two"><Pick label="Choices while you play" value={w.ease} set={(ease) => setW({ ...w, ease })} options={[{ value: 'any', label: 'Surprise me' }, { value: 'easy', label: 'As few as possible' }]} /><Stepper label="Level" k="level" value={w.level} set={(level) => setW({ ...w, level })} min={1} max={20} by={[1, 5]} /></div>;
  const deal = (way: Wish['way']) => () => { setDraft(fillOpen({ ...d, ...EMPTY, ...guess({ ...w, way }) }) as Draft); go('new/guess/finish'); }, options: Option[] = ([['card-weapons', 'weapons', 'With weapons', 'Two swords. Your character solves a fight with strong arms or quick hands.'], ['card-magic', 'magic', 'With magic', 'A bright star. Your character solves a fight with spells.'], ['card-both', 'both', 'With both', 'A sword and a star. Your character uses weapons and spells.'], ['card-any', 'any', 'Surprise me', 'Nobody knows what this card brings, and that is the fun of it.']] as const).map(([id, way, name, text]) => ({ id, name, text, body: more, word: 'Take a guess', act: deal(way) }));
  return <CloseUp title={WAY.guess.name} who={who} decor={decor} options={options} foot={cancel(d)} picture={`${keep.name} has put four cards on the bar: two swords, a star, a sword with a star, and a question mark.`} speech={<p className="speech"><b>{keep.name}</b>“How do you want to solve a fight? Take a card, and I will tell you who you are.”</p>} />;
}

// ---- The last page of all three ways ----
function Finish({ d }: { d: Draft }) {
  const ready = !!(d.race && d.cls && d.name.trim());
  const make = () => { const h = addHero(d); setDraft(null); go(`floor/${floorOf(getState(), h)}/arrive/${h.id}`, true); };
  const back = { game: 'new/game/result', story: `new/story/${stepsFor(d).at(-1)!.id}`, guess: 'new/guess/wishes' }[d.way], todo = d.race && d.cls ? [...work(d).todo, ...kitTodo(d)] : [], auto = d.way !== 'story';
  // Outside the story, the barkeep looks after the small choices when the race, the class or the level changes.
  const main = (part: Partial<Draft>) => { const n = { ...d, ...part, ...(auto && part.cls && d.method === 'array' ? { base: null } : {}) }; if (auto && n.race && n.cls) setDraft(fillOpen({ ...n, sub: subFor(n.cls, n.sub ?? n.wish, n.level), more: tidy(n.cls, n.level, n.more) }) as Draft); else change(d, n); };
  return (
    <>
      <h1>Who are you?</h1>
      <p className="lead">Check your character. You can still change everything on this page.</p>
      <Box title="Name"><Field label="Name of the character" value={d.name} set={(name) => change(d, { name: name.slice(0, 80) })} /><Btn glyph="dice" onClick={() => change(d, { name: NAMES.filter((n) => n !== d.name)[Math.floor(Math.random() * (NAMES.length - 1))] })}>Choose a name for me</Btn></Box>
      <Box title="Race, class and level"><div className="grid two"><RaceSelect value={d.race} set={(race) => main({ race })} /><ClassSelect value={d.cls} set={(cls) => main({ cls })} /><Stepper label={d.more.length ? 'Level in this class' : 'Level'} k="level" value={d.level} set={(level) => main({ level })} min={1} max={20 - totalOf({ ...d, level: 0 })} by={[1, 5]} /><SubSelect cls={d.cls} level={d.level} value={d.sub} set={(sub) => change(d, { sub })} /></div>{d.more.length > 0 && <p><b>Level {totalOf(d)} in total:</b> {classLine(d)}. To change the other classes, open the step “Class”.</p>}</Box>
      {d.race && d.cls && <Box title="Your character so far" action={<div className="row tight">{stepsFor(d).filter((t) => t.id !== 'race').map((t) => <Btn key={t.id} glyph="edit" onClick={() => go(`new/${d.way}/${t.id}`)}>{t.name}</Btn>)}</div>}><Glance b={{ ...d, ...kitOf(d) }} />
        {todo.length > 0 ? <div className="note"><div><p><b>Some choices are still open.</b> You can make them now or later.</p><ul className="todo">{todo.map((t) => <li key={t.text}><span>{t.text}</span><Btn onClick={() => go(`new/${d.way}/${t.step}`)} aria-label={`Choose now: ${t.text}`}>Choose now</Btn></li>)}</ul></div><Btn look="main" glyph="dice" onClick={() => { setDraft(fillOpen(d) as Draft); say('The barkeep made the open choices for you.'); }}>Choose the rest for me</Btn></div> : <p className="soft">All choices are made.</p>}</Box>}
      <Box title="Campaign" k="campaign"><Place d={d} set={(p) => change(d, p)} /></Box>
      <Foot><Btn onClick={() => go(back)}>Back</Btn><Btn look="main" disabled={!ready} onClick={make}>{ready ? 'Make this character' : `Still needed: ${[!d.name.trim() && 'name', !d.race && 'race', !d.cls && 'class'].filter(Boolean).join(', ')}`}</Btn></Foot>
    </>
  );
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
