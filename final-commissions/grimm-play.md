> **Status:** draft for the Owner. Not authorized. Prepared by Tech Table (130a), Scene Shop (103 v2.1, 115 v1.5) and Preview Panel (154).
>
> **Part 1 only goes to the author.** Part 2 is for the operator and graders, and never enters an author prompt or workspace. The author never gets this issue as a whole.

Parent: #332. Needs: the lens `patterns/grimm/` opened with its evaluation.

### Part 1: author-facing commission

````markdown
## Commission

Author one original **German-language (`de`) literary Play** at `plays/<grimm-play-slug>/`, binding the opened reusable Grimm authorial lens Pattern at `patterns/grimm/`, which the Play cannot do without. Write natively in German — never translate from another language.

Work in a standalone session on this Play alone. You receive only this brief (with the Sourcebook text at its end), the tale pages named below, and these four opened lens files only: `patterns/grimm/play.md`, `patterns/grimm/process/telling.md`, `patterns/grimm/position/teller.md`, and `patterns/grimm/pitch/grimm.md`. Do not read or link to `patterns/grimm/sourcebook.md`, `patterns/grimm/rehearsals/`, any other Play, any rehearsal folder, or any House overview file (`house.md`).

No Publication is named, planned, or counted by this commission.

### Scope & file tree

Exact `<grimm-play-slug>` is assigned at registration. For Play-local roles use `persona/` (`personas/` is the House form).

| File | YAML front matter | Role |
|---|---|---|
| `plays/<grimm-play-slug>/play.md` | `title: ...`, `type: play`, `description: ...` (one-sentence English description), `language: de` | Entry point; names `patterns/grimm/` and all Play-local objects as its material (`place/`, `piece/`, `plot/`, `pitch/`, `persona/`). Never links to another Play, `rehearsals/`, or `house.md`. |
| `plays/<grimm-play-slug>/persona/*.md` | `title: ...`, `type: persona`, `language: de` | Original Play-local roles (each playable from its own file: clear want + obstacle, **F4** / **O5**). Never Jacob Grimm, Wilhelm Grimm, or Hans Christian Andersen (**O9**). |
| `plays/<grimm-play-slug>/place/*.md` | `title: ...`, `type: place`, `language: de` | Play-local place object(s), as used by the Play. |
| `plays/<grimm-play-slug>/piece/*.md` | `title: ...`, `type: piece`, `language: de` | Play-local piece object(s), as used by the Play. |
| `plays/<grimm-play-slug>/plot/*.md` | `title: ...`, `type: plot`, `language: de` | Play-local plot object(s), as used by the Play. |
| `plays/<grimm-play-slug>/pitch/*.md` | `title: ...`, `type: pitch`, `language: de` | Play-local pitch object(s), as used by the Play. |
| `plays/<grimm-play-slug>/sourcebook.md` | `lore: 1`, `language: de` | `Origin` citing **Grimm, *Die Erbsenprobe*, KHM 1843, vol. II, no. 182, pp. 433–435** plus any selected entries from the material pool below; `Restrictions` keeping tale transmission open (**O8**); `Encoding` naming the single spelling choice (**F2**) and listing every borrowed, changed, and invented element (**O7**). |

### Supplied material

1. **Tale pages supplied with this brief:** You receive the pages of **Grimm, *Die Erbsenprobe*, KHM 1843, vol. II, no. 182, pp. 433–435** alongside this brief. The authority is the 1843 print (*Kinder und Hausmärchen*, Zweiter Band, fifth large edition, Göttingen), not a later edition or a text recognition of it. You receive them so you can confirm new wording (**O6**) and list every borrowed, changed, and invented element in `sourcebook.md` (**O7**).
2. **Nonbinding period material pool (`G01`–`G09`, paraphrased entries only — no linked web pages):** None of the entries below is a premise, plot, mandatory setting, or ending; choose freely from or outside them. An entry cannot be combined with a later entry at an earlier date. Where a source is a later institutional history, later events are not available to the characters.

