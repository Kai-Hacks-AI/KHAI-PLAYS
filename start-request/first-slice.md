# For the Owner: may the first four Language sessions start again?

**The start you authorized stopped at its first call, before there was a scene.** The performer had put one line before its answer in the agreed form, and our program refused that. It now accepts the answer and keeps the line in the record, apart from the scene. The scene and everything a performer reads are the same. Your first yes was for one start, so this one needs its own.

**May two short scenes be played, four model sessions in all, and then read by a person?** You approved [the preparation](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8146308982) on 28 December. This is the start of the first half. The other four, for Tongues, come to you as a question of their own after the reading.

| Your answer | What happens |
|---|---|
| **"Yes, Language"** | the Impresario starts four sessions. Then the program stops, and the page for the reader is there |
| **"Not yet"** | nothing starts |

## What is played

***Das blockierte Gerät.*** Jules wants a printout today from a copier that is blocked. Toni looks after the room and has to decide whether it stays closed until tomorrow. Neither has a line to say, and nothing says how it ends. [The scene](../promptbook-delivery/scenes/W-S).

It is played twice. Everything is the same except one file for Jules: once German is a language of borrowed phrases, once it is the mother tongue.

| | |
|---|---|
| **Sessions** | 4 now, 8 at the very most with Tongues. No reserve |
| **Program calls** | 12 to 24 now, 24 to 48 with Tongues. One more was used in the stopped start |
| **Who plays** | `claude-opus-5-6` at medium effort, Claude Code 2.1.358, on your subscription |
| **Time** | each scene at most 60 minutes |

**Why other numbers stood elsewhere:** Tech Table's 50 to 76 calls were for our older plan of ten sessions. It had a Director in the Language scenes, who was called before every contribution, and a question to each performer after the Tongues scenes. Both are gone.

## Who reads

One person who reads German well, about fifteen minutes. **That can be you.** The page shows the two scenes as P and Q, in an order drawn by lot, and [asks](../promptbook-delivery/reader-page.txt) about tension, voice, agency and what you would go on watching, always with a quote. Which is which comes only after the answer. [This sheet](../promptbook-delivery/reader-sheet.md) helps with it.

**If there is no difference, that says nothing against the artistic value of the files.** It is one pair of scenes. A difference may be chance too.

## The stops

1. **A fault of the machine, the login or the form of an answer:** the program stops and keeps everything. It can't repeat anything, and you are asked.
2. **After Language:** always. Tongues doesn't start without the link to a new yes from you.
3. **A weak scene** stays as it is.

## What is ready

- **All eight sessions went through** on Linux with the real program and a stand-in for the model: 48 calls, the most there can be.
- **The scenes are frozen for preparation:** 37 files on a list of hashes, and the program stops if one of them changes.

- **Scene Shop has read both scenes** and [wants no change](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8146580592).

- **The case that stopped us is now rehearsed:** in all eight sessions the stand-in puts a line before each performer's first answer, and the line stays out of the scene.
- **The name of the model is right.** It is the one in the records of our earlier real sessions.

**Still missing before your answer counts:** Tech Table's check of the change, and a new check on Windows in `room-12`.

## What a yes doesn't cover

Tongues, a repeat, a reading by a model, a change to the Pattern files, a Casting or an Opening. The larger plans stay on hold, and nothing from here counts in them.

---

# For the operator

| File | SHA-256 |
|---|---|
| `promptbook-delivery/slice-1/SHA256SUMS` | `586ee20c92231e0a04f06eaac41a46d59bfd18155342233f29dde86d4d20073f` |
| `promptbook-delivery/run-slice.mjs` | `72ec9bd57f99185c648d7facf12a998e8545d599881ae5c71dbb62c8649c109d` |
| `promptbook-delivery/start-slice.ps1` | `9aea33d2b0d84acb5acee84b2fef3600eda9f4c5a42440dbde68ea788874e6da` |

Save `start-slice.ps1` as `%PUBLIC%\khai-plays\start\start-slice.ps1`. The room is `%PUBLIC%\khai-plays\room-12`. Take the frozen commit, `a25488e6a6e85bfa821c09668d4632a7d092dd62`.

```powershell
$start = "$env:PUBLIC\khai-plays\start\start-slice.ps1"
$room = "$env:PUBLIC\khai-plays\room-12"
pwsh -File $start -Step setup
git -c core.autocrlf=false clone --no-checkout https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git "$room\source"
git -C "$room\source" config core.autocrlf false
git -C "$room\source" checkout --detach <commit>
npm install --prefix "$room\programs" @anthropic-ai/claude-code@2.1.358
node "$room\programs\node_modules\@anthropic-ai\claude-code\install.cjs"   # places the real program if npm left only a placeholder
pwsh -File $start -Step setup      # now it finds the program and compares its hash
pwsh -File $start -Step check      # no model
```

**Only after the Owner's yes:**

```powershell
pwsh -File $start -Step language -Yes <link to the Owner's comment>
```

- Give the reader `results\for-the-reader-language.txt` and `reader-sheet.md`, and nothing else. Post the hash in `results\key-language.sha256` before the reading, and open `private\key-language.json` only after it.
- If the screen says that files weren't opened, report it after the reading. It stands as it is.
- Only `results` enters the record, and `private\key-language.json` after the reading. The login never does: the program looks for it in every file.
