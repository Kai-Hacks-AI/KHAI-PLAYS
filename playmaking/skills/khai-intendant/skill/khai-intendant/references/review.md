# Review method

A review is of **one exact revision**. Name the head SHA and the base you compared it with. If either moves, the review no longer applies to the new revision.

## Read it yourself

- **Fetch the head and base locally** and read the diff (`git diff --stat`, then the files that matter). Count paths, renames and additions yourself rather than taking the description's numbers.
- **Treat merges as changes too.** For a merge commit, check what it actually brings in against its parents.
- **Read the material the change touches in the repository**, at that revision, and the House rules that govern it. At the time of writing these are:
  - the delivery rules, PLANs, controls and checker under `delivery/`;
  - the CI workflows under `.github/workflows/`;
  - the architecture, foundations, material, evaluation and rehearsal records under `playmaking/`;
  - Plays under `plays/`.

  Paths move as the House relocates, so search when a path no longer holds.

## What to check

- **Claims against verification.** Set every statement of the description, delivery note or self-assessment against what you can see. Mark each finding as verified (by you, and how) or as a claim (not verified, and why). A statement about something outside the repository, such as GitHub settings, rulesets or an unrun index, stays a claim until it is demonstrated.
- **Scope against ownership.** The change stays inside the unit and the commission that own it. Anything outside them is named and justified, or it blocks.
- **Evidence and provenance.**
  - Archived evidence, run records and captured snapshots record what happened. They stay byte-intact, and any correction or context sits beside them.
  - Provenance keeps precise identity (repository, revision, path), even when a link no longer resolves.
- **Contracts.** When a change removes or alters a dependency, an interface or a required selection, say what the material now promises and what its hosts must now supply. Ask for the effect to be verified with the House's own tooling.
- **Protection.** A control is shown by a refused attempt, not by its configuration.
  - A check that the change under review can itself alter or run is not an independent control.
  - A plan that relies on a baseline refuses work whose baseline is stale.

## Writing the review

1. Start with the revision and your recommendation: approve, approve with conditions, or request changes.
2. Then list what would block approval, each with what you would ask for instead.
3. Then what you could not verify.
4. Then what is sound.

Keep it short enough to read once.
