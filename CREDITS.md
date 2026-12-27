# Credits and licences

This is an unofficial aid for personal use. It is not made, approved or sponsored by Wizards of the Coast or Blizzard Entertainment. Warcraft and Azeroth are names that belong to Blizzard Entertainment. The app contains no artwork or logos from either company.

## Rules of this app

- **Player's Handbook and Dungeon Master's Guide (2014).** The names of races, classes and subclasses, the basic numbers and the page numbers follow these books by Wizards of the Coast. All descriptions were written for this app. The app contains no text from the books.

- **Spells.** The facts of 319 spells come from the open rules (SRD 5.1). The names, levels, lists and page numbers of the other 42 follow the Player's Handbook. The summaries were written for this app.
- **The codex.** Every entry is a short summary that was written for this app, with the page number of the book.

## Pictures of this app

All pictures were made for this app as code. The woodcuts of the classes, the subclasses, the races, the backgrounds and the mug are drawn by `scripts/icons`, and the new ones of the simple edition by `scripts/engrave`. The icons of the pixel edition use the same outlines, and `scripts/pixel` gives them pixels and colours. The pixel art of the tavern, the people and the landscape is drawn by `src/tavern/art`. These pictures are not copied from a book, a game or a collection of pictures. The medieval pictures of the manuscript edition are different: some of them are traced from old manuscripts and prints in the public domain. [docs/CREDITS-MEDIEVAL.md](docs/CREDITS-MEDIEVAL.md) names the source of each one. The headings use the font Almendra, and the text uses Atkinson Hyperlegible.

The other parts of this page describe the files of the first app that are still in the repository. Most of them are not used in this app. See [docs/PLAN-5E.md](docs/PLAN-5E.md).

## Rules of the first app

- **Dungeons & Dragonflights.** The classes, races, feats, backgrounds, equipment, companions and new spells for Azeroth come from this fan-made book. The app holds names, numbers and short summaries that were written for the app. Page numbers point to the full text.
- **Manual of Monsters.** The creatures for the Game Master come from this fan-made book, in the same short form.
- **Warcraft Heroes Handbook.** The first version of the app used this fan-made book. A few items and spells from it stay in the app, so that older characters still work.
- **System Reference Document 5.1.** This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of the Coast LLC and available at <https://dnd.wizards.com/resources/systems-reference-document>. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at <https://creativecommons.org/licenses/by/4.0/legalcode>. The app shortens and rewrites much of this material in plain English.
- **5e-database.** The SRD spell data in `data/srd` comes from the [5e-database](https://github.com/5e-bits/5e-database) project, which has the MIT licence. Copyright (c) 2018-2020 Adrian Padua, Christopher Ward.

A few spells in the book's lists are not in the open rules. For these spells, the app has only a one-line or two-line summary and asks the player to check the Player's Handbook.

## Artwork

All icons, borders, emblems and patterns were drawn for this app as code. They are in `src/theme`. All sounds were also made for this app as code. They are in `src/sound`, and no recordings are used. The icons of the classes and of the kinds of creatures are drawn like woodcuts, with cut lines that the code calculates from each shape. The pixel art of the camp was also drawn for this app, and is in `src/ui/camp-art.ts`. Fennimore the owl, Dobb the orc and everything that they say were also made for this app. They are not characters from a game or a book.

## Pictures of the adventure

The pictures of "Let's play a game..." in the manuscript edition were painted with the Scriptorium tool of this project's owner. The pixel edition has drawings of its own, made by `scripts/pixel`. They are new pictures in the manner of manuscripts from about 1300 to 1400.

- The spider, the wolf and the bear follow the lines of animals in Jacob van Maerlant, *Der naturen bloeme* (The Hague, KB, National Library of the Netherlands, KA 16, about 1350): fol. 130r, fol. 58v and 62v, and fol. 71v. The scans are in the public domain and come from [Wikimedia Commons](https://commons.wikimedia.org).
- The crest and the wings of the dragon follow a dragon in the *Belles Heures* (The Metropolitan Museum of Art, CC0).
- The hands were studied from thirteenth-century manuscripts. No picture was copied for them.

## Fonts

The headings of the simple edition use EB Garamond. All fonts have the [SIL Open Font License 1.1](https://openfontlicense.org) and come from the [Fontsource](https://fontsource.org) packages.

| Use | Font |
| --- | --- |
| Text | Atkinson Hyperlegible (Braille Institute) |
| Title of the opening page | New Rocker |
| Druid | Almendra |
| Hunter | Rokkitt |
| Mage | Philosopher |
| Monk | El Messiri |
| Paladin | Cinzel |
| Priest | Cormorant SC |
| Rogue | Grenze |
| Shaman | Skranji |
| Warlock | Metamorphous |
| Warrior | Germania One |
| Death Knight | Grenze Gotisch |
| Demon Hunter | Trade Winds |

## Code

- **[pdf-lib](https://github.com/Hopding/pdf-lib)** and **[fontkit](https://github.com/Hopding/fontkit)** make the PDF files. Both have the MIT License.
- **[React](https://react.dev)** shows the pages. It has the MIT License.
