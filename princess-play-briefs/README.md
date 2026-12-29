# The next change to the briefs of the two Princess Plays (1122, 1135, 1145)

**This is version 3, open as #555 and #556. [Version 4](v4) goes on top of it.** #555 also carries the corrected pages of the tale, which `grimm-play.patch` here does not.

**Ready to be cast on the merged briefs** (#551, #552), one Play at a time, before each writing session is authorized.

| Patch | Applies on | What it does |
|---|---|---|
| `grimm-play.patch` | `b80bd12`, the tip of `rehearsal/plays/grimm-play` | everything below, and the Owner's clarification of #217 in the same four places as in the Andersen Play |
| `andersen-play.patch` | `0c0ea96`, the tip of `rehearsal/plays/andersen-play` | everything below, and "a Andersen Play" becomes "an Andersen Play" |

**In both:**

- **A choice, not a decision that is owed** (the Owner's decision 5 on [#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553)). The brief asks for a consequential choice that nobody faces in the tale, for the forces that meet, the costs, and what can bring the Play to a stop. It asks for no list of endings. O2, V7 and the reading question in the acceptance follow.
- **Feelings and motifs** (decision 4). A person may have feelings, established or arising, and the Play doesn't prescribe how they are resolved. Other motifs stay open. The two sentences about street lighting stay, because they keep the comparison clean.
- **An invented mother tongue, dialect or accent** (decision 3, which speaks of historical Personas; here it goes for invented people too).
- **"Write from within" allows a voice that observes from outside.** This is Scene Shop's proposal and goes beyond the decisions.
- **No wait for Language and Tongues** (the Owner's [decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8132647908) on 1123). `commission.md` says: a Play takes one of them in only where it adds meaningful dramatic tension, as its test has shown. Otherwise the Play goes ahead with its own lens.
- `play.md` names itself as its owner (#512), and "House" becomes "Playhouse" (#550).

In the writing session the author reads only `author-brief.md`. The reading question of #543 stands in `acceptance.md`, so the author doesn't see it.

| File after the patch | Bytes | SHA-256 |
|---|---:|---|
| Grimm Play, `author-brief.md` | 19273 | `ab250cc4c348b0e802d0a373f2fcde0025616f81a0aa9f73b1b9c20d7c8e0a09` |
| Grimm Play, `acceptance.md` | 5806 | `2c172107718ceebb4889f7869b48409c7f17e646c044c36f2c435cfee7c82ffc` |
| Grimm Play, `operator-brief.md` | 5027 | `cfdd0ac03477b1db478b5b0016958c177b15d42783b35e93cb90a272f14648b3` |
| Grimm Play, `commission.md` | 2678 | `c7119e9b9f08ba2286e52f4c2c0a9c36456a4915f9541ff9f8ec3ceb26c6c49b` |
| Andersen Play, `author-brief.md` | 22933 | `a06e6a5c469f2f92d31f1dfa1fbe2abfaa6246f3f35304d529bafba6790f32ea` |
| Andersen Play, `acceptance.md` | 5840 | `29610a5471aa3f9c9eaa0a0d81d06a4fd42eed4d7261fd2c09cfa241a870ee94` |
| Andersen Play, `operator-brief.md` | 4229 | `43b0ce402f0b1698ca950c37ace6879d026945680c2b4628c4758a520aeb744b` |
| Andersen Play, `commission.md` | 2732 | `c09ad1e0a229052fa0cb3b02335d075d9282ad5e8036e73b368dcb5dbb6781c4` |

The language check finds nothing in the author's briefs and the acceptances, and the same as before in the other files.

## Andersen's brief at the ground of the Princess Plays (company/66)

**`andersen-playhouse.patch` is new and holds everything for the Andersen Play.** It is also a finished commit on the tip `1032790` of the Rehearsal: `468676febcfb4830f83f9bf23d2b4c575a41e562`, and a second on top of it for company/70: `6f6ce665d16dde4301aa0e2a878ebc3ff0c81247`. **A third, `40c938a7d13909f5d35bdd8ca530d413d1575ece`,** answers the Owner's two corrections of 29 December: the checksum of the whole scan stands apart from those of the three pages, and the author's material no longer speaks of a private meeting.

| Now in the author's brief | Rests on |
|---|---|
| The first booklet came out on 8 May 1835 | [register of works](https://andersen.sdu.dk/vaerk/register/info.html?vid=8) |
| What the print shows: the princess comes to the gate, names herself, tells of her night, and the household holds the test | print of 1835, read in [Dal's edition, I, 41–42](https://tekster.kb.dk/text/adl-texts-hcaeventyr01val-shoot-workid57967.pdf) |
| What the handwritten leaf shows, and that it is a fragment, undated and read by one reader | [the leaf](https://digitalesamlinger.kb.dk/manus/vmanus/2011/dec/ha/object395135/da/), Scene Shop's reading (company/14) |
| Andersen wrote in June 1862 that he had heard the tale as a child. The critical edition calls its origin disputed | [Dal VI, 4](https://tekster.kb.dk/text/adl-texts-hcaeventyr06val-shoot-idm139779805354496.pdf) and [VII, 25](https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890599979968.pdf) |

The merged brief said nothing false about the tale. It said too little: neither the leaf nor Andersen's own word was in it. The process of the house has its name, `eftertryk.md`. The difference to the other tale stands only in the operator's brief.

**Added from company/49 (company/70):** the letter of 26 March 1835, known through [Dal VII, 19](https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890600113216.pdf), and the foreword of 1837 ([Dal I, 19–20](https://tekster.kb.dk/text/adl-texts-hcaeventyr01val-root)). From company/50 nothing goes to the author: no source places this tale among those read in Berlin. The commit of the house's Opening stays open until that day.

## The Grimm brief at the ground of the Princess Plays (company/67)

**`grimm-playhouse.patch` is new and holds everything for the Grimm Play.** It is also a finished commit on the tip `f9e027c` of the Rehearsal: `51f7a8135f1fc7a618516c3264248ddb706a96cd`. **A second, `fc2221a6501f04b2b1802b7be363a19c4a771fe9`,** carries over the Owner's two corrections of Andersen's brief (company/71). **The newest, `7f59229a09f0ea56971266804ae16d7408e04e92`,** takes the suggested reason for 1850 and every mention of Andersen out of what the author reads. It stands in the operator's brief, with its source.

| Now in the author's brief | Rests on |
|---|---|
| What the edition of 1843 shows: she has chosen the prince, comes without an entourage and says what she wants; the queen makes the test | our [ground](../grounds/grimm-koenigstoechter.md), read again in [a modern reprint](https://www.childstories.org/de/die-erbsenprobe-372.html) |
| Wilhelm had the tale from his son Herman, and the edition of 1850 leaves it out. The suggested reason stands only with the operator | [Dal VII, 25](https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890599979968.pdf), after Bolte and Polívka, III, 331. Neither those notes nor a Grimm manuscript has been read |
| Two texts of the house, no Pitch | the Rehearsal of Schauspielhaus Grimm, which has none |

company/48 (who told the Grimms their tales) has arrived and says the same about this tale. It adds Kirsten Fenger as a second report and calls it a later one, not a note from the day of the telling. The brief already says so.

## Single texts of the Playhouse instead of a lens (1598)

**Take these two. They contain everything below.** `grimm-playhouse.patch` goes on `f9e027c`, the tip of `rehearsal/plays/grimm-play`, and `andersen-playhouse.patch` on `1032790`, the tip of `rehearsal/plays/andersen-play`. Each is one Casting and touches only the folder of its Play, so it applies before or after the Sync.

- **The author is offered single texts of the own house** and borrows what the Play would be poorer without. One, several or none: a Play without a loan goes on like any other, as the Owner [asked](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165843962) on 28 December ([Scene Shop, 1567](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8160550463)).
- **Nothing of the other house is offered,** and neither are the Director, a Persona, the Place or the overview.
- **The source of the tale and the four wordings** are in it, as in 1545 and 1546.
- **`<name>` stands for the name of the Process,** which its author chooses. [One command](../start-request/princess-plays.md#on-the-day-the-house-has-opened) fills it in on the day, with the commit of the house's Opening, and writes the patch that is really cast (1642).
- Tech Table's three patches of 1582 are taken in. We changed them in three places: the Place of the house isn't offered, nothing is a condition, and the files have their names already.

## The source as a reference, with the four wordings (1545, 1546)


**Use these two instead of the 1278 patches below, which they contain.** `grimm-source.patch` and `andersen-source.patch` are one Casting for each Play. They touch only the Play's own folder, so they apply before or after its Sync. Both are held.

| | Grimm Play | Andersen Play |
|---|---|---|
| What the author gets | the full text, copied from the [linked transcription](https://de.wikisource.org/w/index.php?oldid=3491274) of the 1843 edition | three page images, as before |
| What changes in the author's brief | the source, the print error *eine* for *keine*, the two ways of counting the pages, the four wordings | the four wordings only |
| What the operator's brief gains | the link, and the Berlin scan as a witness | the link and the hash of the library's PDF |
| `author-brief.md` | `d89d4c0b30b1f93cac21314faa44b853c9460b101f4e88c18ec0f71cd0655272` | `488edea0b6cad4cc9482edc264d790a609f7f915af4440121f67a8ffa66425e2` |

**Andersen's acceptance** also says who reads the finished Danish and what the record has to admit, as the Owner decided on 28 December. The author never sees that file.

The tale itself is in neither patch. It stays on the operator's machine, and its hash goes into the authorization.

## Small corrections before the final pin (1278)

`grimm-1278.patch` and `andersen-1278.patch` go on the tips of `rehearsal/plays/grimm-play` and `rehearsal/plays/andersen-play`. The author's brief gets Scene Shop's four wordings of 1278, and `acceptance.md` follows it in O2 and O5. The example with the cold coffee is out, because pictures in a brief come back in the work. One small Casting for each Play, before the authorization is prepared. The hash of the Grimm brief in the preview changes with it.
