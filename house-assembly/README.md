# Putting a house together

*Item 1676. For the Impresario, who raises the pull request, and for the Owner, who approves it.*

**Both houses can be put together now.** The Owner has accepted all six first texts, and they lie in the two Rehearsals. One command writes the five records of a house from the texts that are really in it. An accepted text brings its own title along and stands everywhere it belongs. A refused one leaves no line behind.

| Record | Andersen | Grimm | Language |
|---|---|---|---|
| **The overview** of the Company | [read](andersen/example/company/README.md) | [read](grimm/example/company/README.md) | the house's own |
| **The front page** with its table of works | [read](andersen/example/README.md) | [read](grimm/example/README.md) | the house's own |
| **The Repertoire** | [read](andersen/example/repertoire.md) | [read](grimm/example/repertoire.md) | English |
| **The Sourcebook** | [read](andersen/example/sourcebook.md) | [read](grimm/example/sourcebook.md) | English |
| **AGENTS.md** | [read](andersen/example/AGENTS.md) | [read](grimm/example/AGENTS.md) | English |

These pages show each house exactly as the command writes it today, from the Rehearsals at `2ca4df5` and `635b2b2`.

**The overview shows the whole ensemble.** Every accepted text of the Company stands there, whatever kind it is, and nobody has to fill a set. A Position also says whether it is cast. *Regie* belongs to the Company and isn't lent, as [settled for the Princess Plays](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8169325222), and the Repertoire says so.

## How

On `workshop/playhouses/<house>/records` from the fresh tip of the house's Rehearsal:

```
node house-assembly/assemble.ts <worktree> andersen
node house-assembly/assemble.ts <worktree> andersen --check
```

The first command writes the five files and nothing else. **If a text changes or comes in later, run it again.** With `--check` it writes nothing and says which record is out of date. The [records of the writing sessions](../house-records/README.md) travel in the same pull request. Afterwards comes the check of [the whole house](../check-playhouse/README.md).

> Casting: the house is put together (#500)
>
> Position: Impresario, Andersens Teater put together | overview, front page, Repertoire, Sourcebook and AGENTS.md around the accepted texts, and the records of the writing sessions | for the Owner: approve
>
> **The house now says what it holds.** No accepted text was changed. The front page and the overview invite visitors into the house's own conversation. Nobody can read it on the default branch before the Opening.
>
> **Undoing it:** revert this pull request.
>
> `<packing list>`

For Grimm it is `#499`, *Schauspielhaus Grimm* and `grimm`.

## Personas and castings

**A Persona gets her lines when she is there,** on the front page, in the Repertoire and in the Sourcebook. Before that nobody misses her. The plans know Henriette Wulff and Ludwig Emil Grimm, and a Persona that no plan knows stops the program.

**Who sits on which chair stands in `plan.json`,** once the Owner has decided it:

```
"casting": { "company/narrator.md": "personas/henriette-wulff.md" }
```

Then the overview says *besat med* and her name in place of *ubesat*, and no other record changes. A casting for a time says so in the house's own words: `{ "persona": "personas/henriette-wulff.md", "until": "til og med den første prøve" }`. The program refuses a casting of somebody who isn't there. Today no casting stands in either plan. [How a house is cast before it opens](../road-to-opening/cast-before-opening.md).

**The front page of both houses is out of date since 29 December,** because it promised the historical Personas *after the first Opening*. The next pull request of each house brings the new line along.

## What the Sourcebook holds

**The authors' words stand there unchanged.** Their accounts come first under each section, and a test compares every line. Two accounts of the Grimm house have headings of their own, so the plan says which part belongs under which section. Nothing in them was rewritten.

**After them come the witnesses,** because no author opened a source. What was read and what stays open is said again in English, from the older Sourcebooks and the earlier operator's briefs, with nothing added.

**We carried over fewer witnesses than the operator's briefs propose.** They say that the accepted texts decide, and the new texts have left much of the old behind:

| House | Comes in | Stays behind, and why |
|---|---|---|
| **Andersen** | *Til de ældre Læsere*, *Første Hefte*, the diary, the lodging in Berlin, *Den lille Idas Blomster*, *Den lille Havfrue*, the review in *Dansk Litteratur-Tidende*, the letter to Zeise | *Den uartige Dreng*, *Johan de Mylius* and *Litteraturhistorisk fremstilling* are about the child and the grown-up as two kinds of listeners, which the Position has given up. *Fyrtøiet* and *Keiserens nye Klæder* stood behind the old journey and the old sting. *Fædrelandet*, *Tom Lundskær-Nielsen* and the preface to the translation support nothing that the Pitch says now |
| **Grimm** | the title page, the preface, the Kassel copies, *Zipes* twice, *Hänsel und Gretel* in three editions, *Uther*, the dwelling in Berlin | *Rothkäppchen*, *Aschenputtel*, *Fundevogel*, *Rumpelstilzchen* and *Der Froschkönig* stood behind the return and the threshold, which the Process has given up. *Brentano* and *Scott* stood behind the Pitch, which wasn't written |

A witness that supports only refused texts leaves with them.

**The Andersen book says that no native Danish literary reader has read its texts.** If the Owner wants the readings by the two models named there too, that sentence is added after them.

## Three things to know

1. **The accounts are the files from the rooms,** byte for byte, as the Impresario [handed them over](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8176446966). Against the copies from the pull requests only the front matter of three of them was missing, and no line of text differs. The Sourcebooks came out the same as before.
2. **The tables of works say *åbnet* and *eröffnet* already,** because the pages become visible with the Opening. The Princess Plays stand as *in the making*, with the Owner deciding when they are written. A refused text stands as *held*, with the Owner deciding.
3. **The Grimm table has no row for a Pitch any more,** because its author left it out and [the Owner agreed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167610311).

**A new kind of text in a house,** such as a Piece, stops the program until somebody has named it in `plan.json` and given it its lines. So nothing gets in without being named.

## Checked

Linux, Node 24. Nine tests and the strict type check pass. They try each of the eight possible sets of answers for both houses. On the real Rehearsals (`cc687dd`, `b76c903`) with the real texts in review, the house check passes in full for both, and also with a text refused and with the Place alone. The language check passes all records structurally; in the Grimm Sourcebook it can't decide on one paragraph, about a bicycle and in plain English, and that doesn't fail it. The Casting of the Andersen house passes today's delivery check. **Not run:** Windows. No model was called, nothing was cast.
