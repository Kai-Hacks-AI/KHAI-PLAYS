# The root Company: the smallest Opening that lands it

*Item 1596, for the Impresario. It starts when rename F (#550) has landed. The Owner approved the short overview and this order on [28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161917884). Each pull request keeps its own review, and nobody is cast by it.*

**Four pull requests bring four files: three Positions and one overview.** All seats are vacant. The three Positions are the ones that the Owner has accepted, byte for byte. Scene Shop has [read them side by side](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8160526334) and finds three distinct standpoints and no hierarchy, and that no further Position is needed.

## What we left out, and why

| Left out | Why | When it comes |
|---|---|---|
| The casting record in the overview, and the script that writes it ([numbers 1 and 2](../casting/letters.md)) | It shows who sits where, and nobody sits anywhere. It costs five pull requests before the first Position lands | with the first Persona |
| The chart | It draws exactly three Positions. A Company may hold any number of each kind of object now, so the drawing would soon be out of date. The table says the same | whenever the Owner wants it |
| The paragraph about the brothers and Andersen as a possible cast | Personas are the second step, and the paragraph names nothing that is decided | with the first Persona |

**So nothing is lost.** The longer overview stays ready in [`../company/README.md`](../company/README.md).

## What the Owner decided, and what is left

- **The short overview is approved,** with the sentence *A Position stands even when nobody is cast in it.* It names no number of Positions and no vacancies, so it stays true when somebody is cast or a Position is added.
- **Who sits where is told separately:** in the letters of pull requests 2 and 4 now, and in the casting record from the first Persona on.
- **The words of the three Positions** were accepted before.
- **Left is the review of each of the four pull requests.**

**What the rules of 28 December change here: nothing in the Positions.** Their titles have no article already. The three don't mirror a Playhouse, and none of the houses has to have the same.

## The four pull requests

| | Branch | Into | Route | The file, and its blob at the head |
|---|---|---|---|---|
| **1** | `commission/company-standing` | `repertoire` | Registration | `delivery/commissions/company-standing.json` `444f459dda814f2d53e42641bc5d3812e82e0ac5` |
| **2** | `workshop/company/standing/initial` | `rehearsal/company/standing` | Casting | four files, see below |
| **3** | `workshop/company/standing/close` | the same Rehearsal | Closing | `delivery/commissions/company-standing.json` `410c794bc8eaeb57da2049597220f1ba98403ab9` |
| **4** | `rehearsal/company/standing` | `repertoire` | Opening | as 2 and 3 left them |

| File of 2 | Blob | Accepted |
|---|---|---|
| `company/intendant.md` | `89e067d1ea3db99fb401c178e87e29be3730ad8a` | at `69350bbeeefde9ca54f99e50d86b5d65ed8cd90b` |
| `company/impresario.md` | `8a335c7eafcdad1d150a7e575919c82a5794ee3c` | at `9242741fb7538fb6e2eddf3a0bcbff2512136ef9` |
| `company/critic.md` | `6f9ab4898499caff42cd732ff5be1c4ac28d9f10` | at `69350bbeeefde9ca54f99e50d86b5d65ed8cd90b` |
| `company/README.md` | `74a673057e943a83bf02338209d29bbf15f35458` | the simplification on 28 December. The Owner sees these words in 2 |

The values hold whatever else lands. If something lands between 1 and 4, the Rehearsal needs a Sync before 4.

## One line that the Owner is deciding (1632)

**Today's overview says that the Impresario "carries messages between them".** Scene Shop found that this can be read as if everything had to pass through the Impresario. Since then the Owner has decided that neither of the two who look after a queue [is a gate](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8163251109). [`README.company-open-way.md`](README.company-open-way.md) has Scene Shop's sentence instead, and nothing else is different:

> **The Impresario keeps the way between them open.** Each may speak in their own right; a judgement of the Critic arrives as it was written.

| | Before #603 is approved | After #603 has landed in the Rehearsal, and before the Closing | After the Opening |
|---|---|---|---|
| How | one more commit on #603 | one more Casting, `workshop/company/standing/overview` | a new commission with four pull requests |
| What it costs the Owner | nothing extra, because the review is still to come | one more review | four |

**It can't travel with the queues.** They are a Rigging change, and `company/` may only change through a Casting. So the line is cheap now and dear after the Opening.

**The amendment to #603,** with `$Src` and `$Ours` as below and `$Fix` as a new folder:

```powershell
git -C $Src fetch origin
git -C $Src -c core.autocrlf=false worktree add --detach $Fix origin/workshop/company/standing/initial
git -C $Fix rev-parse HEAD
Copy-Item "$Ours/company-commission/landing/README.company-open-way.md" "$Fix/company/README.md"
git -C $Fix -c core.autocrlf=false add company/README.md
git -C $Fix commit -m "CAST: the way between the Positions is open to each of them (#581)"
git -C $Fix diff --stat HEAD~1 HEAD
git -C $Fix rev-parse HEAD:company/README.md
git -C $Fix push origin HEAD:refs/heads/workshop/company/standing/initial
```

**What it has to say:** first `ebb82bfdf9c069f78d24b1eae39370219f4f6120`, then one file with one line added and one removed, then the blob `91386d6c479c53dc98c1e9e493b73980308f8584`. The other three blobs stay. In the letter of #603 the blob of the overview changes, with one sentence more:

> **One line of the overview is new since you approved it:** the Impresario keeps the way between the Positions open, and each may speak in their own right. It follows your decision that neither queue has a gate.

## The invitation

**The overview gets one line in English at its end,** as soon as Discussions are switched on and there is a conversation for the Company:

> [Write to the Owner of KHAI PLAYS here](LINK-TO-THE-CONVERSATION), in any language you like.

- **If the conversation exists before pull request 2,** the line goes in there, with the real link. Then the blob of `company/README.md` is a new one, and the letter names it.
- **If not, the page lands without it,** with the blob above. A link that leads nowhere is worse than none. The line comes with the first Casting after that, together with the longer overview.

## The commands

In PowerShell 7. `$Src` is the usual clone, `$Ours` and `$Work` are new folders.

```powershell
git -C $Src fetch --prune origin
# without conversion of line ends, or the blobs don't fit
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add --detach $Work origin/repertoire
$C = "$Ours/company-commission"
$Record = "$Work/delivery/commissions/company-standing.json"
function Start-Branch($Branch, $From) {
  git -C $Src fetch origin
  git -C $Work -c core.autocrlf=false switch -c $Branch "origin/$From" --no-track
}
```

**1**

```powershell
Start-Branch commission/company-standing repertoire
Copy-Item "$C/company-standing.json" $Record
git -C $Work -c core.autocrlf=false add delivery/commissions/company-standing.json
git -C $Work commit -m "REGISTER: the Company of KHAI PLAYS (#581)"
git -C $Work rev-parse HEAD:delivery/commissions/company-standing.json
```

**When 1 has landed,** the Rehearsal is made at that merge:

```powershell
git -C $Src fetch origin
git -C $Src push origin "refs/remotes/origin/repertoire:refs/heads/rehearsal/company/standing"
```

**2**

```powershell
Start-Branch workshop/company/standing/initial rehearsal/company/standing
New-Item -ItemType Directory "$Work/company" | Out-Null
foreach ($Name in "intendant", "impresario", "critic") { Copy-Item "$C/company/$Name.md" "$Work/company/" }
Copy-Item "$C/landing/README.company.md" "$Work/company/README.md"
git -C $Work -c core.autocrlf=false add company
git -C $Work commit -m "CAST: the Positions of the Company and an overview (#581)"
git -C $Work ls-tree HEAD company/
```

**3,** and 4 is the Opening of the Rehearsal itself.

```powershell
Start-Branch workshop/company/standing/close rehearsal/company/standing
Copy-Item "$C/landing/company-standing-spent.json" $Record
git -C $Work -c core.autocrlf=false add delivery/commissions/company-standing.json
git -C $Work commit -m "CLOSE: the Company is ready to open (#581)"
git -C $Work rev-parse HEAD:delivery/commissions/company-standing.json
```

## The letters

Numbers 1 and 3 keep [the letters 3a and 3c](../casting/letters.md#3a-the-companys-commission). These two are new.

> CAST: the Positions of the Company and an overview (#581)
>
> Position: Impresario, the root Company proposed | Intendant, Impresario and Critic as you accepted them, and nobody cast | for the Owner: review the four files
>
> **With this approved, the three Positions have their final text.** The three files are the ones you accepted, byte for byte. The overview is the short one that you approved. It counts no Positions and no vacancies.
>
> **Today all three are vacant.** The page doesn't say so, because that will change. The Personas come later, in a step of their own.
>
> `<packing list: four files with their blobs; checks at this head>`
>
> For the Owner, three chairs carried in, to be looked at from all sides. The Impresario

> OPEN: the Company of KHAI PLAYS, three chairs and nobody in them yet (#581)
>
> Position: Impresario, Opening of the root Company proposed | three Positions and the overview, all vacant | for the Owner: approve, or say what is missing
>
> **With your approval the Company has its place at the root, and counts as landed.** It gives nobody a permission and casts nobody.
>
> `<packing list: four files and the record; base and head; checks at this head>`
>
> For the Owner, three chairs, and the light is on. The Impresario

## What changes afterwards

- **The casting script (numbers 1 and 2) then comes on top of a landed Company.** Its check asks for a casting record in the overview of every Company that a pull request touches. The page here has none, so the longer overview comes with the first Casting after that, which needs a registration of its own.
- **The Dramaturg reads `company/` when asked for it by name.** That it does so by itself comes with number 1.
