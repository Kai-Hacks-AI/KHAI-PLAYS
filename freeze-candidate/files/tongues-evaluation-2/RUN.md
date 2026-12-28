# Running evaluation-2 on the Owner's machine

**Nothing here starts without the Owner's yes to the start request.** Only `check` may run before it. It calls no model.

The room is `%PUBLIC%\khai-plays\room-3`, outside the user profile. It holds `source` (a fresh clone of the frozen commit, with `core.autocrlf false`) and `programs` (Claude Code 2.1.358 and Codex 0.179.0). Save `start-evaluation-2.ps1` as `%PUBLIC%\khai-plays\start\start-evaluation-2.ps1`, compare its hash with the posted one, and run it in PowerShell 7. `-Step setup` makes the folders and says what is still missing.

**Before the first step,** let only this account, the system and the administrators into the rooms:

```powershell
icacls "$env:PUBLIC\khai-plays" /inheritance:r /grant:r "${env:USERNAME}:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F"
```

| Step | Sessions | What comes after it |
|---|---:|---|
| `check` | 0 | all 45 sessions once with stand-ins. It draws the order of the 18 runs and the scene the Owner may read |
| `codex-login` | 0 | the login for the readings, in a folder of its own |
| `reader` | 3 | **stop.** The program says for each language whether the reader may go on |
| `scenes` | 36 | 18 runs. `results\for-the-owner.txt` is ready: three transcripts without names of their versions |
| `readings` | 6 | the count, in `results\count.json`. **Stop.** |

If a language fails the reader's test, its scene isn't played and the two others must both agree. If two fail, the test ends.

**A step stops:** copy the last lines and report them. Only for a technical fault, `-Step again -Id <run or reading>` puts the failed one aside in `results\failed`, and the same step goes on where it stopped. The reserve allows two runs and one reading, each once. The program refuses to repeat a complete transcript or a complete answer, however weak it is.

**"NOT OPENED"** behind a run means that the performer never read the linked file. Report it. The run counts, and nobody repeats it.

**"CAN'T BE COUNTED"** means that the reader's answer doesn't have the asked form. A person looks at it, and the reading isn't repeated.

`private\owner-key.json` says which transcript is which. It stays closed until the Owner has answered or doesn't want to. Its hash is in the results.

## Before the freeze

`node freeze.mjs` builds the packets from `scenes/`, writes `SHA256SUMS`, and pins the list in the program and the program in the start script. After the hashes are posted, nothing changes any more. The tests are `node --test count.test.mjs scene-driver-2.test.mjs`.
