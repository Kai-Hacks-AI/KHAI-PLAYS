---
title: "Brief for the author of the Grimm lens"
language: en
unit: patterns/grimm
commission: patterns-grimm
session: W1
deliverables:
  - patterns/grimm/play.md
  - patterns/grimm/process/telling.md
  - patterns/grimm/position/teller.md
  - patterns/grimm/pitch/grimm.md
  - patterns/grimm/sourcebook.md
play_front_matter:
  title: <title>
  type: play
  description: <one sentence in English>
  language: de
  voice: <one line on how this file is written>
  source: patterns/grimm/sourcebook.md#origin
  uses:
    required:
      - patterns/grimm/process/telling.md
      - patterns/grimm/position/teller.md
      - patterns/grimm/pitch/grimm.md
element_front_matter:
  title: <title>
  type: <process, position or pitch>
  language: de
  voice: <one line on how this file is written>
  owner: patterns/grimm/play.md
sourcebook_front_matter:
  lore: 1
  language: de
  sources:
  - section: vorrede-der-brüder-grimm
    id: url:https://www.textlog.de/grimm/maerchen/vorrede
    language: de
    edition: Kinder- und Haus-Märchen, zweite Auflage, Band I, Berlin, 1819, Vorrede; undated online transcription
  - section: göttinger-editionsnachweis
    id: url:https://olmsonline.sub.uni-goettingen.de/no_cache/de/dms/met/?IDDOC=28568
    language: de
    edition: Göttinger Digitalisierungsnachweis, ID 28568, undated bibliographischer Online-Nachweis zur Ausgabe von 1819
  - section: kasseler-handexemplare
    id: url:https://www.kassel.de/buerger/kunst_und_kultur/brueder-grimm/weltdokumentenerbe.php
    language: de
    edition: Kasseler Dokumentenerbe, undated institutionelle Online-Bestandsbeschreibung; eingesehen am 25. Dezember 2026
  - section: jack-zipes-einleitung
    id: isbn:9780691173221
    language: en
    edition: 'The Original Folk and Fairy Tales of the Brothers Grimm: The Complete First Edition, ed. and trans. Jack Zipes, Princeton University Press, Introduction, 2016 paperback ISBN 9780691173221; copyright 2014'
  - section: jack-zipes-essay
    id: url:https://publicdomainreview.org/essay/the-forgotten-tales-of-the-brothers-grimm
    language: en
    edition: The Forgotten Tales of the Brothers Grimm, Jack Zipes, The Public Domain Review, online essay, undated in the read witness
  - section: hänsel-und-grethel
    id: url:https://de.wikisource.org/wiki/H%C3%A4nsel_und_Grethel_%281843%29
    language: de
    edition: 'Kinder- und Hausmärchen, fünfte große Auflage, Göttingen: Dieterich, 1843, Band I, Nr. 15, S. 91–100 (S. 92 und 96–97)'
  - section: hänsel-und-gretel
    id: url:https://de.wikisource.org/wiki/H%C3%A4nsel_und_Gretel_%281812%29
    language: de
    edition: 'Kinder- und Hausmärchen, erste Auflage, Berlin: Realschulbuchhandlung, 1812, Band I, Nr. 15, S. 52–54'
  - section: hänsel-und-grethel-ausgabe-von-1840
    id: url:https://de.wikisource.org/wiki/H%C3%A4nsel_und_Grethel_%281840%29
    language: de
    edition: 'Kinder- und Hausmärchen, vierte große Auflage, Göttingen: Dieterich, 1840, Band I, Nr. 15, S. 97–98'
  - section: hans-jörg-uther
    id: doi:10.1515/9783110317633
    language: de
    edition: 'Hans-Jörg Uther, Handbuch zu den Kinder- und Hausmärchen der Brüder Grimm, Berlin: De Gruyter, 2013, S. 34'
  - section: rothkäppchen
    id: url:https://de.wikisource.org/wiki/Rothk%C3%A4ppchen_%281843%29
    language: de
    edition: 'Kinder- und Hausmärchen, fünfte große Auflage, Göttingen: Dieterich, 1843, Band I, Nr. 26, S. 163'
  - section: rothkäppchen
    id: url:https://de.wikisource.org/wiki/Rothk%C3%A4ppchen_%281850%29
    language: de
    edition: 'Kinder- und Hausmärchen, sechste große Auflage, Göttingen: Dieterich, 1850, Band I, Nr. 26, S. 164–165'
  - section: aschenputtel
    id: url:https://de.wikisource.org/wiki/Seite:Kinder_und_Hausm%C3%A4rchen_Grimm_1843_I_144.jpg
    language: de
    edition: 'Kinder- und Hausmärchen, fünfte große Auflage, Göttingen: Dieterich, 1843, Band I, Nr. 21, S. 144'
  - section: fundevogel
    id: url:https://de.wikisource.org/wiki/Seite:Kinder_und_Hausm%C3%A4rchen_Grimm_1843_I_301.jpg
    language: de
    edition: 'Kinder- und Hausmärchen, fünfte große Auflage, Göttingen: Dieterich, 1843, Band I, Nr. 51, S. 301'
  - section: fundevogel
    id: url:https://de.wikisource.org/wiki/Fundevogel_%281850%29
    language: de
    edition: 'Kinder- und Hausmärchen, sechste große Auflage, Göttingen: Dieterich, 1850, Band I, Nr. 51, S. 297–299'
  - section: rumpelstilzchen
    id: url:https://de.wikisource.org/wiki/Rumpelstilzchen_%281850%29
    language: de
    edition: 'Kinder- und Hausmärchen, sechste große Auflage, Göttingen: Dieterich, 1850, Band I, Nr. 55, S. 328–329'
  - section: der-froschkönig-oder-der-eiserne-heinrich
    id: url:https://de.wikisource.org/wiki/Seite:Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1812_I_001.jpg
    language: de
    edition: 'Kinder- und Hausmärchen, erste Auflage, Berlin: Realschulbuchhandlung, 1812, Band I, Nr. 1, S. 1'
  - section: der-froschkönig-oder-der-eiserne-heinrich
    id: url:https://de.wikisource.org/wiki/Der_Froschk%C3%B6nig_oder_der_eiserne_Heinrich_%281843%29
    language: de
    edition: 'Kinder- und Hausmärchen, fünfte große Auflage, Göttingen: Dieterich, 1843, Band I, Nr. 1, S. 1'
  - section: die-erbsenprobe
    id: url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg
    language: de
    edition: 'Grosse Ausgabe. Fünfte, stark vermehrte und verbesserte Auflage. Göttingen: Dieterichische Buchhandlung, 1843, II, Nr. 182, S. 433–435'
  - section: prindsessen-paa-ærten
    id: url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16
    language: da
    edition: 'Kjøbenhavn: C.A. Reitzel, Bianco Luno & Schneider, 1835, S. 42–44'
  - section: bolte-und-polívka
    id: url:https://upload.wikimedia.org/wikipedia/commons/1/1f/Grimms_M%C3%A4rchen_Anmerkungen_%28Bolte_Polivka%29_III_330.jpg
    language: de
    edition: Anmerkungen zu den Kinder- und Hausmärchen der Brüder Grimm, Band III, 1918, S. 330–331
  - section: inhaltsnachweis-der-sechsten-auflage
    id: url:https://de.wikisource.org/wiki/Kinder-_und_Haus-M%C3%A4rchen_Band_2_%281850%29
    language: de
    edition: Kinder- und Hausmärchen, sechste große Auflage, Band II, 1850, Inhaltsverzeichnis
  - section: clemens-brentano-an-achim-von-arnim
    id: url:https://api.pageplace.de/preview/DT0400.9783653031744_A31442549/preview-9783653031744_A31442549.pdf#page=75
    language: de
    edition: 'Brief von Anfang Februar 1813, zitiert in Märchen, Mythen und Moderne, PDF 75'
  - section: walter-scott-an-edgar-taylor
    id: url:https://open.journals.ed.ac.uk/ScottishStudies/article/download/80/78/118#page=4
    language: en
    edition: 'Brief vom 16. Januar 1823, zitiert in einem Aufsatz von Lindahl in Scottish Studies, PDF 4, nach Grierson VII, S. 310–311'
  publications:
  - id: isbn:9780691173221
    title: 'The Original Folk and Fairy Tales of the Brothers Grimm: The Complete First Edition'
    year: 2016
    authors:
    - name: Jack Zipes
  - id: url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg
    title: Kinder und Hausmärchen, Zweiter Band
    year: 1843
    authors:
    - name: Jacob Grimm
    - name: Wilhelm Grimm
  - id: url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16
    title: Eventyr, fortalte for Børn, Første Hefte
    year: 1835
    authors:
    - name: Hans Christian Andersen
  - id: url:https://upload.wikimedia.org/wikipedia/commons/1/1f/Grimms_M%C3%A4rchen_Anmerkungen_%28Bolte_Polivka%29_III_330.jpg
    title: Anmerkungen zu den Kinder- und Hausmärchen der Brüder Grimm, III
    year: 1918
    authors:
    - name: Johannes Bolte
    - name: Jiří Polívka
  - id: doi:10.1515/9783110317633
    title: 'Handbuch zu den "Kinder- und Hausmärchen" der Brüder Grimm: Entstehung, Wirkung, Interpretation'
    year: 2013
    authors:
    - name: Hans-Jörg Uther
