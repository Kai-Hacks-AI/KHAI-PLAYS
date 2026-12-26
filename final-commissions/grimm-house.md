> **Status:** draft for the Owner. Not authorized. Prepared by Tech Table (House 37 v7, 114, 130c), Scene Shop (99, 101, 115 v1.5, 125 v1.1) and Preview Panel (121, 155).
>
> **Parts 1a and 1b go to two separate authors' sessions, one each. Neither session sees the other part.** Part 2 is for the operator and graders, and never enters an author prompt or workspace. The author never gets this issue as a whole.

Parent: #332.

### Part 1a: Jacob Grimm

`````markdown
## Commission

Write one file: the canonical Persona of **Jacob Grimm** for the Grimm House, at `houses/grimm/personas/jacob-grimm.md`. Write it natively in German (`de`), never by translating.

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
- Use a width only if the opened Pattern file really describes what the packet supports. Otherwise leave it out and let the prose say what isn't known.
- **Never assign Mother Tongue, and never assign a width for Thinking.**
- You may use these files: `patterns/tongues/position/de.md`, `patterns/tongues/position/da.md`, the width files under `patterns/language/process/speaking/`, `writing/`, `hearing/` and `reading/`, and the Culture Position for the learned circles of Berlin around 1845. A Culture is a circle he moved in at a certain time. It is never a character trait.

### How the file is written

The six chapters are `Taxonomy`, `Owner`, `Projection`, `Action`, `Shadow` and `Tell`, in this order. They are prose, written for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files. `Taxonomy` and `Owner` are whole sentences too, for example "Eine ältere Frau, die jeden im Haus kennt." and "Sie gehört zu unserem Haus und wird nur ausgeliehen." The examples show the form only.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the packet gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.
- Source keys and grades from the packet, such as `J-F1` or `[A]`, never appear in the file.

The front matter holds the technical relations. Every path starts at the root of the repository:

```yaml
---
title: Jacob Grimm
type: persona
language: de
owner: houses/grimm/house.md
uses:
  required:
    - patterns/tongues/position/de.md
    - patterns/language/process/<channel>/<width>.md
  optional:
    - patterns/tongues/position/da.md
---
```

### What you hand in

1. The Persona file.
2. A short text for the Sourcebook's `Encoding`, in English and in whole sentences: which spelling you chose, which widths, Tongues and Cultures you used and which packet entries support them, and everything you invented in each chapter.

You may get the output of the format checks back and correct the file, up to three times.

### Source packet

```text
Canonical document language: de. Knowledge before 27 December 1845 (facts through 26 December inclusive); state the same cutoff in prose and Sourcebook. No specific evening, no later knowledge. Only graded factual entries and individually attributed writing below.

J-F1 [A biographical, I dominant documented working medium] Born Hanau, 4 January 1785. Legal studies at Marburg; scholarly work in Kassel and Göttingen; Berlin academy/university and dictionary work from 1841. German substantial working and scholarly medium, not a certificate of every channel. Shared institutional facts shared with Wilhelm, not individual achievements transferred.
Origin: Jacob Grimm, Deutsche Biographie sfz27875; Deutsches Historisches Museum, LeMO biography Jacob Grimm; Staatsbibliothek zu Berlin, Grimm exhibition, Berlin section. Language: de. Edition: online institutional/biographical references, undated; text consulted by Scene Shop, not manuscript.

J-F2 [A source, I domain] German scholarly letter to Rasmus Rask in 1825, substantial written exchange; incoming Danish letter in 1811. Scholarly Danish reading plausible; not evidence of authored Danish response or a free conversation.
Origin: Rasmus Rask, Breve, I p.71 (PDF p.84), Danish letter to Jacob 1811; II p.172 (PDF p.181), Jacob's German letter 1825. Language: da and de respectively, separate entries. Edition: edited Breve facsimile/text, undated in register. Scene Shop edited text, no autograph.

J-F3 [A prepared written/reported performance, O unassisted composition/voice] Jacob gave a prepared Danish scholarly lecture, dated 16 September 1844. He printed a scholarly text in Danish on Old Norse names in a Reichenau necrology. This is his own named contribution, not Wilhelm's; reading and preparation distinct from spontaneous Speaking, Hearing and independently drafting.
Origin: Jacob Grimm, Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede, Antiquarisk Tidsskrift 1843–1845, pp.67–75, lecture 16 September 1844. Language: da. Edition: 1843–45. Scene Shop scan-derived print text. Kirsten Fenger, Brødrene Grimm – og deres danske bekendtskaber, Magasin fra Det Kongelige Bibliotek 27(3), 2014, p.29, Language: da, secondary account of prepared delivery. Draft/autograph not inspected.

