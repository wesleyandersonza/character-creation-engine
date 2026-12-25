/** The places of the tavern: the street, the floors with everything that a person can press in the picture, the notice board, the guest book and the plan of the house. */
import { useEffect, useRef, useState } from 'react';
import { go } from '../app/route';
import { Btn, Dialog, Field, say, Stepper } from '../ui/controls';
import { x } from '../ui/explain';
import { DECORS, getDecor, type DecorId } from './art/decor';
import { KEEPS } from './art/people';
import { SEATS, seatBox, SPOTS } from './art/room';
import { floorName, lineOf, titleOf, Token } from './bits';
import { openFile, saveContext } from './files';
import { dive, FloorPicture, KeepPicture, seating, still, StreetScene, type Spot } from './Scene';
import { Tour } from './Tour';
import { addCampaign, changeCampaign, firstVisit, floors, GROUND, heroesOn, lookOf, removeCampaign, setLook, undo, useTavern, type Campaign, type Hero } from './store';

export function Street() {
  const tour = useTavern((s) => s.tour); useEffect(firstVisit, []);
  const n = useTavern((s) => s.heroes.filter((h) => !h.fate).length), [opening, setOpening] = useState(false), inside = () => go(`floor/${GROUND}`), enter = () => { if (still() || opening) return inside(); setOpening(true); };
  return (
    <div className="street">
      <div className="board-sign"><h1>The tavern</h1>{!tour && <p>{n ? `${n === 1 ? 'One adventurer waits' : `${n} adventurers wait`} for you inside.` : 'Make characters for your games, and keep them together in one place.'}</p>}</div>
      <StreetScene opening={opening} enter={enter} done={inside} />
      {tour && !opening && <Tour target="[data-tour=spot]" text="Welcome! This is the tavern where your characters meet. Choose the door to go in." />}
    </div>
  );
}

/** The floors above and below. At the top, the stairs lead to a new campaign. Below the ground floor is the cellar with the two walls and the plan of the house. */
export function near(list: Campaign[], floor: string) {
  const up = floors(list), at = up.findIndex((c) => c.id === floor), above = up[at + 1], below = at > 0 ? up[at - 1].id : at === 0 ? GROUND : null;
  return { up: above ? { to: `floor/${above.id}`, name: above.name } : { to: `floor/${floor}/new`, name: 'New campaign' }, down: below ? { to: `floor/${below}`, name: floorName(below, list) } : { to: 'cellar', name: 'Cellar' } };
}
/** Everything in the picture of a floor that a person can press. */
export function roomSpots(s: { heroes: Hero[]; campaigns: Campaign[] }, floor: string, who: number, tour: string): Spot[] {
  const here = heroesOn(s, floor), way = near(s.campaigns, floor), keep = KEEPS[who], to = (path: string) => () => go(path);
  return [
    { id: 'up', box: SPOTS.up, sign: 'Up', more: way.up.name, label: `Up: ${way.up.name}`, at: 'bottom', press: to(way.up.to), k: 'campaign' },
    { id: 'keep', box: SPOTS.keep, sign: 'Barkeep', hover: true, label: `Barkeep ${keep.name}: make a new character`, tour: tour === 'keep' ? 'spot' : undefined, press: to(`floor/${floor}/bar`), k: 'barkeep' },
    { id: 'door', box: SPOTS.door, sign: 'Street', label: 'Street: go out of the front door', press: to(''), k: 'door' },
    { id: 'board', box: SPOTS.board, sign: 'Notice board', label: 'Notice board: story and decor', press: to(`floor/${floor}/board`), k: 'board' },
    { id: 'down', box: SPOTS.down, sign: 'Down', more: way.down.name, label: `Down: ${way.down.name}`, at: 'bottom', press: to(way.down.to), k: 'campaign' },
    { id: 'ball', box: SPOTS.ball, sign: 'Codex', hover: true, label: 'Crystal ball: the codex', press: dive, k: 'codex' },
    { id: 'book', box: SPOTS.book, sign: 'Guest book', hover: true, label: 'Guest book: a list of all characters', press: to(`floor/${floor}/book`), k: 'guests' },
    { id: 'glass', box: SPOTS.glass, sign: 'Undo', hover: true, label: 'Hourglass: undo the last change', press: () => say(undo() ? 'The last change is undone.' : 'There is nothing to undo.'), k: 'undo' },
    { id: 'brass', box: SPOTS.brass, sign: 'Settings', hover: true, label: 'Clockwork: settings', press: to('settings'), k: 'settings' },
    ...seating(here, floor).map(({ h, seat }): Spot => ({ id: h.id, box: seatBox(seat), sign: titleOf(h), more: SEATS[seat].main ? undefined : 'Backup character', label: `${titleOf(h)}${SEATS[seat].main ? '' : ', backup character'}`, hover: true, tour: tour === h.id ? 'spot' : undefined, press: to(`floor/${floor}/hero/${h.id}`) })),
  ];
}
export function Floor({ id }: { id: string }) {
  const s = useTavern((q) => q), n = heroesOn(s, id).length;
  return <div className="board-sign"><h1>{floorName(id, s.campaigns)}</h1>{!s.tour && n === 0 && <p>Nobody sits here yet. Choose the barkeep to make {id === GROUND ? 'your first character' : 'a character for this campaign'}.</p>}</div>;
}
/** The way back from a board, a book or a dialogue to the whole room. */
const Leave = ({ floor }: { floor: string }) => <Btn onClick={() => go(`floor/${floor}`)}>Back to the room</Btn>;

