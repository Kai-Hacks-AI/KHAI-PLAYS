# The criteria for the comparison of historical and modern writing

*For the operator and the two teams. Nobody who writes for a House sees this page.*

The Owner [approved #472](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/472#issuecomment-8101034426) on 26 December 2026: 64 sessions, at most 8 more for technical failures, after the Personas are handed in, and no Casting waits for it. The approval came with clarifications. This page says what they mean for the test. **Where it differs from the [proposal](request.md), this page counts.** Everything else in the proposal stays as it was approved.

**Nothing starts with this page.** Every condition in *Before each phase* still has to be met, and isolation and the stop rules stay.

## 1. The House chooses freely

- The House writes its Persona as it wants it, in language of its time, of today or in between. **It isn't asked for a historical version, and no brief says that a comparison is waiting.**
- The Persona goes into the test exactly as the House hands it in. No session, and none of us, writes an older version for it.
- The result changes no Persona and holds up no Casting.

## 2. When the comparison goes back to the Owner

The House's version counts as the historical one if its own Encoding says so and its text bears it out. Preview Panel and Scene Shop look at this for each Persona before anything is frozen:

| | Condition | Shown by |
|---:|---|---|
| 1 | Encoding says that the prose is written in language of the person's own time | the passage in Encoding |
| 2 | At least two of the five features besides spelling carry this: the shape of the sentences, rhythm, idiom, choice of words, register | two lines from the Persona for each, in its own prose and not in a quotation |
| 3 | The same Persona can be written in living language of today without losing a fact, an image or a hesitation | the two versions, confirmed as equal |

**If one of the three fails for any Persona, the comparison goes back to the Owner with the passages, and no further session starts until the Owner has decided.** We don't drop the Persona, lower the condition or change the text. This replaces the rule in the proposal by which such a Persona simply drops out.

**Why spelling alone isn't enough:** the readers get every text in today's spelling. Two versions that differ only there would look the same to them, unless the performer spoke differently. That is another question than the one approved, so the Owner would decide on it.

**Why all Personas wait:** the two brothers are also compared with each other, and the result needs at least two of the three. If one is missing, the Owner decides what the others can still show.

The first two conditions can be looked at as soon as a House hands in, before any session. The third shows only after the modern version is written. If it fails there, the sessions already used count and stand in the record.

## 3. Richness and possibilities

The 18 readings side by side get two more questions. **No session is added.** Every reader now answers four, each for itself and with a quote:

| | Question | What it is about |
|---:|---|---|
| 1 | From which text do you learn more about this one person? | distinctiveness, as approved |
| 2 | Which could somebody more easily say aloud in this moment? | naturalness, as approved |
| 3 | In which does more happen between the lines? | richness of dramatic expression |
| 4 | Which leaves the other person more to answer? | the possibilities it offers |

The full text of the question stands in [side-by-side.txt](readings/side-by-side.txt).

- **All four are counted in the same way:** a pair counts for a version only if both sessions choose it, in both orders. A version is ahead for a Persona if it wins at least two of the three pairs and loses none, and ahead in the test if it is ahead for at least two Personas and behind for none.
- **They are never added up.** The findings show four results side by side.
- **An answer without a quote from that text counts as *no difference*.** The same goes for question 4 if it doesn't name two different replies.
- **Longer isn't richer.** The findings give the number of words of every text beside the answers. If the version that is ahead in 3 or 4 is also the longer one in every pair it won, they say so.
- **Limits:** #370 never tested whether this reader can judge style. The test of the reader only shows that it can tell two writers apart. So the answers to 3 and 4 are hints with quotes and no proof, and a person who reads the same pairs blind weighs more here than anywhere else.

## 4. What a result can inform

The table in the proposal stays, with three additions:

| Result | What it means |
|---|---|
| A version is ahead in distinctiveness and not behind in naturalness, but behind in 3 or 4 | No suggestion to the Houses. The Owner reads the pairs and decides what weighs more |
| A version is ahead only in 3 or 4 | The findings show the lines. A House may take them as an invitation, and nobody has to follow it |
| 3 and 4 show no difference | The rest of the table applies unchanged |

**None of these results is a rule for a House.**

## 5. The sessions and their messages

| Session | Number | Message | Filled in |
|---|---:|---|---|
| Writing the modern version | 3 | [write-modern.txt](messages/write-modern.txt) | the language |
| Runs with a Persona | 18 | [run-de.txt](messages/run-de.txt), [run-da.txt](messages/run-da.txt) | nothing. The Persona is always called `persona.md` |
| Runs without a Persona | 6 | [run-de-none.txt](messages/run-de-none.txt), [run-da-none.txt](messages/run-da-none.txt) | nothing |
| Comparing the two versions | 3 | [compare-versions.txt](readings/compare-versions.txt) | both versions, with M and N drawn by lot |
| Test of the reader | 2 | [reader-test.txt](readings/reader-test.txt) | six pieces of letters |
| Is it somebody, and are the brothers two people? | 8 | [two-groups.txt](readings/two-groups.txt) | six texts, the situations |
| Side by side | 18 | [side-by-side.txt](readings/side-by-side.txt) | two texts, the situations |
| Is it still this Persona? | 3 | [same-persona.txt](readings/same-persona.txt) | six texts, the situations, the list |
| Does the time reach the stage? | 3 | [features.txt](readings/features.txt) | six texts, the situations, the passages, the features |

**The six situations** stand in the messages for the runs as numbers 1 to 6. A reader gets these six lines word for word with the texts, because nobody can say whether a line is easy to say in a moment without knowing the moment. The runs with and without a Persona differ only in the first line of the message.

**One run answers all six situations in one session.** They are six separate moments, and nothing in one refers to another.

[`prepare-texts.mjs`](../record-tools/README.md) changes the spelling by Scene Shop's list and marks recited lines.

## 6. What is frozen and what is still to come

This page, the proposal, the messages and the questions are fixed by the hashes in [SHA256SUMS](SHA256SUMS). After Scene Shop has checked them, only the Owner changes a criterion. A slip in the wording found before the first session may be corrected with a new hash and a note, if it changes no meaning.

Still to come before the first session, all from Scene Shop: its check of every situation and message, the passages and features for the readers, the plain list for each Persona, the texts for the test of the reader, and the spelling list once the runs are there.
