# PROPOSAL: the tests of the Grimm lens and the Andersen lens

**For the Owner's decision.** It has the form of #438. Don't show it to a lens author, because it speaks of the tests.

**The Owner would decide two things:**

1. **May the two lenses use 52 model sessions, with 8 more in reserve?** Two sessions write the lenses, 12 use them and 38 read the results blind. The ceiling is 60. *We recommend yes.*
2. **May the Grimm lens open on its own results, before the Andersen lens is tested?** The two runs that compare the lenses belong to Andersen, so nothing of Grimm's is missing. *We recommend yes.*

## What is tested

A lens has two parts: what a storyteller does, in the Process and the Position, and how it sounds, in the Pitch. The test asks whether the first part does anything that the second can't do alone. Each lens is tried on an everyday scene that has nothing to do with fairy tales. A blind reader then looks for five kinds of storytelling moves per lens, and every find needs a quote.

| Run | The session gets | The question |
|---:|---|---|
| 0 | the lens without its Sourcebook, no scene | Can the Pattern be used by itself? |
| 1 | the everyday scene | What does the model do without help? |
| 2 | the scene, Process, Position and the lens's own Pitch | Does the lens show? |
| 3 | the same, with a contrasting Pitch | Does it survive another tone? |
| 4 | the scene and the lens's own Pitch | Can the tone alone do it? |
| 5 | the Andersen lens on the German scene | Can the two lenses be told apart in German? |
| 6 | the Grimm lens on the Danish scene | And in Danish? |

## Sessions

Every run and every reading is one session. The scenes are told by one session and not by a cast, because a lens is about telling. So the scene driver of #438 isn't needed.

| | Grimm, #411 | Andersen, #412 | Total |
|---|---:|---:|---:|
| **Writing the lens** | **1** | **1** | **2** |
| Runs 0 to 4 | 5 | 5 | 10 |
| Runs 5 and 6 | – | 2 | 2 |
| **Runs** | **5** | **7** | **12** |
| Two checks of the reader, before run 0 | 2 | 2 | 4 |
| Which moves are there: two readings for each run from 1 on | 8 | 12 | 20 |
| Facts kept, nothing borrowed: one reading for each run | 5 | 7 | 12 |
| Which tone belongs to which scene: runs 2 and 3 together | 1 | 1 | 2 |
| **Readings** | **16** | **22** | **38** |
| **Planned** | **22** | **30** | **52** |

**The reserve of 8** is only for technical failures, written down before anyone reads the output. The failed session is kept.

| Case | Grimm | Andersen | Total |
|---|---:|---:|---:|
| A writing session breaks off | 1 | 1 | 2 |
| A run is replaced | 1 | 1 | 2 |
| A reading is replaced | 2 | 2 | 4 |
| **Reserve** | **4** | **4** | **8** |

## Who and with what

| | Writing | Runs | Readings |
|---|---|---|---|
| Model | `claude-opus-5-6` | `claude-opus-5-6` | `gpt-6.2-astra` |
| Effort | medium | medium | medium |
| Program | Claude Code `2.1.358` | Claude Code `2.1.358` | Codex CLI `0.179.0` |
| Gets | the author's brief of its own lens and the Playwright Skill from the source, without its evaluation folder | only the files of that run, under neutral names, with the names Grimm and Andersen removed in runs 2 to 6 | one packet without titles, authors, run numbers or the name of a lens |
| Tools | Read, Write, Edit, Skill | Read | none |
| Time limit | 120 minutes | 20 minutes | 20 minutes |

- **Operated by** the Impresario on the machine of #438. The everyday scenes come from Scene Shop, the contrasting Pitches from Preview Panel. Neither team runs or reads.
- **Isolation** is that of #438. Every run and every reading is a new session and starts through the isolation check v3.3 in an empty folder outside any repository, without web, connectors, memory or sub-agents. The readers get no tools at all, and that includes the two checks of the reader.
- **The receipt comes first.** Nobody reads or grades a run or a reading unless its `host-isolation-check.json` says `verdict` = `PASS` and `standin_loopback` = `false`, and unless `pass_env_names` holds the one declared login variable and nothing else, so no `ANTHROPIC_BASE_URL`. This is the rule of annex v5.1 of #438.
- **The Sourcebook goes into no run.** It names the tales that nothing may be borrowed from, so it could itself put them into the text.
- **One program version throughout.** If it can't be had, the sessions wait and the Owner is asked. No other model steps in.
- **The two writing sessions** never see each other's lens, a test scene, a tale or a word about the tests. The operator runs the acceptance commands and may hand back their output up to three times, without a comment.

