/** The notice board from close by: notes on nails. The kinds of decor are drawings on blue paper, and the barkeepers are drawings with ink. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { go } from '../app/route';
import { Btn, Dialog, Field, say, Stepper } from '../ui/controls';
import { x } from '../ui/explain';
import { SHOWS } from './art/blueprint';
import { blueprint, boardWood, inkPortrait, nailHead } from '#stage';
import { usePages } from './art/pages';
import { DECORS, type DecorId } from './art/decor';
import { KEEPS } from './art/people';
import { saveContext } from './files';
import { OpenFile } from './OpenFile';
import { changeCampaign, lookOf, removeCampaign, setLook, undo, useTavern } from './store';

function Drawing({ make, name }: { make: () => HTMLCanvasElement; name: string }) { const ref = useRef<HTMLCanvasElement>(null), here = usePages(); useEffect(() => { const s = make(), c = ref.current!; c.width = s.width; c.height = s.height; c.getContext('2d')!.drawImage(s, 0, 0); }, [name, here]); return <canvas ref={ref} className="drawing" aria-hidden="true" />; }
/** A piece of paper on the board. It hangs a little crooked, but always in the same way. */
const Note = ({ n, kind = '', children, ...rest }: { n: number; kind?: string; children: ReactNode; onClick?: () => void; 'aria-pressed'?: boolean }) => { const style = { '--turn': `${[-1.6, 1.1, -0.7, 1.7, -1.2, 0.8][n % 6]}deg` } as CSSProperties; return rest.onClick ? <button type="button" className={`note-pin ${kind}`} style={style} {...rest}>{children}</button> : <section className={`note-pin ${kind}`} style={style}>{children}</section>; };
export const DecorNotes = ({ value, set }: { value: DecorId | null; set: (d: DecorId) => void }) => <div className="pins blue" role="group" aria-label="Decor">{DECORS.map((d, i) => <Note key={d.id} n={i} kind="blueprint" aria-pressed={d.id === value} onClick={() => set(d.id)}><Drawing name={d.id} make={() => blueprint(d.id)} /><b>{d.name}</b><span>{d.text}</span><span className="sr"> The drawing shows {SHOWS[d.id]}.</span></Note>)}</div>;
export const pinStyle = () => ({ '--wood': boardWood(), '--nail': nailHead() }) as CSSProperties;

export function Board({ floor, tab = '' }: { floor: string; tab?: string }) {
  const s = useTavern((q) => q), c = s.campaigns.find((q) => q.id === floor), look = lookOf(s, floor), to = (t: string) => () => go(`floor/${floor}/board${t && `/${t}`}`), at = ['decor', 'keep', ...(c ? ['story', 'file'] : [])].includes(tab) ? tab : '';
  const [name, setName] = useState(c?.name ?? ''), [shut, setShut] = useState(false), write = (k: 'gm' | 'story') => (v: string) => changeCampaign(floor, { [k]: v }, k), title = { '': 'Notice board', story: 'Story', decor: 'Decor', keep: 'Barkeep', file: 'Files' }[at]!, short = c?.story.trim().slice(0, 140);
  return (
    <div className="pinboard" style={pinStyle()}>
      <div className="board-head"><div className="board-sign"><h1>{title}</h1><p>{c ? c.name : 'Ground floor'}</p></div>{at && <Btn onClick={to('')}>Back to the board</Btn>}</div>
      {!at && <div className="pins">
        {c && <Note n={0} onClick={to('story')}><b>Story</b><span>{short ? `${short}${c.story.trim().length > 140 ? '...' : ''}` : 'Nobody has written the story of this campaign yet.'}</span>{c.gm && <small>Game Master: {c.gm}</small>}</Note>}
        <Note n={1} kind="blueprint" onClick={to('decor')}><Drawing name={look.decor} make={() => blueprint(look.decor)} /><b>Decor</b><span>Now: {DECORS.find((d) => d.id === look.decor)!.name}. Choose how this floor looks.</span></Note>
        <Note n={2} onClick={to('keep')}><Drawing name={`keep${look.who}`} make={() => inkPortrait(look.who)} /><b>Barkeep</b><span>Now: {KEEPS[look.who].name}. Choose who works here.</span></Note>
        {c && <Note n={3} onClick={to('file')}><b>Files</b><span>Send an empty campaign file to your Game Master, save this campaign, or close this floor.</span></Note>}
      </div>}
      {at === 'decor' && <><p className="pin-line" {...x('decor')}>These are the plans of the carpenter. Which one do you like?</p><DecorNotes value={look.decor} set={(decor) => setLook(floor, { decor })} /></>}
      {at === 'keep' && <><p className="pin-line">Who works at the bar on this floor?</p><div className="pins small" role="group" aria-label="Barkeep">{KEEPS.map((k, i) => <Note key={k.name} n={i} aria-pressed={look.who === i} onClick={() => setLook(floor, { who: i })}><Drawing name={k.name} make={() => inkPortrait(i)} /><b>{k.name}</b><span>{k.about}</span></Note>)}</div></>}
      {at === 'story' && c && <div className="pins wide"><Note n={2}><p>Your Game Master can send you a campaign file. It brings the story, the level for new characters and the right decor.</p><div className="row"><OpenFile then={(f) => go(`floor/${f}/board`)} into={floor}>Open a campaign file</OpenFile></div>
        <Field label="Name of the campaign" value={name} set={(v) => { setName(v); if (v.trim()) changeCampaign(floor, { name: v }, 'name'); }} /><div className="grid two"><Field label="Game Master" k="gm" value={c.gm} set={write('gm')} /><Stepper label="Level of new characters" k="level" value={c.level} set={(level) => changeCampaign(floor, { level })} min={1} max={20} by={[1, 5]} /></div><Field area label="Story so far" value={c.story} set={write('story')} hint="Write what happens in this campaign, or let a campaign file fill it in." /></Note></div>}
      {at === 'file' && c && <div className="pins wide"><Note n={2}><h2>For the Game Master</h2><p>Save an empty campaign file and send it to your Game Master. The Game Master writes the story in it and sends it back. It is a simple text file, so any text program can open it.</p><div className="row"><Btn glyph="share" onClick={() => saveContext()}>Save an empty campaign file</Btn><Btn glyph="share" onClick={() => saveContext(c)}>Save the file of this campaign</Btn></div></Note>
        <Note n={3}><h2>Close this floor</h2><p>This removes the campaign. Its characters move to the ground floor.</p><Btn onClick={() => setShut(true)}>Close this floor</Btn></Note></div>}
      {shut && c && <Dialog title={`Close the floor of ${c.name}?`} close={() => setShut(false)}><p>This removes the campaign with its story. Its characters are safe. They move to the ground floor.</p><div className="row"><Btn look="main" onClick={() => setShut(false)}>Keep this floor</Btn><Btn look="bad" onClick={() => { setShut(false); removeCampaign(c.id); go('floor/ground', true); say(`The floor of ${c.name} is closed.`, undo, undefined, true); }}>Close the floor</Btn></div></Dialog>}
    </div>
  );
}
