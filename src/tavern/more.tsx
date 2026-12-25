import { useRef } from 'react';
import { back, go } from '../app/route';
import { Btn, Pick, say, Stepper, Toggle } from '../ui/controls';
import { BOOK } from './basics';
import { Box } from './bits';
import { saveFile } from './hero';
import { DEFAULTS, fromFile, setSettings, useTavern } from './store';

export function SettingsPage() {
  const s = useTavern((q) => q.settings), heroes = useTavern((q) => q.heroes), rooms = useTavern((q) => q.campaigns), file = useRef<HTMLInputElement>(null);
  const read = async (list: FileList | null) => {
    const f = list?.[0]; if (!f) return;
    const r = fromFile(await f.text().catch(() => ''));
    say(r === 'old' ? 'This file comes from the Azeroth character sheet app. Its rules are different, so this app cannot open it.' : r === 'unknown' ? 'This file has no characters that the app can read. Choose a file that this app saved.' : `The file is open. New characters: ${r.added.length}. New campaigns: ${r.rooms}.`);
  };
  return (
    <>
      <h1>Settings</h1>
      <p className="lead">Every change is saved at once, on this device.</p>
      <Box title="Your characters as a file"><p>The app keeps your characters only in this browser. If you clear the browser data, they are lost. Save a file from time to time.</p>
        <div className="row"><Btn look="main" glyph="page" disabled={!heroes.length && !rooms.length} onClick={() => saveFile(heroes, 'tavern')}>Save everything as a file</Btn><Btn glyph="add" onClick={() => file.current?.click()}>Open a file</Btn></div>
        <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Choose a file" onChange={(e) => { void read(e.target.files).finally(() => { if (file.current) file.current.value = ''; }); }} /></Box>
      <Box title="Buttons and hands"><Pick label="Size of the buttons" value={s.size} set={(size) => setSettings({ size })} options={[{ value: 'normal', label: 'Large' }, { value: 'large', label: 'Larger' }, { value: 'huge', label: 'Largest' }]} />
        <Pick label="Side for the “?” button" value={s.hand} set={(hand) => setSettings({ hand })} options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]} /></Box>
      <Box title="Reading and movement"><Stepper label="Size of the text" value={s.text} set={(text) => setSettings({ text })} min={90} max={200} by={[10]} show={`${s.text}%`} keys={false} />
        <Pick label="Background" value={s.tone} set={(tone) => setSettings({ tone })} options={[{ value: 'light', label: 'Parchment' }, { value: 'dark', label: 'Soft dark' }]} />
        <div className="stack left"><Toggle on={s.contrast} set={(contrast) => setSettings({ contrast })}>Stronger contrast</Toggle><Toggle on={s.calm} set={(calm) => setSettings({ calm })}>No movement on the page</Toggle></div></Box>
      <div className="row between"><Btn onClick={() => setSettings(DEFAULTS)}>Use the first settings again</Btn><Btn look="main" onClick={back}>Done</Btn></div>
    </>
  );
}
export function HelpPage() {
  return (
    <>
      <h1>Help</h1>
      <p className="lead">This app helps you to make characters for 5th edition games, and to keep them together.</p>
      <Box title="How the tavern works"><ul className="plain-list">
        <li><b>The door</b> opens the tavern.</li><li><b>The barkeep</b> makes a new character with you. You can choose between a game with questions, a guide with every step, and a guess.</li>
        <li><b>The long table</b> has a chair for each character. Choose a character to open the sheet, to change the character or to move it to another campaign.</li>
        <li><b>The staircase</b> takes you to your campaigns. Each campaign has its own floor. Characters without a campaign sit on the ground floor.</li><li><b>Undo</b> takes back your last changes.</li></ul></Box>
      <Box title="Words that you do not know"><p>Choose the <b>?</b> button. Then choose anything with a dotted outline to read what it means.</p></Box>
      <Box title="What is still missing"><p>The app is under construction. The rules for ability scores, backgrounds, equipment and spells are not here yet, and the complete adventure of “Let’s play a game...” is missing.</p></Box>
      <Box title="Sources"><p>The names, numbers and page numbers follow the {BOOK}. The short texts and all pictures were made for this app. This is a free, unofficial aid for personal use. It is not made, approved or sponsored by Wizards of the Coast.</p></Box>
      <Btn look="main" onClick={back}>Done</Btn>{' '}<Btn onClick={() => go('')}>Go to the first page</Btn>
    </>
  );
}
