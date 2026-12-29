# Ludwig Emil Grimm comes into his house

*company/103, for the Impresario. State of 29 December 2026, 23:45 Copenhagen. Nothing here is raised. Don't show this page to an author, a reader or the Critic.*

**Two commits bring him into Schauspielhaus Grimm, the text byte for byte as he was handed in.** He takes no seat by this. Both seats of the house stay *unbesetzt*, and a casting is a separate decision of the Owner.

| Commit | Brings |
|---|---|
| `4e427c10` | `playhouses/grimm/personas/ludwig-emil-grimm.md`, the same file as in `0755bda`, SHA-256 `d7189a50…` |
| `9cdfe66b` | the records of the house: his line on the front page, his loan in the Repertoire, and his part of the Sourcebook |

**His part of the Sourcebook has** the three letters with their folios and what was read of each, the museum on the drawing, the two biographies, and the whole text of his author, spread over the four chapters. What the author says about invention stands under *Encoding*. No sentence of it was changed. Only the headings were fitted in, and the link to him runs inside the house.

**One more thing changes on the front page:** Jacob and Wilhelm Grimm no longer *come after the first Opening of the house*. It now says that the Owner decides.

## Raising him

He lies on the Rehearsal as it is today, `81bd2b63`:

```text
git fetch origin
git push origin 9cdfe66b4868ea664239c60aae892afd351aeade:refs/heads/workshop/playhouses/grimm/ludwig-emil-grimm
```

> CAST: Ludwig Emil Grimm comes into Schauspielhaus Grimm
>
> Position: Impresario, the accepted Persona for formal approval | the text as its author handed it in, and the records beside it | for the Owner: does he come into the house as he is?
>
> **You accepted him as written, and not a letter has changed.** Now the checks pass too, because his house lies here: format, Persona, language and index.
>
> The second commit is new to you. It is his part of the Sourcebook, with the letters and with what his author invented.
>
> **He takes no Position by this.** A casting is a decision of its own.

If the Rehearsal has moved before that, take both commits over again on its tip with `git cherry-pick 4e427c10 9cdfe66b`. If the second one meets a conflict, tell us. We write the records anew with a program.

## The open pull request, and the Rehearsal of the Personas

- **Please close the pull request for his text without merging it.** Its red template check was right: his owner isn't in that Rehearsal. If he were merged in both places, he could be corrected in one and not in the other.
- **Keep its branch until both commits have landed.** `0755bda` is the witness that the text is unchanged.
- **What his author handed in for the Sourcebook stays in the Rehearsal of the Personas,** in its own words. That is one commit, `6be36c3b`, the same file as in `0755bda`. The record of the session under `auth-001` belongs beside it, and only you have what it needs. Both can come in one pull request.
- **That Rehearsal goes on.** It keeps the briefs, the authorizations and the records, takes the packages for Jacob and Wilhelm, and opens after the house.

```text
git push origin 6be36c3b3321239c253ae9ae2d0902bb7a518a3b:refs/heads/workshop/playhouses/grimm-personas/ludwig-emil-grimm-account
```

> RECORD: what Ludwig Emil Grimm's author handed in for the Sourcebook
>
> Position: Impresario, a record | the author's own text, unedited, and the record of the session | for the Owner: nothing new to decide
>
> The Persona itself comes into the Rehearsal of the house. This is what stays here.

## The four patches for the new order

**Each is one pull request into its own Rehearsal, and none waits for another.** Please raise them after what lies ready for the same Rehearsal, because each merge moves the tip. For `<unit>` and `<patch>`:

| `<unit>` | `<patch>` | Please after |
|---|---|---|
| `playhouses/andersen` | `order-andersen-house` | nothing |
| `playhouses/andersen-personas` | `order-andersen-personas` | the package for Hans Christian Andersen, if it comes soon |
| `playhouses/grimm` | `order-grimm-house` | Ludwig |
| `playhouses/grimm-personas` | `order-grimm-personas` | the text of his author |

```text
git fetch origin
git switch -c workshop/<unit>/order-of-the-openings origin/rehearsal/<unit>
git show origin/claude/project-thread-rvkaru:road-to-opening/patches/<patch>.patch | git am
```

> CAST: the Company is cast before the house opens
>
> Position: Impresario, the commission follows the Owner's decision | the order of 29 December, in the words of the commission | for the Owner: does it say what you decided?
>
> **Until today this commission said that the house opens without its Personas.** Now it says your order: written and accepted, cast, read by the Critic, then the Opening.
>
> No artistic text, no author's brief and no authorization is touched. Nothing is cast by it.

For the two houses add: *A vacant Position is an exception that nobody wants, and one Persona may hold two.* **The patches for both houses have that sentence since tonight,** with the Owner's word as its source.

**Henriette Wulff's `auth-009` goes into the same Rehearsal as the Andersen patch.** If anything lands there before her, her two commits are made again. The steps are on [her page](../start-request/henriette-wulff.md).

## Checked

Linux, Node 24, on today's tips: the delivery check for Ludwig, for the text of his author and for all four patches, those for Grimm on top of the two before them. The check of the whole house: format, Persona, language, links, index and loans pass, eight documents in the index. The template check that was red on the old pull request passes here. The assembly finds the records up to date. **Not checked:** GitHub's own rules and Windows.
