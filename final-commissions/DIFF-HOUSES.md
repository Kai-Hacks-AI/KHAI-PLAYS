# Differences from House 37 v7

Every change to Tech Table's House 37 v7 (item 114), in the order it was made. "Old" and "new" are the exact texts; long passages are cut after 300 characters. Section headings in Part 2 are one level deeper than in v7.

## grimm-house.md

1. **Only this House: the other unit is left out**

   Old:

   `````text
   ### Unit B — `houses/andersen/`
   
   | File | YAML front matter | Role |
   |---|---|---|
   | `houses/andersen/house.md` | `title: Andersen House`, `language: en` | Ownership, non-transfer loan terms, and Repertoire listing linking Andersen's canonical Persona. **No `type:`, no fixed headings** (the two headings in §3 are *recommended*). |
   | `houses/andersen/personas/hans-christian-andersen.md` | `title: Hans Christian Andersen`, `type: persona`, `language: da` | Canonical Persona of **Hans Christian Andersen** (D11). **Remains `da` across every loan, host, and audience (D15).** |
   | `houses/andersen/sourcebook.md` | `lore: 1`, `language: en` | Evidence basis (`Origin` from items 26 & 40, `Restrictions` from item 28 & item 40 addendum, `Encoding` separating evidence from invention). |
   `````

2. **Only this House: the other rows of §2 are left out**

   Old:

   `````text
   | **Andersen House / Hans Christian Andersen** | `da` | **`da` `[I]`** dominant relevant authorial/social working medium (`[F]` authorial output/letters/readings). **`de` `[F/I]`** German storytelling/interaction 1831, prepared readings **14 Nov 1845**, sustained dated German correspondence (task-dependent effective — neither blanket fluent nor broken); wider co-dominance **`[U]`**. | Born **2 Apr 1805, Odense**; Copenhagen career from 1819 (`[F]`). Not a Funen/Copenhagen accent certification. Berlin recommendation/context `[F/I]`, no academic office there. Exact speech/accent, code-switching, **27 Dec 1845** oral language, and Thinking remain **`[U]`**. **Never rewrite the canonical `da` Persona for a German Play or any other audience.** |
   `````

3. **Only this House**

   Old:

   `````text
   - Retain **`[I]`** for the Grimms' German Hearing/Reading and Andersen's Danish Hearing/Reading (neither is independently established for those widths).
   `````

   New:

   `````text
   - Retain **`[I]`** for the Grimms' German Hearing/Reading (not independently established for those widths).
   `````

4. **Only this House**

   Old:

   `````text
   - Item 40's dated **B45** memberships for **Jacob and Wilhelm Grimm** (Berlin academic/editorial network and particular learned domestic gatherings) and **B45 + C46** memberships for **Andersen** (visiting Berlin writer; Copenhagen literary/hosting/critique networks) are source-backed contexts (`[F]` record / `[I]` scope).
   `````

   New:

   `````text
   - Item 40's dated **B45** memberships for **Jacob and Wilhelm Grimm** (Berlin academic/editorial network and particular learned domestic gatherings) are source-backed contexts (`[F]` record / `[I]` scope).
   `````

5. **Only this House**

   Old:

   `````text
   - Do **not** import the **1846 Red Eagle honor** into 1845.
   `````

