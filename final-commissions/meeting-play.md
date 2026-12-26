> **Status:** draft for the Owner. Not authorized. Prepared by Tech Table (130b), Scene Shop (126 v1.1, 137, 115 v1.5) and Preview Panel (154).
>
> **Part 1 only goes to the author.** Part 2 is for the operator and graders, and never enters an author prompt or workspace. The author never gets this issue as a whole.

Parent: #332. Needs: both Houses opened, so that the three loans can name a full commit.

### Part 1: author-facing commission

````markdown
## Commission

Author the independent original KHAI Play **`plays/meeting-1845/`** (`language: de`), anchored on the evening of **27 December 1845** at Savigny's household in Berlin (**P1**), borrowing the three canonical House Personas read-only from `houses/grimm/` and `houses/andersen/`.

Alongside this brief and the three borrowed House Persona files, you receive read-only the linked `patterns/tongues/` and `patterns/language/` files referenced by those Personas (never any `rehearsals/` folder).

This commission delivers a playable KHAI Play — **not** a static historical transcript, **not** a Production promptbook, and **not** a Publication. Leave Human participation open (do not require an in-world Participating Human role, so a later Observing/Watching Production fits cleanly). **Publication remains undecided; name, plan, or count zero Publications.**

### Scope & file tree

For any optional Play-local supporting roles use `persona/` (`personas/` is the House form). Never copy, translate, or rewrite the three borrowed House Personas.

| File | YAML front matter | Role |
|---|---|---|
| `plays/meeting-1845/play.md` | `title: ...`, `type: play`, `description: ...` (one-sentence English description), `language: de` | Entry point with `Estate` (says in sentences whose Personas are borrowed and on what terms; the front matter names both lenders and the three files, never `house.md`; `Source: [The Meeting Sourcebook](sourcebook.md#origin)`), `Name`, `Arc`, `Company`, `Triggers`, and `Stakes`. Never links to `rehearsals/`, `house.md`, or any other Play. |
| `plays/meeting-1845/place/*.md` | `title: ...`, `type: place`, `language: de` | Invented room/gathering layout marked explicitly as invention, never asserted as an attested 1845 room plan. |
| `plays/meeting-1845/piece/*.md` | `title: ...`, `type: piece`, `language: de` | Invented dramatic objects (if used), never asserted as attested physical books or letters on 27 Dec. |
| `plays/meeting-1845/plot/*.md` | `title: ...`, `type: plot`, `language: de` | Original playable dramatic pressure and choices; no prescribed dialogue or forced ending. |
| `plays/meeting-1845/pitch/*.md` | `title: ...`, `type: pitch`, `language: de` | Play default Pitch (never an authorial lens). |
| `plays/meeting-1845/persona/*.md` | `title: ...`, `type: persona`, `language: de` | **Optional** — only if the Play adds original supporting/household roles (each playable from its own file: want + obstacle). Never local copies or rewrites of Jacob Grimm, Wilhelm Grimm, or Hans Christian Andersen. |
| `plays/meeting-1845/sourcebook.md` | `lore: 1`, `language: de` | Carries the **primary historical warrant and invention boundary** in four sections: `Line of Work`, `Origin`, `Restrictions`, `Encoding`. You write `Line of Work` and `Encoding`. Under `Origin` and `Restrictions` write only the line `Der Operator setzt diesen Abschnitt ein.`; the operator inserts the confirmed text. |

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
    - houses/grimm/personas/jacob-grimm.md
    - houses/grimm/personas/wilhelm-grimm.md
    - houses/andersen/personas/hans-christian-andersen.md
    - plays/meeting-1845/plot/<file>.md
lenders:
  grimm-house: <full Git SHA>
  andersen-house: <full Git SHA>
