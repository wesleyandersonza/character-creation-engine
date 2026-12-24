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

| Type | Trail | Mark on the tray | Sound |
|---|---|---|---|
| Acid | Drops | A pool with bubbles | A fizz with bubbles that rise |
| Bludgeoning | Chips of stone | A dent with cracks | A heavy blow, and small stones that fall |
| Cold | Snowflakes | A star of frost | Thin glass that rings, and frost that cracks |
| Fire | Glowing embers | A scorch with a glowing edge | A flame that flares up and crackles |
| Force | Six-sided shapes | A glowing shape with six sides | A deep push of air with a trembling tone |
| Lightning | Sparks | Burns that branch like lightning | A sharp crack with electric buzzing |
| Necrotic | Dark threads | Dry roots that wither | A hollow tone, dry bones and a breath |
| Piercing | Splinters | Deep holes | A quick hiss and a dull hit that trembles |
| Poison | Puffs of vapour | A sick cloud | Slow, deep bubbles in a cloud |
| Psychic | Curls | A spiral | Tones that sway from side to side, and whispers |
| Radiant | Points of light | A sun with rays | Bright bells |
| Slashing | Thin cuts | Three long cuts | A blade that cuts through the air and rings |
| Thunder | Rings | Rings that spread | A deep boom that rolls away |
| Healing | Leaves | Leaves and flowers | A harp with rising notes |
| Temporary hit points | Rings | A round shield of light | A warm tone and a clear bell |

- **Size:** the mark under a die grows with the number on that die and with the total of the roll. The marks stay for about two seconds and then fade.
- **Two types:** if a spell deals two types, such as fire and necrotic, the dice share the two designs.
- **Critical hits:** a 20 on an attack, and the critical damage after it, have the largest effect. Rays and waves cross the tray, the marks are larger, and the page shakes slightly for less than half a second.

## Sounds

The app calculates every sound itself, so there are no sound files and the sounds also work offline. No sound was taken from a game or a recording.

- **The dice:** each click comes from the movement on the tray. A die clicks when it falls and each time it turns over an edge, so the clicks slow down with the die. Small dice sound higher than large ones.
- **The landing:** the damage type sounds at the moment when the dice land. More damage is louder. Healing and temporary hit points have their own sounds.
- **The count:** each die plays a short wooden note when it jumps up, from left to right, and each note is a little higher.
- **A 20 on the d20:** a short bright sound. On an attack, it is a deep blow with bells, because this is a critical hit.
- **A 1 on the d20:** two low notes. On an attack, you also hear the air as the weapon passes.
- **A hit or a miss:** the app does not know the Armour Class of the enemy. After an attack, the GM says if it hits. Choose “Damage” for a hit or “Miss” for a miss, and you hear the result.

To turn the sound off, choose the small speaker on the tray, or “Play sounds” in Settings. The volume can be soft or normal.

## Less movement

- Choose the tray while the dice roll to see the result at once.
- If the device or the app is set to less movement, the dice lie on the tray at once and the page never shakes.
- To hide the dice, turn off “Show the dice when they roll” in Settings.
- With less movement, you hear a few short clicks and then the landing.
- A screen reader hears which dice roll, and then the result.

The code is in `src/dice` and `src/sound`, and the tests are in `tests/dice.test.ts`, `tests/sound.test.ts` and `e2e/dice.spec.ts`.
