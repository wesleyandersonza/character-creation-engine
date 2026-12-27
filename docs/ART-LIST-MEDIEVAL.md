# Pictures for the medieval version

This is the list of pictures for Version 3, the medieval version of the app. **All of them are ready and in the app.** To change one, use the same file name in the Scriptorium tool, and run `scripts/manuscript/make.py` again.

## What could still be better

Most of the pictures are traced from real pages now, and also the 75 icons of the classes, races, subclasses and backgrounds. [CREDITS-MEDIEVAL.md](CREDITS-MEDIEVAL.md) names the page of each one. These pictures are still new drawings, because the tool has no traced page for them yet:

- **In the tavern:** the notice board, the bookcase, the ring of candles on the ceiling, the clockwork, the crystal ball, the bowl of dice and the chair.
- **In the other rooms and outside:** the ship's wheel, the cobweb, the birch, the windmill, the signpost and the sleeping cat.
- **Equipment:** the armour, the leather armour, the quiver, the spear, the cloak, the potion, the spell book, the rope, the backpack and the bag of coins.
- **On the table and on the notice board:** the map, the feather pen with ink, the open scroll, and the open helmet.

The twelve characters have one view each. A view from the side for walking and a view for sitting would make the scenes more lively.

## How to use this list

**Priority**

- **A:** the player sees it all the time. Please make these first.
- **B:** the player sees it often.
- **C:** it is a detail, or a painted version already exists and only needs an improvement.

**File rules**

| Kind | Size of the file | Background |
|---|---|---|
| Scene or room | 3200 x 1600 pixels (twice as wide as high) | Painted to all four edges |
| Large object (furniture, tree, building) | 1600 pixels on the longest side | Transparent |
| Small object | 800 x 800 pixels | Transparent |
| Person, full figure | 1600 pixels high | Transparent |
| Portrait | 1200 x 1200 pixels | Plain or patterned |
| Icon | 512 x 512 pixels | Transparent |

- Save every picture as PNG, with the file name from the list.
- Light comes from the top left, so that all pictures fit together.
- Show objects straight from the front, or slightly from above. Do not paint a shadow on the ground, because the app adds it.
- Leave a small empty margin around objects. Nothing should touch the edge.
- Paint one object in one file. The app puts them together.
- Do not paint words or letters into a picture. The app writes them, so that they stay readable.

**Before you trace a real page**

