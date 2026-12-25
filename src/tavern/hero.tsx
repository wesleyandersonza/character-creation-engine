/** One character: the close view at the table with everything to manage it, and the character sheet. */
import { useState } from 'react';
import { safeName, saveUrl } from '../app/save';
import { go } from '../app/route';
import { Btn, Dialog, Field, Glyph, say, Stepper } from '../ui/controls';
import { x } from '../ui/explain';
import { BOOK, getClass, getRace, getSub, subFor } from './basics';
import { Belongs, Box, ClassSelect, Later, lineOf, RaceSelect, SubSelect, titleOf, Token } from './bits';
import { Cut } from './Cut';
import { Place } from './make';
import { act, FrontPicture, WalkScene } from './Scene';
import { changeHero, copyHero, floorOf, getState, removeHero, toFile, undo, useTavern, type Hero } from './store';

export function saveFile(heroes: Hero[], name: string) {
  const file = `${safeName(name)}-${new Date().toISOString().slice(0, 10)}.json`, url = URL.createObjectURL(new Blob([toFile(heroes)], { type: 'application/json' }));
  saveUrl(url, file); setTimeout(() => URL.revokeObjectURL(url), 10_000);
  say(`Your file is saved as ${file}. Keep it in a safe place.`);
}
/** A name must not be empty, so an empty box keeps the last name. */
function NameField({ h }: { h: Hero }) {
  const [name, setName] = useState(h.name);
  return <><Field label="Name of the character" value={name} set={(v) => { setName(v); if (v.trim()) changeHero(h.id, { name: v.trim().slice(0, 80) }, 'name'); }} />{!name.trim() && <p role="alert">Enter a name. Until then, the name stays {h.name}.</p>}</>;
}
export function Close({ h, floor }: { h: Hero; floor: string }) {
  const [open, setOpen] = useState<'' | 'change' | 'place' | 'remove'>(''), shut = () => setOpen('');
  // Another campaign means another floor, so the address of this page changes too.
  const move = (p: Partial<Hero>) => { changeHero(h.id, p); go(`floor/${floorOf(getState(), { ...h, ...p })}/hero/${h.id}`, true); };
  const kind = (p: Partial<Hero>) => { const n = { ...h, ...p }; changeHero(h.id, { ...p, sub: subFor(n.cls, n.sub, n.level) }); };
  return (
    <>
      <h1>{titleOf(h)}</h1>
      <div className="figure"><Token h={h} /><span className="token"><Cut name={h.race} /></span><div><p>{lineOf(h)}</p><p className="soft"><Belongs h={h} /></p></div></div>
      <div className="start">
        <button type="button" className="big" onClick={async () => { await act(h, 'leave'); go(`sheet/${h.id}`); }}><Glyph name="road" /><b>Adventure</b><span>Go through the door on the right, and open the character sheet.</span></button>
        <button type="button" className="big" onClick={() => go(`floor/${floor}`)}><Glyph name="person" /><b>Stay at the table</b><span>Go back to the room.</span></button>
      </div>
      <Box title="Manage this character">
        <div className="row">
          <Btn glyph="edit" onClick={() => setOpen('change')}>Change name, race or class</Btn>
          <Btn glyph="level" onClick={() => setOpen('place')}>Change the campaign</Btn>
          <Btn glyph="copy" onClick={() => { const c = copyHero(h); say(`${c.name} sits down at the same table.`); go(`floor/${floor}`); }}>Make a copy</Btn>
          <Btn glyph="share" onClick={() => saveFile([h], h.name)}>Save a file</Btn>
          <Btn onClick={() => setOpen('remove')}>Remove</Btn>
        </div>
      </Box>
      {open === 'change' && <Dialog title={`Change ${h.name}`} close={shut}><NameField h={h} /><RaceSelect value={h.race} set={(race) => kind({ race })} /><ClassSelect value={h.cls} set={(cls) => kind({ cls })} /><Stepper label="Level" value={h.level} set={(level) => kind({ level })} min={1} max={20} by={[1, 5]} /><SubSelect cls={h.cls} level={h.level} value={h.sub} set={(sub) => kind({ sub })} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
      {open === 'place' && <Dialog title={`The campaign of ${h.name}`} close={shut}><Place d={h} set={move} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
      {open === 'remove' && (
        <Dialog title={`Remove ${h.name}?`} close={shut}>
          <p>This takes {h.name} off this device. If you may need this character again, save a file first.</p>
          <div className="stack"><Btn look="main" onClick={shut}>Keep {h.name}</Btn><Btn onClick={() => saveFile([h], h.name)}>Save a file first</Btn>
            <Btn look="bad" onClick={() => { shut(); removeHero(h.id); go(`floor/${floor}`, true); say(`${h.name} is removed.`, undo, undefined, true); }}>Remove {h.name}</Btn></div>
        </Dialog>
      )}
    </>
  );
}

const PARTS = [{ id: 'numbers', name: 'Numbers' }, { id: 'features', name: 'Features' }, { id: 'spells', name: 'Spells' }, { id: 'equipment', name: 'Equipment' }, { id: 'story', name: 'Story' }];
const SOON: Record<string, string> = {
  numbers: 'Here you will see the ability scores, skills, saving throws, Armour Class, hit points and speed. The app will work them out for you.',
  features: 'Here you will see everything that your race, class, subclass, background and feats give you, with the page in the book.',
  spells: 'Here you will see your spells and spell slots.',
  equipment: 'Here you will see weapons, armour, other objects and coins.',
};
export function Sheet({ h, part }: { h: Hero; part?: string }) {
  const at = PARTS.find((p) => p.id === part)?.id ?? 'numbers', c = getClass(h.cls)!, floor = floorOf(useTavern((s) => s), h), sub = getSub(h.cls, h.sub), [near, setNear] = useState(false);
  return (
    <>
      <div className="strip">
        <button type="button" className="front-small" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onClick={() => go(`floor/${floor}`)}><FrontPicture hover={near} /><b>Back to the tavern</b></button>
        <WalkScene h={h} />
      </div>
      <div className="hello"><Cut name={h.cls} size="large" /><div><h1>{titleOf(h)}</h1><p className="lead">{lineOf(h)}. <Belongs h={h} />.</p></div><Cut name={h.race} size="large" /></div>
      <nav className="steps" aria-label="Parts of the sheet">{PARTS.map((p) => <button key={p.id} type="button" className="btn toggle" aria-current={p.id === at ? 'page' : undefined} onClick={() => go(`sheet/${h.id}/${p.id}`, true)}>{p.name}</button>)}</nav>
      <Box title={PARTS.find((p) => p.id === at)!.name} k={{ numbers: 'scores', features: 'class', spells: 'spells', equipment: 'equipment', story: 'background' }[at]}>
        {at === 'numbers' && <dl className="facts"><div {...x('level')}><dt>Level</dt><dd>{h.level}</dd></div><div {...x('hitdie')}><dt>Hit Die</dt><dd>d{c.die}</dd></div></dl>}
        {at === 'features' && <ul className="plain-list"><li><b>{getRace(h.race)!.name}</b>: page {getRace(h.race)!.page}</li><li><b>{c.name}</b>: page {c.page}</li>{sub && <li><b>{sub.name}</b>: page {sub.page}</li>}<li className="soft">{BOOK}</li></ul>}
        {at === 'story' ? <Field area label="Notes" hint="Write anything that you want to remember about this character." value={h.notes} set={(notes) => changeHero(h.id, { notes }, 'notes')} /> : <Later><p>{SOON[at]}</p></Later>}
      </Box>
    </>
  );
}
