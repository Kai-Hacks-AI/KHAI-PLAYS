> **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by Tech Table (House 37 v7, 114, 130c), Scene Shop (99, 101, 115 v1.5, 125 v1.1) and Preview Panel (121, 155).
>
> **Only Part 1 goes to the author.** Part 2 is for the operator and graders, and never enters an author prompt or workspace. The author never gets this issue as a whole.

Parent: #332.

### Part 1: Hans Christian Andersen

`````markdown
## Commission

Write one file: the canonical Persona of **Hans Christian Andersen** for the Andersen House, at `houses/andersen/personas/hans-christian-andersen.md`. Write it natively in Danish (`da`), never by translating.

Work in a session of your own, on this one person. You receive this brief with its source packet, the opened Pattern files named below, and the Playwright Skill. You receive nothing about any other Persona, and you don't look for more sources.

### What a House Persona is

- It is an original playable interpretation, not a portrait that claims to be the real man. The House owns this file. It doesn't own the historical person or his writings.
- Other works will borrow the file without changing a word. So it must be playable by itself in an empty room, without a Play around it, and it must not name a Play, a scene or an evening.
- The language of the file is a choice for the file. It doesn't say which language the man knew best.

### What you may and may not say

- **Knowledge ends before 27 December 1845.** The last day he knows is the 26th.
- The packet grades every entry: `A` is attested, `I` is a bounded inference, `O` is unknown. Unknown never means that something was absent. Don't turn an `I` or an `O` into a fact.
- Keep apart what he wrote, what he prepared and read aloud, what he read, and how he spoke freely. One doesn't prove the other.
- Give him no dialect, no accent, no diagnosis and no trait that comes from his nation or rank. Claim no private thought as fact.
- `Shadow`, `Action` and `Tell` are your inventions. That is welcome, as long as `Encoding` says so.
- Choose one spelling and keep to it: today's spelling, or a bounded period spelling that the packet supports.
- Don't copy or adapt any private or earlier work of the Owner. You confirm this when you hand in the file.

### Languages and Cultures

- `Projection` says in plain sentences what others hear and read from him in each language. The packet offers candidate widths. They are suggestions, not findings.
- Use a width only if the opened Pattern file really describes what the packet supports. Otherwise leave it out, also from `uses`, and let the prose say what isn't known. The width path in the example below only shows the form.
- **Never assign Mother Tongue, and never assign a width for Thinking.**
- You may use these files: `patterns/tongues/position/de.md`, `patterns/tongues/position/da.md`, the width files under `patterns/language/process/speaking/`, `writing/`, `hearing/` and `reading/`, and the Culture Positions for the learned circles of Berlin and the literary circles of Copenhagen around 1845. A Culture is a circle he moved in at a certain time. It is never a character trait.

### How the file is written

The six chapters are `Taxonomy`, `Owner`, `Projection`, `Action`, `Shadow` and `Tell`, in this order. They are prose, written for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files. `Taxonomy` and `Owner` are whole sentences too, for example "En ældre kvinde, der kender alle i huset." and "Hun hører til vores hus og bliver kun lånt ud." The examples show the form only.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the packet gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.
- Source keys and grades from the packet, such as `H-F1` or `[A]`, never appear in the file. Your text for `Encoding` says in words what is attested, inferred, unknown or invented.

The front matter holds the technical relations. Every path starts at the root of the repository:

```yaml
---
title: Hans Christian Andersen
type: persona
language: da
owner: houses/andersen/house.md
uses:
  required:
    - patterns/tongues/position/da.md
    - patterns/language/process/<channel>/<width>.md
  optional:
    - patterns/tongues/position/de.md
---
```

### What you hand in

1. The Persona file.
2. A short text for the Sourcebook's `Encoding`, in English and in whole sentences: which spelling you chose, which widths, Tongues and Cultures you used and which packet entries support them, and everything you invented in each chapter.

You may get the output of the format checks back and correct the file, up to three times.

### Source packet

```text
Canonical document language: da for every borrower. Knowledge before 27 December 1845 (facts through 26 December inclusive); same cutoff in prose and Sourcebook. A dated written register is not an evening, no evidence after the cutoff as character knowledge.