- Check the licence of that exact file. The original is old enough to be free, but some libraries set their own terms for the photograph. Choose files marked "public domain" or "CC0".
- Write down the library, the shelfmark (the library's number for the book), the page and the licence. The project needs them for `CREDITS.md`.

## 1. The tavern room

These pieces build the main room. They are the most important part of the whole list.

| Priority | Picture | File name | Notes |
|---|---|---|---|
| A | Empty tavern room | `room-tavern` | Scene. Wooden beams, plaster wall, floor boards. No people and no furniture. |
| A | Bar counter | `bar-counter` | Large object. Long wooden bar, seen from the front. |
| A | Long table | `table-long` | Large object. The characters sit behind it. |
| A | Bench | `bench` | Large object. |
| A | Chair | `chair` | Large object. |
| A | Fireplace with fire | `fireplace` | Large object. If possible, also a second file without flames: `fireplace-empty`. |
| A | Tavern door, closed | `door-closed` | Large object. Round top, iron bands. |
| A | Tavern door, open | `door-open` | Large object. Same size and position as the closed door. |
| A | Bookcase | `bookcase` | Large object. Low, two shelves of books, with free space on top. |
| A | Crystal ball on a stand | `crystal-ball` | Small object. Green light inside. It opens the codex. |
| A | Notice board | `notice-board` | Large object. Empty wooden board with a frame. |
| A | Staircase going up | `stairs-up` | Large object. On the left. |
| A | Staircase going down | `stairs-down` | Large object. On the right, same style as the first. |
| A | Hanging sign, empty | `sign-blank` | Large object. Wooden board on two chains. |
| A | Hanging flag, empty | `flag-blank` | Large object. Plain cloth. The app gives it a colour and a word. |
| B | Barrel, standing | `barrel` | Large object. |
| B | Barrel, lying, with a tap | `barrel-tap` | Large object. |
| B | Shelf with bottles | `shelf-bottles` | Large object. It hangs behind the bar. |
| B | Window with small panes | `window` | Large object. Evening light. |
| B | Candle ring on the ceiling | `chandelier` | Large object. |
| B | Lantern on the wall | `wall-lantern` | Small object. |
| B | Hourglass | `hourglass` | Small object. It is the "undo" button. |
| B | Brass clockwork | `clockwork` | Small object. It is the "settings" button. |
| B | Guest book with a feather pen | `guest-book` | Small object. |

## 2. Pots, food and other things on the bar

| Priority | Picture | File name | Notes |
|---|---|---|---|
| A | Crystal dice in a bowl | `crystal-dice` | Small object. They start the game with questions. |
| A | Open story book | `story-book` | Small object. It starts the step by step creation. |
| A | Three cards in a fan | `cards` | Small object. They start the automatic character. |
| A | Clay pot with a lid | `pot-clay` | Small object. |
| A | Iron cooking pot on a chain | `pot-iron` | Large object. |
| A | Jug | `jug` | Small object. |
| A | Beer mug | `mug` | Small object. |
| B | Copper pan | `pan-copper` | Small object. |
| B | Glazed bowl | `bowl` | Small object. |
| B | Wine bottle in a basket | `wine-bottle` | Small object. |
| B | Metal wine cup | `goblet` | Small object. |
| B | Plate with roast meat | `plate-meat` | Small object. |
| B | Plate with bread and cheese | `plate-bread` | Small object. |
| B | Bowl of fruit | `fruit-bowl` | Small object. |
| B | Candle in a holder | `candle-holder` | Small object. |
| C | Bunch of dried herbs | `herbs-hanging` | Small object. |
| C | String of onions or garlic | `garlic` | Small object. |
| C | Sack of flour | `sack` | Small object. |
| C | Wicker basket | `basket` | Small object. |
| C | Sleeping cat | `cat` | Small object. |
| C | Dog beside the fire | `dog` | Small object. |

## 3. The five kinds of decor

Every campaign can have its own decor. Each decor needs a room and a few special objects. The warm tavern is in section 1.

| Priority | Decor | Room | Special objects |
|---|---|---|---|
| B | Castle hall | `room-castle`: grey stone, wide arches | `castle-shield`, `castle-banner`, `castle-armour` (a standing suit of armour) |
| B | Forest lodge | `room-forest`: green walls, living branches | `forest-antlers`, `forest-mushrooms`, `forest-vines` (climbing plants with small flowers) |
| B | Harbour house | `room-harbour`: blue boards | `harbour-wheel` (a ship's wheel), `harbour-anchor`, `harbour-net` |
| B | Haunted cellar | `room-crypt`: dark stone | `crypt-skulls`, `crypt-cobweb`, `crypt-gravestone`, `crypt-candle` (green flame) |

The rooms are scenes, and the objects are large objects.

## 4. Trees and landscapes

The character walks through these on the character sheet. The app moves them slowly from right to left, so each tree and hill is a separate picture.

| Priority | Picture | File name | Notes |
|---|---|---|---|
| A | Large oak tree | `tree-oak` | Large object. Round crown with single leaves. |
| A | Pine tree | `tree-pine` | Large object. |
| A | Row of green hills | `hills` | 3200 x 800 pixels, transparent sky. The left and right edges should fit together. |
| A | Path through grass | `path` | 3200 x 400 pixels. The left and right edges should fit together. |
| A | Sky with clouds | `sky-day` | Scene. |
| B | Night sky with stars and moon | `sky-night` | Scene. |
| B | Birch tree | `tree-birch` | Large object. |
| B | Fruit tree with red apples | `tree-apple` | Large object. |
| B | Bare winter tree | `tree-bare` | Large object. |
| B | Bush | `bush` | Small object. |
| B | Mountains, far away | `mountains` | 3200 x 800 pixels, transparent sky. |
| B | Castle on a hill | `castle-far` | Large object. |
| B | Village with a church | `village` | Large object. |
| C | Windmill | `windmill` | Large object. |
| C | Stone bridge | `bridge` | Large object. |
| C | Signpost without words | `signpost` | Small object. |
| C | Flowers and grass | `flowers` | Small object. |
| C | Birds in flight | `birds` | Small object. |

## 5. The barkeepers

Each barkeeper needs one full figure behind the bar and one portrait. For the animation, please also make a second portrait with closed eyes and a third with an open mouth. The three portraits must have the same size and position.

File names: `keeper-bram`, `keeper-bram-face`, `keeper-bram-blink`, `keeper-bram-talk`, and the same for the others.

| Priority | Name | Look |
|---|---|---|
| A | Bram | A broad human with a proud moustache and short brown hair |
| A | Hilde | A dwarf woman with long red braids and a green dress |
| A | Sorin | A slim elf man with long silver hair and blue clothes |
| B | Ozra | A broad half-orc woman with green skin, small tusks and a hair knot |
| B | Zefira | A tiefling woman with red skin, horns, dark hair and purple clothes |
| B | Pip | A small halfling man with brown curls and a yellow jacket |
| B | Vask | A broad dragonborn with blue-green scales and a deep chest |
| B | Berta | An old human woman with a grey hair bun and glasses |
| B | Fizz | A small gnome man with a white beard and glasses |
| B | Ilse | A half-elf with brown skin, dark curls and blue-green clothes |

## 6. The player's characters

The app needs one standing figure for each of the 12 classes, with clothes and tools that fit the class. Please leave the face simple, because the player decides who the person is.

| Priority | File names |
|---|---|
| A | `hero-fighter`, `hero-wizard`, `hero-rogue`, `hero-cleric` |
| B | `hero-barbarian`, `hero-bard`, `hero-druid`, `hero-ranger`, `hero-paladin` |
| B | `hero-monk`, `hero-sorcerer`, `hero-warlock` |

It would help to have two more views of each figure later: sitting, and walking to the right.

## 7. Other places in the app

| Priority | Picture | File name | Notes |
|---|---|---|---|
| A | Tavern from the outside | `tavern-front` | Scene. The opening page shows it. The main page shows a part of it. |
| B | Cellar with two empty walls | `cellar` | Scene. The wall of fallen heroes is on the left and the wall of legends on the right. |
| B | Simple black frame | `frame-fallen` | Large object, empty in the middle. |
| B | Golden frame | `frame-legend` | Large object, empty in the middle. |
| B | Mystical portal | `portal` | Scene. Green and gold light around an empty centre. It is the background of the codex. |
| B | Empty parchment page with a border of leaves | `page-border` | 1600 x 2200 pixels. The character sheet and the codex use it. |
| B | Twelve large initials | `initial-barbarian` and so on | 800 x 800 pixels. The first letter of each class, with gold. Letters are allowed here. |

## 8. Class, race and background icons

There are 76 icons. Each one shows a single, clear object that is still easy to see at the size of a fingernail. The woodcuts in the plain version can be your model for the subject.

| Priority | Group | Number | File names |
|---|---|---|---|
| A | Classes | 12 | `barbarian`, `bard`, `cleric`, `druid`, `fighter`, `monk`, `paladin`, `ranger`, `rogue`, `sorcerer`, `warlock`, `wizard` |
| A | Races | 9 | `human`, `elf`, `half-elf`, `dwarf`, `halfling`, `gnome`, `half-orc`, `tiefling`, `dragonborn` |
| B | Subclasses | 40 | `sub-abjuration`, `sub-ancients`, `sub-archfey`, `sub-assassin`, `sub-battlemaster`, `sub-beastmaster`, `sub-berserker`, `sub-champion`, `sub-conjuration`, `sub-devotion`, `sub-divination`, `sub-draconic`, `sub-eldritch`, `sub-elements`, `sub-enchantment`, `sub-evocation`, `sub-fiend`, `sub-hand`, `sub-hunter`, `sub-illusion`, `sub-knowledge`, `sub-land`, `sub-life`, `sub-light`, `sub-lore`, `sub-moon`, `sub-nature`, `sub-necromancy`, `sub-oldone`, `sub-shadow`, `sub-tempest`, `sub-thief`, `sub-totem`, `sub-transmutation`, `sub-trickery`, `sub-trickster`, `sub-valor`, `sub-vengeance`, `sub-war`, `sub-wild` |
| B | Backgrounds | 14 | `bg-acolyte`, `bg-charlatan`, `bg-criminal`, `bg-custom`, `bg-entertainer`, `bg-folk-hero`, `bg-guild-artisan`, `bg-hermit`, `bg-noble`, `bg-outlander`, `bg-sage`, `bg-sailor`, `bg-soldier`, `bg-urchin` |
| C | Tavern mug | 1 | `mug` (you can use the picture from section 2) |

## 9. Pictures that are already painted

These 96 pictures for the questions exist in the medieval style. You do not need to make them again. If you want better versions, use the same file names.

| Priority | Group | Number | What they show |
|---|---|---|---|
| C | Places | 24 | ballroom, bridge, camp, cart, chapel, door, forest, fork, gate, hall, heartwood, lake, library, market, peak, river, road, roofs, stage, study, throne, tower, vault, yard |
| C | Golden objects | 23 | bell, bird, book, compass, crown, cup, door, egg, eye, fish, heart, horn, hourglass, key, lantern, leaf, lock, lute, mask, medal, mirror, moon, sun |
| C | Other objects | 34 | bone, book, bottle, bow, branch, bread, candle, chain, chalk, cloak, coin, crystal, drum, feather, flag, flute, glass, hammer, hand bell, herbs, knife, lamp, mask, net, rope, scroll, seeds, shield, skull, spear, staff, stone, sword, torch |
| C | Creatures | 12 | bear, bones, dragon, ghost, giant, guard, king, knight, paper, shadow, spider, wolf |
| C | Traveller and light | 3 | Two views of the traveller, and the light around the golden object |

The creatures are the best choice for an improvement. The Scriptorium tool can trace an animal from a real page, and a good bear, wolf, giant or spider has many models in medieval books of animals.

## Where to look

These books are well known for the subjects on this list. Search for the name of the book, and then check the licence of the file.

| Subject | Good books to search for |
|---|---|
| Pots, jugs, food, herbs, shops | *Tacuinum Sanitatis* (a book about health and food) |
| Trees, forests, hunting, camps, dogs | *Livre de chasse* by Gaston Phébus |
| Landscapes, castles, fields, skies | *Très Riches Heures du Duc de Berry* |
| Everyday work, kitchens, tables, carts | *Luttrell Psalter* |
| Knights, clothes, shields, banners | *Codex Manesse* |
| Animals and monsters | Any medieval bestiary (a book of animals) |
| Gold borders, initials, rich rooms | Any French book of hours (a prayer book) from about 1400 |

## The first ten

If you want a short start, these ten pictures change the look of the app the most:

1. `room-tavern`
2. `bar-counter`
3. `table-long`
4. `fireplace`
5. `bookcase`
6. `crystal-ball`
7. `pot-clay`, `jug` and `mug` as one small group in one style, each in its own file
8. `tree-oak`
9. `hills`
10. `keeper-bram`