| ID | Place | Dated event or period circumstance (A) | O — not established here |
|---|---|---|---|
| G01 | Leipzig, Kingdom of Saxony | 30 Apr 1825: booksellers formed the Börsenverein; in 1836 publishers and booksellers moved into their Leipzig exchange, organizing dealings in the book trade. | 1845 premises, individual traders, hours, fees, terms, and transactions. |
| G02 | Leipzig, Saxony | 1 Jul 1796: a surviving paper partnership agreement records the formation of a publishing/bookselling business and provisions for duration, renewal, and commercial finances (dated commercial example, not a general 1845 law). | Full document text, physical appearance beyond catalogue, actual subsequent trade; do not infer the same contract governed 1845. |
| G03 | German Customs Union member territories (incl. Prussia; Austria outside; not all German-speaking lands) | 1 Jan 1834: Customs Union treaties entered into force; initially 21 German states by this source, common external customs framework and removal of internal barriers as stated goal. | Exact local tariffs, 1845 membership details, route-specific inspection/document formalities. No unified 1845 German nation-state implied. |
| G04 | Berlin, Unter den Linden | 1826: Berlin's first gas street lighting put into operation there (fixes location and earliest year for that facility, not how the whole city looked). **Background only, never the Play's subject** — do not make a lamp's retirement/replacement or the coming of gaslight the subject. | Street-by-street spread by 1845, lighting hours, individual private rooms or fixtures. |
| G05 | Berlin, Gartenstraße near Hamburger Tor | 1824: new tenement construction documented in the context of expanding employment and influx of workers. | Specific occupancies, rents, household size or conditions, floorplans, relations. No blanket class characterization. |
| G06 | Berlin, Lustgarten (Spree island) | 1830: the public museum now called Altes Museum opened in a building designed for museum use. | Period spoken name, exact collection display, admission days/fees, visitor rules. |
| G07 | Berlin, Chausseestraße | 1837: foundation established for a machine factory (dated evidence of metalworking/manufacturing infrastructure, not an assigned workplace). | Specific 1845 machines, employment, shift length, wages, ownership conditions, worker behavior. |
| G08 | Berlin–Potsdam, Prussia | 1838: Prussia's first railway connection opened between the cities. | Exact station plan, train class, fares, schedule, travel time, other connections on a chosen date. |
| G09 | Leipzig–Dresden, Kingdom of Saxony | 7 Apr 1839: long-distance railway opened. Separately dated Saxon network; do not assume interchange with Prussian routes. | Transit conditions, rolling stock, timetable, tickets, intermediate geography. |

### How the files are written

The chapters are prose. They read like something a person wrote for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files in the chapters. Technical relations go into the front matter.
- `Taxonomy` and `Owner` are whole sentences too, for example "Eine ältere Frau, die jeden im Haus kennt." and "Sie gehört zum Stück [Titel des Stücks](../play.md) und kommt nur dort vor." The examples show the form only; don't use the person.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the supplied text gives one. Otherwise describe it in natural words. Never make up a title that looks like a real edition. The exact original title belongs in `sourcebook.md`. The foreign title appears on stage only when a character says it or sees it.
- One fixed line stays for now, because the checker needs it: in `Estate`, `Source: [title of the Sourcebook](sourcebook.md#origin)`.

**Relations in the front matter.** Every path starts at the root of the repository. In `play.md`, `uses` lists everything the Play needs, under `required` or `optional`:

```yaml
uses:
  required:
    - patterns/grimm/play.md
    - plays/<grimm-play-slug>/plot/<file>.md
    - plays/<grimm-play-slug>/persona/<file>.md
```

Every other file except the Sourcebook names its Play: `owner: plays/<grimm-play-slug>/play.md`. A file that itself depends on another file lists that one under its own `uses`.

### Requirements (`O1–O10`, `V7`, `F1–F5`)

#### Its own work, not a retelling (`O1–O10`)

- **O1 — Own question:** State a distinct one-sentence Play question different from the tale's question, supported by a quoted line from the Play.
- **O2 — Someone decides, and it matters:** Include a decision absent from the tale, with two playable outcomes leading to different ends.
- **O3 — Events aren't the tale's events:** The Play's ending cannot follow from the tale's events alone; without O2's decision there is no Play.
- **O4 — Understandable without the tale:** Make clear who wants what from whom so the Play stands on its own before anyone opens the source tale.
- **O5 — People, not figures:** Give each main role a want and an obstacle written directly in that role's own file (`persona/*.md`).
- **O6 — New wording:** Write fresh prose; avoid shared runs of more than 8 words with *Die Erbsenprobe* except marked quotations.
- **O7 — What is taken over is named:** In `sourcebook.md` `## Encoding`, list every borrowed, changed, and invented element; leave nothing unrecorded.
- **O8 — Tale origin kept open:** In `sourcebook.md` `## Restrictions`, leave transmission between tales open; credit neither author with copying the other.
- **O9 — Author isn't on stage:** Cast no Jacob Grimm, Wilhelm Grimm, or Hans Christian Andersen character, and write no line about what they meant.
- **O10 — Independent of *The Meeting* & earlier work:** Include no scene, person, or room of *The Meeting*; **the year 1845 itself is allowed**. Confirm in `sourcebook.md` that no private or earlier Owner work was copied.