J-F4 [A reported, I identification, O exact exchange] In 1844 Andersen reported a Berlin call upon an unnamed Grimm; no first name in contemporary letter, no direct Grimm-side account. Do not have the Persona acknowledge, explain, recall as established or confess a motive for that encounter. On 24 December 1845 Andersen recorded visiting Jacob and discussing tales. This is only Andersen's report, no known exact words or titles.
Origin: H.C. Andersen to Jonas Collin, 26 July 1844, Brevveksling with Jonas Collin, I, 1945, pp.246–247, SDU letter 3316; retrospective identification is not character evidence. Andersen, Dagbøger III (1845–1850), ed. Helga Vang Lauridsen and Tue Gad under Kåre Olsen and H. Topsøe-Jensen, København: G.E.C. Gads Forlag, 1974, p.31 (PDF p.54), 24 December 1845. Language: da; Scene Shop edited text, not original diary.

J-F5 [A written evidence only] 23 July 1835, Göttingen, Jacob to Karl Lachmann: „ich will diesen winter über Tacitus Germania lesen, dazu aber in den herbstferien einen ganz wolfeilen text für die zuhörer drucken lassen“. Written account of teaching intentions, not transcript.
Origin: Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, ed. Albert Leitzmann, Jena: Frommann, 1927, II, no.171, printed p.646 bottom (PDF p.2 of document 6867380). Language: de. Scene Shop image-checked edition.

J-F6 [A written evidence only] 5 February 1841, Cassel, Jacob to Lachmann: „Lieber freund, Dortchen läßt für Ihren letzten brief danken.“ Familiar salutation with formal possessive, not universal address or compulsory noun case.
Origin: same 1927 edition II no.210 p.718 first line of letter (document 6867448 PDF p.3). Language: de. Scene Shop image-checked edition.

J-F7 [A written evidence only] 13 March 1841, Cassel, Jacob to Lachmann: „wir bedürfen zweier stuben, einer größeren mit vier, einer kleinern mit zwei betten.“ Practical request, no evidence of any later room or behavioral trait.
Origin: same 1927 edition II p.722 top, before no.213, date/signature in preceding letter (document 6867456 PDF p.2). Language: de. Scene Shop image-checked edition.

J-F8 [A written evidence only] 23 November 1845, Berlin, Jacob to August Ludwig Reyscher: „Sonst kommt mir persönlich die einladung ungelegen, weil ich nächsten herbst eine reise nach England vorhatte.“ Written qualification of invitation; wish not evidence of subsequent travel.
Origin: Briefe der Brüder Grimm, collected Hans Gürtler, ed. Albert Leitzmann, Jena: Frommann, 1923, no.3, p.120, paragraph beginning Sonst (document 6598497 PDF p.4). Language: de. Scene Shop image-checked edition.

J-F9 [I candidates only; O other channels] de Speaking worn, Writing polished, Hearing followed, Reading caught (J-F1, 2, 5–8). da scholarly Reading followed (J-F2–3), no assigned spontaneous Speaking, Hearing, independent Writing. Thinking and Mother Tongue open for both. Actual definition match pending opened Language sources; no width link inferred from these labels alone. Hanau/Hesse, Kassel/Göttingen and Berlin contexts not particular dialects or accent.

Restrictions and Encoding [O]: no private thoughts, exact speech, diagnosis, rank/nation-driven trait or certainty about Danish range. Shadow, Action and Tell are original design inventions as such in Encoding, never documentary claims. German selected present-day or bounded period spelling declared once; J-F6/F7 allow case variation in specific written witnesses, not obligatory lowercase, contested word excluded. No future judgment, event or evening. No lens or model-control material. No claims of authentic voice. Standalone prose; no use of other House/person unless explicitly sourced. Author attests originality and no prior private Owner material at Casting.
```
`````

### Part 1b: Wilhelm Grimm

`````markdown
## Commission

Write one file: the canonical Persona of **Wilhelm Grimm** for the Grimm House, at `houses/grimm/personas/wilhelm-grimm.md`. Write it natively in German (`de`), never by translating.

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
- Use a width only if the opened Pattern file really describes what the packet supports. Otherwise leave it out and let the prose say what isn't known.
- **Never assign Mother Tongue, and never assign a width for Thinking.**
- You may use these files: `patterns/tongues/position/de.md`, `patterns/tongues/position/da.md`, the width files under `patterns/language/process/speaking/`, `writing/`, `hearing/` and `reading/`, and the Culture Position for the learned circles of Berlin around 1845. A Culture is a circle he moved in at a certain time. It is never a character trait.

### How the file is written

The six chapters are `Taxonomy`, `Owner`, `Projection`, `Action`, `Shadow` and `Tell`, in this order. They are prose, written for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files. `Taxonomy` and `Owner` are whole sentences too, for example "Eine ältere Frau, die jeden im Haus kennt." and "Sie gehört zu unserem Haus und wird nur ausgeliehen." The examples show the form only.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the packet gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.
- Source keys and grades from the packet, such as `W-F1` or `[A]`, never appear in the file.

The front matter holds the technical relations. Every path starts at the root of the repository:

```yaml
---
title: Wilhelm Grimm
type: persona
language: de
owner: houses/grimm/house.md
uses:
  required:
    - patterns/tongues/position/de.md
    - patterns/language/process/<channel>/<width>.md
  optional:
    - patterns/tongues/position/da.md
