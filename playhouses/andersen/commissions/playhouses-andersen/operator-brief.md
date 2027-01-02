---
title: "Operator's brief for the Andersen Playhouse, first Opening"
language: en
unit: playhouses/andersen
commission: playhouses-andersen
earlier_material:
  commit: dc51c901f4b98ee9d03855b4dbc121a14d79317e
  folder: patterns/andersen
---

# Operator's brief for the Andersen Playhouse, first Opening

This text is for the operator and the readers. No author sees it.

## Running the writing

| Session | Gets | Minutes |
|---|---|---:|
| Place | `author-brief-place.md` and the Playwright Skill, as renamed | 60 |
| Position, Process and Pitch | `author-brief-company.md` and the Playwright Skill, as renamed | 120 |

- **Each session is new,** in an empty folder outside any repository, without web, connectors, memory or another brief. No author hears that others exist.
- **The author may get the output of the format checks back,** up to three times in the same conversation, and nothing else.
- **The three older texts** stand at the end of `author-brief-company.md`, so that the author needs no other file. They are the words of `patterns/andersen` at the commit above, without their first lines.
- **An object may be missing at the end.** If the author left one out and says why, the session has succeeded. Nobody asks for it afterwards.
- **A weak text is never a reason to run again.** It goes to the readers as it is.

## Putting the house together

**The Position** stands directly in `company/`. The Process and the Pitch lie in `company/process/` and `company/pitch/`, because they are nobody's chair.

**The overview,** `company/README.md`, names each Position that was accepted and says who sits there. Today that is nobody. Its words are in the record below: Scene Shop wrote them and [the Owner accepted them](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8160667455). It contains no order of rank and no permission.

**The Repertoire** starts from the record below. Leave out the line of a text that wasn't accepted.

**The Sourcebook** is written in English. Each author hands in an account of their own choices, and the operator sorts the evidence beneath it.

| What the evidence supports | Sections of the older Sourcebook |
|---|---|
| the narrator | *Til de ældre Læsere*, *Den lille Idas Blomster*, *Den uartige Dreng*, *Johan de Mylius*, *Litteraturhistorisk fremstilling*, *Første Hefte* |
| the Process | *Den lille Havfrue*, *Keiserens nye Klæder*, *Fyrtøiet*, *Første Hefte* |
| the Pitch | *Brevet til Heinrich Zeise*, *Dansk Litteratur-Tidende*, *Fædrelandet*, *Tom Lundskær-Nielsen*, *Engelsk oversættelsesforord*, *H. C. Andersens Dagbøger III* |
| nothing in this house. They belong to the Andersen Play | *Prindsessen paa Ærten*, *Die Erbsenprobe*, *Erik Dals kritiske tekst*, *Brevet til Jonas Collin*, *Flemming Hovmanns udgiverkommentar* |
| the Place | [the earlier operator's brief](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/fe1b1533ba3fd24510b2a967d77f9ad739620736/final-briefs/playhouses/andersen/commissions/playhouses-andersen/operator-brief.md), the sections on the lodging in Berlin |

- **The table is a proposal.** The accepted texts decide. A section that supports none of them stays behind.
- **Sections are carried over with what was read and what stays open,** said again in English and with nothing added. No text by others is copied. Sources are named and linked.
- **One sentence points to the older material** by its full commit, and says that its test was *not established*. Nothing there is changed or removed.
- **What the author invented is called invented.** A choice needs no witness.

## The overview record

`````markdown
---
title: "Selskabet"
language: da
---

# Selskabet

Her er et selskab, hvor en stemme kan høre hjemme, uden at den, der taler, har fået sin egen plads. Det, der bliver sagt, kan nå helt hen til den, der ikke var ventet, og lyde anderledes dér. Sådan tager Andersens teater form i sit selskab.

- [<name of the Position>](narrator.md): ubesat

Hvad lægger du mærke til, og hvad savner du? [Skriv til ejeren af KHAI PLAYS her](LINK-TO-THE-CONVERSATION), på det sprog, du helst vil bruge.
`````

- **The first paragraph and the invitation are accepted** ([28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161636051)) and stay word for word.
- **The invitation is the one from the front page of the house.** Leave the line out until there is a conversation to link to.
- **The heading is ours** and only a label.
- Leave out the line of a Position that wasn't accepted. If the author gave it another name, that name stands here.

## The Repertoire record

`````markdown
---
title: "Andersen Playhouse — Repertoire"
language: en
---

# Andersen Playhouse — Repertoire

## Works

| Register | Work |
|---|---|
| `HCA-8` | *Prindsessen paa Ærten*, 1835 |
| `meeting-1845` | *The Meeting*, shared with the Grimm Playhouse |

Where each of them stands is said on the [front page of the house](README.md).

## What may be borrowed

The Playhouse lends its [Place](playhouse.md) and the texts of its Company, each on its own:

- <title of the Position, linked>
- <title of the Process, linked>
- <title of the Pitch, linked>

They are written in Danish and keep their language and their voice wherever they are borrowed. Borrowing one brings no other with it, and no work has to borrow any.

## Terms

The Andersen Playhouse owns these texts and decides on every change to them. It doesn't own the historical person, his writings or any way of telling as such.

A work that borrows names the file, the Playhouse as its owner and the full commit, says what it borrows it for, and leaves the file as it is. A loan passes on no ownership, and the Playhouse doesn't govern the work that borrows. Staging, adapting, translating and publishing each need a permission of their own. The Repertoire, the Sourcebook and the overview of the Company are records and aren't lent.
`````

## The readings

Who reads what stands in the acceptance. The older version is shown to a reader only after their own finding is written down, and to the Critic's seat not at all. That seat reads once, when the whole Company is there, and gets no single text before.

**The Danish** is read once, when the finished texts are there and before the Closing: every accepted Danish text and the overview together. The two tested readers do it, `gpt-6.2-astra` and `claude-sonnet-5-6`, each in a session of its own that needs the Owner's yes. Neither sees the marks of the other or anything from the author's session ([the Owner, 28 December](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161636051)). A seat checks every mark by hand against the text, and the marks that don't hold are named as well. The Sourcebook says that no native Danish literary reader has read these texts.
