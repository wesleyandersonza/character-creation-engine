/** One character: the close view at the table with everything to manage it, and the character sheet. */
import { useEffect, useState, type ReactNode } from 'react';
import { safeName } from '../app/save';
import { go } from '../app/route';
import { Btn, Dialog, Field, Foot, say, Select, Stepper, Toggle } from '../ui/controls';
import { x, xStat } from '../ui/explain';
import type { Stat } from '../rules/engine';
import { BOOK, CLASSES, getClass, subFor } from './basics';
import { Belongs, Box, ClassSelect, lineOf, RaceSelect, SubCards, SubSelect, titleOf } from './bits';
import { EndStory, WALL } from './Cellar';
import { Cut, cutOf } from './Cut';
import { saveBlob, saveFile } from './files';
import { Combat, RpgSheet } from './Play';
import { MagicFacts, SpellList } from './SpellBook';
import { CloseUp, type Option } from './CloseUp';
import { Place, StepNav, useLook } from './make';
import { getBackground } from './rules/backgrounds';
import { getThing, itemKey, itemName, KIND_NAMES, pile, THINGS } from './rules/gear';
import { classLine, levelIn, levelOf, tidy, totalOf, whyNot } from './rules/multi';
import { ABILITIES, ABILITY_NAMES, ABILITY_TEXT, ALIGNMENTS, nameOf, SKILLS, type Build, type Item } from './rules/model';
import { able, asiLevels, fillOpen, kitOf, scoresNow, work, type Work } from './rules/work';
import { act, FrontPicture, WalkScene } from './Scene';
import { armorText, ChoiceBox, Features, Glance, signed, StepBody, stepsFor, thingText, weaponText } from './steps';
import { build, changeHero, setSettings, copyHero, floorOf, getState, removeHero, toFile, undo, useTavern, type Hero } from './store';

/** A name must not be empty, so an empty box keeps the last name. */
function NameField({ h }: { h: Hero }) {
  const [name, setName] = useState(h.name);
  return <><Field label="Name of the character" value={name} set={(v) => { setName(v); if (v.trim()) changeHero(h.id, { name: v.trim().slice(0, 80) }, 'name'); }} />{!name.trim() && <p role="alert">Enter a name. Until then, the name stays {h.name}.</p>}</>;
}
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

/**
 * Sends the sheet to the Game Master. A phone can give the PDF directly to WhatsApp. A web page on a computer cannot attach a file to WhatsApp,
 * so there the app saves the PDF first and then opens WhatsApp with the message.
 */
export function Share({ h, close }: { h: Hero; close: () => void }) {
  const campaign = useTavern((s) => s.campaigns).find((c) => c.id === h.campaign), [file, setFile] = useState<File | null | 'bad'>(null), [saved, setSaved] = useState(false);
  // The PDF is ready before the person presses the button, because a browser opens other apps only directly after a press.
  useEffect(() => { let on = true; void import('./pdf').then((m) => m.sheetFile(h, campaign, toFile([h]))).then((b) => { if (on) setFile(new File([b], `${safeName(titleOf(h))}.pdf`, { type: 'application/pdf' })); }).catch(() => { if (on) setFile('bad'); }); return () => { on = false; }; }, [h, campaign]);
  const text = `${campaign?.gm ? `Hello ${campaign.gm}! ` : ''}This is my character ${campaign ? `for ${campaign.name}` : 'for our game'}: ${titleOf(h)}, ${lineOf(h)}.`, ready = file instanceof File ? file : null, direct = !!ready && !!navigator.canShare?.({ files: [ready] });
  const save = () => { if (ready) { saveBlob(ready, ready.name); setSaved(true); } }, send = () => { if (ready) navigator.share({ files: [ready], text }).then(close, (e: Error) => { if (e.name !== 'AbortError') say('Sharing did not work. Save the PDF, and attach it to a message.'); }); };
  const open = () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  return <Dialog title="Share with GM" close={close}><p {...x('gm')}>Your Game Master gets the character sheet as a PDF. People can write in it, and this app can open it again.</p>
    {file === null && <p role="status">The PDF is being made...</p>}{file === 'bad' && <p role="alert">The PDF could not be made. Check your connection, close this window, and try again.</p>}
    {ready && direct && <><Btn look="main" glyph="share" onClick={send}>Send the PDF</Btn><p className="soft">A list of apps opens. Choose WhatsApp and then your Game Master. The PDF is already in the message.</p></>}
    {ready && <>{direct && <h3>If this does not work</h3>}<ol className="todo-steps"><li><p>Save the PDF on this device.</p><Btn look={direct || saved ? undefined : 'main'} glyph="page" onClick={save}>Save the PDF</Btn>{saved && <span role="status"> The PDF is saved in your downloads.</span>}</li><li><p>Open WhatsApp and choose your Game Master. The message is already written. Then attach the PDF with the paper clip or the plus sign.</p><Btn look={!direct && saved ? 'main' : undefined} glyph="share" onClick={open}>Open WhatsApp</Btn></li></ol>{!direct && <p className="soft">This browser does not let a web page attach the file by itself, so you need these two steps.</p>}</>}</Dialog>;
}