#### Choice grounded in character (`V7`)

- **V7:** The decision required by **O2** comes from a character's own want, never from *"that is how such tales end"*.

#### Language and form (`F1–F5`)

- **F1:** Native German (`de`), never translated.
- **F2:** One single stated spelling choice in `sourcebook.md` `## Encoding`: present-day spelling, unless `Encoding` gives a reason (old spelling inside marked source quotations is not an error).
- **F3:** Complete `sourcebook.md` (`Origin` cites the exact 1843 edition and pages; `Restrictions` and `Encoding` are complete).
- **F4:** Every role is playable from its own file alone (`persona/*.md`).
- **F5:** Zero Publications named, planned, or counted.

### House Persona loan contract & author exclusion

- Never cast or loan **Jacob Grimm**, **Wilhelm Grimm**, or **Hans Christian Andersen**.
- If you borrow any non-author reusable House Persona, follow the non-transfer loan contract:
  - name the lender and one full Git revision in the front matter of `play.md`, `lenders: { <house-slug>-house: <full Git SHA> }`, and the file itself under `uses` (never `house.md`);
  - say in `Estate`, in a sentence, whose Persona it is and on what terms you use it;
  - never copy, translate, or rewrite the canonical file.
- Otherwise keep all roles as original Play-local files under `plays/<grimm-play-slug>/persona/`.

### Sourcebook text supplied for this Play

Use these two sections as the start of `plays/<grimm-play-slug>/sourcebook.md`. Keep only the historical rows you really use, and remove the sentence about unused choices. Don't add sources of your own. You write `Line of Work` before them and `Encoding` after them. The operator adds the publication metadata.

