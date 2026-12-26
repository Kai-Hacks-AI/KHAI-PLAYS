> **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by Tech Table (House 37 v7, 114, 130c), Scene Shop (99, 101, 115 v1.5, 125 v1.1) and Preview Panel (121, 155).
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
- Use a width only if the opened Pattern file really describes what the packet supports. Otherwise leave it out, also from `uses`, and let the prose say what isn't known. The width path in the example below only shows the form.
- **Never assign Mother Tongue, and never assign a width for Thinking.**
- You may use these files: `patterns/tongues/position/de.md`, `patterns/tongues/position/da.md`, the width files under `patterns/language/process/speaking/`, `writing/`, `hearing/` and `reading/`, and the Culture Position for the learned circles of Berlin around 1845. A Culture is a circle he moved in at a certain time. It is never a character trait.

### How the file is written

The six chapters are `Taxonomy`, `Owner`, `Projection`, `Action`, `Shadow` and `Tell`, in this order. They are prose, written for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files. `Taxonomy` and `Owner` are whole sentences too, for example "Eine ältere Frau, die jeden im Haus kennt." and "Sie gehört zu unserem Haus und wird nur ausgeliehen." The examples show the form only.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the packet gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.
- Source keys and grades from the packet, such as `J-F1` or `[A]`, never appear in the file. Your text for `Encoding` says in words what is attested, inferred, unknown or invented.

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
- Use a width only if the opened Pattern file really describes what the packet supports. Otherwise leave it out, also from `uses`, and let the prose say what isn't known. The width path in the example below only shows the form.
- **Never assign Mother Tongue, and never assign a width for Thinking.**
- You may use these files: `patterns/tongues/position/de.md`, `patterns/tongues/position/da.md`, the width files under `patterns/language/process/speaking/`, `writing/`, `hearing/` and `reading/`, and the Culture Position for the learned circles of Berlin around 1845. A Culture is a circle he moved in at a certain time. It is never a character trait.

### How the file is written

The six chapters are `Taxonomy`, `Owner`, `Projection`, `Action`, `Shadow` and `Tell`, in this order. They are prose, written for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files. `Taxonomy` and `Owner` are whole sentences too, for example "Eine ältere Frau, die jeden im Haus kennt." and "Sie gehört zu unserem Haus und wird nur ausgeliehen." The examples show the form only.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the packet gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.
- Source keys and grades from the packet, such as `W-F1` or `[A]`, never appear in the file. Your text for `Encoding` says in words what is attested, inferred, unknown or invented.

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
| `houses/grimm/sourcebook.md` | `lore: 1`, `language: en`, `sources`, `publications` | Evidence basis for both Personas (`Origin` from items 26 & 40, `Restrictions` from item 28 & item 40 addendum, `Encoding` documenting every authored KHAI choice). |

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

- **`Origin` and `Restrictions`** rest on Scene Shop's final text 125 v1.1, now in whole sentences. The text stands below and is used word for word. It already includes items 26, 28 and 40 with their corrections. The operator adds `sources` and `publications` from §9. Every publication that two works cite carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year` and `authors`, or combined indexing fails with `ambiguous-publication`.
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
- **LORE index (scoped):** **`node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope houses/grimm --scope patterns`** exits `0` (`--scope patterns` ensures Persona links into Tongue/Language/Culture Patterns resolve), **AND verify in the JSON output that `"documents"` lists every file of the unit (`4` files)** (a mistyped/missing scope exits `0` silently); the default unscoped scan shows only the two known `structure-round-14` diagnostics in `playmaking/opera/shared/lang-check/fixtures/` and **one `legacy-lore` gap**. Links in the Repertoire create no dependency.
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
  3. **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention says so.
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

The House offers [Jacob Grimm](personas/jacob-grimm.md) and [Wilhelm Grimm](personas/wilhelm-grimm.md). Both Personas are written in German and stay in German wherever they are borrowed.
````

### 8. Origin and Restrictions for the Sourcebook (Scene Shop 125 v1.1)

