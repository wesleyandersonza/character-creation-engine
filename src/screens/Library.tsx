import { useRef, useState } from 'react';
import { copyOf, needsBackup, putBack, remove, save, useStore } from '../app/store';
import { download, readFiles } from '../app/files';
import { go } from '../app/route';
import type { Entry } from '../rules/character';
import { describeClasses, describeRace, derive } from '../rules/engine';
import { splitStyle, themeFor } from '../theme';
import { Btn, Dialog, Glyph, Icon, say } from '../ui/kit';
import { x } from '../ui/explain';
import { Share } from './Share';

const openPath = (e: Entry) => (e.kind === 'hero' ? `hero/${e.id}/play` : `npc/${e.id}`);
function Card({ e }: { e: Entry }) {
  const look = useStore((s) => s.settings);
  const [menu, setMenu] = useState<'' | 'more' | 'share' | 'remove'>('');
  const [cls, sub] = e.kind === 'hero' ? [e.classes[0].id, e.classes[0].sub] : splitStyle(e.style);
  const theme = themeFor(cls, sub, look);
  const name = e.name || 'No name yet';
  const d = e.kind === 'hero' ? derive(e) : null;
  const line = e.kind === 'hero' ? `${describeRace(e)}, ${describeClasses(e)}` : e.role || 'Non-player character';
  const facts = e.kind === 'hero' ? `Armour Class ${d!.ac.value}. Hit points ${d!.hp} of ${d!.hpMax.value}.` : `Armour Class ${e.ac}. Hit points ${e.hpNow} of ${e.hp}.${e.cr ? ` Challenge ${e.cr}.` : ''}`;
  return (
    <li className={`card styled cls-${cls}`} style={theme.style} data-style={sub ? `${cls}/${sub}` : cls}>
      <button type="button" className="card-open" onClick={() => go(openPath(e))}>
        {e.portrait ? <img src={e.portrait} alt="" className="card-pic" /> : <Icon cls={cls} sub={sub} size={64} />}
        <span className="card-text"><span className="card-name">{name}</span><span>{line}</span><span className="soft">{facts}</span></span>
      </button>
      <Btn onClick={() => setMenu('more')} aria-label={`More choices for ${name}`}>More</Btn>
      {menu === 'more' && (
        <Dialog title={name} close={() => setMenu('')}>
          <div className="stack">
            <Btn look="main" onClick={() => go(openPath(e))}>Open</Btn>
            <Btn glyph="edit" onClick={() => go(e.kind === 'hero' ? `edit/${e.id}` : `npc/${e.id}/edit`)}>Edit</Btn>
            <Btn onClick={() => { const c = copyOf(e); save(c); setMenu(''); say(`You made a copy of ${name}.`); }}>Make a copy</Btn>
            <Btn glyph="share" onClick={() => setMenu('share')}>Share or save a file</Btn>
            <Btn look="bad" onClick={() => setMenu('remove')}>Remove from this device</Btn>
          </div>
        </Dialog>
      )}
      {menu === 'share' && <Share e={e} close={() => setMenu('')} />}
      {menu === 'remove' && (
        <Dialog title={`Remove ${name}?`} close={() => setMenu('')}>
          <p>This takes {name} off this device. If you may need this character again, save a file first.</p>
          <div className="stack">
            <Btn look="main" onClick={() => say(`Your file is saved as ${download([e])}.`)}>Save a file first</Btn>
            <Btn look="bad" onClick={() => { const old = remove(e.id); setMenu(''); say(`${name} is removed.`, old ? () => putBack(old) : undefined); }}>Remove {name}</Btn>
            <Btn onClick={() => setMenu('')}>Keep {name}</Btn>
          </div>
        </Dialog>
      )}
    </li>
  );
}

export function Library() {
  const entries = useStore((s) => s.entries);
  const file = useRef<HTMLInputElement>(null);
  const [find, setFind] = useState('');
  const sorted = [...entries].sort((a, b) => b.updated - a.updated).filter((e) => !find || `${e.name} ${e.kind === 'hero' ? describeClasses(e) : `${e.role} ${e.type}`}`.toLowerCase().includes(find.toLowerCase()));
  const heroes = sorted.filter((e) => e.kind === 'hero'), npcs = sorted.filter((e) => e.kind === 'npc');
  const waiting = entries.filter(needsBackup).length;
  return (
    <div className="library">
      <h1>Azeroth Character Sheets</h1>
      <p className="lead">Make a character for a one-shot game, save it on this device and use it at the table. If you do not know a word or a number, choose the <b>?</b> button and then choose the thing that you want explained.</p>
      <div className="start">
        <button type="button" className="big" onClick={() => go('new')}><Glyph name="person" /><b>New character</b><span>For players. Answer a few questions, or let the app make a complete character.</span></button>
        <button type="button" className="big" onClick={() => go('new-npc')} {...x('npc')}><Glyph name="add" /><b>New NPC</b><span>For the Game Master (GM). Make a person or creature that you control in the story.</span></button>
        <button type="button" className="big" onClick={() => file.current?.click()}><Glyph name="share" /><b>Open a file</b><span>Add characters from a file that you or a friend saved.</span></button>
        <input ref={file} type="file" accept=".json,application/json" multiple hidden aria-label="Choose character files" onChange={async (ev) => {
          const added = await readFiles(ev.target.files); ev.target.value = '';
          say(added.length ? `Added ${added.map((a) => a.name || 'a character').join(', ')}.` : 'This file has no characters that the app can read. Choose a file that this app saved.');
        }} />
      </div>
      {entries.length > 0 && waiting > 0 && (
        <aside className="note"><p><b>Keep a backup.</b> Characters are saved only in this browser on this device. If you clear the browser data, they are lost. {waiting === 1 ? 'One character has' : `${waiting} characters have`} changes that are not in a backup file.</p>
          <Btn look="main" onClick={() => say(`Your backup is saved as ${download(entries)}. Keep this file in a safe place.`)}>Save a backup of everything</Btn></aside>
      )}
      {entries.length > 6 && <div className="field"><label htmlFor="find">Find a character</label><input id="find" value={find} onChange={(e) => setFind(e.target.value)} /></div>}
      <h2>Characters</h2>
      {heroes.length ? <ul className="cards">{heroes.map((e) => <Card key={e.id} e={e} />)}</ul> : <p className="empty">{find ? 'No character matches your search.' : 'You have no characters yet. Choose “New character” to make the first one.'}</p>}
      <h2 {...x('npc')}>NPCs</h2>
      {npcs.length ? <ul className="cards">{npcs.map((e) => <Card key={e.id} e={e} />)}</ul> : <p className="empty">{find ? 'No NPC matches your search.' : 'You have no NPCs yet. A Game Master can choose “New NPC” to make one.'}</p>}
      {entries.length > 0 && waiting === 0 && <p className="soft">Every character is in a backup file. <Btn look="quiet" onClick={() => say(`Your backup is saved as ${download(entries)}.`)}>Save another backup</Btn></p>}
      <footer className="soft"><p>This is a free, unofficial aid for personal use. It is not made, approved or sponsored by Wizards of the Coast or Blizzard Entertainment. Choose Help to read the credits.</p></footer>
    </div>
  );
}