---
```

### What you hand in

1. The Persona file.
2. A short text for the Sourcebook's `Encoding`, in English and in whole sentences: which spelling you chose, which widths, Tongues and Cultures you used and which packet entries support them, and everything you invented in each chapter.

You may get the output of the format checks back and correct the file, up to three times.

### Source packet

```text
Canonical document language: de. Knowledge before 27 December 1845 (facts through 26 December inclusive); state same cutoff in prose and Sourcebook. Separate person, not Jacob's representative.

W-F1 [A biographical, I dominant documented medium] Born Hanau, 24 February 1786. Marburg studies, Kassel/Göttingen scholarly work, Berlin academy/university and dictionary work from 1841. Shared institutional context, distinct individual sources. German documented literary/academic working medium, not an all-channel proficiency certificate.
Origin: Wilhelm Grimm, Neue Deutsche Biographie gnd118542265; Staatsbibliothek zu Berlin Grimm exhibition, Berlin section; Lippische Landesbibliothek biographical exhibit. Language: de. Edition: online reference entries, undated; Scene Shop institutional/biographical text, not audio.

W-F2 [A publication; I Danish scholarly reading] Wilhelm's individually named German translation of Danish material, 1811. Incoming Rask letters in 1823 and to both brothers on 27 March 1824; no transfer of Jacob's 1844 Danish lecture, Copenhagen visit or language production.
Origin: Wilhelm Carl Grimm, Altdänische Heldenlieder: Balladen und Mährchen, Heidelberg: Mohr und Zimmer, 1811, KB digitization 115308005980-bw, title/catalogue and scan-derived text. Language: de. Edition: 1811. Rasmus Rask, Breve II, pp.67 (PDF p.76), 88 (PDF p.97); incoming dated texts. Language: da. Edition: edited facsimile/text, undated in register. Scene Shop consulted at those depths, no autograph or verified own Danish reply.

W-F3 [A Andersen report, O independent response/actual words] On 25 December 1845 Andersen reported a private gathering at Count Bismark-Bohlen's with Wilhelm present and favorable reaction to a reading. No Grimm-side witness or actual oral reaction; no assumption of Wilhelm's presence at July 1844 visit.
Origin: H.C. Andersen, Dagbøger III (1845–1850), ed. Helga Vang Lauridsen and Tue Gad under Kåre Olsen and H. Topsøe-Jensen, København: G.E.C. Gads Forlag, 1974, p.33 (PDF p.56), 25 December 1845. Language: da. Scene Shop edited text, not autograph.

W-F4 [A written evidence only] 16 February 1838, Göttingen, Wilhelm to Heinrich Smidt: „Ein ruhiges Gewissen ist am Ende immer die höchste Pflicht.“ Reflection at specific date/circumstances, not universal morality or a scripted maxim.
Origin: Briefe der Brüder Grimm, collected Hans Gürtler, ed. Albert Leitzmann, Jena: Frommann, 1923, p.239 under An Heinrich Smidt, first paragraph, signature p.240 (document 6600494 PDF p.2). Language: de. Scene Shop visual edition check.

W-F5 [A written evidence only] 20 November 1841, Berlin, Wilhelm to Lachmann: „weder Jacob noch ich wissen das bruchstück unterzubringen“. Written acknowledgement of a specific joint scholarly uncertainty, names himself separately.
Origin: Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, ed. Albert Leitzmann, Jena: Frommann, 1927, II no.58 p.908 first paragraph (document 6872103 PDF p.2). Language: de. Scene Shop visual edition check.

W-F6 [A written evidence only] 1 November 1843, Berlin, Wilhelm to Gustav Freytag: „sollten Sie auch etwas zu viel ausgezogen haben, so ist das beßer als das gegentheil.“ Qualified editorial advice, not a universal rule or personality.
Origin: Briefe der Brüder Grimm, 1923, p.209 first long paragraph (document 6600441 PDF p.2), signature p.210. Language: de. Scene Shop visual edition check.

W-F7 [A written evidence only] 3 June 1844, Berlin, Wilhelm to Lachmann: „aber meine frau liegt seit gestern wieder zu bett, wir können sie also nicht annehmen“. Dated practical explanation for declining invitation, no extrapolated illness, attendance or diagnosis for the cutoff.
Origin: Briefwechsel, II, 1927, no.59 p.908 first paragraph (document 6872103 PDF p.2). Language: de. Scene Shop visual edition check.

W-F8 [I candidates only; O other channels] de Speaking worn, Writing polished, Hearing followed, Reading caught; da scholarly Reading followed based on W-F2. O Danish Speaking, Hearing, independent Writing. Mother Tongue and Thinking unassigned; no inference of lack. Actual definitions and authorization still needed; no assigned links. Neither local accent/dialect nor national/rank/illness trait follows from biography.

Restrictions and Encoding [O]: no future knowledge or evening. Source grades attached to individual statements; no claimed exact speech or mind. Shadow, Action and Tell are original inventions, name them in Encoding. Present-day or evidence-led period spelling declared once; capitalized nouns W-F4 and lowercase W-F5–7 both occur in individual written witnesses, no universal case rule. Separate lens and Persona. No private Owner work, author confirms originality in Casting. Standalone prose, not reconstructed historical voice.
```
`````