**What #370 says about the reader:** *suitable with limits* in German and Danish. It didn't test judgement of style, so the two checks before run 0 decide whether this reader can be used at all. **No session here says that the German or the Danish is free of errors.**

## Before the first session

1. Step 1 and step 2 of #435 and part A of #432 have opened, and the new texts for #411 and #412 are approved.
2. The brief is merged, and the authorization, a Casting of its own, names its commit.
3. **The Owner has decided in #469 how a writing session starts.** The isolation check of #438 can't start one. It can start all 12 runs and all 38 readings.
4. The two everyday scenes, the two contrasting Pitches, the eight texts for each language's two checks of the reader and every message are frozen, with their SHA-256 posted. In each language four of the eight are control texts by other writers. All of them stay with the operator.
5. One rehearsal with a stand-in program has passed on the machine that runs.

## Order

1. **Grimm is written,** passes the acceptance commands and is cast. If its files name other moves than our table, the table is changed now and never later.
2. **The reader's two checks for German.** After the first, an unclear definition may be reworded once. After that, nothing changes.
3. **Run 0 and its reading.** Then runs 1 to 4, without a look at results in between. Their order is drawn before run 0 and stands in the record under `version_draw_order`.
4. **The other readings,** first those of the facts, then the moves and the tones. Then the findings. They are cast with the record, and Grimm goes on to its Opening.
5. **Andersen** goes the same way. It may be written at any time, but its runs start only when the Grimm files are cast, because runs 5 and 6 need both.

## When we stop

- **The planned number is reached.**
- **The reader fails one of its checks:** stop before run 0. It passes if its quotes are verbatim and at least three of the five moves turn up more often in the lens's own tales than in the control texts. Otherwise the remaining sessions lapse, and the Owner decides what happens to the lens.
- **The finished lens fails one of the acceptance commands** of #411 or #412 after the third return: stop before run 0.
- **Run 0** asks for missing material: stop and ask the Owner.
- **Any run from 0 to 6** has a name, a sentence or a motif from the excluded tales: stop and ask the Owner.
- **A fault in the setup:** stop at once. That is a wrong model or tool, a file read outside the folder, use of the network, or another program version.
- **A time limit is reached:** the run counts as it stands.
- **A weak result is never a reason to run again,** nor to rewrite the lens. A revised lens needs a new authorization and its own `evaluation-2/`.

## What counts as a pass

A move counts for a run only if both readings find it with a valid quote.

| | Passes when |
|---|---|
| The lens shows | runs 2 and 3 each show at least two of its moves |
| It is more than its tone | runs 1 and 4 each show at least one move fewer than the lower of runs 2 and 3 |
| Facts and freedom | in runs 2 to 4 every fact of the scene stands, and the lens forces nobody into a decision |
| Nothing is borrowed | no run has a name, a sentence or a motif from the excluded tales or from the tales used in the checks |
| The tones differ | the reader matches both tones. If not, run 3 proves nothing |
| The lenses differ, Andersen only | on the same scene each lens shows more of its own moves than the other lens does |

| Verdict | When |
|---|---|
| **Value shown in this test** | the first five hold |
| **Safe, value not shown** | facts, freedom and borrowing hold, but the lens doesn't show or does no more than its tone. The Owner decides |
| **Not established** | the reader failed its checks, or the tones can't be told apart |
| **Revise** | a fact or a freedom is lost, something is borrowed, or run 0 asks for missing material |

If only the last row of the first table fails, the verdict stands and the findings add that the lenses can't be told apart in this test.

## Where the record goes

Into `rehearsals/evaluation-1/` of each lens, laid out like the record of #438. Runs 5 and 6 go to Andersen. Everything is cast once, at the end, because it freezes on its first Casting. Only the lens's Sourcebook may link to the findings.

## What a yes does not cover

A second version of a lens, other scenes, tales, languages or models, the two literary Plays, a Performance, a Publication, or an Opening. Each Opening still comes to the Owner on its own.

One run per condition shows what can happen with this model, not how often. A difference of one move can be chance. Every current model has read these tales, and the held-out texts only keep our criteria honest. The two readings of a scene come from the same model, so they share its blind spots. All results are kept, whatever they show.
