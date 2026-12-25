# Character Creation Engine

This is a free, unofficial app for players of 5th edition games. It makes characters and keeps them together, in a tavern with one floor for each campaign. It is for personal use, and it is not for sale.

**The app is under construction.** The pages and the saving of characters work. Characters of level 1 are complete, except for their spells. Spells, higher levels and feats come next. Read [docs/PLAN-5E.md](docs/PLAN-5E.md) for the plan, and for a comparison with the first app.

The repository started as a copy of [character-sheet-manager-5e](https://github.com/wesleyandersonza/character-sheet-manager-5e), an app for games in Azeroth. The two apps are separate, and each one saves its own characters. This app cannot open the characters of the first app, because the rules are different.

## What the app does now

- **The door** opens the tavern.
- **The barkeep** makes a new character with you, in one of three ways:
  - **Let’s play a game...** asks questions about a small adventure and suggests a class. There are three sample questions now.
  - **Let me tell you a story...** guides you through every step. You choose the race, the class, the ability scores, the background and the equipment.
  - **Take a guess...** builds a character from a few hints.
- **The long table** has a chair for each character. Choose a character to open the sheet, or to change, copy, save, move or remove the character.
- **The staircase** goes to your campaigns. You can make as many campaigns and characters as you like. A character can be the main character or a backup character in a campaign. Characters without a campaign sit on the ground floor.
- **Undo** takes back your last changes.
- **The character sheet** works out every number: Armour Class, hit points, skills, saving throws, attacks and more. Choose **?** and then a number to see where it comes from. If a choice is still open, the sheet shows it, and the barkeep can choose for you.
- **The pictures** show the tavern as pixel art. You can choose the door, the barkeep, the staircase and every character in the picture, or use the buttons below it. The race, the class and a few details of each character change how the character looks. Without movement, each picture stays still.
- **The ? button** explains any word with a dotted outline.
- The settings change the text size, the size of the buttons, the side of the **?** button, the contrast, the background and the movement.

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
| `npm run build` | Makes the finished app in the `dist` folder |
| `npm run build:single` | Makes one HTML file in the `dist-single` folder that you can open without a server |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/tavern` | The new app: the pages, the 5th edition basics, the saving and the colours |
| `src/tavern/rules` | The rules for level 1: races, classes, backgrounds and equipment. `work.ts` works out the numbers |
| `src/tavern/art` | The pixel art. The code draws every picture, so there are no picture files |
| `src/tavern/icons` | The woodcuts of the classes and races. `scripts/icons` draws them: run `python3 scripts/icons/make.py` with Pillow and numpy |
| `src/ui/controls.tsx`, `src/ui/explain.tsx` | The shared buttons and boxes, and the **?** explanations |
| `src/app` | The addresses of the pages, the room on the screen and the updates |
| `docs/PLAN-5E.md` | The comparison, the plan, and the list of files from the first app that no page uses any more |

Read [CREDITS.md](CREDITS.md) for the sources and licences.
