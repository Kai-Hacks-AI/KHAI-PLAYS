> **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by Tech Table (130a), Scene Shop (103 v2.1, 115 v1.5) and Preview Panel (154).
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
| `plays/<andersen-play-slug>/sourcebook.md` | `lore: 1`, `language: da`, `sources` as given below | `Origin` citing **Andersen, *Prindsessen paa Ærten*, *Eventyr, fortalte for Børn*, Første Hefte, Kjøbenhavn 1835, pp. 42–44** plus any selected entries from the material pool below; `Restrictions` keeping tale transmission open (**O8**); `Encoding` naming the single spelling choice (**F2**) and listing every borrowed, changed, and invented element (**O7**). |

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
- `Estate` says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs. No fixed line is required.

**Relations in the front matter.** Every path starts at the root of the repository. In `play.md`, `source` names the place where the Sourcebook tells the origin, and `uses` lists everything the Play needs, under `required` or `optional`:

```yaml
source: plays/<andersen-play-slug>/sourcebook.md#origin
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

Use these two sections as the start of `plays/<andersen-play-slug>/sourcebook.md`. Keep only the historical sections you really use, and remove the paragraph about unused choices. Don't add sources of your own. The sections stand in the order of the table above; `D02` and `D03` have two sections each and `D05` has three, because they rest on several sources. Keep or remove the sections of one row together.

What is attested, inferred or open stands there in words. Do the same in `Encoding`, and say as clearly what you invented. Write no letters such as `[A]`.

The front matter of `sourcebook.md` names language and edition of every source. `section` is the address of its heading. When you remove a section, remove its entry too:

```yaml
lore: 1
language: da
sources:
  - section: "eventyret-prindsessen-paa-ærten"
    language: da
    edition: "Første Hefte. Kjøbenhavn, Forlagt af Universitets-Boghandler C. A. Reitzel, Trykt hos Bianco Luno & Schneider, 1835, s. 42–44"
  - section: "skolereformerne-1814"
    language: da
    edition: "Danmarkshistorien, Birgit Løgstrup, Skole og undervisning efter 1814, undated netartikel"
  - section: "det-første-teaterhus-på-kongens-nytorv"
    language: da
    edition: "Det Kongelige Teater, Teatrets historie, undated netudgave, Det første teaterhus"
  - section: "skuespillet-i-guldalderen"
    language: da
    edition: "Det Kongelige Teater, Skuespillets historie, undated netudgave, Guldalderen"
  - section: "den-polytekniske-læreanstalts-indvielse-1829"
    language: da
    edition: "DTU, Indvielsen 1829, undated universitetshistorisk netartikel"
  - section: "den-polytekniske-læreanstalts-navn"
    language: da
    edition: "DTU, Navn og logo, undated universitetshistorisk netartikel"
  - section: "dampskibene-over-storebælt-og-til-aarhus"
    language: da
    edition: "Gyldendal og Politikens Danmarkshistorie, Landet bindes sammen, undated netudgave"
  - section: "de-rådgivende-stænderforsamlinger-18341848"
    language: da
    edition: "Danmarkshistorien, De rådgivende stænderforsamlinger, 1834–1848, undated netartikel"
  - section: "stænderforsamlingen-i-viborg"
    language: da
    edition: "Viborg Museum, Stænderforsamling, undated netartikel"
  - section: "rigsarkivets-vejledning-om-stænderforsamlingerne"
    language: da
    edition: "Rigsarkivet og hjælpemidlerne til dets benyttelse, I: Indtil 1848, 1. bind, Rigsarkivet 1983, PDF s. 163"
  - section: "københavns-første-valgte-borgerrepræsentation-1840"
    language: da
    edition: "København 1840–1940. Det københavnske bysamfund og kommunens økonomi, Axel Holm og Kjeld Johansen, Københavns Borgerrepræsentation, København 1941, forord PDF s. 3"
  - section: "tivolis-åbning-1843"
    language: en
    edition: "Tivoli, The history of Tivoli Gardens, undated engelsksproget netudgave"
  - section: "jernbanen-fra-altona-til-kiel-1844"
    language: da
    edition: "Danmarks Jernbanemuseum, Historien om DSB, undated netoversigt"
  - section: "folketællingen-i-københavn-1845"
    language: da
    edition: "Rigsarkivet, Folketælling 1845, København, registratur 16439444, undated netregistratur"
  - section: "gadebelysningen-i-københavn-før-bygassen"
    language: da
    edition: "HOFOR, Historien om bygas, undated netartikel"
```

You write `Line of Work` before them and `Encoding` after them. The operator adds the publication metadata.

```markdown
## Origin

### Eventyret „Prindsessen paa Ærten“

