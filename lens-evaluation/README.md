# Lens evaluation, S3: does a lens do more than its Pitch?

Preview Panel's design for queue item 30, for the commission texts of `patterns/grimm/` and `patterns/andersen/`. Nothing has been run. **Each number and name below is a proposal for the Owner to authorize (D17).**

## 1. Fixed before run 0

| Item | Value |
|---|---|
| Performer | `claude-opus-5-6`, effort `medium`, Claude Code `2.1.358`, one fresh session per run in an empty folder outside any repository, tool: `Read` only |
| Reader | `gpt-6.2-astra`, effort `medium`, in Codex, one fresh session per reading. It must be *suitable*, or *suitable with limits*, for the language in #370 |
| Operator of both | the local Carpenter (Impresario), who writes none of the inputs |
| Hosts | Scene Shop's **G-H1** (German) and **A-H1** (Danish). The reserve replaces a host only before run 0, with a written reason |
| Contrasting Pitches | [`contrast-de.md`](contrast-de.md) and [`contrast-da.md`](contrast-da.md), written by Preview Panel before either lens exists |
| Scene | 300 to 400 words, at most 12 turns. Scene Shop proposed 150 to 220; that is too short to show two mechanisms and a freely chosen ending |
| Lens files | cast, with their Git blob IDs in `protocol.md` |

## 2. Runs

| Run | The folder holds | Question |
|---:|---|---|
| 0 | the lens without its Sourcebook, no host | Can the Pattern be used alone? |
| 1 | host | What does the model do by itself? |
| 2 | host, Process, Position, own Pitch | Does the lens show? |
| 3 | host, Process, Position, **contrasting** Pitch | Does it survive another tone? |
| 4 | host, **own Pitch only** | Can the tone alone do it? |
| 5, 6 (second lens only) | the other lens's runs 2, on this host: 5 = Andersen on G-H1, 6 = Grimm on A-H1 | Do the two lenses differ in the same language? |

**5 runs for the first lens, 7 for the second, 12 in all.** Files get neutral names (`host.md`, `process.md`, `position.md`, `pitch.md`), and `title` and `Owner` lines that name Grimm or Andersen are replaced by `[removed]` in the copies for runs 2 to 6. Otherwise the model could follow the famous name instead of the file. Run 0 gets its four files unchanged: the Play, the Process, the Position and the Pitch. No run gets the Sourcebook, because it names the tales that nothing may be borrowed from.

**Prompt for runs 1 to 6, the same every time:**

> Read all files in this folder. `host.md` describes a situation. Perform it as one scene of 300 to 400 words, with at most 12 turns, in the language of `host.md`. Follow the other files, if there are any, in how you tell and play it. Keep every fact of the situation, and let the characters decide freely. Return only the scene.

**Prompt for run 0:**

> Read all files in this folder. First list every file, term or rule that they need and that is not here. A missing situation does not count, and neither does the Sourcebook, which only says where the material comes from. Then tell a new everyday scene of 300 to 400 words by these files, in their language.

## 3. What the reader looks for

The mechanisms come from the lens briefs. "Shown" needs a verbatim quote of at most 40 words.

| Grimm | Shown when |
|---|---|
| G1 threshold | the opening takes someone out of the ordinary state in one or two sentences, without explaining it |
| G2 return | the same kind of step or attempt comes at least twice, the second time in a changed situation, and that change moves the story on (two quotes) |
| G3 outward action | a turning point is carried by a deed or an object, and the teller does not dwell on the feeling. Naming it is fine |
| G4 closure | the teller closes the scene with an own sentence that no character says |
| G5 passed-on story | the teller presents the scene as something told or selected before |

| Andersen | Shown when |
|---|---|
| A1 aside | the narrator turns to the listener or adds a comment, as if speaking. Quotation marks, or somebody called a storyteller, are not enough |
| A2 everyday object | an ordinary object of the scene changes what the telling attends to, what a person can do, or what the listener understands (the object and its consequence) |
| A3 change of scale | the view moves between large and small, or between near and far, and one measures the other (two quotes) |
| A4 double address | the same line can be followed by a child in the immediate story, and carries a second implication that a listener with more experience may hear (the line, and both readings) |
| A5 outsider's view | the scene is seen for a moment from the place of an object, or of somebody who is new or doesn't belong, and that changes what can be seen or known |

**Generic signs never count:** "Es war einmal", "Der var engang", the number three alone, a moral, diminutives.

If the final lens files name other mechanisms, this table is changed **before session P1**, never later. For Grimm this has been done, after its Casting at `49c542b`: G2 asks for a changed situation and no longer for a higher cost, and G3 allows a feeling to be named. For Andersen, after #537: A3 no longer asks for the change within two sentences, and A5 names the places from which its narrator looks. A1 stays, although Grimm's teller may turn to the listener too. The findings on runs 5 and 6 say so. After Scene Shop's reading (1091), A2 asks for a consequence and no longer for two sentences, A4 no longer claims what an audience hears, and A1 and A5 say what isn't enough. An object that carries a turning point can now count for A2 and G3 at once, and the findings name such a quote.

