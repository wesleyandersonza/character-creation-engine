/** One character: the close view at the table with everything to manage it, and the character sheet. */
import { useEffect, useState } from 'react';
import { go } from '../app/route';
import { Btn, Dialog, say, Stepper } from '../ui/controls';
import { getClass, subFor } from './basics';
import { Belongs, Box, ClassSelect, lineOf, NameField, Place, RaceSelect, SubSelect, titleOf } from './bits';
import { EndStory, WALL } from './Cellar';
import { Cut } from './Cut';
import { FeatureList, Magic, Numbers, PARTS, Story, Things } from './parts';
import { Share } from './Share';
import { saveFile } from './files';
import { Combat, RpgSheet } from './Play';
import { CloseUp, type Option } from './CloseUp';
import { useLook } from './make';
import { getBackground } from './rules/backgrounds';
import { tidy, totalOf } from './rules/multi';
import { fillOpen, kitOf, work } from './rules/work';
import { act, FrontPicture, WalkScene } from './Scene';
import { Glance } from './steps';
import { build, changeHero, setSettings, copyHero, floorOf, getState, removeHero, undo, useTavern, type Hero } from './store';

/** The character walks out of the door, and then the sheet opens. */
export function Leaving({ h }: { h: Hero }) {
  useEffect(() => { let on = true; const t = setTimeout(() => { void act(h, 'leave').then(() => { if (on) go(`sheet/${h.id}`, true); }); }, 60); return () => { on = false; clearTimeout(t); }; }, []);
  return <h1 className="sr">{titleOf(h)} goes on an adventure</h1>;
}
export function Close({ h, floor }: { h: Hero; floor: string }) {
  const [open, setOpen] = useState<'' | 'change' | 'place' | 'remove' | 'manage' | 'share' | 'end'>(''), shut = () => setOpen('');
  // Another campaign means another floor, so the address of this page changes too.
  const move = (p: Partial<Hero>) => { changeHero(h.id, p); go(`floor/${floorOf(getState(), { ...h, ...p })}/hero/${h.id}`, true); };
  const { decor } = useLook(floor), options: Option[] = [
    { id: 'map', name: 'Adventure', text: 'Go through the door on the right, and open the character sheet.', word: 'Go on an adventure', act: () => go(`floor/${floor}/leave/${h.id}`) },
    { id: 'letter', name: 'Share with GM', text: 'Send the character sheet as a PDF, for example with WhatsApp.', word: 'Write the letter', act: () => setOpen('share') },
    { id: 'tools', name: 'Manage', text: <>Change, copy, move, save or remove {h.name}. <span className="soft"><Belongs h={h} />.</span></>, word: 'Take the pen', act: () => setOpen('manage') },
    { id: 'frame', name: 'The story has ended', text: 'Hang a frame on the wall of fallen heroes or the wall of legends.', word: 'Take the frame', act: () => setOpen('end') },
    { id: 'mug', name: 'Stay at the table', text: 'Go back to the room, and let the others have a drink too.', word: 'Stay here', act: () => go(`floor/${floor}`) },
  ];
  const kind = (p: Partial<Hero>) => { const n = { ...h, ...p }; changeHero(h.id, { ...p, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) }); };
  return (
    <>
      <CloseUp title={titleOf(h)} who={h} decor={decor} options={options} picture={`${h.name} sits at the table. On the table are a map, a letter, a pen with ink, a gold frame and a mug.`} speech={<p>{lineOf(h)}. <span className="soft"><Belongs h={h} />.</span></p>} />
      {open === 'share' && <Share h={h} close={shut} />}{open === 'end' && <EndStory h={h} close={shut} />}
      {open === 'manage' && <Dialog title={`Manage ${h.name}`} close={shut}><Glance b={h} />
        <div className="stack">
          <Btn glyph="edit" onClick={() => setOpen('change')}>Change name, race or class</Btn>
          <Btn glyph="book" onClick={() => go(`edit/${h.id}/race`)}>Change all choices</Btn>
          <Btn glyph="level" onClick={() => setOpen('place')}>Change the campaign</Btn>
          <Btn glyph="copy" onClick={() => { shut(); const c = copyHero(h); say(`${c.name} sits down at the same table.`); go(`floor/${floor}`); }}>Make a copy</Btn>
          <Btn glyph="share" onClick={() => saveFile([h], h.name)}>Save a file</Btn>
          <Btn onClick={() => setOpen('remove')}>Remove</Btn>
        </div></Dialog>}
      {open === 'change' && <Dialog title={`Change ${h.name}`} close={shut}><NameField h={h} /><RaceSelect value={h.race} set={(race) => kind({ race })} /><ClassSelect value={h.cls} set={(cls) => kind({ cls })} /><Stepper label={h.more.length ? `Level as a ${getClass(h.cls)!.name.toLowerCase()}` : 'Level'} value={h.level} set={(level) => kind({ level })} min={1} max={20 - totalOf({ ...h, level: 0 })} by={[1, 5]} /><SubSelect cls={h.cls} level={h.level} value={h.sub} set={(sub) => kind({ sub })} /><Btn look="main" onClick={shut}>Done</Btn></Dialog>}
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

const VIEWS = [{ id: 'classic', name: 'Traditional' }, { id: 'rpg', name: 'RPG' }, { id: 'combat', name: 'Combat' }] as const;
export function Sheet({ h, part, tab }: { h: Hero; part?: string; tab?: string }) {
  const kind = useTavern((s) => s.settings.view), view = part === 'combat' ? 'combat' : kind, show = (v: (typeof VIEWS)[number]['id']) => { if (v === 'combat') go(`sheet/${h.id}/combat`, true); else { setSettings({ view: v }); go(`sheet/${h.id}/${part && part !== 'combat' ? part : 'numbers'}`, true); } };
  const at = PARTS.find((p) => p.id === part)?.id ?? 'numbers', floor = floorOf(useTavern((s) => s), h), [near, setNear] = useState(false), [share, setShare] = useState(false), w = work(h), g = getBackground(h.background), edit = (step: string) => go(`edit/${h.id}/${step}`);
  const story = <Story h={h} />;
  const rest = <Btn look="main" glyph="dice" onClick={() => { const n = build(fillOpen(h)), empty = !h.gear.length && !h.purse; changeHero(h.id, { ...n, ...(empty ? kitOf(n) : { gear: h.gear, purse: h.purse }) }); say('The barkeep made the open choices for you.', undo); }}>Choose the rest for me</Btn>;
  return (
    <>
      <div className="strip">
        <button type="button" className="front-small" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onClick={() => go(`floor/${floor}`)}><FrontPicture hover={near} /><b>Back to the tavern</b></button>
        <WalkScene h={h} />
      </div>
      <div className="hello"><Cut name={h.cls} size="large" /><div><h1>{titleOf(h)}</h1><p className="lead">{lineOf(h)}{g ? `, ${g.name.toLowerCase()}` : ''}. <Belongs h={h} />.</p></div><Cut name={h.race} size="large" /></div>
      <div className="row level-up">{totalOf(h) < 20 && <Btn glyph="level" onClick={() => go(`up/${h.id}`)}>Level up</Btn>}<Btn glyph="share" onClick={() => setShare(true)}>Share with GM</Btn></div><div className="views" role="group" aria-label="How the sheet looks">{VIEWS.map((v) => <button key={v.id} type="button" className="btn toggle" aria-pressed={view === v.id} onClick={() => show(v.id)}>{v.name}</button>)}</div>{share && <Share h={h} close={() => setShare(false)} />}
      {h.fate && <div className="note"><p>The frame of {h.name} hangs on the <b>{WALL[h.fate.end].toLowerCase()}</b>.</p><Btn onClick={() => go(`cellar/hero/${h.id}`)}>Go to the frame</Btn></div>}
      {w.todo.length > 0 && (view === 'classic' ? <div className="note"><div><p><b>Some choices are still open:</b></p><ul className="todo">{w.todo.map((t) => <li key={t.text}><span>{t.text}</span><Btn onClick={() => edit(t.step)} aria-label={`Choose now: ${t.text}`}>Choose now</Btn></li>)}</ul></div>{rest}</div> : <div className="note open-line"><p>{w.todo.length === 1 ? 'One choice is' : `${w.todo.length} choices are`} still open. You see {w.todo.length === 1 ? 'it' : 'them'} in the traditional sheet.</p>{rest}</div>)}
      {view === 'combat' ? <Combat h={h} tab={tab} /> : view === 'rpg' ? <RpgSheet h={h} part={at} story={story} goods={<Things h={h} w={w} short />} /> : <>
      <nav className="steps" aria-label="Parts of the sheet">{PARTS.map((p) => <button key={p.id} type="button" className="btn toggle" aria-current={p.id === at ? 'page' : undefined} onClick={() => go(`sheet/${h.id}/${p.id}`, true)}>{p.name}</button>)}</nav>
      <Box title={PARTS.find((p) => p.id === at)!.name} k={{ numbers: 'numbers', features: 'feature', spells: 'spells', equipment: 'equipment', story: 'personality' }[at]} action={<Btn glyph="edit" onClick={() => edit({ numbers: 'scores', features: 'class', spells: w.choices.some((c) => c.step === 'spells') ? 'spells' : 'class', equipment: 'class', story: 'background' }[at]!)}>Change choices</Btn>}>
        {at === 'numbers' && <Numbers w={w} />}
        {at === 'features' && <FeatureList w={w} h={h} />}
        {at === 'spells' && <Magic h={h} w={w} />}
        {at === 'equipment' && <Things h={h} w={w} />}
        {at === 'story' && story}
      </Box></>}
    </>
  );
}
