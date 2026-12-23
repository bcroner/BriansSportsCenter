# Air rower

> **Do not build this version.** A safety check found faults that are being redesigned:
>
> - the steel fan rims have nothing fastening them and could come off at speed
> - the strap has no anchor on the drum, so a hard pull could release it
> - the one-way bearing's fit can't be relied on to carry the pull
> - the handle's weld is prone to cracking, and the 227 kg limit was tested at only 1.5 times load
>
> Nothing here has been built. A qualified engineer should check the design before anyone makes or uses it.

An air-resisted rowing machine with twin fans, a strap in place of a chain, a ten-step damper, and a rail that parts from the front half for storage.

| | |
|---|---|
| User limit it is designed for | 227 kg |
| Seat height | about 45 cm |
| Stroke, 1.77 m rower | about 1.25 m |
| Weight, modelled | 40.1 kg |

## Strength estimates

Load of 340 kg (227 kg x 1.5) unless noted. Target safety factor 2.

| Part | Safety factor |
|---|---|
| Rail | 3.26, bends 9.8 mm against a 10 mm limit |
| Rail wall where the boom bears | 3.56 |
| Boom | 2.73 |
| Rear leg, 330 kg | 3.24, if welds keep 60% of strength |
| Keeper angle, 600 N lift | 2.27 |
| Seat keeper, 600 N lift | 4.23 |
| Seat stop, 2,500 N each side | 13.8 |
| Handle, 2,000 N pull | 2.37 |

Not tested: screws and threads, welds, the strap and its stitching, one-way bearing, return spring, side plates, fan balance, repeated loading and tipping. The fan's drag is an estimate from its geometry.

There is a fan speed sensor and room for a Bluetooth board, but no electronics design or firmware yet.

## Files

`step/` has the whole machine and each part, `dxf/` the flat cutting files, and `source/` the editable model.