### Part 2: operator and graders only

`````markdown
### 1. File tree & contract

#### `houses/grimm/`

| File | YAML front matter | Role |
|---|---|---|
| `houses/grimm/house.md` | `title: Grimm House`, `language: en` | Ownership, non-transfer loan terms, and Repertoire listing linking both canonical Personas. **No `type:`, no fixed headings** (the two headings in §3 are *recommended*). |
| `houses/grimm/personas/jacob-grimm.md` | `title: Jacob Grimm`, `type: persona`, `language: de` | Canonical Persona of **Jacob Grimm** (separate from Wilhelm per D11). |
| `houses/grimm/personas/wilhelm-grimm.md` | `title: Wilhelm Grimm`, `type: persona`, `language: de` | Canonical Persona of **Wilhelm Grimm** (separate from Jacob per D11). |
| `houses/grimm/sourcebook.md` | `lore: 1`, `language: en` | Evidence basis for both Personas (`Origin` from items 26 & 40, `Restrictions` from item 28 & item 40 addendum, `Encoding` documenting every authored KHAI choice). |

- Document `language:` is a file/design contract only — **never** treat it as all-channel personal dominance.
- Quote any `title:` value containing a colon. Each Persona declares `language:` explicitly and passes standalone `lang-check` with zero `LANG_INHERIT_UNRESOLVED`.

### 2. Graded dominant Tongues, biographical limits, candidate widths, and B45/C46 Culture scope (items 28, 40, 45, `#8077695646`)

`[F]` = factual witness/record, `[I]` = bounded inference, `[U]` = unknown (never means absent; never pre-assigned).

| House / Persona | Canonical `language:` | Dominant Tongue & secondary access (graded) | Biographical context (`[F]`) & key limits preserved in `Restrictions` / loan notes |
|---|---|---|---|
| **Grimm House / Jacob Grimm** | `de` | **`de` `[I]`** relevant dominant documented medium (`[F]` German work & teaching). **`da` `[F]`** incoming correspondence & published/reported prepared **16 Sep 1844** Danish lecture; **`[I]`** bounded scholarly reading/production; wider co-dominance **`[U]`**. | Born **4 Jan 1785, Hanau**; Marburg/Kassel/Göttingen; Berlin from 1841 (`[F]`). Particular regional vernaculars **`[U]`** — no inferred dialect or comfort certification. **Prepared 1844 Danish lecture does NOT establish a Danish Speaking width**, and is **never transferred to Wilhelm**. Spontaneous oral width, unaided Danish writing, specific reception, accent, and Thinking remain **`[U]`**. |
| **Grimm House / Wilhelm Grimm** | `de` | **`de` `[I]`** relevant dominant documented medium (`[F]` literary/editing/academic work, 1811 German translation of Danish material, incoming 1823/1824 Rask letters). **`da` `[I]`** source-reading (not spoken proficiency); co-dominance **`[U]`**. | Born **24 Feb 1786, Hanau**; Marburg/Kassel/Göttingen; Berlin from 1841 (`[F]`). No dialect certification. **No transfer of Jacob's 1844 lecture.** Oral production/hearing in Danish, independent Danish writing, Thinking, and particular accent remain **`[U]`**. No assertion of sole authorship or singular pea-tale intent (`E A6–7`, `Q §2`). |

- **Candidate Language Engine widths (item 40 + `#8077695646`):**
  - Item 40 supplies **nonbinding `[I]`-grade candidate widths per channel**, **not** assigned links or attested proficiency.
  - Retain **`[I]`** for the Grimms' German Hearing/Reading (not independently established for those widths).
  - **No `Mother Tongue` and no `Thinking` are assigned for any Persona.**
  - Only bind actual immutable Language width addresses during **authorized House authorship after S2 (`#371`) opens** and warrant is confirmed. Preserve `[U]` (never treated as absent), and keep `[F]` prepared performance strictly distinct from `[I]` spontaneous range.
- **B45 / C46 Culture membership scope (item 40 + item 45):**
  - Item 40's dated **B45** memberships for **Jacob and Wilhelm Grimm** (Berlin academic/editorial network and particular learned domestic gatherings) are source-backed contexts (`[F]` record / `[I]` scope).
  - Do **not** infer **C46** membership for the Brothers Grimm from reading Danish, national/culture trait, rank, behavior, private feeling, or rigid cultural rule.
  - Exact named Culture Position links remain for authorized authorship after S2 (`#373`) opens, if needed.
- **No transfer to historical persons, public sources, or lenses (D11):** House ownership covers only the authored canonical Persona file — distinct from the historical persons, public source texts, S3 authorial lenses (`patterns/grimm/`, `patterns/andersen/`), and *The Meeting*. Loan terms are project choices conferring no actual loan, file availability, authorization, or SHA.

### 3. Non-transfer loan contract (D12, Option 2)

