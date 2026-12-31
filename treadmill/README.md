# Smart treadmill

> **Do not build or use this yet.** Its safety check is still running. Nothing here has been built. A qualified engineer must review the design, and an electrician must do the mains work, before anyone makes or uses it.

- **For:** walking and jogging up to 12 km/h, users up to 150 kg, 0 to 10% powered incline
- **Size:** 1400 x 500 mm belt; 820 x 1819 mm overall, about 1360 mm high
- **Weight:** 221 kg. It has no wheels, does not fold and needs a hoist to place.
- **Game:** `../game` reads the belt speed over the Bluetooth Fitness Machine Service. The control board must refuse any speed or start command by radio. No firmware has been written.

## Strength estimates

| Check | Estimate | Target |
|---|---|---|
| Deck board, jogging | 3.64 | 3.0 |
| Deck frame, jogging | 2.77 | 2.5 |
| One lift actuator alone | 1.84 | 1.5 |
| Standing on the edge of a foot rail | 2.72 | 1.5 |
| Handrail, 1000 N sideways | 2.53 | 1.5 |
| Handrail, 1500 N down | 2.83 | 1.5 |
| Front bar | 9.6 | 1.5 |
| Rear roller shaft | 3.29 | 2.0 |
| Rear pivot | 6.36 | 2.0 |

**Not a pass:** a steady 1000 N sideways push at handrail height would tip the empty machine (0.93 against 1.5, by hand calculation).

**Not checked:** weld and belt fatigue, screws, motor braking, heat, electrical safety, noise and belt tracking.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