H. C. Andersens *Prindsessen paa Ærten* står på side 42 til 44 i *Eventyr, fortalte for Børn af H. C. Andersen. Første Hefte.* fra 1835. Titelbladet og de tre sider er kontrolleret i Det Kgl. Biblioteks eksemplar 130014824392, som er hæftet i et samlingsbind fra 1837. I den digitale fil er det side 16 og side 59 til 61. Teksten er sammenholdt med udgaven i ADL, bind I, side 41 til 42.

Trykket fra 1835 er afgørende, ikke den automatiske tekstgenkendelse og ikke en senere udgave. Den, der citerer teksten, skriver linjerne ud i ét, men beholder den gamle stavning, de store bogstaver, tegnsætningen, sammensætningerne og de fremhævelser, der betyder noget. Enhver afvigelse bliver nævnt, også når et trykt tegn er skiftet ud med et andet. Trykket viser, hvor stoffet kommer fra. Det foreskriver ikke noget handlingsforløb.

De følgende historiske oplysninger er frivilligt materiale. De er uafhængige af hinanden og fastlægger hverken tid eller sted. I den færdige Sourcebook står kun de kilder, der faktisk er brugt.

### Skolereformerne 1814

Det er belagt, at skolereformerne i 1814 foreskrev regelmæssig skolegang omtrent fra syvårsalderen til konfirmationen, med særskilte regler for landdistrikterne, købstæderne og København. Det står i de indledende afsnit af Birgit Løgstrups *Skole og undervisning efter 1814* på Danmarkshistorien. Det er uafklaret, hvem der faktisk mødte op, hvordan en bestemt skolebygning så ud, og hvad det enkelte barn kunne.

### Det første teaterhus på Kongens Nytorv

Det er belagt, at et offentligt tilgængeligt teater åbnede på Kongens Nytorv i København i 1748, og at det blev ombygget i 1774. Grundlaget er afsnittet om det første teaterhus i *Teatrets historie*, som Det Kongelige Teater selv har udgivet, læst sammen med den næste kilde. Rummene på en bestemt dag er uafklarede, og der er ikke tale om nutidens Gamle Scene.

### Skuespillet i guldalderen

Det er belagt, at teatret på Kongens Nytorv i første halvdel af 1800-tallet var en teaterinstitution med et dramatisk og et oversat repertoire. Grundlaget er afsnittet om guldalderen i Det Kongelige Teaters *Skuespillets historie*, læst sammen med den forrige kilde. Det er uafklaret, hvilken forestilling der blev spillet på en bestemt dag, hvad en billet kostede, og hvem der var publikum og personale.

### Den polytekniske Læreanstalts indvielse, 1829

Det er belagt, at Den polytekniske Læreanstalt i København blev indviet den 5. november 1829 og gav en uddannelse på naturvidenskabeligt grundlag med beskedne midler. Grundlaget er teksten *Indvielsen 1829* fra DTU, læst sammen med den næste kilde. Til DTU's tidslinje for årene 1830 til 1846 er der kun henvist, og den regnes ikke som en tredje undersøgt kilde. Optagelse, fag, udstyr og adgang på en bestemt dag er uafklaret.

### Den polytekniske Læreanstalts navn

DTU's tekst *Navn og logo* fortæller universitetets historie set i bakspejlet og støtter oplysningerne om læreanstalten sammen med den forrige kilde. Den siger ikke noget om en bestemt dag i 1845.

### Dampskibene over Storebælt og til Aarhus

Det er belagt, at der kom dampskibsforbindelse over Storebælt i 1828 og et postdampskib mellem Kalundborg og Aarhus i 1834. Det står i *Landet bindes sammen* i netudgaven af Gyldendal og Politikens Danmarkshistorie. Sejlplan, skib, billetpris, rejser og vejr er uafklarede.

### De rådgivende stænderforsamlinger, 1834–1848

Det er belagt, at fire rådgivende stænderforsamlinger i Roskilde, Viborg, Slesvig og Itzehoe blev bestemt ved anordninger i 1834, og at de første møder blev holdt i 1835 og 1836. Valgretten gjaldt mænd og var knyttet til ejendom. Forhandlingerne i Viborg blev trykt i *Stændertidende*. Grundlaget er Danmarkshistoriens oversigt *De rådgivende stænderforsamlinger, 1834–1848*, læst sammen med de to næste kilder. Lokale regler, konkrete indlæg og adgangen til møderne er uafklarede. Forsamlingerne var ikke et parlament.

### Stænderforsamlingen i Viborg

Viborg Museums artikel *Stænderforsamling* støtter oplysningerne om stænderforsamlingerne sammen med den forrige og den næste kilde. Den er en museumsbeskrivelse og ikke en forhandlingsprotokol.

