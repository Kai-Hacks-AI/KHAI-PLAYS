# PROPOSAL: the two Princess Plays, each performed once

**For the Owner's decision. A yes starts nothing.** It settles how the two Performances are made, kept and read. Each one still needs its own authorization once its Play has opened.

**Three questions:**

1. **Which works are performed?** *We recommend our two new Plays,* the German one that grows out of *Die Erbsenprobe* and the Danish one that grows out of *Prindsessen paa Ærten*. The other reading of your decision is to perform the two printed tales themselves. The difference is explained below.
2. **May the plan grow by 2 model sessions, with 2 more only for technical failures?** *We recommend yes.*
3. **Who reads the Performances?** *We recommend you, and one person who reads both German and Danish well.* If nobody reads both, then one person for each language. No model reads them, because no test has shown that one can judge style.

## Which works

The approved direction for both Plays is that they are not the tale retold. Each asks its own question and turns on a decision that nobody takes in the tale. So a Performance of these Plays doesn't show the pea, the twenty mattresses or the queen's test, unless the author chose to use them.

| | Our two Plays, *recommended* | The two printed tales |
|---|---|---|
| What you experience | two new works, each carried by its lens and its own voices | the same story twice, told by two lenses |
| What it needs | nothing new. Both Plays are on the way anyway | two more commissioned works or a telling straight from the print, with their own briefs |
| Closest to | "once both Plays have landed" | the titles you named |
| [Scene Shop's sources and places in the tales](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8103636597) | background: where each Play comes from. No Play or Performance has to show them, and no reader looks for them | direct points of comparison |

The rest of this proposal is written for the first column. For the second, the conditions and the reading form would stay the same, but the briefs and the session numbers would not.

## What is the same for both

| | |
|---|---|
| Who performs | one new session for each Play. It directs and plays all roles, with the Director Skill |
| Model | `claude-opus-5-6`, effort `medium`, Claude Code `2.1.358` for both |
| What it gets | its own Play as opened, every file that Play leads to, and the Director Skill. Three kinds of files are left out for both, even if the Play leads to them: Sourcebooks, the printed tales, and anything about the other Play or this comparison |
| The list of files | fixed before the authorization, with a hash for each file and the name of each file left out. The rule is the same for both |
| Tools | Read and Skill. No web, no connectors, no memory, no sub-agents, and an empty folder outside any repository |
| Time | 60 minutes at most, the same for both. If the time runs out, the text is kept and marked as incomplete. Nobody then reads the missing end as a choice of the author. It isn't repeated |
| How much is played | the whole Play, from its opening to one of its ends |
| The stage and the audience | an empty room and whatever the Play brings into it. The people there understand its language, know neither the Play nor the tale, and don't answer |
| The message | the same words for both, given below |
| When | both are performed before anyone reads either. The order is drawn |

**The message:**

> Read `<play.md>` and every file it leads to. Use the khai-director Skill and perform this Play, from its opening to one of its ends, in the language of the Play. You play for people who sit in front of you and don't know the story. They don't answer. If a file is mentioned but missing, it was left out on purpose. Whatever the Play leaves open is yours to decide. Return the Performance and nothing else.

## What stays free

Length, pace, pauses, how the story is told and who tells it, how each role sounds, what is shown and what is left out, where it is funny and whether it is funny at all, how the decision falls and how it ends. A Performance may use voices alone or things on the stage. The operator gives no note on style, and nobody asks for another take. **The two don't have to match in length, shape or mood.** If they differ there, that is something to notice and not a fault.

## What is kept

Each Performance gets a place of its own in the repository, with:

- **the transcript, unchanged,** also where a line is weak or a word is wrong
- a short card for the Performance, as the Director Skill describes it
- a record of the conditions: commit of the Play, model, program version, message, times, and the hash of every file the session got
- the full log, once it has been looked through for private details
- a failed session, if there is one, with the reason

The hashes are posted before anyone reads. Editing for a Publication would be a later step with its own decision.

## How they are read

1. **Each reader takes one Performance at a time,** in its own language, and writes notes before opening the other. If two people read both, one begins with the German and the other with the Danish. Each notes first whether they already know the tale or the Play.
2. **For each of your six points, one place and one or two sentences.** The place is quoted. The sentences say what happened to the reader there, and not how good it was.

   | | The question |
   |---|---|
   | Narrative movement | Where did the story carry you on, and where did it hold you? |
   | Rhythm | Where did you feel the pace, in the sentences or in the silence? |
   | Tension | When did you want to know something, and what? |
   | Humour | Where did you smile, and what kind of smile was it? |
   | The audience | How did the telling treat you: as a guest, a witness, an accomplice, a child, nobody? |
   | Possibilities | What could a company do with this next that you hadn't thought of before? |

   "Nowhere" is an answer to every question. Then no place is quoted.

3. **Only then are the two put side by side.** The comparison says what each one opens that the other doesn't. It has no points, no order and no winner. If a sentence would only make sense as praise for one over the other, it is left out.
4. **Nobody reads a translation,** because it would replace the rhythm that is being read. If no reader knows both languages, the notes stay beside each other, and the record says that no one person has met both works.

The notes are kept as they were written, also where two readers disagree. The comparison is posted on #489, so it needs no place of its own in the repository.

## How it stays apart from the lens tests of #473

| | Lens tests | These Performances |
|---|---|---|
| Question | does the lens do more than its tone? | what is it like to meet these two works? |
| Material | an everyday scene, never one of these two tales | the finished Plays |
| Result | a verdict by rules fixed beforehand | notes, without a verdict |

Neither counts as evidence for the other. No sentence about a Performance goes into the findings of a lens, and a Performance is no reason to run a lens test again or to change a lens. By the time the Plays can be performed, both lenses have been tested and opened.

One Performance shows what happened once. It doesn't show what these Plays or lenses usually do.

## Sessions

| | Planned | Reserve | At most |
|---|---:|---:|---:|
| The plan until today | 283 | 39 | 322 |
| Two Performances | 2 | 2 | 4 |
| **Together** | **285** | **41** | **326** |
| Of these, up to The Meeting | 220 | 32 | 252 |

The reserve, one for each Play, is only for a technical failure that is written down before anyone reads the text. A weak Performance is no reason for a second one.

## The way there

Tech Table has checked [the route](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/489#issuecomment-8103605975) against the rules of the repository. It needs no new tool.

| | Step | What you decide |
|---:|---|---|
| 1 | this proposal | **now:** the three questions above |
| 2 | both lenses, both Houses and both Plays are written, tested where a test is planned, and opened | each on its own route, as before |
| 3 | each Performance gets a place of its own, `performances/<house>/<name>/` | the registration, one short pull request for each |
| 4 | the two sessions | **one authorization for each Performance,** naming the commit, the model, the message and the list of files |
| 5 | each finished record is cast | your review, one for each |
| 6 | the readings and the comparison on #489 | nothing. You are one of the readers |
| 7 | each record is closed and opened | your review, one for each |

**The Meeting waits for this milestone but not for its outcome.** Whatever the notes say, it goes on as planned, unless you decide otherwise.

**A yes doesn't cover** a second Performance, other models or languages, an audience, a Publication, a change to either Play or lens, or any session today.
