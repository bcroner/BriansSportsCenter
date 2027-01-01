# Air rower

> **Nothing here has been built.** A qualified engineer should check the design, its welds and its spinning parts before anyone makes or uses it.

An air-resisted rowing machine with twin fans, a strap in place of a chain, a ten-step damper, and a rail that parts from the front half for storage.

| | |
|---|---|
| User limit it is designed for | 227 kg |
| Seat height | about 45 cm |
| Handle travel | 1.65 m |
| Weight, modelled | 39.2 kg |

## Strength estimates

The user load is 568 kg, 2.5 times the user limit, unless noted.

| Part | Safety factor | Target |
|---|---|---|
| Rail | 1.95, bends 16.4 mm against 16.7 mm | 1.5 |
| Rail joint | 2.13 | 1.5 |
| Boom | 1.63 | 1.5 |
| Rear leg, 551 kg, if welds keep 60% of strength | 1.94 | 1.5 |
| Seat carriage | 1.90 | 1.5 |
| Seat axle | 2.80 (about 1.95 by a hand check) | 1.5 |
| Handle, 2,000 N pull | 2.41 | 2 |
| Fan, 3,000 rpm, ring treated as cracked | 2.05 | 2 |
| Keeper angle, 600 N lift | 2.27 | 2 |
| Seat keeper, 600 N lift | 4.23 | 2 |
| Seat stop, 2,500 N each side | 13.8 | 2 |

The boom, fan and rail bend pass only narrowly.

## Do these before anyone rows it

- Proof-load the strap and both sewn ends to 2,000 N.
- Balance the fans and spin-test them behind a guard at 3,000 rpm. The housing has not been checked for containing a broken fan.
- Confirm the keyed one-way bearing's keyways against its maker's drawing before cutting.

Not tested: strap stitching, drum, pin and keys, screws, welds, seat wheels, return spring, repeated loading and tipping. The fan's drag is an estimate and has not been redone since the fans changed.

There is a fan speed sensor and room for a Bluetooth board, but no electronics design or firmware yet.

## Files

`step/` has the whole machine and each part, `dxf/` the flat cutting files, and `source/` the editable model.
