# Differences from item 130

Every change to Tech Table's 130a and 130b, in the order it was made. "Old" and "new" are the exact texts; long insertions are named by their section.

## grimm-play.md

1. **The brief now carries the Sourcebook text (Scene Shop 135)**

   Old:

   `````text
   You receive only this brief, the tale pages named below, and these four opened lens files only:
   `````

   New:

   `````text
   You receive only this brief (with the Sourcebook text at its end), the tale pages named below, and these four opened lens files only:
   `````

2. **Exact witness of the tale pages (Scene Shop 135)**

   Old:

   `````text
   1. **Tale pages supplied with this brief:** You receive the pages of **Grimm, *Die Erbsenprobe*, KHM 1843, vol. II, no. 182, pp. 433–435** alongside this brief
   `````

   New:

   `````text
   1. **Tale pages supplied with this brief:** You receive the pages of **Grimm, *Die Erbsenprobe*, KHM 1843, vol. II, no. 182, pp. 433–435** alongside this brief. The authority is the 1843 print (*Kinder und Hausmärchen*, Zweiter Band, fifth large edition, Göttingen), not a later edition or a text recognition of it. You receive them
   `````

3. **New last section: the Play's own Origin and Restrictions, 103 v2.1, word for word (Scene Shop 135)**

   New:

   `````text
   (see the end of Part 1)
   `````

4. **Says which Play is Unit A and which is Unit B, because each body now stands alone**

   New:

   `````text
   "This commission is for Unit A only."
   `````

