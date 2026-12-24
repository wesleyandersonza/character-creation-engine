# How the dice work

This page explains the dice animation: which rolls the app needs, how each roll moves, and how the dice look for each damage type. All dice, patterns and marks are drawn for this app, in code.

## Which rolls the app needs

The list below comes from the data of the app: weapons, class features, spells at every slot, creatures, companions and rests. A critical hit rolls the dice of an attack twice, so those quantities are included. There are 106 combinations.

| Die | Quantities | What uses it |
|---|---|---|
| d4 | 1 to 12, 14, 16, 18, 20, 22 | Light weapons, small creatures, spells such as Magic Missile |
| d6 | 1 to 20, 22, 24, 55 | Weapons, spells, creatures, Hit Dice. Supernova rolls 55 |
| d8 | 1 to 20, 22 | Weapons, healing, spells, Hit Dice |
| d10 | 1 to 20, 22, 24, 28, 32, 36 | Heavy weapons, spells, Hit Dice |
| d12 | 1 to 18 | Heavy weapons, spells, large creatures |
| d20 | 1 and 2 | Attacks, checks and saving throws. Two dice are for advantage and disadvantage |

A roll can also mix several kinds, such as the Hit Dice of a character with two classes. A GM can choose up to 30 dice for an NPC. The app makes a roll for these in the same way.

## How a roll moves

Every roll takes four seconds. The dice **roll for three seconds**. Then they **settle for one second**: they fall on a side, rock a little and lie still. The face that counts gets brighter and the other numbers fade. Each die then jumps up a little, one after the other from left to right, as if someone counts them. After that, the total appears.

The kind of die decides how it moves:

| Die | Movement |
|---|---|
| d4 | Hops and drops |
| d6 | Rolls straight across and comes back |
| d8 | Zigzags |
| d10 | Swerves |
| d12 | Makes a wide turn |
| d20 | Spirals to a stop |

The quantity decides how the dice are thrown:

| Dice | Throw |
|---|---|
| 1 | One die from the left |
| 2 | One die from each side |
| 3 to 6 | A handful that opens like a fan |
| 7 to 12 | Two waves, one from each side |
| 13 or more | A stream that pours over the whole tray |

The same dice always make the same movement on the same screen. Only the numbers are different. The numbers are chosen first, by the random number generator of the browser, and the movement is then worked out so that each die ends on its number. The animation never changes a result.

## Damage types

The dice of an attack or a spell show the damage type. Checks and saving throws use the colours of the class.

| Type | Trail | Mark on the tray |
|---|---|---|
| Acid | Drops | A pool with bubbles |
| Bludgeoning | Chips of stone | A dent with cracks |
| Cold | Snowflakes | A star of frost |
| Fire | Glowing embers | A scorch with a glowing edge |
| Force | Six-sided shapes | A glowing shape with six sides |
| Lightning | Sparks | Burns that branch like lightning |
| Necrotic | Dark threads | Dry roots that wither |
| Piercing | Splinters | Deep holes |
| Poison | Puffs of vapour | A sick cloud |
| Psychic | Curls | A spiral |
| Radiant | Points of light | A sun with rays |
| Slashing | Thin cuts | Three long cuts |
| Thunder | Rings | Rings that spread |
| Healing | Leaves | Leaves and flowers |
| Temporary hit points | Rings | A round shield of light |

- **Size:** the mark under a die grows with the number on that die and with the total of the roll. The marks stay for about two seconds and then fade.
- **Two types:** if a spell deals two types, such as fire and necrotic, the dice share the two designs.
- **Critical hits:** a 20 on an attack, and the critical damage after it, have the largest effect. Rays and waves cross the tray, the marks are larger, and the page shakes slightly for less than half a second.

## Less movement

- Choose the tray while the dice roll to see the result at once.
- If the device or the app is set to less movement, the dice lie on the tray at once and the page never shakes.
- To hide the dice, turn off “Show the dice when they roll” in Settings.
- A screen reader hears which dice roll, and then the result.

The code is in `src/dice`, and the tests are in `tests/dice.test.ts` and `e2e/dice.spec.ts`.