```markdown
## Origin

Scene Shop is the team that looked for the sources and read them. For each source this book says what was read and what it can show.

### Jacob Grimm — Deutsche Biographie

Scene Shop consulted the biographical text. It supports Jacob's birth in Hanau on 4 January 1785, his studies in Marburg and his academic work. It says nothing about his speech or his inner thought.

### Jacob Grimm — LeMO

Scene Shop consulted the museum's text for the dated life and its scholarly context. It does not certify anything about his personal speech.

### Wilhelm Grimm — Deutsche Biographie

Scene Shop consulted the biographical text. Wilhelm was born in Hanau on 24 February 1786, studied in Marburg and worked, as a person of his own, in Kassel, Göttingen and Berlin.

### Lippische Landesbibliothek — Grimm exhibition

Scene Shop consulted the library's text about Wilhelm's life and work and about the history of the books. It is not a record of his voice.

### Staatsbibliothek zu Berlin — Grimm exhibition, Berlin section

Scene Shop consulted the text on the academic setting in Berlin from 1841, with the Academy, the university and the work on the dictionary. It counts for each brother separately. Marburg, Kassel, Göttingen and Berlin are places where they studied and worked. They do not establish an accent.

### Kinder und Hausmärchen, Zweiter Band — title leaf

Scene Shop checked the title of the printed edition by eye. It establishes only that the brothers published together in German, as writers and editors. No text of a tale is used for a Persona, and none is taken as the voice of either brother.

### Breve fra og til Rasmus Rask, I

Scene Shop consulted the edited text of a Danish letter that Rask wrote to Jacob in 1811. It stands on page 71, which is page 84 of the PDF. It is not a Danish answer written by Jacob. No autograph was consulted.

### Breve fra og til Rasmus Rask, II — German letter

Scene Shop consulted the edited text of a scholarly letter that Jacob wrote to Rask in German in 1825. It stands on page 172, which is page 181 of the PDF. It attests an exchange in writing, not that he wrote Danish without help.

### Breve fra og til Rasmus Rask, II — Danish incoming letters

The same volume holds Danish letters from Rask, one to Wilhelm from 1823 on page 67 (page 76 of the PDF) and one to both brothers of 27 March 1824 on page 88 (page 97 of the PDF). Scene Shop consulted the edited texts. They support, as an inference, that the brothers read Danish within their scholarly field. They are not a Danish answer by Wilhelm.

### Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede

Scene Shop consulted a printed text taken from a scan. It is attested that this prepared contribution is Jacob's own, under his name, and that he is reported to have given the lecture in Danish. Neither an autograph nor a draft was inspected, and how much help he had is not known. This was not Wilhelm's work.

### Brødrene Grimm – og deres danske bekendtskaber

Scene Shop consulted this secondary article. Page 29 reports that Jacob delivered a prepared lecture in Danish. That supports a careful distinction between sources. It does not show that he spoke Danish spontaneously, and it is not a first-hand account.

### Altdänische Heldenlieder: Balladen und Mährchen

Scene Shop consulted the title, the catalogue and a text taken from a scan. Wilhelm translated Danish material into German himself. That supports that he read Danish sources in this field, not that he had any particular skill in speaking.

### The Grimm Tales in 19th Century Denmark

Scene Shop consulted this scholarly discussion of how the old ballads were rendered and of the correspondence. The accessible witness was the author manuscript, not the printed article pages. Its evidence has limits, so neither fluent Danish nor a lack of spoken Danish may be inferred from it. No story and no sample text was taken from it.

### H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I

Scene Shop consulted the edited letter of 26 July 1844. Andersen reports there that he visited a Grimm. He gives no first name, and there is no direct account from the Grimm side. Neither brother may be given a certain memory, an exact exchange or a motive on this basis.

### H. C. Andersens Dagbøger III, 1845–1850

Scene Shop consulted the edited, dated reports. On the 24th Andersen visited Jacob. On the 25th he reports that Wilhelm was present at a separate gathering and that a reading was received well. These are Andersen's reports and not independent testimony from the brothers. Neither the exact words nor the language of the reading is established. The selection from this source stops before 27 December 1845.

### Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, II

Scene Shop checked the letter pages printed in 1927 by eye, not the original autographs. The letters by Jacob are those of 23 July 1835 (no. 171, p. 646), 5 February 1841 (no. 210, p. 718) and 13 March 1841 (p. 722, before no. 213). The letters by Wilhelm are those of 20 November 1841 (no. 58) and 3 June 1844 (no. 59), both on p. 908. Only written examples that are attributed to one brother may be used. Their spelling, forms of address and sentences belong to their context and are not speech brought back to life.

### Briefe der Brüder Grimm

Scene Shop checked single edited letter pages by eye. They are Jacob's letter to Reyscher of 23 November 1845 (no. 3, p. 120) and Wilhelm's letters to Smidt of 16 February 1838 (pp. 239–240) and to Freytag of 1 November 1843 (pp. 209–210). No autograph was consulted, and nothing is inferred about what either brother intended in later events.

### Bernhard Lauer — Authentische Orte und rekonstruierte Erinnerungsstätten am Beispiel der Brüder Grimm

Scene Shop consulted the indexed chapter text, including the caption on printed page 178 (chapter PDF page 14). That the brothers lived together at Lennéstraße 8 from 1841 to 1846 only confirms the context. The exact room, private conditions and behavior cannot be deduced from it.

## Restrictions

Jacob and Wilhelm must remain two separate canonical Personas in German. It is attested that they published literary and academic work in German together and that each wrote on his own. That German was the main working language of each is an inference from these records. Both could read Danish scholarly sources within limits, and that too is an inference. Jacob's prepared Danish lecture with its date, and the printed work under his name, are attested and cannot be credited to Wilhelm. Whether either of them prepared Danish without help, talked freely in it, followed it by ear or wrote it independently is unknown, and so is the breadth of what they could do. Wilhelm's German translation of 1811 and the Danish letters he received attest work with texts, not that he produced Danish on his own in speech or writing. There is no overall score.

For German, the candidate widths are the same for Jacob and for Wilhelm, and all of them are inferences: worn for speaking, polished for writing, followed for hearing and caught for reading. For Danish, only reading has a candidate, followed, also as an inference. For Jacob it covers his scholarly field, for Wilhelm his literary sources. Danish speaking, writing and hearing stay unassigned because they are unknown. Thinking stays unassigned in both languages.

These words are only suggestions. A Persona uses one of them if the description in the Pattern really fits and the author chooses it on the evidence, and nobody has to be placed on any width. The learned circles of Berlin around 1845, with the Academy, the dictionary and their social contacts, are limited contexts. Records attest them, and how far they reach is an inference. They are not traits that come from a nation, an institution or a rank, and a visit, a reading or a lecture alone places nobody in another circle. The encounter of 1844, where no first name is given, and the separate reports of 24 and 25 December do not establish an exact memory, an answer, a relationship, a motive, knowledge of another person's mind or a claim that a tale was passed on.

Two sources are still wanted. One is a possible Danish answer written by one of the brothers, in the Staatsbibliothek zu Berlin, Nachl. Grimm 1499, Bl. 1–34, where the person, the leaf and the authorship are unknown. The other is the autograph or draft of Jacob's Danish lecture of 1844, whose exact location is not resolved. Scene Shop, Preview Panel and Tech Table reported that they could not get access to these particular records. The finding aid describes letters and answers from Rask but does not establish a Danish answer by either brother. The two remain wanted, but the work does not wait for them. Nobody claims that they do not exist, and wanting them does not yet mean that anyone may obtain them. If one of them is needed, the team's own access comes first, and nobody makes a new claim without inspecting it. The four wanted sources for translations belong only to a future Publication, if one is ever chosen, and say nothing about competence.

The canonical Persona is an original interpretation for the stage, with knowledge that ends before 27 December 1845, so 26 December is the last day. This book tells apart what a dated source or a reported performance attests, what is a limited inference from it, and what is unknown. Unknown does not mean absent. A later edition may hand down earlier dated evidence, but later knowledge must not enter the Persona. No private thought, no psychological trait stated as fact, no diagnosis and no stereotype of rank or nation may be inferred. Written samples, reading aloud in a performance, reading sources, speaking freely, hearing and drafting without help must be kept apart. No exact historical speech, fixed accent or regional dialect is established by these sources; spelling is written practice, not a record of sounds. The author chooses a present-day spelling or a limited period spelling and documents it. Marked quotations keep the spelling of the original edition.

Every Shadow, Action and Tell is invented by the author, and so is any motivation, choice of voice or other playable material. The section on the encoding records what was invented and where it stands. That a role can be played from its own prose does not certify it as history. All other Tongues stay open unless they are supported separately, and so do Thinking and Mother Tongue in every case. No private or earlier material of the Owner was copied, and no storytelling device or plot from a tale is used as a trait of a Persona.

The House owns each of the two German Personas separately. It does not own the scenes of the works that borrow them, nor any Pattern that describes how a storyteller tells. Whoever is allowed to borrow a Persona names the House it comes from, the one file and the full, immutable Git commit revision used, what it is used for and on which terms, and whose work it is. Nobody copies, translates or rewrites a borrowed Persona, and a loan never makes it the borrower's own. The language of the borrowing work never becomes a new language of the Persona.
```

