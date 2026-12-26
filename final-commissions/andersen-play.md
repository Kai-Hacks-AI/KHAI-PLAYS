> **Status:** draft for the Owner. Not authorized. Prepared by Tech Table (130a), Scene Shop (103 v2.1, 115 v1.5) and Preview Panel (154).
>
> **Part 1 only goes to the author.** Part 2 is for the operator and graders, and never enters an author prompt or workspace. The author never gets this issue as a whole.

Parent: #332. Needs: the lens `patterns/andersen/` opened with its evaluation.

### Part 1: author-facing commission

````markdown
## Commission

Author one original **Danish-language (`da`) literary Play** at `plays/<andersen-play-slug>/`, binding the opened reusable Andersen authorial lens Pattern at `patterns/andersen/`, which the Play cannot do without. Write natively in Danish — never translate from another language.

Work in a standalone session on this Play alone. You receive only this brief (with the Sourcebook text at its end), the tale pages named below, and these four opened lens files only: `patterns/andersen/play.md`, `patterns/andersen/position/narrator.md`, `patterns/andersen/process/telling.md`, and `patterns/andersen/pitch/andersen.md`. Do not read or link to `patterns/andersen/sourcebook.md`, `patterns/andersen/rehearsals/`, any other Play, any rehearsal folder, or any House overview file (`house.md`).

No Publication is named, planned, or counted by this commission.

### Scope & file tree

Exact `<andersen-play-slug>` is assigned at registration. For Play-local roles use `persona/` (`personas/` is the House form).

| File | YAML front matter | Role |
|---|---|---|
| `plays/<andersen-play-slug>/play.md` | `title: ...`, `type: play`, `description: ...` (one-sentence English description), `language: da` | Entry point; names `patterns/andersen/` and all Play-local objects as its material (`place/`, `piece/`, `plot/`, `pitch/`, `persona/`). Never links to another Play, `rehearsals/`, or `house.md`. |
| `plays/<andersen-play-slug>/persona/*.md` | `title: ...`, `type: persona`, `language: da` | Original Play-local roles (each playable from its own file: clear want + obstacle, **F4** / **O5**). Never Jacob Grimm, Wilhelm Grimm, or Hans Christian Andersen (**O9**). |
| `plays/<andersen-play-slug>/place/*.md` | `title: ...`, `type: place`, `language: da` | Play-local place object(s), as used by the Play. |
| `plays/<andersen-play-slug>/piece/*.md` | `title: ...`, `type: piece`, `language: da` | Play-local piece object(s), as used by the Play. |
| `plays/<andersen-play-slug>/plot/*.md` | `title: ...`, `type: plot`, `language: da` | Play-local plot object(s), as used by the Play. |
| `plays/<andersen-play-slug>/pitch/*.md` | `title: ...`, `type: pitch`, `language: da` | Play-local pitch object(s), as used by the Play. |
| `plays/<andersen-play-slug>/sourcebook.md` | `lore: 1`, `language: da` | `Origin` citing **Andersen, *Prindsessen paa Ærten*, *Eventyr, fortalte for Børn*, Første Hefte, Kjøbenhavn 1835, pp. 42–44** plus any selected entries from the material pool below; `Restrictions` keeping tale transmission open (**O8**); `Encoding` naming the single spelling choice (**F2**) and listing every borrowed, changed, and invented element (**O7**). |

### Supplied material

1. **Tale pages supplied with this brief:** You receive the pages of **Andersen, *Prindsessen paa Ærten*, *Eventyr, fortalte for Børn*, Første Hefte, Kjøbenhavn 1835, pp. 42–44** alongside this brief. The witness is the Royal Danish Library copy 130014824392: the original booklet of 1835, bound in a collective volume of 1837. Title leaf PDF p. 16; printed pp. 42–44 are PDF pp. 59–61. The date is 1835, not the date of the collective volume, and no later edition replaces the print. You receive them so you can confirm new wording (**O6**) and list every borrowed, changed, and invented element in `sourcebook.md` (**O7**).
2. **Nonbinding period material pool (`D01`–`D10`, paraphrased entries only — no linked web pages):** None of the entries below is a premise, plot, mandatory setting, or ending; choose freely from or outside them. An entry cannot be combined with a later entry at an earlier date. Where a source is a later institutional history, later events are not available to the characters.