### Rigsarkivets vejledning om stænderforsamlingerne

Første bind af *Rigsarkivet og hjælpemidlerne til dets benyttelse* støtter oplysningerne om stænderforsamlingerne på PDF-side 163, sammen med de to forrige kilder. Kun den søgbare tekst er læst. Vejledningen gengiver ikke forhandlingerne.

### Københavns første valgte Borgerrepræsentation, 1840

Det er belagt, at en anordning af 1. januar 1840 blev grundlaget for en valgt kommunal repræsentation i København, og at Borgerrepræsentationen holdt sit første møde den 23. april 1840. Det står i forordet til *København 1840–1940* på PDF-side 3. Titelbladet og forordet på PDF-side 3 er også kontrolleret i billedet. Bogen ser tilbage og er ikke en protokol fra 1840. Beføjelser, valgbarhed, forretningsgang og øvrige møder er uafklarede.

### Tivolis åbning, 1843

Det er belagt, at Tivoli åbnede den 15. august 1843 lige uden for Københavns volde på et areal, der tidligere havde været militært. Det står i afsnittene om åbningen og beliggenheden i *The history of Tivoli Gardens*, som Tivoli selv har udgivet på engelsk. Kilden bruges kun til dato og sted. Attraktioner, priser, åbningstid, musik og besøgende er uafklarede.

### Jernbanen fra Altona til Kiel, 1844

Det er belagt, at jernbanen mellem Altona og Kiel åbnede i 1844. Den lå i hertugdømmet Holsten, som dengang hørte til det danske monarki og ikke er en del af nutidens Danmark. Det står i *Historien om DSB* fra Danmarks Jernbanemuseum. Der kørte endnu ingen bane mellem København og Roskilde i 1845. Afgange, priser, stationer, told og faktisk sprogbrug er uafklarede.

### Folketællingen i København, 1845

Det er belagt i arkivets registratur, at folketællingen i København i 1845 ordner personer i husstande med navn, alder, stilling i husstanden og erhverv, og at fødestedet oplyses fra 1845. Det står i Rigsarkivets registratur 16439444, *Folketælling 1845, København*. De enkelte tællingsblade er ikke læst. Faktiske husstande, bydele, antal og levevilkår er uafklarede.

### Gadebelysningen i København før bygassen

Det er en afgrænset slutning og ikke et direkte vidnesbyrd, at det senere kommunale system af gaslygter ikke var indført i København i 1845. HOFOR's *Historien om bygas* daterer nemlig den kommunale indvielse til den 4. december 1857. Den senere dato hører til kildekritikken og ikke til det, en rolle kan vide. Tidligere enkeltforsøg, lygter og lokal belysning er uafklarede. Belysningen er kun baggrund.

## Restrictions

Det er uafklaret, hvordan stofferne er blevet overleveret, hvem der har påvirket hvem, og om de har et fælles ophav. Trykket viser ikke, hvad forfatteren ville med eventyret, og det bestemmer hverken det nye stykkes handling, dets personer eller dets slutning. Kilderne giver heller ikke grundlag for, at en historisk forfatter, et privat møde med forfatteren eller noget fra et andet værk optræder som rolle, scene eller rum. Året 1845 er en mulighed, men det ligger ikke fast.

De historiske oplysninger er uafhængige af hinanden. Hver af dem belægger kun det sted og den tid, den nævner, og kun det, der står beskrevet ved den. »Belagt« betyder her, at den nævnte kilde fortæller det. Det betyder ikke, at hver oplysning er efterprøvet uafhængigt. Senere forhold er ikke belæg for, hvad rollerne ved, og det uafklarede må ikke fremstilles som en kendsgerning. Gadebelysningen er kun baggrund. Den er ikke stykkets emne, og stykket fortæller heller ikke, hvordan én slags belysning afløste en anden. Kilderne viser ikke, hvordan et bestemt menneske talte, udtalte ordene eller opførte sig.

Eventyret er oprindelig skrevet på dansk. Gammel stavning hører til det skrift, hvor den står, og viser ikke, hvordan der blev talt. Hvilken stavning stykket bruger, og hvad det overtager, ændrer eller opfinder, bestemmer den, der skriver det. Det er ikke historiske kendsgerninger. En lånt Persona ville forblive uændret, og dens herkomst og vilkår ville stå adskilt fra arbejdet med selve stykket. Kilderne kræver ikke, at noget bliver lånt, oversat eller udgivet, og de beviser ikke, hvad den fortællemåde er værd, som stykket læner sig op ad. Det er ikke afgjort, om stykket nogensinde bliver udgivet.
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