6. **Repertoire in sentences instead of a list of links (Owner's prose rule)**

   Old:

   `````text
   plain Markdown links to `personas/<persona>.md` naming the House owner and canonical language (e.g., `- [Hans Christian Andersen](personas/hans-christian-andersen.md): ...`).
   `````

   New:

   `````text
   sentences that link `personas/<persona>.md` and name the canonical language. The complete text stands below.
   `````

7. **Loan recorded in the front matter instead of a `Lender` line (166)**

   Old:

   `````text
   - **Borrowing Play obligation (`Estate`):** records owner, limits, and **`- Lender: <house-slug> at <full-40-hex-sha>`** (matching `house` or `<house>-house`), and links the canonical Persona directly (`../../houses/<house>/personas/<persona>.md`), **never** via `house.md`.
   `````

   New:

   `````text
   - **What a borrowing Play does:** its `Estate` says in sentences whose Persona it is and on what terms. Its front matter names `lenders: { grimm-house: <full Git SHA> }` and lists `houses/grimm/personas/<persona>.md` under `uses`, **never** `house.md`.
   `````

8. **§4 rewritten: Scene Shop's finished sections (125 v1.1) replace the list of what they must contain; `url:` prefix (130c)**

   Old:

   `````text
   - **`## Origin`:** cites **Scene Shop item 26** ([`#242#issuecomment-8072451602`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8072451602)) as base, **plus Scene Shop item 40** ([`#242#issuecomment-8076518579`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment- … (2384 characters)
   `````

   New:

   `````text
   - **`Origin` and `Restrictions`** are Scene Shop's final text 125 v1.1. It stands below, word for word, and already rests on items 26, 28 and 40 with their corrections. The operator adds the publication metadata from register 115 v1.5. Every publication that two works cite carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year` and `authors`, or combined indexing fails with `ambiguous-publication`.
   - **`Line of Work`** is one or two English sentences by the operator. **`Encoding`** is put together from the texts that the writing sessions hand in.
   - At Casting, replace the candidate widths in `Restrictions` with the widths the Personas really use, or say that a channel stays unassigned. Never make up a width.
   - The wanted sources stay as `Restrictions` lists them. They hold nothing up.
   `````

9. **Borrowing test for this House, with the loan in the front matter**

   Old:

   `````text
   a scratch borrowing test: Danish Andersen Persona loaned unchanged (same Git blob) into a German-matrix Play (`- Lender: andersen-house at <sha>`), `lang-check` run on the Play (note: no committed Publication is implied).
   `````

   New:

   `````text
   a scratch borrowing test: one of the two Personas loaned unchanged (same Git blob) into a Danish Play that names `grimm-house` under `lenders`, `lang-check` run on the Play.
   `````

10. **Only this House**

   Old:

   `````text
   **`khai-build-lore-index --repo . --revision <full sha> --scope houses/grimm --scope patterns`** and **`khai-build-lore-index --repo . --revision <full sha> --scope houses/andersen --scope patterns`** exit `0`
   `````

   New:

   `````text
   **`khai-build-lore-index --repo . --revision <full sha> --scope houses/grimm --scope patterns`** exits `0`
   `````

11. **Only this House**

   Old:

   `````text
   (`4` files for `houses/grimm`, `3` files for `houses/andersen`)
   `````

   New:

   `````text
   (`4` files)
   `````

12. **Exactly one gap is expected, because The Last Tölt has moved (#424)**

   Old:

   `````text
   and two `legacy-lore` gaps. Plain Repertoire links create zero `Uses` edges.
   `````

   New:

   `````text
   and **one `legacy-lore` gap**. Links in the Repertoire create no dependency.
   `````

13. **The loan check is open**

   Old:

   `````text
   PR `#401`) enforces same-repo House loan revisions
   `````

   New:

   `````text
   PR `#401`, opened at `479fc71`) enforces same-repo House loan revisions
   `````

14. **Only this House: the Danish reading is left out**

   Old:

   `````text
   - **Danish reading (`hans-christian-andersen.md` — Owner Option B, `2` sessions = `1` planned + `1` bounded extra session authorized by the Owner; `4` total reading sessions across both Houses):**
       - **Both readers** (Reader 1 `gpt-6.2-astra` + Reader 2 `claude-sonnet-5-6`) read the Danish file, using the same frozen Danish pair of blind controls from Scene Shop ([`#242#issuecomment-8088839432`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8088839432)), privately relabeled independently.
       - **Every quoted error** is checked against **DA-1845** and its sources: **Scene Shop** checks the source/register (`DA-1845`), **Preview Panel** checks the language.
       - **Substantiated findings** are corrected before the Casting.
       - **Danish error-finding stays `UNKNOWN`**, with the limits documented in the Casting; `UNKNOWN` alone does not block delivery (all other acceptance and Owner approval gates remain binding).
       - **No new reader-test round** is authorized.
   `````

15. **Only this House**

   Old:

   `````text
   - **Qualified reading & limits (D13, D17; Owner Option B [`#217#issuecomment-8088808053`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8088808053)):**
   `````

   New:

   `````text
   - **Qualified reading & limits (D13, D17):**
   `````

16. **Only this House**

   Old:

   `````text
   unchanged — **Reader 2
   `````

   New:

   `````text
   **Reader 2
   `````

17. **Only this House**

   Old:

   `````text
   confirmed registers DA-1845 and DE-1845 allow (e.g., *Aar*, *Thüre*)
   `````

   New:

   `````text
   the confirmed register DE-1845 allows (e.g., *Thüre*)
   `````

18. **Preconditions as a numbered list: wave 1 by name (150/161), 166, the run authorization, and what is already met**

   Old:

   `````text
   - **Hard preconditions (PLAN §11.2–11.3):** **S2 opened** (`patterns/language/`, `patterns/tongues/`, plus `patterns/cultures/` if Culture links are bound), **Wave 1 Skill guidance** (Impresario and Propsmaster), `#354` (opened at `0b60169`), `#355` (opened at `e2fdd48`), **`#365` Opera Package**, and **`#387` loan revision check** (`#401`).
   `````

   New:

   `````text
   - **Preconditions:**
     1. **S2 opened:** `patterns/language/` and `patterns/tongues/`, and `patterns/cultures/` if a Persona uses a Culture.
     2. **Wave 1 Skill guidance opened** (items 150 and 161), both units: `playmaking/opera/skills/khai-impresario` (rehearsal `rehearsal/opera/khai-impresario-language`, registration `commission/opera-impresario-language`) and `playmaking/opera/skills/khai-propsmaster` (rehearsal `rehearsal/opera/khai-propsmaster-language`, registration `commission/opera-propsmaster-language`).
     3. **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention says so. If the Owner decides on another form, the front matter in Part 1 and §3 change. `kind` is added by the operator only if the kinds files exist by then.
     4. **The Owner's run authorization** for the writing and reading sessions of this House ([item 121](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8089780261)).
     5. Met: `#354` (`0b60169`), `#355` (`e2fdd48`), `#365` Opera Package (`f146965`), `#387` loan check (`479fc71`), `#413` relocation of *The Last Tölt* (#424, `862ca11`).
   `````

19. **Registration lines as in Tech Table's 159**

   Old:

   `````text
   - **Units & registrations (`2` units = `8` Owner approvals without Syncs):**
     - `unit: "houses/grimm"`, `rehearsal: "rehearsal/houses/grimm"`, `commission/houses-grimm`
     - `unit: "houses/andersen"`, `rehearsal: "rehearsal/houses/andersen"`, `commission/houses-andersen`
   `````

   New:

   `````text
   - **Registration (`1` unit = `4` Owner approvals without Syncs):** `delivery/commissions/houses-grimm.json` with `{"rehearsal":"rehearsal/houses/grimm","unit":"houses/grimm","issue":<issue>}`, on branch `commission/houses-grimm`.
   `````

20. **Only this House**

   Old:

   `````text
   ## 1. File trees & contracts
   `````

   New:

   `````text
   ## 1. File tree & contract
   `````

21. **Sourcebook: commission wording removed (125 v1.1)**

   Old:

   `````text
   No loan or authoring authorized by these sections.
   `````

22. **Sourcebook: commission wording removed (125 v1.1)**

   Old:

   `````text
   Publication remains undecided.
   `````

23. **New §7: the complete text of `house.md`, written as prose from the terms in §3**

   New:

   `````text
   (see §7)
   `````

24. **New §8 and §9: Origin and Restrictions 125 v1.1 and the publication metadata**

   New:

   `````text
   (see §8 and §9)
   `````

25. **New Part 1: one brief for each brother, so that no session sees the other. It restates the rules of v7 for the author, without issue numbers, readers or controls, and carries Scene Shop's packet 99 **

   New:

   `````text
   (see Part 1)
   `````

## andersen-house.md

1. **Only this House: the other unit is left out**

   Old:

   `````text
   ### Unit A — `houses/grimm/`
   
   | File | YAML front matter | Role |
   |---|---|---|
   | `houses/grimm/house.md` | `title: Grimm House`, `language: en` | Ownership, non-transfer loan terms, and Repertoire listing linking both canonical Personas. **No `type:`, no fixed headings** (the two headings in §3 are *recommended*). |
   | `houses/grimm/personas/jacob-grimm.md` | `title: Jacob Grimm`, `type: persona`, `language: de` | Canonical Persona of **Jacob Grimm** (separate from Wilhelm per D11). |
   | `houses/grimm/personas/wilhelm-grimm.md` | `title: Wilhelm Grimm`, `type: persona`, `language: de` | Canonical Persona of **Wilhelm Grimm** (separate from Jacob per D11). |
   | `houses/grimm/sourcebook.md` | `lore: 1`, `language: en` | Evidence basis for both Personas (`Origin` from items 26 & 40, `Restrictions` from item 28 & item 40 addendum, `Encoding` documenting every authored KHAI choice). |
   `````

2. **Only this House: the other rows of §2 are left out**

   Old:

   `````text
   | **Grimm House / Jacob Grimm** | `de` | **`de` `[I]`** relevant dominant documented medium (`[F]` German work & teaching). **`da` `[F]`** incoming correspondence & published/reported prepared **16 Sep 1844** Danish lecture; **`[I]`** bounded scholarly reading/production; wider co-dominance **`[U]`**. | Born **4 Jan 1785, Hanau**; Marburg/Kassel/Göttingen; Berlin from 1841 (`[F]`). Particular regional vernaculars **`[U]`** — no inferred dialect or comfort certification. **Prepared 1844 Danish lecture does NOT establish a Danish Speaking width**, and is **never transferred to Wilhelm**. Spontaneous oral width, unaided Danish writing, specific reception, accent, and Thinking remain **`[U]`**. |
   `````

3. **Only this House: the other rows of §2 are left out**

   Old:

   `````text
   | **Grimm House / Wilhelm Grimm** | `de` | **`de` `[I]`** relevant dominant documented medium (`[F]` literary/editing/academic work, 1811 German translation of Danish material, incoming 1823/1824 Rask letters). **`da` `[I]`** source-reading (not spoken proficiency); co-dominance **`[U]`**. | Born **24 Feb 1786, Hanau**; Marburg/Kassel/Göttingen; Berlin from 1841 (`[F]`). No dialect certification. **No transfer of Jacob's 1844 lecture.** Oral production/hearing in Danish, independent Danish writing, Thinking, and particular accent remain **`[U]`**. No assertion of sole authorship or singular pea-tale intent (`E A6–7`, `Q §2`). |
   `````

4. **Only this House**

   Old:

   `````text
   - Retain **`[I]`** for the Grimms' German Hearing/Reading and Andersen's Danish Hearing/Reading (neither is independently established for those widths).
   `````

   New:

   `````text
   - Retain **`[I]`** for Andersen's Danish Hearing/Reading (not independently established for those widths).
   `````

5. **Only this House**

   Old:

   `````text
   - Item 40's dated **B45** memberships for **Jacob and Wilhelm Grimm** (Berlin academic/editorial network and particular learned domestic gatherings) and **B45 + C46** memberships for **Andersen** (visiting Berlin writer; Copenhagen literary/hosting/critique networks) are source-backed contexts (`[F]` record / `[I]` scope).
   `````

   New:

   `````text
   - Item 40's dated **B45 + C46** memberships for **Andersen** (visiting Berlin writer; Copenhagen literary/hosting/critique networks) are source-backed contexts (`[F]` record / `[I]` scope).
   `````

6. **Only this House**

   Old:

   `````text
   - Do **not** infer **C46** membership for the Brothers Grimm from reading Danish, national/culture trait, rank, behavior, private feeling, or rigid cultural rule.
   `````

7. **Repertoire in sentences instead of a list of links (Owner's prose rule)**

   Old:

   `````text
   plain Markdown links to `personas/<persona>.md` naming the House owner and canonical language (e.g., `- [Hans Christian Andersen](personas/hans-christian-andersen.md): ...`).
   `````

   New:

   `````text
   sentences that link `personas/<persona>.md` and name the canonical language. The complete text stands below.
   `````

8. **Loan recorded in the front matter instead of a `Lender` line (166)**

   Old:

   `````text
   - **Borrowing Play obligation (`Estate`):** records owner, limits, and **`- Lender: <house-slug> at <full-40-hex-sha>`** (matching `house` or `<house>-house`), and links the canonical Persona directly (`../../houses/<house>/personas/<persona>.md`), **never** via `house.md`.
   `````

   New:

   `````text
   - **What a borrowing Play does:** its `Estate` says in sentences whose Persona it is and on what terms. Its front matter names `lenders: { andersen-house: <full Git SHA> }` and lists `houses/andersen/personas/<persona>.md` under `uses`, **never** `house.md`.
   `````

9. **§4 rewritten: Scene Shop's finished sections (125 v1.1) replace the list of what they must contain; `url:` prefix (130c)**

   Old:

   `````text
   - **`## Origin`:** cites **Scene Shop item 26** ([`#242#issuecomment-8072451602`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8072451602)) as base, **plus Scene Shop item 40** ([`#242#issuecomment-8076518579`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment- … (2384 characters)
   `````

   New:

   `````text
   - **`Origin` and `Restrictions`** are Scene Shop's final text 125 v1.1. It stands below, word for word, and already rests on items 26, 28 and 40 with their corrections. The operator adds the publication metadata from register 115 v1.5. Every publication that two works cite carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year` and `authors`, or combined indexing fails with `ambiguous-publication`.
   - **`Line of Work`** is one or two English sentences by the operator. **`Encoding`** is put together from the texts that the writing sessions hand in.
   - At Casting, replace the candidate widths in `Restrictions` with the widths the Persona really uses, or say that a channel stays unassigned. Never make up a width.
   - The wanted sources stay as `Restrictions` lists them. They hold nothing up.
   `````

10. **Borrowing test for this House, with the loan in the front matter**

   Old:

   `````text
   a scratch borrowing test: Danish Andersen Persona loaned unchanged (same Git blob) into a German-matrix Play (`- Lender: andersen-house at <sha>`), `lang-check` run on the Play (note: no committed Publication is implied).
   `````

   New:

   `````text
   a scratch borrowing test: the Danish Persona loaned unchanged (same Git blob) into a German Play that names `andersen-house` under `lenders`, `lang-check` run on the Play.
   `````

11. **Only this House**

   Old:

   `````text
   **`khai-build-lore-index --repo . --revision <full sha> --scope houses/grimm --scope patterns`** and **`khai-build-lore-index --repo . --revision <full sha> --scope houses/andersen --scope patterns`** exit `0`
   `````

   New:

   `````text
   **`khai-build-lore-index --repo . --revision <full sha> --scope houses/andersen --scope patterns`** exits `0`
   `````

12. **Only this House**

   Old:

   `````text
   (`4` files for `houses/grimm`, `3` files for `houses/andersen`)
   `````

   New:

   `````text
   (`3` files)
   `````

13. **Exactly one gap is expected, because The Last Tölt has moved (#424)**

   Old:

   `````text
   and two `legacy-lore` gaps. Plain Repertoire links create zero `Uses` edges.
   `````

   New:

   `````text
   and **one `legacy-lore` gap**. Links in the Repertoire create no dependency.
   `````

14. **The loan check is open**

   Old:

   `````text
   PR `#401`) enforces same-repo House loan revisions
   `````

   New:

   `````text
   PR `#401`, opened at `479fc71`) enforces same-repo House loan revisions
   `````

15. **Only this House: the German readings are left out**

   Old:

   `````text
   - **German readings (`jacob-grimm.md`, `wilhelm-grimm.md` — `2` sessions):** unchanged — **Reader 2 (`claude-sonnet-5-6`, Claude Code, effort `medium`)** is **suitable** in German ([`#370#issuecomment-8088679550`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088679550)).
   `````

16. **Only this House**

   Old:

   `````text
   authorized by the Owner; `4` total reading sessions across both Houses):**
   `````

   New:

   `````text
   authorized by the Owner):**
   `````

17. **Only this House**

   Old:

   `````text
   confirmed registers DA-1845 and DE-1845 allow (e.g., *Aar*, *Thüre*)
   `````

   New:

   `````text
   the confirmed register DA-1845 allows (e.g., *Aar*)
   `````

18. **Preconditions as a numbered list: wave 1 by name (150/161), 166, the run authorization, and what is already met**

   Old:

   `````text
   - **Hard preconditions (PLAN §11.2–11.3):** **S2 opened** (`patterns/language/`, `patterns/tongues/`, plus `patterns/cultures/` if Culture links are bound), **Wave 1 Skill guidance** (Impresario and Propsmaster), `#354` (opened at `0b60169`), `#355` (opened at `e2fdd48`), **`#365` Opera Package**, and **`#387` loan revision check** (`#401`).
   `````

   New:

   `````text
   - **Preconditions:**
     1. **S2 opened:** `patterns/language/` and `patterns/tongues/`, and `patterns/cultures/` if a Persona uses a Culture.
     2. **Wave 1 Skill guidance opened** (items 150 and 161), both units: `playmaking/opera/skills/khai-impresario` (rehearsal `rehearsal/opera/khai-impresario-language`, registration `commission/opera-impresario-language`) and `playmaking/opera/skills/khai-propsmaster` (rehearsal `rehearsal/opera/khai-propsmaster-language`, registration `commission/opera-propsmaster-language`).
     3. **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention says so. If the Owner decides on another form, the front matter in Part 1 and §3 change. `kind` is added by the operator only if the kinds files exist by then.
     4. **The Owner's run authorization** for the writing and reading sessions of this House ([item 121](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8089780261)).
     5. Met: `#354` (`0b60169`), `#355` (`e2fdd48`), `#365` Opera Package (`f146965`), `#387` loan check (`479fc71`), `#413` relocation of *The Last Tölt* (#424, `862ca11`).
   `````

19. **Registration lines as in Tech Table's 159**

   Old:

   `````text
   - **Units & registrations (`2` units = `8` Owner approvals without Syncs):**
     - `unit: "houses/grimm"`, `rehearsal: "rehearsal/houses/grimm"`, `commission/houses-grimm`
     - `unit: "houses/andersen"`, `rehearsal: "rehearsal/houses/andersen"`, `commission/houses-andersen`
   `````

   New:

   `````text
   - **Registration (`1` unit = `4` Owner approvals without Syncs):** `delivery/commissions/houses-andersen.json` with `{"rehearsal":"rehearsal/houses/andersen","unit":"houses/andersen","issue":<issue>}`, on branch `commission/houses-andersen`.
   `````

20. **Only this House**

   Old:

   `````text
   ## 1. File trees & contracts
   `````

   New:

   `````text
   ## 1. File tree & contract
   `````

21. **Sourcebook: commission wording removed (125 v1.1)**

   Old:

   `````text
   No loan or authoring authorized by these sections.
   `````

22. **Sourcebook: commission wording removed (125 v1.1)**

   Old:

   `````text
   Publication remains undecided.
   `````

23. **Sourcebook: almanac entry (125 v1.1)**

   Old:

   `````text
   Scene Shop consulted edited almanac. 10 Aug record of Grimm and Rafn visit and Copenhagen literary/domestic context are dated observations; no determination of one versus two encounters or unrecorded exact exchanges.
   `````

   New:

   `````text
   Scene Shop consulted the edited almanac. The entry for 10 August 1844 records that Grimm and Rafn came to visit, and other entries show the literary and domestic circle in Copenhagen. These are dated observations. They do not show whether there were one or two meetings, or what was said.
   `````

24. **Sourcebook: letter to Edvard Collin (125 v1.1)**

   Old:

   `````text
   Language: da; Edition: undated SDU edited text 3288, letter140, bib4299, paragraph beginning Men det er ogsaa.
   Canonical source id: `url:https://andersen.sdu.dk/brevbase/brev.html?bid=3288`.
   Scene Shop inspected edited correspondence. Context-dependent language self-report is not a proficiency measure. Close relationship and respectful De can coexist; no universal familiar address.
   `````

   New:

   `````text
   Language: da; Edition: undated, SDU edited text 3288, letter 140.
   Canonical source id: `url:https://andersen.sdu.dk/brevbase/brev.html?bid=3288`.
   Scene Shop read the edited letter. What he says there about his own languages belongs to that occasion and does not measure his skill. The two men were close, and he still writes to him with the respectful form of address. The letter does not show a familiar form.
   `````

25. **New §7: the complete text of `house.md`, written as prose from the terms in §3**

   New:

   `````text
   (see §7)
   `````

26. **New §8 and §9: Origin and Restrictions 125 v1.1 and the publication metadata**

   New:

   `````text
   (see §8 and §9)
   `````

27. **New Part 1: the brief for the author. It restates the rules of v7 for the author, without issue numbers, readers or controls, and carries Scene Shop's packet 99 with the cut of 101**

   New:

   `````text
   (see Part 1)
   `````

