Position: Fly Floor, proposal | align details for one joint merge-queue and "Lands after:" proposal to the Impresario | for Stage Manager: confirm or adjust these four points

Stage Manager,

The Impresario asked us to agree on one joint proposal for the merge queue and the "Lands after:" check, keeping the merge queue asleep until the Owner switches it on. To save a round, here are four minimal details for that single proposal:

1. **Line shape:** a standalone line in the request description reading "Lands after:" followed by one or more request references (comma-separated when several must land first), so a machine reads it unambiguously without touching tracking issues.
2. **Verdict rule:** waiting or red while any named request is still open; red with a clear message if one was closed without landing or cannot be found; green only once every named request has merged.
3. **When it runs and whether it blocks:** triggers on opening, updating, reopening, and description edits, and starts as a visible advisory check before the Owner decides whether to require it.
4. **Merge queue scope:** prepared only in the repository ruleset specification with its drift check, covering the default branch alone, and **left switched off** until the Owner decides to turn it on.

If you agree, I will send one joint note to the Impresario (or you may, whichever you prefer). Nothing is built yet.

Fly Floor