```

Every other file except the Sourcebook names its Play: `owner: plays/meeting-1845/play.md`. A file that itself depends on another file lists that one under its own `uses`.

### Requirements for the Play (`M1–M5`)

- **Fixed:** the evening at Savigny's on 27 December 1845, both Grimms present, and Andersen reads. Everything else is open or invented.
- **M1:** the Play asks one question of its own, in one sentence, with a quoted line.
- **M2:** someone in the room decides something, and two outcomes can be played.
- **M3:** each of the three has something to want and something to lose that evening, and Jacob and Wilhelm don't want the same.
- **M4:** a person who knows none of the sources can follow who wants what from whom.
- **M5:** nothing on stage is presented as attested unless the packet grades it `A`.

*(Quoted lines count; the Owner decides.)*

### Authoring instruction (German)

Here `[F]` means the same as grade `A` in the packet below.

Der Playwright entwickelt ein selbständig spielbares ursprüngliches Play, mit eigener Frage, Druck, Wahl und Konsequenzen; historische Befunde liefern Grenzen, nicht ein gewünschtes Ergebnis. In `play.md` und den tatsächlich gebrauchten Place/Piece/Plot/Pitch/Persona-Dateien liegen die spielbaren Bedingungen. Jede neu gewählte konkrete Raum- oder Gegenstandsbedingung, zusätzliche Rolle, Geste, Handlung, Aussage, Reaktion, Zugangsvorschrift oder Sprachenwechsel ist erfunden, nicht durch bloßes Schweigen der Quelle belegt. Encoding benennt die tatsächlich verwendete Quelle und Zielstelle, unterscheidet [F] Quellenbeleg, [I] Interpretation und künstlerische Erfindung und bewahrt [O] ungeklärte Fragen.

### House Persona loan contract & language protection

- Borrow all three canonical House Personas read-only (`de`/`de`/`da`, knowledge strictly before 27 December 1845):
  - `../../houses/grimm/personas/jacob-grimm.md` (`de`)
  - `../../houses/grimm/personas/wilhelm-grimm.md` (`de`)
  - `../../houses/andersen/personas/hans-christian-andersen.md` (`da`)
- Never treat Jacob Grimm and Wilhelm Grimm as one composite role.
- Never rewrite, copy, or translate Andersen's canonical Danish Persona into German or English.
- Name both lenders in the front matter of `play.md` with the exact keys **`grimm-house`** and **`andersen-house`**, each with one full Git revision, and the three files above under `uses` (never `house.md`).

### Historical material packet (plain text; no linked web pages)

Scope: historical source material for the evening of 27 December 1845 at Savigny's household in Berlin. Not a cast list, reading script, prescribed event sequence, or new Production; the laws of your authored Play and authorized Casting govern. Matrix `de` is proposed, not historical oral-language fact.

#### ORIGIN — plain locator key

- **M1** [A dated report, edited not autograph] H. C. Andersen, Dagbøger 1825–1875, III (1845–1850), ed. Helga Vang Lauridsen and Tue Gad under Kåre Olsen and H. Topsøe-Jensen, København: G.E.C. Gads Forlag, 1974. Language: da. 19 Dec (printed p.27 (inferred), PDF p.50); 24 Dec p.31 (PDF p.54); 25 Dec p.33 (PDF p.56); 27 Dec p.34 (PDF p.57); 30 Dec p.36 (PDF p.59); 1 Jan 1846 p.38 (PDF p.61). Indexed dated text, not original diary; alternate text layer also consulted. Specific later days are comparison evidence only, not character foreknowledge.
- **M2** [A dated report, same writer] H.C. Andersens Almanakker 1833–1873, ed. Vang Lauridsen and Weber, 1990. Language: da. p.133 August 1844; p.164 December 1845 (PDF p.176); p.169 January 1846 (PDF p.181). Edited text; same person as M1, not independent eyewitness.
- **M3** [A individual letters] H.C. Andersen to Jonas Collin d.æ., 26 July 1844, Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I, ed. Topsøe-Jensen, Bom and Bøgh, København: Munksgaard, 1945, pp.246–247, SDU 3316; 22 Dec 1845, same edition p.276, SDU 3892/bib 2748; to Jonna Stampe, 27 Dec, SDU 3899 (digital edited edition undated in register). Language: da. Edited text, not the autograph. The latter is dated correspondence only, not knowledge available before the evening or evidence of any participant/reading.
- **M4** [A retrospective record, O exact historical detail] Andersen, Mit Livs Eventyr, 1855 work, 1908 edition pp.385–387. Language: da. Visually consulted later recollection, not contemporary transcript. Use only in research/source qualification, never character's later memory on the evening.
- **M5** [A secondary reporting depth] Kirsten Fenger, Brødrene Grimm – og deres danske bekendtskaber, Magasin fra Det Kongelige Bibliotek 27(3), 2014, pp.27–29. Language: da. Article text. Quoted passage of Jacob to Wilhelm 11 Aug 1844, Wilhelm Schoof, Unbekannte Briefe der Brüder Grimm, Bonn 1960, pp.354–355, Language: de, original edition page/autograph not inspected. No firsthand Grimm meeting diary here.
- **M6** [A correspondence and capacity witnesses] Andersen to Robert Schumann 29 Jul 1844 SDU 3319 (selected German passage; record catalogued da/de); to Lina von Eisendecher 28 Nov 1845 SDU 16994; Humboldt to Andersen 23 Dec 1845 SDU 17001. Language: de, edited digital letters, undated register; edited text, not autographs. Andersen diary III p.7, 14 Nov 1845, Language: da, reports prepared da/de readings. Jacob, Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede, Antiquarisk Tidsskrift 1843–45 pp.67–75, lecture 16 Sep 1844, Language: da, printed text; Wilhelm, Altdänische Heldenlieder: Balladen und Mährchen, Heidelberg: Mohr und Zimmer, 1811, Language: de, title/catalogue and scan-derived text. Separate individual evidence, not actual Meeting speech.
- **M7** [A biographical/institutional context] Friedrich Carl von Savigny, Deutsche Biographie gnd118605909; Marburg University Library, Savigny biography; SBB Berlin Grimm exhibition, Berlin section; SBB Karten und Stadtpläne, annotated 1850 city plan residence sequence; Sächsische Akademie archival authority Königlich Preußische Akademie der Wissenschaften. Language: de, Edition: online institutional descriptions, undated, text depth. Horkel, Deutsche Biographie 116990325, de undated text, comparison only. No site or building image used as 1845 observation.
- **M8** [A residence evidence, I connection to specific visit] Museum Odense, Udsigt fra mit vindue i Kjøbenhavn, paragraph beginning Affattelsestiden; Andersen og Grimur Thomsen, residential context. Language: da, Edition: online museum scholarship, undated, text depth. Copenhagen Hotel du Nord, Vingårdsstræde/Kongens Nytorv, residence 1 Dec 1838–13 May 1847. Berlin Hotel separately: M1 19 Dec arrival formulation britisch Hotel checked at indexed edition text depth. 20 Dec letter to Ludwig Ross, SDU 16999, Language: da, edited letter, undated register, and 22 Dec Danish letter (M3 SDU 3892, paragraph starting Grev Reventlou, giving Britisch Hotel, unter den Linden) support the lodging address. Neither hotel is the 27th venue.
- **M9** [A title-only collation, not an actual reading edition] Brüder Grimm, Kinder und Hausmärchen, Grosse Ausgabe, Fünfte, stark vermehrte und verbesserte Auflage. Göttingen: Dieterichische Buchhandlung, 1843, II, title and no.182 pp.433–435. Language: de. Andersen, Eventyr, fortalte for Børn, Første Hefte, Kjøbenhavn: Reitzel, Bianco Luno & Schneider, 1835, KB 130014824392 in 1837 collective binding, title and pp.42–44. Language: da. Visual edition collation. Only edition identities here, no textual material or inferred transmission. They do not prove which work a historically unidentified comment concerned, or that those editions were physically used on the 27th.
- **M10** [A dated register references] Heinrich Zeise to H.C. Andersen, 18 May 1845, SDU 19852, Language: de; Jacob Grimm, German correspondence, 3 Oct 1839, letter 6, printed p.166, Briefe der Brüder Grimm, collected Hans Gürtler, ed. Albert Leitzmann, Jena: Frommann, 1923, digitization 6596657 PDF p.169, Language: de (correspondent name omitted); Humboldt to Andersen 23 Dec SDU 17001, de; Andersen SDU 3319 (selected German passage; record catalogued da/de), 16904 (15 Aug 1844) and 16994 (both in the Andersen and Eisendecher correspondence, one edition), de; M3 da. Written forms from edited records, not actual speech. Title bibliography SDU Sneedronningen, original 1844 title record, Language: da, online catalogue (undated). 1837 Leitfaden catalogue, item 52218, a catalogue variant of the historical antiquarian society title, de catalogue only; the wording on the original title leaf is O.
- **M11** [A specific period textual variants] C.C. Mønster, Dansk Sproglære, Kjøbenhavn: C.A. Reitzel, 1841, §1 p.11 (PDF p.22), §21 p.24 (PDF p.35), §68 p.49 (PDF p.60), §69 p.50 (PDF p.61), KB digitization 130021857301-bw. Language: da. Visual edition, not oral dialect. Rask/Grimm dated letter texts and Andersen SDU registers as above. Grimm correspondence to Karl Lachmann, ed. Albert Leitzmann, Jena: Frommann, 1927 II, Jacob 5 Feb 1841 p.718, 13 Mar p.722; Wilhelm 20 Nov 1841 and 3 Jun 1844 p.908. Language: de; visual edition checks. Historical DE forms Thüre, gieng, Rath, Aeusserungen, ermuthigt, nothwendig, thaler individually witnessed in M9/M10 and correspondence; `gieng` stands in M9, vol. II, p.125, not in no.182, where p.433 prints `ging`. Do not equate any variant with a sound.

#### DATED FACTS AND PLACE LIMITS

- **M-F1** [A source-report, O Grimm-side] 26 Jul 1844 unintroduced Berlin encounter: Andersen reported nonrecognition and embarrassment, scholar familiar with Danish; contemporary M3 names no first name or title; M4 later names Jacob. I strong identification, O exact words, actual venue, feelings/motivation of Jacob, opportunity to meet Wilhelm (later report only). Neither admission nor direct copying established. M5 quoted Copenhagen letter does not independently corroborate this encounter.
- **M-F2** [A distinct reports, O convergence] 10 Aug 1844 Copenhagen almanac names visit by Grimm and Rafn; later memoir describes Jacob visiting while Andersen packed, not an independent dated second visit. O one vs two encounters, place beyond Copenhagen and likely lodging, response/language. M2 p.133, M4 pp.385–387, M5 pp.27–29. M8 residence only. No apology or dialogue attestation.
- **M-F3** [A report] 24 Dec 1845 diary visit to Jacob, discussion of tales; 25 Dec separate evening at Count Bismark-Bohlen's, Wilhelm present, Andersen describes favorable reading reception; envoy Count Desong is named only there. M1 pp.31,33 and M2 p.164. O other guests, exact language/response, earlier venue/address, Jacob's presence or absence on 25th; do not transfer the Count, envoy, or favorable response to the 27th.
- **M-F4** [A anchor report] 27 Dec 1845, evening at Savigny's, Berlin. Both Grimms were present per Andersen; he reports reading two works, other people unfamiliar to him ("en Deel Fremmede" — not foreign nationals), a younger Savigny experienced in Spain who offered a recommendation letter, and earlier wet/muddy weather and correspondence. M1 p.34, M2 p.164. A published original title Sneedronningen (1844); diary indexed one-e Snedronningen versus alternate transcription Sneedronningen (O autograph spelling — check against a facsimile or explicitly record the discrepancy as unresolved, never invent autograph spelling); second title Svinedrengen. Record order is not certain performance sequence. No actual reading edition or language of reading established (original published title is Danish; spoken/read version and language remain O). No physical book, translation, exact words, specific reactions, or guest roster established. German labels Die Schneekönigin / Der Schweinehirt are editorial C. These are historical titles only; no reading text is supplied.
- **M-F5** [I host identification from dated context] Friedrich Carl von Savigny strongly identified from M3 22 Dec letter and M7 ministerial biographical context; his relationship to both scholars and Berlin academic institutions A context. Exact younger relative's identity O (Topsøe-Jensen's commentary on the letters to Edvard and Henriette Collin, V, 1936, p.133, note to letter 159, Carl Friedrich suggested I, not given name in diary). 22 Dec visit/contact (incl. Humboldt and "Sawigny & Bettina" almanac context) distinct, no roster evidence for 27th; M3 27 Dec letter not evidence of Grimm presence/readings. No royal guest, exact minister's household members present, or dining established.
- **M-F6** [A distinct later reports / research-only] 30 Dec separate Savigny meal/reading and Andersen reported discomfort ("Uhyggelig Følelse Angest efter Middagen hos Sawigny", M1 p.36; M2 p.164); no brothers named there, O presence and no transfer to 27th. 1 Jan 1846 separate meal at older Professor Horkel's, M1 p.38 (indexed diary text only; not found in alternate extract) reports both brothers and Weisz/wife ("Weis" 21 Dec and "Profes: Weis" 28 Dec are suggestive, not proof that Weisz of 1 Jan was a professor); M2 p.169 reports meal; I host identification from M7, O exact identities, language, and direct Grimm witness. These are not events available to the evening's characters, settings, or additional commissions.
- **M-P1** [A venue/report, I candidate address, O spatial fact] Berlin family/learned domestic gathering. Exact 1845 street/address, entrance, room, light, windows, furniture, pieces, seating, clothing, refreshments, number of guests, hour, duration, and private access O. Pariser Platz 3 in earlier accounts only (Bardua, Caroline, Die Geschichte Berlins, online biography, de undated; Abhandlungen der Königlichen Akademie der Wissenschaften zu Berlin 1883, PDF p.43, de; historical text depth); not verified for 1845. No direct room reconstruction. Reading and offered recommendation documented; conversation opportunity I, no required response; actual barriers or who heard O. Any concrete furniture/space/opportunity/blocking chosen as invention only.
- **M-P2** [A separate residence] Grimm home Lennéstraße 8 in 1841–46 per M7 SBB residence chronology. Later annotated map not 1844/45 room image; July 1844 domestic encounter venue I from M4, exact Dec 24 address O. Not P1. M8 Copenhagen Hotel du Nord and Berlin Britisch Hotel distinct; never substitute either for Savigny's residence. Separate dated gatherings cannot supply room details, access, seating, or cast for anchor.

#### LANGUAGE AND PERIOD REGISTER

- **M-L1** [I/O matrix] `de` strongest practical shared Play language inferred from individual source capacity; actual anchor spoken language(s), versions, code-switch, comprehension, addresses, hearing, response, accent O. M6 and M1. No language rewrite of borrowed `da` Persona. Declare actual Danish spans distinctly when present; ambiguity documented, correct declaration before judging mismatch. No historical proficiency claim.
- **M-L2** [A witnessed written variants; I editorial application] DA-1845: `aa` and `Å` alphabet options M11 §1, `aa` attested in *Aar, paa, Haand*; common noun capitalization M11 §21 (e.g., *Hr. Professor*), variants *vilde, skulde, kunde, gjennem, Kjøbenhavn* (M3, M10). Familiar *Du/Din*, respectful *De/Dem/Deres* individually documented; *I/eder/jer* and possessives contextual per M11 §§68–69, not an undifferentiated grammar; mixed plural verbal endings in the dated 27 Dec letter do not require uniform archaic endings. German DE-1845: older forms M11 as specifically attested; noun case in published typography vs both brothers' private letters, non-obligatory. Jacob's 5 Feb 1841 examples only **`freund, brief, grundstein, thaler`**; do not generalize. Respectful address in exact written forms: *Sie, Ihnen, Ihrer, Ihre* in the Humboldt letter (M10) and *Ihr* in the Zeise letter (M10); *du, dich, dir* in M9, vol. II, p.93, as system only, not attested anchor vocatives. No forced dialect, accent, global replacement, typography-to-sound rule, or invented language tags. `Encoding` states present-day or bounded period spelling, preserves original source quote orthography, and documents any normalization. Never "correct" a permitted form simply for period spelling.

#### RESTRICTIONS & ENCODING

- **Restrictions [O]:** no original diary/letter autograph inspection, no complete Grimm-side encounter account, no independent 27th guest record, address entry, or room plan. Do not assert nonexistence of such records. Grimm-authored specific Danish correspondence or independent lecture draft uninspected, so no additional competency asserted. Contemporary title/letter evidence does not establish direct tale transmission, motives, confrontation, or precise oral language. No historical claim that later events are knowledge of the characters. No source quotation beyond supplied excerpted written forms. Distinguish attested evidence (`A`), inference (`I`), and invented stage/lexical choices in `sourcebook.md`.
- **Invention boundary:** any pea-tale scene, dialogue, room layout, furnishing, entrance rule, sound, meal, or audience reaction is authorial invention and must be explicitly marked as such in the `Encoding` of `plays/meeting-1845/sourcebook.md` — never presented as eyewitness fact.
- **Encoding:** record each invented physical condition, utterance, relationship use, or language switch as invention rather than fact, with original source title/edition locators where relevant and exact original orthography in quotes. Historical written language is not a reconstruction of actual speaking voice. Grade and document uncertainty. Confirm originality and that no prior private Owner material was copied. Wanted sources remain non-blocking unless separately upgraded. **Publication remains undecided; zero Publications named, planned, or counted.**
````

### Part 2: operator and graders only

````markdown
<!-- OPERATOR & GRADER ONLY — split off before passing Part 1 to the author.
At author handoff (after Owner D17 authorization for the authoring session), supply SOLELY fenced Part 1 + the three opened read-only canonical House Persona files + their linked read-only patterns/tongues/ and patterns/language/ files (never rehearsals/). -->

### Fit with Meeting v5 / v6 (`productions/meeting-1845/` & later commissions)

| Unit | Commission | Scope | Model runs | Approvals (no Syncs) |
|---|---|---|---:|---:|
| **`plays/meeting-1845`** | *This commission* | Independent original KHAI Play; 3 read-only House Persona loans (`grimm-house`, `andersen-house`); **primary historical warrant & invention boundary** in `plays/meeting-1845/sourcebook.md` | **0** | `4` |
| **`productions/meeting-1845`** | Meeting Production v6 ([`#297#issuecomment-8089708349`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8089708349)) | Observing (Watching) Production promptbooks; secondary staging choices in `productions/meeting-1845/sourcebook.md` | **0** | `4` |
| **`performances/meeting-1845/opening-1`** | Separate later commission | Append-only raw Performance enactment (requires separate Owner D17 authorization) | `1` *(proposed)* | `4` |
| **Publications** | Undecided ([`#217#issuecomment-8087927082`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8087927082)) | **Zero committed, zero authorized** | **0** | — |