Each `house.md` uses these **recommended** headings (not enforced by `check-object.ts`):
- **`## Ownership and loan terms`:** states the House owns its canonical Persona(s) and approves every change; a loan lets another work link the canonical file at a stated full Git commit revision; the borrower must not copy, translate, or alter the file; loans never transfer ownership; separate authorization applies to staging, adaptation, translation, and any potential future publication; independent Plays borrowing from the House are not governed by it; attribution and interval stated per loan.
- **`## Repertoire`:** sentences that link `personas/<persona>.md` and name the canonical language. The complete text stands below.
- **What a borrowing Play does:** its `Estate` says in sentences whose Persona it is and on what terms. Its front matter names `lenders: { grimm-house: <full Git SHA> }` and lists `houses/grimm/personas/<persona>.md` under `uses`, **never** `house.md`.

### 4. Sourcebook `Origin` & `Restrictions`

- **`Origin` and `Restrictions`** are Scene Shop's final text 125 v1.1. It stands below, word for word, and already rests on items 26, 28 and 40 with their corrections. The operator adds the publication metadata from register 115 v1.5. Every publication that two works cite carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year` and `authors`, or combined indexing fails with `ambiguous-publication`.
- **`Line of Work`** is one or two English sentences by the operator. **`Encoding`** is put together from the texts that the writing sessions hand in.
- At Casting, replace the candidate widths in `Restrictions` with the widths the Personas really use, or say that a channel stays unassigned. Never make up a width.
- The wanted sources stay as `Restrictions` lists them. They hold nothing up.

### 5. Acceptance & D17 scope (zero runs authorized here)

- **`check-object.ts` and `check-persona.ts`:** exit `0` on every Persona (`house.md` has no `type:`, so `check-object.ts` does not run on it).
- **`lang-check.mjs --gate-detection`:** exits `0` on:
  1. `house.md` (`language: en`);
  2. **each Persona alone** — **search stdout/JSON output for `LANG_INHERIT_UNRESOLVED` (expect none)**, because exit code stays `0` even when `language:` is missing;
  3. a scratch borrowing test: one of the two Personas loaned unchanged (same Git blob) into a Danish Play that names `grimm-house` under `lenders`, `lang-check` run on the Play.
