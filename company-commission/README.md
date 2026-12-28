# The commission for `company/`

The Owner's commission is on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8144055551). This folder prepares its Casting. Nothing here is approved.

| File | State |
|---|---|
| `company/README.md` | draft |
| `company/company.svg` | draft, drawn by `make-chart.py` |
| `company/intendant.md`, `impresario.md`, `critic.md` | Scene Shop's second version [1255](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8146071025), after the Owner's [review](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8145567215), word for word, with `language: en` added. It waits for the Owner's reading |

**The chart** takes its colours, fonts and sizes from `@kaihacksai/khai-cvi` 0.1.0. Its words are outlines, so it looks the same everywhere and loads no font. It leaves out the KHAI logo, because the package reserves all rights in it and `company/` would carry an open licence.

## The way into the repository

Each row is a pull request of its own. The patches build on each other and start after step 3 of the [rename](../playhouse-rename).

| | What | Branch | Checked |
|---|---|---|---|
| 1 | `1-checker.patch`: the checker accepts `company` as one unit | `rigging/company-checker` | 694 of 694 delivery tests |
| 2 | `2-registry.patch`: `units.json` alone | `rigging/company-registry` | the same 694 with it in place |
| 3 | `3-licence.patch`: `LICENSE.md` and the root `README.md` name `company/`. Applies today as well | `rigging/company-licence` | |
| 4 | `company-standing.json` to `delivery/commissions/` | `commission/company-standing` | |
| 5 | the five files of `company/` | `workshop/company/standing/initial` into `rehearsal/company/standing` | object check, index and language check pass |
| 6 | Closing, then the Opening | | |

`check-templates.patch` belongs to the template check, which #554 has brought to `repertoire` as report-only (`0101d02`). It applies there and is a Rigging change of its own, before row 5. With it, the Positions are checked, `company/README.md` counts as the overview at this one path, and everything else in the folder fails closed. 22 of 22 tests pass.

**The Dramaturg's part (1244).** `dramaturg-before-step-5.patch` and `dramaturg-after-step-5.patch` are the same change on either side of rename step 5. Take the one that fits. With it, the index reads `company/` by default and leaves out `company/commissions/`. Without the folder it changes nothing. 26 of 26 tests pass, and the type check.
