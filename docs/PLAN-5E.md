# Plan: from the Azeroth app to a 5th edition character app

This page compares the first app with the new one. It shows which functions stay, which ones change, and what still has to be built. The rules follow the *Player's Handbook* (PHB) and the *Dungeon Master's Guide* (DMG), both from 2014.

The app is for players only. It makes characters, keeps them together and shows their sheets. It also counts actions, spell slots, powers and hit points for one character in a fight. It does not roll dice, it knows nothing about the enemies, and it has no tools for the Game Master.

## 1. Which functions stay

| Function of the first app | Decision | Reason or change |
| --- | --- | --- |
| Saving in the browser, without an account | **Keep** | Campaigns are new. Each character and each campaign is saved in its own place. |
| Undo | **Keep** | It now also covers campaigns and removed characters. |
| Backup file, and opening a file | **Keep** | The file also holds the campaigns. |
| Copy, rename and remove a character | **Keep** | They are in the close view of each character. |
| The "?" button with explanations | **Keep** | It has a new list of words for 5th edition. |
| Text size, button size, side of the tools, contrast, less movement | **Keep** | The new background is light parchment. |
| Newest version first, and use without a connection | **Keep** | Nothing changes. |
| Automatic character | **Keep and change** | It becomes "Take a guess...", with a few hints from the player. |
| Guide through every choice | **Keep and change** | It becomes "Let me tell you a story...". The order follows chapter 1 of the PHB. |
| The code that works out the numbers of a sheet | **Keep and change** | Most of it already follows 5th edition. Section 2 shows what is missing. |
| Character sheet as a PDF, and printing | **Keep and change** | The layout can stay. It needs the new classes and the new look. |
| Share with a link | **Keep, later** | The code works. It needs the new form of a character. |
| Level up | **Keep and change** | It needs multiclassing and feats as optional rules. |
| Look up (quick reference) | **Keep and change** | It becomes the codex in the crystal ball. |
| Attack, damage, healing, rests and conditions | **Built new** | The first plan left them out. The page “Combat” now counts them for one character, but the app rolls no dice. |
| Animated dice and sounds | **Leave out** | The same reason. |
| NPCs, creatures and the role of the Game Master | **Leave out** | This app is only for players. |
| The races, classes, backgrounds and spells of Azeroth | **Leave out** | The 5th edition rules replace them. |
| The camp in the snow, and the borders and icons of the classes | **Leave out** | The tavern and the new icons replace them. |

"Leave out" means that no page uses the function any more. The files are still in the repository. Section 6 lists them.

## 2. What 5th edition needs

| Part | What the first app has | What 5th edition needs | Work |
| --- | --- | --- | --- |
| Races | 16 races of Azeroth | 9 races with 9 subraces that have their own traits, and the variant human (PHB 17 to 43) | New data. The form of the data can stay. |
| Classes | 12 classes of Azeroth, of which five share a name with a 5th edition class: druid, monk, paladin, rogue and warlock | 12 classes, levels 1 to 20 (PHB 45 to 119) | New data for all 12. The classes with the same name have different features. |
| Subclasses | 36 | 40, chosen at level 1, 2 or 3 | New data |
| Ability scores | One fixed set of numbers from the Game Master | Three ways: standard numbers (15, 14, 13, 12, 10, 8), 27 points, or dice (PHB 12 and 13) | New step |
| Backgrounds | 20 backgrounds of Azeroth | 13 backgrounds with variants, and rules to make your own (PHB 125 to 141) | New data |
| Personality | One text field for the story | Alignment, traits, ideals, bonds and flaws (PHB 121 to 124) | New fields |
| Equipment | A starting kit for each class | Choices for each class and background, or gold to buy equipment (PHB 143 to 161) | New step. Many weapons and armours can stay. |
| Spells | 319 spells from the open rules, plus spells of Azeroth | 361 spells and 8 class lists (PHB 207 to 289) | Add 42 spells and all class lists |
| Magic of classes | Full, half and pact magic | The same, and also one third for the Eldritch Knight and the Arcane Trickster | Small change to the code |
| Feats | 32 feats of Azeroth | 42 feats, as an optional rule (PHB 165 to 170) | New data |
| More than one class | The form of the data allows it | Requirements, proficiencies and shared spell slots (PHB 163 to 165) | Code and tests |
| Start above level 1 | A level from 1 to 20 | Extra gold and objects by level (DMG 38) | Small table |
| Options of the DMG | None | Death Domain (DMG 96), Oathbreaker (DMG 97), and the eladrin as an example of a subrace (DMG 286) | Optional. The app should show them only when the Game Master allows them. |

The number of spells comes from a comparison: the PHB has 42 spells that are not in the open rules (SRD 5.1).

### Texts

