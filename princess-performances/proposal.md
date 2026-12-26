# PROPOSAL: the two Princess Plays, each performed once

**Your decisions of today are in, and one question is left. A yes starts nothing.** Each Performance still needs its own authorization once its Play has opened.

**The question:** *may both Performances be in the mode Watching?* We recommend yes. It fits the budget you approved.

| You decided | |
|---|---|
| We perform our two new Plays, not the printed tales | [question 1](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/489#issuecomment-8103774789) |
| Two sessions, and two more only for technical failures. No artistic retries | [question 2](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/489#issuecomment-8103801386) |
| You read both Performances in their original languages. Other readers are optional. No automated grading or ranking | [question 3](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/489#issuecomment-8103826261) |

## The Play and its Performance

You named two things, and we keep them apart:

| | 1. The Play | 2. Its Performance |
|---|---|---|
| What it is | the written work: its people, its place, its question, what sets things off and how it can end | what happens once, when a company plays it for somebody, in one of our modes |
| Whose it is | the author's, through the lens | the Director's |
| When you decide | when the finished Play comes to you for review | when you authorize the Performance, and when you read it |
| Can it change the other? | it sets what the Performance has to respect | no. If the Performance shows a weakness in the Play, that is noted, and the Play goes back to its author only if you say so |

The Play is accepted before its Performance is authorized. In your reading, a sentence about the text goes under the Play, and a sentence about what happened in the playing goes under the Performance.

## Our modes

The Director Skill has [three modes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/4d3de6b16ddf7f63e50a296fbff59723a6072791/playmaking/opera/skills/khai-director/references/promptbook.md#performance). They say how the person in front of the stage relates to the Performance. The same Play can be performed in each of them.

| Mode | Where you are | What moves it on |
|---|---|---|
| **Watching** | outside the world of the Play | the Play itself. It doesn't wait for you |
| **Interacting** | outside, but you steer | you say what it follows next |
| **Participating** | inside, with a place of your own in it | the world reacts to what you do |

**We recommend Watching for *Die Erbsenprobe* and for *Prindsessen paa Ærten*,** for the same reasons:

- You want to compare what the two works do. In Watching, everything on the stage comes from the Play and its company. In the other two modes, a good part would come from you, and you wouldn't act the same way twice.
- You can take in both under the same conditions, as somebody who knows neither.
- Each Performance can go through to its end in one session. That is what the budget covers.

## If you want more than Watching

"Our modes" can also mean that each Play is performed in more than one. That is a good next step, because the same Play would show another side of itself. But it is a change of scope and budget, so it is yours to decide on its own. **Nothing below is part of this proposal.**

| Possible change | More sessions | More in reserve | Together at most |
|---|---:|---:|---:|
| none: Watching for both, *recommended* | 0 | 0 | 326 |
| one more mode for both Plays | 2 | 2 | 330 |
| all three modes for both Plays | 4 | 4 | 334 |

Interacting and Participating need you there while the session runs, or somebody you name. Participating also needs a place in the Play that a person can take. We can only tell once the Plays are written. **We suggest deciding this after you have read the two Watching Performances.**

## What is the same for both

| | |
|---|---|
| Who performs | one new session for each Play. It directs and plays all roles, with the Director Skill. This is what the Skill calls direct staging: it works from the Play and the instructions agreed with you |
| Model | `claude-opus-5-6`, effort `medium`, Claude Code `2.1.358` for both |
| What it gets | its own Play as opened, every file that Play leads to, and the Director Skill. Three kinds of files are left out for both, even if the Play leads to them: Sourcebooks, the printed tales, and anything about the other Play or this comparison |
| The list of files | fixed before the authorization, with a hash for each file and the name of each file left out. The rule is the same for both |
| Tools | Read and Skill. No web, no connectors, no memory, no sub-agents, and an empty folder outside any repository |
| Time | 60 minutes at most, the same for both. If the time runs out, the text is kept and marked as incomplete. Nobody then reads the missing end as a choice of the author. It isn't repeated |
| How much is played | the whole Play, from its opening to one of its ends |
| Mode | **Watching** |
| The stage and the audience | an empty room and whatever the Play brings into it. The people there understand its language, know neither the Play nor the tale, and don't answer |
| The message | the same words for both, given below |
| When | both are performed before anyone reads either. The order is drawn |

**The message:**

> Read `<play.md>` and every file it leads to. Use the khai-director Skill and perform this Play, from its opening to one of its ends, in the language of the Play. The mode is Watching: the people in front of you stay outside the world of the Play. They don't know the story and don't answer, and you go on without waiting for them. If a file is mentioned but missing, it was left out on purpose. Whatever the Play leaves open is yours to decide. Return the Performance and nothing else.

If the session pauses before the Play has ended, it gets one word and nothing else: "Continue." The Skill provides for this in Watching. Each such word is kept in the record.

## What stays free

Length, pace, pauses, how the story is told and who tells it, how each role sounds, what is shown and what is left out, where it is funny and whether it is funny at all, how the decision falls and how it ends. A Performance may use voices alone or things on the stage. The operator gives no note on style, and nobody asks for another take. **The two don't have to match in length, shape or mood.** If they differ there, that is something to notice and not a fault.

## What is kept

Each Performance gets a place of its own in the repository, with:

- **the transcript, unchanged,** also where a line is weak or a word is wrong
- the [TO LOAN card](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/4d3de6b16ddf7f63e50a296fbff59723a6072791/playmaking/opera/skills/khai-director/references/performance.md) of the Director Skill, with the language and the mode
- a record of the conditions: commit of the Play, model, program version, message, times, and the hash of every file the session got
- the full log, once it has been looked through for private details
- a failed session, if there is one, with the reason

The hashes are posted before anyone reads. Editing for a Publication would be a later step with its own decision.

## How you read them

1. **One Performance at a time,** in its own language, with notes before you open the other. The order is drawn.
2. **For each of your six points, one place and one or two sentences.** The place is quoted. The sentences say what happened to you there, and not how good it was.

   | | The question |
   |---|---|
   | Narrative movement | Where did the story carry you on, and where did it hold you? |
   | Rhythm | Where did you feel the pace, in the sentences or in the silence? |
   | Tension | When did you want to know something, and what? |
   | Humour | Where did you smile, and what kind of smile was it? |
   | The audience | How did the telling treat you: as a guest, a witness, an accomplice, a child, nobody? |
   | Possibilities | What could a company do with this next that you hadn't thought of before? |

   "Nowhere" is an answer to every question. Then no place is quoted.

3. **Only then are the two put side by side.** The comparison says what each one opens that the other doesn't. It has no points, no order and no winner.

If other people read too, they do the same, each in a language they read well. First they note whether they already know the tale or the Play. Nobody reads a translation. All notes are kept as they were written, also where two readers disagree. The comparison is posted on #489, so it needs no place of its own in the repository.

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
| The plan before | 283 | 39 | 322 |
| Two Performances, as you approved | 2 | 2 | 4 |
| **Together** | **285** | **41** | **326** |
| Of these, up to The Meeting | 220 | 32 | 252 |

The reserve, one for each Play, is only for a technical failure that is written down before anyone reads the text.

## The way there

Tech Table has checked [the route](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/489#issuecomment-8103605975) against the rules of the repository. It needs no new tool.

| | Step | What you decide |
|---:|---|---|
| 1 | this proposal | **now:** the mode |
| 2 | both lenses, both Houses and both Plays are written, tested where a test is planned, and opened | each on its own route, as before |
| 3 | each Performance gets a place of its own, `performances/<house>/<name>/` | the registration, one short pull request for each |
| 4 | the two sessions | **one authorization for each Performance,** naming the commit, the model, the mode, the message and the list of files |
| 5 | each finished record is cast | your review, one for each |
| 6 | the readings and the comparison on #489 | nothing. You are the reader |
| 7 | each record is closed and opened | your review, one for each |

**The Meeting waits for this milestone but not for its outcome.** Whatever the notes say, it goes on as planned, unless you decide otherwise.

**A yes doesn't cover** a second Performance, another mode, other models or languages, an audience, a Publication, a change to either Play or lens, or any session today.
