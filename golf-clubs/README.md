# His and hers golf clubs

> **Do not make or swing these yet.** The faults from the safety check on 31 December 2026 have been redesigned: titanium driver sleeves, bend tests along the whole shaft, and impact tests for every type of club. Nobody has reviewed those changes, and the shafts still have no lay-up design.
>
> **Nothing here has been built. Do not assemble or swing any club until its shafts have been designed by a lay-up shop and have passed the tests in `shaft_requirements.csv`.** A qualified engineer should review the design, and sample heads should pass repeated-impact testing, before anyone uses one.

- **His, 14 clubs:** driver, 3 and 5 woods, 22 degree hybrid, irons 5 to 11, approach and sand wedges, putter
- **Hers, 13 clubs:** driver, 3 and 5 woods, 22 and 25 degree hybrids, irons 6 to 11, sand wedge, putter
- Right-handed
- Designed for swings up to 110 mph (his) and 95 mph (hers)

## Strength estimates

Superseded files: discard any copy from before 31 December 2026, and any driver files with an aluminium sleeve. Their iron faces or sleeves were too weak.

Every figure is a computer estimate, with the score lines included on irons.

| Check | His | Hers | Target |
|---|---|---|---|
| Driver, centre hit | 1.23 | 1.24 | 1.2 |
| Driver, 18 mm toward the toe | 1.22 | 1.24 | 1.2 |
| Driver, 11 mm low | 1.26 | 1.43 | 1.2 |
| 3 wood, centre hit | 1.32 | 1.45 | 1.2 |
| 3 wood, 18 mm toward the toe | 1.41 | 1.50 | 1.2 |
| 3 wood, 7 mm low | 1.52 | not tested | 1.2 |
| 5 wood, centre hit | 1.35 (trial) | 1.47 | 1.2 |
| 22 degree hybrid, centre hit | 1.66 | 1.95 | 1.2 |
| 22 degree hybrid, 15 mm toward the toe | 1.81 | 2.12 | 1.2 |
| 25 degree hybrid, centre hit | not in the set | 1.98 | 1.2 |
| Weakest iron face | 1.25 (6 iron) | 1.32 (8 iron) | 1.2 |
| Driver neck | 1.97 | 2.11 | 1.5 |
| Driver sleeve, bending | 1.59 | same sleeve, lower load | 1.5 |
| Driver sleeve, twisting | 2.78 | same sleeve | 1.5 |
| Hybrid neck | 2.07 | 2.16 | 1.5 |
| Weakest iron neck tested | 2.75 (11 iron) | 2.77 (11 iron) | 1.5 |
| Sand wedge neck | 2.03 | not tested | 1.5 |
| Putter neck | 2.42 | 2.42 (trial) | 1.5 |

"Trial" means it was tested while designing and has no saved test in `source/`.

Not tested: shafts, repeated bending of the driver sleeve, crown bond, wedge and putter faces, off-centre hits on irons, faster swings than the clubs are marked for, heat, and real repeated impact.

## Rules of golf

The dimensions checked in `rules_check.csv` are inside the USGA and R&A limits. Face spring effect and finished groove edges need a lab. Do not call the clubs conforming until the USGA or The R&A has ruled on samples.

## Files

| File | What it is |
|---|---|
| `step/clubs/` | One CAD file for each club |
| `club_specifications.csv` | Lofts, lies, lengths, masses and tolerances |
| `manufacturing_spec.csv` | Materials, processes and inspection; written from general knowledge, so a shop must confirm it |
| `shaft_requirements.csv` | What the carbon shafts must withstand; estimates for a lay-up shop to confirm |
| `strength_estimates.csv` | Every strength check |
| `fitting_table.csv` | Typical starting points, not a personal fitting |
| `rules_check.csv` | Design against the equipment rules |
| `source/` | The editable model |

Lie is set when each head is made. Never bend a neck.
