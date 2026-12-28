# Grimm lens evaluation-1, protocol

- **Plan and commission:** #473
- **The Owner's start:** https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8142948485
- **Lens under test:** `patterns/grimm` at `49c542b477`
- **Runs:** `claude-opus-5-6`, effort medium, Claude Code 2.1.358. **Readings:** `gpt-6.2-astra`, effort medium, Codex 0.179.0. Both with a subscription login, without an API key
- Sessions: 1. Every receipt says PASS. Ended by the time limit: none. Host: win32 10.0.26300, Node v24.20.0. Order of the runs: run-2, run-3, run-4, run-1.
- **Reserve used:** none

## Order and times

| Step | Started | Ended |
|---|---|---|
| `reader-1` | 2026-12-28T07:37:32.010Z | 2026-12-28T07:38:22.642Z |

## Stops

- After `reader-1`, 28 December 2026: 2 of 5 moves were found more often in the lens's own texts, and the plan asks for 3 ([stop](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143134926)). The Owner kept `reader-2` and all runs on hold ([decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143198539)).
- The Owner accepted *Not established*, without a rerun. Whether the lens opens is a separate, artistic decision ([decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143826393)).

## The reader's own texts

The eight texts of the two checks, their key and the reader's answers about them stay on the operator's machine. `left-out.json` has the hashes of the answers. The hashes of the eight texts were posted on #473 before the first session.

## Redactions

None. The scan for logins at the end of each step found nothing.

## Checking this record

- The results as the test left them: `SHA256SUMS-room`, SHA-256 `e5bdeeb92272c7d41b5e3c3fcf68d2fc191de7f5b54d037e46c9ef38e85f9a3d`. The files in `left-out.json` are not here. Every other file agrees with it.
- Frozen inputs: `SHA256SUMS-inputs`, SHA-256 `e3e27e743434b1dc8251fd5565e455c10fbdd0c1797dd3283c1839569bab272e`.
- Everything else: `SHA256SUMS-results`, SHA-256 `2c10b54904548159d9598f039a6d0e1efbd40bc92df0d7ed5064d1c2a3b2029c`.

```sh
sha256sum -c --quiet SHA256SUMS-results
cd inputs && sha256sum -c --quiet ../SHA256SUMS-inputs
```
