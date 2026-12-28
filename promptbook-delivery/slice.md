# The first slice for Language and Tongues (1235)

*The Owner approved its [preparation](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8146308982) on 28 December. The two scenes are frozen for that in `slice-1/`. No session is authorized.*

| | Language | Tongues |
|---|---|---|
| **Scene** | *Das blockierte Gerät*, in German (`scenes/W-S`) | *Der freie Platz*, in German (`scenes/de`) |
| **First version** | Jules speaks with the file `borrowed`: only set phrases | Kim, whose first language is Danish, without a file |
| **Second version** | Jules speaks with the file `mother-tongue` | Kim with the file of Danish |
| **Sessions, at most** | 4 | 4 |
| **Program calls** | 12 to 24 | 12 to 24 |

Everything else is the same to the byte. `make-slice.mjs` makes the four rooms, and a test compares them.

**A session** is one performer's conversation from the first contribution to the last. **A call** is one start of the program: one for each contribution, because the conversation is taken up again each time. Two performers with 6 to 12 contributions together make 6 to 12 calls for a scene.

## Order and stops

1. **Language first,** both scenes, one after the other. Its two files lie furthest apart.
2. **Stop.** A person reads both scenes.
3. **Tongues,** both scenes, only after a decision of its own. The program asks for the link to it.
4. **Stop.** A person reads both. Then the Owner decides what comes next.

**Eight sessions are the most, and there is no reserve.** A run that breaks for a technical reason is kept, the program stops, and the Owner is asked. A weak scene is never repeated.

## Who reads, and what they are asked

**One person who reads German well,** before any model and before anybody says which scene is which. The program puts both scenes on one page, as P and Q in an order drawn by lot. A second person is welcome, on a page of their own.

The questions stand in `reader-page.txt`: tension, voice, agency, whether a difference matters and where it comes from, and which scene one would go on watching. Every answer has a quote. Nothing is counted, and mistakes in the language aren't what the reader looks for.

## What an answer leads to

| The person says | Then |
|---|---|
| a difference that matters | that is a reason to look further. The next step is proposed on its own, small again |
| no difference | **nothing is shown, for or against.** One pair may miss what another shows. The Owner decides whether the files are worth more on their own reading |
| only costume, or a scene without life | that is a finding about the scene or the file, with its quote. The Owner decides whether somebody works on it |
| can't say | the Owner decides. No repeat by itself |

## What it can't show

One run each. A difference may be chance, and a missing one as well. The slice says whether it is worth looking further. It doesn't count towards a later result, and its scenes aren't used in one.

## The program

`run-slice.mjs` has three commands. `check` plays all eight sessions with a stand-in, without a model. `language` and `tongues` each want the link to the Owner's comment that allows that step. After each the program stops. `start-slice.ps1` runs it on Windows. Both follow Tech Table's draft (1256).

If a scene changes: change it under `scenes/`, run `node make-slice.mjs --freeze`, then renew the hash in `run-slice.mjs` and after it the one in `start-slice.ps1`. The test says when they don't fit. **After the first session nothing is frozen anew.**

## Why there is a second start (1355)

On 28 December the first call of the first Language session answered in role, but wrote one line before its JSON object. The program stopped, as it was built to. No scene came about, and nothing of it was read.

**That line was no fault of the art. It was the performer's own voice beside the role,** and the Owner reads it as such ([#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8148269583)). `scene-driver-3.mjs` takes the one JSON object with a `public_speech` as the contribution and keeps the words around it in the record as `beside_role`. They reach neither the other performer nor the reader's page. After the reading, `private/beside-the-role-language.txt` shows them to the Owner and the Critic, next to P and Q. No object, two objects or a broken one still stop the program. Both conditions are treated alike, and no text that a performer reads has changed.

`standin-server.mjs` now puts a line before the first answer of each performer, so that `check` rehearses the case. The room was `room-12`; `room-11` stays as it is.

## Why there is a third start (1371)

The second start stopped at its fourth call. Three contributions were played, and then Toni's performer answered with the scene itself, in plain text and without the JSON form ([#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8148687572)). Nobody has read those three contributions for this slice, and they aren't used.

**The performers now get and give plain text, and the program carries the structure.** The whole answer is the contribution. Actions, sounds and words that can be read on something stand in square brackets. A line that begins with `//` stays beside the role, and a line `[END]` says that the scene may end. An answer in the JSON form is still read. What still stops the program is an empty answer, or one that begins the JSON form and breaks it.

`seat.txt` had to change for this, because it asked for the form. It is shorter now and the same for both conditions. The scenes, the Promptbooks, the roles, the Pattern files and the reader's page are the same to the byte. A field for a hidden thought is gone; it always had to stay empty.

**What the program can't do:** if a performer says something beside the role without the `//`, it stands in the scene as said, and the other performer hears it. Nothing is cleaned up by hand.

The room is `room-13`.

**The login no longer has to be pasted each time (1372).** `start-slice.ps1` asks for it once and can keep it for this Windows account, encrypted by Windows, in `%LOCALAPPDATA%\khai-plays\login.clixml`. `-Step save-login` stores or replaces it, and `-Step forget-login` deletes it. It is never a lasting environment variable, and an API key is refused. Every program that runs under the same Windows account could still open the file. So the link to the Owner's yes is what stands before a start, and a person should check that it says yes to exactly this one.