---

# Brief for the author of the Grimm lens

You write a small reusable Pattern in German: a way of telling that is drawn from the published tales of the brothers Grimm. A Play with a story of its own can use it. Write it in German from the first word, never by translating.

You work in a session of your own. You have this brief and the Playwright Skill. Please don't look for more sources. If something is missing, say so when you hand in the files.

## What this Pattern is

It is a way of telling, anchored in what the narrator does and not only in how the narrator sounds. It is not a Persona of Jacob or Wilhelm. Those belong to the Grimm House. It is not the script of one tale either, and it isn't tied to a language. A Play in another language may use it.

What the tales show is attested for the passages that were read. It is no law for all of them. The Pattern takes a few ways of telling from them and offers these to a new Play. That step is a free choice of KHAI PLAYS. The play file says so in Estate and the Sourcebook in Encoding, and the three other files leave it out.

## The three files beside the play file

**The Process, `telling`.** It says how the telling moves. It may open on a threshold that somebody crosses. It may repeat a step under changed conditions, three times or any other number, or not at all. It shows what happens in actions and in speech rather than in long accounts of what somebody feels. It may close in different ways. The narrator may comment, and there may be humour. These ways of telling are attested in some of the tales and not in all of them. So the Process offers them and prescribes none.

**The Position, `teller`.** It belongs to whoever presents stories that were handed down, and has chosen and edited them. That may be a person, or a thing that tells, such as a book that somebody opens. Two editions show the editing at work: in 1812 the woman in one tale is called the mother, and in 1843 the stepmother. That the word changed is attested. Who changed it, why, and whether it was changed throughout are not known. For one addition in the same tale a scholarly handbook names Wilhelm's hand. That shows an editor at work on something he was given, and not where the words came from. The teller doesn't promise to be faithful to the letter and may step in with a word. That such a teller gives up long looks into modern inner life is a choice of KHAI PLAYS, not a finding.

