# Aluminum road, gravel and mountain bikes

> **Do not build or ride this version.** A fourth safety check found faults that are being redesigned:
>
> - the seat post's minimum-insertion mark is only 20 mm from the post's end, so a raised saddle could lever out or split the seat tube
> - the rear tyre clears the frame by less than the usual 6 mm on all three bikes, and the mountain tyre's knobs touch the frame, so mud or a stone could lock the rear wheel
> - the brake rotor clears the frame by under 2.5 mm
>
> Nothing here has been built. A bicycle engineer must review the design, and complete bikes must pass ISO 4210 lab tests, before anyone rides one. Do not weld or heat-treat a frame until that review is done.

- Eight sizes of each bike, for riders from 147 to 200 cm. The same frames serve men and women, with cranks and bars chosen by body size (`size_chart.csv`).
- **Our own parts:** frames, stem, seat post, cranks, chainrings and cassettes
- **Bought, each with its own certificate:** forks, complete wheels with their freehubs, rotors, headsets, handlebars, brakes and levers (`bought_parts.csv`)
- **Provisional limits:** rider 85 kg; bike, rider and load 100 kg (road, gravel) or 105 kg (mountain). No racks, child seats, trailers or jumps.
- **Tyres:** hookless-rated tubeless only, at most 5.0 bar (road), 3.5 bar (gravel) and 2.2 bar (mountain).
- **Indoor trainers:** direct-drive trainers are allowed, with a crack check every 20 hours. See `limits_and_tyres.csv`.

## Strength estimates

Every test reads 1.30 or more against a target safety factor of 1.3 (`strength_estimates.csv`). These are computer estimates, and some are only rough estimates, which do not count as passes.

- **Frames:** all 24 sizes were tested for rear braking, a pothole, pedalling, a sprint and riding on a trainer. The lowest is 1.30 (mountain ML, pothole). Trainer riding reads 1.38 to 1.55.
- **Crank arms:** 1.38 to 1.43, tested on their driving teeth alone, with no help from the press fit or pinch bolts.
- **Chainrings:** 1.33 to 1.60. **Cassettes:** largest cog 1.32 to 1.66.
- Results moved by up to about 15% with tiny changes of shape, so margins near 1.3 are thin.

**Rough or assumed**

- The left crank's pinch bolts are justified by a hand calculation. A computer test with the bore held rigid read 0.45 and was judged an artefact.
- Freehub sizes (HG, XD, XDR) and headset seats are assumed. Cut them from the makers' drawings.
- The cassette's steel carrier is taken as hardened to 38 to 42 HRC.

**Not tested:** drops, crashes, derailleur, chain, and bolted and pressed joints beyond hand sums.

## Weight

These bikes do not beat the top Shimano or SRAM parts. Size M comes to about 13.0 kg (road), 14.1 kg (gravel) and 17.5 kg (mountain). Our road cassette is 632 g and crankset 1361 g; Dura-Ace is about 256 g and 750 g. See `weights.csv`.

## Before a shop makes anything

- `threads_and_torques.csv` has the left-hand threads, starting torques and assembly notes. There are no step-by-step assembly instructions yet.
- Frames must be vented, clean and dry before welding and heat treatment. Drill no other holes in a frame.
- Certified forks short enough for the road and gravel 2XS and XS may be hard to find. Without them, those sizes need new frames.

## Files

`step/` has the size M bikes, all 24 frames and the size M parts. `source/` is the editable model.