1. `node playmaking/opera/skills/khai-playwright/scripts/check-object.ts` exits `0` on `play.md` (with `description:`) and every authored Play object (`place/*.md`, `piece/*.md`, `plot/*.md`, `pitch/*.md`, `persona/*.md`).
2. `node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts` exits `0` on every role under `plays/<andersen-play-slug>/persona/*.md`.
3. `node playmaking/opera/shared/lang-check/lang-check.mjs --root .` (advisory) and `node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection`: `play.md` + linked Play-local files exit `0` (**search output for `LANG_INHERIT_UNRESOLVED`, expect none**); `sourcebook.md` has zero `DETECT_MISMATCH` after correct per-passage declarations + one Casting line per unclear passage (D19 ruling #1).
4. `node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/<andersen-play-slug> --scope patterns` *(append `--scope houses` **only if** a non-author House Persona is borrowed)* exits `0`, **AND confirm in the JSON output that every file of `plays/<andersen-play-slug>/` is listed under `"documents"`**. Any publication shared with another work carries the exact same `id` (`doi:`, `isbn:`, or `url:` followed by the stable scan URL) and identical `title`, `year`, and `authors` (Scene Shop item 115 register, operator-applied; never handed to author). Default unscoped scan shows only the 2 known `structure-round-14` diagnostics and **one `legacy-lore` gap**.
5. **Link-isolation search** (expect no output, exit `1`):
   ```sh
   git grep -nE '\]\([^)]*(plays/<grimm-play-slug>|rehearsals/|house\.md)|^ {0,3}\[[^]]+\]:.*(plays/<grimm-play-slug>|rehearsals/|house\.md)' -- plays/<andersen-play-slug>
   ```
6. **O10 content search (operator-only list):** search `plays/<andersen-play-slug>/` for `Savigny` and for *The Meeting*'s venues/people (`Savigny`, `Lennéstraße`, `Britisch Hotel`, `Hotel du Nord`, `Bismark-Bohlen`, `Horkel`, `Desong`, `Weisz`, plus `Grimm`/`Andersen` in the visible text, outside bibliographic lines in `sourcebook.md`; link targets and front matter do not count, because the path of the lens contains the name), and record the author's originality attestation at Casting.
7. **O6 >8-word-run comparison check:** compare finished Play prose against the D7 text of *Prindsessen paa Ærten* (1835, pp. 42–44), excepting marked quotations. Use the draft script [`overlap.mjs`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/f9d825f7c71621e4b46e96e4f427b19abf9bc473/overlap-check/overlap.mjs) (item 151, SHA-256 `4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e`): `node overlap.mjs --play plays/<andersen-play-slug> --source <text of the tale pages> --words 9`. Exit `0` means no shared run, `1` lists each run with its place, `2` is an error. Save the tale text outside the repository: a clean transcription that keeps upper and lower case, without running titles and page numbers, with a note of the edition, the first and last words and its SHA-256. Compare the finished Play with the other finished Play in the same way, on the operator's side only. Marked quotations are listed too; accept them by hand.
8. **House loan check (only if a non-author House Persona is borrowed):** `#387` loan check via `node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts` with `--scope houses` plus `git diff --exit-code <lender-sha> HEAD -- houses/<house>/personas/<persona>.md`.

### Dependencies, registration & governance

- **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention and Playwright references say so.
- **Hard preconditions:** `#413` (*The Last Tölt* relocation): met, opened with #424 at `862ca11`; `patterns/andersen/` opened with `findings.md` meeting V1–V5 (or explicit Owner acceptance if V3 fails); S2 (`patterns/language/`, `patterns/tongues/`) opened; `#387` (opened at `479fc71`); `#365` Opera Package (opened at `f146965`); separate **Owner authorization** for any Danish Play reading (`#370` establishes no Danish error finder; Option B covers `houses/andersen/` only); **Owner concrete D17 run authorization before the authoring session**.
- **Registration:** `delivery/commissions/plays-<andersen-play-slug>.json` with `{"rehearsal":"rehearsal/plays/<andersen-play-slug>","unit":"plays/<andersen-play-slug>","issue":<issue>}`, on branch `commission/plays-<andersen-play-slug>`. The two Play slugs are placeholders: fill both in before registration, here and in the commands above.
- **Governance:** `1` unit = `4` Owner approvals without Syncs (`Registration → Casting → Closing Casting → Opening`); **`0` model runs authorized; `0` Publications (`F5`).**

### Publication metadata for the Sourcebook (operator inserts it after the authoring session)

Every source with an id from the register gets it in `sources`, as `id:` under its `section`. The author never sees these addresses:

| `section` | `id` |
|---|---|
| `eventyret-prindsessen-paa-ærten` | `url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16` |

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