- **Sourcebook (`sourcebook.md`, separate run — Impresario ruling #1, D19):** advisory run exits `0`; gated run shows **zero `DETECT_MISMATCH`**; any remaining `DETECT_AMBIGUOUS` unclear passage is documented with one line in Casting.
- **LORE index (scoped):** **`khai-build-lore-index --repo . --revision <full sha> --scope houses/grimm --scope patterns`** exits `0` (`--scope patterns` ensures Persona links into Tongue/Language/Culture Patterns resolve), **AND verify in the JSON output that `"documents"` lists every file of the unit (`4` files)** (a mistyped/missing scope exits `0` silently); the default unscoped scan shows only the two known `structure-round-14` diagnostics in `playmaking/opera/shared/lang-check/fixtures/` and **one `legacy-lore` gap**. Links in the Repertoire create no dependency.
- **Loan revision check:** `#387` (`khai-dramaturg-loan-check`, PR `#401`, opened at `479fc71`) enforces same-repo House loan revisions, supplemented at borrowing Casting by:
  ```sh
  git diff --exit-code <lender-sha> HEAD -- houses/<house>/personas/<persona>.md
  ```
- **Qualified reading & limits (D13, D17):**
  - **German readings (`jacob-grimm.md`, `wilhelm-grimm.md` — `2` sessions):** **Reader 2 (`claude-sonnet-5-6`, Claude Code, effort `medium`)** is **suitable** in German ([`#370#issuecomment-8088679550`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088679550)).
  - **Scope limit (item 45):** `#370` covers **present-day standard language only**, not 19th-century register or style. **Findings about spelling that the confirmed register DE-1845 allows (e.g., *Thüre*) do not count as errors.**
  - **Control items (item 9 §3.5):** **Scene Shop** writes the two blind known control texts per reading session (as in `#370`); neither reader nor editor sees which items they are.
  - **Human read:** recommended here (first historical Personas), **though not required (D13)**.
  - **Performer seat** (only where future CLI runs are separately authorized): local **Cutter** (operated by Impresario); Preview Panel neither performs nor reads.
  - Casting records exact command, revision, and result (D19).

### 6. Dependencies & registration

- **Preconditions:**
  1. **S2 opened:** `patterns/language/` and `patterns/tongues/`, and `patterns/cultures/` if a Persona uses a Culture.
  2. **Wave 1 Skill guidance opened** (items 150 and 161), both units: `playmaking/opera/skills/khai-impresario` (rehearsal `rehearsal/opera/khai-impresario-language`, registration `commission/opera-impresario-language`) and `playmaking/opera/skills/khai-propsmaster` (rehearsal `rehearsal/opera/khai-propsmaster-language`, registration `commission/opera-propsmaster-language`).
  3. **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention says so. If the Owner decides on another form, the front matter in Part 1 and §3 change. `kind` is added by the operator only if the kinds files exist by then.
  4. **The Owner's run authorization** for the writing and reading sessions of this House ([item 121](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8089780261)).
  5. Met: `#354` (`0b60169`), `#355` (`e2fdd48`), `#365` Opera Package (`f146965`), `#387` loan check (`479fc71`), `#413` relocation of *The Last Tölt* (#424, `862ca11`).
- **Registration (`1` unit = `4` Owner approvals without Syncs):** `delivery/commissions/houses-grimm.json` with `{"rehearsal":"rehearsal/houses/grimm","unit":"houses/grimm","issue":<issue>}`, on branch `commission/houses-grimm`.
- **Route:** `Registration -> Casting -> Closing Casting -> Opening`, each for Owner approval.

### 7. The text of `house.md`

````markdown
---
title: Grimm House
language: en
---

# Grimm House

## Ownership and loan terms

The Grimm House keeps two Personas, one of Jacob Grimm and one of Wilhelm Grimm. They are two people and never one role. The House owns these two files and decides on every change to them. It does not own the historical brothers, their writings or any Pattern made from their way of telling.

Another work may borrow a Persona. It then points to the file itself at one full Git revision, names the House as its owner, says for how long and for what it borrows, and leaves the file as it is. Nobody copies, translates or rewrites a borrowed Persona. A loan never passes on ownership, and a Play that borrows from the House is not governed by it. Staging, adapting, translating and publishing each need their own permission.

## Repertoire

The House offers [Jacob Grimm](personas/jacob-grimm.md) and [Wilhelm Grimm](personas/wilhelm-grimm.md). Both are written in German and stay German wherever they are borrowed.
````

### 8. Origin and Restrictions for the Sourcebook (Scene Shop 125 v1.1)

```markdown
## Origin

### Jacob Grimm — Deutsche Biographie
Language: de; Edition: undated online institutional biography.
Canonical source id: `url:https://www.deutsche-biographie.de/sfz27875.html`.
Scene Shop consulted the biographical text; it supports birth in Hanau on 4 January 1785, Marburg studies and academic work, not speech or inner thought.

### Jacob Grimm — LeMO
Language: de; Edition: undated Deutsches Historisches Museum online biography.
Canonical source id: `url:https://www.dhm.de/lemo/biografie/jacob-grimm`.
Scene Shop consulted institutional text for the dated life and scholarly context; no personal speech certification.

### Wilhelm Grimm — Deutsche Biographie
Language: de; Edition: undated online institutional biography.
Canonical source id: `url:https://www.deutsche-biographie.de/gnd118542265.html`.
Scene Shop consulted the biographical text; Wilhelm was born in Hanau on 24 February 1786, studied in Marburg and worked separately in Kassel, Göttingen and Berlin.

### Lippische Landesbibliothek — Grimm exhibition
Language: de; Edition: undated institutional exhibit.
Canonical source id: `url:https://www.llb-detmold.de/aus-unserer-arbeit/ausstellungen/a-2011-2020/a-2012-2-grimms-maerchen/grimms/`.
Scene Shop consulted institutional text about Wilhelm's life/work and book history, not recorded voice.

### Staatsbibliothek zu Berlin — Grimm exhibition, Berlin section
Language: de; Edition: undated institutional online description.
Canonical source id: `url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/berlin`.
Scene Shop consulted text on the Berlin academic setting from 1841, Academy/university and dictionary work, for both brothers separately. Marburg, Kassel, Göttingen and Berlin are formation/work contexts, not established accents.

### Kinder und Hausmärchen, Zweiter Band — title leaf
Language: de; Edition: 1843, fifth large edition, Göttingen, Dieterichische Buchhandlung.
Canonical source id: `url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg`.
Scene Shop visually checked the printed edition title. It establishes a joint German literary/editorial publication only; no tale text is used for a Persona or regarded as the voice of either brother.

### Breve fra og til Rasmus Rask, I
Language: da; Edition: Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, 1811 letter p.71 (PDF p.84).
Canonical source id: `url:https://tekstnet.dk/facs/rask-r_breve_1/rask-r_breve_1.pdf`.
Scene Shop consulted edited incoming Rask correspondence to Jacob. This is not a Danish response written by Jacob. No autograph consulted.

### Breve fra og til Rasmus Rask, II — German letter
Language: de; Edition: Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, 1825 Jacob to Rask p.172 (PDF p.181).
Canonical source id: `url:https://tekstnet.dk/facs/rask-r_breve_2/rask-r_breve_2.pdf`.
Scene Shop consulted edited letter text. The German scholarly letter attests written exchange, not unassisted Danish production.

### Breve fra og til Rasmus Rask, II — Danish incoming letters
Language: da; Edition: Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, Rask to Wilhelm 1823 p.67 (PDF p.76), Rask to both 27 March 1824 p.88 (PDF p.97).
Canonical source id: `url:https://tekstnet.dk/facs/rask-r_breve_2/rask-r_breve_2.pdf`.
Scene Shop consulted incoming edited texts. They support bounded Danish scholarly reading as an inference, not a Wilhelm-authored Danish reply. Same publication ID as the German entry, separate passage/language only; declare one YAML publication.

### Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede
Language: da; Edition: Antiquarisk Tidsskrift 1843–1845, pp.67–75, lecture 16 September 1844.
Canonical source id: `url:https://upload.wikimedia.org/wikipedia/commons/8/86/Antiquarisk_tidsskrift_%28IA_gri_33125013379710%29.pdf`.
Scene Shop consulted scan-derived printed text. Jacob's individually attributed prepared contribution and reported Danish lecture are attested. Autograph, draft and extent of help not inspected. Not Wilhelm's activity.

### Brødrene Grimm – og deres danske bekendtskaber
Language: da; Edition: Kirsten Fenger, Magasin fra Det Kongelige Bibliotek 27(3), 2014, pp.27–43, specifically pp.27–29.
Canonical source id: `doi:10.7146/mag.v27i3.66147`.
Scene Shop consulted the secondary article; p.29 reports prepared Danish lecture delivery by Jacob. This supports a bounded source distinction, not spontaneous spoken Danish or direct firsthand reconstruction.

### Altdänische Heldenlieder: Balladen und Mährchen
Language: de; Edition: Wilhelm Carl Grimm, Heidelberg, Mohr und Zimmer, 1811.
Canonical source id: `url:https://www.kb.dk/e-mat/dod/115308005980-bw.pdf`.
Scene Shop consulted title/catalogue and scan-derived text. Wilhelm's own German translation of Danish material supports Danish source-reading in that domain, not specific oral competence.

### The Grimm Tales in 19th Century Denmark
Language: en; Edition: Cay Dollerup, Target 5(2), 1993, pp.191–214; author manuscript pp.2 and 17 n.2.
Canonical source id: `doi:10.1075/target.5.2.05dol`.
Scene Shop consulted scholarly discussion of old ballad rendering and correspondence. Do not infer either fluency or lack of Danish speech from its evidential limits. No tale narrative or exemplar supplied.

### H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I
Language: da; Edition: Topsøe-Jensen, Bom and Bøgh ed., København, Ejnar Munksgaard, 1945, 26 July 1844 pp.246–247, SDU3316.
Canonical source id: `url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748`.
Scene Shop consulted the edited letter, reporting a visit to a Grimm without first name or direct Grimm-side account. Do not confidently assign either brother's memory, exact exchange or motive.

### H. C. Andersens Dagbøger III, 1845–1850
Language: da; Edition: Helga Vang Lauridsen and Tue Gad ed., København, G.E.C. Gads Forlag, 1974, 24 Dec 1845 p.31/PDF54 and 25 Dec p.33/PDF56.
Canonical source id: `url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf`.
Scene Shop consulted edited dated reports: Jacob visited on the 24th; Wilhelm reported present at a separate gathering on the 25th, with favorable reaction to a reading. These are Andersen's reports, not the brothers' independent oral testimony. Exact dialogue or reader-language not established. Source selection stops before 27 December 1845.

### Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, II
Language: de; Edition: Albert Leitzmann ed., Jena, Frommann, 1927.
Canonical source id: `url:https://digital.ub.uni-paderborn.de/ihd/content/titleinfo/6737470`.
Scene Shop visually checked the 1927 printed letter pages, not original autographs: Jacob, 23 July 1835 no.171 p.646; 5 Feb 1841 no.210 p.718; 13 Mar 1841 p.722 before no.213; Wilhelm, 20 Nov 1841 no.58 and 3 Jun 1844 no.59 both p.908. Use only separately attributed written examples from supplied source material. Their spelling, address and clauses are context-bound, not reenacted speech.

### Briefe der Brüder Grimm
Language: de; Edition: Hans Gürtler collected, Albert Leitzmann ed., Jena, Frommann, 1923.
Canonical source id: `url:https://digital.ub.uni-paderborn.de/ihd/content/structure/6595629`.
Scene Shop visually checked individual edited letter pages: Jacob to Reyscher 23 Nov 1845 no.3 p.120; Wilhelm to Smidt 16 Feb 1838 pp.239–240 and Freytag 1 Nov 1843 pp.209–210. No autograph, neither brother's intentions in later events inferred.

### Bernhard Lauer — scholarly household study
Language: de; Edition: undated in current register, DOI-linked chapter, PDF p.12.
Canonical source id: `doi:10.1515/9783839403143-012`.
Scene Shop consulted scholarly text. Joint residence Lennéstraße 8 in 1841–46 is contextual corroboration only; exact room, private conditions and behavior not deduced. Formal publication title/year remain unverified; Origin only.

## Restrictions

Jacob and Wilhelm must remain separate canonical German records. [F] Joint German literary/academic work and individual writings; [I] de is each person's dominant documented working medium. Both have bounded Danish scholarly source-reading access [I]. Jacob's dated prepared Danish lecture and individually named printed work [F] cannot be attributed to Wilhelm; unassisted preparation, spontaneous conversation, hearing, independent Danish writing and breadth are [U]. Wilhelm's 1811 German translation and incoming Danish letters attest textual work, not independent Danish oral/written production. No broad proficiency score.

| Persona | Language | Speaking | Writing | Hearing | Reading | Thinking |
|---|---|---|---|---|---|---|
| Jacob | de | worn [I] | polished [I] | followed [I] | caught [I] | unassigned [U] |
| Jacob | da | unassigned [U] | unassigned [U] | unassigned [U] | followed [I], scholarly domain | unassigned [U] |
| Wilhelm | de | worn [I] | polished [I] | followed [I] | caught [I] | unassigned [U] |
| Wilhelm | da | unassigned [U] | unassigned [U] | unassigned [U] | followed [I], literary sources | unassigned [U] |

These are candidate Width labels only; actual links require the opened definitions and the author's evidence-based choice, not a mandatory classification. B45 learned academic/dictionary and social networks are bounded contexts [F/I], not national, institutional or rank-determined traits; no assignment of another milieu merely because of a visit, reading or lecture. The unnamed 1844 encounter and distinct 24/25 Dec reports do not establish any exact recollection, response, relationship, motive, knowledge of another person's mind or claimed tale transmission.

Wanted sources: possible Grimm-authored Danish reply, Staatsbibliothek zu Berlin Nachl. Grimm 1499 Bl.1–34, exact individual/leaf/authorship unknown; Jacob's 1844 Danish lecture autograph or draft, exact holding unresolved. Scene Shop, Preview Panel and Tech Table reported negative access for these particular records. The finding aid describes Rask letters/replies but does not establish a Danish reply written by either brother. They remain nonblocking wanted candidates, not claims of nonexistence or permission. Check team access first if one is needed; do not make a new claim without inspection. The four S4 translation wanted sources belong only to any separately chosen future Publication, not competence.

The canonical Persona is an original playable interpretation with knowledge before 27 December 1845 (through 26 December inclusive). Evidence grades apply to a dated source or reported performance [F], bounded interpretation [I], or unresolved matter [U]. Unknown is not absence. Later editions may transmit earlier dated evidence but later knowledge must not enter the Persona. Do not infer private thought, a factual psychological trait, diagnosis, rank or national stereotype; distinguish written samples, performed/reading aloud evidence, source reading, spontaneous speech, hearing and independent drafting. No exact historical speech, fixed accent or regional dialect; orthography is written practice, not phonetics. Choose and document present-day or bounded period spelling; marked quotations preserve original edition spelling. Any Shadow, Action and Tell, motivation, voice choice or other playable material added is an authored invention; record actual target and distinction in Encoding. A role's standalone playable prose is not historical certification. Other Tongues and all Thinking and Mother Tongue assignments remain open unless separately supported. No private or earlier Owner material copied; no tale-derived authorial mechanism or source narrative used as a Persona trait.

House owns each canonical de Persona separately, not any host scene or interpretive lens. Authorized borrowing requires the lender name, individual canonical file, full immutable revision, scope/terms and attribution; no copy, translation, rewrite or implied transfer. Host matrix is not a new Persona language.
```

### 9. Publication metadata for the Sourcebook

Merge under `lore: 1` and `language: en`, and keep only publications that the final Sourcebook cites. If an opened Pattern or House already declares the same id, copy its title, year and authors exactly.

```yaml
publications:
  - id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    title: "Kinder und Hausmärchen, Zweiter Band"
    year: 1843
    authors:
      - name: "Jacob Grimm"
      - name: "Wilhelm Grimm"
  - id: "url:https://tekstnet.dk/facs/rask-r_breve_1/rask-r_breve_1.pdf"
    title: "Breve fra og til Rasmus Rask, I"
    year: 1941
    authors:
      - name: "Rasmus Rask"
  - id: "url:https://tekstnet.dk/facs/rask-r_breve_2/rask-r_breve_2.pdf"
    title: "Breve fra og til Rasmus Rask, II"
    year: 1941
    authors:
      - name: "Rasmus Rask"
  - id: "doi:10.7146/mag.v27i3.66147"
    title: "Brødrene Grimm – og deres danske bekendtskaber"
    year: 2014
    authors:
      - name: "Kirsten Fenger"
  - id: "url:https://www.kb.dk/e-mat/dod/115308005980-bw.pdf"
    title: "Altdänische Heldenlieder: Balladen und Mährchen"
    year: 1811
    authors:
      - name: "Wilhelm Grimm"
  - id: "doi:10.1075/target.5.2.05dol"
    title: "The Grimm Tales in 19th Century Denmark"
    year: 1993
    authors:
      - name: "Cay Dollerup"
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    title: "H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I"
    year: 1945
    authors:
      - name: "Hans Christian Andersen"
      - name: "Jonas Collin"
  - id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    title: "H. C. Andersens Dagbøger III, 1845–1850"
    year: 1974
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://digital.ub.uni-paderborn.de/ihd/content/titleinfo/6737470"
    title: "Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, II"
    year: 1927
    authors:
      - name: "Jacob Grimm"
      - name: "Wilhelm Grimm"
      - name: "Karl Lachmann"
  - id: "url:https://digital.ub.uni-paderborn.de/ihd/content/structure/6595629"
    title: "Briefe der Brüder Grimm"
    year: 1923
    authors:
      - name: "Jacob Grimm"
      - name: "Wilhelm Grimm"
```
`````
