# Aluminum road, gravel and mountain bikes

> **Do not build or ride this version.** A third safety check found faults that are not fixed yet:
>
> - nothing stops the crankset sliding sideways, so the chainring could cut into the frame or drop the chain
> - the cassettes have no teeth that lock onto the wheel, so they could slip under hard pedalling
> - the crank arms fit loosely and are held by one bolt each, so one could come off
> - there is no route for the brake hoses. Do not drill holes in the frame for them
> - the frame tubes are sealed. **Do not weld or heat-treat a frame:** trapped air or water could burst a tube
>
> Nothing here has been built. A bicycle engineer must review the design, and complete bikes must pass ISO 4210 lab tests, before anyone rides one.

- Eight sizes of each bike, for riders from 147 to 200 cm. The same frames serve men and women, with cranks and bars chosen by body size (`size_chart.csv`).
- **Our own parts:** frames, stem, seat post, cranks, chainrings and cassettes
- **Bought, each with its own certificate:** forks, complete wheels, rotors, handlebars, brakes and levers (`bought_parts.csv`)
- **Provisional limits:** rider 85 kg; bike, rider and load 100 kg (road, gravel) or 105 kg (mountain). No racks, child seats, trailers or jumps.
- **Tyres:** hookless-rated tubeless only, at most 5.0 bar (road), 3.5 bar (gravel) and 2.2 bar (mountain). See `limits_and_tyres.csv`.

## Strength estimates

Of 166 computer estimates, 159 are estimated passes at a target safety factor of 1.3. The other 7 are only rough estimates and do not count as passes: gravel XL in a sprint, the mountain chainring at three sizes, the mountain chainring collar at two sizes, and the road collar at 2XL. None fail.

Several have no margin to spare, such as the mountain ML frame in the pothole test (1.30). Results moved by up to about 15% with tiny changes of shape. See `strength_estimates.csv`.

**Not tested:** drops, crashes, cassettes, derailleur, chain, the left crank arm on its own, and bolted, pressed and splined joints beyond hand sums.

## Weight

These bikes do not beat the top Shimano or SRAM parts. Size M comes to about 12.6 kg (road), 13.5 kg (gravel) and 16.8 kg (mountain). See `weights.csv`.

## Before a shop makes anything

- `threads_and_torques.csv` lists the left-hand threads, and starting torques worked out by hand. Someone qualified must confirm them.
- Welded frames need heat treatment after welding.
- Certified forks short enough for the road and gravel 2XS and XS may be hard to find. Without them, those sizes need new frames.
- The rear axles match the sizes listed for the KICKR CORE, but clearance around its body is unknown. Test-fit first.

## Files

`step/` has the size M bikes, all 24 frames and the size M parts. `source/` is the editable model.
