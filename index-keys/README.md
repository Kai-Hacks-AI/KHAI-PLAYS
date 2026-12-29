# How each house names a work

*After Scene Shop's [1680](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8169262071). [The Owner said yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8178481334) on 29 December, and the patch below is folded into the house assembly.*

**The front pages of both houses already use these registers,** as [the page on the work index](../work-index/README.md) set out: `HCA-8` for *Prindsessen paa Ærten*, `KHM-1843-182` for *Die Erbsenprobe*. Three things are added: one rule is made simpler, the Sourcebooks name the works they rest on, and OPERA's guide gets two sentences.

## The rule

| | The key | Example |
|---|---|---|
| **A work of Andersen** | `HCA-` and its number in the [register of the H.C. Andersen Centre](https://andersen.sdu.dk/vaerk/register/om_e.html) | *Den lille Havfrue*: `HCA-16` |
| **A tale of the Grimms** | `KHM-` and its number | *Hänsel und Gretel*: `KHM-15` |
| **a tale whose number later went to another one** | the year of the edition stands before the number | *Die Erbsenprobe*: `KHM-1843-182` |
| **one of the children's legends** | `KL-` and its number | `KL-1` |
| **Anything else,** such as a letter, a diary, a legend from *Deutsche Sagen* or an essay | **no key of ours.** The collection or the archive that keeps it, and its own number there | Andersen to Zeise, 6 March 1845, SDU 3559 |

**The year only where it is needed. That is new.** So far every Grimm number had one. But `KHM-1812-15` and `KHM-1843-15` would look like two works, and they are one tale in two editions. *Die Erbsenprobe* does need its year: in later editions number 182 is *[Die Geschenke des kleinen Volkes](https://projekt-gutenberg.org/authors/brueder-grimm/books/kinder-und-hausmaerchen/chapter/186)*.

**The key names the work, and never what was read.** Which edition, which page and which scan stand beside it, as today. `HCA-8` says which tale it is, and the source says that we read the print of 1835.

**The key follows the source and not the house.** A Play of the Grimm house that draws on Andersen's tale names `HCA-8`.

**Our own texts keep our own names,** such as `grimm-teller`. A Play about a tale is no edition of it.

**We cite numbers and titles and copy no register.** A key is looked up when a work is first named, and there is no list of works in advance.

## What changes

| | What | When |
|---|---|---|
| **1** | [`1-house-assembly.patch`](1-house-assembly.patch): the Sourcebooks name three works by their key (`HCA-9`, `HCA-16`, `KHM-15`), and the Grimm front page explains when a year stands there | done |
| **2** | The two rows of the Princess Plays | nothing. Both keys stay |
| **3** | Two sentences in OPERA's guide for Sourcebooks | the next time OPERA is worked on. The guide lies in several Skills, and a change of its own would cost a whole Opening |

The two sentences for the guide, after "Link to what supports the claim.":

> When an author's works have an established register, name the work once by its number there, beside its title. The number identifies the work and never the witness: `id` and `edition` still say what was read.

**No field and no check changes.** In a Sourcebook the key stands in the prose. The field `id` stays with the page or the book that was read.

## Checked

The numbers 8, 9 and 16 stand in [the Centre's table](https://andersen.sdu.dk/vaerk/register/eventyr_e.html). Number 15 is that of all three editions in our own Sourcebook. With the patch and the texts now in review both houses pass the whole house check, and the seven tests of the assembly pass (Linux, Node 24). **Not checked:** any other number, and whether the Centre promises never to change one. Its page doesn't say so, which is one more reason to keep the title beside the number.