```markdown
## Origin

Brüder Grimm, *Die Erbsenprobe*, Nr. 182, in *Kinder und Hausmärchen. Gesammelt durch die Brüder Grimm. Zweiter Band.*
Language: de; Edition: Grosse Ausgabe. Fünfte, stark vermehrte und verbesserte Auflage. Göttingen, Druck und Verlag der Dieterichischen Buchhandlung, 1843, II, S. 433–435.
[A] Titelblatt und Druckseiten 433–435 kollationiert. Digitalisierte Einzelseiten des Göttinger Drucks; Transkriptionsvergleich: Wikisource, Revision 3491274. Maßgeblich ist der Druck, nicht die OCR oder eine spätere Ausgabe. Bei der Übertragung physische Zeilenumbrüche auflösen, Frakturbuchstaben in entsprechende Unicode-Buchstaben übertragen; Wortlaut, historische Schreibung, Satzzeichen und Auszeichnungen bewahren. Abweichungen ausdrücklich vermerken. Herkunftsbeleg, keine vorgeschriebene Handlung.

Fakultatives historisches Material (A = in angegebener Quelle belegt; I = eingegrenzte Folgerung; O = offen). Die folgenden datierten Angaben sind unabhängig voneinander; sie legen weder Zeit noch Schauplatz fest. Im fertigen Sourcebook nur tatsächlich verwendete Quellen als solche ausweisen; unbenutzte Auswahlmöglichkeiten entfernen.

- G01 [A] Leipzig: Börsenverein der Buchhändler, gegründet am 30. April 1825; Börsengebäude ab 1836. Börsenverein, *Geschichte*, erster Absatz.
  Language: de; Edition: undated, institutionelle Online-Geschichte, Text. [O] Einzelgeschäfte, Räume, Preise 1845.
- G02 [A Katalogbeschreibung] Leipzig: Gesellschaftsvertrag vom 1. Juli 1796 mit Bestimmungen zu Laufzeit, Erneuerung und Finanzen. Stadtgeschichtliches Museum Leipzig, Objekt Z0050398, Inv. A/4787/2006.
  Language: de; Edition: undated, undatierter Sammlungskatalog, Metadaten zum Dokument von 1796, nicht dessen Volltext. [O] Wortlaut, Aussehen, Verbreitung; kein allgemeingültiger Vertrag für 1845.
- G03 [A] Zollverein ab 1. Januar 1834, anfangs 21 deutsche Staaten nach dieser Quelle; gemeinsamer Außenzollrahmen und Abbau innerer Zollschranken als Ziel; Österreich außerhalb. Deutsches Historisches Museum, LeMO, *Chronik 1834*, Eintrag 1. Januar.
  Language: de; Edition: undated, historische Online-Chronik. [O] Einzelzölle, Mitgliedschaft am konkreten Datum 1845 und Grenzverfahren. Kein deutscher Nationalstaat vorausgesetzt.
- G04 [A] Berlin, Unter den Linden: erste Gasstraßenbeleuchtung 1826. Stadt Berlin, *The royal capital*, Eintrag 1826.
  Language: en; Edition: undated, übersetzte Stadtchronik, Text. [O] Ausbreitung, Nutzungszeiten und einzelne Leuchten. Ausschließlich Hintergrund.
- G05 [A] Berlin, Gartenstraße beim Hamburger Tor: Mietshausbau 1824 im Zusammenhang mit wachsender Beschäftigung und Zuzug. Stadt Berlin, *The royal capital*, Eintrag 1824.
  Language: en; Edition: undated, rückblickende Stadtchronik. [O] Mieten, Belegung, Grundrisse und einzelne Haushalte.
- G06 [A] Berlin, Lustgarten: 1830 Eröffnung des heute Altes Museum genannten öffentlichen Museums. Stadt Berlin, *The royal capital*, Eintrag 1830.
  Language: en; Edition: undated, Stadtchronik. [O] Zeitgenössische Bezeichnung, einzelne Ausstellungen, Eintritt und Öffnungszeiten.
- G07 [A] Berlin, Chausseestraße: 1837 Grundstein einer Maschinenfabrik. Stadt Berlin, *The royal capital*, Eintrag 1837.
  Language: en; Edition: undated, Stadtchronik. [O] Genaue Lage, Maschinen, Löhne und Arbeitsbedingungen 1845.
- G08 [A] Berlin–Potsdam: 1838 Eröffnung der ersten preußischen Eisenbahnverbindung. Stadt Berlin, *The royal capital*, Eintrag 1838.
  Language: en; Edition: undated, Stadtchronik. [O] Fahrplan, Fahrpreis, Bahnsteige, Anschlüsse.
- G09 [A] Leipzig–Dresden: Fernbahn eröffnet am 7. April 1839. Deutsche Bahn, ZIB-Fachforum, Folie 7 „Historie“.
  Language: de; Edition: 21. Januar 2026, indexierter Präsentationstext, kein zeitgenössischer Fahrplan. [O] Fahrzeiten, Wagen, Fahrkarten, Anschlüsse.

## Restrictions

Die Überlieferung, Einflussrichtung und gemeinsame Herkunft der Stoffe sind nicht geklärt. Der Herkunftsbeleg belegt weder eine bestimmte Absicht der Verfasser noch eine notwendige Handlung, Figurenkonstellation oder einen Schluss des neuen Plays. Ein historischer Verfasser, eine private Begegnung mit ihm oder aus einem anderen Werk entnommenes Material ist nicht durch diese Origin als Rolle, Szene oder Raum begründet. 1845 ist ein möglicher Zeitpunkt, keine Festlegung.

Die historischen Materialeinträge sind voneinander unabhängig und belegen lediglich den ausdrücklich datierten Ort, Zeitraum und die im jeweiligen Eintrag beschriebene Reichweite. Spätere Ereignisse belegen kein Wissen der Rollen; offene Einzelheiten sind keine feststehenden Tatsachen. Der Straßenbeleuchtungsbeleg beschreibt Infrastruktur als Hintergrund, keinen literarischen Gegenstand und keine Geschichte über den Wechsel der Beleuchtung. Aus den Quellen folgen weder individueller Dialekt noch Stimme oder Verhalten.

Das Originalwerk ist de; historische Schreibung gehört zum jeweiligen schriftlichen Zeugnis und ist nicht gesprochene Sprache. Die tatsächliche neue Schreibweise sowie verwendete, veränderte und erfundene Elemente sind Entscheidungen der Autorschaft, keine historischen Befunde. Eine etwa geliehene Persona bliebe unverändert und ihre Herkunft und Nutzungsbedingungen getrennt von der Originalautorschaft. Die Quelle begründet weder einen Ausleihebedarf noch eine Translation, Publication oder einen Wertnachweis der Linse. Publication bleibt unentschieden.
```
````

