/** The places of the tavern: the street in front of it, the floors and the staircase. */
import { useState } from 'react';
import { go } from '../app/route';
import { Btn, Dialog, Field, Glyph, say } from '../ui/controls';
import { x } from '../ui/explain';
import { floorName, lineOf, titleOf, Token } from './bits';
import { Cut } from './Cut';
import { FloorPicture, still, StreetScene } from './Scene';
import { addCampaign, floors, GROUND, heroesOn, removeCampaign, renameCampaign, undo, useTavern, type Campaign, type Hero } from './store';

export function Street() {
  const n = useTavern((s) => s.heroes.length), [opening, setOpening] = useState(false), inside = () => go(`floor/${GROUND}`), enter = () => { if (still() || opening) return inside(); document.querySelector('.street-scene')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setOpening(true); };
  return (
    <div className="street">
      <div className="hello"><Cut name="mug" size="large" /><div><h1>The tavern</h1><p className="lead">{n ? `${n === 1 ? 'One adventurer waits' : `${n} adventurers wait`} for you inside.` : 'Make characters for your games, and keep them together in one place.'}</p></div></div>
      <StreetScene opening={opening} enter={enter} done={inside} />
      <Btn look="main" className="enter" onClick={enter}>Open the door</Btn>
    </div>
  );
}

const Seat = ({ h, floor }: { h: Hero; floor: string }) => (
  <li><button type="button" className="seat" onClick={() => go(`floor/${floor}/hero/${h.id}`)}><Token h={h} /><span><b>{titleOf(h)}</b><span className="soft">{lineOf(h)}</span></span></button></li>
);
export function Floor({ id }: { id: string }) {
  const heroes = useTavern((s) => s.heroes), campaigns = useTavern((s) => s.campaigns);
  const here = heroesOn({ heroes, campaigns }, id), main = here.filter((h) => id === GROUND || h.role === 'main'), backup = here.filter((h) => !main.includes(h));
  return (
    <>
      <h1>{floorName(id, campaigns)}</h1>
      <p className="lead">{id === GROUND ? 'Characters without a campaign sit here. Each campaign has its own floor. Use the stairs to go there.' : 'Everyone in this campaign sits on this floor.'}</p>
      <div className="room">
        <div className="ways">
          <button type="button" className="spot" onClick={() => go('stairs')} {...x('campaign')}><Glyph name="level" /><b>Staircase</b><span>Go to another campaign, or start a new one.</span></button>
          <button type="button" className="spot keep" onClick={() => go(`floor/${id}/bar`)}><Cut name="mug" /><b>Barkeep</b><span>Ask the barkeep to make a new character.</span></button>
          <button type="button" className="spot" onClick={() => go('')}><Glyph name="home" /><b>Front door</b><span>Go back to the street.</span></button>
        </div>
        <section className="table" aria-labelledby="table">
          <h2 id="table">The long table</h2>
          {main.length ? <p>Choose a character to see more.</p> : <p>Nobody sits here yet. Talk to the barkeep to make {id === GROUND ? 'your first character' : 'a character for this campaign'}.</p>}
          {main.length > 0 && <ul className="seats">{main.map((h) => <Seat key={h.id} h={h} floor={id} />)}</ul>}
        </section>
        {backup.length > 0 && <section className="table small" aria-labelledby="side"><h2 id="side" {...x('backup')}>Backup characters</h2><ul className="seats">{backup.map((h) => <Seat key={h.id} h={h} floor={id} />)}</ul></section>}
      </div>
    </>
  );
}

function NameDialog({ title, start = '', word, done, close }: { title: string; start?: string; word: string; done: (name: string) => void; close: () => void }) {
  const [name, setName] = useState(start);
  return (
    <Dialog title={title} close={close}>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) done(name); }}>
        <Field label="Name of the campaign" value={name} set={setName} />
        <div className="row"><Btn look="main" type="submit" disabled={!name.trim()}>{word}</Btn><Btn onClick={close}>Cancel</Btn></div>
      </form>
    </Dialog>
  );
}
export function Stairs({ from }: { from: string }) {
  const heroes = useTavern((s) => s.heroes), campaigns = useTavern((s) => s.campaigns);
  const [open, setOpen] = useState<{ what: 'new' } | { what: 'name' | 'close'; c: Campaign } | null>(null);
  const up = floors(campaigns), close = () => setOpen(null);
  const people = (id: string) => { const n = heroesOn({ heroes, campaigns }, id).length; return n === 0 ? 'Nobody is here yet' : n === 1 ? 'One character' : `${n} characters`; };
  const step = (id: string, no: string, c?: Campaign) => (
    <li key={id}>
      <button type="button" className="spot level" aria-current={from === id ? 'location' : undefined} onClick={() => go(`floor/${id}`)}><FloorPicture floor={id} heroes={heroesOn({ heroes, campaigns }, id)} /><span className="token" aria-hidden="true">{no}</span><b>{floorName(id, campaigns)}</b><span>{people(id)}{from === id ? '. You are on this floor.' : '.'}</span></button>
      {c && <div className="row"><Btn glyph="edit" aria-label={`Change the name of ${c.name}`} onClick={() => setOpen({ what: 'name', c })}>Rename</Btn><Btn aria-label={`Close the floor of ${c.name}`} onClick={() => setOpen({ what: 'close', c })}>Close this floor</Btn></div>}
    </li>
  );
  return (
    <>
      <h1>The staircase</h1>
      <p className="lead" {...x('campaign')}>Every campaign has its own floor. Choose a floor to go there.</p>
      <Btn look="main" glyph="add" onClick={() => setOpen({ what: 'new' })}>Start a new campaign</Btn>
      {/* The newest floor is at the top, as in a real house. */}
      <ol className="levels">{up.map((c, i) => step(c.id, String(i + 1), c)).reverse()}{step(GROUND, '0')}</ol>
      {open?.what === 'new' && <NameDialog title="Start a new campaign" word="Build this floor" close={close} done={(name) => { const c = addCampaign(name); close(); go(`floor/${c.id}`); }} />}
      {open?.what === 'name' && <NameDialog title="Rename the campaign" start={open.c.name} word="Save the name" close={close} done={(name) => { renameCampaign(open.c.id, name); close(); }} />}
      {open?.what === 'close' && (
        <Dialog title={`Close the floor of ${open.c.name}?`} close={close}>
          <p>This removes the campaign from the staircase. Its characters are safe. They move to the ground floor.</p>
          <div className="row"><Btn look="main" onClick={close}>Keep this floor</Btn><Btn look="bad" onClick={() => { removeCampaign(open.c.id); close(); say(`The floor of ${open.c.name} is closed.`, undo, undefined, true); }}>Close the floor</Btn></div>
        </Dialog>
      )}
    </>
  );
}
