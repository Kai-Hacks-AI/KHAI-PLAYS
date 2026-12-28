# The commission for `company/`

The Owner's commission is on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8144055551). This folder prepares its Casting. Nothing here is approved.

| File | State |
|---|---|
| `company/README.md` | draft, with the casting written by `casting.ts` (1380), all seats vacant |
| `company/company.svg` | draft, drawn by `make-chart.py` |
| `company/intendant.md`, `impresario.md`, `critic.md` | Scene Shop's second version [1255](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8146071025), after the Owner's [review](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8145567215), word for word, with `language: en` added. The Impresario is accepted ([28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8152043869)). The Critic has Scene Shop's new *Drives* of [1439](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8152315805). The Intendant and the Critic wait for the Owner |

**The chart** takes its colours, fonts and sizes from `@kaihacksai/khai-cvi` 0.1.0. Its words are outlines, so it looks the same everywhere and loads no font. It carries the KHAI logo at the top right, as the [Owner wished](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150001600) (1394). The logo is the package's own artwork, unchanged and only scaled, with more than its clear space on every side. All rights in it are reserved, and `3-licence.patch` says so. To look at it, open the SVG file in a browser.

## The way into the repository

**Rows 1 to 3 have landed. For rows 4 to 6 take [the smallest Opening](landing/README.md) (1596).** It brings the three Positions and a short overview, and leaves the chart and the casting for later.

Each row is a pull request of its own. The patches build on each other and start after step 3 of the [rename](../playhouse-rename).

| | What | Branch | Checked |
|---|---|---|---|
| 1 | `1-checker.patch` and `check-templates.patch` together: both checkers accept `company` as one unit | `rigging/company-checker` | 717 of 717 delivery tests |
| 2 | `2-registry.patch`: `units.json` alone, after row 1 has landed | `rigging/company-registry` | the same 717 with it in place |
| 3 | `3-licence.patch`: `LICENSE.md` and the root `README.md` name `company/` and reserve the KHAI brand, as the [Owner decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8149383617) (1384). Applies today, before or after rows 1 and 2 | `rigging/company-licence` | delivery route passes as Rigging |
| 4 | `company-standing.json` to `delivery/commissions/` | `commission/company-standing` | |
| 5 | the five files of `company/` | `workshop/company/standing/initial` into `rehearsal/company/standing` | object check, index, casting and language check pass. Goes after the casting script |
| 6 | Closing, then the Opening | | |

`check-templates.patch` belongs to the template check, which #554 has brought to `repertoire` as report-only (`0101d02`). With it, the Positions are checked, `company/README.md` counts as the overview at this one path, and everything else in the folder fails closed. The overview may also name the current casting under `uses:` and `lenders:`, and the lore check then reads it (1336). 23 of 23 tests pass, before and after rename step 5.

**The Dramaturg's part (1244).** `dramaturg-before-step-5.patch` and `dramaturg-after-step-5.patch` are the same change on either side of rename step 5. Take the one that fits. With it, the index reads `company/` by default and leaves out `company/commissions/`. Without the folder it changes nothing. 26 of 26 tests pass, and the type check.

## The casting in the checkers (1336 to 1338)

`company/README.md` names each seat as a section, and under it one Position and one Persona:

```yaml
uses:
  sections:
    critic:
      required:
        - company/critic.md
        - playhouses/andersen/personas/<file>.md
lenders:
  andersen: "<full SHA>"
```

A vacant seat names its Position only. Each seat needs a heading of its own, `## Critic` or `### Critic`, as [Tech Table found](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8147872863).

| Patch | What | State |
|---|---|---|
| `dramaturg-seats.patch` | the seat check (1338): one Position, at most one Persona, each Position on one seat | held. On top of `dramaturg-after-step-5.patch`, 27 of 27 tests and the type check |
| `dramaturg-pin-per-file.patch` | a revision for one borrowed file (1337): `playhouses/grimm/personas/jacob.md: "<full SHA>"` under `lenders:` | held. On top of the seats, 28 of 28 tests and the type check |

**A pin for one file is rarely needed.** One revision for the Grimm Playhouse serves both brothers as long as some commit holds both as they are wanted. It fails only if both have changed since and the scope takes the new version of one and not of the other. Every existing `lenders:` entry keeps its meaning, and the Playwright's check accepts the new form already.

**What the seat check leaves alone:** a Play, which composes its cast in its own way, and a Repertoire that only offers Personas. One Persona may hold several seats, in one Company and in several (1419). A casting needs no new type and no list of allowed files, because it is known by its shape: a file without `type` that names a Position in a section.

**The casting script, and its three pull requests (1380):** [`casting/structure.md`](casting/structure.md), as the Owner accepted it.

**A Company in every Playhouse (1370):** [`playhouses.md`](playhouses.md), approved by the Owner, with `playhouse-company.patch`. It goes in between rename steps 5 and 6. After the casting check of 1380 take `playhouse-company-after-casting.patch` instead (1445). `playhouse-standings.patch` stays aside: the Owner chose the check without the five names.
