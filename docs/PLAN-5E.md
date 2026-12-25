# Plan: from the Azeroth app to a 5th edition character app

This page compares the first app with the new one. It shows which functions stay, which ones change, and what still has to be built. The rules follow the *Player's Handbook* (PHB) and the *Dungeon Master's Guide* (DMG), both from 2014.

The app is for players only. It makes characters, keeps them together and shows their sheets. It does not play the game: there are no dice, no fights and no tools for the Game Master.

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
| Look up (quick reference) | **Later** | Only the parts that help while somebody makes a character. |
| Attack, damage, healing, rests and conditions | **Leave out** | They belong to playing, and this app is for making and keeping characters. |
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
  Street["Street: the front of the tavern"] -->|door| Floor["A floor with the long table"]
  Floor -->|staircase| Stairs["Staircase: one floor for each campaign"]
  Stairs --> Floor
  Floor -->|barkeep| Bar["At the bar: three ways"]
  Bar --> Game["Let's play a game..."]
  Bar --> Story["Let me tell you a story..."]
  Bar --> Guess["Take a guess..."]
  Game --> Finish["Who are you? Name, class, campaign"]
  Story --> Finish
  Guess --> Finish
  Finish --> Arrive["The new character stands at the bar"]
  Arrive -->|rest| Floor
  Arrive -->|adventure| Sheet["Character sheet"]
  Floor -->|character| Close["Close view, and managing"]
  Close -->|adventure| Sheet
  Sheet -->|tavern| Floor
```

| Page | Address after `#/` | Works now | Still missing |
| --- | --- | --- | --- |
| Street | (empty) | The tavern in the evening. The door opens, and the view goes inside | |
| Floor | `floor/ground`, `floor/<campaign>` | The room with 13 chairs at the long table and 5 for backup characters, the barkeep, the stairs and the door | More than 18 characters are in the list below the picture, but not in the picture |
| Staircase | `stairs` | Start, rename and close campaigns. Each floor shows its table | |
| At the bar | `floor/<campaign>/bar` | The three ways, and going on with an unfinished character | |
| Let's play a game | `new/game/1` | Questions, replies and a suggestion for the class | Three sample questions stand for the complete adventure. A suggestion for the subclass is missing. |
| Let me tell you a story | `new/story/race` | Race, class, level, subclass, ability scores, background, personality, alignment and equipment | Spells |
| Take a guess | `new/guess/wishes` | A complete character of level 1 that fits the hints | Spells |
| Who are you? | `new/<way>/finish` | Name, race, class, level, subclass, campaign and role. The character stands at the bar and changes with every choice | |
| New character at the bar | `floor/<campaign>/arrive/<character>` | Rest, and walk to a chair, or adventure, and leave through the door | |
| Close view | `floor/<campaign>/hero/<character>` | Change, move, copy, save and remove | |
| Change choices | `edit/<character>/<step>` | The same steps for a character that already exists | Spells |
| Character sheet | `sheet/<character>/<part>` | The character walks through the world. All numbers of level 1, features, equipment, coins, personality and notes | Spells, and the features of higher levels |

Three decisions about campaigns:

- The ground floor is for characters without a campaign, so nobody has to make a campaign first.
- A character belongs to one campaign at a time, as a main character or as a backup character. A copy can join another campaign.
- When a floor closes, its characters move to the ground floor. They are never removed with the campaign.

## 4. How the app handles unclear rules

| Topic | What the app does |
| --- | --- |
| A background gives a skill or tool that the character already has | The player chooses another one, as the PHB says on page 125 |
| Characters above level 1 | Hit points use the average of the Hit Die. The features of higher levels are still missing, and the sheet says so |
| The barkeep fills open choices | It uses the standard numbers and a background that fits the class. It never changes a choice of the player |
| Starting gold | The player takes the average or rolls. Class and background equipment is then left out, as the PHB says on page 143 |
| Effects that depend on the situation, such as rage or Sneak Attack | The sheet explains them, but does not add them to the numbers |
| Your own background | The player chooses two skills, and two tools or languages. The feature and the equipment are agreed with the Game Master |

## 5. The order of the next stages

1. **Rules for level 1: ready.** Races, classes, ability scores, backgrounds and starting equipment, with the numbers of the sheet. The variant human waits for stage 3, because it needs a feat.
2. **Spells:** the 42 missing spells, the 8 class lists and the step for choosing spells.
3. **Levels 2 to 20:** features, subclasses, ability score improvements, feats, multiclassing and level up.
4. **The complete game:** scenes, choices and replies that lead to a class and a subclass.
5. **Sheet, PDF and sharing.**
6. **Style:** the woodcuts of the classes and races, the tavern in pixel art, the scenes and the walking picture are ready. Woodcuts for the 40 subclasses, the backgrounds and the equipment are still missing, and also a picture for each scene of the game.
7. **Much later:** the wall of fallen heroes and the wall of legends.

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
