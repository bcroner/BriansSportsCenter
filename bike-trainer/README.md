# Smart bike trainer

> **Do not build or use this yet.** A new safety check of this version is running, and several safety-critical figures are rough hand estimates or depend on bought parts that are not proven (see below). Nothing here has been built. A qualified engineer must review the design, and a sample must pass proof, overspeed, burst and heat tests, before anyone rides it.

The bike's rear wheel comes off and the frame clamps to the trainer, which drives two toothed belt stages, a flywheel and an electromagnetic brake.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases. Swappable cassette carriers for HG, XDR and XD (not Micro Spline). In the models it clears the frame and brake caliper of our three size M bikes by at least 5.5 mm; other sizes and bikes are unchecked.
- **Limits:** rider 115 kg (drive); rider and bike together 160 kg (frame). Estimated only.
- **Weight:** 36.5 kg
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Ride targets, set against the KICKR CORE's published figures

| | KICKR CORE | This design | Basis |
|---|---|---|---|
| Hills | 16% | 16% | rough estimate, could be off by 2x either way |
| Peak power | 1800 W | about 4100 W | rough estimate |
| Coasting feel | 5.4 kg flywheel | 4.0 kg flywheel at 10.4:1, like about 18 kg at the tyre | calculated |
| Accuracy | within 2% | not shown | a calibrated brake map is specified; no firmware |
| Continuous power | not published | about 300 W on a slow steep climb, 500 W at speed | estimates |

## Strength estimates

All 12 simulated tests are estimated passes (`strength_estimates.csv`). The closest are the leg with all the weight on one side (1.67 against 1.5) and the side plates' stiffness (1.84 mm against 2 mm allowed).

**Rough or unproven**

- Holding a loose flywheel at the 79 km/h cap: 1.55 against 1.5, by a very rough hand estimate. It needs a burst test.
- The overspeed brake is a made-to-order part whose maker must certify it.
- Both belts need their maker's confirmation.
- Cassette carrier dimensions are assumed and must be checked against the makers' drawings. Their splines and threads are not drawn.
- Heat, fatigue, welds and drops are untested.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