| ID | Place | Dated event or period circumstance (A, unless graded I) | O — not established here |
|---|---|---|---|
| D01 | Rural Denmark and market towns | 1814 school reforms: regular schooling prescribed from roughly age seven to confirmation, with separate regulations for rural schools, boroughs, and Copenhagen. | Actual attendance, specific school building, local calendar, literacy or ability of individual children. Distinguish rules from practice. |
| D02 | København, Kongens Nytorv | 1748: publicly accessible theatre opened there; building altered in 1774; remained a major theatre institution in the first half of the 19th century, with dramatic and translated repertoires. | Which performance occurred on a selected 1845 day, attendance, access cost, stage plan, dressing rooms, personnel. Not present-day Gamle Scene; no named writer as role. |
| D03 | København, Den polytekniske Læreanstalt | 5 Nov 1829: technical educational institution inaugurated; a course based on natural science, with modest means. | Actual admission, courses on a date, classroom/technical equipment, access for an invented role. No historically named staff included. |
| D04 | Storebælt; Kalundborg–Aarhus | 1828 steamship connection across Storebælt; 1834 mail steamship introduced between Kalundborg and Aarhus. Two routes distinct from later rail services. | Sailing days, ship identity or deck plan, weather, delayed mail, fares, individual itineraries. |
| D05 | Roskilde and Viborg (kingdom); Slesvig and Itzehoe (duchies) | 1834 ordinances for four advisory provincial assemblies, first meetings 1835–36; property-linked male franchise. Advisory rather than parliamentary government; Viborg debates published in Stændertidende. | Local petition and exact regulations, delegates, actual debate at a chosen place/date, who could attend. No 1849 parliament projected backwards. |
| D06 | København municipality | 1 Jan 1840 ordinance formed the basis for elected municipal representation; first meeting of Borgerrepræsentationen 23 Apr 1840. | Powers, election qualification, local dispute, procedure, specific meeting other than establishment. |
| D07 | København, just beyond the old ramparts | 15 Aug 1843: public amusement garden Tivoli opened on former military land outside the city's ramparts. | Exact 1843/45 attractions, prices, hours, music, paths, workers, visitors. Not a literary source or premise. |
| D08 | Altona–Kiel, Duchy of Holstein (within the 1844 Danish monarchy, not today's Denmark) | 1844: railway opened between the two towns. Copenhagen–Roskilde not yet in service in 1845 (later opening is a source-side exclusion, not character foreknowledge). | Schedule, fees, station, customs, actual language of staff/travellers. No assumption of rail travel in Zealand or Danish-only speech in Holstein. |
| D09 | København | 1845 census organized persons by household and recorded names, age, household position, and occupation; birthplaces appear from 1845. Source infrastructure, not a cast roster. | Specific district/household, occupation distributions, counts, living conditions. No real household imported. |
| D10 | København, municipal street lighting | **Grade I (negative period constraint):** by 1845 the later municipal gas-street-light system had not yet been introduced (first city-wide municipal gas-light inauguration 4 Dec 1857; later date not available to characters; not a categorical claim about every earlier lamp or private experiment). **Background only, never the Play's subject** — do not make a lamp's retirement/replacement or the coming of gaslight the subject; no 1857 event in an 1845 Play. | Exact earlier street lighting, fixtures, private experimental gas or supply, local nighttime practice. |

### How the files are written

The chapters are prose. They read like something a person wrote for a company of actors, never like a specification.

- Write no labels, pointer lines or lists of files in the chapters. Technical relations go into the front matter.
- `Taxonomy` and `Owner` are whole sentences too, for example "En ældre kvinde, der kender alle i huset." and "Hun hører til stykket [stykkets titel](../play.md) og findes ikke uden for det." The examples show the form only; don't use the person.
- Put a link on words that the sentence needs anyway. Take the link away, and the sentence must still read naturally. Never show a file name or a path as link text.
- Name a work from another language by its published title in the language of the file, if the supplied text gives one. Otherwise describe it in natural words. Never make up a title that looks like a real edition. The exact original title belongs in `sourcebook.md`. The foreign title appears on stage only when a character says it or sees it.
- One fixed line stays for now, because the checker needs it: in `Estate`, `Source: [title of the Sourcebook](sourcebook.md#origin)`.

**Relations in the front matter.** Every path starts at the root of the repository. In `play.md`, `uses` lists everything the Play needs, under `required` or `optional`:

```yaml
uses:
  required:
    - patterns/andersen/play.md
    - plays/<andersen-play-slug>/plot/<file>.md
    - plays/<andersen-play-slug>/persona/<file>.md
```

Every other file except the Sourcebook names its Play: `owner: plays/<andersen-play-slug>/play.md`. A file that itself depends on another file lists that one under its own `uses`.

### Requirements (`O1–O10`, `V7`, `F1–F5`)

#### Its own work, not a retelling (`O1–O10`)

- **O1 — Own question:** State a distinct one-sentence Play question different from the tale's question, supported by a quoted line from the Play.
- **O2 — Someone decides, and it matters:** Include a decision absent from the tale, with two playable outcomes leading to different ends.
- **O3 — Events aren't the tale's events:** The Play's ending cannot follow from the tale's events alone; without O2's decision there is no Play.
- **O4 — Understandable without the tale:** Make clear who wants what from whom so the Play stands on its own before anyone opens the source tale.
- **O5 — People, not figures:** Give each main role a want and an obstacle written directly in that role's own file (`persona/*.md`).
- **O6 — New wording:** Write fresh prose; avoid shared runs of more than 8 words with *Prindsessen paa Ærten* except marked quotations.
- **O7 — What is taken over is named:** In `sourcebook.md` `## Encoding`, list every borrowed, changed, and invented element; leave nothing unrecorded.
- **O8 — Tale origin kept open:** In `sourcebook.md` `## Restrictions`, leave transmission between tales open; credit neither author with copying the other.
- **O9 — Author isn't on stage:** Cast no Jacob Grimm, Wilhelm Grimm, or Hans Christian Andersen character, and write no line about what they meant.
- **O10 — Independent of *The Meeting* & earlier work:** Include no scene, person, or room of *The Meeting*; **the year 1845 itself is allowed**. Confirm in `sourcebook.md` that no private or earlier Owner work was copied.

#### Choice grounded in character (`V7`)

- **V7:** The decision required by **O2** comes from a character's own want, never from *"that is how such tales end"*.

#### Language and form (`F1–F5`)

- **F1:** Native Danish (`da`), never translated.
- **F2:** One single stated spelling choice in `sourcebook.md` `## Encoding`: present-day spelling, unless `Encoding` gives a reason (old spelling inside marked source quotations is not an error).
- **F3:** Complete `sourcebook.md` (`Origin` cites the exact 1835 edition and pages; `Restrictions` and `Encoding` are complete).
- **F4:** Every role is playable from its own file alone (`persona/*.md`).
- **F5:** Zero Publications named, planned, or counted.

### House Persona loan contract & author exclusion

- Never cast or loan **Jacob Grimm**, **Wilhelm Grimm**, or **Hans Christian Andersen**.
- If you borrow any non-author reusable House Persona, follow the non-transfer loan contract:
  - name the lender and one full Git revision in the front matter of `play.md`, `lenders: { <house-slug>-house: <full Git SHA> }`, and the file itself under `uses` (never `house.md`);
  - say in `Estate`, in a sentence, whose Persona it is and on what terms you use it;
  - never copy, translate, or rewrite the canonical file.
- Otherwise keep all roles as original Play-local files under `plays/<andersen-play-slug>/persona/`.

### Sourcebook text supplied for this Play

Use these two sections as the start of `plays/<andersen-play-slug>/sourcebook.md`. Keep only the historical rows you really use, and remove the sentence about unused choices. Don't add sources of your own. You write `Line of Work` before them and `Encoding` after them. The operator adds the publication metadata.

```markdown
## Origin

H. C. Andersen, *Prindsessen paa Ærten*, i *Eventyr, fortalte for Børn af H. C. Andersen. Første Hefte.*
Language: da; Edition: Første Hefte. Kjøbenhavn, Forlagt af Universitets-Boghandler C. A. Reitzel, Trykt hos Bianco Luno & Schneider, 1835, s. 42–44.
[A] Titelblad og alle tre tryksider kollationeret: Det Kgl. Bibliotek, eksemplar 130014824392, hæftet i samlingsbind fra 1837, PDF s. 16 og 59–61. Sammenholdt med ADL, bind I, s. 41–42. Trykket fra 1835 er afgørende, ikke OCR eller en senere udgave. Ved transskription opløses fysiske linjeskift; historisk stavning, store bogstaver, tegnsætning, sammensætninger og betydningsbærende fremhævelser bevares. Typografisk omkodning og eventuelle afvigelser anføres. Oprindelsesbelæg, ikke et foreskrevet handlingsforløb.

Valgfrit historisk materiale (A = belagt i den angivne kilde; I = afgrænset slutning; O = uafklaret). De daterede oplysninger er uafhængige; de fastlægger hverken tid eller sted. Det færdige Sourcebook skal kun anføre de kilder, der faktisk anvendes; fjern ubrugte valgmuligheder.

- D01 [A] Landdistrikter og købstæder: skolereformerne 1814 foreskrev regelmæssig skolegang omtrent fra syvårsalderen til konfirmationen; særskilte regler for land, købstæder og København. Birgit Løgstrup, Danmarkshistorien, *Skole og undervisning efter 1814*, indledende afsnit.
  Language: da; Edition: undated, faglig netoversigt. [O] Faktisk fremmøde, skolebygning, den enkeltes kunnen.
- D02 [A] København, Kongens Nytorv: offentligt tilgængeligt teater åbnet 1748, ombygget 1774; teaterinstitution med dramatisk og oversat repertoire i første halvdel af 1800-tallet. Det Kongelige Teater, *Teatrets historie*, første teaterhus; *Skuespillets historie*, Guldalderen.
  Language: da; Edition: undated, institutionshistorier. [O] Forestilling, billetpris, publikum, personale og rum på en bestemt dag; ikke nutidens Gamle Scene.
- D03 [A] København: Den polytekniske Læreanstalt indviet 5. november 1829; en uddannelse på naturvidenskabeligt grundlag med beskedne midler. DTU, *Indvielsen 1829*, *Navn og logo*, tidslinje 1830–1846.
  Language: da; Edition: undated, universitetshistorie, tekst. [O] Optagelse, fag, udstyr og adgang på en bestemt dag.
- D04 [A] Storebælt: dampskibsforbindelse 1828; Kalundborg–Aarhus: postdampskib 1834. Gyldendal og Politikens Danmarkshistorie, *Landet bindes sammen*.
  Language: da; Edition: undated, netudgave, historisk fremstilling. [O] Sejlplan, skib, billetpris, rejser og vejr.
- D05 [A] Roskilde, Viborg, Slesvig og Itzehoe: fire rådgivende stænderforsamlinger bestemt ved anordninger 1834, første møder 1835–36; mandlig valgret knyttet til ejendom. Viborg-forhandlinger trykt i Stændertidende. Danmarkshistorien, *De rådgivende stænderforsamlinger, 1834–1848*; Viborg Museum, *Stænderforsamling*; Rigsarkivet, *Rigsarkivet og hjælpemidlerne til dets benyttelse*, I, PDF s. 163.
  Language: da; Edition: undated, faglig netoversigt, museumsbeskrivelse og indekseret vejledning; ikke forhandlingsprotokoller. [O] Lokale regler, konkrete indlæg, adgangen til møder. Ikke et parlament.
- D06 [A indekseret tekst] København: anordning 1. januar 1840 grundlag for valgt kommunal repræsentation; Borgerrepræsentationens første møde 23. april 1840. *Københavns kommune 1840–1940*, forord, PDF s. 3.
  Language: da; Edition: undated, kommunal tilbageblikspublikation, ikke protokol fra 1840. [O] Beføjelser, valgbarhed, forretningsgang og øvrige møder.
- D07 [A] København: Tivoli åbnet 15. august 1843 lige uden for voldene på tidligere militært areal. Tivoli, *The history of Tivoli Gardens*, åbning og beliggenhed.
  Language: en; Edition: undated, institutionshistorie. [O] Attraktioner, priser, åbningstid, musik, besøgende. Kun dato og sted.
- D08 [A] Altona–Kiel: jernbane åbnet 1844 i hertugdømmet Holsten, dengang del af det danske monarki, ikke nutidens Danmark. Danmarks Jernbanemuseum, *Historien om DSB*.
  Language: da; Edition: undated, udateret museumsoversigt. Ingen København–Roskilde-bane i drift i 1845. [O] Afgange, priser, stationer, told og faktisk sprogbrug.
- D09 [A arkivregistratur] København: folketællingen 1845 ordner personer i husstande med navn, alder, stilling i husstanden og erhverv; fødested oplyses fra 1845. Rigsarkivet, *Folketælling 1845, København*, registratur 16439444.
  Language: da; Edition: undated, arkivregistratur, ikke de enkelte tællingsblade. [O] Faktiske husstande, bydele, antal og levevilkår.
- D10 [I] Det senere kommunale gasgadebelysningssystem i København var ikke indført i 1845; kilden daterer den kommunale indvielse til 4. december 1857. HOFOR, *Historien om bygas*.
  Language: da; Edition: undated, forsyningshistorie, tekst. [O] Tidligere enkeltforsøg, lygter og lokal belysning. Senere dato er kildekritik, ikke en rolles viden; kun baggrund.

## Restrictions

Overlevering, påvirkningsretning og fælles ophav er uafklarede. Oprindelsesbelægget fastlægger hverken en bestemt forfatterhensigt eller den nye handlingsgang, figurkonstellation og slutning. En historisk forfatter, et privat historisk møde med vedkommende eller materiale hentet fra et andet værk er ikke belagt af Origin som rolle, scene eller rum. Året 1845 er muligt, ikke fastlagt.

De historiske oplysninger er uafhængige og belægger kun det daterede sted, tidspunkt og den rækkevidde, der står ved hver oplysning. Senere forhold er ikke belæg for rollernes viden, uafklarede enkeltheder er ikke fakta. Gadebelysningen er infrastrukturel baggrund, ikke et litterært emne eller en historie om skiftet i belysning. Kilderne fastlægger hverken den enkeltes talesprog, udtale eller adfærd.

Originalsproget er da; historisk stavning hører til det enkelte skriftlige vidne, ikke talesprog. Det nye værks stavepraksis og overtagne, ændrede og opfundne elementer er redaktionelle og kunstneriske valg, ikke historiske fakta. En eventuelt lånt Persona ville forblive uændret, og dens herkomst og vilkår står adskilt fra originalværket. Kilden begrunder hverken et krav om lån, oversættelse, Publication eller et værdibevis for linsen. Publication er uafklaret.
```
````

### Part 2: operator and graders only

````markdown
<!-- OPERATOR & GRADER ONLY — split off before passing Unit B Part 1 to the author.
Author receives SOLELY Unit B fenced Part 1 + the D7 pages of Prindsessen paa Ærten (1835) + ONLY patterns/andersen/{play.md,position/narrator.md,process/telling.md,pitch/andersen.md}. -->

**In this text, Unit A is the Grimm-lens Play and Unit B the Andersen-lens Play.** This commission is for Unit B only.

### Independence protocol & guard rationale

- **The authoring session is a model session too and needs the Owner's concrete D17 run authorization first** (separate from approving this commission text, and separate from any reading or judging session).
- Run Unit B in a **separate authoring session** from Unit A. Neither session sees the other Play, the other material pool (`G01`–`G09`), the other commission text, any linked web page, `patterns/andersen/sourcebook.md`, `patterns/andersen/rehearsals/evaluation-1/`, or any Part 2 block.
- **Street-lamp guard rationale (operator-only; do not pass title to author):** *D10* is restricted to background because Andersen published *Den gamle Gadeløgte* in 1847 (`#242#issuecomment-8088796829`, `#242#issuecomment-8088855984`).

### Lens prerequisites & reader-side evaluation (`V1–V6`, `V8`, `B1–B3`)

- **Hard prerequisite before writing Unit B:** `patterns/andersen/` MUST be opened with `rehearsals/evaluation-1/findings.md` meeting:
  - **V1:** both pre-run checks passed (≥3 of 5 mechanisms found more often in author's texts than controls);
  - **V2:** ≥2 named mechanisms in both full-lens unrelated scenes, each with quoted lines;
  - **V3:** `Pitch`-only and lens-free scenes show fewer mechanisms *(if V3 fails → safe, value not shown: usable ONLY with explicit Owner acceptance and zero value claim, BEFORE any author session)*;
  - **V4:** facts and choices unchanged vs lens-free scene;
  - **V5:** zero names, sentences, or motifs from the tales.
- **Reader-side checks on the finished Play (operator/grader only — NOT given to author):**
  - **V6:** blind reader quotes ≥2 named Andersen lens mechanisms from scenes.
  - **V8:** generic fairy-tale signs (*"once upon a time"*, crown, number three) count for nothing.
  - **B1:** Unit A and Unit B have different O1 questions and O2 decisions (not one Play twice).
  - **B2:** anonymized (names & titles removed), reader distinguishes which lens belongs to which Play with ≥2 quoted lines each.
  - **B3:** zero links between Unit A and Unit B; each passes all checks alone.

### Danish reading authorization & D17 scope (`0` model runs authorized here)

- **`#370` Danish reader status (`playmaking/opera/evaluation/reader-suitability/findings.md`, opened at `97a76b6`):** **no reader is established as an error finder in Danish** (Reader 1 `gpt-6.2-astra` *suitable with limits*: `2` false alarms; Reader 2 `claude-sonnet-5-6` *suitable with limits*: `17/20` errors).
- **Separate Owner authorization required:** The Owner's Option B (`#217#issuecomment-8088808053`) covers **Andersen's House Persona (`houses/andersen/`) only — NOT this Danish literary Play**. A reading of the Danish literary Play requires its own separate **Owner authorization**.
- **Zero model runs authorized here:** the authoring session, plus any reading or judgment session (O1–O5, V6–V8, B1–B3 — quoted lines count, **not** verdicts, and the **Owner decides**), each require their own separate **Owner D17 authorization**.

### Complete deterministic acceptance commands (D19)

1. `khai-check-object` exits `0` on `play.md` (with `description:`) and every authored Play object (`place/*.md`, `piece/*.md`, `plot/*.md`, `pitch/*.md`, `persona/*.md`).
2. `khai-check-persona` exits `0` on every role under `plays/<andersen-play-slug>/persona/*.md`.
3. `khai-lang-check` (advisory) and `khai-lang-check --gate-detection`: `play.md` + linked Play-local files exit `0` (**search output for `LANG_INHERIT_UNRESOLVED`, expect none**); `sourcebook.md` has zero `DETECT_MISMATCH` after correct per-passage declarations + one Casting line per unclear passage (D19 ruling #1).
4. `khai-build-lore-index --repo . --revision <full sha> --scope plays/<andersen-play-slug> --scope patterns` *(append `--scope houses` **only if** a non-author House Persona is borrowed)* exits `0`, **AND confirm in the JSON output that every file of `plays/<andersen-play-slug>/` is listed under `"documents"`**. Any publication shared with another work carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year`, and `authors` (Scene Shop item 115 register, operator-applied; never handed to author). Default unscoped scan shows only the 2 known `structure-round-14` diagnostics and **one `legacy-lore` gap**.
5. **Link-isolation search** (expect no output, exit `1`):
   ```sh
   git grep -nE '\]\([^)]*(plays/<grimm-play-slug>|rehearsals/|house\.md)|^ {0,3}\[[^]]+\]:.*(plays/<grimm-play-slug>|rehearsals/|house\.md)' -- plays/<andersen-play-slug>
   ```
6. **O10 content search (operator-only list):** search `plays/<andersen-play-slug>/` for `Savigny` and for *The Meeting*'s venues/people (`Savigny`, `Lennéstraße`, `Britisch Hotel`, `Hotel du Nord`, `Bismark-Bohlen`, `Horkel`, `Desong`, `Weisz`, plus `Grimm`/`Andersen` in the visible text, outside bibliographic lines in `sourcebook.md`; link targets and front matter do not count, because the path of the lens contains the name), and record the author's originality attestation at Casting.
7. **O6 >8-word-run comparison check:** compare finished Play prose against the D7 text of *Prindsessen paa Ærten* (1835, pp. 42–44), excepting marked quotations. Use the draft script [`overlap.mjs`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/f9d825f7c71621e4b46e96e4f427b19abf9bc473/overlap-check/overlap.mjs) (item 151, SHA-256 `4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e`): `node overlap.mjs --play plays/<andersen-play-slug> --source <text of the tale pages> --words 9`. Exit `0` means no shared run, `1` lists each run with its place, `2` is an error. Save the tale text outside the repository: a clean transcription that keeps upper and lower case, without running titles and page numbers, with a note of the edition, the first and last words and its SHA-256. Compare the finished Play with the other finished Play in the same way, on the operator's side only. Marked quotations are listed too; accept them by hand.
8. **House loan check (only if a non-author House Persona is borrowed):** `#387` loan check via `khai-build-lore-index` with `--scope houses` plus `git diff --exit-code <lender-sha> HEAD -- houses/<house>/personas/<persona>.md`.

### Dependencies, registration & governance

- **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
- **Hard preconditions:** `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`; `patterns/andersen/` opened with `findings.md` meeting V1–V5 (or explicit Owner acceptance if V3 fails); S2 (`patterns/language/`, `patterns/tongues/`) opened; `#387` (opened at `479fc71`); `#365` Opera Package (opened at `f146965`); separate **Owner authorization** for any Danish Play reading (`#370` establishes no Danish error finder; Option B covers `houses/andersen/` only); **Owner concrete D17 run authorization before the authoring session**.
- **Registration:** `delivery/commissions/plays-<andersen-play-slug>.json` with `{"rehearsal":"rehearsal/plays/<andersen-play-slug>","unit":"plays/<andersen-play-slug>","issue":<issue>}`, on branch `commission/plays-<andersen-play-slug>`. The two Play slugs are placeholders: fill both in before registration, here and in the commands above.
- **Governance:** `1` unit = `4` Owner approvals without Syncs (`Registration → Casting → Closing Casting → Opening`); **`0` model runs authorized; `0` Publications (`F5`).**

### Publication metadata for the Sourcebook (operator inserts it after the authoring session)

Ids from Scene Shop's source register 115, version 1.5. Merge under `lore: 1` and `language: da`:

```yaml
publications:
  - id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    title: "Eventyr, fortalte for Børn, Første Hefte"
    year: 1835
    authors:
      - name: "Hans Christian Andersen"
```

The rows `D01`–`D10` have no shared id; they keep their exact locators. If the opened lens or another opened work already declares the same id, copy its title, year and authors exactly.
````