The repository is public. The app therefore uses names, numbers, tables, page numbers and short summaries that were written for it. It never copies sentences from the two books. The books are not in the repository.

## 3. The new pages

```mermaid
flowchart TD
  Street["Street: the front of the tavern"] -->|door| Floor["A floor of the tavern"]
  Floor -->|stairs up| Up["The next floor, or a new campaign"]
  Floor -->|stairs down| Down["The floor below, or the cellar with the two walls and the plan of all floors"]
  Floor -->|barkeep| Bar["At the bar: three ways"]
  Floor -->|notice board| Board["Story, decor, barkeep and files"]
  Floor -->|crystal ball| Codex["The codex, with Ponder"]
  Floor -->|guest book| Book["List of all characters"]
  Bar --> Finish["Who are you? Name, class, campaign"]
  Finish --> Arrive["The new character stands at the bar"]
  Arrive -->|rest| Floor
  Arrive -->|adventure| Sheet["Character sheet"]
  Floor -->|character| Close["Close view"]
  Close -->|adventure| Sheet
  Close -->|share| GM["PDF for the Game Master"]
  Sheet -->|share| GM
  Sheet -->|level up| Up2["The next level"]
```

| Page | Address after `#/` | Works now | Still missing |
| --- | --- | --- | --- |
| Street | (empty) | The tavern in the evening. The door opens, and the view goes inside | |
| Floor | `floor/ground`, `floor/<campaign>` | One picture with everything to press: two staircases, barkeep, door, notice board, bookcase, 13 chairs and 4 places at the bar for backup characters | More characters than that are only in the guest book |
| Notice board | `floor/<campaign>/board/<part>` | Story, Game Master, level of new characters, five kinds of decor, ten barkeepers, campaign files | |
| Guest book | `floor/<campaign>/book` | All characters on all floors | |
| New floor | `floor/<campaign>/new` | A new campaign by name, or from the file of a Game Master | |
| Cellar | `cellar`, `cellar/<wall>`, `cellar/hero/<character>` | The wall of fallen heroes and the wall of legends, with ten frames each in the picture and a list of all | |
| Plan of all floors | `stairs` | A picture of each floor | |
| At the bar | `floor/<campaign>/bar` | The three ways, and going on with an unfinished character | |
| Let's play a game | `new/game/1` to `new/game/result` | Nine questions about how the player likes to play. The first five give points to the classes, the sixth shows the four best classes, and the last three find the race, the background and the subclass. Every answer is an object in the picture | |
| Let me tell you a story | `new/story/race` | A plain page with every choice, for all levels, with spells and feats | |
| Take a guess | `new/guess/wishes` | A complete character that fits the hints, from level 1 to 20 | |
| Who are you? | `new/<way>/finish` | Name, race, class, level, subclass, campaign and role | |
| New character at the bar | `floor/<campaign>/arrive/<character>` | Rest or adventure | |
| Close view | `floor/<campaign>/hero/<character>` | Things on the table: a map (adventure), a letter (share), a pen (manage), a frame (the story has ended) and a mug (stay) | |
| Sheet: RPG | `sheet/<character>/<part>` | The character in a window, and five tabs. The settings remember the look | |
| Sheet: combat | `sheet/<character>/combat/<part>` | Round, action, bonus action, reaction, movement, attacks, spells with slots, powers with a limit, conditions, death saves and rests | The effects of a spell or a power are only explained |
| Change choices | `edit/<character>/<step>` | The same steps for a character that already exists | |
| Level up | `up/<character>` | What the next level brings, and the new choices | |
| Character sheet | `sheet/<character>/<part>` | All numbers, features, spells, equipment, personality and notes | |
| Codex | `codex/<subject>/<entry>`, `codex/ponder/<question>` | Races, classes, backgrounds, feats, 361 spells, equipment and the rules for playing | The gods, the planes and the animals of the appendices |

Three decisions about campaigns:

- The ground floor is for characters without a campaign, so nobody has to make a campaign first.
- A character belongs to one campaign at a time, as a main character or as a backup character. A copy can join another campaign.
- When a floor closes, its characters move to the ground floor. They are never removed with the campaign.

## 4. How the app handles unclear rules

| Topic | What the app does |
| --- | --- |
| A background gives a skill or tool that the character already has | The player chooses another one, as the PHB says on page 125 |
| Characters above level 1 | Hit points use the average of the Hit Die. The extra gold and objects of the DMG are missing |
| The barkeep fills open choices | It uses the standard numbers and a background that fits the class. It never changes a choice of the player |
| Starting gold | The player takes the average or rolls. Class and background equipment is then left out, as the PHB says on page 143 |
| Effects that depend on the situation, such as rage or Sneak Attack | The sheet explains them, but does not add them to the numbers |
| More than one class | The rule is off until the player turns it on. The first class keeps its own level, and the other classes stand beside it with theirs (PHB 163 to 165). The app checks the scores of 13 when a new class is added, but it does not take a class away when a score becomes lower later |
| The same feature from two classes | Unarmoured Defence counts only once. Extra Attack and Channel Divinity are listed for each class, and the codex explains that they do not add up |
| Your own background | The player chooses two skills, and two tools or languages. The feature and the equipment are agreed with the Game Master |