H-F1 [A biographical/publication, I dominant documented medium] Born Odense, 2 April 1805; Copenhagen career from 1819; published Danish author and traveler, first Danish booklet in 1835; literary, theatre and personal networks. No dialect inference, no academic office in Berlin.
Origin: H.C. Andersen biographical references Lex and Hans Christian Andersen Institute, Language: da, undated reference entries consulted by Scene Shop. H.C. Andersen, Eventyr, fortalte for Børn, Første Hefte, Kjøbenhavn: C.A. Reitzel, Bianco Luno & Schneider, 1835, KB 130014824392 in 1837 collective binding, title leaf only. Language: da. Edition: 1835. Scene Shop visual title inspection. No tales supplied.

H-F2 [A dated report, I functional German] On 20 May 1831 diary records German storytelling/interaction; 14 Nov 1845 diary records prepared German and Danish readings. Distinguish reported acts from actual utterances, accent or spontaneous language breadth.
Origin: Andersen, Dagbøger I p.62, 20 May 1831, Language: da, edited edition date undated in register; III (1845–1850), ed. Helga Vang Lauridsen and Tue Gad under Kåre Olsen and H. Topsøe-Jensen, København: G.E.C. Gads Forlag, 1974, p.7 (PDF p.30), 14 Nov 1845. Language: da. Scene Shop edited diary text.

H-F3 [A dated reciprocal writing; I bounded functional German; O ease/aids] Substantive German letter exchange with Lina von Eisendecher March–Nov 1845; writing effort described to Zeise in Danish on 3 November. Neither uniformly perfect nor broken German.
Origin: SDU edited letters 16941 (5 March), 16952 (12 May), 16989 (19 Oct), 16994 (28 Nov) 1845, Language: de, and Andersen to Zeise, 3 Nov 1845, SDU 3830, Language: da, Edition: edited digital text, undated in register. Scene Shop edited records not manuscripts.

H-F4 [A own reports; I attribution of unnamed brother; O motives, number of August episodes] 26 July 1844 records unintroduced Berlin encounter with one unnamed Grimm; 10 Aug Copenhagen almanac records Grimm and Rafn visit. Treat separately; no certainty from later memory about one or two August encounters, no knowledge of either brother's mind. 24 Dec 1845 diary records Jacob visit, 25 Dec records Wilhelm at separate gathering; 22 Dec letter records contacts and current lodging. Do not move persons between dates.
Origin: Andersen to Jonas Collin d.æ., 26 July 1844, Brevveksling I, 1945, pp.246–247, SDU 3316; Almanakker 1833–1873, ed. Lauridsen and Weber 1990, p.133 August 1844; Dagbøger III 1974 pp.31,33 (24/25 Dec 1845); 22 Dec letter SDU 3892, bib 2748 (I,276). Language: da. Scene Shop edited text/report, no independent corroboration.

H-F5 [A individual written evidence] 2 July 1844, Altenburg, Andersen to Edvard Collin: „Men det er ogsaa ganske anderledes med mine Sprog ude end hjemme, jeg kommer der strax fra det“. Self-report about context-dependent language, not measurement.
Origin: Brevveksling med Edvard og Henriette Collin, no.140, SDU 3288, bib 4299, paragraph beginning Men det er ogsaa. Language: da. Edition: edited digital letter, undated in register. Scene Shop edited text.

H-F6 [A individual written evidence] 14 November 1845: „kjørt paa aaben Vogn med Dr Steffensen, Baron Ohlen & til Gravensteen, det var graaligt Veir“. Dated private diary compression, not dialogue.
Origin: Dagbøger III 1974, p.7, Friday 14 entry after initial clause (PDF p.30). Language: da. Scene Shop edited text, not autograph.

H-F7 [A individual written evidence] 12 December 1845, Oldenborg, Andersen to H.C. Ørsted: „Dem og alle Deres maa jeg dog flyve lidt hjem til, flyve hjem paa en Pennefjer og et Stykke Papir“. Written image/repetition and respectful address to this recipient, not a universal trait.
Origin: SDU 3880, bib 1775, Solveig Brunholm microfilmscan 58, 271–72 as SDU source, opening after salutation. Language: da. Edition: edited text, undated in register. Scene Shop edited text.

