import { back, go } from '../app/route';
import { Btn, Pick, Stepper, Toggle } from '../ui/controls';
import { x } from '../ui/explain';
import { BOOK } from './basics';
import { Box } from './bits';
import { saveFile } from './files';
import { OpenFile } from './OpenFile';
import { DEFAULTS, setSettings, setTour, useTavern } from './store';

export function SettingsPage() {
  const s = useTavern((q) => q.settings), heroes = useTavern((q) => q.heroes), rooms = useTavern((q) => q.campaigns);
  return (
    <>
      <h1>Settings</h1>
      <p className="lead">Every change is saved at once, on this device.</p>
      <Box title="Your characters as a file"><p>The app keeps your characters only in this browser. If you clear the browser data, they are lost. Save a file from time to time.</p>
        <div className="row"><Btn look="main" glyph="page" disabled={!heroes.length && !rooms.length} onClick={() => saveFile(heroes, 'tavern')}>Save everything as a file</Btn><OpenFile>Open a file</OpenFile></div><p className="soft">The app can open its own files, campaign files, and PDF sheets that it made.</p></Box>
      <Box title="Buttons"><Pick label="Size of the buttons" value={s.size} set={(size) => setSettings({ size })} options={[{ value: 'normal', label: 'Large' }, { value: 'large', label: 'Larger' }, { value: 'huge', label: 'Largest' }]} /></Box>
      <Box title="Rules of your group"><p {...x('multi')}>Some groups allow characters with more than one class. This rule is optional, so ask your Game Master first.</p><div className="stack left"><Toggle on={s.multi} set={(multi) => setSettings({ multi })}>Characters can have more than one class</Toggle></div></Box>
      <Box title="Reading and movement"><Stepper label="Size of the text" value={s.text} set={(text) => setSettings({ text })} min={90} max={200} by={[10]} show={`${s.text}%`} keys={false} />
        <Pick label="Background" value={s.tone} set={(tone) => setSettings({ tone })} options={[{ value: 'light', label: 'Parchment' }, { value: 'dark', label: 'Soft dark' }]} />
        <div className="stack left"><Toggle on={s.contrast} set={(contrast) => setSettings({ contrast })}>Stronger contrast</Toggle><Toggle on={s.calm} set={(calm) => setSettings({ calm })}>No movement on the page</Toggle></div></Box>
      {!import.meta.env.MODE.endsWith('single') && <Box title="Other versions"><p>The plain version has the same characters. It opens in this browser too.</p><a className="btn" href="../">Choose another version</a></Box>}
      <div className="row between"><Btn onClick={() => setSettings({ ...DEFAULTS, decor: s.decor, who: s.who, multi: s.multi, view: s.view })}>Use the first settings again</Btn><Btn look="main" onClick={back}>Done</Btn></div>
    </>
  );
}
export function HelpPage() {
  return (
    <>
      <h1>Help</h1>
      <p className="lead">This app helps you to make characters for 5th edition games, and to keep them together.</p>
      <Box title="How the tavern works"><ul className="plain-list">
        <li><b>You can press things in the picture.</b> Hanging signs show the way to other places. When you point at a person or a thing, light appears behind it, together with its name. On a phone, choose the “?” to see all names. On a phone, move the picture with your finger or with the arrow buttons.</li>
        <li><b>The barkeep</b> makes a new character with you. You can choose between a game with crystal dice, a guide with every step, and a guess. Choose a thing on the bar to see what it does.</li>
        <li><b>The game with the crystal dice</b> asks nine questions about how you like to play. Every answer is a thing on the ground. When you point at it, or tap it once, you see the complete answer. The small crystal goes one question back.</li>
        <li><b>The tables</b> have a chair for each character. Choose a character to open the sheet, to send it to your Game Master, or to change it. The backup characters stand at the bar.</li>
        <li><b>The bookcase</b> on the right has four things on it. The green crystal ball is the codex. The guest book is a list of everybody. The hourglass takes back your last changes, and the clockwork opens the settings.</li>
        <li><b>The stairs</b> on the left go up, and the stairs on the right go down. Each campaign has its own floor. Characters without a campaign sit on the ground floor.</li>
        <li><b>The cellar</b> has the wall of fallen heroes, the wall of legends and the plan of all floors. When the story of a character has ended, choose the character, and then “The story has ended”.</li>
        <li><b>The notice board</b> has the story of the campaign. There you can also change the decor and the barkeep, or open a campaign file from your Game Master.</li>
        <li><b>The character sheet</b> has three looks. “Traditional” is like the sheet on paper. “RPG” shows your character in a window, with tabs for the numbers and the equipment. “Combat” counts your actions, movement, hit points, spell slots and powers while you play. You still roll your own dice.</li></ul></Box>
      <Box title="Words and rules that you do not know"><p>Choose the flag <b>Inspect</b> at the top right. Then choose anything with a dotted outline to read what it means.</p><p>The codex has all races, classes, spells and objects, and the rules for playing. Choose <b>Ponder</b> to ask a question.</p><Btn glyph="spells" onClick={() => go('codex')}>Open the codex</Btn></Box>
      <Box title="What is still missing"><p>The special options of the Dungeon Master’s Guide are missing, such as the Death Domain and the Oathbreaker.</p></Box>
      <Box title="Sources"><p>The names, numbers and page numbers follow the {BOOK}. The short texts and all pictures were made for this app. This is a free, unofficial aid for personal use. It is not made, approved or sponsored by Wizards of the Coast.</p></Box>
      <Btn glyph="star" onClick={() => { setTour(true); go(''); }}>Show the tour again</Btn>{' '}<Btn look="main" onClick={back}>Done</Btn>{' '}<Btn onClick={() => go('')}>Go to the first page</Btn>
    </>
  );
}