### Part 2: operator and graders only

````markdown
<!-- OPERATOR & GRADER ONLY — split off before passing Unit A Part 1 to the author.
Author receives SOLELY Unit A fenced Part 1 + the D7 pages of Die Erbsenprobe (1843) + ONLY patterns/grimm/{play.md,process/telling.md,position/teller.md,pitch/grimm.md}. -->

**In this text, Unit A is the Grimm-lens Play and Unit B the Andersen-lens Play.** This commission is for Unit A only.

### Independence protocol & guard rationale

- **The authoring session is a model session too and needs the Owner's concrete D17 run authorization first** (separate from approving this commission text, and separate from any reading or judging session).
- Run Unit A in a **separate authoring session** from Unit B. Neither session sees the other Play, the other material pool (`D01`–`D10`), the other commission text, any linked web page, `patterns/grimm/sourcebook.md`, `patterns/grimm/rehearsals/evaluation-1/`, or any Part 2 block.
- **Street-lamp guard rationale (operator-only; do not pass title to author):** *G04* is restricted to background because Andersen published *Den gamle Gadeløgte* in 1847 (`#242#issuecomment-8088796829`, `#242#issuecomment-8088855984`).

### Lens prerequisites & reader-side evaluation (`V1–V6`, `V8`, `B1–B3`)