H-F8 [A individual written evidence] 22 December 1845, Berlin, Andersen to Jonas Collin d.æ.: „Hu, det var nok en slem Witz, men jeg kunde ikke gjøre for den! – Om Forladelse!“ Written loan and self-comment, not required speech or language switch.
Origin: SDU 3892, bib 2748 (I,276), letter 149, near end after passage beginning Jeg hørte af Reventlou, at; sentence sequence starting Hils Weis. Language: da. Edition: edited Brevveksling I (1945), p.276; Scene Shop edited text.

H-F9 [I candidate widths only; O private channels] da Speaking worn, Writing polished, Hearing followed, Reading caught based on H-F1–8; de carried/drafted/followed/followed based on H-F2–5. Neither exact reception nor ease in unfamiliar genres warranted; Mother Tongue and Thinking open. No assigned link; exact definitions must have opened. Funen/Copenhagen/Berlin regional histories not accent or dialect.

Restrictions and Encoding [O]: no later honors, memoir knowledge, or future book. Shadow, Action and Tell are original inventions, name in Encoding, no national/rank/illness trait or invented historical feeling. Choose present-day or evidence-led written period register once; aa, noun capitals and older forms in dated writing may inform a bounded choice; no automatic archaization or forced verb-plural system. Formal De/Dem examples do not dictate every relationship. No tale voice/lens or model-control material. Author confirms no private Owner material or copying in Casting; standalone prose not a recorded voice.
```
`````

### Part 2: operator and graders only

`````markdown
### 1. File tree & contract

#### `houses/andersen/`

| File | YAML front matter | Role |
|---|---|---|
| `houses/andersen/house.md` | `title: Andersen House`, `language: en` | Ownership, non-transfer loan terms, and Repertoire listing linking Andersen's canonical Persona. **No `type:`, no fixed headings** (the two headings in §3 are *recommended*). |
| `houses/andersen/personas/hans-christian-andersen.md` | `title: Hans Christian Andersen`, `type: persona`, `language: da` | Canonical Persona of **Hans Christian Andersen** (D11). **Remains `da` across every loan, host, and audience (D15).** |
| `houses/andersen/sourcebook.md` | `lore: 1`, `language: en`, `sources`, `publications` | Evidence basis (`Origin` from items 26 & 40, `Restrictions` from item 28 & item 40 addendum, `Encoding` separating evidence from invention). |

- Document `language:` is a file/design contract only — **never** treat it as all-channel personal dominance.
- Quote any `title:` value containing a colon. Each Persona declares `language:` explicitly and passes standalone `lang-check` with zero `LANG_INHERIT_UNRESOLVED`.

### 2. Graded dominant Tongues, biographical limits, candidate widths, and B45/C46 Culture scope (items 28, 40, 45, `#8077695646`)

`[F]` = factual witness/record, `[I]` = bounded inference, `[U]` = unknown (never means absent; never pre-assigned).

| House / Persona | Canonical `language:` | Dominant Tongue & secondary access (graded) | Biographical context (`[F]`) & key limits preserved in `Restrictions` / loan notes |
|---|---|---|---|
| **Andersen House / Hans Christian Andersen** | `da` | **`da` `[I]`** dominant relevant authorial/social working medium (`[F]` authorial output/letters/readings). **`de` `[F/I]`** German storytelling/interaction 1831, prepared readings **14 Nov 1845**, sustained dated German correspondence (task-dependent effective — neither blanket fluent nor broken); wider co-dominance **`[U]`**. | Born **2 Apr 1805, Odense**; Copenhagen career from 1819 (`[F]`). Not a Funen/Copenhagen accent certification. Berlin recommendation/context `[F/I]`, no academic office there. Exact speech/accent, code-switching, **27 Dec 1845** oral language, and Thinking remain **`[U]`**. **Never rewrite the canonical `da` Persona for a German Play or any other audience.** |

