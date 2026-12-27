/** The complete character sheet on one page. */
import { useState } from 'react';
import { go } from '../../app/route';
import { Btn, Dialog, say } from '../../ui/controls';
import { x } from '../../ui/explain';
import { Belongs, lineOf, NameField, titleOf } from '../../tavern/bits';
import { Cut } from '../../tavern/Cut';
import { saveFile } from '../../tavern/files';
import { FeatureList, Magic, Numbers, PARTS, Story, Things } from '../../tavern/parts';
import { Share } from '../../tavern/Share';
import { getBackground } from '../../tavern/rules/backgrounds';
import { totalOf } from '../../tavern/rules/multi';
import { fillOpen, kitOf, work } from '../../tavern/rules/work';
import { build, changeHero, copyHero, removeHero, undo, type Hero } from '../../tavern/store';
import { Campaign } from './Campaign';

const STEP: Record<string, string> = { numbers: 'scores', features: 'class', spells: 'spells', story: 'background' };
export function SheetPage({ h }: { h: Hero }) {
  const [open, setOpen] = useState<'' | 'share' | 'more' | 'remove'>(''), shut = () => setOpen(''), w = work(h), g = getBackground(h.background), magic = w.casts.length > 0 || w.spells.size > 0, parts = PARTS.filter((p) => p.id !== 'spells' || magic), first = h.name;
  const fill = () => { const n = build(fillOpen(h)), empty = !h.gear.length && !h.purse; changeHero(h.id, { ...n, ...(empty ? kitOf(n) : { gear: h.gear, purse: h.purse }) }); say('The app made the open choices for you.', undo); };
  const jump = (id: string) => { const e = document.getElementById(`part-${id}`); e?.scrollIntoView({ block: 'start' }); e?.focus({ preventScroll: true }); };
  return (
    <div className="sheet-page">
      <div className="hello"><Cut name={h.cls} size="large" /><div><h1>{titleOf(h)}</h1><p className="lead">{lineOf(h)}{g ? `, ${g.name.toLowerCase()}` : ''}. <Belongs h={h} />.</p></div><Cut name={h.race} size="large" /></div>
      <div className="row actions"><Btn look="main" glyph="share" onClick={() => setOpen('share')}>Share with GM</Btn>{totalOf(h) < 20 && <Btn onClick={() => go(`up/${h.id}`)}>Level up</Btn>}<Btn onClick={() => go(`edit/${h.id}/race`)}>Change</Btn><Btn onClick={() => setOpen('more')}>More</Btn></div>
      {w.todo.length > 0 && <div className="note"><p><b>Some choices are still open:</b> {w.todo.map((t) => t.text).join('. ')}.</p><Btn onClick={fill}>Choose the rest for me</Btn></div>}
      <nav className="jump" aria-label="Parts of the sheet">{parts.map((p) => <button key={p.id} type="button" className="btn quiet" onClick={() => jump(p.id)}>{p.name}</button>)}</nav>
      {parts.map((p) => <section key={p.id} className="sheet-part" aria-labelledby={`part-${p.id}`}>
        <div className="part-head"><h2 id={`part-${p.id}`} tabIndex={-1} {...x({ numbers: 'numbers', features: 'feature', spells: 'spells', equipment: 'equipment', story: 'personality' }[p.id]!)}>{p.name}</h2>{STEP[p.id] && (p.id !== 'spells' || w.choices.some((c) => c.step === 'spells')) && <Btn onClick={() => go(`edit/${h.id}/${STEP[p.id]}`)} aria-label={`Change: ${p.name}`}>Change</Btn>}</div>
        {p.id === 'numbers' ? <Numbers w={w} /> : p.id === 'features' ? <FeatureList w={w} h={h} /> : p.id === 'spells' ? <Magic h={h} w={w} /> : p.id === 'equipment' ? <Things h={h} w={w} /> : <Story h={h} />}
      </section>)}
      {open === 'share' && <Share h={h} close={shut} />}
      {open === 'more' && <Dialog title={`More for ${first}`} close={shut}><NameField h={h} /><Campaign d={h} set={(p) => changeHero(h.id, p)} /><div className="stack"><Btn onClick={() => { shut(); const c = copyHero(h); go(`sheet/${c.id}`); say(`This is ${c.name}.`); }}>Make a copy</Btn><Btn onClick={() => saveFile([h], h.name)}>Save a file</Btn><Btn onClick={() => setOpen('remove')}>Remove</Btn></div></Dialog>}
      {open === 'remove' && <Dialog title={`Remove ${first}?`} close={shut}><p>This takes {first} off this device. If you may need this character again, save a file first.</p><div className="stack"><Btn look="main" onClick={shut}>Keep {first}</Btn><Btn onClick={() => saveFile([h], h.name)}>Save a file first</Btn><Btn onClick={() => { shut(); removeHero(h.id); go('', true); say(`${first} is removed.`, undo, undefined, true); }}>Remove {first}</Btn></div></Dialog>}
    </div>
  );
}
