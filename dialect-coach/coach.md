# The Dialect Coach

The Skill `khai-dialect-coach`, a design of Preview Panel (1392), renewed after the [Owner's decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8149863442) on its name (1393). It belongs to [one map with Language and Tongues](README.md). The Owner asked for it: *"I prefer that playwright / director, etc sit on a skill than a shared script."* Nothing is built.

## What it is for

**The Coach answers one question: is this text right in the tongue it says it is written in?** The script answers what can be known for certain. Whatever it can't know moves up, with a reason in plain words, until somebody can answer.

## The ladder

| Rung | What it settles | What it passes on |
|---|---|---|
| **Script** | The declared tongue exists and fits its sections. In today's English, German and Danish, a passage that is plainly in another of the three | everything else: historical and regional tongues, short lines, quotations, close calls |
| **Skill** | What its pages describe: a quotation left in its own tongue, a change of tongue that the scene wants, spelling of a period, wording that sounds translated | what no page covers, or where two pages disagree |
| **Agent, with sources** | Questions that a witness can answer: did people in Schleswig write this word in 1845? It names the place it found | what the sources leave open |
| **Bare** | Nothing for certain. Somebody who knows no rules reads the text once and says where they stumbled | the places, unexplained |
| **Human** | Whether the tongue lives. A native reader, somebody who knows the period, and the Owner in the end | |

**Three answers on every rung: yes, no, or "I pass this on, because …".** Nobody guesses, and no rung overrules one above it. Passing on is a result and no failure.

**Why Bare stands above the Agent:** the Skill and the Agent look for what they have been told about. A reader without instructions stumbles over the rest.

**Only the script is free.** Agent and Bare are sessions, and each needs the Owner's yes as today. Without one, the open questions go straight to the human reader as a short list of places. That is the normal way, not an exception.

## What the script says

| Answer | When |
|---|---|
| **PASS** | the declaration is sound, and every passage could be measured and agrees |
| **FAIL** | a hard fact is wrong: no declared tongue, a tag that doesn't exist, a section that isn't there, or a passage in today's English, German or Danish that is plainly one of the other two |
| **ESCALATE** | anything it can't measure. It names the place and the reason: "This file is declared as Danish around 1845. I only know today's Danish." |

Today it says UNKNOWN where it can't tell, which reads like a fault. ESCALATE says who is next. Its report can be printed as sentences ([move 1](../script-owns-format) of 1374).

**The declared tongue leads.** For a historical or regional tongue the script never says that the text is wrong. Tech Table found that even good Danish of the 1840s [falls to Norwegian](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8149415753) once Norwegian is among the choices.

**Any tag beyond the plain `en`, `de` or `da` goes up without being measured,** unless somebody has calibrated the script for it. Tech Table [tried South Jutish](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8150419512): today's script takes `da-synnejyl` for Danish, measures it and rejects good text. The same rule covers `de-1901` and every private tag such as `da-x-1845`.

**A tongue is known when it has a page in Tongues.** The script accepts the tag `da-x-1845` because `patterns/tongues/position/da-x-1845.md` exists. The Coach reads what it needs in the Sourcebook of Tongues: how people wrote, which witnesses show it, what is easily got wrong, and who can judge it. The Skill itself keeps no list of tongues, so there is one place for each.

**A reviewed exception is a sentence.** Somebody writes "The line on the shop sign is Low German and stays". The script finds the place and records it. The sentence has to quote the words. If they occur never or more than once, the check fails. Today that takes byte positions and a hash.

## Who sits on it

| | Asks the Coach | Loses from its own text |
|---|---|---|
| **Playwright** | before handing in a text | most of "Author in the declared language", 713 of its 2,563 words. It keeps one sentence: write in the tongue of the commission, and call the Coach |
| **Director** | when a Promptbook mixes tongues, or a performer changes tongue | the rules on tags. The invariant that a file keeps its tongue stays |
| **Dramaturg** | about the tongue of a source or a quotation | nothing yet. Sources stay with the Dramaturg |
| **Impresario** | who can read a tongue, before a session is commissioned | the check on what a reader has been tested in could move later |

They call the Coach by name. A Skill can't link into another Skill's folder, because the package check refuses that.

## What it leaves to others

| Question | Who answers |
|---|---|
| What a tongue does between people in a scene | the Pattern **Tongues** |
| How well a Persona speaks, writes, hears, reads or thinks in a tongue | the Pattern **Language** |
| Which tongue a Play or a Persona has | the commission and the Playwright |
| How the prose should sound | `voice` and the Pitch |
| What a people takes for granted | **Cultures** |
| Whether it is good | the Critic and the Owner |

**The test for the border:** the Patterns are for performers and are played. The Coach stands in the wings and is never on stage. If a sentence would help somebody to act, it belongs in a Pattern.

## The name

**Dialect Coach,** decided by the Owner on 28 December. *Language Coach* would lean towards the general Pattern. The dialect coach belongs to the concrete tongues.

## The way in

| | Step | Kind |
|---|---|---|
| 1 | The checks learn to find the script in its old or its new place | Rigging. Two workflow files change, so somebody with that right has to merge it |
| 2 | The new Skill: `SKILL.md` with the method. The tongues stay in Tongues. It opens without the script | its own commission. `units.json` needs no change, because every folder under `skills/` is a unit |
| 3 | One transition moves `shared/lang-check` into the Skill unchanged, and Playwright, Director and the Company's package point to it | a transition, so that nobody stands without a check in between |
| 4 | ESCALATE instead of UNKNOWN, the pages of Tongues instead of a registry, sentences instead of hashes | a second commission of the Skill |

**When:** after the Skill Openings of phase B and rename steps 4 and 5, so that no Skill is rewritten twice. The headers by script (move 3 of 1374) come after it.

**Nothing blocks on this.** Until then the script works where it is, and a culture of the 1840s can be written: its open questions go to the readers by hand.

**Frozen evidence stays.** The BASS test of the Playwright and earlier evaluations name `lang-check` in the version they used. They are never rewritten, and the old version remains in the history.

**Packaging:** it joins the OPERA package as a fourth Skill beside Playwright, Director and Dramaturg. The command becomes `khai-tongue-check` with the move, and the old name keeps working for one version. KAAL's `verify skill` has to pass.

## How we would test it

Following [#218](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/218), with the four arms Bare, Agents, Skill and Script. The task is in prose, and nobody is asked for a format.

| Task | What a good answer does |
|---|---|
| A Danish letter from 1845 with three words of today in it | finds them, and leaves the good old ones alone |
| A German scene with a Danish quotation and one Low German line | keeps both, and passes the Low German on because nobody here can judge it |
| A fine text with one strange, beautiful sentence | reports nothing |

**The third matters most.** A coach who always finds something is no help.

**A first slice is 12 sessions:** three tasks in four arms, once each. A native reader has to confirm the right answers before the first session. All of this needs a yes of its own.
