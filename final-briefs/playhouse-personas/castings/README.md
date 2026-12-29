# Three packages: Hans Christian Andersen, Jacob Grimm, Wilhelm Grimm

*company/98, for the Impresario. State of 29 December 2026, 23:15 Copenhagen. Nothing here is raised, and no session is asked for. Don't show this page to an author.*

**Each man has a package of his own with four files, and none waits for another.** They touch no file that is there already, so they can be raised in any order and side by side, also beside [the patches for the new order](../../../road-to-opening/cast-before-opening.md#what-has-to-be-corrected-in-writing).

| | Question | Commit and patch | Into |
|---|---|---|---|
| **Hans Christian Andersen** | *Hvad retter Andersen, og hvad lader han stå, når en anden fortæller hans liv og har det næsten rigtigt?* | `788bd816`, [`andersen.patch`](andersen.patch) | `rehearsal/playhouses/andersen-personas` |
| **Jacob Grimm** | *Was macht Jacob mit einer Bitte, der er recht geben muss, wenn sein Herz gerade an etwas anderem hängt?* | `4aa09d1a`, [`jacob.patch`](jacob.patch) | `rehearsal/playhouses/grimm-personas` |
| **Wilhelm Grimm** | *Was tut Wilhelm mit etwas Gutem, von dem er nicht weiß, von wem es kommt?* | `1a58124e`, [`wilhelm.patch`](wilhelm.patch) | `rehearsal/playhouses/grimm-personas` |

The four files are the commission, the author's brief, the operator's brief and the acceptance, as for Ludwig. In Ludwig's package three of them are the pages for all Personas of the house. Here each man has his own, or the three packages would change the same lines.

## What is new against the held briefs

- **Each has a question,** in the language of the house. The held briefs had none. **The three questions are ours,** each found in one letter of the man himself. The Owner may want others.
- **The letters are richer.** We read the eleven letters again and took what the man does in them. Andersen goes through somebody else's account of his life page by page. Jacob won't help to call a meeting and then goes through every name. Wilhelm finds out by an odd spelling who has sent him money.
- **No wording is given,** as in the two accepted briefs.
- **The meetings of Andersen with the Grimms are no longer in any author's brief.** They stand in the operator's briefs, so that each man can be somebody without the others. This follows the Owner's word for the authors of the Princess Plays, and nobody has decided it for the Personas. If the Owner wants them back, that is one paragraph.
- **The statement about Wilhelm's side is put right.** His own diary confirms the evening of 25 December 1845, and says how little it confirms.

## What the sources carry

| | Read | Rests on Scene Shop alone | Nobody has read |
|---|---|---|---|
| **Andersen** | three letters as edited digital texts, two of them in part | the day in the diary, in the manuscript | the printed page of that day |
| **Jacob** | four letters as digital texts of printed editions, the first only in an excerpt | the report on the Danish lecture | the manuscripts |
| **Wilhelm** | four letters in the same way | the ballads of 1811, title and introduction | the manuscripts |

**We read with a program that summarises web pages** and asked for the decisive passages word for word, but it returns only short pieces. So one check is worth asking of Scene Shop before the Owner accepts a brief: the one letter that carries each question, read in full.

| | The letter |
|---|---|
| **Andersen** | to Heinrich Zeise, 3 November 1845, [SDU 3830](https://andersen.sdu.dk/brevbase/brev.html?bid=3830) |
| **Jacob** | to August Ludwig Reyscher, 23 November 1845, [p. 120](https://digital.ub.uni-paderborn.de/ihd/download/pdf/6598497) |
| **Wilhelm** | to Karl Lachmann, 18 January 1838, [p. 886](https://digital.ub.uni-paderborn.de/ihd/download/pdf/6872065) |

## Raising one

```text
git fetch origin
git switch -c workshop/playhouses/andersen-personas/hans-christian-andersen origin/rehearsal/playhouses/andersen-personas
git show origin/claude/project-thread-rvkaru:final-briefs/playhouse-personas/castings/andersen.patch | git am
```

For the brothers: `workshop/playhouses/grimm-personas/jacob-grimm` and `…/wilhelm-grimm`, from `rehearsal/playhouses/grimm-personas`.

> CAST: the package for a Persona of Hans Christian Andersen
>
> Position: Impresario, a brief for the Owner's judgement | one Danish Persona, asked for by himself | for the Owner: is this the question, and may the package stand?
>
> **The question the author gets:** *Hvad retter Andersen, og hvad lader han stå, når en anden fortæller hans liv og har det næsten rigtigt?* It was found in a letter of his own. If it carries nobody, the author says so and writes nothing.
>
> **Accepting this starts no session and casts nobody.** The session needs a yes of its own.

For the other two the name, the language and the question change.

## What remains for each

1. Scene Shop's look at the one letter, if you want it.
2. The Owner's acceptance of the package.
3. The new runner merged. [The authorization and the first message are drafted](../sessions/README.md) and get its commit then.
4. The Owner's yes to the session.

## Checked

Linux: each patch passes today's delivery check on the tip of its Rehearsal. All go in one after the other, with the patch for the new order last. All twelve files pass the language check's structure. No author's brief names a Position, a casting, the other house or a Play. Every link in the sources was opened by us or by Scene Shop. **Not checked:** Windows. No model was asked to write anything.
