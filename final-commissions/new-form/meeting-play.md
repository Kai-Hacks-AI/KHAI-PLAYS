> **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by Tech Table (130b), Scene Shop (126 v1.1, 137, 115 v1.5) and Preview Panel (154).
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
| `plays/meeting-1845/play.md` | `title: ...`, `type: play`, `description: ...` (one-sentence English description), `language: de` | Entry point with `Estate` (says in sentences whose Personas are borrowed and on what terms; the front matter names both lenders and the three files, never `house.md`, and tells where the material comes from), `Name`, `Arc`, `Company`, `Triggers`, and `Stakes`. Never links to `rehearsals/`, `house.md`, or any other Play. |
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
- `Estate` says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs. No fixed line is required.

**Relations in the front matter.** Every path starts at the root of the repository. In `play.md`, `source` names the place where the Sourcebook tells the origin, and `uses` lists everything the Play needs, under `required` or `optional`:

```yaml
source: plays/meeting-1845/sourcebook.md#origin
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

Here `[F]` means the same as grade `A` in the packet below. The letters are for you alone. In every file you write, say in words what is attested, inferred, open or invented.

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
- **M3** [A individual letters] H.C. Andersen to Jonas Collin d.æ., 26 July 1844, Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I, ed. Topsøe-Jensen, Bom and Bøgh, København: Munksgaard, 1945, pp.246–247, SDU 3316; 22 Dec 1845, same edition p.276, SDU 3892/bib 2748; to Jonna Stampe, 27 Dec, SDU 3899 (digital edited edition undated in register). Language: da. Edited text, not the autograph. The latter (HCA Hus VI-25) reports Christmas Eve disappointment and the 26 Dec royal encounter, not the Grimms or the evening at Savigny's; the database's appended ALM line is not part of the letter, and the letter is dated correspondence only, not knowledge available before the evening or evidence of any participant/reading.
- **M4** [A retrospective record, O exact historical detail] Andersen, Mit Livs Eventyr, 1855 work, 1908 edition pp.385–387 (distinct from the earlier *Mit eget Eventyr uden Digtning* / Lorck 1847 German *Das Märchen meines Lebens ohne Dichtung*; do not relabel the 1908 Danish source or conflate the two autobiographies). Language: da. Visually consulted later recollection, not contemporary transcript: treats 1844 retrospectively and on p.387 also covers December 1845 only at a general, non-date-specific level (separate Bismark-Bohlen reception of Wilhelm and frequent meetings with both brothers, no exact date or Savigny reading details). Use only in research/source qualification, never character's later memory on the evening.
- **M5** [A secondary reporting depth] Kirsten Fenger, Brødrene Grimm – og deres danske bekendtskaber, Magasin fra Det Kongelige Bibliotek 27(3), 2014, pp.27–29. Language: da. Article text. Quoted passage of Jacob to Wilhelm 11 Aug 1844, Wilhelm Schoof, Unbekannte Briefe der Brüder Grimm, Bonn 1960, pp.354–355, Language: de, original edition page/autograph not inspected. No firsthand Grimm meeting diary here.
- **M6** [A correspondence and capacity witnesses] Andersen to Robert Schumann 29 Jul 1844 SDU 3319 (selected German passage; record catalogued da/de); to Lina von Eisendecher 28 Nov 1845 SDU 16994; Humboldt to Andersen 23 Dec 1845 SDU 17001. Language: de, edited digital letters, undated register; edited text, not autographs. Andersen diary III p.7, 14 Nov 1845, Language: da, reports prepared da/de readings. Jacob, Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede, Antiquarisk Tidsskrift 1843–45 pp.67–75, lecture 16 Sep 1844, Language: da, printed text; Wilhelm, Altdänische Heldenlieder: Balladen und Mährchen, Heidelberg: Mohr und Zimmer, 1811, Language: de, title/catalogue and scan-derived text. Separate individual evidence, not actual Meeting speech.
- **M7** [A biographical/institutional context] Friedrich Carl von Savigny, Deutsche Biographie gnd118605909; Marburg University Library, Savigny biography; SBB Berlin Grimm exhibition, Berlin section; SBB Karten und Stadtpläne, annotated 1850 city plan residence sequence; Sächsische Akademie archival authority Königlich Preußische Akademie der Wissenschaften. Language: de, Edition: online institutional descriptions, undated, text depth. Horkel, Deutsche Biographie 116990325, de undated text, comparison only. No site or building image used as 1845 observation.
- **M8** [A residence evidence, I connection to specific visit] Museum Odense, Udsigt fra mit vindue i Kjøbenhavn, paragraph beginning Affattelsestiden; Andersen og Grimur Thomsen, residential context. Language: da, Edition: online museum scholarship, undated, text depth. Copenhagen Hotel du Nord, Vingårdsstræde/Kongens Nytorv, residence 1 Dec 1838–13 May 1847. Berlin Hotel separately: M1 19 Dec arrival formulation britisch Hotel checked at indexed edition text depth. 20 Dec letter to Ludwig Ross, SDU 16999, Language: da, edited letter, undated register, and 22 Dec Danish letter (M3 SDU 3892, paragraph starting Grev Reventlou, giving Britisch Hotel, unter den Linden) support the lodging address. Neither hotel is the 27th venue.
- **M9** [A title-only collation, not an actual reading edition] Brüder Grimm, Kinder und Hausmärchen, Grosse Ausgabe, Fünfte, stark vermehrte und verbesserte Auflage. Göttingen: Dieterichische Buchhandlung, 1843, II, title and no.182 pp.433–435. Language: de. Andersen, Eventyr, fortalte for Børn, Første Hefte, Kjøbenhavn: Reitzel, Bianco Luno & Schneider, 1835, KB 130014824392 in 1837 collective binding, title and pp.42–44. Language: da. Visual edition collation. In German, collection titles in circulation by 1845 (*Märchen und Erzählungen für Kinder*, Jenssen 1839; Reuscher *Märchen*, Bd. 1, Berlin 1845) are not identical to the 1835 booklet (describe the original as *Andersens erstes dänisches Märchenheft von 1835*); pre-1846 German tale headings for *Prindsessen paa Ærten* remain wanted and are never silently equated with Grimm's *Die Erbsenprobe*. Only edition identities here, no textual material or inferred transmission. They do not prove which work a historically unidentified comment concerned, or that those editions were physically used on the 27th.
- **M10** [A dated register references] Heinrich Zeise to H.C. Andersen, 18 May 1845, SDU 19852, Language: de; Jacob Grimm, German correspondence, 3 Oct 1839, letter 6, printed p.166, Briefe der Brüder Grimm, collected Hans Gürtler, ed. Albert Leitzmann, Jena: Frommann, 1923, digitization 6596657 PDF p.169, Language: de (correspondent name omitted); Humboldt to Andersen 23 Dec SDU 17001, de; Andersen SDU 3319 (selected German passage; record catalogued da/de), 16904 (15 Aug 1844) and 16994 (both in the Andersen and Eisendecher correspondence, one edition), de; M3 da. Written forms from edited records, not actual speech. Title bibliography SDU Sneedronningen, original 1844 title record, Language: da, online catalogue (undated). 1837 Leitfaden catalogue, item 52218, a catalogue variant of the historical antiquarian society title, de catalogue only; the wording on the original title leaf is O.
- **M11** [A specific period textual variants] C.C. Mønster, Dansk Sproglære, Kjøbenhavn: C.A. Reitzel, 1841, §1 p.11 (PDF p.22), §21 p.24 (PDF p.35), §68 p.49 (PDF p.60), §69 p.50 (PDF p.61), KB digitization 130021857301-bw. Language: da. Visual edition, not oral dialect. Rask/Grimm dated letter texts and Andersen SDU registers as above. Grimm correspondence to Karl Lachmann, ed. Albert Leitzmann, Jena: Frommann, 1927 II, Jacob 5 Feb 1841 p.718, 13 Mar p.722; Wilhelm 20 Nov 1841 and 3 Jun 1844 p.908. Language: de; visual edition checks. Historical DE forms Thüre, gieng, Rath, Aeusserungen, ermuthigt, nothwendig, thaler individually witnessed in M9/M10 and correspondence; `gieng` stands in M9, vol. II, p.125, not in no.182, where p.433 prints `ging`. Do not equate any variant with a sound.

#### DATED FACTS AND PLACE LIMITS

- **M-F1** [A source-report, O Grimm-side] 26 Jul 1844 unintroduced Berlin encounter: Andersen reported nonrecognition and embarrassment, scholar familiar with Danish; contemporary M3 names no first name or title; M4 later names Jacob. I strong identification, O exact words, actual venue, feelings/motivation of Jacob, opportunity to meet Wilhelm (later report only). Neither admission nor direct copying established. M5 quoted Copenhagen letter does not independently corroborate this encounter.
- **M-F2** [A distinct reports, O convergence] 10 Aug 1844 Copenhagen almanac names visit by Grimm and Rafn; later memoir describes Jacob visiting while Andersen packed, not an independent dated second visit. O one vs two encounters, place beyond Copenhagen and likely lodging, response/language. M2 p.133, M4 pp.385–387, M5 pp.27–29. M8 residence only. No apology or dialogue attestation.
- **M-F3** [A report] 24 Dec 1845 diary visit to Jacob, discussion of tales; 25 Dec separate evening at Count Bismark-Bohlen's, Wilhelm present, Andersen describes favorable reading reception; envoy Count Desong is named only there. M1 pp.31,33 and M2 p.164. O other guests, exact language/response, earlier venue/address, Jacob's presence or absence on 25th; do not transfer the Count, envoy, or favorable response to the 27th.
- **M-F4** [A anchor report] 27 Dec 1845, evening at Savigny's, Berlin. Both Grimms were present per Andersen; he reports reading two works, other people unfamiliar to him ("en Deel Fremmede" — not foreign nationals), a younger Savigny experienced in Spain who offered a recommendation letter, and earlier wet/muddy weather and correspondence. M1 p.34, M2 p.164. A published original title Sneedronningen (1844); diary indexed one-e Snedronningen versus alternate transcription Sneedronningen (O autograph spelling — check against a facsimile or explicitly record the discrepancy as unresolved, never invent autograph spelling); second title Svinedrengen. Record order is not certain performance sequence. No actual reading edition or language of reading established (original published title is Danish; spoken/read version and language remain O). No physical book, translation, exact words, specific reactions, or guest roster established. German labels are not established 1845 printed titles or reading editions: *Die Schneekönigin* is attested in Heinrich Zeise, *Neue Mährchen*, II (Hamburg: Kittler, 1846; by-27-Dec-1845 German title witness wanted), and *Der Schweinehirt* is Andersen's own German rendering in SDU 3922 (14 Jan 1846, recalling a separate Potsdam reading; pre-cutoff printed title leaf wanted). Retain the Danish work titles in evidence prose, or use plain descriptions (*das Märchen von der Schneekönigin*, *das Märchen vom Schweinehirten*) when avoiding unverified period titles. These are historical titles only; no reading text is supplied.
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

- **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention and Playwright references say so.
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

1. `node playmaking/opera/skills/khai-playwright/scripts/check-object.ts` exits `0` on `play.md` (with `description:`) and every authored Play object (`place/*.md`, `piece/*.md`, `plot/*.md`, `pitch/*.md`, `persona/*.md`).
2. `node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts` exits `0` on every Play-local role under `plays/meeting-1845/persona/*.md` (if any).
3. `node playmaking/opera/shared/lang-check/lang-check.mjs --root .` (advisory) and `node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection`: `play.md` + linked Play-local files exit `0` (**search output for `LANG_INHERIT_UNRESOLVED`, expect none**; or zero `DETECT_MISMATCH` after explicit per-passage language declarations for marked Danish titles/quotes + one Casting line per unclear passage); `sourcebook.md` zero `DETECT_MISMATCH` + one Casting line per unclear passage (D19 ruling #1).
4. `node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/meeting-1845 --scope houses --scope patterns` exits `0` (`--scope houses` required for the 3 borrowed House Personas; `--scope patterns` required so borrowed Personas' links into Tongue/Language Patterns resolve cleanly), **AND confirm in the JSON output that every file of `plays/meeting-1845/` is listed under `"documents"`**. Any publication shared with another work carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year`, and `authors` (Scene Shop item 115 register). Default unscoped scan shows only the 2 known `structure-round-14` diagnostics and **one `legacy-lore` gap**.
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

Replace the two placeholder lines in `plays/meeting-1845/sourcebook.md` with these sections, word for word, and add the `sources` below to its front matter. The content is Scene Shop's text 126 v1.1 with the corrections of 137, now in whole sentences. The first six headings under `Restrictions` are P1 to P6, in this order. Afterwards check that every source and target named in the author's `Encoding` exists here.

```markdown
## Origin

Scene Shop ist das Team, das die Quellen für dieses Stück gesucht und gelesen hat. Zu jeder Quelle steht hier, was davon gelesen wurde und wofür sie taugt.

### H. C. Andersens Dagbøger III, 1845–1850

In diesem Tagebuch berichtet Andersen selbst von den Tagen in Berlin. Herangezogen sind die Einträge vom 14. November (S. 7, PDF-Seite 30), vom 19. Dezember (S. 27, aus dem Seitenversatz erschlossen, PDF-Seite 50), vom 24. Dezember (S. 31, PDF-Seite 54), vom 25. Dezember (S. 33, PDF-Seite 56), vom 27. Dezember (S. 34, PDF-Seite 57), vom 30. Dezember (S. 36, PDF-Seite 59) und vom 1. Januar 1846 (S. 38, PDF-Seite 61).

Scene Shop hat den edierten Text in einer durchsuchbaren Fassung gelesen und die Angaben aus dem Dezember mit einer zweiten durchsuchbaren Fassung verglichen, aber kein Autograph gesehen. Für den 19. Dezember ist die Scan-Seite 50 bestätigt, nicht die sichtbare Seitenzahl des Drucks. Der 1. Januar ist nur in der ersten Fassung geprüft. Belegt ist damit, was Andersen in seiner Zeit berichtet. Ein vollständiges Protokoll der Gespräche ist das nicht.

### H. C. Andersens Almanakker 1833–1873

Auch die Almanache geben Andersens eigenen Bericht wieder. Herangezogen sind die Seite 133 für den August 1844, die Seite 164 (PDF-Seite 176) für den Dezember 1845 und die Seite 169 (PDF-Seite 181) für den Januar 1846. Scene Shop hat den edierten Text gelesen. Da derselbe Mann auch das Tagebuch schrieb, ist der Almanach kein zweiter unabhängiger Zeuge.

### H. C. Andersens Brevveksling med Jonas Collin den Ældre og andre Medlemmer af det Collinske Hus, I

Zwei Briefe Andersens sind herangezogen, der vom 26. Juli 1844 (S. 246–247, SDU 3316) und der vom 22. Dezember 1845 (S. 276, SDU 3892). Scene Shop hat die edierten Briefe gelesen, keine Autographe. Belegt ist, was Andersen berichtet. Der erste Brief nennt weder den Vornamen des Grimm, den er besuchte, noch den Titel des Märchens, um das es ging. Der zweite belegt Kontakte und die Anschrift des Berliner Hotels, nicht aber die Gäste vom 27. Dezember.

### Brief an Jonna Stampe, 27.12.1845

Belegt ist ein datierter Brief, der unter der Signatur HCA Hus VI-25 geführt wird. Er handelt von der Enttäuschung am Heiligen Abend und von der königlichen Begegnung am 26. Dezember. Scene Shop hat den edierten Text gelesen, kein Autograph. Der Brief gibt Zusammenhang. Er sagt nichts darüber, ob die Brüder Grimm am Abend da waren oder was gelesen wurde. Die Almanachzeile, die in der Datenbank darunter steht, gehört nicht zum Brief. Der Tag steht fest, die Uhrzeit ist nicht gesichert.

### Mit Livs Eventyr

Belegt ist, wie Andersen sein Leben später selbst schilderte. Das Werk ist von 1855. Die frühere Lebensbeschreibung *Mit eget Eventyr uden Digtning*, die 1847 auf Deutsch als *Das Märchen meines Lebens ohne Dichtung* erschien, ist ein anderes Buch. Scene Shop hat die Seiten 385 bis 387 der dänischen Ausgabe von 1908 im Bild gesehen. Andersen blickt dort auf 1844 zurück. Auf Seite 387 kommt auch der Dezember 1845 vor, aber nur allgemein, ohne genaues Datum und ohne Einzelheiten zur Lesung bei Savigny. Das ist kein Dialog aus jener Zeit und keine Erinnerung, die es im Dezember 1845 schon gab. Dass er rückblickend Jacob nennt, darf nicht mit dem Bericht von 1844 gleichgesetzt werden, der keinen Vornamen nennt.

### Brødrene Grimm – og deres danske bekendtskaber

Dieser Aufsatz berichtet als Sekundärquelle. Scene Shop hat den Artikel gelesen. Jacobs Brief an Wilhelm vom 11. August 1844 steht darin nur als vermitteltes Zitat nach Wilhelm Schoof, *Unbekannte Briefe der Brüder Grimm*, Bonn 1960, S. 354–355. Weder diese Ausgabe noch das Autograph ist eingesehen. Einen eigenen, unabhängigen Bericht der Grimms über den 27. Dezember enthält der Aufsatz nicht.

### H. C. Andersens Brevveksling med Edvard og Henriette Collin, V: Kommentar

Hier geht es um eine Deutung. Scene Shop hat den Kommentar in einer durchsuchbaren Fassung gelesen. Er hält den jüngeren Savigny für Carl Friedrich von Savigny. Das ist eine spätere Zuordnung des Kommentators H. Topsøe-Jensen, denn das Tagebuch nennt keinen Vornamen. Sie darf nicht als gesichert übernommen werden.

### Om oldnordiske egennavne i en i Reichenau skreven necrolog fra det 9de og 10de aarhundrede

Belegt ist, dass der Text von Jacob Grimm gedruckt vorliegt. Scene Shop hat ihn gelesen. Er zeigt eine vorbereitete Leistung auf Dänisch. Er belegt weder eine sichere Fähigkeit zum freien Gespräch noch einen geprüften eigenen Entwurf noch eine Äußerung am 27. Dezember.

### Altdänische Heldenlieder: Balladen und Mährchen

Scene Shop hat Titel und Katalog sowie einen Text gelesen, der auf dem Scan beruht. Belegt ist, dass Wilhelm selbst dänischen Stoff ins Deutsche übersetzt und also schriftlich damit gearbeitet hat. Dass er Dänisch las, ist daraus erschlossen. Welche Sprache er am 27. Dezember sprach, sagt das Buch nicht.

### Hans Christian Andersen / Lina von Eisendecher. Briefwechsel

Belegt ist ein deutscher Brief Andersens vom 28. November 1845. Scene Shop hat ihn als edierten digitalen Brief gelesen, der zur Druckausgabe von 2003 gehört. Die gedruckte Seite ist nicht geprüft. Weitere Briefe aus der Zeit vor dem Stichtag stehen im Quellenregister. Autographe wurden nicht eingesehen. Daraus lässt sich ein zweckgerichteter schriftlicher Austausch erschließen. Welche Sprache am Abend gebraucht wurde, ist damit nicht nachgewiesen.

### Brief an Robert Schumann, 29.7.1844

Belegt ist ein Brief Andersens an Schumann. Scene Shop hat die edierte deutsche Passage des Briefs gelesen; der Katalog verzeichnet Dänisch und Deutsch. Der Brief zeigt, dass Andersen auf Deutsch schrieb und mit Schumann in Verbindung stand. Ein Protokoll eines Gesprächs ist er nicht.

### H. C. Andersens Album

Belegt ist ein deutscher Brief Humboldts an Andersen vom 23. Dezember 1845, den Scene Shop in der Edition gelesen hat. Er zeigt einzelne Formen von Anrede und Titel. Dass Humboldt am 27. Dezember dabei war, weist er nicht nach.

### Friedrich Carl von Savigny — Deutsche Biographie

Scene Shop hat den biographischen Text gelesen. Er belegt den Zusammenhang: Savigny war Rechtsgelehrter und Minister und hatte ein akademisches Umfeld. Dass er der Gastgeber war, ist erschlossen. Zusammen mit dem Brief vom 22. Dezember ist diese Zuordnung stark. Eine vollständige Liste der Gäste ergibt sich daraus nicht.

### Friedrich Carl von Savigny — Biographie

Scene Shop hat den Text der Universitätsbibliothek gelesen. Er belegt, dass Savigny mit der Revision der Gesetze zu tun hatte. Er belegt weder eine Anrede noch die Wohnadresse noch, wer am Abend da war.

### Grimm-Ausstellung: Berlin

Scene Shop hat den Text der Staatsbibliothek gelesen. Er belegt das wissenschaftliche Umfeld der beiden Brüder. Auf einzelne Gesprächspartner oder Gäste des Abends lässt er sich nicht übertragen.

### Karten und Stadtpläne — Grimm-Wohnsitze

Scene Shop hat die Folge der Wohnsitze gelesen. Belegt ist, dass die Grimms von 1841 bis 1846 in der Lennéstraße 8 wohnten. Ein Bild der Wohnung von 1844 oder 1845 ist das nicht. Ob der Besuch am 24. Dezember dort stattfand, bleibt offen.

### Horkel — Deutsche Biographie

Hier geht es um eine Deutung. Scene Shop hat den biographischen Text gelesen. Der ältere Professor Horkel, den die spätere Notiz nennt, könnte der hier beschriebene Mann sein. Dass er bei Savigny war, ist nicht belegt.

### Caroline Bardua — Biographie

Belegt ist eine Adresse aus früheren Jahren. Scene Shop hat den Text dazu gelesen. Für den 27. Dezember 1845 ist der Pariser Platz 3 damit nicht gesichert.

### Abhandlungen der Königlichen Akademie der Wissenschaften zu Berlin. Aus dem Jahre 1883.

Auch hier ist eine frühere Adresse belegt. Scene Shop hat die historische Textstelle zu dieser Wohnung gelesen. Welche Räume es 1845 gab, geht daraus nicht hervor.

### Udsigt fra mit vindue i Kjøbenhavn

Scene Shop hat den Text gelesen. Belegt ist, wo Andersen in Kopenhagen wohnte, nämlich vom 1. Dezember 1838 bis zum 13. Mai 1847 im Hotel du Nord. Wie das Zimmer aussah, in dem er Besuch empfing, lässt sich daraus nicht erschließen.

### H.C. Andersen og Grimur Thomsen

Scene Shop hat den Text gelesen. Belegt sind historische Angaben dazu, wo Andersen wohnte. Einen bestimmten Besuch oder dessen Umstände belegt der Text nicht.

### Brief an Ludwig Ross, 20.12.1845

Belegt ist ein dänischer Brief mit der Anschrift des Berliner Hotels, den Scene Shop in der Edition gelesen hat. Er stimmt mit dem Tagebuch vom 19. Dezember und dem Brief vom 22. Dezember überein. Das Hotel ist nicht der Ort des Abends bei Savigny.

### Kinder und Hausmärchen, Zweiter Band — Ausgabenidentität

Belegt ist die Ausgabe selbst. Scene Shop hat das Titelblatt und die Druckseiten früher im Bild kollationiert. Der Eintrag dient nur dazu, die Ausgabe zu bestimmen. Er behauptet nicht, dass die Geschichte oder eine bestimmte Ausgabe am Abend gelesen wurde, und er lässt keinen Schluss auf die Überlieferung zu.

### Eventyr, fortalte for Børn, Første Hefte — Ausgabenidentität

Belegt ist die Ausgabe selbst. Scene Shop hat das ursprüngliche Titelblatt und die Druckseiten früher im Bild kollationiert. Der Eintrag dient nur dazu, die Ausgabe zu bestimmen. Er behauptet nicht, dass am Abend daraus gelesen wurde, und er enthält keinen Text der Geschichte. Das Heft ist nicht dasselbe wie die deutschen Sammlungen, die bis 1845 erschienen, und seine Geschichte ist nicht dieselbe wie *Die Erbsenprobe* der Brüder Grimm. Auf Deutsch lässt es sich als Andersens erstes dänisches Märchenheft von 1835 beschreiben.

### Sneedronningen — Titelbibliographie

Belegt ist der Titel. Scene Shop hat die Bibliographie gelesen. Der Originaltitel hat zwei e. In der ersten durchsuchbaren Fassung des Tagebuchs steht er am 27. Dezember mit einem e, in der zweiten mit zwei. Wie Andersen selbst schrieb, lässt sich daraus nicht schließen.

### Briefwechsel der Brüder Jacob und Wilhelm Grimm mit Karl Lachmann, II

Belegt ist geschriebene Sprache. Scene Shop hat die genannten Druckseiten im Bild gesehen, keine Autographe: von Jacob den Brief vom 5. Februar 1841 (S. 718) und den vom 13. März 1841 (S. 722), von Wilhelm die Briefe vom 20. November 1841 und vom 3. Juni 1844 (beide S. 908). Die beiden Verfasser bleiben getrennt. Die Briefe zeigen eine wechselnde Schreibung der Substantive und schriftliche Anreden, nicht aber, wie man sich am Abend ansprach. Aus Jacobs Brief vom 5. Februar 1841 sind nur vier Beispiele vorsichtig geprüft, nämlich „freund“, „brief“, „grundstein“ und „thaler“.

### Briefe der Brüder Grimm

Belegt ist geschriebene Sprache. Scene Shop hat in dieser Edition einen deutschen Brief Jacobs von 1839 gelesen, im Digitalisat 6596657 auf der PDF-Seite 169. An wen er ging, ist in diesem Eintrag nicht gesichert. Eine gesprochene Anrede belegt er nicht.

### Dansk Sproglære

Belegt ist geschriebene Sprache. Scene Shop hat vier Druckseiten im Bild geprüft und zuvor einige Paradigmen in ausgewähltem Umfang. Eine Grammatik bezeugt nicht, wie jemand klang. Sie stützt nur Schreibung und Pronomen für das schriftliche Register.

## Restrictions

Dieses Buch unterscheidet in Worten, was eine Quelle belegt, was daraus erschlossen ist, was offen bleibt und was für das Stück erfunden wurde. „Belegt“ heißt, dass eine Quelle es berichtet. Es heißt nicht, dass das Berichtete bewiesen ist.

### Berlin, der Abend des 27. Dezember 1845 bei Savigny

Andersen berichtet selbst, dass beide Brüder Grimm da waren. Er berichtet von zwei vorgelesenen Werken. Das eine heißt in der ersten durchsuchbaren Fassung des Tagebuchs *Snedronningen* und in der zweiten *Sneedronningen*, das andere *Svinedrengen*. Er nennt eine Anzahl von Menschen, die ihm unbekannt waren und nicht unbedingt Ausländer. Er nennt auch einen jüngeren Savigny, der Spanien kannte, und ein Empfehlungsschreiben, das ihm angeboten wurde. Nasses, schmutziges Wetter und Briefe verzeichnet er früher am selben Tag, was im Haus nicht spürbar gewesen sein muss. Die Reihenfolge der Notiz ist keine gesicherte Reihenfolge der Ereignisse.

Erschlossen ist, dass Friedrich Carl von Savigny der Gastgeber war und dass es sich um eine gelehrte häusliche Geselligkeit handelte. Die datierten Beziehungen und Ämter legen das nahe.

Offen bleiben die genaue Uhrzeit, die Dauer, die Liste der Gäste, Verwandtschaft und Vorname des jüngeren Mannes, die genaue Berliner Anschrift im Jahr 1845, der Zugang, der Raum, die Einrichtung, die Kleidung, die Speisen, die Gegenstände und die tatsächlichen Reaktionen. Der Pariser Platz 3 ist nur für frühere Jahre belegt. Eine Beschuldigung, eine vorgegebene Entschuldigung, ein königlicher Gast, eine Mahlzeit oder eine private Unterredung wird nicht behauptet. Nicht gesichert ist, welche Ausgabe oder welches Buch benutzt wurde, in welcher Sprache gelesen und gesprochen wurde, ob übersetzt wurde, was wörtlich gesagt wurde und wie Andersen die Titel mit eigener Hand schrieb. Für *Sneedronningen* und *Svinedrengen* ist bisher kein deutscher Titel nachgewiesen, der bis zum 27. Dezember 1845 gedruckt war. Gesichert sind die dänischen Titel. Auf Deutsch kann man vom Märchen von der Schneekönigin und vom Märchen vom Schweinehirten sprechen, ohne einen Titel zu behaupten.

### Berlin, die Wohnung der Grimms, Juli 1844 und 24. Dezember 1845

Belegt ist, dass der Bericht vom 26. Juli 1844 nur einen Grimm nennt, ohne Vornamen. Die späteren Memoiren nennen Jacob, und diese Zuordnung ist erschlossen. Offen bleiben die genauen Worte, die Absichten, die Identität der Person im frühen Bericht und der Zugang. Dass die Grimms in der Lennéstraße 8 wohnten, ist als Zusammenhang belegt. Dass der Besuch dort stattfand, ist erschlossen und für den 24. Dezember nicht gesichert. Belegt ist wieder Andersens Bericht, dass er am 24. Dezember Jacob besuchte und mit ihm über Märchen sprach. Daraus folgen weder ein zweiter Besuch am 27. Dezember noch die Form eines Raums noch eine zusätzliche Rolle.

### Kopenhagen, August 1844

Belegt ist Andersens Bericht im Almanach, der am 10. August Grimm und Rafn nennt. Spätere Memoiren beschreiben einen Besuch, während er packte. Das Hotel du Nord gehört zu seinem Wohnen in Kopenhagen und ist nicht der Berliner Gasthof. Dass der später geschilderte Besuch dort stattfand, ist als wahrscheinlich erschlossen. Offen bleibt, ob es ein Besuch war oder zwei, wo genau er war, was gesprochen wurde und wie jemand reagierte. Weder Versöhnung noch Feindschaft ist eine historische Tatsache.

### Berlin, 25. Dezember 1845 bei Graf Bismark-Bohlen

Belegt ist Andersens Bericht, dass Wilhelm da war und eine Lesung gut aufgenommen wurde. Graf Desong wird nur für diesen anderen Abend genannt. Offen bleibt, ob Jacob da war, wer genau der Gastgeber war und wo er wohnte, wer sonst kam, in welcher Sprache gelesen wurde und welche weiteren Reaktionen es gab. Weder die Gäste noch die Reaktion noch das Zimmer gehören zum 27. Dezember.

### Berlin, 30. Dezember 1845 bei Savigny

Belegt ist ein späterer Bericht über eine andere Mahlzeit und eine andere Lesung, bei der sich Andersen nach eigenen Worten unbehaglich fühlte. Offen bleibt, ob die Brüder Grimm da waren, wie die Räume beschaffen waren und ob es dieselben waren. Für die Stimmung oder die Reaktionen am 27. Dezember belegt das nichts. Die Stelle hilft nur, die Quellen gegeneinander zu prüfen, und die Rollen wissen nichts davon.

### Berlin, 1. Januar 1846 beim älteren Professor Horkel

Belegt ist ein späterer Bericht. Der Almanach nennt eine Mahlzeit, und das Tagebuch nennt in der ersten durchsuchbaren Fassung beide Grimm, Weisz und dessen Frau. Wer der Professor war, ist nur als Möglichkeit erschlossen. Offen bleiben, wer Weisz genau war, die Anschrift, der Raum, weitere Personen, die Sprache und ein direktes Zeugnis der Grimms. An der zweiten Fassung ließ sich diese Stelle des Tagebuchs nicht bestätigen. Der Abend liegt später. Aus ihm folgt keine Rolle und keine Szene für den 27. Dezember.

### Vier verschiedene Orte

Das Berliner *Britisch Hotel, unter den Linden* ist durch datierte Briefe belegt, und das Tagebuch berichtet von der Ankunft dort am 19. Dezember. Dieses Hotel, die Wohnung der Grimms, das Kopenhagener Hotel du Nord und das Haus Savigny bleiben vier verschiedene räumliche Zusammenhänge. Keiner von ihnen liefert einen Grundriss oder Vorschriften für den Zugang zum Abend des 27. Dezember. Dieser Abend schließt weder Episoden an anderen Orten ein noch legt er eine tatsächliche Folge der Lesungen fest. Die übrigen fünf Zusammenhänge begrenzen, was historisch behauptet werden darf. Sie schreiben keine Szenen vor.

### Sprache, Rollen und Erfindung

Deutsch ist als gemeinsame Sprache des Stücks vorgeschlagen; das ist eine praktische Wahl, kein Nachweis des Könnens der drei oder der Sprache des Abends. Welche Sprache am Abend wirklich gesprochen wurde, ist nicht bezeugt und bleibt offen. Die geliehenen kanonischen Personas bleiben unverändert, die beiden der Brüder auf Deutsch und die von Andersen auf Dänisch. Ihr Wissen reicht bis einschließlich 26. Dezember 1845. Jacob und Wilhelm sind zwei Personen. Alle drei haben die sprachliche Reichweite, die ihre eigenen Quellen belegen und begrenzen. Aus geschriebenen Quellen lässt sich nicht erschließen, wie sie einander genau ansprachen, ob sie übersetzen konnten, wer am Abend zuhörte, welchen Akzent oder Dialekt sie hatten und was sie für sich dachten.

Schriftliche Formen des Deutschen und des Dänischen um 1845 gelten nur für die Umgebung, für die sie belegt sind. Das Stück altertümelt nicht um jeden Preis, und niemand macht in der fremden Sprache Fehler, nur weil sie ihm fremd ist. Welche Schreibung gewählt ist, welche Stellen echte Zitate sind, wo die Sprache wechselt und was an der Sprache erfunden ist, steht im Abschnitt „Encoding“. Die Ausgaben von 1945, 1974 und anderen späteren Jahren überliefern frühe Dokumente. Sie sind kein Wissen der Figuren.

Die Ausgaben von 1835 und 1843, die Bemerkung von 1844 ohne Vornamen und spätere Aussagen ergeben keine sichere Kette der Überlieferung, keine erwiesene direkte Übernahme und keine gesicherten privaten Motive von Jacob, Wilhelm oder Andersen. Von keiner der genannten Ausgaben ist belegt, dass sie am Abend benutzt wurde. Die beiden Titel des Abends sind historisch genannt. Sie geben keinen Text wieder und schreiben keine Folge der Lesungen vor. Eine historische Quelle darf nicht mit erfundenem Dialog verwechselt werden.

Die historischen Personen gehören den Houses nicht. Ausgeliehen sind nur die Personas, die dort geschrieben wurden. Das Stück verweist für jede Persona unmittelbar auf die unveränderliche Fassung und nennt dafür den vollständigen Git-Commit. Niemand kopiert, übersetzt oder überarbeitet sie. Aus privaten früheren Arbeiten des Owners ist nichts übernommen. Keinem der drei wird eine Absicht als Tatsache zugeschrieben, weder eine historische noch eine künstlerische.

### Offene Quellen

Nicht eingesehen sind die Autographe von Tagebuch und Briefen, ein eigener Bericht der Grimms über den Abend, die genauen Einträge für Savigny und Horkel im Adressbuch von 1845, ein Nachweis des Raums und die Originalseite bei Schoof. Dass der Zugang fehlt, heißt nicht, dass es sie nicht gibt. Die Entwürfe oder Antworten der Grimms auf Dänisch bleiben offen, wie es die Houses in ihren Sourcebooks beschreiben. Sie begründen keine neue Behauptung über ihr Können. Kommt es auf eine bestimmte Frage an, so wird zuerst der Zugang im Team geklärt. Für den begrenzten Abend reichen die edierten Zeugen aus. Kein späteres Ereignis wird zum Wissen der Rollen. Ob das Stück je veröffentlicht wird, ist nicht entschieden.
```

### Sources for the front matter of the Sourcebook

Merge under `lore: 1` and `language: de`:

```yaml
sources:
  - section: "h-c-andersens-dagbøger-iii-18451850"
    id: "url:https://tekstnet.dk/facs/andersen-hc_dagboeger_03/andersen-hc_dagboeger_03.pdf"
    language: da
    edition: "Helga Vang Lauridsen und Tue Gad (Hrsg.), København: G.E.C. Gads Forlag, 1974"
  - section: "h-c-andersens-almanakker-18331873"
    id: "url:https://tekstnet.dk/facs/andersen-hc_almanakker/andersen-hc_almanakker.pdf"
    language: da
    edition: "Helga Vang Lauridsen und Kirsten Weber (Hrsg.), 1990"
  - section: "h-c-andersens-brevveksling-med-jonas-collin-den-ældre-og-andre-medlemmer-af-det-collinske-hus-i"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=2748"
    language: da
    edition: "H. Topsøe-Jensen, Kaj Bom und Knud Bøgh (Hrsg.), København: Ejnar Munksgaard, 1945"
  - section: "brief-an-jonna-stampe-27121845"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=3899"
    language: da
    edition: "undated SDU Brevbase, bearbeiteter Brief 3899, H.C. Andersens Hus VI-25"
  - section: "mit-livs-eventyr"
    id: "url:https://runeberg.org/miteventyr/0395.html"
    language: da
    edition: "Werk von 1855, Ausgabe 1908, S.385–387"
  - section: "brødrene-grimm--og-deres-danske-bekendtskaber"
    id: "doi:10.7146/mag.v27i3.66147"
    language: da
    edition: "Kirsten Fenger, Magasin fra Det Kongelige Bibliotek 27(3), 2014, S.27–43, hier S.27–29"
  - section: "h-c-andersens-brevveksling-med-edvard-og-henriette-collin-v-kommentar"
    id: "url:https://tekstnet.dk/facs/andersen-hc_breve-collin_5/andersen-hc_breve-collin_5.pdf"
    language: da
    edition: "Kommentar zu H. C. Andersens Brevveksling med Edvard og Henriette Collin, V, von H. Topsøe-Jensen, C. Behrend und H. Topsøe-Jensen (Hrsg.), København: Levin & Munksgaard, 1936, S.133/PDF141, Brief 159, II 44,30"
  - section: "om-oldnordiske-egennavne-i-en-i-reichenau-skreven-necrolog-fra-det-9de-og-10de-aarhundrede"
    id: "url:https://upload.wikimedia.org/wikipedia/commons/8/86/Antiquarisk_tidsskrift_%28IA_gri_33125013379710%29.pdf"
    language: da
    edition: "Antiquarisk Tidsskrift 1843–1845, S.67–75, Vortrag 16.9.1844"
  - section: "altdänische-heldenlieder-balladen-und-mährchen"
    id: "url:https://www.kb.dk/e-mat/dod/115308005980-bw.pdf"
    language: de
    edition: "Wilhelm Carl Grimm, Heidelberg: Mohr und Zimmer, 1811"
  - section: "hans-christian-andersen--lina-von-eisendecher-briefwechsel"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=11007"
    language: de
    edition: "Hans Christian Andersen / Lina von Eisendecher. Briefwechsel, Paul Raabe und Erik Dal (Hrsg.), Göttingen: Wallstein, 2003; SDU16994, 28.11.1845, edierter digitaler Brief; gedruckte Seitenzahl nicht geprüft"
  - section: "brief-an-robert-schumann-2971844"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=3319"
    language: de
    edition: "SDU Brevbase, bearbeiteter Brief 3319, 29.7.1844, undated digitale Ausgabe"
  - section: "h-c-andersens-album"
    id: "url:https://andersen.sdu.dk/forskning/bib/bibpost.html?BibID=4660"
    language: de
    edition: "Kåre Olsen, Helga Vang Lauridsen und Kirsten Weber (Hrsg.), København: Lademann, 1980, S.160, SDU17001, Humboldt an Andersen 23.12.1845"
  - section: "friedrich-carl-von-savigny--deutsche-biographie"
    id: "url:https://www.deutsche-biographie.de/gnd118605909.html"
    language: de
    edition: "undated biographischer Online-Eintrag"
  - section: "friedrich-carl-von-savigny--biographie"
    id: "url:https://www.uni-marburg.de/de/ub/forschen/historische-bestaende/friedrich-carl-von-savigny/biographie"
    language: de
    edition: "undated Universitätsbibliothek Marburg"
  - section: "grimm-ausstellung-berlin"
    id: "url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/berlin"
    language: de
    edition: "undated Staatsbibliothek zu Berlin"
  - section: "karten-und-stadtpläne--grimm-wohnsitze"
    id: "url:https://staatsbibliothek-berlin.de/die-staatsbibliothek/abteilungen/kinder-und-jugendbuecher/aktuelles/ausstellung/spuren-im-stadtbild/karten-und-stadtplaene"
    language: de
    edition: "undated Staatsbibliothek zu Berlin, rückblickend annotierter Stadtplan 1850"
  - section: "horkel--deutsche-biographie"
    id: "url:https://www.deutsche-biographie.de/116990325.html"
    language: de
    edition: "undated biographischer Online-Eintrag"
  - section: "caroline-bardua--biographie"
    id: "url:https://www.diegeschichteberlins.de/geschichteberlins/persoenlichkeiten/persoenlichkeiteag/784-bardua-caroline.html"
    language: de
    edition: "undated Die Geschichte Berlins, biographischer Text"
  - section: "abhandlungen-der-königlichen-akademie-der-wissenschaften-zu-berlin-aus-dem-jahre-1883"
    id: "url:https://upload.wikimedia.org/wikipedia/commons/e/ed/Abhandlungen_der_K%C3%B6niglichen_Akademie_der_Wissenschaften_zu_Berlin._Aus_dem_Jahre_1883._%28IA_abhandlungenderk1883deut%29.pdf"
    language: de
    edition: "Abhandlungen der Königlichen Akademie der Wissenschaften zu Berlin. Aus dem Jahre 1883, Berlin, Verlag der Königlichen Akademie der Wissenschaften, 1884, PDF S.43"
  - section: "udsigt-fra-mit-vindue-i-kjøbenhavn"
    id: "url:https://museumodense.dk/udgivelser/udsigt-fra-mit-vindue-i-kjoebenhavn/"
    language: da
    edition: "undated Museum Odense, Museumsbeitrag, Absatz Affattelsestiden"
  - section: "hc-andersen-og-grimur-thomsen"
    id: "url:https://museumodense.dk/udgivelser/h-c-andersen-og-grimur-thomsen/"
    language: da
    edition: "undated Museum Odense, Museumsbeitrag"
  - section: "brief-an-ludwig-ross-20121845"
    id: "url:https://andersen.sdu.dk/brevbase/brev.html?bid=16999"
    language: da
    edition: "undated SDU edierter Brief 16999"
  - section: "kinder-und-hausmärchen-zweiter-band--ausgabenidentität"
    id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    language: de
    edition: "Grosse Ausgabe. Fünfte, stark vermehrte und verbesserte Auflage. Göttingen: Dieterichische Buchhandlung, 1843, II, Nr.182, S.433–435"
  - section: "eventyr-fortalte-for-børn-første-hefte--ausgabenidentität"
    id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    language: da
    edition: "Kjøbenhavn: C.A. Reitzel, Bianco Luno & Schneider, 1835, S.42–44, KB 130014824392 in Sammelband von 1837"
  - section: "sneedronningen--titelbibliographie"
    id: "url:https://andersen.sdu.dk/studie/litteraturlister/snedronningen.html"
    language: da
    edition: "undated SDU Online-Bibliographie zur Originalausgabe 1844"
  - section: "briefwechsel-der-brüder-jacob-und-wilhelm-grimm-mit-karl-lachmann-ii"
    id: "url:https://digital.ub.uni-paderborn.de/ihd/content/titleinfo/6737470"
    language: de
    edition: "Albert Leitzmann (Hrsg.), Jena: Frommann, 1927; S.718 (5.2.1841), S.722 (13.3.1841), S.908 (20.11.1841 und 3.6.1844)"
  - section: "briefe-der-brüder-grimm"
    id: "url:https://digital.ub.uni-paderborn.de/ihd/content/structure/6595629"
    language: de
    edition: "Hans Gürtler gesammelt, Albert Leitzmann (Hrsg.), Jena: Frommann, 1923; deutscher Brief Jacobs 1839, Digitalisat 6596657, PDF S.169"
  - section: "dansk-sproglære"
    id: "url:https://www.kb.dk/e-mat/dod/130021857301-bw.pdf"
    language: da
    edition: "C.C. Mønster, Kjøbenhavn: C.A. Reitzel, 1841, §1 S.11, §21 S.24, §§68–69 S.49–50; Verbparadigmen PDF S.75–76"
```

### Publication metadata for the Sourcebook

Ids from Scene Shop's source register 115, version 1.5. Merge under `lore: 1` and `language: de`, and keep only publications the final Sourcebook cites. If an opened House or Pattern already declares the same id, copy its title, year and authors exactly. Undated sources stand in `Origin` and in `sources` only.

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
