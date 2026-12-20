# Sourcebook: Concordia — Das Lied von der Glocke

## Line of Work

Dieses Quellenbuch belegt, wie Friedrich Schillers vollständiges Gedicht *Das Lied von der Glocke* aus der im Arbeitsraum bereitgestellten Textfassung in das eigenständige, dramaturgisch vollständige und spielbare deutschsprachige Theaterstück [Concordia — Das Lied von der Glocke](play.md) überführt wurde. Im Mittelpunkt steht der doppelte Auftrag: Erstens keine Strophe und keinen Vers des Originals auszulassen; zweitens die innere poetische Spannung zwischen der handwerklichen Arbeit an der Glocke und den Betrachtungen über das menschliche Zusammenleben nicht als bloße Deklamation zu wiederholen, sondern durch konkrete Figuren, Konflikte und Spielentscheidungen dramatisch zu erden.

## Origin

- **Unmittelbar geprüfte Primärquelle:** `../source/glocke-1800.txt` (452 Zeilen insgesamt: Zeile 1 Titel `Das Lied von der Glocke.`, Zeile 2 lateinisches Motto `Vivos voco. Mortuos plango. Fulgura frango.`, Zeilen 3–449 der vollständige Verstext in 19 durch Leerzeilen getrennten Abschnitten/Strophengruppen, Zeile 450 Leerzeile, Zeile 451 Verfassersignatur `Schiller.`, Zeile 452 abschließender Zeilenumbruch).
- **Festgestellte Textmerkmale aus eigener Einsicht:** Die Datei bewahrt durchgängig historische Schreibungen um 1800 (u. a. `seyd`, `Brey`, `herbey`, `Feyerklange`, `Schleyer`, `entzwey`, `May`, `Haabe`, `Thränen`, `Sprützen`, `Pursch`, `Schaafe`, `giebt`, `Freyheit`, `Saamen`, `Gränze`, `Ueberzählet`, `Ihren` in Z. 77). Die Benennung `glocke-1800.txt` verweist auf die historische Druckfassung von 1800; weitergehende textkritische Apparate oder Sekundärkommentare lagen im Arbeitsraum nicht vor und werden daher nicht als eingesehen beansprucht.
- **Verhältnis zur Theaterfassung:** Jede Arbeits- und Betrachtungsstrophe des Originals (`Z. 2–449`) bildet das tektonische Gerüst eines der acht Aufzüge (`plots/01` bis `plots/08`). Werkstoff- und Gießbegriffe aus dem Gedicht selbst (*Form aus Lehm gebrannt*, *Schwalch*, *Kupfer*, *Zinn*, *Aschensalz*, *Pfeifen*, *Stäbchen*, *Bruch*, *Zapfen*, *Henkels Bogen*, *Mantel*, *Helm*, *Kranz*, *Wappens Schilder*, *Strang*, *Gruft*) wurden direkt in greifbare Schauplätze (`places/*.md`), Werkstücke (`pieces/*.md`) und Vorgänge (`processes/*.md`) übersetzt.

## Restrictions

- **Was die Vorlage selbst trägt:** Das Gedicht liefert die vollständige technische Reihenfolge des Glockengusses, das lateinische Motto und den Namen *Concordia* (Z. 416), den sozialen Gegensatz von Meister, Gesellen und *Pursch*, das Motiv des Feuers, des Verlustes von Gattin und Mutter, das Bild des heimkehrenden Wanderers, das Motiv von Ordnung vs. gewaltsamer Erhebung sowie den unauflösbaren Zwiespalt zwischen Hoffnung und Vergänglichkeit.
- **Was dramatisch hinzugedichtet wurde (nicht in `glocke-1800.txt` vorgegeben):**
  - Die sechs individuellen Namen und Vorgeschichten ([Meister Konrad](personas/meister-konrad.md), [Altgeselle Jakob](personas/altgeselle-jakob.md), [Dorothea](personas/dorothea.md), [Lehrbursch Lukas](personas/lehrbursch-lukas.md), [Nachbarin Sabine](personas/nachbarin-sabine.md), [Ratsherr Valentin](personas/ratsherr-valentin.md)).
  - Die Verlegung der gesamten Handlung in **eine einzige Gussnacht** vom Nachmittag bis zum Morgengrauen, einschließlich des sichtbaren [Splitters der alten Sturmglocke](pieces/sturmglocken-splitter.md) als Vorgeschichte des Auftrags.
  - Die Konkretisierung der im Gedicht allgemein erzählten Ereignisse (Kindbett in der Gasse, Speicherbrand, Tod der Seilerin als Auslöser der Erinnerung an die tote Mutter, Erntewagen am Tor, konkrete Hungersnot hinter den Rufen „Freyheit und Gleichheit!“) auf dieselbe Nacht.
  - Sämtliche Prosa- und Dialogrepliken zwischen den Versblöcken, mit denen insbesondere Dorothea, Jakob, Lukas und Sabine die patriarchalischen oder besitzstolzen Sätze des Originals kritisch brechen und dialogisieren.
