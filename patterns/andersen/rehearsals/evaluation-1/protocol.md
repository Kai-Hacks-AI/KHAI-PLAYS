# Andersen lens evaluation-1, protocol

- **Plan and commission:** #473
- **The Owner's start:** https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143826393
- **Lens under test:** `patterns/andersen` at `1a20127277`
- **Runs:** `claude-opus-5-6`, effort medium, Claude Code 2.1.358. **Readings:** `gpt-6.2-astra`, effort medium, Codex 0.179.0. Both with a subscription login, without an API key
- Sessions: 1. Every receipt says PASS. Ended by the time limit: none. Host: win32 10.0.26300, Node v24.20.0. Order of the runs: run-4, run-1, run-2, run-3, run-6, run-5.
- **Reserve used:** none

## Order and times

| Step | Started | Ended |
|---|---|---|
| `reader-1` | 2026-12-28T08:10:32.652Z | 2026-12-28T08:11:14.499Z |

## Stops

- After `reader-1`, 28 December 2026: 0 of 5 moves were found more often in the lens's own texts, and the plan asks for 3 ([stop](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8143871479)). The Owner's start said to stop if the first check fails.

## The reader's own texts

The eight texts of the two checks, their key and the reader's answers about them stay on the operator's machine. `left-out.json` has the hashes of the answers. The hashes of the eight texts were posted on #473 before the first session.

## Redactions

None. The scan for logins at the end of each step found nothing.

## Checking this record

- The results as the test left them: `SHA256SUMS-room`, SHA-256 `ae19d4b3b2b3b321c546e75e9a5261373e4fa1598ce8c5a5843b4f4738220058`. The files in `left-out.json` are not here. Every other file agrees with it.
- Frozen inputs: `SHA256SUMS-inputs`, SHA-256 `f86ce53c28e472afd1a6ceda81f063b12cfc8c7da4316c9fe434140238210dd7`.
- Everything else: `SHA256SUMS-results`, SHA-256 `3262e13cdca269f3052bd255a6a99563de2edd412d3097d9da2d0f4b0183ed4a`.

```sh
sha256sum -c --quiet SHA256SUMS-results
cd inputs && sha256sum -c --quiet ../SHA256SUMS-inputs
```