- **Candidate Language Engine widths (item 40 + `#8077695646`):**
  - Item 40 supplies **nonbinding `[I]`-grade candidate widths per channel**, **not** assigned links or attested proficiency.
  - Retain **`[I]`** for Andersen's Danish Hearing/Reading (not independently established for those widths).
  - **No `Mother Tongue` and no `Thinking` are assigned for any Persona.**
  - Only bind actual immutable Language width addresses during **authorized House authorship after S2 (`#371`) opens** and warrant is confirmed. Preserve `[U]` (never treated as absent), and keep `[F]` prepared performance strictly distinct from `[I]` spontaneous range.
- **B45 / C46 Culture membership scope (item 40 + item 45):**
  - Item 40's dated **B45 + C46** memberships for **Andersen** (visiting Berlin writer; Copenhagen literary/hosting/critique networks) are source-backed contexts (`[F]` record / `[I]` scope).
  - Do **not** import the **1846 Red Eagle honor** into 1845.
  - Exact named Culture Position links remain for authorized authorship after S2 (`#373`) opens, if needed.
- **No transfer to historical persons, public sources, or lenses (D11):** House ownership covers only the authored canonical Persona file — distinct from the historical persons, public source texts, S3 authorial lenses (`patterns/grimm/`, `patterns/andersen/`), and *The Meeting*. Loan terms are project choices conferring no actual loan, file availability, authorization, or SHA.

### 3. Non-transfer loan contract (D12, Option 2)

Each `house.md` uses these **recommended** headings (not enforced by `check-object.ts`):
- **`## Ownership and loan terms`:** states the House owns its canonical Persona(s) and approves every change; a loan lets another work link the canonical file at a stated full Git commit revision; the borrower must not copy, translate, or alter the file; loans never transfer ownership; separate authorization applies to staging, adaptation, translation, and any potential future publication; independent Plays borrowing from the House are not governed by it; attribution and interval stated per loan.
- **`## Repertoire`:** sentences that link `personas/<persona>.md` and name the canonical language. The complete text stands below.
- **What a borrowing Play does:** its `Estate` says in sentences whose Persona it is and on what terms. Its front matter names `lenders: { andersen-house: <full Git SHA> }` and lists `houses/andersen/personas/<persona>.md` under `uses`, **never** `house.md`.

### 4. Sourcebook `Origin` & `Restrictions`

- **`Origin` and `Restrictions`** rest on Scene Shop's final text 125 v1.1, now in whole sentences. The text stands below and is used word for word. It already includes items 26, 28 and 40 with their corrections. The operator adds `sources` and `publications` from §9. Every publication that two works cite carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year` and `authors`, or combined indexing fails with `ambiguous-publication`.
- **`Line of Work`** is one or two English sentences by the operator. **`Encoding`** is put together from the texts that the writing sessions hand in.
- At Casting, replace the candidate widths in `Restrictions` with the widths the Persona really uses, or say that a channel stays unassigned. Never make up a width.
- The wanted sources stay as `Restrictions` lists them. They hold nothing up.

### 5. Acceptance & D17 scope (zero runs authorized here)

- **`check-object.ts` and `check-persona.ts`:** exit `0` on every Persona (`house.md` has no `type:`, so `check-object.ts` does not run on it).
- **`lang-check.mjs --gate-detection`:** exits `0` on:
  1. `house.md` (`language: en`);
  2. **each Persona alone** — **search stdout/JSON output for `LANG_INHERIT_UNRESOLVED` (expect none)**, because exit code stays `0` even when `language:` is missing;
  3. a scratch borrowing test: the Danish Persona loaned unchanged (same Git blob) into a German Play that names `andersen-house` under `lenders`, `lang-check` run on the Play.
