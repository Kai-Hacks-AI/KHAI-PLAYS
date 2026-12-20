# Author checks

## Setup

Codex authored the Play in a Windows PowerShell workspace. Checker runtime was Node.js `v24.20.0` with npm `12.2.3`. The execution environment did not expose a more specific model identifier.

The mixed and explicit object checks ran from the original assembled Playwright Skill directory. To leave that directory untouched, I copied the Skill's package manifests, scripts and references to a temporary `handoff/.checker` directory for dependency installation, checker self-tests and typechecking. npm used its normal cache, and the unchanged checker self-tests used their own operating-system temporary fixture directories. The Play uses only the brief and the assembled Skill's authoring references.

## Commands and results

- `npm.cmd ci --ignore-scripts --prefix 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/.checker'` exited 0 and installed 39 packages. npm reported 0 vulnerabilities.
- `npm.cmd test` from the temporary checker directory exited 0, with 108 passes and 0 failures, skips or cancellations.
- `npm.cmd run typecheck` from the temporary checker directory exited 0 with no TypeScript diagnostics.
- The final mixed object check exited 0. All 12 authored files passed, including the Pitch.

```powershell
node scripts/check-object.ts 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/play.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/two-names.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/the-latch.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/jo.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/sal.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/fen.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/ada.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/quay-annex.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/door-slate.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/make-the-crossing.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/keep-the-side-door.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/workaday-tenderness.md'
```

- The explicit Plan check exited 0. Both Plans passed.

```powershell
node scripts/check-object.ts --type plan 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/make-the-crossing.md' 'C:/Users/kai/Documents/KHAI-PLAYS/.ferry-eval/handoff/work/keep-the-side-door.md'
```

- The additional PowerShell link check scanned relative Markdown links in `work`, checked the linked paths, traversed links from `play.md` and compared the Pitch headings with the reference. It exited 0 and verified 32 links and all 12 reachable files. 

## Corrections and author review

The initial mixed check and explicit Plan check exited 1. Each Plan had a free-standing paragraph below its target list and the checker requires every block in that section to be a list item. I moved the interpretation paragraphs to Implementation and reran both checks successfully. I also made Jo's availability after the shore report explicit, simplified the ferry decision to clearance or cancellation at the call, and specified one observable physical Tell for Fen before checking the final files.

I traced the authored conditions for cancellation, departure without a volunteer, and departure with a volunteer. The first knock comes before Jo can leave the quay desk, whether the gate opened or stayed closed. A passenger may answer the knock without undertaking the shift, and an offer recorded on the slate may go unfulfilled. The Plan targets can record those outcomes separately. This was an author review of the material for play.