5. **The Last Tölt has moved (#424), so exactly one gap is expected**

   Old:

   `````text
   **one `legacy-lore` gap** (after `#413` relocates *The Last Tölt*; `two` beforehand)
   `````

   New:

   `````text
   **one `legacy-lore` gap**
   `````

6. **The #413 precondition is met**

   Old:

   `````text
   **`#413` (*The Last Tölt* relocation) opened first** (any new file under `plays/` beforehand makes `#413`'s manifest stale);
   `````

   New:

   `````text
   `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`;
   `````

7. **The overlap script exists now (item 151)**

   Old:

   `````text
   **Note:** the O6 comparison script is **not yet commissioned or written** (Preview Panel offered to write it if the Impresario agrees).
   `````

   New:

   `````text
   Use the draft script [`overlap.mjs`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/f9d825f7c71621e4b46e96e4f427b19abf9bc473/overlap-check/overlap.mjs) (item 151, SHA-256 `4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e`): `node overlap.mjs --play plays/<grimm-play-slug> --source <text of the tale pages> --words 9`. Exit `0` means no shared run, `1` lists each run with its place, `2` is an error. Save the tale text outside the repository. Marked quotations are listed too; accept them by hand.
   `````

8. **Registration lines as in Tech Table's 159**

   Old:

   `````text
   - **Registration:** `unit: "plays/<grimm-play-slug>"`, `rehearsal: "rehearsal/plays/<grimm-play-slug>"`, `commission/<grimm-play-slug>`.
   `````

   New:

   `````text
   - **Registration:** `delivery/commissions/plays-<grimm-play-slug>.json` with `{"rehearsal":"rehearsal/plays/<grimm-play-slug>","unit":"plays/<grimm-play-slug>","issue":<issue>}`, on branch `commission/plays-<grimm-play-slug>`. The two Play slugs are placeholders: fill both in before registration, here and in the commands above.
   `````

9. **New last section: publication metadata, register 115 v1.5, key K43**

   New:

   `````text
   (see the end of Part 2)
   `````

10. **No `Uses` wording**

   Old:

   `````text
   at `patterns/grimm/` (`Uses (required)`). Write
   `````

   New:

   `````text
   at `patterns/grimm/`, which the Play cannot do without. Write
   `````

11. **No `Uses` wording**

   Old:

   `````text
   binds `patterns/grimm/` (`Uses (required)`) and all Play-local objects
   `````

   New:

   `````text
   names `patterns/grimm/` and all Play-local objects as its material
   `````

12. **Loan recorded in the front matter instead of a `Lender` line**

   Old:

   `````text
   - declare `- Lender: <house-slug>-house at <full-40-hex-sha>` in `Estate`;
     - link directly to `../../houses/<house>/personas/<persona>.md` (never via `house.md`);
   `````

   New:

   `````text
   - name the lender and one full Git revision in the front matter of `play.md`, `lenders: { <house-slug>-house: <full Git SHA> }`, and the file itself under `uses` (never `house.md`);
     - say in `Estate`, in a sentence, whose Persona it is and on what terms you use it;
   `````

13. **O10 search: names in paths do not count, otherwise every correct Play fails**

   Old:

   `````text
   plus `Grimm`/`Andersen` outside bibliographic lines in `sourcebook.md`)
   `````

   New:

   `````text
   plus `Grimm`/`Andersen` in the visible text, outside bibliographic lines in `sourcebook.md`; link targets and front matter do not count, because the path of the lens contains the name)
   `````

14. **Rules for the comparison text (Scene Shop 146)**

   Old:

   `````text
   Save the tale text outside the repository. Marked quotations are listed too; accept them by hand.
   `````

   New:

   `````text
   Save the tale text outside the repository: a clean transcription that keeps upper and lower case, without running titles and page numbers, with a note of the edition, the first and last words and its SHA-256. Compare the finished Play with the other finished Play in the same way, on the operator's side only. Marked quotations are listed too; accept them by hand.
   `````

15. **166 is a precondition**

   Old:

   `````text
   - **Hard preconditions:**
   `````

   New:

   `````text
   - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
   - **Hard preconditions:**
   `````

16. **New section "How the files are written": the Owner's prose rule, the link rule, titles in another language, and the relations in the front matter (166)**

   Old:

   `````text
   ### Requirements
   `````

   New:

   `````text
   ### How the files are written
   
   The chapters are prose. They read like something a person wrote for a company of actors, never like a specification.
   
   - Write no labels, pointer lines or lists of files in the chapters. Technical relations go into the front matter.
   - `Taxonomy` and `Owner` are whole se … (1669 characters)
   `````

## andersen-play.md

1. **The brief now carries the Sourcebook text (Scene Shop 135)**

   Old:

   `````text
   You receive only this brief, the tale pages named below, and these four opened lens files only:
   `````

   New:

   `````text
   You receive only this brief (with the Sourcebook text at its end), the tale pages named below, and these four opened lens files only:
   `````

2. **Exact witness of the tale pages (Scene Shop 135)**

   Old:

   `````text
   1. **Tale pages supplied with this brief:** You receive the pages of **Andersen, *Prindsessen paa Ærten*, *Eventyr, fortalte for Børn*, Første Hefte, Kjøbenhavn 1835, pp. 42–44** alongside this brief
   `````

   New:

   `````text
   1. **Tale pages supplied with this brief:** You receive the pages of **Andersen, *Prindsessen paa Ærten*, *Eventyr, fortalte for Børn*, Første Hefte, Kjøbenhavn 1835, pp. 42–44** alongside this brief. The witness is the Royal Danish Library copy 130014824392: the original booklet of 1835, bound in a collective volume of 1837. Title leaf PDF p. 16; printed pp. 42–44 are PDF pp. 59–61. The date is 1835, not the date of the collective volume, and no later edition replaces the print. You receive them
   `````

3. **New last section: the Play's own Origin and Restrictions, 103 v2.1, word for word (Scene Shop 135)**

   New:

   `````text
   (see the end of Part 1)
   `````

4. **Says which Play is Unit A and which is Unit B, because each body now stands alone**

   New:

   `````text
   "This commission is for Unit B only."
   `````

5. **The Last Tölt has moved (#424), so exactly one gap is expected**

   Old:

   `````text
   **one `legacy-lore` gap** (after `#413` relocates *The Last Tölt*; `two` beforehand)
   `````

   New:

   `````text
   **one `legacy-lore` gap**
   `````

6. **The #413 precondition is met**

   Old:

   `````text
   **`#413` (*The Last Tölt* relocation) opened first** (any new file under `plays/` beforehand makes `#413`'s manifest stale);
   `````

   New:

   `````text
   `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`;
   `````

7. **The overlap script exists now (item 151)**

   Old:

   `````text
   **Note:** the O6 comparison script is **not yet commissioned or written** (Preview Panel offered to write it if the Impresario agrees).
   `````

   New:

   `````text
   Use the draft script [`overlap.mjs`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/f9d825f7c71621e4b46e96e4f427b19abf9bc473/overlap-check/overlap.mjs) (item 151, SHA-256 `4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e`): `node overlap.mjs --play plays/<andersen-play-slug> --source <text of the tale pages> --words 9`. Exit `0` means no shared run, `1` lists each run with its place, `2` is an error. Save the tale text outside the repository. Marked quotations are listed too; accept them by hand.
   `````

8. **Registration lines as in Tech Table's 159**

   Old:

   `````text
   - **Registration:** `unit: "plays/<andersen-play-slug>"`, `rehearsal: "rehearsal/plays/<andersen-play-slug>"`, `commission/<andersen-play-slug>`.
   `````

   New:

   `````text
   - **Registration:** `delivery/commissions/plays-<andersen-play-slug>.json` with `{"rehearsal":"rehearsal/plays/<andersen-play-slug>","unit":"plays/<andersen-play-slug>","issue":<issue>}`, on branch `commission/plays-<andersen-play-slug>`. The two Play slugs are placeholders: fill both in before registration, here and in the commands above.
   `````

9. **New last section: publication metadata, register 115 v1.5, key A35**

   New:

   `````text
   (see the end of Part 2)
   `````

10. **No `Uses` wording**

   Old:

   `````text
   at `patterns/andersen/` (`Uses (required)`). Write
   `````

   New:

   `````text
   at `patterns/andersen/`, which the Play cannot do without. Write
   `````

11. **No `Uses` wording**

   Old:

   `````text
   binds `patterns/andersen/` (`Uses (required)`) and all Play-local objects
   `````

   New:

   `````text
   names `patterns/andersen/` and all Play-local objects as its material
   `````

12. **Loan recorded in the front matter instead of a `Lender` line**

   Old:

   `````text
   - declare `- Lender: <house-slug>-house at <full-40-hex-sha>` in `Estate`;
     - link directly to `../../houses/<house>/personas/<persona>.md` (never via `house.md`);
   `````

   New:

   `````text
   - name the lender and one full Git revision in the front matter of `play.md`, `lenders: { <house-slug>-house: <full Git SHA> }`, and the file itself under `uses` (never `house.md`);
     - say in `Estate`, in a sentence, whose Persona it is and on what terms you use it;
   `````

13. **O10 search: names in paths do not count, otherwise every correct Play fails**

   Old:

   `````text
   plus `Grimm`/`Andersen` outside bibliographic lines in `sourcebook.md`)
   `````

   New:

   `````text
   plus `Grimm`/`Andersen` in the visible text, outside bibliographic lines in `sourcebook.md`; link targets and front matter do not count, because the path of the lens contains the name)
   `````

14. **Rules for the comparison text (Scene Shop 146)**

   Old:

   `````text
   Save the tale text outside the repository. Marked quotations are listed too; accept them by hand.
   `````

   New:

   `````text
   Save the tale text outside the repository: a clean transcription that keeps upper and lower case, without running titles and page numbers, with a note of the edition, the first and last words and its SHA-256. Compare the finished Play with the other finished Play in the same way, on the operator's side only. Marked quotations are listed too; accept them by hand.
   `````

15. **166 is a precondition**

   Old:

   `````text
   - **Hard preconditions:**
   `````

   New:

   `````text
   - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
   - **Hard preconditions:**
   `````

16. **New section "How the files are written": the Owner's prose rule, the link rule, titles in another language, and the relations in the front matter (166)**

   Old:

   `````text
   ### Requirements
   `````

   New:

   `````text
   ### How the files are written
   
   The chapters are prose. They read like something a person wrote for a company of actors, never like a specification.
   
   - Write no labels, pointer lines or lists of files in the chapters. Technical relations go into the front matter.
   - `Taxonomy` and `Owner` are whole se … (1684 characters)
   `````

## meeting-play.md

1. **Who writes which Sourcebook section (Scene Shop 135: the operator pastes Origin and Restrictions)**

   Old:

   `````text
   Carries the **primary historical warrant and invention boundary** (`Line of Work`, `Origin` with canonical English `Language:`/`Edition:` keys and inspection depth only, `Restrictions`, `Encoding`).
   `````

   New:

   `````text
   Carries the **primary historical warrant and invention boundary** in four sections: `Line of Work`, `Origin`, `Restrictions`, `Encoding`. You write `Line of Work` and `Encoding`. Under `Origin` and `Restrictions` write only the line `Der Operator setzt diesen Abschnitt ein.`; the operator inserts the confirmed text.
   `````

2. **Author instruction moved here from the Restrictions, word for word (126 v1.1)**

   Old:

   `````text
   *(Quoted lines count; the Owner decides.)*
   `````

   New:

   `````text
   *(Quoted lines count; the Owner decides.)*
   
   ### Authoring instruction (German)
   
   Here `[F]` means the same as grade `A` in the packet below.
   
   Der Playwright entwickelt ein selbständig spielbares ursprüngliches Play, mit eigener Frage, Druck, Wahl und Konsequenzen; historische Befunde liefern Grenzen, nicht ein gewünschtes Ergebnis. In `play.md` und den tatsächlich gebrauchten Place/Piece/Plot/Pitch/Persona-Dateien liegen die spielbaren Bedingungen. Jede neu gewählte konkrete Raum- oder Gegenstandsbedingung, zusätzliche Rolle, Geste, Handlung, Aussage, Reaktion, Zugangsvorschrift oder Sprachenwechsel ist erfunden, nicht durch bloßes Schweigen der Quelle belegt. Encoding benennt die tatsächlich verwendete Quelle und Zielstelle, unterscheidet [F] Quellenbeleg, [I] Interpretation und künstlerische Erfindung und bewahrt [O] ungeklärte Fragen.
   `````

3. **M6: language of the Schumann letter (137)**

   Old:

   `````text
   Andersen to Robert Schumann 29 Jul 1844 SDU 3319; to Lina von Eisendecher 28 Nov 1845 SDU 16994;
   `````

   New:

   `````text
   Andersen to Robert Schumann 29 Jul 1844 SDU 3319 (selected German passage; record catalogued da/de); to Lina von Eisendecher 28 Nov 1845 SDU 16994;
   `````

4. **M9: punctuation of the edition title (137)**

   Old:

   `````text
   fünfte stark vermehrte und verbesserte Auflage, Göttingen
   `````

   New:

   `````text
   Fünfte, stark vermehrte und verbesserte Auflage. Göttingen
   `````

5. **M10: exact place of the 1839 letter (137)**

   Old:

   `````text
   Jacob Grimm, German correspondence, 1839, Briefe der Brüder Grimm
   `````

   New:

   `````text
   Jacob Grimm, German correspondence, 3 Oct 1839, letter 6, printed p.166, Briefe der Brüder Grimm
   `````

6. **M10: Schumann language, date and edition of SDU 16904 (137)**

   Old:

   `````text
   Andersen SDU 3319, 16904, 16994, de;
   `````

   New:

   `````text
   Andersen SDU 3319 (selected German passage; record catalogued da/de), 16904 (15 Aug 1844) and 16994 (both in the Andersen and Eisendecher correspondence, one edition), de;
   `````

7. **M10: society title is only a catalogue variant (137)**

   Old:

   `````text
   1837 Leitfaden catalogue, item 52218, exact historical antiquarian society title, de catalogue only.
   `````

   New:

   `````text
   1837 Leitfaden catalogue, item 52218, a catalogue variant of the historical antiquarian society title, de catalogue only; the wording on the original title leaf is O.
   `````

8. **M11: where gieng stands (137)**

   Old:

   `````text
   individually witnessed in M9/M10 and correspondence.
   `````

   New:

   `````text
   individually witnessed in M9/M10 and correspondence; `gieng` stands in M9, vol. II, p.125, not in no.182, where p.433 prints `ging`.
   `````

9. **M-L2: exact pronoun forms (137)**

   Old:

   `````text
   Respectful *Sie/Ihnen/Ihr(e)* M10/M11; *du/dich/dir* as system, not attested anchor vocatives.
   `````

   New:

   `````text
   Respectful address in exact written forms: *Sie, Ihnen, Ihrer, Ihre* in the Humboldt letter (M10) and *Ihr* in the Zeise letter (M10); *du, dich, dir* in M9, vol. II, p.93, as system only, not attested anchor vocatives.
   `````

10. **The German terminology list T01 to T46 is cut (Scene Shop 135, Preview Panel 134)**

   Old:

   `````text
   #### GERMAN TERMINOLOGY — C choices unless A expressly stated; each locator key above supplies the evidence (no compulsory dialogue list)
   
   - T01 [A] Kinder und Hausmärchen (1843 title leaf M9); T02 [C] Märchen, für Kinder erzählt (1835 title M9), first collection. T03 [C] Neue Märchen (Danish title  … (3357 characters)
   `````

11. **Names the section, because the author now writes only two of the four**

   Old:

   `````text
   must be explicitly marked as such in `plays/meeting-1845/sourcebook.md`
   `````

   New:

   `````text
   must be explicitly marked as such in the `Encoding` of `plays/meeting-1845/sourcebook.md`
   `````

12. **The Last Tölt has moved (#424), so exactly one gap is expected**

   Old:

   `````text
   **one `legacy-lore` gap** (after `#413` relocates *The Last Tölt*; `two` beforehand)
   `````

   New:

   `````text
   **one `legacy-lore` gap**
   `````

13. **The #413 precondition is met**

   Old:

   `````text
   **`#413` (*The Last Tölt* relocation) opened first** (any new file under `plays/` beforehand makes `#413`'s manifest stale);
   `````

   New:

   `````text
   `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`;
   `````

14. **Registration line as in Tech Table's 159**

   Old:

   `````text
   - **Registration:** `unit: "plays/meeting-1845"`, `rehearsal: "rehearsal/plays/meeting-1845"`, `commission/plays-meeting-1845`.
   `````

   New:

   `````text
   - **Registration:** `delivery/commissions/plays-meeting-1845.json` with `{"rehearsal":"rehearsal/plays/meeting-1845","unit":"plays/meeting-1845","issue":<issue>}`, on branch `commission/plays-meeting-1845`.
   `````

15. **Names the source of the packet corrections**

   Old:

   `````text
   - Earlier/later reading titles remain
   `````

   New:

   `````text
   - Corrections to the packet: `#242#issuecomment-8090064086` (137). The cut terminology list stays with the later Meeting Production.
   - Earlier/later reading titles remain
   `````

16. **New sections: Origin and Restrictions (126 v1.1) and publication metadata (115 v1.5)**

   New:

   `````text
   (see the end of Part 2)
   `````

17. **Loans recorded in the front matter instead of `Lender` lines**

   Old:

   `````text
   Entry point with `Estate` (declaring House loans with `- Lender: grimm-house at <full-40-hex-sha>` and `- Lender: andersen-house at <full-40-hex-sha>`, linking directly to each borrowed Persona file — never via `house.md`; `Source: [The Meeting Sourcebook](sourcebook.md#origin)`)
   `````

   New:

   `````text
   Entry point with `Estate` (says in sentences whose Personas are borrowed and on what terms; the front matter names both lenders and the three files, never `house.md`; `Source: [The Meeting Sourcebook](sourcebook.md#origin)`)
   `````

18. **The same, in the loan contract**

   Old:

   `````text
   - Declare both House lenders in `Estate` using the exact recognized keys **`- Lender: grimm-house at <full-40-hex-sha>`** and **`- Lender: andersen-house at <full-40-hex-sha>`**, and link directly to the three files above (never via `house.md`).
   `````

   New:

   `````text
   - Name both lenders in the front matter of `play.md` with the exact keys **`grimm-house`** and **`andersen-house`**, each with one full Git revision, and the three files above under `uses` (never `house.md`).
   `````

19. **One note in Origin as whole sentences: as a list of words the language check took it for Danish (DETECT_MISMATCH), and the acceptance allows none**

   Old:

   `````text
   [F] Scene Shop: druckbasierter Text von Jacob; vorbereitete dänische Leistung, keine sichere spontane Dialogfähigkeit, verifizierter Eigendraft oder Äußerung am 27.12.
   `````

   New:

   `````text
   [F] Scene Shop: Der Text von Jacob Grimm liegt gedruckt vor. Er zeigt eine vorbereitete Leistung auf Dänisch. Er belegt weder eine sichere Fähigkeit zum freien Gespräch noch einen geprüften eigenen Entwurf noch eine Äußerung am 27.12.
   `````

20. **166 is a precondition**

   Old:

   `````text
   ### Dependencies (hard vs sequence vs non-blocker)
   `````

   New:

   `````text
   ### Dependencies (hard vs sequence vs non-blocker)
   
   - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
   `````

21. **New section "How the files are written": the Owner's prose rule, the link rule, titles in another language, and the relations in the front matter (166)**

   Old:

   `````text
   ### Requirements
   `````

   New:

   `````text
   ### How the files are written
   
   The chapters are prose. They read like something a person wrote for a company of actors, never like a specification.
   
   - Write no labels, pointer lines or lists of files in the chapters. Technical relations go into the front matter.
   - `Taxonomy` and `Owner` are whole se … (1800 characters)
   `````

