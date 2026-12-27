# Character Creation Engine

This is a free, unofficial app for players of 5th edition games. It makes characters and keeps them together, in a tavern with one floor for each campaign. It is for personal use, and it is not for sale.

**The app is under construction.** Characters of all levels are complete, with spells and feats. Read [docs/PLAN-5E.md](docs/PLAN-5E.md) for the plan, and for a comparison with the first app.

The repository started as a copy of [character-sheet-manager-5e](https://github.com/wesleyandersonza/character-sheet-manager-5e), an app for games in Azeroth. The two apps are separate, and each one saves its own characters. This app cannot open the characters of the first app, because the rules are different.

## Three editions

One project makes three editions of the app. They share the rules, the saved characters, the files, the PDF and the questions. A correction in a shared part reaches all of them.

The main page (`/`, in `src/editions/home`) shows a frame for each edition, and the player chooses one.

| Edition | Address | What it is | State |
| --- | --- | --- | --- |
| Simple | `/simple/` | Plain pages in black, white and light grey, with woodcut icons. It makes a sheet quickly and sends it to the Game Master | Ready, with all icons in the new style |
| Pixel | `/pixel/` | The tavern, with animations | Ready, with pixel art for all scenes and icons |
| Manuscript | `/manuscript/` | The same tavern, painted like a medieval manuscript | Ready. [docs/CREDITS-MEDIEVAL.md](docs/CREDITS-MEDIEVAL.md) names the source of each picture |

All editions save in the same place, so a character from one edition also opens in the others, in the same browser. Each edition has its own folder in `src/editions`. The differences for the shared parts are in `src/tavern/edition.ts`.

## What the pixel edition does now

- **The door** opens the tavern.
- **The barkeep** makes a new character with you, in one of three ways:
  - **Let’s play a game...** asks nine simple questions about how the player likes to play. The barkeep rolls crystal dice, and the crystal opens into a valley that has lost its colours. Every answer is an object in the picture, and it brings a colour back that fits the player: red for strength, blue for magic, green for the wild, gold for faith, or violet for shadows. At the end, the player chooses between the four classes that fit best.
  - **Let me tell you a story...** guides you through every step. You choose the race, the class, the ability scores, the background and the equipment.
  - **Take a guess...** builds a character from a few hints.
- **The tavern is one picture.** You press the things in it. Hanging signs in the style of the decor show the way to other places. When you point at a person or a thing, light appears behind it, together with its name. On a phone you move the picture with your finger or with two arrow buttons. On the first visit, a gold arrow shows the way.
- **The long table** has a chair for each character. Backup characters stand at the bar. Choose a character to open the sheet, to send it to your Game Master, or to change, copy, save, move or remove the character.
- **The two staircases** go up and down. Each campaign has its own floor, with its own barkeep. You can make as many campaigns and characters as you like. Characters without a campaign sit on the ground floor.
- **The cellar** has the wall of fallen heroes and the wall of legends. When the story of a character has ended, the player chooses the ending and writes a few words, and a frame with a portrait hangs on the wall. The character can always come back. The plan of all floors hangs here too.
- **The notice board** has the story of the campaign, five kinds of decor as drawings on blue paper, ten barkeepers, and campaign files. Every note hangs on a nail.
- **The character sheet** has three looks. “Traditional” is like the sheet on paper. “RPG” shows the character in a window, with tabs. “Combat” counts actions, movement, hit points, conditions, spell slots, and powers with a limit such as Rage. The player still rolls the dice.
- **The bookcase** has the crystal ball with the codex, the guest book with a list of all characters, the hourglass for Undo, and the clockwork for the settings.
- **The codex** has the races, classes, backgrounds, feats, spells, equipment and rules that a player needs, as short summaries with page numbers. **Ponder** answers questions in everyday words. It works on the device, without the internet.
- **The character sheet** works out every number. Choose **Inspect** and then a number to see where it comes from. **Level up** shows what the next level brings. If the group uses the optional rule, a character can also take a level in a new class. The switch is in the settings and on the “Level up” page.
- **Share with GM** makes a PDF that people can write in. A phone can give it directly to WhatsApp. On a computer, the app saves the PDF and opens WhatsApp with a message, and you attach the file yourself.
- **The flags at the top right** lead to the main page (**Home**), the room (**Tavern**) and the **Codex**. **Inspect** explains anything with a dotted outline. Outside the room, there are also flags for **Undo** and **Settings**. One HTML file has no main page, so it has no flag for Home.

## Campaign files for Game Masters

A Game Master can send a simple text file. The player opens it at the top of the stairs, or on the notice board of a floor. The app builds or changes the floor, and shows a decor that fits the story.

```text
Name: Salt and Storm
Game Master: Thandi
Starting level: 3
Decor: harbour
Story: The ship sails at dawn...
```

The decor can be `tavern`, `castle`, `forest`, `harbour` or `crypt`. Without this line, the app looks for words in the story, such as “pirate” or “king”. The same names also work in a JSON file: `{"campaign": {"name": "...", "gm": "...", "level": 3, "decor": "harbour", "story": "..."}}`.

## What the PDF carries

The PDF has a hidden part with the complete character, under the name `CharacterCreationEngine` in the catalogue of the file. It is JSON with `format`, `look` (`seed`, `race` and `class`, which decide how the character is drawn) and `file` (the character in the form of a character file). `src/tavern/pdf.ts` writes and reads it. A later app for Game Masters can use the same part to bring the character to the table. Some programs remove the hidden part when they save a PDF.

## Where characters are saved

The app saves your characters in the browser, on the device. It does not send them anywhere. If you clear the browser data, the characters are lost. To keep them safe, open **Settings** and choose **Save everything as a file**.

## How to publish the app

GitHub tests every change to the `main` branch and then publishes it at `https://wesleyandersonza.github.io/character-creation-engine/`. The steps are in `.github/workflows/site.yml`.

The browser keeps a copy of the app, so that it also works without an internet connection. The app always asks for the newest version first. The code is in `src/sw.js` and `src/app/update.ts`.

## How to run the app on your own computer

You need [Node.js](https://nodejs.org) 22 or later.

```bash
npm install
```

```bash
npm run dev
```

These commands check and build the app:

| Command | What it does |
| --- | --- |
| `npm test` | Tests the 5th edition basics, the saving of characters, and the parts of the first app that are still in the repository |
| `npm run e2e` | Tests the app in a browser, in the sizes of a phone, a tablet and a computer, with accessibility checks. Run `npx playwright install chromium` once before the first test |
| `npm run build` | Makes the main page in the `dist` folder, the pixel edition in `dist/pixel` and the simple edition in `dist/simple` |
| `npm run build:single` | Makes one HTML file for each of these two editions in the `dist-single` folder. You can open them without a server |
| `npm run dev:simple` | Starts the simple edition while you work on it |
| `npm run build:manuscript` | Makes only the manuscript edition in `dist/manuscript`. `npx vite build --mode manuscript-single` makes one HTML file of it |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/editions` | The three editions: how each one starts, its icons, and the pages of the simple edition |
| `src/tavern` | The shared parts and the pages of the tavern: the pages, the 5th edition basics, the saving and the colours |
| `src/tavern/rules` | The rules: races, classes, levels, feats, spells, backgrounds and equipment. `howto.ts` has the rules for playing, and `work.ts` works out the numbers |
| `src/tavern/game` | The game of questions. `quiz.ts` has the questions, the answers and their points, and `play.ts` turns them into scenes. `things.ts` and `world.ts` name the objects, places and creatures. `intent.ts`, `ways.ts` and `end.ts` belong to an earlier version of the game that no page uses any more |
| `src/tavern/game/colours.ts` | The five colour themes that the answers bring into the pictures of the pixel and the manuscript edition, the classes that belong to each of them, and their strength after every answer |
| `src/tavern/keepers.ts` | How the ten barkeepers talk, ask and chat |
| `src/tavern/rules/dice.ts` | The dice of all spells and abilities: what to roll, how it grows, and what a save changes. The codex, the sheets, the fight page and the PDF all use it. The numbers of a character are filled in |
| `src/tavern/rules/multi.ts` | The optional rule for more than one class |
| `src/tavern/codex.ts` | The entries of the codex, and the search |
| `data/phb-spells.txt`, `data/phb-pages.json` | Our own summaries and page numbers for the spells. `node scripts/build-tavern-spells.mjs` makes `spells.json` from them |
| `src/tavern/art` | The pictures. The code draws the pixel art of the tavern. The pictures of the adventure belong to the editions, and `pages.ts` loads them. `pages` has the painted ones of the manuscript edition. `pages.ts` also makes the grey versions, and `tale.ts` puts the scenes together |
| `scripts/pixel` | Makes the pixel art of the questions and the icons. `scenes.py` paints the questions: run `python scripts/pixel/scenes.py` for everything, or add for example `places`, `cast`, `props` or `thing-book`. `places.py` has the 24 places, `brush.py` the tools for painting them, and `medal.py` the medal and the golden door. The folder `flat` has the traveller, the creatures and the objects. They are flat pixel art, drawn with the same tool as the barkeepers (`src/tavern/art/flat.ts`): every shadow and every light is a form that somebody has planned. All of these are drawings of their own, and none of them comes from the medieval edition. `hand.py`, `make.py`, `cast.py` and `props.py` made older pictures and are not used any more. `icons.py` gives the forms of `scripts/engrave` flat colours: run `python scripts/pixel/icons.py`, or add names. The results are in `src/editions/pixel/pages` and `src/editions/pixel/icons` |
| `scripts/art` | Paints the pictures of the adventure with the [Scriptorium](https://github.com/wesleyandersonza/medieval-manuscript-artwork-tool) tool. Set `SCRIPTORIUM` to its `scriptorium/scripts` folder, and run `python scripts/art/make.py all`, or for example `python scripts/art/make.py places road` |
| `src/editions/*/stage.ts` | Everything that an edition draws: the street, the room, the cellar, the bar, the board, the signs and the flags. The pixel edition and the manuscript edition offer the same functions, and the pages use them under the name `#stage` |
| `scripts/manuscript` | Brings the pictures of the Scriptorium tool into the manuscript edition. First make the complete set with `examples/art_pack.py` of that tool. Then set `SCRIPTORIUM` to its `scriptorium/scripts` folder, and run `python scripts/manuscript/make.py` with the folder of the set. It also writes the list of sources from `credits.md` into `docs/CREDITS-MEDIEVAL.md`. `table.py` makes the traced table as long as a table for all guests. After a build, `node scripts/manuscript/front.mjs` takes the picture of the street for the main page |
| `src/tavern/icons` | The first woodcuts of the classes, subclasses, races and backgrounds. No edition uses them now. `scripts/icons` draws them: run `python3 scripts/icons/make.py` with Pillow and numpy |
| `scripts/engrave` | The new woodcut tool. It draws the icons of the simple edition as vector files: run `python scripts/engrave/make.py`, or add names such as `wizard sub-moon`, with numpy, scipy, opencv and scikit-image |
| `src/ui/controls.tsx`, `src/ui/explain.tsx` | The shared buttons and boxes, and the explanations of **Inspect** |
| `src/app` | The addresses of the pages, the room on the screen and the updates |
| `docs/PLAN-5E.md` | The comparison, the plan, and the list of files from the first app that no page uses any more |

Read [CREDITS.md](CREDITS.md) for the sources and licences.
