# Aluminum road, gravel and mountain bikes

> **Do not build or ride this version.** A second safety check found faults that are being redesigned:
>
> - the road and gravel forks can bend or crack at the brake mount under hard braking
> - the cranks rely on a glued cover plate, and the chainring bolts can shear
> - the hubs have no wheel bearings or ratchet drawn
> - headset play cannot be adjusted out
> - the brake rotors may be too weak
>
> Nothing here has been built. A bicycle engineer must review the design, and frames, forks and parts must pass ISO 4210 lab tests, before anyone rides one.

- Eight sizes of each bike, for riders from 147 to 200 cm. The same frames serve men and women, with cranks and bars chosen by body size (`size_chart.csv`).
- **Our own parts:** frames, rigid forks, stem, seat post, cranks, chainrings, cassettes and hubs
- **Bought parts, certified to ISO 4210:** mountain suspension fork, handlebars, brakes and levers
- **Maximum tyre pressure:** road 5 bar, gravel 3.5 bar, mountain 2.2 bar

## Strength estimates

114 of 115 computer estimates reach the target safety factor of 1.3. Several have no margin to spare, such as the size M road frame under hard pedalling (1.30). The size S gravel frame in the pothole test is only a rough estimate and does not count as a pass. See `strength_estimates.csv`.

**Not tested:** wheels, brake mounts, rotors under braking, saddle clamp, chainrings, cassettes, pedals, hanger, frame twist, side loads, drops, and every bolted or pressed joint.

## Weight

These bikes do not beat the top Shimano or SRAM parts. Size M comes to about 12.0 kg (road), 12.8 kg (gravel) and 16.1 kg (mountain). See `weights.csv`.

## Before a shop makes anything

- The left pedal, the left crank arm, and the drive-side bottom bracket cup and shell need **left-hand threads**. The model draws both sides alike.
- `threads_and_torques.csv` gives starting torques worked out by hand. Someone qualified must confirm them.
- Welded frames need heat treatment after welding.
- The rear axles match the sizes listed for the KICKR CORE, but clearance around its body is unknown. Test-fit first.

## Files

`step/` has the size M bikes, all 24 frames and the parts. `source/` is the editable model.
