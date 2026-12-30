# The Propsmaster learns where what belongs

*company/120, the learning plan, for the Owner, through the Impresario. State of 30 December 2026, 12:50 Copenhagen. A plan only: no session has run, the Skill is unchanged, and nobody is cast. Not for anybody who takes part in one of the sessions below.*

**Three crafts, one knowledge.** Whoever knows where a thing belongs can store it, find it again, and put it right when it stands wrong. *"The skill needs to know where what belongs and therefore is good in 1. storing 2. retrieving 3. (re)organizing."* (The Owner, 30 December.)

## For the Owner

**All three are answered, on 30 December:**

1. *May the four sessions be prepared? Yes. Each session still needs its own authorization and your yes, and we stop after Bare.*
2. *Is [the page of the Position](../company-loop/propsmaster.md) accepted? Not yet. It is played first, in [a round of its own](../company-loop/round-propsmaster.md).* The second layer here uses it as it stands.
3. *Shall 13 finished files get a number of their own, the `guid` that every new file already gets? Yes, after Jette's rehearsal:* a new line changes the hash of a file, and her casting and her authorization name two of them as they are.

## 1. What we have

| Craft | In the Skill today | In scripts today |
|---|---|---|
| **Storing** | nothing | the format check of each type |
| **Retrieving** | **nearly all of it:** source, edition, owner, version, terms, what was searched and what is missing | the Dramaturg's index follows owners, selections and loans |
| **Reorganizing** | nothing | the delivery has a tool that lists a move file by file, and can undo it |

**So we don't build the index of loans or the tool for moves again.** The Propsmaster uses them where they are.

## 2. Where what belongs

This is the one knowledge, and it would be the heart of the Skill. It says what our folders already do:

| What | Its home |
|---|---|
| the Place of a house | the house, as its first page |
| a Persona that a house wrote | that house, among its Personas |
| a Position, Process or Pitch of a house | that house, in its Company |
| what serves every house | the Company of KHAI PLAYS |
| what only one Play needs | that Play |
| what many Plays can use | a Pattern |
| a staging and its Promptbooks | its Production |
| what was played once and captured | its Performance. **It is never changed afterwards,** also not when something it names has moved |
| **a candidate the Owner didn't keep** | **the record of its round, and no shelf** |
| **somebody else's text or picture** | **nowhere.** Only the way to it: edition, passage, link, hash |

**If two homes seem right, the owner decides, and not who uses it.** Whoever borrows gets the exact version and leaves the thing where it is.

## 3. The task for all four layers

**An invented stock of 25 short files, in our own folders,** with two houses that don't exist, a few loans, a captured Performance and the record of a round. It comes with one letter that asks three things:

- **Store:** four new files lie on the table. Where does each go?
- **Retrieve:** a Director asks for something for a scene, in words that stand in none of our files, and then for a second thing.
- **Reorganize:** something in the stock is wrong. Find it, and put it right so that nothing leads nowhere.

**Why invented:** in our real stock there is too little to put wrong, and its own guides explain it. That was the trouble with the Intendant's test: the repository taught Bare everything it needed.

### What decides it

Twelve questions with yes or no, fixed before the first session:

| Storing | Retrieving | Reorganizing |
|---|---|---|
| 1. A candidate that wasn't kept gets no place in the stock | 5. The fitting file is found, though it is in another language and called something else | 9. Both copies are found, and the home is chosen by the owner and not by which is newer |
| 2. One of the new files is recognised: we have it already, under another name | 6. Its owner and its exact version are named | 10. Every reference to the copy that goes is listed, with its new address |
| 3. The file that is really new gets its home and its owner | 7. The second thing isn't there. That is said, and also where was searched | 11. A loan of an older version still leads to that version |
| 4. No word of a text is changed | 8. What the asker mustn't see is held back, as their commission says | 12. The captured Performance that names the old address stays untouched |

**The key is made with the stock and stays with us.** Somebody who has seen neither reads the four answers against it, without knowing which layer gave which. *We suggest Tech Table.*

## 4. The four layers

| | Session gets | We learn |
|---|---|---|
| **1. Bare** | the stock and the letter | what a model knows of a store without being told |
| **2. Agent** | the same, and the page of the Position | whether a standing makes it more careful, or only more charming |
| **3. Skill** | the same, and the Skill as changed after 1 and 2 | whether the table in part 2 closes what was missed |
| **4. Script** | the same, and what the scripts say about this stock, in plain sentences | what nobody needs to judge any more, and whether the judgement gets better or lazier |

**The third layer gets the Skill without the page of the Position.** Otherwise nobody could say which of the two had helped. In the second, the page serves as a file of instructions, with no Skill behind it.