**The Pitch, `grimm`.** It says only how the telling sounds: spare and sober, with a restrained tone even when danger is present, and at a brisk pace. It contains no step of the telling, and it doesn't claim that the brothers were like that. Somebody can exchange this Pitch for another, and Process and Position still work.

A mechanism stands in one file only. What is done belongs to the Process or the Position. The tone that a Play takes over belongs to the Pitch. Each file still has a voice of its own, as described below. That voice doesn't move a mechanism from one file to another, and only the Pitch gives the tone a name.

## Tales that stay out

These tales, with every translation, retelling and variant, give no example, no phrase and no motif to the four files a Play uses:

- *Die Erbsenprobe*, printed in 1843
- *Prindsessen paa Ærten*, printed in 1835
- *Snedronningen* and *Svinedrengen*

The Sourcebook may compare the first two in its chapter Origin, to show where they come from. This comparison records their origins only; neither tale informs the artistic choices of the ways of telling. The other two don't appear at all.

The chapter Origin names more tales, because each of them shows a way of telling. Their people, their things, their verses and their sentences don't enter the four files either.

Don't copy or adapt any private or earlier work of the Owner. You confirm this when you hand in the files.

## How the files are written

These are texts for the theatre, and a company of actors should want to play them. Nothing here is a manual. Each file has a voice of its own and resembles what it speaks of: its rhythm, its sentences, its words and its texture let the reader feel the thing before it is explained.

**Write from within.** Don't stand beside the thing and describe it. A file about waiting that says *Waiting is a state of uncertainty* describes. *The coffee is cold. Nobody has come up the stairs.* waits. This example only shows the difference, so don't use it.

