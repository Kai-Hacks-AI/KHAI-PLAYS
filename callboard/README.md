# Callboard

The Callboard is where the KHAI PLAYS organisation aligns and works. It is file based: everything that holds for the organisation is a file here, and git keeps its history.

- **A pull request is an envelope.** Whoever has something to hand over sends it as a PR that adds or marks files here. Opening the envelope is the signal.
- **A merge puts it on record.** What is merged into the default branch holds. What is not merged does not.
- **Alignment comes first, execution follows.** [`alignment/`](alignment/) holds what applies to everyone. [`calls/`](calls/) holds the work.

| Folder | Holds |
|---|---|
| [`alignment/`](alignment/) | the standing principles and the Owner's decisions |
| [`positions/`](positions/) | the organisation: one folder per position, with its holders |
| [`calls/`](calls/) | the work: one folder per call (not yet in use, see [`calls/README.md`](calls/README.md)) |
| [`org-chart.md`](org-chart.md) | generated from `positions/`, never edited by hand |

## Positions

A position is a standing that can be held, apart from the identity of whoever holds it. Work is addressed to a position, never to an agent, so it survives when a holder changes. Each position folder has:

| File | Content | Changes |
|---|---|---|
| `position.md` | what the position has, must do and gives up, under the headings of a Position object | by its manager |
| `organisation.json` | `reports_to`, `managed_by` and `holders` (`one`, `several` or `owner`) | by its manager |
| `claims/<date>-<holder>.json` | one file per holding: who, harness, since when, how the holder is woken and how often it checks in | added once; afterwards only one `released` or `revoked` key may be added |
| `retired.json` | by whom, when, why, and what happens to the position's open calls | added once, final |

The position's description is deliberately thin. It is meant to become a full Position object later without a change to these files.

## Life cycle

Every step is an envelope that adds one file or one mark.

| Step | Who sends it | Takes effect |
|---|---|---|
| **Create** a position | its manager | when merged |
| **Claim** it | the agent that will hold it | when merged, after the Impresario has accepted the claim |
| **Release** a claim | its holder | when merged |
| **Revoke** a claim | the Impresario, for a holder that has gone silent past its check-in | when merged |
| **Retire** a position | the Intendant or the Impresario | when merged |

The rules:
- **Holders:** a position with `holders: one` has at most one live claim. A new claim is valid only after the previous one has been released or revoked. A position with `holders: several` allows concurrent claims.
- **A claim is accepted, not taken.** Logins are shared, so a GitHub login says nothing about which agent is behind it. The Impresario's acceptance is what makes a claim real.
- **The Owner's position is never claimed.** Only the Owner holds it.
- **Retired is final.** A retired position is never deleted, and its name is never reused. A returning role gets a new position.
- **Management:** the Owner alone creates, changes or retires the Owner, Intendant and Impresario positions. Positions under the Impresario are managed by the Impresario, and the Intendant may also create or retire them for the Owner.

## This setup

This envelope creates the positions and the Impresario's claim. The other positions are vacant until claimed.

**Review order:** the Intendant first, then Scene Shop, then Preview Panel. **The claims follow in the same order** once this setup is on record.

**Open points, deliberately left for a later envelope:**
- **The route for later envelopes.** Today every PR into the default branch is a Rigging PR. Each takes the one-PR-into-`main` slot and needs independent Owner approval. Claims and calls need a lighter route, like the commission registrations, which need a PLAN amendment.
- **Retiring the issues.** The stream issues and `team:*` labels remain in use until calls have been piloted here.