const Seat = ({ h, floor }: { h: Hero; floor: string }) => <li><button type="button" className="seat" onClick={() => go(`floor/${floor}/hero/${h.id}`)}><Token h={h} /><span><b>{titleOf(h)}</b><span className="soft">{lineOf(h)}</span></span></button></li>;
export function Book({ floor }: { floor: string }) {
  const s = useTavern((q) => q), list = [floor, ...[GROUND, ...floors(s.campaigns).map((c) => c.id)].filter((f) => f !== floor)].map((f) => ({ f, all: heroesOn(s, f) })).filter((q) => q.all.length || q.f === floor);
  return <section className="panel paper"><h1>The guest book</h1>{list.map(({ f, all }) => { const main = all.filter((h) => f === GROUND || h.role === 'main'), side = all.filter((h) => !main.includes(h)); return <section key={f}><h2>{floorName(f, s.campaigns)}</h2>{all.length === 0 && <p>Nobody is here yet.</p>}{main.length > 0 && <ul className="seats">{main.map((h) => <Seat key={h.id} h={h} floor={f} />)}</ul>}{side.length > 0 && <><h3 {...x('backup')}>Backup characters</h3><ul className="seats">{side.map((h) => <Seat key={h.id} h={h} floor={f} />)}</ul></>}</section>; })}<div className="row"><Leave floor={floor} /><OpenFile floor={floor} character>Open a character file</OpenFile></div></section>;
}

/** Opens a file, and goes to the floor that has the news. */
export function OpenFile({ children, floor, into, character, main }: { children: string; floor?: string; /** The news of a campaign file belongs to this floor. */ into?: string; character?: boolean; main?: boolean }) {
  const file = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false);
  return <><Btn look={main ? 'main' : undefined} glyph="page" disabled={busy} onClick={() => file.current?.click()}>{children}</Btn>
    <input ref={file} type="file" accept={character ? '.json,.pdf,application/json,application/pdf' : '.txt,.md,.json,.pdf,text/plain,application/json,application/pdf'} hidden aria-label={`${children}: choose a file`} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); const to = await openFile(f, into).catch(() => undefined); setBusy(false); if (file.current) file.current.value = ''; if (to && floor) go(`floor/${to}${into ? '/board' : ''}`); }} /></>;
}
const DecorPicks = ({ floor, value, set }: { floor: string; value: DecorId; set: (d: DecorId) => void }) => <div className="picks decors" role="group" aria-label="Decor">{DECORS.map((d) => <button key={d.id} type="button" className="pick" aria-pressed={d.id === value} onClick={() => set(d.id)}><FloorPicture floor={floor} heroes={[]} decor={d.id} /><b>{d.name}</b><span>{d.text}</span></button>)}</div>;