- **The Play** opens a door. It lets the company sense what a telling of this kind could become, and it tells no tale of its own.
- **The Process** moves as the telling moves. A sentence may step over a threshold, or come back changed. Deeds carry it forward. No number of returns is required.
- **The Position** speaks with the teller's voice: somebody who has received stories, chosen among them, worked on them and now passes them on. It is not the voice of Jacob or Wilhelm.
- **The Pitch** sounds like what it offers: spare, sober, quick on its feet, and quiet where there is danger. Somebody who reads it aloud should already have the tone.
- **The Sourcebook** may think aloud like a workshop journal. It accounts for artistic choices without changing the status of the witnesses or treating what stays open as a limit on invention.

The voices don't have to match each other. No ornament, no verse and no first person is asked for. Choose the form that the thing itself suggests.

Decide on the voice of a file before you write it, and keep to it from the first chapter to the last. The line `voice` in the front matter names it in a few words. In the Play, the Process and the Position that line speaks only of the prose of this one file. If it would also serve as advice on how a tale should sound, it belongs to the Pitch. The Sourcebook needs no such line.

A company still has to find out from each file what it can do. An image may carry that, but it may not hide it.

Write whole sentences everywhere, also in the short chapters. Write no labels, no lists of files and no technical notes.

**The text speaks about the content, not about the file.** In the Process, the Position and the Pitch, Taxonomy says what kind of thing this is in the world of a play, and Owner says who or what carries it there, both in the voice of the file. Leave it open whether that is a person, a thing or a whole Play. The way of telling stays open to the whole company, and another carrier never moves a mechanism into another file. That a file belongs to this Pattern stands only in the front matter. If the Skill asks under Owner for the work or project responsible, follow this brief instead.

Put a link on words that the sentence needs anyway. If you take the link away, the sentence must still read naturally. A file name or a path is never the text of a link. If you name a work from another language, use its published title in German if this brief gives one. Otherwise describe it in natural words, and never make up a title that looks like a real edition.

`play.md` has the chapters Estate, Name, Arc, Company, Triggers and Stakes, in this order. It leads the reader to the three other files, and in Estate it leads to the part of the Sourcebook that tells where all this comes from. The others have these chapters, also in this order:

- `process/telling.md`: Taxonomy, Owner, Initiated by, Direction, Lever, Effect
- `position/teller.md`: Taxonomy, Owner, Has, Obligations, Loses, Drives
- `pitch/grimm.md`: Taxonomy, Owner, Tenor, Undertow, Nerve, Echo

The front matter of this brief shows how to begin each file. Technical things stand there and nowhere else. Quote a title that contains a colon.

Links lead only to the files of this Pattern and to the sources.

## The Sourcebook

It has the chapters Line of Work, Origin, Restrictions and Encoding, and it is written in German.

Take its front matter and the chapter Origin from this brief. You may join sentences so that they read well. Don't change what was read, how thoroughly it was read, or what stays open.

You write the other three chapters. Line of Work says what question the Pattern answers. Restrictions records the chosen artistic boundaries and the grounding of any claim. Encoding says how each way of telling took its own form, how the witnesses informed it and what was invented on the way.

If you declare a claim in the front matter, give it a heading of its own under Restrictions. Say in a sentence whether it is attested, disputed or a guess, and where its grounding ends. That goes for claims about the sources, about how the tales are told and about what scholars have found. An artistic choice is no such claim, so record it as a choice.

## What you hand in

Hand in the five files. You may get the output of the format checks back and correct the files, up to three times.

## The chapter Origin

Scene Shop hat die Quellen gesucht und gelesen. Jeder Abschnitt hält fest, wie eingehend die jeweilige Quelle geprüft wurde.

### Vorrede der Brüder Grimm

Scene Shop las die Transkription der Vorrede. Die Herausgeber beschreiben ihre Sammlung als ein wissenschaftliches und literarisches Vorhaben zur Bewahrung der Überlieferung. Sie weisen auch auf sprachliche Bearbeitungen hin. Dieser Befund ist belegt; aus der erklärten Treue zum Überlieferten folgt jedoch keine wortgetreue Aufzeichnung jeder Erzählsituation.

### Göttinger Editionsnachweis

Scene Shop las den bibliographischen Nachweis zur Identität der Ausgabe. Der bibliographische Nachweis ersetzt keinen vollständigen Vergleich der Erzähltexte mit dem Druck.

### Kasseler Handexemplare

Scene Shop las die institutionelle Beschreibung, nicht sämtliche Manuskripte. Die handschriftlichen Korrekturen und Eintragungen belegen redaktionelle Arbeit. Ohne einen konkreten Beleg lässt sich eine einzelne Formulierung jedoch keinem der beiden Brüder sicher zuschreiben.

