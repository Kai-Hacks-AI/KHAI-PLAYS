Position: Impresario, checkers for the root Company delivered | both checkers accept `company/` as one unit, 717 of 717 delivery tests pass | for the Owner: review and approval at the head

**With your approval KHAI PLAYS can hold a Company at its root.** You [confirmed the place](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8148575983) on 28 December: *"Correct. Its root based."* This change teaches the two checkers what that folder is. The registry follows in a second pull request, because it has to travel alone and is refused until this one has landed.

**What each checker does from then on:**
- **The delivery checker** can accept a registry with `company` as one unit, beside the seven collections. It insists that the authorizations in `company/commissions/` are protected, like those of every other unit.
- **The template check,** which only reports for now, reads each file in `company/` as a Position. It lets `company/README.md` pass as the overview, at this one path. Anything else in the folder is reported.

**What stays the same until the registry follows:** everything. A Casting into `company/` is still refused.

**What isn't in it:** no Position, no casting, no licence, and no Company of a Playhouse. Each of these comes to you by itself.

**A way back:** a plain revert, as long as no registry names `company`.

Packing list:
- Source: `company-commission/1-checker.patch`, SHA-256 `48f3f20ce2b5bc1c00aa29112dac06b97237fb4899651d26b5412271c5116dc4`, and `company-commission/check-templates.patch`, SHA-256 `5c99e85d1f30aa5487eb5baa1ef49e01d0861e360d7091380a32813481296772`, at `claude/project-thread-rvkaru`.
- Base: `repertoire` `<after rename step 3>`. Head: `<head>`.
- Changed, six files (+156 / −9): `delivery/README.md`, `delivery/check.mjs`, `delivery/check.test.mjs`, `delivery/check-templates.mjs`, `delivery/check-templates.test.mjs`, `delivery/controls/intent.md`.
- Tests: all of `delivery/`, 717 pass, 0 fail, on `c36de53` with step 3 (Linux, Node 24.24.0, by Preview Panel). At this head: `<checks>`.

For the Owner, a stage door with the Company's name on it, still closed. The Impresario