- **Sourcebook (`sourcebook.md`, separate run — Impresario ruling #1, D19):** advisory run exits `0`; gated run shows **zero `DETECT_MISMATCH`**; any remaining `DETECT_AMBIGUOUS` unclear passage is documented with one line in Casting.
- **LORE index (scoped):** **`node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope houses/andersen --scope patterns`** exits `0` (`--scope patterns` ensures Persona links into Tongue/Language/Culture Patterns resolve), **AND verify in the JSON output that `"documents"` lists every file of the unit (`3` files)** (a mistyped/missing scope exits `0` silently); the default unscoped scan shows only the two known `structure-round-14` diagnostics in `playmaking/opera/shared/lang-check/fixtures/` and **one `legacy-lore` gap**. Links in the Repertoire create no dependency.
- **Loan revision check:** `#387` (`khai-dramaturg-loan-check`, PR `#401`, opened at `479fc71`) enforces same-repo House loan revisions, supplemented at borrowing Casting by:
  ```sh
  git diff --exit-code <lender-sha> HEAD -- houses/<house>/personas/<persona>.md
  ```
- **Qualified reading & limits (D13, D17; Owner Option B [`#217#issuecomment-8088808053`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8088808053)):**
  - **Danish reading (`hans-christian-andersen.md` — Owner Option B, `2` sessions = `1` planned + `1` bounded extra session authorized by the Owner):**
    - **Both readers** (Reader 1 `gpt-6.2-astra` + Reader 2 `claude-sonnet-5-6`) read the Danish file, using the same frozen Danish pair of blind controls from Scene Shop ([`#242#issuecomment-8088839432`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8088839432)), privately relabeled independently.
    - **Every quoted error** is checked against **DA-1845** and its sources: **Scene Shop** checks the source/register (`DA-1845`), **Preview Panel** checks the language.
    - **Substantiated findings** are corrected before the Casting.
    - **Danish error-finding stays `UNKNOWN`**, with the limits documented in the Casting; `UNKNOWN` alone does not block delivery (all other acceptance and Owner approval gates remain binding).
    - **No new reader-test round** is authorized.
  - **Scope limit (item 45):** `#370` covers **present-day standard language only**, not 19th-century register or style. **Findings about spelling that the confirmed register DA-1845 allows (e.g., *Aar*) do not count as errors.**
  - **Control items (item 9 §3.5):** **Scene Shop** writes the two blind known control texts per reading session (as in `#370`); neither reader nor editor sees which items they are.
  - **Human read:** recommended here (first historical Personas), **though not required (D13)**.
  - **Performer seat** (only where future CLI runs are separately authorized): local **Cutter** (operated by Impresario); Preview Panel neither performs nor reads.
  - Casting records exact command, revision, and result (D19).

### 6. Dependencies & registration

- **Preconditions:**
  1. **S2 opened:** `patterns/language/` and `patterns/tongues/`, and `patterns/cultures/` if a Persona uses a Culture.
  2. **Wave 1 Skill guidance opened** (items 150 and 161), both units: `playmaking/opera/skills/khai-impresario` (rehearsal `rehearsal/opera/khai-impresario-language`, registration `commission/opera-impresario-language`) and `playmaking/opera/skills/khai-propsmaster` (rehearsal `rehearsal/opera/khai-propsmaster-language`, registration `commission/opera-propsmaster-language`).
  3. **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention says so.
  4. **The Owner's run authorization** for the writing and reading sessions of this House ([item 121](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8089780261)).
  5. Met: `#354` (`0b60169`), `#355` (`e2fdd48`), `#365` Opera Package (`f146965`), `#387` loan check (`479fc71`), `#413` relocation of *The Last Tölt* (#424, `862ca11`).
- **Registration (`1` unit = `4` Owner approvals without Syncs):** `delivery/commissions/houses-andersen.json` with `{"rehearsal":"rehearsal/houses/andersen","unit":"houses/andersen","issue":<issue>}`, on branch `commission/houses-andersen`.
- **Route:** `Registration -> Casting -> Closing Casting -> Opening`, each for Owner approval.

### 7. The text of `house.md`

````markdown
---
title: Andersen House
language: en
---

# Andersen House

## Ownership and loan terms

The Andersen House keeps one Persona, that of Hans Christian Andersen. The House owns this file and decides on every change to it. It does not own the historical man, his writings or any Pattern made from his way of telling.

Another work may borrow the Persona. It then points to the file itself at one full Git revision, names the House as its owner, says for how long and for what it borrows, and leaves the file as it is. Nobody copies, translates or rewrites a borrowed Persona. A loan never passes on ownership, and a Play that borrows from the House is not governed by it. Staging, adapting, translating and publishing each need their own permission.

## Repertoire

The House offers [Hans Christian Andersen](personas/hans-christian-andersen.md). His Persona is written in Danish, and it stays in Danish wherever another work borrows it, whatever language the Play or its audience speaks.
````

### 8. Origin and Restrictions for the Sourcebook (Scene Shop 125 v1.1)

```markdown
## Origin

Scene Shop is the team that looked for the sources and read them. For each source this book says what was read and what it can show.

### H. C. Andersen — Lex biography

Scene Shop consulted the encyclopedia's text on his birth in Odense on 2 April 1805, his career in Copenhagen from 1819, his writing, his travels, the theatre and his personal networks. It is not a record of a dialect or of speech.

### H. C. Andersen Institute — biography

Scene Shop consulted the biographical text for the same dated life. It gives no score for any language.

### Eventyr, fortalte for Børn, Første Hefte — title leaf

Scene Shop checked the title leaf of the original booklet by eye. It attests that Andersen published in Danish. No text of a tale, no storytelling device and no narrative material was used to write the Persona.

### H. C. Andersens Dagbøger I, 1825–1834

Scene Shop consulted the edited text of the entry for 20 May 1831 on page 62. Andersen reports that he told stories and talked with people in German. This is not a recording, and it shows neither the exact words nor how far his German went. The date of the later edition is not something that anyone knew at the time.

### H. C. Andersens Dagbøger III, 1845–1850

Scene Shop consulted the edited, dated record up to the cutoff, not an autograph. For 14 November Andersen reports that he gave readings in German and in Danish which he had prepared. For 24 and 25 December he reports that he met the brothers on separate occasions. What he observed in writing and what he reports of a performance must be kept apart from how he spoke and what he understood by ear. Only passages with their own date before the cutoff were used.

### Hans Christian Andersen / Lina von Eisendecher. Briefwechsel

Scene Shop consulted the edited German letters between the two, not autographs. A sustained exchange with real content is attested. Whether he had help, how easily he wrote and the exact pages of the printed letters are not resolved. The letters justify neither faultless German nor a caricature of it.

### Letter to Heinrich Zeise, 3 November 1845

Scene Shop consulted the Danish letter. Andersen reports there that writing German costs him effort. No general inability, no exact history of corrections and no score for speaking may be inferred from it.

### H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I

Scene Shop consulted two edited letters. The letter of 26 July 1844 describes the encounter with a Grimm whose first name is not stated. It gives no certainty about the first name, the actual words or private motives. The letter of 22 December 1845 documents contacts and where Andersen was staying. Its choice of words, so close to the cutoff, shows how he wrote and does not require anything of his speech.

### H. C. Andersens Almanakker 1833–1873

Scene Shop consulted the edited almanac. The entry for 10 August 1844 records that Grimm and Rafn came to visit, and other entries show the literary and domestic circle in Copenhagen. These are dated observations. They do not show whether there were one or two meetings, or what was said.

### Letter to Edvard Collin, 2 July 1844

Scene Shop read the edited letter. What he says there about his own languages belongs to that occasion and does not measure his skill. The two men were close, and he still writes to him with the respectful form of address. The letter does not show a familiar form.

### Letter to H. C. Ørsted, 12 December 1845

Scene Shop consulted the edited letter, not an image of the original. Its respectful address and its imagery are evidence of how he wrote on that occasion. They are not a habit that must return in his speech.

### Dansk Sproglære

Scene Shop checked the four cited printed pages by eye and had looked at selected verb paradigms before. A grammar like this one sets rules. It shows which written forms were available at the time, but not how Andersen spoke. It is evidence for a period spelling only if one is chosen. No tale or model text from it is supplied to the author.

## Restrictions

Andersen's Danish writing, his letters, his dated diary and the relevant literary and social activities are attested. That Danish was his main working language is an inference from these records. Also attested are his report of telling stories and talking in German in 1831, his report of a prepared German reading in 1845 and a sustained series of his own German letters. That his German worked is an inference, and only for these fields. He must not be given the same fluency everywhere, nor broken German throughout. Whether he revised without help, how precisely he understood by ear, which errors he made, how he pronounced and whether he spoke a particular dialect are unknown. His childhood on Funen, his career in Copenhagen and his travels are historical contexts, not a description of sounds. No office at court or at a university may be inferred from his social contacts.

All candidate widths are inferences. In Danish, the suggestions are worn for his speaking, polished for his writing, followed for what he hears and caught for what he reads. In German, they are carried for his speaking, drafted for his writing, and followed for both what he hears and what he reads. Thinking stays unassigned in both languages, because it is unknown.

These words are only suggestions. The Persona uses one of them if the description in the Pattern really fits and the author chooses it on the evidence. The literary, domestic and critical circles of Copenhagen around 1846, with the theatre, and his limited social contacts with the learned circles of Berlin around 1845 are attested by records, and how far they reach is an inference. They are neither a fixed identity nor duties of the role. Nothing that another person knew, thought or felt passes to him automatically. The formal address *De* can go together with closeness, so the address follows from the situation and not from nationality. The repetition, the imagery and the German loan word in the letter, and the short style of the diary, must not become compulsory mannerisms. Historical Danish forms such as *aa*, capital letters for nouns and older inflections that are attested independently may inform one declared written register. Archaic spellings and uniform plural verbs must not be forced. No accent may be inferred from spelling.

No exact transcript from the time, no recording and no witness of his private thinking was found. New sources are wanted only if they are specific and matter, and the team's own access comes first. That no autograph was seen does not mean that none exists, and it does not stand in the way of this limited interpretation. The four wanted sources for translations belong to a possible future Publication and say nothing about competence.

The canonical Persona is an original interpretation for the stage, with knowledge that ends before 27 December 1845, so 26 December is the last day. This book tells apart what a dated source or a reported performance attests, what is a limited inference from it, and what is unknown. Unknown does not mean absent. A later edition may hand down earlier dated evidence, but later knowledge must not enter the Persona. No private thought, no psychological trait stated as fact, no diagnosis and no stereotype of rank or nation may be inferred. Written samples, reading aloud in a performance, reading sources, speaking freely, hearing and drafting without help must be kept apart. No exact historical speech, fixed accent or regional dialect is established by these sources; spelling is written practice, not a record of sounds. The author chooses a present-day spelling or a limited period spelling and documents it. Marked quotations keep the spelling of the original edition.

Every Shadow, Action and Tell is invented by the author, and so is any motivation, choice of voice or other playable material. The section on the encoding records what was invented and where it stands. That a role can be played from its own prose does not certify it as history. All other Tongues stay open unless they are supported separately, and so do Thinking and Mother Tongue in every case. No private or earlier material of the Owner was copied, and no storytelling device or plot from a tale is used as a trait of a Persona.

The House owns the Danish Persona. Every borrower keeps this file and its language, whether the borrowing work is in German, Danish or another language. Whoever is allowed to borrow the Persona names the House it comes from, the one file and the full, immutable Git commit revision used, what it is used for and on which terms, and whose work it is. Nobody translates, rewrites or copies it, a loan never makes it the borrower's own, and a loan is not a license to publish.
```

### 9. Front matter for the Sourcebook

The sources, with language, edition and the id from the register. `section` is the address of the heading under `Origin`:

```yaml
sources:
  - section: "h-c-andersen--lex-biography"
    id: "url:https://lex.dk/H.C._Andersen"
    language: da
    edition: "Lex, H. C. Andersen, undated online biographical entry"
  - section: "h-c-andersen-institute--biography"
    id: "url:https://hans-christian-andersen.dk/da/biografi/"
    language: da
    edition: "H. C. Andersen Institute, Biografi, undated online entry"
  - section: "eventyr-fortalte-for-børn-første-hefte--title-leaf"
    id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    language: da
    edition: "1835, Kjøbenhavn, C.A. Reitzel, Bianco Luno & Schneider; title leaf PDF p.16, KB 130014824392 in 1837 collective binding"
  - section: "h-c-andersens-dagbøger-i-18251834"
    id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_01/andersen-hc_dagboeger_01.pdf"
    language: da
    edition: "Helga Vang Lauridsen ed., DSL, København 1971, p.62, 20 May 1831"
  - section: "h-c-andersens-dagbøger-iii-18451850"
    id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    language: da
    edition: "Helga Vang Lauridsen and Tue Gad ed., København, G.E.C. Gads Forlag, 1974; 14 Nov p.7/PDF30, 24 Dec p.31/PDF54, 25 Dec p.33/PDF56"
  - section: "hans-christian-andersen--lina-von-eisendecher-briefwechsel"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=11007"
    language: de
    edition: "Hans Christian Andersen / Lina von Eisendecher. Briefwechsel, ed. Paul Raabe and Erik Dal, Göttingen, Wallstein 2003; SDU edited digital witnesses 16941, 16952, 16989, 16994 (1845); printed page locators unverified"
  - section: "letter-to-heinrich-zeise-3-november-1845"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=3830"
    language: da
    edition: "undated SDU edited digital witness, letter to Heinrich Zeise, 3 November 1845, SDU 3830"
  - section: "h-c-andersens-brevveksling-med-jonas-collin-den-ældre-og-andre-medlemmer-af-det-collinske-hus-i"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    language: da
    edition: "Topsøe-Jensen, Bom and Bøgh ed., København, Ejnar Munksgaard, 1945, 26 July 1844 SDU3316 pp.246–247; 22 Dec 1845 SDU3892, letter149 p.276"
  - section: "h-c-andersens-almanakker-18331873"
    id: "url:https://tekstnet.dk/facs/andersen-hc_almanakker/andersen-hc_almanakker.pdf"
    language: da
    edition: "Helga Vang Lauridsen and Kirsten Weber ed., 1990, p.133 Aug 1844 and p.140 Dec 1844"
  - section: "letter-to-edvard-collin-2-july-1844"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=3288"
    language: da
    edition: "undated SDU edited digital witness, letter to Edvard Collin, 2 July 1844, no.140, SDU 3288"
  - section: "letter-to-h-c-ørsted-12-december-1845"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=3880"
    language: da
    edition: "undated SDU edited digital witness, letter to H. C. Ørsted, 12 December 1845, SDU 3880"
  - section: "dansk-sproglære"
    id: "url:https://www.kb.dk/e-mat/dod/130021857301-bw.pdf"
    language: da
    edition: "C.C. Mønster, Kjøbenhavn, C.A. Reitzel, 1841, §1 p.11, §21 p.24, §§68–69 pp.49–50; verb paradigms PDF75–76"
```

The publications:

Merge under `lore: 1` and `language: en`, and keep only publications that the final Sourcebook cites. If an opened Pattern or House already declares the same id, copy its title, year and authors exactly.

```yaml
publications:
  - id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    title: "Eventyr, fortalte for Børn, Første Hefte"
    year: 1835
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_01/andersen-hc_dagboeger_01.pdf"
    title: "H. C. Andersens Dagbøger I, 1825–1834"
    year: 1971
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    title: "H. C. Andersens Dagbøger III, 1845–1850"
    year: 1974
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=11007"
    title: "Hans Christian Andersen / Lina von Eisendecher. Briefwechsel"
    year: 2003
    authors:
      - name: "Hans Christian Andersen"
      - name: "Lina von Eisendecher"
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    title: "H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I"
    year: 1945
    authors:
      - name: "Hans Christian Andersen"
      - name: "Jonas Collin"
  - id: "url:https://tekstnet.dk/facs/andersen-hc_almanakker/andersen-hc_almanakker.pdf"
    title: "H. C. Andersens Almanakker 1833–1873"
    year: 1990
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://www.kb.dk/e-mat/dod/130021857301-bw.pdf"
    title: "Dansk Sproglære"
    year: 1841
    authors:
      - name: "C. C. Mønster"
```
`````