### 9. Front matter for the Sourcebook

The sources, with language, edition and the id from the register. `section` is the address of the heading under `Origin`:

```yaml
sources:
  - section: "jacob-grimm--deutsche-biographie"
    id: "url:https://www.deutsche-biographie.de/sfz27875.html"
    language: de
    edition: "Deutsche Biographie, Grimm, Jakob, undated online person record"
  - section: "jacob-grimm--lemo"
    id: "url:https://www.dhm.de/lemo/biografie/jacob-grimm"
    language: de
    edition: "undated Deutsches Historisches Museum online biography"
  - section: "wilhelm-grimm--deutsche-biographie"
    id: "url:https://www.deutsche-biographie.de/gnd118542265.html"
    language: de
    edition: "Deutsche Biographie, Grimm, Wilhelm, undated online person record"
  - section: "lippische-landesbibliothek--grimm-exhibition"
    id: "url:https://www.llb-detmold.de/aus-unserer-arbeit/ausstellungen/a-2011-2020/a-2012-2-grimms-maerchen/grimms/"
    language: de
    edition: "undated institutional exhibit"
  - section: "staatsbibliothek-zu-berlin--grimm-exhibition-berlin-section"
    id: "url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/berlin"
    language: de
    edition: "undated institutional online description"
  - section: "kinder-und-hausmärchen-zweiter-band--title-leaf"
    id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    language: de
    edition: "1843, fifth large edition, Göttingen, Dieterichische Buchhandlung"
  - section: "breve-fra-og-til-rasmus-rask-i"
    id: "url:https://tekstnet.dk/facs/rask-r_breve_1/rask-r_breve_1.pdf"
    language: da
    edition: "Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, 1811 letter p.71 (PDF p.84)"
  - section: "breve-fra-og-til-rasmus-rask-ii--german-letter"
    id: "url:https://tekstnet.dk/facs/rask-r_breve_2/rask-r_breve_2.pdf"
    language: de
    edition: "Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, 1825 Jacob to Rask p.172 (PDF p.181)"
  - section: "breve-fra-og-til-rasmus-rask-ii--danish-incoming-letters"
    id: "url:https://tekstnet.dk/facs/rask-r_breve_2/rask-r_breve_2.pdf"
    language: da
    edition: "Louis Hjelmslev ed., København, Ejnar Munksgaard, 1941, Rask to Wilhelm 1823 p.67 (PDF p.76), Rask to both 27 March 1824 p.88 (PDF p.97)"
  - section: "om-oldnordiske-egennavne-i-en-i-reichenau-skreven-necrolog-fra-det-9de-og-10de-aarhundrede"
    id: "url:https://upload.wikimedia.org/wikipedia/commons/8/86/Antiquarisk_tidsskrift_%28IA_gri_33125013379710%29.pdf"
    language: da
    edition: "Antiquarisk Tidsskrift 1843–1845, pp.67–75, lecture 16 September 1844"
  - section: "brødrene-grimm--og-deres-danske-bekendtskaber"
    id: "doi:10.7146/mag.v27i3.66147"
    language: da
    edition: "Kirsten Fenger, Magasin fra Det Kongelige Bibliotek 27(3), 2014, pp.27–43, specifically pp.27–29"
  - section: "altdänische-heldenlieder-balladen-und-mährchen"
    id: "url:https://www.kb.dk/e-mat/dod/115308005980-bw.pdf"
    language: de
    edition: "Wilhelm Carl Grimm, Heidelberg, Mohr und Zimmer, 1811"
  - section: "the-grimm-tales-in-19th-century-denmark"
    id: "doi:10.1075/target.5.2.05dol"
    language: en
    edition: "Cay Dollerup, Target 5(2), 1993, pp.191–214; author manuscript pp.2 and 17 n.2"
  - section: "h-c-andersens-brevveksling-med-jonas-collin-den-ældre-og-andre-medlemmer-af-det-collinske-hus-i"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    language: da
    edition: "Topsøe-Jensen, Bom and Bøgh ed., København, Ejnar Munksgaard, 1945, 26 July 1844 pp.246–247, SDU3316"
  - section: "h-c-andersens-dagbøger-iii-18451850"
    id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    language: da
    edition: "Helga Vang Lauridsen and Tue Gad ed., København, G.E.C. Gads Forlag, 1974, 24 Dec 1845 p.31/PDF54 and 25 Dec p.33/PDF56"
  - section: "briefwechsel-der-brüder-jacob-und-wilhelm-grimm-mit-karl-lachmann-ii"
    id: "url:https://digital.ub.uni-paderborn.de/ihd/content/titleinfo/6737470"
    language: de
    edition: "Albert Leitzmann ed., Jena, Frommann, 1927"
  - section: "briefe-der-brüder-grimm"
    id: "url:https://digital.ub.uni-paderborn.de/ihd/content/structure/6595629"
    language: de
    edition: "Hans Gürtler collected, Albert Leitzmann ed., Jena, Frommann, 1923"
  - section: "bernhard-lauer--authentische-orte-und-rekonstruierte-erinnerungsstätten-am-beispiel-der-brüder-grimm"
    id: "doi:10.1515/9783839403143-012"
    language: de
    edition: "Atelier und Dichterzimmer in neuen Medienwelten, Bielefeld, transcript Verlag, 2005 print; DOI-linked 2015 digital chapter, pp. 165–186; p. 178 (chapter PDF p. 14)"
```

The publications:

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