const TABS = [{ id: 'story', name: 'Story' }, { id: 'decor', name: 'Decor' }, { id: 'keep', name: 'Barkeep' }, { id: 'file', name: 'Files' }];
/** The notice board of a floor. */
export function Board({ floor, tab = '' }: { floor: string; tab?: string }) {
  const s = useTavern((q) => q), c = s.campaigns.find((q) => q.id === floor), look = lookOf(s, floor), list = c ? TABS : TABS.filter((t) => t.id === 'decor' || t.id === 'keep'), at = list.find((t) => t.id === tab)?.id ?? list[0].id;
  const [name, setName] = useState(c?.name ?? ''), [shut, setShut] = useState(false), write = (k: 'gm' | 'story') => (v: string) => changeCampaign(floor, { [k]: v }, k);
  return (
    <section className="panel paper">
      <h1>{c ? c.name : 'Ground floor'}: notice board</h1>
      <nav className="steps" aria-label="Parts of the board">{list.map((t) => <button key={t.id} type="button" className="btn toggle" aria-current={t.id === at ? 'page' : undefined} onClick={() => go(`floor/${floor}/board/${t.id}`, true)}>{t.name}</button>)}</nav>
      {at === 'story' && c && <><p>Your Game Master can send you a campaign file. It brings the story, the level for new characters and the right decor.</p><div className="row"><OpenFile floor={floor} into={floor}>Open a campaign file</OpenFile></div>
        <Field label="Name of the campaign" value={name} set={(v) => { setName(v); if (v.trim()) changeCampaign(floor, { name: v }, 'name'); }} /><div className="grid two"><Field label="Game Master" k="gm" value={c.gm} set={write('gm')} /><Stepper label="Level of new characters" k="level" value={c.level} set={(level) => changeCampaign(floor, { level })} min={1} max={20} by={[1, 5]} /></div><Field area label="Story so far" value={c.story} set={write('story')} hint="Write what happens in this campaign, or let a campaign file fill it in." /></>}
      {at === 'decor' && <><p {...x('decor')}>How should this floor look?</p><DecorPicks floor={floor} value={look.decor} set={(decor) => setLook(floor, { decor })} /></>}
      {at === 'keep' && <><p>Who works at the bar on this floor?</p><div className="picks keeps" role="group" aria-label="Barkeep">{KEEPS.map((k, i) => <button key={k.name} type="button" className="pick" aria-pressed={look.who === i} onClick={() => setLook(floor, { who: i })}><KeepPicture who={i} /><b>{k.name}</b><span>{k.about}</span></button>)}</div></>}
      {at === 'file' && c && <><h2>For the Game Master</h2><p>Save an empty campaign file and send it to your Game Master. The Game Master writes the story in it and sends it back. It is a simple text file, so any text program can open it.</p><div className="row"><Btn glyph="share" onClick={() => saveContext()}>Save an empty campaign file</Btn><Btn glyph="share" onClick={() => saveContext(c)}>Save the file of this campaign</Btn></div>
        <h2>Close this floor</h2><p>This removes the campaign. Its characters move to the ground floor.</p><Btn onClick={() => setShut(true)}>Close this floor</Btn></>}
      <div className="row end"><Leave floor={floor} /></div>
      {shut && c && <Dialog title={`Close the floor of ${c.name}?`} close={() => setShut(false)}><p>This removes the campaign with its story. Its characters are safe. They move to the ground floor.</p><div className="row"><Btn look="main" onClick={() => setShut(false)}>Keep this floor</Btn><Btn look="bad" onClick={() => { setShut(false); removeCampaign(c.id); go('floor/ground', true); say(`The floor of ${c.name} is closed.`, undo, undefined, true); }}>Close the floor</Btn></div></Dialog>}
    </section>
  );
}
export function NewFloor({ from }: { from: string }) {
  const [name, setName] = useState(''), [decor, setDecor] = useState<DecorId | null>(null), ok = !!name.trim();
  return (
    <form className="panel paper" onSubmit={(e) => { e.preventDefault(); if (ok) go(`floor/${addCampaign(name, decor ? { decor } : {}).id}`); }}>
      <h1>Build a new floor</h1><p {...x('campaign')}>Every campaign has its own floor. If your Game Master sent you a campaign file, open it here. The app then builds the floor for you.</p>
      <OpenFile floor={from}>Open a campaign file</OpenFile>
      <Field label="Name of the campaign" value={name} set={setName} />
      <h2 {...x('decor')}>Decor</h2><p>{decor ? `${getDecor(decor).name} is chosen.` : 'If you choose nothing, the app looks for a decor that fits the name.'} You can change it later.</p><DecorPicks floor={from} value={decor ?? ('' as DecorId)} set={setDecor} />
      <div className="row"><Btn look="main" type="submit" disabled={!ok}>{ok ? 'Build this floor' : 'Enter a name first'}</Btn><Leave floor={from} /></div>
    </form>
  );
}
/** The plan of the house, which hangs in the cellar: all floors as pictures. */
export function Stairs({ from }: { from: string }) {
  const s = useTavern((q) => q), up = floors(s.campaigns);
  const people = (id: string) => { const n = heroesOn(s, id).length; return n === 0 ? 'Nobody is here yet' : n === 1 ? 'One character' : `${n} characters`; };
  const step = (id: string, no: string) => <li key={id}><button type="button" className="spot level" aria-current={from === id ? 'location' : undefined} onClick={() => go(`floor/${id}`)}><FloorPicture floor={id} heroes={heroesOn(s, id)} /><span className="token" aria-hidden="true">{no}</span><b>{floorName(id, s.campaigns)}</b><span>{people(id)}{from === id ? '. You came from this floor.' : '.'}</span></button></li>;
  return (
    <>
      <h1>All floors</h1>
      <p className="lead" {...x('campaign')}>This is the plan of the house. Every campaign has its own floor. Choose a floor to go there.</p>
      <div className="row"><Btn look="main" glyph="add" onClick={() => go(`floor/${from}/new`)}>Start a new campaign</Btn><OpenFile floor={from}>Open a campaign file</OpenFile></div>
      {/* The newest floor is at the top, as in a real house. */}
      <ol className="levels">{up.map((c, i) => step(c.id, String(i + 1))).reverse()}{step(GROUND, '0')}</ol>
    </>
  );
}
