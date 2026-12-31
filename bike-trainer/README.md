# Smart bike trainer

> **Do not build or use this yet.** The faults from its safety check have been redesigned, but nobody has reviewed those changes, and some bought parts are not proven strong enough (see below). Nothing here has been built. A qualified engineer must review the design, and a sample must pass its proof, overspeed and heat tests, before anyone rides it.

The bike's rear wheel comes off and the frame clamps to the trainer, which drives a toothed belt, a flywheel and an electric brake.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases. In the models it clears the frame and brake caliper of our three size M bikes by at least 5.5 mm. Other sizes and bikes have not been checked.
- **Limit:** 160 kg for rider and bike together, estimated only
- **Weight:** 31 kg with the cassette
- **Performance targets, not results:** 250 W continuous, hills to 10%, coasting feel of about 5 kg
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Strength estimates

| Check | Estimate | Target |
|---|---|---|
| Axle, hard sprint | 2.15 | 2.0 |
| Axle, jumping on | 1.91 | 1.5 |
| Freehub joint | 9.26 | 2.0 |
| Belt carriers | 5.91 | 2.0 |
| Cassette-side plate, rocking | 3.46, moves 1.90 mm | 2.0, 2 mm |
| Brake-side plate, rocking | 3.15, moves 1.85 mm | 2.0, 2 mm |
| Base plate, rocking | 2.76 | 2.0 |
| Leg, all the weight on one side | 1.68 | 1.5 |

**Short of target or unproven**

- The belt's maker must confirm it carries 411 N·m at the cassette, and its tension.
- The bought freehub's outer bearing is below target in the hardest starts, about 0.8 against 1.0 by hand calculation.
- The sprocket bolts just miss on grip alone (0.97 against 1.0), and then carry the load in shear.
- Heat, fatigue, welds, the handle, drops and a burst flywheel have not been tested. The drum's strength against a loose flywheel is a rough hand estimate.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
