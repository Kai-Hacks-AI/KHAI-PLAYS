# The Language test, parts 1 and 2: one command for each step

For the operator of #438 and for the Owner. Nothing here starts without the Owner's yes to [the request](../start-request/language.md).

| Step | What it does | Sessions | Afterwards |
|---|---|---:|---|
| `check` | compares the frozen files, asks both programs for their version, goes through all 70 sessions once with stand-ins on this machine, and draws the order of the scenes | none | |
| `first` | three retrievals: which files does somebody open? Then the five speaking scenes | 18 | |
| `speaking` | the blind reading of the five speaking scenes | 1 | **stop:** a person compares the order, see below |
| `alone` | the Pattern alone, and its reading | 2 | **stop:** a person reads whether the Pattern asked for missing material. If it did, stop and ask the Owner |
| `widths` | 15 scenes for hearing, reading, writing and thinking | 45 | |
| `readings` | their four blind readings | 4 | |

## The stop after `speaking`

`key.json` says which transcript had which file. The order in `blind/answer.md` is compared with it, and nothing else:

| Result | When | Then |
|---|---|---|
| Distinct | the order is fully right, and the two transcripts with the same file are recognized | go on |
| Neighbours blur | only neighbours are swapped, or the pair isn't recognized | go on |
| No effect | anything worse | the test ends here, and the result goes to the Owner |

A swap of the two transcripts with the same file is no mistake.

## What the program does and doesn't do

It starts no step twice and none before the one that precedes it. It stops at a changed file, another version, a failed receipt, a fault of the scene driver, an API key in the window, or a login that turns up in the results. It never judges a result. The order of the scenes and the start and end of each step stand in `results/state.json`.

**Not in here:** the nine everyday scenes and the five packets with Tongues files. The readings need them together.

**Room, logins and programs** are those of [the Tongues test](../tongues-run/README.md): `source` is a git clone that also holds the merge commit of #476, `programs/` lies beside it, and the reader's ChatGPT login lies in `codex-login/`. The room lies outside the user profile.

**On Windows,** `start-language.ps1` starts one step in the room `%PUBLIC%\khai-plays\room-1`. Copy it to `%PUBLIC%\khai-plays\start\` and run it in a normal PowerShell 7 window: `pwsh -ExecutionPolicy Bypass -File "$env:PUBLIC\khai-plays\start\start-language.ps1" <step>`. The step `codex-login` comes once before `first`. The script asks for the Claude token without showing it, and forgets it after the step.

**Before the first step,** let only this account, the system and the administrators into the rooms:

```powershell
icacls "$env:PUBLIC\khai-plays" /inheritance:r /grant:r "${env:USERNAME}:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F"
```

## One question for the report

*Where does the way somebody speaks, reads or listens cost one of them something, or threaten to? Quote it. If it only shows a manner, say so.* A person answers it from the transcripts that exist anyway. It decides nothing in the test and needs no session. It follows the Owner's word [on #217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8132647908) that a language belongs in a Play when it adds dramatic tension.