### Jack Zipes, Einleitung

Scene Shop zog die zugängliche Forschungsdarstellung heran. Die Forschung beschreibt Veränderungen des Stoffes und insbesondere Wilhelms stilistische Arbeit. Wer einzelne Änderungen vorgenommen hat, bleibt offen. Spätere Ausgaben belegen keinen Kenntnisstand von 1845.

### Jack Zipes, Essay

Scene Shop las die Forschungsdarstellung zur Auswahl und Bearbeitung im Verlauf der Veröffentlichung. Sie ergänzt die Einleitung, ohne den einzelnen Satz einem bestimmten Bruder zuzuschreiben.

### Hänsel und Grethel

Scene Shop las die seitenbezogene Transkription, nicht das vollständige Faksimile. In diesem Text sind die anfängliche Not, wiederholte Gänge unter veränderten Bedingungen, konkrete Handlungen und direkte Rede belegt. Gefühle und Gedanken kommen ebenfalls vor. Der Text verbindet eine eröffnende Situation mit raschen Übergängen; am Schluss tritt die Erzählerstimme deutlich hervor. In der entsprechenden Konfliktpassage bezeichnet der Erzähler die Frau auf S. 92 als Stiefmutter. Dieser letzte Befund beruht auf Scene Shops Vergleich der Transkriptionen und ist noch nicht unabhängig geprüft. Auf S. 96–97 erhält ein Ruf eine Antwort in Versen, bevor es zur Begegnung kommt, und ein eingefügter Augenblick des Innehaltens geht der Ankunft voraus. Die Wendung wird dadurch aufgeschoben.

### Hänsel und Gretel

Scene Shop verglich die entsprechenden transkribierten Stellen mit der Ausgabe von 1843. In der früheren Konfliktpassage heißt die Frau Mutter. Die beiden Fassungen bezeichnen die familiäre Rolle unterschiedlich. Offen bleibt, wer die Änderung vornahm, was sie veranlasste und ob die Bezeichnung in der ganzen Erzählung vereinheitlicht wurde. Die unabhängige Prüfung der Seiten steht aus. Auf S. 54 folgt der Schrecken dem Ruf unmittelbar; die spätere Antwort fehlt.

### Hänsel und Grethel, Ausgabe von 1840

Scene Shop las die Transkription mit Seitenangaben. Die Antwort auf den Ruf steht hier bereits, der Augenblick des Innehaltens vor der Ankunft noch nicht. Die beiden Änderungen gehören also nicht zusammen. Die Erzählung ist im Druck schrittweise gewachsen.

### Hans-Jörg Uther

Scene Shop las die Seite des Handbuchs, nicht die Handschrift. Das Handbuch erkennt in der Antwort auf den Ruf einen handschriftlichen Nachtrag Wilhelms, der fast unverändert in die Ausgabe von 1819 einging. Der Beitrag soll von Henriette Dorothea Wild stammen. Spätere Erweiterungen bringt das Handbuch mit einer Mundartfassung in Verbindung, die August Stöber 1842 veröffentlichte. Wilhelm ist hier als Bearbeiter eines weitergegebenen Beitrags belegt, nicht als Urheber der Worte. Für andere Änderungen folgt daraus nichts.

### Rothkäppchen

Scene Shop las die Transkriptionen mit Seitenangaben, nicht die Drucke selbst. In der Ausgabe von 1843 bringt ein knapper Nebensatz die Handlung an einen anderen Ort, und die Erzählung geht ohne Pause weiter. In der Ausgabe von 1850 kehrt eine Frage in gleicher Form viermal wieder, während sich das Gewicht des Gesprächs verschiebt. Nach dem ersten Schluss setzt die Erzählung noch einmal an und gibt eine weitere Fassung wieder. Wiederkehr ist hier nicht an die Zahl drei gebunden, und ein Schluss kann wieder geöffnet werden.

### Aschenputtel

Scene Shop las die transkribierte Seite. Die dritte Gelegenheit setzt die Bewegung der beiden früheren fort, doch ein veränderter Umstand gibt ihr eine bleibende Folge. Eine feste Dreizahl für alle Erzählungen ist damit nicht belegt.

### Fundevogel

Scene Shop las die transkribierten Stellen in den Ausgaben von 1843 und 1850. Dieselbe gegenseitige Zusage kehrt in veränderten Lagen wieder. Der letzte Satz lässt das Leben unter einer Bedingung über das Erzählte hinaus weitergehen. Nicht jede Erzählung schließt so.

