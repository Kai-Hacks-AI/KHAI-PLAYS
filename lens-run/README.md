# The lens tests, one command for each step

For the operator of #473 and for the Owner. *No author of a lens may see this folder.* Nothing here starts without the Owner's yes to [the request](../start-request/lenses.md).

`node lens-run/lenses.mjs <grimm|andersen> <step>`

| Step | What it does | Grimm | Andersen | Afterwards |
|---|---|---:|---:|---|
| `check` | compares the frozen files, the cast lens and the reader's texts, asks both programs for their version, goes through the whole test once with stand-ins, and draws the order | – | – | |
| `reader-1` | the reader's first check | 1 | 1 | **stop:** a person compares |
| `reader-2` | the second check | 1 | 1 | **stop:** a person compares |
| `alone` | the lens alone, and its reading | 2 | 2 | **stop:** missing material or something borrowed ends the test, and the Owner is asked |
| `scenes` | the runs with a scene, in the order drawn | 4 | 6 | nobody reads them yet |
| `facts` | one reading for each run: are the facts kept, is anything borrowed? | 4 | 6 | **stop:** something borrowed ends the test, and the Owner is asked |
| `moves` | two readings for each run, and the one about the tones | 9 | 13 | then the counting |
| | | **21** | **29** | |

Grimm goes first. Andersen's `scenes` step also plays the Grimm lens.

## The two stops for the reader

`answer.md` says for each of four texts which moves it has. The key says which two texts are by the lens's own storytellers. The reader passes if its quotes are word for word, and at least three of the lens's five moves turn up more often in these two texts than in the two others. Moves that don't are dropped and count nowhere. After the first check an unclear line may be reworded once. That changes the frozen files, so stop and tell Preview Panel first: the first check itself is not made again. After the second nothing changes any more. A failed check isn't repeated.

## The room

It lies outside the user profile, because the isolation check refuses a folder with the Owner's own settings above it. Every session is told the path of its folder. So no part of the path names the lens, the run or a person, and `check` stops if one does.

| Folder | What it holds |
|---|---|
| `source/` | a git clone at the commit named in the request |
| `programs/` | Claude Code 2.1.358 and Codex 0.179.0, as for the Tongues test |
| `codex-login/` | the reader's ChatGPT login. Delete it when the test is over |
| `lenses/grimm/`, `lenses/andersen/` | `play.md`, `process/`, `position/` and `pitch/` of the cast lens, without the Sourcebook |
| `texts-grimm-1/`, `texts-grimm-2/`, the same for Andersen | the four `.txt` texts of each check, as cut for the reader |

The lens comes out of git like this, in PowerShell 7 and from the room, with the merge commit of the lens:

```powershell
New-Item -ItemType Directory lenses\grimm | Out-Null
git -C source archive --format=tar -o "$PWD\grimm.tar" "<commit>:patterns/grimm" play.md process position pitch
tar -xf grimm.tar -C lenses\grimm
```

**On Windows** the room is `%PUBLIC%\khai-plays\room-2`, and `start-lenses.ps1` starts one step. After `source/` and `programs/` are there, `setup` does the rest of the room: `… start-lenses.ps1 grimm setup -TextsDir <folder with texts-grimm-1 and texts-grimm-2> -LensCommit <merge commit>`. It copies the texts and fetches the lens, and it refuses a folder that isn't empty. Set up Grimm before Andersen, because Andersen's test needs both lenses. Tech Table wrote this step (1096). Copy it to `%PUBLIC%\khai-plays\start\` and run it in a normal PowerShell 7 window: `pwsh -ExecutionPolicy Bypass -File $env:PUBLIC\khai-plays\start\start-lenses.ps1 grimm check`. The step `codex-login` comes once before `reader-1`. For `alone` and `scenes` the script asks for the Claude token without showing it, and forgets it after the step.

## What the program does and doesn't do

It starts no step twice and none before the one that precedes it. It stops at a changed file, another version, a failed receipt, an API key in the window, or a login that turns up in the results. It never judges a result.

The folder of the Grimm test is `1/`, and that of the Andersen test is `2/`. **The reader's texts and their keys stay in its `private/`.** Only its `results/` goes into the record. The answers of the two checks may quote up to 40 words of a text.
