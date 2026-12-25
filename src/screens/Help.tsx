import { GLOSSARY } from '../rules/glossary';
import { Btn, Fold, Panel } from '../ui/kit';
import { Rich } from '../ui/explain';
import { go } from '../app/route';

const terms = Object.entries(GLOSSARY).sort((a, b) => a[1].title.localeCompare(b[1].title));
export function Help() {
  return (
    <>
      <h1>Help</h1>
      <p className="lead">This page shows you how to use the app. Choose the part that you need.</p>
      <Panel title="The “?” button">
        <p>The <b>?</b> button is always at the bottom of the screen. Choose it when you do not know what something means.</p>
        <ol><li>Choose <b>?</b>. Everything that the app can explain now has a dotted outline.</li><li>Choose a number, a word or a button. A box opens and explains it. The button does not do its normal job while explanations are on.</li><li>Choose as many things as you like. Then choose <b>?</b> again to turn explanations off.</li></ol>
        <p>With a keyboard, press the ? key.</p>
      </Panel>
      <Panel title="How to use the app" tip="Choose a line to open it.">
        <Fold title={<b>Your name and your role</b>}>
          <p>The app asks for your name and your role once. The role is Game Master (GM) or Player Character (PC). To change them, open Settings and use the part “You”.</p>
          <p>You can also choose “Camp” at the top of the page with all characters, and then choose the other tent. Your characters stay the same.</p>
          <p>At the camp, choose an open tent again to hear the next line of the owl or the orc. When the camp moves, press any key or choose the picture to continue at once.</p>
        </Fold>
        <Fold title={<b>Looking something up</b>}>
        <p>Choose “Look up” at the top of any page. You can search for a word, or choose a topic such as classes, races, rules, conditions, items or spells. “How to play” has short guides for new players.</p>
        <p>When you finish, use the Back button of your browser to return to your sheet.</p>
        </Fold>
        <Fold title={<b>For players</b>}>
        <ol><li>Choose “New character”. Choose a class and a level.</li><li>Choose “Make a complete character” for a quick start, or “Guide me through every choice”.</li><li>At the table, stay in the Play tab. Use “To hit” and “Damage” to attack. Choose the hit point box when you take damage or heal.</li><li>If you make a mistake, choose “Undo” at the top.</li></ol>
        <p>You can roll your own dice at any time. The app does not need its own dice to work.</p>
        </Fold>
        <Fold title={<b>Rolling the dice</b>}>
        <ol><li>Choose any button with a dice sign. The dice roll over a small tray for three seconds and settle for one second.</li><li>Wait for the result, or choose the tray to see it at once.</li><li>The bright number on each die is the number that counts.</li></ol>
        <p>The dice for damage show the damage type. For example, fire damage leaves a burnt mark on the tray. More damage leaves a larger mark, and the mark then fades. A critical hit has the largest effect, and the page shakes slightly.</p>
        <p>You can also hear the roll: the dice on the tray, a hit or a miss, and a different sound for each type of damage. If an attack misses, choose “Miss” beside the result. To turn the sound off quickly, choose the small speaker on the tray. In Settings you can also choose a softer volume. If you hear nothing on a phone, check that the phone itself is not silent.</p>
        <p>To stop all movement, choose “No movement on the page” in Settings. To hide the dice, turn off “Show the dice when they roll”.</p>
        </Fold>
        <Fold title={<b>For the Game Master</b>}>
        <ol><li>Choose “New NPC”. Use a ready-made NPC or an empty page.</li><li>On its sheet, choose “Make another one” to add a second copy, for example Guard 2 and Guard 3. Each one has its own hit points.</li><li>Each kind of creature, such as beast or undead, has its own picture. To choose another kind, open the sheet, choose “Edit” and go to “Kind of creature”.</li><li>Ask your players to share a file or a link, so that you can read their sheets.</li></ol>
        </Fold>
        <Fold title={<b>Exporting and printing a sheet</b>}>
        <ol><li>Open a character or an NPC and choose “Export PDF”. On a phone, this button can be under “More”.</li><li>Choose “Save the PDF” to keep the file, or “Open the PDF to print it”.</li><li>To type in the PDF, open it in a PDF reader or in your browser and choose a box. Save the PDF when you finish.</li></ol>
        <p>The PDF is a copy. If you change the character in the app later, export it again.</p>
        </Fold>
        <Fold title={<b>Where your characters are saved</b>}>
        <p>Your name and your characters are saved in this browser, on this device. They are not sent to a server, and nobody else can see them. If you clear the browser data, or use a private window, they are lost.</p>
        <p>Choose “Save a backup of everything” on the first page. This makes a file that you can keep. To use a character on another device, open that file there.</p>
        <p>After the first visit, the app also works without an internet connection. When there is a connection, the app always opens the newest version. A new version does not change your characters.</p>
        </Fold>
        <Fold title={<b>Changing numbers</b>}>
        <p>The sheet works out every number for you. If your GM gives you a different number, turn on <b>?</b> and choose the number. Then use “Change this number”. A pencil mark shows that the number is yours. Choose “Use the worked-out number” to go back.</p>
        </Fold>
      </Panel>
      <Panel title="Word list and credits">
        <Fold title={<b>Word list</b>}>
          <p>These are the same explanations that you see with the “?” button.</p>
          <div>{terms.map(([k, t]) => <Fold key={k} title={<b>{t.title}</b>}><p><Rich text={t.what} /></p>{t.how && <p>{t.how}</p>}</Fold>)}</div>
        </Fold>
        <Fold title={<b>Credits</b>}><div className="credits">
        <p>This is an unofficial aid for personal use. It is not for sale. It is not made, approved or sponsored by Wizards of the Coast or Blizzard Entertainment. All borders, icons and patterns were drawn for this app.</p>
        <p>The classes, races and other rules for characters are short summaries of the fan-made book Dungeons & Dragonflights. The creatures for the GM come from the fan-made Manual of Monsters. The page numbers help you to find the full text in your copy.</p>
        <p>This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at <a href="https://dnd.wizards.com/resources/systems-reference-document">dnd.wizards.com/resources/systems-reference-document</a>. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode">creativecommons.org/licenses/by/4.0/legalcode</a>. The app shortens and rewrites this material in plain English.</p>
        <p>The fonts have the SIL Open Font License. The text font is Atkinson Hyperlegible, made by the Braille Institute for people who find reading difficult. The title of the opening page uses New Rocker. The PDF is made with pdf-lib and fontkit, which have the MIT License.</p>
        </div></Fold>
      </Panel>
      <Btn look="main" onClick={() => go('')}>Go to all characters</Btn>
    </>
  );
}
