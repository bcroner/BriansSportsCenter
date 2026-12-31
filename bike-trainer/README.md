# Smart bike trainer

> **Do not build or use this version.** Its latest safety check found faults around the fluid brake that are being redesigned:
>
> - the fluid brake's cover is bolted straight to its hot housing and could reach about 85 to 100 °C in ordinary riding, where a leg, child or pet could touch it
> - a heat switch on that cover could cut the resistance suddenly in mid-effort, and cutting it makes the fluid brake hotter
> - nothing limits the fluid brake's own heat except a plug that vents hot fluid, and its direction is not set
>
> Every heat and speed figure is a hand estimate that could be half or double. Nothing here has been built. A qualified engineer must review the design, and a sample must pass proof, overspeed, burst and heat tests, before anyone rides it.

The bike's rear wheel comes off and the frame clamps to the trainer. Two toothed belt stages drive a flywheel with an electromagnetic brake. A sealed fluid brake adds drag that needs no power, and a centrifugal shoe brake is the last stop against overspeed.

- **Fits:** 12x142 and 12x148 thru-axles, 130 and 135 mm quick releases. Swappable cassette carriers for HG, XDR and XD (not Micro Spline). In the models it clears the frame and brake caliper of our three size M bikes by at least 5.5 mm; other sizes and bikes are unchecked.
- **Limits:** rider 115 kg (drive); rider and bike together 160 kg (frame). Estimated only.
- **Weight:** 39.8 kg
- **Least resistance:** the fluid brake is always there, about 110 W at 30 km/h and 260 W at 40 km/h
- **Games and apps:** the control board must provide the Bluetooth Fitness Machine Service and ANT+, which Zwift and `../game` use. No firmware has been written.

## Ride targets, set against the KICKR CORE's published figures

| | KICKR CORE | This design | Basis |
|---|---|---|---|
| Hills | 16% | 16% | rough estimate, could be off by 2x either way |
| Peak power | 1800 W | about 4100 W | rough estimate |
| Coasting feel | 5.4 kg flywheel | flywheel at 10.4:1, like about 18.6 kg at the tyre | calculated |
| Accuracy | within 2% | not shown | a calibrated brake map is specified; no firmware |
| Continuous power | not published | about 230 W on a slow steep climb, 360 W at speed | estimates, could be half or double |

## Strength estimates

All 13 simulated tests are estimated passes (`strength_estimates.csv`). The closest are the leg with all the weight on one side (1.66 against 1.5) and the side plates' stiffness (1.87 mm against 2 mm allowed).

**Rough or unproven**

- Holding a loose flywheel at the 102 km/h hard limit: 1.74 against 1.5, by a very rough hand estimate. It needs a burst test.
- Speed with no power: at its weakest the fluid brake keeps a 2500 W sprint only just below the shoe brake's first touch.
- Heat with no power: the fluid brake's housing is estimated at about 100 to 170 °C against a 200 °C limit. It needs a heat run.
- The overspeed brake is a made-to-order part whose maker must certify it.
- Both belts need their maker's confirmation.
- Cassette carrier dimensions are assumed and must be checked against the makers' drawings. Their splines and threads are not drawn.
- Heat, fatigue, welds and drops are untested.

## Files

`step/` CAD files, `parts_list.csv`, `specification.csv`, `strength_estimates.csv`, `source/` the editable model