/** The steps of the story, for a character that already exists. */
export function Edit({ h, step }: { h: Hero; step?: string }) {
  const list = stepsFor(h).filter((t) => t.id !== 'equipment'), at = list.find((t) => t.id === step)?.id ?? 'race';
  return <><h1>Change {h.name}</h1><p className="lead">Every change is saved at once. You can change the equipment on the sheet.</p><StepNav list={list} now={at} to={(id) => go(`edit/${h.id}/${id}`, true)} />
    <StepBody id={at} b={h} set={(part) => { const n = { ...h, ...part }; changeHero(h.id, { ...part, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) }, 'traits' in part || 'ideal' in part || 'bond' in part || 'flaw' in part ? 'person' : ''); }} />
    <Foot><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Done: go to the sheet</Btn></Foot></>;
}

/** One level higher: first the class, if the group allows more than one, then what comes, and then the new choices. */
export function LevelUp({ h }: { h: Hero }) {
  // "old" is the character before this page changed anything.
  const [old] = useState(h), [cls, setCls] = useState(h.cls), multi = useTavern((s) => s.settings.multi), from = totalOf(old), done = totalOf(h) > from, before = work(old), next = { ...old, ...levelIn(old, cls) }, w = work(done ? h : next), info = getClass(cls)!, at = levelOf(next, cls), fresh = at === 1, many = next.more.length > 0, name = info.name.toLowerCase();
  const set = (part: Partial<Build>) => { const n = { ...h, ...part }; changeHero(h.id, { ...part, sub: subFor(n.cls, n.sub, n.level), more: tidy(n.cls, n.level, n.more) }); }, sub = cls === h.cls ? h.sub : h.more.find((m) => m.cls === cls)?.sub, setSub = (id: string | undefined) => set(cls === h.cls ? { sub: id } : { more: h.more.map((m) => (m.cls === cls ? { ...m, sub: id } : m)) });
  const news = w.sources.filter((s) => s.at?.cls === cls).flatMap((s) => s.features.filter((f) => f.level === at)), grown = w.table.filter(([k, v]) => before.table.find(([q]) => q === k)?.[1] !== v), slots = w.slots.map((n, i) => ({ n, i, was: before.slots[i] ?? 0 })).filter((q) => q.n !== q.was), pact = (q: Work) => { const m = q.magics.find((c) => c.cls === 'warlock')?.magic; return m ? `${m.slots.at(-1)} of level ${m.max}` : 'none'; };
  const had = new Map(before.choices.map((c) => [c.id, c.count])), open = done ? w.choices.filter((c) => c.step !== 'background' && c.step !== 'race' && (c.open > 0 || !had.has(c.id) || had.get(c.id)! < c.count)) : [], learned = fresh ? ([['Armour', [...w.armor].filter((a) => !before.armor.has(a))], ['Weapons', [...w.weapons].filter((a) => !before.weapons.has(a))]] as const).filter(([, l]) => l.length) : [];
  if (from >= 20) return <><h1>{titleOf(h)}</h1><p className="lead">Level 20 is the highest level.</p><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Go to the sheet</Btn></>;
  const now = scoresNow(old), mine = [old.cls, ...old.more.map((m) => m.cls)], others = CLASSES.filter((c) => !mine.includes(c.id)).map((c) => ({ c, no: whyNot(c.id, old, now) })), wish = cls === h.cls ? info.subs.find((s) => s.id === h.wish) : undefined;
  return <><div className="hello"><Cut name={cls} size="large" /><div><h1>{done ? `${h.name} is now level ${from + 1}` : `${h.name}: from level ${from} to level ${from + 1}`}</h1><p className="lead">{many ? `${classLine(next)}. ` : ''}{done ? 'Make the new choices here. You can also do this later.' : 'This is what the next level brings.'}</p></div></div>
    {!done && (multi || mine.length > 1) && <Box title="Which class goes up?" k="multi"><div className="picks" role="group" aria-label="Your classes">{mine.map((id) => <button key={id} type="button" className="pick" aria-pressed={cls === id} onClick={() => setCls(id)}><Cut name={id} /><b>{getClass(id)!.name}</b><span>From level {levelOf(old, id)} to level {levelOf(old, id) + 1}</span></button>)}</div>
      {multi && <><h3>Or a new class</h3><p>The scores for your old class and for the new one must be 13 or higher.</p><div className="row tight" role="group" aria-label="New class">{others.map(({ c, no }) => <button key={c.id} type="button" className="btn toggle" aria-pressed={cls === c.id} disabled={!!no} onClick={() => setCls(c.id)}>{c.name}{no && <span className="soft"> ({no})</span>}</button>)}</div></>}</Box>}
    {!done && !multi && mine.length === 1 && <p className="row"><Btn onClick={() => setSettings({ multi: true })}>My group allows more than one class</Btn></p>}
    <Box title={many ? `New as a ${name} of level ${at}` : `New at level ${at}`}><dl className="facts"><div><dt>Hit points</dt><dd>{before.hp.value} → {w.hp.value}</dd></div>{w.prof !== before.prof && <div><dt>Proficiency bonus</dt><dd>{signed(before.prof)} → {signed(w.prof)}</dd></div>}{learned.map(([k, l]) => <div key={k}><dt>{k}</dt><dd>{k === 'Armour' ? armorText(l) : weaponText(l)}</dd></div>)}{grown.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}{slots.map((q) => <div key={q.i}><dt>Spell slots of level {q.i + 1}</dt><dd>{q.was} → {q.n}</dd></div>)}{pact(w) !== pact(before) && <div><dt>{w.slots.length ? 'Slots of your pact' : 'Spell slots'}</dt><dd>{pact(before)} → {pact(w)}</dd></div>}</dl>{news.length > 0 ? <Features list={news} /> : <p>{asiLevels(cls, at).includes(at) ? 'You can make your scores higher, or take a feat.' : 'There are no new features at this level.'}</p>}</Box>
    {done && at >= info.subAt && !sub && <Box title="Subclass" k="subclass">{wish && <p className="speech">“I remember your adventure. I think that you belong to this path: {wish.name}.” <Btn onClick={() => set({ sub: h.wish })}>Choose {wish.name}</Btn></p>}<SubCards cls={cls} level={at} value={sub} set={setSub} wish={wish?.id} /></Box>}
    {open.length > 0 && <Box title="Your new choices">{open.map((c) => <ChoiceBox key={c.id} c={c} b={h} set={set} />)}</Box>}
    <Foot>{done ? <><Btn glyph="dice" onClick={() => { const n = build(fillOpen(h)); changeHero(h.id, { ...n, gear: h.gear, purse: h.purse }); say('The barkeep made the open choices for you.', undo); }}>Choose the rest for me</Btn><Btn look="main" onClick={() => go(`sheet/${h.id}`)}>Done: go to the sheet</Btn></> : <><Btn onClick={() => go(`sheet/${h.id}`)}>Not now</Btn><Btn look="main" glyph="level" onClick={() => { set(levelIn(old, cls)); window.scrollTo(0, 0); }}>{many ? `Go up as a ${name}` : `Go up to level ${from + 1}`}</Btn></>}</Foot></>;
}

