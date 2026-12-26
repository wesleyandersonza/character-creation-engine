/** The cellar with the wall of fallen heroes and the wall of legends, and the window that ends the story of a character. */
import { useState } from 'react';
import { go } from '../app/route';
import { Btn, Dialog, Field, say } from '../ui/controls';
import { x } from '../ui/explain';
import { FRAMES, frameBox, PLACES, type End } from './art/cellar';
import { lineOf, titleOf, Token } from './bits';
import { Share } from './Share';
import type { Spot } from './Scene';
import { changeHero, endStory, floorOf, getState, onWall, removeHero, undo, useTavern, type Hero } from './store';

export const WALL: Record<End, string> = { fallen: 'Wall of fallen heroes', legend: 'Wall of legends' };
const day = (n: number) => new Date(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export function cellarSpots(heroes: Hero[]): Spot[] {
  const to = (path: string) => () => go(path), wall = (end: End): Spot[] => { const l = onWall(heroes, end); return [{ id: end, box: PLACES[end], sign: end === 'fallen' ? 'Fallen heroes' : 'Legends', more: l.length === 1 ? 'One frame' : `${l.length} frames`, label: `${WALL[end]}: list`, at: 'bottom', press: to(`cellar/${end}`), k: end }, ...l.slice(0, FRAMES).map((h, i): Spot => ({ id: h.id, box: frameBox(end, i), sign: titleOf(h), label: `${titleOf(h)}, ${end === 'fallen' ? 'fallen hero' : 'legend'}`, at: 'bottom', hover: true, press: to(`cellar/hero/${h.id}`) }))]; };
  return [...wall('fallen'), { id: 'plan', box: PLACES.plan, sign: 'All floors', label: 'Plan of the house: all floors', at: 'bottom', press: to('stairs'), k: 'campaign' }, { id: 'up', box: PLACES.up, sign: 'Up', more: 'Ground floor', label: 'Up: Ground floor', at: 'bottom', press: to('floor/ground') }, ...wall('legend')];
}
/** The place of a character on the wall, for the view of the picture. */
export function frameOf(heroes: Hero[], h: Hero) { const l = onWall(heroes, h.fate!.end), i = l.findIndex((q) => q.id === h.id); return { id: h.id, box: i < FRAMES ? frameBox(h.fate!.end, i) : PLACES[h.fate!.end] }; }

const Back = () => <Btn onClick={() => go('cellar')}>Back to the cellar</Btn>;
export function CellarList({ end }: { end: End }) {
  const list = onWall(useTavern((s) => s.heroes), end);
  return <section className="panel paper"><h1 {...x(end)}>{WALL[end]}</h1>{list.length === 0 ? <p>Nobody hangs here yet. When the story of a character has ended, choose the character at the table, and then “The story has ended”.</p> : <ul className="seats">{list.map((h) => <li key={h.id}><button type="button" className="seat" onClick={() => go(`cellar/hero/${h.id}`)}><Token h={h} /><span><b>{titleOf(h)}</b><span className="soft">{lineOf(h)}. {day(h.fate!.when)}.</span></span></button></li>)}</ul>}<div className="row"><Back /></div></section>;
}
export function Frame({ h }: { h: Hero }) {
  const f = h.fate!, [open, setOpen] = useState<'' | 'words' | 'share' | 'remove'>(''), shut = () => setOpen(''), other: End = f.end === 'fallen' ? 'legend' : 'fallen';
  const back = () => { const to = floorOf(getState(), h); changeHero(h.id, { fate: null }); say(`${h.name} is back in the tavern.`, undo); go(`floor/${to}/hero/${h.id}`); };
  return (
    <section className={`talk plaque ${f.end}`}>
      <p className="soft">{WALL[f.end]}</p><h1>{titleOf(h)}</h1><p>{lineOf(h)}.{f.story && ` ${f.end === 'fallen' ? 'Fell in' : 'Completed'} ${f.story}.`} {day(f.when)}.</p>
      {f.words ? <blockquote>{f.words}</blockquote> : <p className="soft">There are no words on this frame yet.</p>}
      <div className="replies">
        <button type="button" className="reply" onClick={() => setOpen('words')}><b>{f.words ? 'Change the words' : 'Write some words'}</b><span>Say what everybody should remember.</span></button>
        <button type="button" className="reply" onClick={() => go(`sheet/${h.id}`)}><b>Open the character sheet</b><span>Everything is still there.</span></button>
        <button type="button" className="reply" onClick={back}><b>Bring {h.name} back</b><span>The story goes on. {h.name} returns to the tavern.</span></button>
        <button type="button" className="reply" onClick={() => go('cellar')}><b>Back to the cellar</b></button>
      </div>
      <div className="row"><Btn onClick={() => { changeHero(h.id, { fate: { ...f, end: other } }); say(`${h.name} hangs on the ${WALL[other].toLowerCase()} now.`, undo); }}>Move to the {WALL[other].toLowerCase()}</Btn><Btn glyph="share" onClick={() => setOpen('share')}>Share with GM</Btn><Btn onClick={() => setOpen('remove')}>Remove</Btn></div>
      {open === 'words' && <Dialog title={`The frame of ${h.name}`} close={shut}><Field area label="Words on the frame" value={f.words} set={(words) => changeHero(h.id, { fate: { ...f, words: words.slice(0, 600) } }, 'words')} /><Field label="Campaign" value={f.story} set={(story) => changeHero(h.id, { fate: { ...f, story: story.slice(0, 80) } }, 'story')} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
      {open === 'share' && <Share h={h} close={shut} />}
      {open === 'remove' && <Dialog title={`Remove ${h.name}?`} close={shut}><p>This takes {h.name} and the frame off this device.</p><div className="row"><Btn look="main" onClick={shut}>Keep {h.name}</Btn><Btn look="bad" onClick={() => { shut(); go('cellar', true); removeHero(h.id); say(`${h.name} is removed.`, undo, undefined, true); }}>Remove {h.name}</Btn></div></Dialog>}
    </section>
  );
}
/** Asks how the story ended, and hangs the frame. */
export function EndStory({ h, close }: { h: Hero; close: () => void }) {
  const [end, setEnd] = useState<End | ''>(''), [words, setWords] = useState('');
  return <Dialog title={`The story of ${h.name} has ended`} close={close}><p>How did it end?</p>
    <div className="picks" role="group" aria-label="How did it end?">{([['fallen', `${h.name} has died`, 'A simple silver frame hangs on the wall of fallen heroes, and candles burn below it.'], ['legend', 'The journey is complete', 'A gold frame hangs on the wall of legends.']] as const).map(([id, name, text]) => <button key={id} type="button" className="pick" aria-pressed={end === id} onClick={() => setEnd(id)}><b>{name}</b><span>{text}</span></button>)}</div>
    <Field area label="Words on the frame" hint="You can also write them later." value={words} set={(v) => setWords(v.slice(0, 600))} />
    <p className="soft">{h.name} leaves the tavern room and gets a place in the cellar. Nothing is lost, and you can bring {h.name} back.</p>
    <div className="row"><Btn look="main" disabled={!end} onClick={() => { if (!end) return; close(); endStory(h, end, words); go(`cellar/new/${h.id}`); say(`The frame of ${h.name} hangs on the ${WALL[end].toLowerCase()}.`, undo); }}>{end ? 'Hang the frame' : 'Choose an ending first'}</Btn><Btn onClick={close}>Not yet</Btn></div></Dialog>;
}
