import { back } from '../../app/route';
import { Btn, Pick, Stepper, Toggle } from '../../ui/controls';
import { BOOK } from '../../tavern/basics';
import { saveFile } from '../../tavern/files';
import { OpenFile } from '../../tavern/OpenFile';
import { setSettings, useTavern } from '../../tavern/store';

export function SettingsPage() {
  const s = useTavern((q) => q.settings), heroes = useTavern((q) => q.heroes), rooms = useTavern((q) => q.campaigns);
  return (
    <>
      <h1>Settings</h1><p className="lead">Every change is saved at once, on this device.</p>
      <section className="sheet-part"><h2>Your characters as a file</h2><p>The app keeps your characters only in this browser. If you clear the browser data, they are lost. Save a file from time to time.</p><div className="row"><Btn look="main" disabled={!heroes.length && !rooms.length} onClick={() => saveFile(heroes, 'characters')}>Save everything as a file</Btn><OpenFile>Open a file</OpenFile></div><p className="soft">The app can open its own files, campaign files, and PDF sheets that it made.</p></section>
      <section className="sheet-part"><h2>Reading</h2><Stepper label="Size of the text" value={s.text} set={(text) => setSettings({ text })} min={90} max={200} by={[10]} show={`${s.text}%`} keys={false} /><Pick label="Size of the buttons" value={s.size} set={(size) => setSettings({ size })} options={[{ value: 'normal', label: 'Large' }, { value: 'large', label: 'Larger' }, { value: 'huge', label: 'Largest' }]} /><div className="row"><Toggle on={s.contrast} set={(contrast) => setSettings({ contrast })}>Stronger contrast</Toggle><Toggle on={s.calm} set={(calm) => setSettings({ calm })}>No movement on the page</Toggle></div></section>
      <section className="sheet-part"><h2>Rules of your group</h2><p>Some groups allow characters with more than one class. This rule is optional, so ask your Game Master first.</p><Toggle on={s.multi} set={(multi) => setSettings({ multi })}>Characters can have more than one class</Toggle></section>
      {!import.meta.env.MODE.endsWith('single') && <section className="sheet-part"><h2>Other versions</h2><p>The pixel version is a tavern with the same characters. It opens in this browser too.</p><a className="btn" href="../">Choose another version</a></section>}
      <section className="sheet-part"><h2>Sources</h2><p>The names, numbers and page numbers follow the {BOOK}. The short texts and all pictures were made for this app. This is a free, unofficial aid for personal use. It is not made, approved or sponsored by Wizards of the Coast.</p></section>
      <p className="row"><Btn look="main" onClick={back}>Done</Btn></p>
    </>
  );
}