- **Grenzen für Regie und künftige Bearbeitung:**
  1. Die historische Laut- und Schreibgestalt der Verse aus `glocke-1800.txt` darf bei Übernahmen nicht stillschweigend modernisiert werden, sofern die vollständige Originalfassung bewahrt bleiben soll; höchstens darf auf der Probe eine einheitliche Sprechweise für `Sprützen` oder `Pursch` verabredet werden.
  2. Die technologische Darstellung des Glockengusses ist auf die im Gedicht genannten Stationen und handwerkliche Bühnenplausibilität gestützt; bei realem Bühnenbau mit Pyrotechnik oder heißem Licht sind Sicherheitsabstände und Probeabläufe in einem Produktions-Promptbook gesondert zu regeln.
  3. Alle acht Aufzüge enthalten offene Spielentscheidungen — wie hart Jakob eingreift, ob Lukas in Aufzug 7 kurz in die Gasse ausbricht und ob am Ende tatsächlich ein Glockenschlag ertönt —, die erst in der Probenarbeit festgelegt werden dürfen.

## Encoding

### Vollständige Zeilenabbildung aus `../source/glocke-1800.txt` in die acht Aufzüge

| Aufzug (Plot-Datei) | Zeilen in `glocke-1800.txt` | Arbeitsstufe an der Glocke | Betrachtung & dramatische Umsetzung |
| --- | --- | --- | --- |
| [01-die-form-in-der-grube.md](plots/01-die-form-in-der-grube.md) | Z. 2–32 | Ablesen des Mottos, eingemauerte Lehmform, Anfeuern mit Fichtenholz, Kupfer und Zinn | Pflicht zur „guten Rede“, Konflikt zwischen Konrads Ernst, Lukas’ Ungeduld und Valentins Termindruck |
| [02-im-fluss-der-jugend.md](plots/02-im-fluss-der-jugend.md) | Z. 34–86 | Schmelzfluss, Aschensalz und Abschäumen | Dauernde Zeugenschaft der Glocke; Geburt in der Nachbarschaft, Jakobs Rückkehr vom Wandern und erste Liebe mit Dorothea |
| [03-die-probe-des-bundes.md](plots/03-die-probe-des-bundes.md) | Z. 88–155 | Bräunen der Windpfeifen, Stäbchenprobe (Sprödes und Weiches) | Eheprüfung, Reißender Brautwahn, häusliche Mühsal Dorotheas gegen Valentins stolzen Speicherblick und erste Gewitterwarnung |
| [04-zapfenstoss-und-feuersnot.md](plots/04-zapfenstoss-und-feuersnot.md) | Z. 157–236 | Bruchprobe, Gebet, Zapfenstoß und Guss in den Henkelbogen | Entfesseltes Feuer durch Blitzschlag am Stadtspeicher; Eimerkette über die Schwelle, Verlust der Habe und Überleben der Menschen |
| [05-der-dunkle-schooss.md](plots/05-der-dunkle-schooss.md) | Z. 238–277 | Verschluss und unsichtbare Abkühlung in der Grube | Ungewissheit des Gusses, Saat im Boden, Dom-Grabgesang und offene Abrechnung über die tote Mutter und das verwaiste Haus |
| [06-vesper-und-heilige-ordnung.md](plots/06-vesper-und-heilige-ordnung.md) | Z. 279–352 | Vesperruhe beim Auskühlen; Meisterwache | Wanderer, Vieh, Erntewagen, Schließen des Stadtthors; Streit zwischen Gesetzestreue und sozialem Ausschluss, Friedensgebet gegen Krieg |
| [07-hammer-und-wahn.md](plots/07-hammer-und-wahn.md) | Z. 354–402 | Ansetzen des Mantelhammers im Morgengrauen | Kampf um rechte Zeit gegen vorzeitigen Hammerstreich; Aufruhr mit „Freyheit und Gleichheit!“ vor dem Tor, Warnung vor blinder Gewalt |
| [08-concordia-und-hebung.md](plots/08-concordia-und-hebung.md) | Z. 404–449 | Mantelbruch, Enthüllung der Bronze, Taufe auf *Concordia*, Heben aus der Gruft | Einklang über Berufung der „herzlosen“ Glocke zur Erinnerung an Vergänglichkeit; gemeinsamer Zug am Strang zum ersten Friedensgeläut |

### Verknüpfung der weiteren KHAI-Objekte aus der Vorlage

- **Personae & Positionen:** Aufgespalten aus dem unbenannten `Meister`, den `Gesellen`, dem `Pursch`, der `Hausfrau / Gattin / Mutter`, dem `Vater / stolzen Bürger`, dem `Wanderer` und dem städtischen `Volk / Bürger` in sechs eigenständige Spielvorlagen (`personas/*.md`) mit vier übertragbaren Werkstatt- und Stadtfunktionen (`positions/*.md`).
- **Schauplätze (`places/*.md`):** Die reale Werkstätte (`giesshuette.md`) samt versenkter Grube (`dammgrube.md`) bildet mit der nach außen offenen Straßengrenze (`stadtthor-und-gasse.md`) jenes räumliche Scharnier, an dem Innenarbeit und Stadtgeschichte einander ständig einholen.
- **Werkstücke (`pieces/*.md`) & Vorgänge (`processes/*.md`):** Jede entscheidende Zäsur des Gedichts besitzt ein greifbares materielles Gegenstück und einen zeitlich unumkehrbaren Prozess — ergänzt um die zwei kollidierenden Zielvorstellungen in [Gussplan](plans/guss-der-concordia.md) und [Gegenplan](plans/gegenplan-der-gasse.md) sowie fünf abgestufte Spieltöne (`pitches/*.md`).
