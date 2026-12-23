# Adjustable dumbbells and bench

> **Nothing here has been built.** A qualified engineer should check the design and its welds before anyone makes or uses it.

## Dumbbells

- 2 to 62 kg in 2 kg steps: a 2 kg bar with plates of 2, 4, 8, 16 and 32 kg, each split evenly between the two ends
- About 444 mm long; modelled weight within 0.2% of the dial at all 31 settings (`masses.csv`)
- The dial is meant to turn only in the cradle, and the bar is meant to lift only at a figure (`plate-lock-measurements.txt`)

## Bench

- Positions: 20 and 10 degree decline, flat, 30, 45, 60 and 90 degrees
- Designed for 300 kg in total, lifter plus weights

## Strength estimates

| Check | Safety factor | Target |
|---|---|---|
| Back frame, 300 kg | 3.54 | 2.5 |
| Angle plate at the locking pin, 300 kg | 4.41 | 2.5 |
| Selector shaft, 62 kg at 5 g | 1.90 | 1.5 |
| 32 kg ring at 5 g | 3.72 | 1.5 |
| 32 kg ring, bar held on end, 5 g | 1.67 | 1.5 |
| Dial tooth, 15 N m forced round | 1.54 | 1.5 |
| Dial notch, 15 N m forced round | 1.78 | 1.5 |

Not tested: drops, wear, repeated loads, welds, screws, springs and the end hoops.

Known limit: pulling the locking pin lets the back drop, so hold the back first.

## Files

`step/` has each part and the assemblies, `back_frame_pieces/` the cut pieces of the welded back frame, and `source/` the editable model.
