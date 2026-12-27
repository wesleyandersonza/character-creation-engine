# Sources of the medieval pictures

The pictures of the medieval edition are in `src/editions/manuscript/art` and `src/editions/manuscript/icons`. The Scriptorium tool of this project’s owner made them, and this page shows where each one comes from. All pages that were used are in the public domain: they carry the Public Domain Mark 1.0 or CC0.

**How to read the tables.** The column “Made from” has one of these words:

- **Traced:** the picture follows a real page closely. Grounds, shadows and frames are left out. Where something hid a part of a thing, or where a scene was made wider, the line says so.
- **Painted over a traced person:** a person from a real page with other colours, hair, clothes and tools, and with slimmer hands.
- **New drawing or new painting:** a new picture for this set. The line says whether a page shows such an object, or whether the drawing only follows the manner of the page.

## Rooms, landscapes and things

{SCENES}

Some files are made from these pictures:

| File | Made from |
|---|---|
| `table-banquet` | The laid table `table-long`. `scripts/manuscript/table.py` makes it as long as a table for all guests |
| `flag-...` | The plain banner `flag-blank`, dyed in six colours. The pictures on the flags are `castle-far`, `jug`, `crystal-ball`, `hourglass` and `clockwork`. The reading lens on the flag “Inspect” is a new drawing |
| `board-...` | The wooden board of `sign-blank`, in five colours |
| `wood` | The planks of `notice-board` |
| `board` | A new drawing of a wooden sign, from an earlier version of the app. The app does not use it now |
| `page-border-dusk` | The border `page-border`, in the colours of the dark mode |
| `tavern` in `src/editions/home` | The street of the medieval edition: `tavern-front` in the evening, with `sign-blank`, `jug-blue` and `wall-lantern` |

## People

The pictures of the barkeepers with the names `bust-` and `full-` belong to the lines that begin with `keeper-`. They also have closed eyes and an open mouth, so that a barkeeper can blink and speak.

{PEOPLE}

## Icons

{ICONS}

The icon `mug` is a new drawing.

## Equipment and cards

These pictures are traced. `scripts/manuscript/make.py` makes the cards from them.

{GEAR}

The other pictures of the equipment (`gear-`) and the loose things (`loose-`) are new drawings.