### Dependencies (hard vs sequence vs non-blocker)

- **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
- **Hard:** `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`; S2 (`patterns/language/`, `patterns/tongues/`, `patterns/cultures/`) opened; Wave 1 Skill guidance + `#387` loan check (`479fc71`) + `#365` Opera Package (`f146965`); **Houses** (`houses/grimm/` — Jacob & Wilhelm separately; `houses/andersen/` — Andersen) opened so pinned full-SHA lender references exist; **Owner concrete D17 run authorization before the authoring session**.
- **Sequence (Owner [`#217#issuecomment-8087927082`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8087927082)):** historical Personas → one Grimm (`de`) & one Andersen (`da`) literary Play → *The Meeting* Play (`plays/meeting-1845/`) → one Meeting Production (`productions/meeting-1845/`).
- **Not required:** S3 authorial lenses (`patterns/grimm/`, `patterns/andersen/`) are **not** hard blockers (`#332` §11.3), and historical Personas are **never** S3 lenses.

### Provenance (operator-only links)

- Scene Shop dossiers 42–44: `#242#issuecomment-8076673112`, `#242#issuecomment-8076700564`, `#242#issuecomment-8076742690`; corrective addendum: `#242#issuecomment-8077695646`; Preview review: `#242#issuecomment-8077192654`.
- Register 49 v2.2: `#242#issuecomment-8078230420`, DE2 conservative fix `#242#issuecomment-8088130237`, v2.2 Publication line `#242#issuecomment-8088855984`.
- Item 100 packet: `#242#issuecomment-8088970710`, locator correction `#242#issuecomment-8088985811`, Preview Panel confirmation/edits `#242#issuecomment-8089029618`.
- Corrections to the packet: `#242#issuecomment-8090064086` (137). The cut terminology list stays with the later Meeting Production.
- Earlier/later reading titles remain intentionally omitted from author Part 1 (do not inform the author that titles were withheld).

