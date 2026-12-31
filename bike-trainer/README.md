# Smart bike trainer

> **Do not build or use this yet.** Its safety check is still running. Nothing here has been built, and a qualified engineer must review the design before anyone makes or uses it.

The bike's rear wheel comes off and the frame clamps to the trainer, which drives a belt, a flywheel and an electric brake.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases. Clearance to every frame and brake caliper has not been checked.
- **Limit:** 160 kg for rider and bike together, estimated only
- **Weight:** 26.3 kg with the cassette
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Strength estimates

| Check | Estimate | Target |
|---|---|---|
| Axle, hard sprint | 2.15 | 2.0 |
| Axle, jumping on | 1.91 | 1.5 |
| Side plate, rocking | 3.87 | 2.0 |
| Base plate, rocking | 2.58 | 2.0 |
| Leg, all the weight on one side | 1.63 | 1.5 |
| Tipping sideways, by hand calculation | 1.7 | 1.5 |

**Known weak points:** the belt may slip in the hardest standing starts. The 2000 W, 20% hill and 1% accuracy figures are targets for the bought brake and sensors, not results. Heat, fatigue, welds, screw joints and a burst flywheel have not been checked.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
