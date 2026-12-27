# Start of a lens writing session by hand

*For the operator. The author never sees this folder. Nothing here starts a session by itself.*

`start-lens.ps1` is sections 1 to 3 of Tech Table's [923](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8107367348) as one file, with five corrections. Steps 0 and 4 stay as they are there.

1. The first message is fetched from the repository. As posted, the page wanted it in a room that must not exist yet.
2. When the time limit is reached, the program and everything it started are stopped, and the record of that message is written first.
3. A message that ends with an error, or without a result, stops the session even if the exit code is 0.
4. The session stops if the Playwright Skill wasn't loaded.
5. The record also names the Skills and the kind of login that the program saw. `api_key_source` has to be `none`.

In a new PowerShell 7 window, after the login:

```powershell
. .\start-lens.ps1
$id = Start-Turn 1 $null
```

For Andersen the folder [`manual-start-andersen`](../manual-start-andersen) holds the same page with its own values. The two files for the try-out are the same there.

The program is the one that the BASS runs install in `C:\khai-bass\claude` ([925](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8107608559)), so that folder has to stay until the lens sessions are over.

## The try-out without a model

`try-start.ps1` goes through `start-lens.ps1` once with the real Claude Code. `tryout-standin.mjs` answers in place of the model, on this machine. It makes the room of the real session, has eight tool calls tried, sends a second message, lets a third one run into the time limit, and removes the room again. It takes the values from `start-lens.ps1`, so it works for both lenses.

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File .\try-start.ps1
```

It needs no login and refuses to start where one is set. The last line is `TRY-OUT PASSED` or `TRY-OUT FAILED`.

Tried on Linux with PowerShell 7 and Claude Code 2.1.358. Earlier, `start-lens.ps1` was tried there with a stand-in for the program: a good message, one that ends with an error, one over the time limit and one that breaks off. On Windows the try-out [passed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8118878230) with the values for Grimm. Start it from a normal PowerShell 7 window and never from Git Bash, because Git Bash brings another `tar`.
