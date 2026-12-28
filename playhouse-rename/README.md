# House becomes Playhouse, the patches

**The Owner said yes to this order on [#550](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/550#issuecomment-8144372946) on 28 December. Each step still has its own review.** Steps 1 to 3 are merged. Steps 4 and 5 stand [below](#steps-4-and-5-on-todays-repertoire-1444).

| Step | Patch | Branch | Route |
|---|---|---|---|
| 1 | `1-withdraw-grimm.patch` | `commission/houses-grimm` | Withdrawal |
| 1 | `1-withdraw-andersen.patch` | `commission/houses-andersen` | Withdrawal |
| 2 | `2-checker.patch` | `rigging/<topic>` | Rigging |
| 3 | `3-registry.patch`, `units.json` alone | `rigging/<topic>` | Rigging |

Step 3 is refused before step 2 has landed. After step 3 a registry with `houses` is refused, so the rename can't be undone by a simple revert of step 3.

## After Tech Table's check (1140) and with Scene Shop's wording (1105)

- **Step 2 is tighter:** a registry that names `playhouses` without the evidence pattern `playhouses/*/commissions/*/authorizations/**` is refused. So a faulty step 3 can't land, and it can't be turned back.
- **Step 3 before step 1** would pass. Nothing is lost by it, but the order stays as listed.
- **Step 5, the five Skills,** takes the sentences of [1105](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/550#issuecomment-8133348775). "Playhouse" is the institution. An audience, a theatre building, a family home and a historical title keep their word.
- **The name stays the same in every language:** *Grimm Playhouse* and *Andersen Playhouse* in English, German and Danish.
- **Not touched before their tests:** the cast `patterns/andersen/play.md`. Its one line changes afterwards, in the same Casting as its `owner` line.
- **Step 7 is ready (1153, renewed in 1350):** `7-meeting.patch`, on `e6afee2`, the tip of `rehearsal/plays/meeting-1845`. It joins the new name with the Owner's decisions on #553, in Scene Shop's wording of [1150](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8133500080). Since 1350 it also carries the correction on the German titles (242: 8148016047) and Scene Shop's five changes ([1324](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8147687892)), which the Owner accepted. One Casting, after both Playhouses are registered. The title stays open.

## Steps 4 and 5 on today's `repertoire` (1444)

**Replaced on the evening of 28 December (1577):** the rename goes now, without the Intendant Skill, with `5-skills.patch`: 5 Skills, 20 files. The order, the commands and the values to expect are in [`manifest-day.md`](manifest-day.md). What follows here is the earlier plan.

Steps 1 to 3 are merged. Made and tried on `4614441706b387e810eb87d3fe9679e4a11e9247`, where the Playwright Skill has opened.

| | Pull request | What | Goes when |
|---|---|---|---|
| A | `rigging/playhouse-template-test` | `4-template-test.patch` | now. It touches one test and no Skill |
| B | `rigging/playhouse-rename-manifest` | `delivery/transitions/playhouse-rename.json` alone, written on the day by `make-transition.mjs` | **after the Openings of the Director and the Intendant** |
| C | `commission/playhouse-rename` | step 4, one file: `{"rehearsal":"rehearsal/opera/playhouse-rename","manifest":"delivery/transitions/playhouse-rename.json","issue":550}` | after B. The Rehearsal is then made at that tip |
| D | `workshop/opera/playhouse-rename/cast` | step 5, `5-skills-with-intendant.patch`: 6 Skills, 25 files | after C |
| E | `workshop/opera/playhouse-rename/close` | the spent mark | after D |
| F | the Rehearsal into `repertoire` | the Opening | after A and E |

**What each one waits for in phase B**

| Opening | A | B to F |
|---|---|---|
| Playwright | open since #579 | open since #579 |
| Director | no | **before B.** The patch changes the same Skill, and a manifest made earlier is stale |
| Grimm lens, Andersen lens | no | not by content. They come first in the Owner's order. If one opens after C, a Sync takes it in |
| Intendant | no | **before B,** since the Owner [chose that slot](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8152463844) |

**On the day of B,** every step stands in [`manifest-day.md`](manifest-day.md). In short:

```sh
node make-transition.mjs <clean clone on the tip> <full commit> delivery/transitions/playhouse-rename.json 5-skills-with-intendant.patch
node delivery/scripts/manifest.mjs verify delivery/transitions/playhouse-rename.json <full commit>
```

`5-skills.patch` alone, 5 Skills and 20 files, is for the case that the Intendant opens later after all. Its own five files then follow with [`playhouse-words.patch`](../intendant-delivery).

**Steps 6 and 7 come after F:** the two Playhouses are registered, and *The Meeting* takes the names.

**What we ran:** a trial copy with the Director's and the Intendant's Openings merged in. The delivery check passes A to F. `delivery/`: 717 tests, 694 pass and 23 skipped without the template tools. Those 23 pass with the tools, before and after step 5. Without A, test 8 fails after step 5. Dramaturg 26 of 26 and Playwright 124 of 124, both typechecks pass. Linux, Node 24, no model called.

## Steps 5 and 8 (1154, 1155)

**Step 5, the five Skills.** `5-skills.patch` goes on top of the two Skill changes in [`skill-castings/`](../skill-castings), so those open first. All five Skills move in one transition, 20 files. After steps 1 to 3 and both Skill changes are in:

```sh
node make-transition.mjs <clean clone on the tip of repertoire> <full commit of that tip> delivery/transitions/playhouse-rename.json
node delivery/scripts/manifest.mjs verify delivery/transitions/playhouse-rename.json <full commit>
```

The manifest lands alone in a Rigging PR, then the registration `delivery/commissions/playhouse-rename.json`, then the Casting with the patch. If the tip moves in one of the five Skills before that, run the script again. Our acceptance check follows with [`playhouse.patch`](../check-unit-source/playhouse.patch).

**Step 8, Require for #512.** Two parts, in this order:

1. `owner-lines/`: one line in the `play.md` of each Pattern, its own path as `owner`. Andersen's also gets the new name in its *Estate*. The patches are made on the cast texts (`49c542b`, `1a20127`, `97d33f9`, `60e7028`). Each one waits until the tests of its Pattern are over, because those tests are pinned to the cast text.
   For Grimm and Andersen use [`lens-opening`](../lens-opening) instead. It holds the same line together with the right page numbers and the link to the findings, and it lands with the record of the test.
2. `8-require.patch` for the Dramaturg, on top of step 5. It replaces `house-as-place/dramaturg-must.patch`. From then on the index reports a `play.md` or `playhouse.md` that keeps its relations in the front matter and names no owner.

With this patch, `check-unit-source/require.patch` goes on the tests of our acceptance check (Tech Table's 1163).

If part 2 came first, the index would report each of the four Patterns once.

## One test that turns red after step 5 (1336)

Test 8 of `delivery/check-templates.test.mjs`, new with #554, expects that the index doesn't know `playhouse.md` yet. After the Opening of step 5 it does, the test fails, and *Delivery policy tests* is red on every Rigging pull request from then on. `4-template-test.patch` lets the test follow the index and passes on both sides of step 5. It applies on `0101d02f` today, before or after `company-commission/check-templates.patch`, and has to be merged before step 5 opens.
