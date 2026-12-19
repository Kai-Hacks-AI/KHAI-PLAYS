# Author checks

## Setup

Codex ran in a Windows PowerShell workspace. `node --version` returned `v24.20.0` and `npm.cmd --version` returned `12.2.3`.

The assembled Skill already had its locked dependencies installed. I used that installation and skipped `npm ci --ignore-scripts` to avoid changing the supplied Skill directory. The bundled tests used their default OS temporary directory for self-cleaning generated fixtures, outside the two specified directories.

## Commands and results

From the assembled Playwright Skill directory, I ran this mixed batch twice, once on the first draft and again after the content corrections.

```powershell
node scripts/check-object.ts ../../../../../handoff/work/play.md ../../../../../handoff/work/last-call.md ../../../../../handoff/work/second-name.md ../../../../../handoff/work/ticket-room.md ../../../../../handoff/work/slate.md ../../../../../handoff/work/closing-window.md ../../../../../handoff/work/bend-plan.md ../../../../../handoff/work/business-as-usual.md ../../../../../handoff/work/vale.md ../../../../../handoff/work/iona.md ../../../../../handoff/work/neri.md ../../../../../handoff/work/len.md
```

Both runs exited 0 and passed all 12 documents. The files comprised one Play, two Plots, four Personas, one Place, one Piece, one Process, one Plan and one Pitch.

- `npm.cmd test` exited 0 with 108 passes and zero failures, cancellations or skips.
- `npm.cmd run typecheck` exited 0.
- A PowerShell link check in `work` found every relative Markdown destination and confirmed that `play.md` directly links all 11 material files.

## Review and corrections

I reviewed both Plots against the Play's opening knowledge, the two exits, the boarding cutoff, and the Plan's starting progress. I made Vale's departure call the single cue that both closes the gate and releases the ferry, and specified what happens to anyone already aboard if red comes first. I added a possible offstage question at the bend so the consequence of an unfilled station can be heard. I gave Neri's father a name for the Persona's pressure cue. No structure errors required correction. The linked work was handed off as material for the Director.