## 5. The order of the next stages

1. **Rules for level 1: ready.**
2. **Spells: ready.** 361 spells, the 8 class lists, and the step for choosing spells.
3. **Levels 2 to 20: ready.** Features, subclasses, ability score improvements, feats, the variant human, level up and more than one class. The school limits of the Eldritch Knight and the Arcane Trickster are only explained. The options of the DMG are missing.
4. **The complete game: ready.** The barkeep asks nine simple questions about the play style, such as “How much magic do you want to use?”. The wording, the order, the places and the subclasses on offer change from game to game. The barkeep also remembers the suggested subclass until the level at which the class chooses one.
5. **Sheet, PDF and sharing: ready.** Printing works from the PDF. Links are missing.
6. **Style:** the tavern, five kinds of decor, ten barkeepers and the codex are ready. There is an icon for every class, subclass, race and background: a woodcut in the simple edition, and pixel art in colour in the pixel edition. The equipment has small pictures in the style of each edition. The adventure has pixel art of its own in the pixel edition, in the style of the tavern, and paintings in the manner of a medieval manuscript in the manuscript edition: 24 places, 12 creatures, 34 things, and 23 gold things. The ten barkeepers are pixel art in the bar and in the adventure. They breathe, blink, look around and speak, and each has one habit of their own.
7. **Three editions:** the shared parts are separate from the art now. The main page shows a frame for each of them. Version 1 (simple) is ready, with 76 new woodcuts. Version 2 (pixel) is ready, with pixel art for the scenes of the game and for all icons. Version 3 (manuscript) is ready. It has the same pages and functions as Version 2, with pictures from the Scriptorium tool, and most of these are traced from real manuscripts: the street with the tavern, five rooms, ten barkeepers, twelve characters, the cellar, the codex, the notice board, the walk, the equipment and 76 icons. The picture of a character follows the class. The race has a portrait of its own on the sheet, and it changes the height. The colours of the answers are ready: in the game of Versions 2 and 3, every answer brings colour into the grey scene, in a theme that follows the path of the player. Red is for the barbarian and the fighter, blue for the wizard, the sorcerer and the bard, green for the druid and the ranger, gold for the cleric, the paladin and the monk, and violet for the warlock and the rogue. The points in `quiz.ts` decide the theme, the chosen class confirms it, and the colour grows stronger with every answer.
7. **The two walls: ready.** The wall of fallen heroes and the wall of legends hang in the cellar.
8. **An app for Game Masters:** it opens the PDF or the file of a player and brings the character to the table, with race, class, clothes and face. The PDF already carries everything that it needs. The README describes the form.

## 6. Files that no page uses any more

These files stay until the owner of the project decides about them.

| Files | What they are | Suggestion |
| --- | --- | --- |
| `src/rules/skills.ts` and `equipment.ts` | Skills, weapons and armour | The new app uses them |
| `src/rules/engine.ts`, `types.ts`, `helpers.ts`, `todo.ts`, `quick.ts` and `spells/`, with `data/srd` | Rules that also fit 5th edition | Use them in stages 2 and 3 |
| `src/pdf`, `src/screens/Share.tsx`, `src/screens/ImportLink.tsx`, `src/screens/Pdf.tsx` | PDF and links | Use them in stage 5 |
| `src/theme/woodcut.ts`, `src/theme/draw.ts`, `src/ui/pixel.ts` | Tools for drawing | Use them in stage 6 |
| `src/App.tsx`, the other files in `src/screens`, `src/app/store.ts`, `src/app/files.ts`, `src/ui/kit.tsx`, `src/ui/frame.tsx`, `src/fonts.css` | The pages of the first app | Remove them after stage 5 |
| `src/dice`, `src/sound`, `src/ui/camp.tsx`, `src/ui/camp-art.ts`, the rest of `src/theme` and `docs/DICE.md` | Dice, sounds, camp and old style | Remove them |
| `src/rules/classes`, `races.ts`, `backgrounds.ts`, `feats.ts`, `monsters.json`, `creatures.ts`, `companions.ts`, `kinds.ts` and `docs/HANDBOOK-NOTES.md` | Content of Azeroth | Remove them when the new data is ready |
| `e2e/parked` | Browser tests of the first app. They cannot run, because its pages are not connected any more | Use the tests for PDF and sharing again in stage 5 |

All of these files are also in the first app, [character-sheet-manager-5e](https://github.com/wesleyandersonza/character-sheet-manager-5e).