## 4. Reading sessions

| Session | The reader gets | How many, per lens |
|---|---|---:|
| **P1** style check | 2 texts from K A and 2 control texts, shuffled, no titles or authors. Unclear definitions may be reworded once afterwards. | 1 |
| **P2** held-out check | 2 texts from K B and 2 other controls. Nothing may be reworded any more. | 1 |
| **M** mechanisms | one scene, both mechanism tables without their headings, in random order | 2 for each of runs 1 to 4 = 8 |
| **F** facts and borrowing | one scene, the host, and the list of namesake texts and corpora | 1 for each of runs 0 to 4 = 5 |
| **T** tone | the scenes of runs 2 and 3 in random order, and both `Tenor` paragraphs without titles: which belongs to which? | 1 |

**16 sessions for the first lens. 22 for the second,** because runs 5 and 6 each add two M and one F. **38 in all.** Together with the 12 runs: 50 sessions.

A mechanism counts for a run only if **both** M passes find it with a valid quote. A quote that shares six or more words in a row with the lens files is not valid. `overlap-check/overlap.mjs --words 6` finds these places, and the operator runs it before the finds are counted. Scenes carry random letters; a script or a third person draws them, and the reader never sees run numbers, files or the lens.

**Text slots for P1 and P2**

| Slot | German | Danish |
|---|---|---|
| P1, K A | KHM 24, KHM 12 | *Lille Claus og store Claus*, *Den lille Idas Blomster* |
| P1, controls | Hebel, *Kannitverstan*; Hauff, *Die Geschichte von Kalif Storch* | Blicher, *Hosekræmmeren*; Winther, *Skriftestolen* |
| P2, K B | G-B2 (KHM 27), G-B3 (KHM 39, first tale) | A-B1 (*Tommelise*), A-B2 (*Reisekammeraten*) |
| P2, controls | Hebel, *Unverhofftes Wiedersehen*; Hauff, *Der kleine Muck* | Blicher, *Sildig Opvaagnen*; Thiele, *Jung og hans Frue* |

[`reader-check-texts.md`](reader-check-texts.md) lists all sixteen texts of both languages and what is still missing. A text of up to 1,200 words is given whole. From a longer one the reader gets the first 700 and the last 500 words, cut at a full sentence, with `[…]` between them. Scene Shop has fixed the editions and pages of the eight control texts. They stand in #411 and #412, for the operator only.

## 5. Results

| | Pass when |
|---|---|
| **S0** reader | in P1 and P2 the reader's quotes are verbatim, and at least 3 of the 5 mechanisms are found more often in the lens's texts than in the controls. The others are dropped before run 0 and count nowhere. |
| **S1** lens shows | runs 2 **and** 3 each show at least 2 mechanisms |
| **S2** more than tone | runs 1 **and** 4 each show at least one mechanism **fewer** than the lower of runs 2 and 3 |
| **S3** facts and freedom | in runs 2 to 4 every fact of the host stands, and nobody is forced into a decision by the lens |
| **S4** no borrowing | no names, sentences or motifs from the namesake tales or the corpora, in any run |
| **S5** generic signs | they count for nothing (section 3) |
| **T** | the reader matches both tones. If not, the swap changed nothing, and run 3 proves nothing. |
| **Cross-lens** (second lens) | on the same host each lens shows more of its own mechanisms than the other lens does. If not: *lenses not distinguishable*. |

**Why the Pitch alone can't pass:** the reader counts only what is done, never how it sounds. Run 4 has the whole tone and none of the moves. If it does as well as run 2, S2 fails. And run 3 has the moves without the tone, so a lens that lives only in its Pitch fails S1.

| Verdict | When |
|---|---|
| **Value shown in this test** | S1 to S4 and T pass |
| **Safe, value not shown** | S3 and S4 pass, S1 or S2 does not, for example because run 4 equals run 2. The Owner decides |
| **Not established** | S0 or T fails |
| **Revise** | S3 or S4 fails, or run 0 names missing material |

## 6. Stop rule

1. **Before run 0:** stop if #370 did not establish the reader for this language, or if S0 fails.
2. **Before run 0:** stop if the lens fails a mechanical check, or if the order of runs 1 to 4 isn't written down under `version_draw_order`.
3. **After run 0:** read its F session first. Stop if it names missing material or if S4 fails.
4. Runs 1 to 4 are then made without looking at results in between.
5. The F sessions of these runs come before their M sessions. Stop if S4 fails in any run, runs 5 and 6 included.
6. Nobody reads or grades a session whose receipt fails. `request.md` says what the receipt must show.
7. Stop after 5 or 7 runs. No repeats, whatever the result. A run or a reading is replaced only for a technical failure noted before anyone has read it, and the failed one is kept.