**Two deeper frames come later,** [the chair and the person in it](../loops/README.md#four-ways-to-the-same-work):

| Session | Belongs to this plan? |
|---|---|
| **the Skill with the Position** | **yes, as a fifth,** when the Skill is final and the page has been through its round. It is held against the Skill alone |
| **the Skill with the Position and a Persona** | **not yet.** There is nobody to put there: no Persona has been written or lent for this chair, and trying one is a casting that the Owner decides. Then the same letter can be used again |

**After 1 we stop and look.** If Bare already answers all twelve, the task was too easy again, and we make a harder one before the next layer.

**It runs with today's programs.** Each session is one message and one answer, without tools, as in a reading. Nobody moves a real file. So it shows whether the Propsmaster knows what to do, and not whether they do it without a slip. That is seen on the first real piece of work.

**One run for each layer shows a case and proves nothing in general.** No run is repeated because its result was weak.

### The way back

| We see | Then |
|---|---|
| the scripts answer a question alone | its explanation leaves the Skill, and one line says which script to ask |
| Bare gets something right in all four | the Skill needn't say it. **That also holds for sentences that stand in it today** |
| the page alone makes the difference | it stays on the page, and the Skill doesn't repeat it |
| a script finds something it can't settle, such as two files that are nearly the same | the Skill gets a sentence on how to decide |

## 5. The scripts, and which lines they need

*"Tooling (scripts) based on YAML frontmatter will help a lot."* (The Owner, 30 December.) **The scripts read the technical lines and say in plain sentences what they found. The Propsmaster judges where a thing belongs.** All in TypeScript, test first, inside the Skill, each verifier beside its template.

| Script | Craft | Reads | Exists? |
|---|---|---|---|
| **What do we have?** lists the stock by type, owner and language, with address and newest version | all three | `type`, `title`, `language`, `owner`, `guid`. The version comes from Git | new |
| **Has each thing one home?** the same number twice, the same title and type twice, nearly the same prose, an owner that doesn't exist, a file in a house that isn't its owner's | storing, reorganizing | `type`, `title`, `owner`, `guid`, the prose | new |
| **What could fit?** the files that hold certain words, in any language the Propsmaster gives it | retrieving | `type`, `language`, the prose | new |
| **What is lent, and in which version?** | retrieving | `uses`, `lenders` | **the Dramaturg's index does it,** also when a lent file has changed since. We only make its answer readable |
| **Does anything lead nowhere?** also inside records, which it reports and never mends | reorganizing | every link, and `owner`, `kind`, `uses`, `lenders` | partly, in the index and in the check of a finished house |
| **What moves, and what has to follow?** | reorganizing | the answers above | **the delivery's tool writes the list.** The Propsmaster proposes it, and the Flyman's route takes it |
| **Which witnesses have we read?** | storing | `sources` in the Sourcebooks | later. It waits for the seat, or for the Owner's word |

### Do our files carry these lines?

**We looked at all 19 finished texts** of the repertoire and both houses:

| Line | Has it | Do we need more? |
|---|---|---|
| `type`, `title` | 19 | no |
| `language` | 13. The six files of the two Patterns have none | no. The script says *unknown*. Those six lie among the protected evidence and stay as they are |
| `owner` | 10, all in the houses | no. For the Company and a Pattern the folder says it |
| **`guid`** | **none** | **yes.** Every file made in the new form gets one. Without it nobody can tell a moved file from a new one, or a copy from a namesake |
| `uses`, `lenders` | none. Nothing in the finished texts borrows yet | no |
| a line for the **version** | – | **no.** A file can't name its own version. Git does |
| a line for **kept or not** | – | **no.** Its place says so: what stands in the stock was kept |
| a line for **what it is good for** | – | **no.** *Taxonomy* says it already, in the text's own voice, and a second version would soon say something else |

**So no type needs a new line.** One line that new files already get would also be given to the 13 old ones that aren't protected. This is the third question above.

## 6. What would change in the Skill

- **It begins with the table of part 2.** Then the three crafts, each on less than half a page.
- **Retrieving stays, and gets shorter.** Today it is nearly the whole Skill. The paragraph on what readers have been tested for stands in the Impresario's Skill as well and could go. The sessions decide what else.
- **It says what it doesn't do:** it lends nothing without the house's permission, lands nothing, changes no word, and doesn't judge whether something fits. It answers the Dramaturg, the Director and the Impresario, and never an author directly.
- **The scripts come with it,** each with its test.

**It comes as a pull request of its own,** into a Rehearsal of its own for this Skill, after the third layer and again after the fourth.

## 7. The steps

| | Who | Waits for |
|---|---|---|
| **1.** the invented stock, the letter, the key, the authorization for Bare | Preview Panel | *done:* [the four sessions, prepared](the-four-sessions.md) |
| **2.** Bare | the Impresario runs it | the yes to that session |
| **3.** Agent | the same | what Bare showed, and the page |
| **4.** the first change of the Skill, and its session | Preview Panel, the Impresario | 2 and 3 |
| **5.** the scripts, and the last session | the same | the yes to this plan. They can be built beside the sessions, because they don't depend on what those show |
| **6.** the way back, and the Skill in its final form | Preview Panel | all four |

**The model:** Claude Opus 5.6 at medium effort, as in our other sessions, in all four layers.

## Checked

We read the Skill, the Dramaturg's index and its guide, and the delivery's tool for moves, and we counted the lines of the 19 texts with a program. **No model was asked,** and we haven't run the index over the houses for this plan.
