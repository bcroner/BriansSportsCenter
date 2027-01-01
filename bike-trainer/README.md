# Smart bike trainer, second version

> **Do not build or use this version.** Its safety check found that two open windows in the brake-side plate let a finger reach turning bolt heads, which keep turning silently for about half a minute after a ride. They are being closed, along with smaller points: belt tension, a bearing that carries a tilting load, the touch guard's spacing and missing screw classes.
>
> Every heat, speed and drag figure is a hand estimate that could be half or double. Until firmware exists every ride is an unpowered ride, so the heat runs come before any riding. Nothing here has been built. A qualified engineer must review the design, and a sample must pass its proof, stability, burst, guard and heat tests, in the order Build it gives, before anyone rides it.

The bike's rear wheel comes off and the frame clamps to the trainer. One toothed belt turns a 280 mm flywheel. Eight coils make the controlled resistance, and four permanent magnets give drag that needs no power and rises with speed.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases, with cassette carriers for HG, XDR and XD on a bought star ratchet. Carrier and ratchet-seat dimensions are assumed and must come from the makers' drawings. Clearance to our bikes is by sums only for this version.
- **Limits:** rider 115 kg (drive); rider and bike together 160 kg (frame). Estimated only.
- **Weight and size:** 37.6 kg; it does not fold; footprint about 0.73 x 1.10 m.
- **Least resistance:** the magnets are always there, about 65 W at 20 km/h and 260 W at 40 km/h.
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Ride targets, set against the KICKR CORE's published figures

| | KICKR CORE | This design | Basis |
|---|---|---|---|
| Hills | 16% | 16%, with about 2.3x in hand cold and 1.2x with everything hot | rough estimate |
| Peak power | 1800 W | force is enough; heat is the limit | rough estimate |
| Coasting feel | 5.4 kg flywheel | like about 17.5 kg at the tyre | calculated |
| Accuracy | within 2% | not shown | no firmware |
| Weight | 18 kg | 37.6 kg | from the model |

A steady 16% climb at walking pace is heat-limited: the resistance is meant to fade after roughly 15 minutes from cold.

## Strength estimates

All 17 targeted tests are estimated passes (`strength_estimates.csv`). The closest are the axle in a sprint (2.08 against 2), the leg block (1.99 against 1.5) and the spine under pitch (2.04 against 1.5). A thin touch guard in front of the hot band is meant to give way at about 90 N and has no target.

**Rough, thin or unproven**

- Holding a loose flywheel: 1.77 against 1.5 in the worst case, at the highest speed legs could reach with no power (about 131 km/h). Very rough. It needs a burst test.
- Pitching forward with rocking at the same time: 1.56 against 1.5.
- With the cooling air blocked at 250 W, the guard band and cover are estimated at about 93 °C, above the 60 °C aim. The touch guard in front is crudely estimated at 47 °C.
- The ratchet seat, the sleeve thread, the taper bushes, the brazed copper ring, the magnet drag and the coils all need makers' data or tests.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