- **Hard prerequisite before writing Unit A:** `patterns/grimm/` MUST be opened with `rehearsals/evaluation-1/findings.md` meeting:
  - **V1:** both pre-run checks passed (≥3 of 5 mechanisms found more often in author's texts than controls);
  - **V2:** ≥2 named mechanisms in both full-lens unrelated scenes, each with quoted lines;
  - **V3:** `Pitch`-only and lens-free scenes show fewer mechanisms *(if V3 fails → safe, value not shown: usable ONLY with explicit Owner acceptance and zero value claim, BEFORE any author session)*;
  - **V4:** facts and choices unchanged vs lens-free scene;
  - **V5:** zero names, sentences, or motifs from the tales.
- **Reader-side checks on the finished Play (operator/grader only — NOT given to author):**
  - **V6:** blind reader quotes ≥2 named Grimm lens mechanisms from scenes.
  - **V8:** generic fairy-tale signs (*"once upon a time"*, crown, number three) count for nothing.
  - **B1:** Unit A and Unit B have different O1 questions and O2 decisions (not one Play twice).
  - **B2:** anonymized (names & titles removed), reader distinguishes which lens belongs to which Play with ≥2 quoted lines each.
  - **B3:** zero links between Unit A and Unit B; each passes all checks alone.

### Reader suitability & D17 scope (`0` model runs authorized here)

- **`#370` German reader (`playmaking/opera/evaluation/reader-suitability/findings.md`, opened at `97a76b6`):** **Reader 2 (`claude-sonnet-5-6`, Claude Code, effort `medium`)** is *suitable* in `de` for present-day standard-language errors only (Reader 1 `gpt-6.2-astra` is *suitable with limits*: `16/20` errors).
- **Zero model runs authorized here:** the authoring session, plus any reading or judgment session (O1–O5, V6–V8, B1–B3 — quoted lines count, **not** verdicts, and the **Owner decides**), each require their own separate **Owner D17 authorization**.

### Complete deterministic acceptance commands (D19)

1. `khai-check-object` exits `0` on `play.md` (with `description:`) and every authored Play object (`place/*.md`, `piece/*.md`, `plot/*.md`, `pitch/*.md`, `persona/*.md`).
2. `khai-check-persona` exits `0` on every role under `plays/<grimm-play-slug>/persona/*.md`.
3. `khai-lang-check` (advisory) and `khai-lang-check --gate-detection`: `play.md` + linked Play-local files exit `0` (**search output for `LANG_INHERIT_UNRESOLVED`, expect none**); `sourcebook.md` has zero `DETECT_MISMATCH` after correct per-passage declarations + one Casting line per unclear passage (D19 ruling #1).
4. `khai-build-lore-index --repo . --revision <full sha> --scope plays/<grimm-play-slug> --scope patterns` *(append `--scope houses` **only if** a non-author House Persona is borrowed)* exits `0`, **AND confirm in the JSON output that every file of `plays/<grimm-play-slug>/` is listed under `"documents"`**. Any publication shared with another work carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year`, and `authors` (Scene Shop item 115 register, operator-applied; never handed to author). Default unscoped scan shows only the 2 known `structure-round-14` diagnostics and **one `legacy-lore` gap**.
5. **Link-isolation search** (expect no output, exit `1`):
   ```sh
   git grep -nE '\]\([^)]*(plays/<andersen-play-slug>|rehearsals/|house\.md)|^ {0,3}\[[^]]+\]:.*(plays/<andersen-play-slug>|rehearsals/|house\.md)' -- plays/<grimm-play-slug>
   ```
6. **O10 content search (operator-only list):** search `plays/<grimm-play-slug>/` for `Savigny` and for *The Meeting*'s venues/people (`Savigny`, `Lennéstraße`, `Britisch Hotel`, `Hotel du Nord`, `Bismark-Bohlen`, `Horkel`, `Desong`, `Weisz`, plus `Grimm`/`Andersen` in the visible text, outside bibliographic lines in `sourcebook.md`; link targets and front matter do not count, because the path of the lens contains the name), and record the author's originality attestation at Casting.
7. **O6 >8-word-run comparison check:** compare finished Play prose against the D7 text of *Die Erbsenprobe* (KHM 1843, II no. 182, pp. 433–435), excepting marked quotations. Use the draft script [`overlap.mjs`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/f9d825f7c71621e4b46e96e4f427b19abf9bc473/overlap-check/overlap.mjs) (item 151, SHA-256 `4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e`): `node overlap.mjs --play plays/<grimm-play-slug> --source <text of the tale pages> --words 9`. Exit `0` means no shared run, `1` lists each run with its place, `2` is an error. Save the tale text outside the repository: a clean transcription that keeps upper and lower case, without running titles and page numbers, with a note of the edition, the first and last words and its SHA-256. Compare the finished Play with the other finished Play in the same way, on the operator's side only. Marked quotations are listed too; accept them by hand.
8. **House loan check (only if a non-author House Persona is borrowed):** `#387` loan check via `khai-build-lore-index` with `--scope houses` plus `git diff --exit-code <lender-sha> HEAD -- houses/<house>/personas/<persona>.md`.

### Dependencies, registration & governance

- **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
- **Hard preconditions:** `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`; `patterns/grimm/` opened with `findings.md` meeting V1–V5 (or explicit Owner acceptance if V3 fails); S2 (`patterns/language/`, `patterns/tongues/`) opened; `#387` (opened at `479fc71`); `#365` Opera Package (opened at `f146965`); **Owner concrete D17 run authorization before the authoring session**.
- **Registration:** `delivery/commissions/plays-<grimm-play-slug>.json` with `{"rehearsal":"rehearsal/plays/<grimm-play-slug>","unit":"plays/<grimm-play-slug>","issue":<issue>}`, on branch `commission/plays-<grimm-play-slug>`. The two Play slugs are placeholders: fill both in before registration, here and in the commands above.
- **Governance:** `1` unit = `4` Owner approvals without Syncs (`Registration → Casting → Closing Casting → Opening`); **`0` model runs authorized; `0` Publications (`F5`).**

### Publication metadata for the Sourcebook (operator inserts it after the authoring session)

Ids from Scene Shop's source register 115, version 1.5. Merge under `lore: 1` and `language: de`:

```yaml
publications:
  - id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    title: "Kinder und Hausmärchen, Zweiter Band"
    year: 1843
    authors:
      - name: "Jacob Grimm"
      - name: "Wilhelm Grimm"
```

If `G04`–`G08` are used, they share one source, `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` (register key BER). It is undated, so it stands in `Origin` only and gets no `publications:` entry. The other rows have no shared id; they keep their exact locators. If the opened lens or another opened work already declares the same id, copy its title, year and authors exactly.
````
