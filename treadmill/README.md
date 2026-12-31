# Smart treadmill

> **Do not build or use this yet.** The faults from its safety check have been redesigned, but nobody has reviewed those changes, and one target still fails: it can tip sideways unless it is screwed to the floor. Nothing here has been built. A qualified engineer must review the design, and an electrician must do the mains work, before anyone makes or uses it.

- **For:** walking and jogging up to 12 km/h, users up to 150 kg, 0 to 10% powered incline
- **Power limit:** a 150 kg user gets 12 km/h only up to about a 4.5% incline, and users over about 120 kg slow down at top speed on a 10% incline
- **Weight:** about 218 kg. It has tilt wheels but does not fold.
- **Floor:** screw both front tabs to the floor
- **Electricity:** 120 V, 60 Hz, on its own 20 A circuit
- **Game:** `../game` reads the belt speed over the Bluetooth Fitness Machine Service. The control board must refuse any speed or start command by radio. No firmware has been written, so the speed and stop logic exists only as a design.

## Strength estimates

| Check | Estimate | Target |
|---|---|---|
| Deck board, jogging | 3.64 | 3.0 |
| Deck frame, jogging | 2.79 | 2.5 |
| One lift actuator alone | 1.73 | 1.5 |
| Standing on the edge of a foot rail | 2.71 | 1.5 |
| Handrail, 1000 N sideways | 2.52 | 1.5 |
| Handrail, 1500 N down | 2.78 | 1.5 |
| Handrail post socket | 2.0, rough estimate | 1.5 |
| Front bar | 6.11 | 1.5 |
| Rear guard, kicked | 2.76 | 1.5 |
| Rear roller shaft | 3.29 | 2.0 |
| Rear pivot | 5.31 | 2.0 |

**Fails:** a steady 1000 N sideways push at handrail height on the empty machine, 0.90 against 1.5 by hand calculation. With both front tabs screwed to the floor it is about 2.1, if each screw holds 1500 N.

**Not checked:** weld and belt fatigue, belt tracking, braking time, noise, electrical safety, floor screws, spring ageing, and heat beyond a hand estimate.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
