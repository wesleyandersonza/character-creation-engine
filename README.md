# Azeroth Character Sheets

This is a free, unofficial character sheet app for one-shot games set in Azeroth. It uses the 5th edition rules and two fan-made books, Dungeons & Dragonflights and the Manual of Monsters. It was made as an accessibility aid for personal use, and it is not for sale.

This repository started as a copy of [character-sheet-manager-5e](https://github.com/wesleyandersonza/character-sheet-manager-5e) on 25 December 2026. The two apps are separate, and each one saves its own characters. To move a character, save a file in one app and choose **Open a file** in the other one.

## What the app does

The app opens at a camp in the snow, under the title "Yuletide in Azeroth". Choose the tent of the Game Master (GM) or the tent of the Player Character (PC). Then enter your name and choose **Venture forth**. The character packs the camp and walks away, and the pages of the app open. Choose **Camp** at the top of the page with all characters to go back. The character then returns and builds the camp again.

At the fire you meet Fennimore, an owl who tells the stories, and Dobb, an orc who likes soup. They talk to each other, and between two conversations it is quiet for a while. The conversations go on for as long as you stay at the camp. Choose an open tent again to hear the next line. If you set the app to less movement, the camp stays still.

**For players**

- Make a complete character in a few choices, or follow a guide through every choice.
- Place the starting scores of this one-shot on the six abilities. Every player has the same numbers: 18, 16, 14, 12, 10 and 8. The app suggests a good place for each number, and you can change it.
- Use all 12 classes and 36 subclasses of the player book, from level 1 to level 20.
- Attack, cast spells, take damage, heal and rest with large buttons.
- Save characters on your own device. Share them with a file or a link.
- Export a character sheet as a PDF with boxes that you can type in. You can also print it and write by hand.

**For Game Masters**

- Make NPCs (non-player characters) from a list of ready-made people and creatures, or from an empty page.
- See the kind of a creature at once. Each of the 15 kinds, such as beast, undead or dragon, has its own woodcut. It stands in the list, on the sheet, in the corners of the border and in the PDF.
- Change every number, and add attacks and traits. To choose another kind, press its button, and the picture changes with it.
- Make more copies of one NPC. Each copy has its own hit points.
- Export an NPC as a PDF with one page.

**For everyone**

- The **?** button stays on the screen. Choose it, then choose any number, word or button to read an explanation in plain English. The explanation also shows how the sheet worked out the number.
- **Dice:** the dice roll over a small tray for three seconds and settle for one second. Each damage type has its own dice and leaves its own mark. A critical hit has the largest effect. Read [docs/DICE.md](docs/DICE.md) for every combination.
- **Sounds:** you can hear the dice on the tray, a hit or a miss, a different sound for each damage type, and a very soft page when you change tabs. You can make the sounds softer or turn them off.
- **Look up** is at the top of every page. It is a quick reference with guides for new players, rules, classes, races, conditions, skills, items, spells, backgrounds and feats.
- You never need to drag, hold or type in order to play. Every button is at least 48 pixels wide and high, and you can make the buttons larger in the settings.
- The Undo button takes back your last changes.
- Each class has its own border, shapes, colours and heading font. Each subclass has its own icon and small sign in the border. The icons look like old woodcuts: they have one fill colour and one outline colour, and the shadows are made of cut lines. The app draws each border for the exact size of its box, so the pattern has no gaps.
- The sheets are calm and neutral. Each class has one highlight colour, and it marks the parts that belong together: the border, the lines under the headings, the open tab and the main buttons. The text has enough contrast to read easily, but it is never pure black on white.
- The pages fit phones, tablets and computers. The layout also follows the size of the text, so a tablet with very large text gets the simple layout of a phone.
- The settings change the text size, the contrast, the background, the heading font and the side of the tools.

## How to publish the app

GitHub can host the app free of charge with GitHub Pages. You need to switch this on once.

1. Open the repository on GitHub and choose **Settings**.
2. In the menu, choose **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**. Do not use **Deploy from a branch**, because it publishes the source files and the page stays blank.
4. Open the **Actions** tab, choose **Test and publish**, and then choose **Run workflow**.

After a few minutes, the app is at `https://wesleyandersonza.github.io/character-creation-engine/`. Every later change to the `main` branch is tested and then published.

### How a new version reaches the browser

The browser keeps a copy of the app, so that it also works without an internet connection. The copy opens only when there is no connection, or when the network does not answer within five seconds. In all other cases, the app asks for the newest version first. A page that stays open for a long time loads the new version when you come back to it or go to another page of the app. Your characters are saved separately, so a new version does not change them. The code is in `src/sw.js` and `src/app/update.ts`.

## Where characters are saved

The app saves your name and your characters in the browser, on the device. It does not send them anywhere. If you clear the browser data, the characters are lost, so the app reminds you to save a backup file.

## How to run the app on your own computer

You need [Node.js](https://nodejs.org) 22 or later.

```bash
npm install
```

```bash
npm run dev
```

These commands check the app:

| Command | What it does |
| --- | --- |
| `npm test` | Tests the rules, the saving of characters, the quick reference, the PDF files, the icons, the borders and the colour contrast of every style |
| `npm run e2e` | Tests the app in a browser, in the sizes of a phone, a tablet and a computer, with accessibility checks. Run `npx playwright install chromium` once before the first test |
| `npm run build` | Makes the finished app in the `dist` folder |
| `npm run build:single` | Makes one HTML file in the `dist-single` folder that you can open without a server |
| `npm run data` | Builds the spell data again from the files in the `data` folder |

## How to change the opening page

The season and the words of the opening page are at the top of `src/ui/camp-art.ts`. Set `SEASON` to `'summer'` to get green grass and flowers in place of snow, the decorated tree and the presents. Change `OPENING` to use another title. The lines of the two characters are in the same file: `TALK` has their conversations, `WAITING` has what they say about a person who has not chosen a tent yet, and `LINES` has what each one says at an open tent.

## How to change the starting scores

The Game Master of this one-shot gives every player the numbers 18, 16, 14, 12, 10 and 8. They are in `src/rules/character.ts`, under `PRESET`. For another game, change the numbers there and write them from the highest to the lowest. All texts, the guide and the automatic characters then use the new numbers.

A character that was saved with other numbers keeps them. Its sheet shows a short message with two buttons: one changes the character to the new numbers, and the other one keeps the old ones.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/rules` | The classes, races, spells and other rules, and the code that works out the numbers |
| `src/sound` | The sounds, which are calculated in code. There are no sound files |
| `src/theme` | The colours, icons and borders |
| `src/pdf` | The code that makes the PDF files. The browser loads it only when somebody asks for a PDF |
| `src/screens` | The pages of the app |
| `src/ui` | The shared buttons, the **?** explanations and the pixel art of the camp |
| `docs` | Notes about unclear parts of the two books |

Read [docs/HANDBOOK-NOTES.md](docs/HANDBOOK-NOTES.md) to see how the app handles places where a book disagrees with itself. Read [CREDITS.md](CREDITS.md) for the sources and licences.