/** A heading with the woodcut that belongs to it. */
const Head = ({ name }: { name: string }) => { const cut = cutOf(name); return <h3 className="cut-head">{cut && <Cut name={cut} size="small" />}{name}</h3>; };
const PARTS = [{ id: 'numbers', name: 'Numbers' }, { id: 'features', name: 'Features' }, { id: 'spells', name: 'Spells' }, { id: 'equipment', name: 'Equipment' }, { id: 'story', name: 'Story' }];
const Num = ({ name, s, plus, term, children }: { name: string; s: Stat; plus?: boolean; term: string; children?: ReactNode }) => <span className="num" {...xStat(term, s)}><span>{name}</span><b>{plus ? signed(s.value) : s.value}</b>{children}</span>;
function Numbers({ w }: { w: Work }) {
  return <>
    <div className="nums sheet-nums"><Num name="Armour Class" s={w.ac} term="ac" /><Num name="Hit points" s={w.hp} term="hp" /><Num name="Initiative" s={w.init} plus term="initiative" /><Num name="Speed" s={w.speed} term="speed"><small>feet</small></Num><span className="num" {...x('prof')}><span>Proficiency bonus</span><b>{signed(w.prof)}</b></span><Num name="Passive Perception" s={w.passive} term="passive" /></div>
    {w.warnings.map((t) => <p key={t} className="note">{t}</p>)}
    <h3>Ability scores</h3><div className="nums sheet-nums">{ABILITIES.map((a) => <span key={a} className="num" {...xStat('scores', w.score[a], { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a] })}><span>{ABILITY_NAMES[a]}</span><b>{signed(w.mod[a])}</b><small>{w.score[a].value}</small></span>)}</div>
    <div className="grid two"><div><h3 {...x('save')}>Saving throws</h3><ul className="lines">{ABILITIES.map((a) => <li key={a} {...xStat('save', w.saves[a], { title: `${ABILITY_NAMES[a]} saving throw` })}><Dot on={w.saveProf.includes(a) ? 1 : 0} /><span>{ABILITY_NAMES[a]}</span><b>{signed(w.saves[a].value)}</b></li>)}</ul>
      <h3>Attacks</h3><ul className="lines attacks">{w.attacks.map((a) => <li key={a.id} {...xStat('attack', a.hit, { title: `Attack: ${a.name}` })}><span><b>{a.name}</b><br /><span>{a.damage} {a.type}</span>{a.notes.length > 0 && <><br /><span className="soft">{a.notes.join('. ')}</span></>}{!a.good && <><br /><span className="tag">Not proficient</span></>}</span><b>{signed(a.hit.value)}</b></li>)}</ul></div>
      <div><h3 {...x('skill')}>Skills</h3><ul className="lines">{SKILLS.map((s) => <li key={s.id} {...xStat('skill', w.skill[s.id], { title: s.name, what: s.text })}><Dot on={w.twice.has(s.id) ? 2 : w.skills.has(s.id) ? 1 : 0} /><span>{s.name} <span className="soft">({ABILITY_NAMES[s.ability]})</span></span><b>{signed(w.skill[s.id].value)}</b></li>)}</ul></div></div>
    <h3 {...x('prof')}>Proficiencies and languages</h3>
    <dl className="facts wide">{([['Armour', armorText(w.armor)], ['Weapons', weaponText(w.weapons)], ['Tools', [...w.tools.keys()].map((t) => `${nameOf('tool', t)}${w.twice.has(t) ? ' (counts double)' : ''}`).join(', ') || 'none'], ['Languages', [...w.langs.keys()].join(', ')], ['Senses', w.senses.join(', ')], ['Half damage from', w.resist.join(', ')], ['Size', w.size]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>;
}
const Dot = ({ on }: { on: 0 | 1 | 2 }) => <><span className={`mark m${on}`} aria-hidden="true" />{on > 0 && <span className="sr">{on > 1 ? 'Counts double: ' : 'Proficient: '}</span>}</>;
function Things({ h, w, short }: { h: Hero; w: Work; /** Only the coins and the new objects. */ short?: boolean }) {
  const [add, setAdd] = useState('torch'), [own, setOwn] = useState(''), gear = (g: Item[]) => changeHero(h.id, { gear: g }, 'gear'), gp = Math.floor(h.purse / 100), sp = Math.floor((h.purse % 100) / 10), cp = h.purse % 10, purse = (g: number, s: number, c: number) => changeHero(h.id, { purse: g * 100 + s * 10 + c }, 'purse');
  const wearIt = (i: Item) => { const kind = getThing(i.id)!.armor!.type === 'Shield'; gear(h.gear.map((q) => { const a = getThing(q.id)?.armor; return !a || (a.type === 'Shield') !== kind ? q : { ...q, worn: q === i ? !i.worn : false }; })); };
  const lb = h.gear.reduce((n, i) => n + (getThing(i.id)?.lb ?? 0) * i.n, 0);
  return <>
    {short ? null : h.gear.length ? <ul className="goods">{h.gear.map((i) => { const t = getThing(i.id), name = itemName(i); return <li key={itemKey(i)}><span><b>{name}</b>{t?.weapon && !able(t, w) && <> <span className="tag">Not proficient</span></>}<br /><span className="soft">{t ? thingText(t) : ''}</span></span><div className="row tight">{t?.armor && <Toggle on={!!i.worn} set={() => wearIt(i)}><span aria-hidden="true">In use</span><span className="sr">In use: {name}</span></Toggle>}<Stepper label={name} hide value={i.n} min={0} max={999} keys={false} set={(n) => gear(n ? h.gear.map((q) => (q === i ? { ...q, n } : q)) : h.gear.filter((q) => q !== i))} /></div></li>; })}</ul> : <p>Nothing yet.</p>}
    <p className="soft">All known objects weigh {Math.round(lb * 10) / 10} pounds. {h.name} can carry {w.score.str.value * 15} pounds. If you set a number to 0, the object goes away.</p>
    <h3>Coins</h3><div className="grid three"><Stepper label="Gold (gp)" value={gp} min={0} max={9999} by={[1, 10]} purse set={(n) => purse(n, sp, cp)} /><Stepper label="Silver (sp)" value={sp} min={0} max={9} set={(n) => purse(gp, n, cp)} /><Stepper label="Copper (cp)" value={cp} min={0} max={9} set={(n) => purse(gp, sp, n)} /></div>
    <h3>Add something</h3><div className="row end-line"><Select label="Object from the book" value={add} set={setAdd} options={THINGS.map((t) => ({ value: t.id, label: t.name, group: KIND_NAMES[t.kind] }))} /><Btn glyph="add" onClick={() => { gear(pile([...h.gear, { id: add, n: 1 }])); say(`${itemName({ id: add, n: 1 })} is added.`); }}>Add</Btn></div>
    <form className="row end-line" onSubmit={(e) => { e.preventDefault(); const name = own.trim().slice(0, 120); if (name) { gear(pile([...h.gear, { id: 'own', name, n: 1 }])); setOwn(''); } }}><Field label="Something else" value={own} set={setOwn} /><Btn glyph="add" type="submit" disabled={!own.trim()}>Add this</Btn></form></>;
}
const VIEWS = [{ id: 'classic', name: 'Traditional' }, { id: 'rpg', name: 'RPG' }, { id: 'combat', name: 'Combat' }] as const;
export function Sheet({ h, part, tab }: { h: Hero; part?: string; tab?: string }) {
  const kind = useTavern((s) => s.settings.view), view = part === 'combat' ? 'combat' : kind, show = (v: (typeof VIEWS)[number]['id']) => { if (v === 'combat') go(`sheet/${h.id}/combat`, true); else { setSettings({ view: v }); go(`sheet/${h.id}/${part && part !== 'combat' ? part : 'numbers'}`, true); } };
  const at = PARTS.find((p) => p.id === part)?.id ?? 'numbers', floor = floorOf(useTavern((s) => s), h), [near, setNear] = useState(false), [share, setShare] = useState(false), w = work(h), g = getBackground(h.background), edit = (step: string) => go(`edit/${h.id}/${step}`), write = (k: 'traits' | 'ideal' | 'bond' | 'flaw' | 'notes') => (v: string) => changeHero(h.id, { [k]: v }, k);
  const story = <>{g && <><Head name={g.name} /><Features list={[g.feature]} /></>}{h.align && <p><b>Alignment:</b> {ALIGNMENTS.find((a) => a.id === h.align)!.name}</p>}<Field area label="Personality trait" value={h.traits} set={write('traits')} /><Field area label="Ideal" value={h.ideal} set={write('ideal')} /><Field area label="Bond" value={h.bond} set={write('bond')} /><Field area label="Flaw" value={h.flaw} set={write('flaw')} /><Field area label="Notes" hint="Write anything that you want to remember about this character." value={h.notes} set={write('notes')} /></>;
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
        {at === 'features' && w.table.length > 0 && <dl className="facts">{w.table.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {at === 'features' && w.sources.map((s) => { const mine = w.choices.filter((c) => c.kind === 'other' && c.picked.length && c.id !== 'bg.two' && !/(^|:)asi\.\d+$/.test(c.id) && s.choices.some((q) => q.id === c.id)).flatMap((c) => c.picked.map((id) => ({ c, o: c.options!.find((q) => q.id === id)! }))); return <section key={s.step + s.name}><Head name={s.name} />{mine.length > 0 && <ul className="plain-list features">{mine.map(({ c, o }) => <li key={c.id + o.id}><b>{c.name}: {o.name}</b>{o.text && <><br />{o.text}</>}</li>)}</ul>}<Features list={s.features} /></section>; })}
        {at === 'features' && <p className="soft">The page numbers belong to the {BOOK}. The texts are short summaries.</p>}
        {at === 'spells' && (w.casts.length ? <>{w.casts.map((c) => <div key={c.cls}>{w.casts.length > 1 && <h3>{c.name}</h3>}<div className="nums sheet-nums"><Num name="Spell save DC" s={c.dc} term="dc" /><Num name="Spell attack" s={c.hit} plus term="spell-attack" /></div></div>)}<MagicFacts w={w} /></> : <p>The class of {h.name} has no spells at this level.</p>)}
        {at === 'spells' && (w.casts.length > 0 || w.spells.size > 0) && <SpellList w={w} />}
        {at === 'equipment' && <Things h={h} w={w} />}
        {at === 'story' && story}
      </Box></>}
    </>
  );
}