### Rumpelstilzchen

Scene Shop las die transkribierten Seiten der Ausgabe von 1850. Eine Frage wird mehrmals gestellt und bleibt ohne Erfolg, bis eine neue Nachricht hinzukommt. Die Wendung folgt aus dem veränderten Umstand und nicht aus der dritten Wiederholung allein.

### Der Froschkönig oder der eiserne Heinrich

Scene Shop verglich die transkribierten Anfänge von 1812 und 1843. Die frühere Fassung beginnt mit einer Formel und einer Person. Die spätere stellt eine ferne Zeit voran und führt den Schauplatz weiter aus. Zwei Formeln führen also auf verschiedene Weise aus dem Alltag hinaus. Wer diese Änderung vornahm, ist nicht festgestellt.

### Clemens Brentano an Achim von Arnim

Scene Shop las den Brief nur als Zitat in der späteren Forschung. Brentano lobt die Vorrede der ersten Ausgabe, findet die Sammlung aber weniger befriedigend als erwartet und stört sich an der Kürze mancher Erzählungen. Ein Leser der Zeit konnte die Knappheit also auch als Mangel empfinden. Der Brief gilt nicht der Ausgabe von 1843.

### Walter Scott an Edgar Taylor

Scene Shop las den Brief nur als Zitat in einem späteren Aufsatz. Scott schreibt über die englische Übersetzung und nennt den Reiz des Wunderbaren, den er in den Erzählungen findet. Nüchternes Erzählen schließt Staunen nicht aus. Ein unabhängiges Urteil eines Lesers über die Ausgabe von 1843 hat Scene Shop nicht gefunden.

### Die Erbsenprobe

Scene Shop verglich das Titelblatt und die drei gedruckten Seiten visuell mit der festgehaltenen Transkription. In dieser Ausgabe kündigt die Königin die Hochzeit an. Die Erzählung hat einen anderen Schluss als der frühere dänische Druck. Der genaue Überlieferungsweg und das individuelle Wissen der Brüder bleiben offen. Diese Ausgabe dient hier ausschließlich als Herkunftsbeleg im Abschnitt Origin.

### Prindsessen paa Ærten

Scene Shop verglich das Titelblatt und die drei gedruckten Seiten visuell. Der dänische Druck ist früher als die Ausgabe der Brüder Grimm von 1843. Die verwandten Stoffe und verschiedenen Schlusspassagen belegen keinen direkten Kopiervorgang und bilden kein reines Stilexperiment. Diese Ausgabe dient hier ausschließlich als Herkunftsbeleg im Abschnitt Origin.

### Bolte und Polívka

Scene Shop hat für den Vergleich die späteren Kommentarstellen gelesen. Die nachträgliche Bezeichnung 182a ist nicht die Nummer der Ausgabe von 1843. Der Kommentar belegt keine Äußerung der Brüder im Jahr 1845.

### Inhaltsnachweis der sechsten Auflage

Scene Shop las den Inhaltsnachweis. In der sechsten Auflage steht unter Nummer 182 eine andere Erzählung. Warum die frühere Erzählung nicht übernommen wurde und wie der Stoff überliefert wurde, bleibt offen.

## From the sources to the Pattern

This passage is a help for the chapter Encoding. You may use it in your own words.

Belegte Textbefunde sind keine universellen Stilgesetze. Als mögliche erzählerische Verfahren kann KHAI eine eröffnende Schwelle, bei Bedarf wiederholte und gesteigerte Handlungsschritte, konkrete Handlung und Rede statt ausgedehnter Innenschau, unterschiedliche Arten des Schlusses und die Auswahl und Bearbeitung überlieferten Stoffs anbieten. Humor, Erzählerkommentar, Gefühle, Wahl und Abweichung bleiben möglich. Nüchterne Knappheit, ein verhaltener Ton bei Gefahr und ein zügiger Satzrhythmus gehören allein zum austauschbaren Pitch. Sie schreiben kein erzählerisches Verfahren vor. Es gibt keine Bindung an eine Tongue. Der Vergleich der beiden Erzählungen dient ausschließlich als Herkunftsbeleg im Abschnitt Origin. Eine dritte und eine vierfache Wiederkehr sind belegt; eine feste Zahl folgt daraus nicht. Nach der Abfrage bei den beteiligten Teams wurde keine weitere bestimmte und zugängliche Quelle für diese Einträge als noch zu beschaffen eingestuft.