### Complete deterministic acceptance commands (D19)

1. `khai-check-object` exits `0` on `play.md` (with `description:`) and every authored Play object (`place/*.md`, `piece/*.md`, `plot/*.md`, `pitch/*.md`, `persona/*.md`).
2. `khai-check-persona` exits `0` on every Play-local role under `plays/meeting-1845/persona/*.md` (if any).
3. `khai-lang-check` (advisory) and `khai-lang-check --gate-detection`: `play.md` + linked Play-local files exit `0` (**search output for `LANG_INHERIT_UNRESOLVED`, expect none**; or zero `DETECT_MISMATCH` after explicit per-passage language declarations for marked Danish titles/quotes + one Casting line per unclear passage); `sourcebook.md` zero `DETECT_MISMATCH` + one Casting line per unclear passage (D19 ruling #1).
4. `khai-build-lore-index --repo . --revision <full sha> --scope plays/meeting-1845 --scope houses --scope patterns` exits `0` (`--scope houses` required for the 3 borrowed House Personas; `--scope patterns` required so borrowed Personas' links into Tongue/Language Patterns resolve cleanly), **AND confirm in the JSON output that every file of `plays/meeting-1845/` is listed under `"documents"`**. Any publication shared with another work carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year`, and `authors` (Scene Shop item 115 register). Default unscoped scan shows only the 2 known `structure-round-14` diagnostics and **one `legacy-lore` gap**.
5. **House loan immutability (two separate checks, one per House SHA):**
   ```sh
   git diff --exit-code <grimm-lender-sha> HEAD -- houses/grimm/personas/jacob-grimm.md houses/grimm/personas/wilhelm-grimm.md
   git diff --exit-code <andersen-lender-sha> HEAD -- houses/andersen/personas/hans-christian-andersen.md
   ```
6. **Link-isolation search** (expect no output, exit `1`):
   ```sh
   git grep -nE '\]\([^)]*(rehearsals/|house\.md|plays/<grimm-play-slug>|plays/<andersen-play-slug>)|^ {0,3}\[[^]]+\]:.*(rehearsals/|house\.md|plays/<grimm-play-slug>|plays/<andersen-play-slug>)' -- plays/meeting-1845
   ```
7. **Historical & warrant checklist:** primary historical warrant & invention boundary stand in `plays/meeting-1845/sourcebook.md`; P2–P6 unmerged with P1; Diary III p. 34 checked against facsimile or recorded unresolved; no `O` promoted to `F`; no post-27-Dec character knowledge; no Publication named/planned/counted; author originality attestation recorded at Casting.

### D17 scope & reader note (`0` model runs authorized here)

- **The authoring session is a model session too and needs the Owner's concrete D17 run authorization first.**
- **`0` model sessions authorized by this commission.** Forbids re-running S2 Pattern evaluations (`#371`, `#372`, `#373`), S3 authorial lens evaluations, or standalone House Persona checks.
- **Note for any future operator reading session:** `#370` Reader 2 (`claude-sonnet-5-6`, *suitable* in `de`, `playmaking/opera/evaluation/reader-suitability/findings.md` opened at `97a76b6`) tests present-day standard German errors only — **do not conflate `#370` model reader qualification with historical style (`DA-1845`/`DE-1845`)**. Findings about spelling permitted by the confirmed registers do not count as errors. Any future reading session requires its own separate **Owner D17 authorization**.

### Registration & route

- **Registration:** `delivery/commissions/plays-meeting-1845.json` with `{"rehearsal":"rehearsal/plays/meeting-1845","unit":"plays/meeting-1845","issue":<issue>}`, on branch `commission/plays-meeting-1845`.
- **Route:** `Registration → Casting → Closing Casting → Opening`, each for Owner approval (`1` unit = `4` Owner approvals without Syncs).

### Origin and Restrictions for the Sourcebook (operator inserts them after the authoring session)

Replace the two placeholder lines in `plays/meeting-1845/sourcebook.md` with these sections, word for word. This is Scene Shop's text 126 v1.1 with the corrections of 137. Afterwards check that every source and target named in the author's `Encoding` exists here.

```markdown
## Origin

### H. C. Andersens Dagbøger III, 1845–1850
Language: da; Edition: Helga Vang Lauridsen und Tue Gad (Hrsg.), København: G.E.C. Gads Forlag, 1974.
Canonical source id: `url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf`.
[F Bericht] 14.11., S.7/PDF30; 19.12., S.27 (aus Seitenversatz erschlossen)/PDF50; 24.12., S.31/PDF54; 25.12., S.33/PDF56; 27.12., S.34/PDF57; 30.12., S.36/PDF59; 1.1.1846, S.38/PDF61. Scene Shop: edierter und indexierter Text; alternative Textschicht für die Dezemberangaben, kein Autograph. Am 19.12. ist die Scan-Seite 50 bestätigt, nicht die sichtbare Druckseitenzahl. Der 1.1. ist nur in der indexierten Textschicht verifiziert. Zeitgenössischer Eigenbericht, kein vollständiges Gesprächsprotokoll.

### H. C. Andersens Almanakker 1833–1873
Language: da; Edition: Helga Vang Lauridsen und Kirsten Weber (Hrsg.), 1990.
Canonical source id: `url:https://tekstnet.dk/facs/andersen-hc_almanakker/andersen-hc_almanakker.pdf`.
[F Bericht] S.133 (August 1844), S.164/PDF176 (Dezember 1845), S.169/PDF181 (Januar 1846). Scene Shop: edierter Text. Derselbe Verfasser wie im Tagebuch, daher kein zweiter unabhängiger Zeuge.

### H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I
Language: da; Edition: H. Topsøe-Jensen, Kaj Bom und Knud Bøgh (Hrsg.), København: Ejnar Munksgaard, 1945.
Canonical source id: `url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748`.
[F Bericht] 26.7.1844, S.246–247, SDU3316; 22.12.1845, S.276, SDU3892. Scene Shop: edierte Briefe, keine Autographe. Erster Brief nennt keine Vornamen des besuchten Grimm und keinen Titel des betreffenden Märchens. Zweiter Brief belegt Kontakte und Berliner Hotelanschrift, nicht die Gästeliste des 27.12.

### Brief an Jonna Stampe, 27.12.1845
Language: da; Edition: undated SDU Brevbase, bearbeiteter Brief 3899, H.C. Andersens Hus VI-25.
Canonical source id: `url:https://andersen.sdu.dk/brevbase/brev.html?bid=3899`.
[F datierter Brief] Scene Shop: edierter Text, kein Autograph; Kontextbrief, keine Aussage über Grimms Anwesenheit oder Lesungen am Abend; Tagesdatum ohne gesicherte Uhrzeit.

### Mit Livs Eventyr
Language: da; Edition: Werk von 1855, Ausgabe 1908, S.385–387.
Canonical source id: `url:https://runeberg.org/miteventyr/0395.html`.
[F spätere Selbstschilderung] Scene Shop: die Ausgabeseiten visuell eingesehen. Rückblick auf 1844, kein zeitgenössischer Dialog und keine im Dezember 1845 verfügbare spätere Erinnerung. Identifikation Jacobs in der Rückschau nicht mit dem unbenannten zeitgenössischen Bericht gleichsetzen.

### Brødrene Grimm – og deres danske bekendtskaber
Language: da; Edition: Kirsten Fenger, Magasin fra Det Kongelige Bibliotek 27(3), 2014, S.27–43, hier S.27–29.
Canonical source id: `doi:10.7146/mag.v27i3.66147`.
[F Bericht auf Sekundärquellenebene] Scene Shop: Artikeltext; Jacob an Wilhelm 11.8.1844 nach Wilhelm Schoof, Unbekannte Briefe der Brüder Grimm, Bonn 1960, S.354–355, nur im vermittelten Zitat. Originalausgabe/Autograph nicht eingesehen. Kein unabhängiger Grimm-Bericht über den 27.12.

### H. C. Andersens Brevveksling med Edvard og Henriette Collin, V: Kommentar
Language: da; Edition: Kommentar von H. Topsøe-Jensen, C. Behrend und H. Topsøe-Jensen (Hrsg.), København: Levin & Munksgaard, 1936, S.133/PDF141, zu Brief 159.
Canonical source id: `url:https://tekstnet.dk/facs/andersen-hc_breve-collin_5/andersen-hc_breve-collin_5.pdf`.
[I] Scene Shop: indexierter Kommentarteil. Spätere Identifikation des jüngeren Savigny als Carl Friedrich von Savigny ist eine editorische Zuordnung, kein im Tagebuch genannter Vorname; nicht als gesichert übernehmen.

### Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede
Language: da; Edition: Antiquarisk Tidsskrift 1843–1845, S.67–75, Vortrag 16.9.1844.
Canonical source id: `url:https://upload.wikimedia.org/wikipedia/commons/8/86/Antiquarisk_tidsskrift_%28IA_gri_33125013379710%29.pdf`.
[F] Scene Shop: Der Text von Jacob Grimm liegt gedruckt vor. Er zeigt eine vorbereitete Leistung auf Dänisch. Er belegt weder eine sichere Fähigkeit zum freien Gespräch noch einen geprüften eigenen Entwurf noch eine Äußerung am 27.12.

### Altdänische Heldenlieder: Balladen und Mährchen
Language: de; Edition: Wilhelm Carl Grimm, Heidelberg: Mohr und Zimmer, 1811.
Canonical source id: `url:https://www.kb.dk/e-mat/dod/115308005980-bw.pdf`.
[F] Scene Shop: Titel/Katalog und scanbasierter Text; deutsche Übersetzung dänischen Stoffes belegt Wilhelms eigenes schriftliches Arbeiten. Dänische Lektüre [I], nicht gesprochene Sprache am 27.12.

### Hans Christian Andersen / Lina von Eisendecher. Briefwechsel
Language: de; Edition: Paul Raabe und Erik Dal (Hrsg.), Göttingen: Wallstein, 2003; SDU16994, 28.11.1845.
Canonical source id: `url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=11007`.
[F] Scene Shop: edierter deutscher Brief, weitere vor dem Stichtag datierte Korrespondenz im Quellenregister; keine Autographe. Funktionaler schriftlicher Austausch [I], kein Nachweis der am Abend gebrauchten Sprache.

### Brief an Robert Schumann, 29.7.1844
Language: de; Edition: undated SDU edierter Brief 3319, ausgewählte deutsche Passage; der Katalog verzeichnet da und de.
Canonical source id: `url:https://andersen.sdu.dk/brevbase/brev.html?bid=3319`.
[F] Scene Shop: edierter deutscher Brief; Schriftmedium und Kontakt, kein Gesprächsprotokoll.

### H. C. Andersens Album
Language: de; Edition: Kåre Olsen, Helga Vang Lauridsen und Kirsten Weber (Hrsg.), København: Lademann, 1980, S.160, SDU17001, Humboldt an Andersen 23.12.1845.
Canonical source id: `url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=4660`.
[F] Scene Shop: edierter deutscher Brief; einzelne Anrede- und Titelformen, kein Nachweis Humboldts Anwesenheit am 27.12.

### Friedrich Carl von Savigny — Deutsche Biographie
Language: de; Edition: undated biographischer Online-Eintrag.
Canonical source id: `url:https://www.deutsche-biographie.de/gnd118605909.html`.
[F Kontext/I Gastgeber] Scene Shop: biographischer Text zum Rechtsgelehrten, Minister und seinem akademischen Umfeld; in Kombination mit 22.12.-Brief starke Identifikation des Gastgebers; keine vollständige Gästeliste.

### Friedrich Carl von Savigny — Biographie
Language: de; Edition: undated Universitätsbibliothek Marburg.
Canonical source id: `url:https://www.uni-marburg.de/de/ub/forschen/historische-bestaende/friedrich-carl-von-savigny/biographie`.
[F Kontext] Scene Shop: institutioneller Text zur Gesetzesrevision, nicht Anrede, Wohnadresse oder Anwesenheitsbeleg am Abend.

### Grimm-Ausstellung: Berlin
Language: de; Edition: undated Staatsbibliothek zu Berlin.
Canonical source id: `url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/berlin`.
[F Kontext] Scene Shop: institutioneller Text zum wissenschaftlichen Umfeld beider Brüder; keine Übertragung auf die einzelnen Gesprächspartner oder Abendgäste.

### Karten und Stadtpläne — Grimm-Wohnsitze
Language: de; Edition: undated Staatsbibliothek zu Berlin, rückblickend annotierter Stadtplan 1850.
Canonical source id: `url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/spuren-im-stadtbild/karten-und-stadtplaene`.
[F Kontext] Scene Shop: Wohnsitzchronologie Lennéstraße 8, 1841–46; kein Wohnungsbild von 1844/45. Ob der Besuch am 24.12. dort stattfand, bleibt offen.

### Horkel — Deutsche Biographie
Language: de; Edition: undated biographischer Online-Eintrag.
Canonical source id: `url:https://www.deutsche-biographie.de/116990325.html`.
[I] Scene Shop: biographischer Text zur möglichen Identifikation des in der späteren Notiz bezeichneten älteren Professors Horkel. Kein Beleg für die Anwesenheit bei Savigny.

### Caroline Bardua — Biographie
Language: de; Edition: undated Die Geschichte Berlins, biographischer Text.
Canonical source id: `url:https://www.diegeschichteberlins.de/geschichteberlins/persoenlichkeiten/persoenlichkeiteag/784-bardua-caroline.html`.
[F frühere Adressnennung] Scene Shop: Text zu früheren Jahren; Pariser Platz 3 ist für den 27.12.1845 nicht gesichert.

### Abhandlungen der Königlichen Akademie der Wissenschaften zu Berlin. Aus dem Jahre 1883.
Language: de; Edition: Band für 1883, PDF S.43; tatsächliches Erscheinungsjahr der Ausgabe undated.
Canonical source id: `url:https://upload.wikimedia.org/wikipedia/commons/e/ed/Abhandlungen_der_K%C3%B6niglichen_Akademie_der_Wissenschaften_zu_Berlin._Aus_dem_Jahre_1883._%28IA_abhandlungenderk1883deut%29.pdf`.
[F frühere Adressnennung] Scene Shop: historische Textstelle zur früheren Wohnanschrift, nicht der 1845er Raumbestand.

### Udsigt fra mit vindue i Kjøbenhavn
Language: da; Edition: undated Museum Odense, Museumsbeitrag, Absatz Affattelsestiden.
Canonical source id: `url:https://museumodense.dk/udgivelser/udsigt-fra-mit-vindue-i-kjoebenhavn/`.
[F Wohnkontext] Scene Shop hat den Text gelesen. Er sagt, dass Andersen vom 1. Dezember 1838 bis zum 13. Mai 1847 im Hotel du Nord in Kopenhagen wohnte. Wie das Zimmer aussah, in dem er Besuch empfing, lässt sich daraus nicht erschließen.

### H.C. Andersen og Grimur Thomsen
Language: da; Edition: undated Museum Odense, Museumsbeitrag.
Canonical source id: `url:https://museumodense.dk/udgivelser/h-c-andersen-og-grimur-thomsen/`.
[F Wohnkontext] Scene Shop: historische Wohnangaben, nicht ein bestimmter Besuch oder dessen Gegebenheiten.

### Brief an Ludwig Ross, 20.12.1845
Language: da; Edition: undated SDU edierter Brief 16999.
Canonical source id: `url:https://andersen.sdu.dk/brevbase/brev.html?bid=16999`.
[F] Scene Shop: dänischer Brief mit Berliner Hotelanschrift; zusammen mit 19.12.-Tagebuch und 22.12.-Brief, kein Ort des Abends bei Savigny.

### Kinder und Hausmärchen, Zweiter Band — Ausgabenidentität
Language: de; Edition: Grosse Ausgabe. Fünfte, stark vermehrte und verbesserte Auflage. Göttingen: Dieterichische Buchhandlung, 1843, II, Nr.182, S.433–435.
Canonical source id: `url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg`.
[F bibliographisch] Scene Shop: Titelblatt und Druckseiten früher visuell kollationiert. Hier nur Ausgabenidentität, keine Verwendung der Geschichte oder einer bestimmten Leseausgabe am Abend, kein Schluß über Überlieferung.

### Eventyr, fortalte for Børn, Første Hefte — Ausgabenidentität
Language: da; Edition: Kjøbenhavn: C.A. Reitzel, Bianco Luno & Schneider, 1835, S.42–44, KB 130014824392 in Sammelband von 1837.
Canonical source id: `url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16`.
[F bibliographisch] Scene Shop: ursprüngliches Titelblatt und Druckseiten früher visuell kollationiert. Hier nur Ausgabenidentität, keine behauptete Leseausgabe, kein Text der Geschichte.

### Sneedronningen — Titelbibliographie
Language: da; Edition: undated SDU Online-Bibliographie zur Originalausgabe 1844.
Canonical source id: `url:https://andersen.sdu.dk/studie/litteraturlister/snedronningen.html`.
[F Titel] Scene Shop: bibliographischer Titelnachweis. Originaltitel mit zwei e; indexierter Tagebuchtext für den 27.12. mit einem e, alternative Textschicht zwei e. Kein autographischer Schluß.

### Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, II
Language: de; Edition: Albert Leitzmann (Hrsg.), Jena: Frommann, 1927; S.718 (5.2.1841), S.722 (13.3.1841), S.908 (20.11.1841 und 3.6.1844).
Canonical source id: `url:https://digital.ub.uni-paderborn.de/ihd/content/titleinfo/6737470`.
[F schriftlich] Scene Shop: bezeichnete Druckseiten visuell eingesehen, keine Autographe; getrennte Verfasser, historisch variable Substantivschreibung und schriftliche Anrede, keine gesprochene Anrede des Abends. Jacobs konservativ geprüfte Beispiele vom 5.2.1841: freund, brief, grundstein, thaler.

### Briefe der Brüder Grimm
Language: de; Edition: Hans Gürtler gesammelt, Albert Leitzmann (Hrsg.), Jena: Frommann, 1923; deutscher Brief Jacobs 1839, Digitalisat 6596657, PDF S.169.
Canonical source id: `url:https://digital.ub.uni-paderborn.de/ihd/content/structure/6595629`.
[F schriftlich] Scene Shop: edierte Korrespondenz, Adressat in diesem Eintrag nicht gesichert; keine gesprochene Anrede.

### Dansk Sproglære
Language: da; Edition: C.C. Mønster, Kjøbenhavn: C.A. Reitzel, 1841, §1 S.11, §21 S.24, §§68–69 S.49–50; Verbparadigmen PDF S.75–76.
Canonical source id: `url:https://www.kb.dk/e-mat/dod/130021857301-bw.pdf`.
[F schriftlich] Scene Shop: vier Druckseiten visuell geprüft und zuvor Paradigmen im ausgewählten Umfang. Grammatik ist kein Tonzeugnis; Schreibung und Pronomen für schriftliches Register.

## Restrictions

### Zeit, Ort und Überlieferung

P1 · **Berlin, Abend des 27. Dezember 1845 bei Savigny.** [F als Eigenbericht] Andersen berichtet die Anwesenheit beider Brüder Grimm, zwei vorgelesene Werke (*Snedronningen* in der indexierten Tagebuchfassung, *Sneedronningen* in der alternativen Textschicht; *Svinedrengen*), eine Anzahl ihm unbekannter Menschen (nicht notwendig Ausländer), einen jüngeren Savigny mit Spanienerfahrung und ein angebotenes Empfehlungsschreiben. Nasses, schmutziges Wetter und Korrespondenz sind zuvor am selben Tag verzeichnet, nicht notwendigerweise innerlich wahrnehmbar. Reihenfolge der Notiz ist keine gesicherte Reihenfolge der Ereignisse. [I] Friedrich Carl von Savigny als Gastgeber und gelehrte häusliche Geselligkeit sind aus dem datierten Beziehungs- und Amtskontext naheliegend. [O] Genaue Uhrzeit, Dauer, Gästeliste, Verwandtschaft und Vorname des jüngeren Mannes, genaue Berliner Anschrift 1845, Zugang, Raum, Einrichtung, Kleidung, Speisen, Gegenstände und tatsächliche Reaktionen. Pariser Platz 3 nur früher belegt. Keine Beschuldigung, keine vorgegebene Entschuldigung, kein königlicher Gast, keine Mahlzeit oder private Unterredung behauptet. Keine tatsächlich benutzte Ausgabe, physisches Buch, Lese- oder Gesprächssprache, Übersetzung, wörtliche Rede oder autographische Titelschreibung gesichert.

P2 · **Berlin, Grimm-Wohnung, Juli 1844 / 24.12.1845.** [F] Der zeitgenössische Bericht vom 26.7.1844 bezeichnet nur einen Grimm. Die spätere Memoirenschilderung nennt Jacob; Identifikation [I], genaue Worte, Absichten, Identität der Person im zeitgenössischen Bericht und Zugang [O]. Grimm-Wohnanschrift Lennéstraße 8 [F Kontext]; konkreter Besuch dort [I], für 24.12. nicht gesichert. Am 24.12. berichtet Andersen Besuch bei Jacob und Märchengespräch [F Bericht]. Kein zweiter Besuch des 27.12., keine tatsächliche Raumgeometrie oder zusätzliche Rolle daraus ableiten.

P3 · **Kopenhagen, August 1844.** [F Bericht] Almanach 10.8. nennt Grimm und Rafn. Spätere Memoiren beschreiben einen Besuch beim Packen. Hotel du Nord ist Kopenhagener Wohnungskontext, nicht der Berliner Gasthof. [I] Wahrscheinlicher Wohnort des später geschilderten Besuchs; [O] ein oder zwei Besuche, genauer Ort, Gespräch und Reaktion. Kein versöhntes oder feindliches Verhältnis als historische Tatsache.

P4 · **Berlin, 25.12.1845 bei Graf Bismark-Bohlen.** [F Bericht] Wilhelm anwesend, Andersen schildert günstige Reaktion auf eine Lesung; Graf Desong ist nur für diesen getrennten Abend genannt. [O] Jacob anwesend oder abwesend, genaue Identität/Anschrift, übrige Gäste, Lesesprache, sonstige Reaktionen. Weder Gäste noch Reaktion oder Zimmer zum 27.12. übertragen.

P5 · **Berlin, 30.12.1845 bei Savigny.** [F späterer Bericht] gesonderte Mahlzeit und Lesung, berichtetes Unbehagen Andersens. [O] Anwesenheit beider Grimm, genaue räumliche Zustände, gleiche Raumkonstellation. Kein Beleg für die Stimmungen oder Reaktionen am 27.12.; nur quellenkritische Gegenprobe, nicht Wissen der Rollen.

P6 · **Berlin, 1.1.1846 beim älteren Professor Horkel.** [F späterer Bericht] Mahlzeit im Almanach; indexiertes Tagebuch nennt beide Grimm, Weisz und dessen Frau. [I] mögliche Identifikation des Professors; [O] Weisz' genaue Identität, Anschrift, Raum, weitere Personen, Sprache und direkte Grimm-Zeugnisse. Alternative Textschicht bestätigte diese Tagebuchstelle diesmal nicht. Später, keine Rolle oder Szene des 27.12. daraus ableiten.

Berliner *Britisch Hotel, unter den Linden* ist durch datierte Briefe belegt, Ankunft dort am 19.12. im Tagebuch berichtet. Dieses Hotel, die Grimm-Wohnung, das Kopenhagener Hotel du Nord und das Haus Savigny bleiben vier verschiedene räumliche Zusammenhänge. Keiner liefert einen Grundriß oder Zugangsvorschriften für P1. Der Anker schließt weder Episoden in anderen Orten ein noch legt er eine tatsächliche Abfolge der Lesungen fest. Die übrigen fünf Datensätze dienen der Begrenzung historischer Behauptungen, nicht als vorgeschriebene Szenen.

### Sprache, Rollen und Erfindung

Die vorgeschlagene gemeinsame Sprache des Plays ist de [I praktische Wahl], nicht die bezeugte mündliche Sprache des Abends [O]. Die geliehenen kanonischen Personas bleiben unverändert in de, de und da; Wissen vor dem 27. Dezember 1845 (bis einschließlich 26.12.). Jacob und Wilhelm sind zwei Personen. Alle drei haben die in ihren eigenen Quellen belegte und begrenzte sprachliche Reichweite; weder genaue Adressform noch Übersetzungsfähigkeit, Zuhören am Abend, Akzent, Dialekt oder private Gedanken sind aus Schriftquellen erschließbar. Schriftliche Formen nach DE-1845/DA-1845 nur für ihre belegte Umgebung; kein mechanisches Archaisieren, keine zwanghafte fehlerhafte Fremdsprache. Die tatsächlich gewählte Schreibung und jede authentisch angeführte Stelle, Sprachkennzeichnung oder erfundene sprachliche Entscheidung im Encoding vermerken. Die 1945/1974 usw. Ausgaben sind Belegträger früher Dokumente, kein Wissen der Figuren.

Die Ausgaben von 1835 und 1843, die unbenannte Bemerkung von 1844 und spätere Aussagen ergeben keine sichere Überlieferungskette, keine erwiesene direkte Übernahme und keine gesicherten privaten Motive von Jacob, Wilhelm oder Andersen. Keine der genannten Ausgaben ist als am Abend verwendete Ausgabe belegt. Die beiden Nebentitel des Abends sind historische Titelnennungen, keine Textwiedergabe oder Vorgabe einer Lesefolge. Historische Quelle nicht mit erfundenem Dialog verwechseln.

Die historischen Personen sind nicht Eigentum der Houses; nur deren kanonische Personas unterliegen der Ausleihe mit jeweils unveränderlichem vollständigem SHA und direktem Link; keine Kopie, Übersetzung oder Neufassung. Keine private frühere Owner-Arbeit übernommen. Keine historische oder künstlerische Absicht als Tatsache zuschreiben.

### Offene Quellen

Originale Tagebuch- und Briefautographe, eigenständiger Grimm-Bericht über den Abend, genaue 1845er Adressbucheinträge für Savigny/Horkel und Raumnachweis sowie Schoof-Originalseite nicht eingesehen; fehlender Zugang bedeutet nicht Nichtvorhandensein. Die Grimm-Dänisch-Draft-/Antwortquellen bleiben die in den House-Restrictions bezeichneten offenen Belege, nicht neue Kompetenzbehauptungen. Bei wesentlicher konkreter Frage zunächst Zugang im Team klären; vorhandene edierte Zeugen sind für den begrenzten Anker ausreichend. Kein späteres Ereignis zur Kenntnis der Rollen machen. Publication bleibt unentschieden.
```

### Publication metadata for the Sourcebook

Ids from Scene Shop's source register 115, version 1.5. Merge under `lore: 1` and `language: de`, and keep only publications the final Sourcebook cites. If an opened House or Pattern already declares the same id, copy its title, year and authors exactly. Undated sources stand in `Origin` only.

```yaml
publications:
  - id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    title: "H. C. Andersens Dagbøger III, 1845–1850"
    year: 1974
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://tekstnet.dk/facs/andersen-hc_almanakker/andersen-hc_almanakker.pdf"
    title: "H. C. Andersens Almanakker 1833–1873"
    year: 1990
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    title: "H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I"
    year: 1945
    authors:
      - name: "Hans Christian Andersen"
      - name: "Jonas Collin"
  - id: "url:https://runeberg.org/miteventyr/0395.html"
    title: "Mit Livs Eventyr"
    year: 1908
    authors:
      - name: "Hans Christian Andersen"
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
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=11007"
    title: "Hans Christian Andersen / Lina von Eisendecher. Briefwechsel"
    year: 2003
    authors:
      - name: "Hans Christian Andersen"
      - name: "Lina von Eisendecher"
  - id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=4660"
    title: "H. C. Andersens Album"
    year: 1980
    authors:
      - name: "Hans Christian Andersen"
  - id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    title: "Kinder und Hausmärchen, Zweiter Band"
    year: 1843
    authors:
      - name: "Jacob Grimm"
      - name: "Wilhelm Grimm"
  - id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    title: "Eventyr, fortalte for Børn, Første Hefte"
    year: 1835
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
  - id: "url:https://www.kb.dk/e-mat/dod/130021857301-bw.pdf"
    title: "Dansk Sproglære"
    year: 1841
    authors:
      - name: "C. C. Mønster"
```
````
