# The BASS reading stage, one command for each step

For the operator of #363. The Owner [released](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/427#issuecomment-8115736725) 4 calibration sessions and 8 blind readings for the Playwright's four runs, and nothing beyond them. `bass-reading.mjs` starts exactly these twelve.

| Step | What it does | Sessions |
|---|---|---:|
| `check <folder with the copies>` | compares the 32 files of K, L, M and N with the posted hashes, builds the twelve packets, sends each one once to a stand-in on this machine, and draws the order | none |
| `calibrate` | our good and our poor pilot, once for quality and once with the key. The good one must score higher both times | 4 |
| `read` | K, L, M and N, first quality, then with the key. Only after a calibration that passed | 8 |
| `show` | prints the table once more | none |

**The reader** is `gpt-6.2-astra` in Codex 0.179.0, effort medium, a fresh session for each packet. It gets the whole packet as one message and no file, so there is nothing else to read. The packets come from [`grader-packets/`](../grader-packets) and the definition from its own commit `7596e72`.

**Blind.** Words that show the level, such as the name of a checker or the folder of the run, become `[removed]` in the reader's copy. The four pilots get letters of their own, drawn at `check`. The program doesn't know which level K, L, M or N had.

**What it prints:** letters, numbers and hashes. The answers with their quotes stay in `results/`. `danish` is always UNKNOWN, whatever the reader says.

**It stops** at a changed file, another version, an API key in the window, a failed receipt, a calibration that doesn't hold, or a login that turns up in the results. No step starts twice. A sheet without a valid quote is reported and not asked again, because the released number has no room for it.

Tried on Linux with Node 24 and the real Codex, with invented logins and stand-ins: the good way, a calibration that fails, a sheet with an invented quote, a changed file. Windows and the real model are untried.

## Opening the letters

`open-letters.mjs` does it without the sealed key: `conditions.json` lists the files of each run, and its hash was posted before the reading. It calls no model and prints no text of a run.

| Step | What it does |
|---|---|
| `before <folder with the copies>` | compares the results with the posted hash, and looks for links that the scoring program can't see |
| `open <results folder of the four runs>` | prints which letter was which level, the full table and the summary for the Owner |

The wording of the summary was fixed before anyone knew the letters. Tried on Linux with invented files, in all 24 possible orders.