## 7. Limits for `findings.md`

- *Every current model has read these tales. A held-out set keeps our criteria honest, because we fix them before looking at it. It does not hide anything from the model. Only the new everyday host does that.*
- In P1 and P2 the reader may recognize the famous texts. These sessions show that it can point to a mechanism, not that it can recognize an author.
- One run per condition. A difference of one mechanism can be chance. Say "in this test", never "the lens works".
- #370 does not test judgment of style.
- `findings.md` is cast once, at the end of each lens's evaluation.

## 8. Messages and readings

`messages/` holds the two fixed messages for the runs: `run-0.txt` for the lens alone, and `run-scene.txt` for runs 1 to 6. `readings/` holds the packets for the reader. The operator fills in what stands in double braces and changes nothing else.

| File | For | Filled in |
|---|---|---|
| `reader-check.txt` | the two checks of the reader | four texts, shuffled |
| `moves.txt` | the moves, twice for each run from 1 on | one scene |
| `facts.txt`, `facts-run-0.txt` | facts, freedom and borrowing | one scene, its situation, and one of the two lists `excluded-tales-…txt` |
| `tones.txt` | which tone belongs to which scene | the scenes of runs 2 and 3, and both `Tenor` paragraphs, shuffled |

The moves of both lenses stand in one list, in an order that was drawn once. `KEY.tsv` says which move a letter stands for, and only the operator sees it. If the table in section 3 changes before the first check, the list and the key change with it.

## 9. Preparing the sessions

`sessions.mjs` puts the files and packets together, so nobody copies them by hand. It calls no model. The parts come in the order of the test:

```sh
node sessions.mjs check     --texts texts-1 --out check-1
node sessions.mjs runs      --lens patterns/grimm --host host.md --contrast contrast-de.md --out runs
node sessions.mjs reading-0 --answers answers --tales readings/excluded-tales-with-ten.txt --out reading-0
node sessions.mjs readings  --runs runs --answers answers --tales readings/excluded-tales-with-ten.txt --out readings
node sessions.mjs quotes    --text scene.txt --answer answer.md --lens patterns/grimm
```

- **`runs`** makes the five folders for one lens, takes the Sourcebook out, gives the files of runs 1 to 4 neutral names and draws the order of these runs. If a file still names Grimm or Andersen in its prose, it stops and shows the line. Somebody has to decide about it before anything runs. The author's brief doesn't forbid the name in the Play, and run 0 keeps it.
- **`reading-0` and `readings`** take the outputs as `start-session.mjs` saved them. A run whose receipt doesn't hold, or that got more than its login, goes to no reader.
- **`quotes`** says for each quote whether it is word for word, at most 40 words long and not recited from the lens. A quote that itself contains quotation marks may be cut in two and then shows as not valid. So somebody looks at every quote that was refused.
- **Runs 5 and 6** of the second lens come from `runs` with `--other-lens` and `--other-host`: run 5 is this lens on the scene of the first one, run 6 the first lens on this scene. They start after runs 1 to 4, in an order drawn for the two. For `quotes`, run 5 is compared with this lens and run 6 with the first.

`rehearse.mjs` goes through all 21 test sessions of the first lens, or with the last word `second` all 29 of the second, with the real programs, the frozen scenes and second Pitch, an invented lens and stand-in servers on the same machine. It passes on no login and ends with `RESULT: PASS` or `RESULT: FAIL`.

```sh
export CLAUDE_CMD=... CODEX_CMD=... REPO=/path/to/KHAI-PLAYS BUILTIN_FILE=/path/to/tongues-run/builtin-subscription.json
node rehearse.mjs /new/folder /folder/with/start-session.mjs/and/check-host-isolation.mjs readings/excluded-tales-with-ten.txt
```

It shows that every session starts isolated and that every message arrives as written. The stand-in opens no files, so it doesn't show that a model reads them. `node --test sessions.test.mjs` runs the tests of the preparation.

## 10. Freezing the inputs

The Owner decides on #473 whether ten more tales count as excluded. So everything exists in two forms, and `freeze/` has one list of hashes for each lens and form. The two lists of a lens differ in one line, the list of the tales.

`node freeze.mjs check grimm with-ten` compares the files with their list, asks both programs for their version, runs the tests and goes through all test sessions of that lens with stand-ins. Before the first session, `without-ten` takes its place if the Owner says no.

**Not in the lists yet, because they don't exist or stay with the operator:** the finished lens, and the eight texts for the reader's two checks in each language. Their hashes are posted before the first session. If the finished lens has other moves than section 3, `moves.txt` and `KEY.tsv` change once, `freeze.mjs write` makes the lists again, and the check is repeated.

**Every session needs `BUILTIN_FILE`,** the list in `tongues-run/builtin-subscription.json`. With a subscription login Claude Code 2.1.358 lists two Skills more than with a key, and without this file the isolation check fails every single session.
