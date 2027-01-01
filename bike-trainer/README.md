# Smart bike trainer, second version

> **Do not build or use this version.** Its eighth safety check found faults that are being redesigned:
>
> - the plate beside the axle, where a hand goes to undo the bike, and the magnet holders could get hot enough to burn; the design's airflow figure was about four times too high
> - the coil and sensor wires have no drawn route and could lift into the spinning ring
> - the joint that carries the bike is centred by a 1 mm rim and five screws (the sheet counted six) and could slip and work loose
> - the coil fuses are sized with no margin, so half the resistance could drop out suddenly
>
> Every heat, speed and drag figure is a hand estimate that could be half or double. Until firmware exists every ride is an unpowered ride, so the heat runs come before any riding. Nothing here has been built. A qualified engineer must review the design, and a sample must pass its proof, stability, burst, guard and heat tests, in the order Build it gives, before anyone rides it.

The bike's rear wheel comes off and the frame clamps to the trainer. One toothed belt turns a 280 mm flywheel. Eight coils make the controlled resistance, and four permanent magnets give drag that needs no power and rises with speed.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases, with cassette carriers for HG, XDR and XD on a bought star ratchet. Carrier and ratchet-seat dimensions are assumed and must come from the makers' drawings. In the models our bikes at 2XS, M and 2XL clear it by at least 3.1 mm (target 3 mm) at the brake caliper and left chainstay. Other makers' bikes need the caliper's inner face at least 40 mm from the bike's centre plane; many reach further in and none was checked.
- **Limits:** rider 115 kg (drive); rider and bike together 160 kg (frame). Estimated only.
- **Weight and size:** 41.3 kg, a two-person lift, with a two-grip carry bar; it does not fold; footprint about 0.73 x 1.10 m.
- **Least resistance:** the magnets are always there, about 65 W at 20 km/h and 260 W at 40 km/h.
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Ride targets, set against the KICKR CORE's published figures

| | KICKR CORE | This design | Basis |
|---|---|---|---|
| Hills | 16% | 16%, with about 2.3x in hand cold and 1.2x with everything hot | rough estimate |
| Peak power | 1800 W | force is enough; heat is the limit | rough estimate |
| Coasting feel | 5.4 kg flywheel | like about 17.5 kg at the tyre | calculated |
| Accuracy | within 2% | not shown | no firmware |
| Weight | 18 kg | 41.3 kg | from the model |

A steady 16% climb at walking pace is heat-limited: the resistance is meant to fade after roughly 15 minutes from cold.

## Strength estimates

All 28 targeted tests are estimated passes (`strength_estimates.csv`). The closest are a push on the flat of the touch guard (1.18 against 1.0, at a sharp corner where real stress is higher), a push on its rim (1.49 against 1.0), the block that presses on the main leg (1.55 against 1.5) and pitching with rocking (1.59 against 1.5). The belt edge guard is now 1.5 mm stainless steel trapped in grooves (8.91 against 1.5 under a 250 N palm push). The touch guard in front of the hot band first failed its palm push (0.39) and was rebuilt with a 3 mm face and thirteen bumpers; a 1000 N kick still dents it from about 380 N. Five cork facings and a silicone touch sheet are held by adhesive only. Bearing ratings and one steel's strength are from memory and must be confirmed.

**Rough, thin or unproven**

- Holding a loose flywheel: 1.77 against 1.5 in the worst case, at the highest speed legs could reach with no power (about 131 km/h). Very rough. It needs a burst test.
- Pitching forward with rocking at the same time: 1.58 against 1.5.
- With the cooling air blocked at 250 W, the guard band and cover are estimated at about 96 °C behind the touch guard, a bare strip of plate under the brake caliper at about 89 °C, and the cork-covered plate at 59 to 64 °C, against a 60 °C aim.
- Belt tension (1700 N a span) follows a rule from memory that the belt maker must confirm.
- The ratchet seat, the sleeve thread, the taper bushes, the brazed copper ring, the magnet drag and the coils all need makers' data or tests.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
