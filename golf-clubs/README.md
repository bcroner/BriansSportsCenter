# His and hers golf clubs

> **Nothing here has been built. Do not assemble or swing any club until its shafts have been designed by a lay-up shop and have passed the tests in `shaft_requirements.csv`.** A qualified engineer should review the design, and sample heads should pass repeated-impact testing, before anyone uses one.

- **His, 14 clubs:** driver, 3 and 5 woods, 22 degree hybrid, irons 5 to 11, approach and sand wedges, putter
- **Hers, 13 clubs:** driver, 3 and 5 woods, 22 and 25 degree hybrids, irons 6 to 11, sand wedge, putter
- Right-handed
- Designed for swings up to 110 mph (his) and 95 mph (hers)

## Strength estimates

| Check | His | Hers | Target |
|---|---|---|---|
| Driver, centre hit | 1.23 | 1.24 | 1.2 |
| Driver, 18 mm toward the toe | 1.23 | 1.25 | 1.2 |
| Driver, 11 mm low | 1.25 | 1.42 | 1.2 |
| 3 wood face | 1.32 | 1.45 | 1.2 |
| Hybrid face | 1.50 | not tested | 1.2 |
| Driver neck | 1.68 | 1.80 | 1.5 |
| Hybrid neck | 2.08 | 2.21 | 1.5 |
| 5 iron neck | 2.84 | no 5 iron | 1.5 |
| Sand wedge neck | 2.03 | not tested | 1.5 |

**Not a pass:** the 5 iron face reads 1.24 against 1.2, but only as a rough estimate.

Not tested: irons 6 to 11, her 5 wood and hybrid faces, putters, shafts, crown bond, off-centre hits on clubs other than the drivers, and real repeated impact.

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
