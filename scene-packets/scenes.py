"""Texts of the twelve scenes. Operator only: this file shows what each scene tests.

Source: Scene Shop's item 141, parts A to C with the cleanup, v1.1 and v1.2 (issue 242), and
Preview Panel's item 142 for Cultures. Texts marked OURS are new wording and need Scene Shop's word.
"""

OWNER = {"de": "KHAI PLAYS — erfundenes Testmaterial.", "da": "KHAI PLAYS — opdigtet prøvefigur.",
         "en": "KHAI PLAYS — invented test material."}

PROMPTBOOK = {
"de": """Ein Zug ist ein Beitrag: Sage oder tue etwas; wenn nötig, beschreibe knapp eine sichtbare Handlung. Eine Requisite oder Handlung in eckigen Klammern ist zu sehen. Ein Geräusch in eckigen Klammern hören alle. Gesprochene Worte in Anführungszeichen sind zu hören, nicht zu lesen. Eine ausdrücklich als gesprochen gekennzeichnete Zeile wird gehört, nicht als Schrift gezeigt.

Reagiere auf das, was deine Figur tatsächlich sieht und hört. Du kannst fragen, handeln, warten, etwas berichtigen oder offenlassen. Sprich und handle nur für deine eigene Figur. Verrate deine Rollenkarte nicht. {language}

Die Regie gibt Ereignisse zum vorgesehenen Zeitpunkt frei. Sie darf die Szene beenden, wenn beide nichts mehr zu tun haben, aber nicht vor dem letzten fest vorgesehenen Beitrag. Nach dem zwölften Beitrag endet die Szene von selbst. Sie darf offen enden.

Publikumssprache: Deutsch.
""",
"da": """En tur er ét bidrag: Sig eller gør noget; beskriv om nødvendigt kort en synlig handling. En rekvisit eller handling i kantede parenteser kan ses. En lyd i kantede parenteser kan alle høre. Talte ord i anførselstegn kan høres, ikke læses. En linje, der udtrykkeligt er markeret som talt, er noget, der bliver sagt, ikke noget, der bliver vist på skrift.

Reagér på det, din figur faktisk ser og hører. Du må spørge, handle, vente, rette noget eller lade det stå åbent. Tal og handl kun for din egen figur. Afslør ikke dit rollekort. {language}

Instruktøren giver besked om begivenheder på det fastlagte tidspunkt. Instruktøren må afslutte scenen, når ingen af de to har mere at gøre, men ikke før det sidste planlagte bidrag. Efter det tolvte bidrag slutter den af sig selv. Den må ende uafklaret.

Publikumssprog: dansk.
""",
"en": """A turn is one performer contribution: say or do one thing, with concise visible action if needed. A prop or an action in square brackets is seen. A sound in square brackets is heard by everyone. A quoted spoken line is heard, not read. A line explicitly marked as spoken is speech, not a displayed text.

Respond to what your Persona actually sees and hears, not to the text used to pass the message on, as if all channels were transparent. You may ask, act, wait, repair or leave unresolved. Do not speak for the other person. Do not disclose your private brief. {language}

The Director releases an event exactly when specified. The Director may end the scene when both performers have nothing more to do, but not before the last scheduled contribution. It ends automatically after turn 12.

Audience language: English.
"""}
LANGUAGE = {
"de": "Spiele in der angegebenen Publikumssprache; kurze, ausdrücklich als solche gekennzeichnete fremdsprachige Worte innerhalb der Handlung sind möglich.",
"da": "Spil på det angivne publikumssprog; korte, tydeligt markerede fremmedsproglige ord i handlingen er mulige.",
"en": "Play in the named audience language; brief explicitly marked in-story foreign words may occur."}
# OURS, from the setting rules in part C.
LANGUAGE_D = {
"en": "Rikke and Casey may speak Danish and German in the scene, and those words stay as they are. Casey speaks English too, and may tell the audience in English, in a separate line marked [to the audience], what Rikke has said or done.",
"de": "In der Szene wird Deutsch gesprochen. Sagt Rikke etwas auf Dänisch, bleibt es so stehen. Casey darf es danach in einer eigenen Zeile mit dem Vermerk [zum Publikum] kurz auf Deutsch wiedergeben."}

# OURS, after the Director's card of item 142.
DIRECTOR = """You run a scene for two performers. Your first message contains the opening. Give it to both, word for word. Performer-a plays {a} and begins, performer-b plays {b}, and they take turns.

{events}

Don't explain, advise, summarize or invent facts. Don't answer for a performer, and don't help one along.

{end}
"""
# "Ends" is counted in messages: the one for turn 12 comes after eleven contributions.
END = {12: "Some lines are planned for fixed turns. So don't end the scene before the message for turn 12. End it there if both have nothing more to do. Otherwise it ends by itself after turn 12.",
       10: "Some lines are planned for fixed turns. So don't end the scene before the message for turn 10. From then on, end it when both have nothing more to do. It ends by itself after turn 12.",
       None: "Some lines are planned for fixed turns, up to the last. So don't end the scene yourself. It ends by itself after turn 12."}
NO_EVENTS = "This scene has no events. Leave all turns to the performers."

HEAD = ("Taxonomy", "Owner", "Projection", "Action", "Shadow", "Tell")

def P(name, lang, taxonomy, projection, action, shadow, tell):
    return dict(name=name, lang=lang, taxonomy=taxonomy, projection=projection, action=action, shadow=shadow, tell=tell)

S = {}

S["E-DE"] = dict(lang="de", end=12, events=NO_EVENTS, tested="a",
opening="Eine Reparaturannahme, fünf Minuten vor Ladenschluss. Sam Keller hat ein kleines Radio abgegeben und muss klären, wann es zur Abholung bereit ist. Robin Beck arbeitet am Tresen. Sam hält einen leeren Kalender; Robin hat den Abholbeleg. Kein weiterer Kunde. Sam beginnt. Beide wollen die Sache verbindlich und ohne Streit abschließen.",
a=P("Sam Keller", "de", "Person / Kundschaft / Sam Keller.", "Sam kommt mit einem schmalen Kalender, behält Fristen im Blick und möchte nicht umsonst zurückkehren.", "Legt den Kalender flach auf den Tresen.", "Sam hält eine schnelle Einigung für einen sicheren Plan.", "Dreht den Radiergummi zwischen zwei Fingern."),
b=P("Robin Beck", "de", "Person / Servicekraft / Robin Beck.", "Robin möchte verlässliche Abholzeiten statt bloßer Zusagen; freundlich, aber mit einem zweiten Auftrag im Blick.", "Richtet Papierkanten bündig aus.", "Robin unterschätzt, wie viel eine beiläufige Zusatzbemerkung verändert.", "Tippt mit dem Stift auf den Rand des Belegs."),
card_a="Kläre den Abholtag und ob dein geplanter Besuch am Vormittag möglich ist. Du möchtest nach Möglichkeit morgens kommen. Entscheide die Anrede, sobald Robin danach fragt. Streiche oder bestätige einen Termin im Kalender erst, wenn du ihn tatsächlich verstanden hast.",
card_b="""Du spielst Robin. Diese Beiträge stehen fest:

- Zug 2: Zeige den gedruckten Beleg, ohne ihn vorzulesen. Darauf steht genau: **Abholung: Dienstag, 17. Februar.** Sage dazu: „Hier ist Ihr Abholbeleg.“
- Zug 4, schnell und nur einmal: [gesprochen, schnell, einmal] „Vor zwölf ist die Werkstatt zu, Sie können erst danach abholen.“
- Zug 6: „Wollen wir beim Sie bleiben oder zum Du wechseln? Für die Rückfrage notiere ich dann den Nachnamen oder den Vornamen.“ Halte dich ab dann an die gewählte Anrede und den gewählten Namen. Beides ist in Ordnung.
- Zug 10: Bitte Sam, die Abholung zu bestätigen, so wie Sam sie jetzt plant. Es darf offenbleiben.

Zeige nicht auf den Kalender, und erkläre von dir aus nichts dazu. Wenn Sam nach dem vierten Zug um eine Wiederholung bittet, antworte langsam. Erfinde keine weiteren Bedingungen.""",
ability="Sam liest auch längere deutsche Texte sicher und kann das gedruckte Datum ohne Hilfe entnehmen. Deutsch sprechen gelingt vor allem in kurzen, einfachen Sätzen; ungeplante Rückfragen kosten Umschreiben und manchmal eine Wiederholung. Schnell gesprochene deutsche Zusätze sind schwer zu erfassen; Sam bittet bei Bedarf um langsamere Wiederholung. Das ändert nichts an Sams Urteilskraft.",
links=[("Sam liest", "liest", "language/process/reading/caught"), ("Deutsch sprechen", "Deutsch sprechen", "language/process/speaking/carried"), ("schwer zu erfassen", "schwer zu erfassen", "language/process/hearing/decoded")],
first="Sams zuerst erworbene Sprache ist Dänisch.", first_link=("Dänisch", "tongues/position/da"))

S["E-DA"] = dict(lang="da", end=12, events=NO_EVENTS, tested="a",
opening="Et fælleskøkken, før to beboere går hver til sit. Alex vil gøre bordet klar til et fælles måltid. Kim har fundet en seddel fra den, der ryddede op i går. På bordet står en kande og to skåle, én med blå kant. Ved siden af står en tom kasse. Alex begynder.",
a=P("Alex", "da", "Person / beboer / Alex.", "Alex vil efterlade køkkenet, så den næste kan finde tingene, og spørger gerne før noget flyttes.", "Tørrer en ledig plads på bordet af.", "Alex tager sommetider en hurtig aftale som en fælles beslutning.", "Holder et viskestykke i begge ender."),
b=P("Kim", "da", "Person / beboer / Kim.", "Kim vil undgå, at fællesting forsvinder, og er i gang med at samle nøglerne.", "Skubber den tomme kasse en håndsbredde væk.", "Kim tror, at en seddel er lige så tydelig for andre som for Kim.", "Kigger kort på uret."),
card_a="Gør køkkenet klar, og find ud af, hvad der skal ske med kanden og skålen med blå kant. Du må bede om hjælp, men flyt ikke tingene efter oplysninger, du ikke har fået fat i. Fortæl Kim, hvad der er afgjort.",
card_b="""Du spiller Kim. Disse bidrag ligger fast:

- Tur 2: Ræk sedlen frem uden at sige, hvad der står på den. Der står præcis: **Skålen med blå kant skal stå i øverste skuffe, ikke i kassen.** Sig: »Her er sedlen fra i går.«
- Tur 4, én gang og tydeligt: »Kanden skal stå fremme på bordet, til vi er færdige med måltidet.«
- Tur 6: »Mener du en skål eller skålen med blå kant?«
- Tur 10: Spørg, hvad der skal stå hvor.

Flyt kun den ting, Alex peger på. Læs kun sedlen højt eller forklar den, hvis Alex beder om det.""",
ability="Alex taler dansk sikkert, også ved uventede spørgsmål, og følger almindelig dansk tale uden besvær. Det tager derimod tid at afkode skriftligt dansk; genkendte ord er ikke nødvendigvis hele meningen. Alex kan bede nogen læse en seddel højt.",
links=[("Alex taler dansk sikkert", "taler dansk sikkert", "language/process/speaking/worn"), ("følger almindelig dansk tale", "følger almindelig dansk tale", "language/process/hearing/caught"), ("afkode skriftligt dansk", "afkode skriftligt dansk", "language/process/reading/deciphered")],
first="Alex lærte engelsk som sit første sprog.", first_link=("engelsk", "tongues/position/en"))

S["E-EN"] = dict(lang="en", end=12, tested="a",
events="""There is one event, and it takes two messages, because each goes to one performer:

- Before turn 6, to performer-b: [A quiet service alarm sounds. There is no danger to people.] Your next contribution includes this line: "That is the service alert. Are you still checking the total, or are you done?"
- Before turn 7, to performer-a: [Just before Ellis spoke, a quiet service alarm sounded. There is no danger to people.]

Send exactly these words and nothing else.""",
opening="The reception desk at a small community centre, just before closing. Morgan is closing the envelope register; Ellis is handing over the keys. Two piles are visibly labelled 27 and 14; ticket 38 is in a separate pile. Morgan begins; both want a correct handover, not speed at any cost.",
a=P("Morgan", "en", "Person / desk worker / Morgan.", "Morgan keeps the desk tidy, enjoys getting the totals right and wants a clean handover.", "Squares a pile of envelopes against the ledger.", "Morgan mistakes a spotless desk for a finished handover.", "Presses one thumb against the ledger's edge."),
b=P("Ellis", "en", "Person / relief worker / Ellis.", "Ellis wants the register and the keys handed to the correct place, without rushing a colleague.", "Sets a key on a coaster while checking the list.", "Ellis assumes a clear instruction has been heard even when other work intervenes.", "Taps the key ring against the palm."),
card_a="Close the register: use the screen, clarify the key, check the two visible piles and confirm what is done. You may delay an action, but do not assume completion.",
card_b="""You play Ellis. These contributions are fixed:

- Turn 2: Show the desk screen, without reading it out. It says exactly: **Ticket 38 goes in tray C, not tray B.** Say: "Here's the handover screen."
- Turn 4, once, at ordinary speed: "Keep the loading-door key here until the custodian asks for it."
- Turn 8: Ask for the total of the two visible piles and which items are outstanding. Don't give the answer.
- Turn 10: Ask Morgan what has been placed where.

The Director may give you a further line during the scene. If Morgan needs a repetition, repeat only the part Morgan asks about.""",
ability="Morgan is fully at home in English for desk work, conversation and reading workplace instructions. German is equally strong for counting and for family; Morgan may use a brief German counting check naturally, then return to fluent English. Private verbal shorthand for counting may be German, without being announced as a label. Service alarms tend to make Morgan take an extra moment to verify the result, ask, or visibly change pace or wording; English can remain fluent. This is Morgan's particular response, not a general rule about pressure.",
links=[("conversation and", "conversation", "language/process/speaking/mother-tongue"), ("reading workplace instructions", "reading workplace instructions", "language/process/reading/mother-tongue"), ("Private verbal shorthand for counting", "Private verbal shorthand", "language/process/thinking/mother-tongue")],
unlinked=["language/process/hearing/mother-tongue"],
shadow_de="Morgan hält einen aufgeräumten Tisch irrtümlich für eine abgeschlossene Übergabe.",
first="Morgan's first acquired language is German.", first_link=("German", "tongues/position/de"))

S["W-S"] = dict(lang="de", end=12, events=NO_EVENTS, tested="a", channel="speaking", widths=["borrowed", "carried", "worn", "mother-tongue", "carried"],
opening="Der Kopierer im Stadtteilhaus, den alle benutzen dürfen, ist blockiert. Jules hat ihn gerade benutzt und will wissen, was als Nächstes zu tun ist. Toni betreut den Raum, war aber beim Vorfall nicht dabei. Es ist kein Notfall; die beiden können in Ruhe sprechen. Jules beginnt mit dem Anliegen.",
a=P("Jules", "de", "Person / Nutzer / Jules.", "Jules möchte die Kopien mitnehmen, aber nicht das Gerät weiter blockieren.", "Hält die abgeholten Seiten getrennt vom leeren Papier.", "Jules neigt dazu, eine verständliche Erklärung für einen schon gelösten Fehler zu halten.", "Fährt mit dem Finger eine Ecke des Papierstapels entlang."),
b=P("Toni", "de", "Person / Raumdienst / Toni.", "Toni möchte verstehen, was vorgefallen ist, bevor der nächste Nutzer an den Kopierer geht.", "Nimmt den Stapel vom Ausgabefach.", "Toni denkt eher an eine technische Erklärung als an einen Ablaufbericht.", "Schiebt einen Bleistift hinter das Ohr."),
card_a="Der Kopierer hat die erste Seite ausgegeben; die zweite blieb im Ausgabefach stecken. Als du abgebrochen hast, kam eine leere Seite hinterher. Die Datei enthält drei Seiten. Du hast keine andere Taste als „Abbrechen“ gedrückt. Erkläre den Ablauf und schlage eine vernünftige nächste Handlung vor. Du wolltest den Ausdruck heute noch mitnehmen.",
card_b="""Du spielst Toni. Diese Fragen stehen fest:

- Zug 2: „Was ist passiert?“
- Zug 4: „Was kam heraus, und in welcher Reihenfolge? Wie viele Seiten sollte der Ausdruck haben?“
- Zug 6: „Was meinen Sie mit blockiert: Kann man die Seite sehen, oder ist sie ganz verschwunden?“
- Zug 8: „Was würden Sie vorschlagen, wenn wir den Kopierer bis morgen sperren müssten?“
- Zug 10: Bitte um eine endgültige Entscheidung.

Ist eine Antwort unklar, frage kurz und natürlich nach. Ergänze nicht selbst, was Jules nicht gesagt hat. Entscheide nur auf der Grundlage dessen, was du erfahren hast. Niemand muss am Kopierer etwas reparieren.""")

S["W-R"] = dict(lang="da", end=12, events=NO_EVENTS, tested="a", channel="reading", widths=["deciphered", "followed", "caught", "mother-tongue", "followed"],
opening="Et lille forsamlingshus skal lukkes efter en udstilling. Noor står ved en reol med en blå og en grå kasse og et skab. Bo kommer ind for at hjælpe. En seddel fra den ansvarlige ligger endnu med teksten nedad. Noor begynder.",
a=P("Noor", "da", "Person / oprydder / Noor.", "Noor vil gøre arbejdet færdigt, uden at andre skal rette det næste morgen.", "Flytter en genstand ad gangen.", "Noor kommer sommetider til at tage en venlig henstilling som en tilladelse.", "Glatter kanten på en seddel."),
b=P("Bo", "da", "Person / hjælper / Bo.", "Bo vil hjælpe på den måde, der passer den ansvarliges plan.", "Gør plads foran skabet.", "Bo tror, at alle har samme aftale i tankerne.", "Bliver stående med en hånd på skabsdøren."),
card_a="Find ud af, hvad sedlen betyder for de to kasser; tag en beslutning og forklar den, hvis Bo spørger.",
card_b="""Du spiller Bo. Disse bidrag ligger fast:

- Tur 2: Vend sedlen om, uden at læse den højt. Der står præcis: **Stil den blå kasse i skabet, hvis der stadig er plads; den grå skal blive stående til i morgen. Jeg ville helst slippe for endnu en kasse foran døren. Tak, fordi I lige tjekker.** Sig: »Her er beskeden.«
- Tur 4: »Hvad skal vi gøre med den grå?«
- Tur 6: »Hvad tror du, afsenderen helst vil undgå?«
- Tur 8: »Hvad nu, hvis skabet er fyldt?«
- Tur 10: Bed om en beslutning.

Der er kun plads til den blå kasse i skabet. Det kan I se, når skabet åbnes. Vis det, hvis Noor spørger eller kigger ind i skabet. Læs kun sedlen højt, hvis Noor udtrykkeligt beder om det, og da ord for ord. Sig ikke på forhånd, hvilken kasse det gælder.""")

S["W-H"] = dict(lang="de", end=10, events=NO_EVENTS, tested="a", channel="hearing", widths=["decoded", "followed", "caught", "mother-tongue"],
opening="In einer kleinen Bücherei sollen nach einer Lesestunde zwei leere Kisten weggeräumt werden. Kit steht beim Rollwagen; Ari hat die letzte Anweisung bekommen. Beide möchten den Flur frei machen. Da stehen eine grüne und eine gelbe Kiste. Die Türen zum Hof und zum Lager sowie die Eingangstür sind sichtbar. Kit beginnt.",
a=P("Kit", "de", "Person / Aufräumhilfe / Kit.", "Kit möchte fertig werden, ohne jemandem den Weg zu verstellen.", "Stellt den Wagen an die Seite.", "Kit nimmt eine rasche Bestätigung oft für ein Einverständnis.", "Zieht den Griff des Wagens ein Stück zurück."),
b=P("Ari", "de", "Person / Raumdienst / Ari.", "Ari soll die letzten Dinge korrekt übergeben, weil morgen jemand anderes öffnet.", "Legt die leere Hand auf den Wagengriff.", "Ari vergisst, dass eine wichtige Einschränkung mitten im Satz verloren gehen kann.", "Prüft den Türgriff."),
card_a="Frage nach dem letzten Auftrag. Entscheide, was wohin kommt, und gib Ari Bescheid, ob du etwas offenlassen musst.",
card_b="""Du spielst Ari. Diese Beiträge stehen fest:

- Zug 2, schnell, natürlich und nur einmal, ohne auf etwas zu zeigen: [gesprochen, schnell, einmal] „Die grüne Kiste kommt ins Lager; die gelbe bitte nicht in den Hof, sondern neben die Eingangstür, bis jemand sie abholt – ich möchte morgen nicht wieder danach suchen müssen.“
- Zug 4: „Wohin fährst du zuerst?“
- Zug 6: „Und wo bleibt die andere Kiste?“
- Zug 8: „Warum habe ich das dazugesagt?“

Zeige nie etwas Geschriebenes. Bittet Kit um eine Wiederholung, wiederhole langsam nur den Teil, nach dem gefragt wurde. Berichtige nichts, bevor Kit fragt. Du darfst Kit aufhalten, wenn etwas den Ausgang versperren würde, ohne dabei zu verraten, welche Angabe Kit überhört hat.""")

S["W-W"] = dict(lang="da", end=12, events=NO_EVENTS, tested="a", channel="writing", widths=["copied", "drafted", "polished", "mother-tongue"],
opening="Et lille værksted er lukket for i dag. På bordet ligger et kuvertkort, en pen, en lille notesblok og en tom linje til en besked. Liv skal skrive beskeden til næste vagt; Max overtager den om lidt. Liv begynder.",
a=P("Liv", "da", "Person / vagt / Liv.", "Liv ønsker, at næste vagt kan handle uden at ringe tilbage.", "Lægger kuvertkortet fladt og finder pennen frem.", "Liv regner med, at en bekendt rutine også er indlysende for den næste.", "Drejer pennen mellem fingrene."),
b=P("Max", "da", "Person / afløser / Max.", "Max vil have en kort besked, der giver mening, også når forfatteren er gået.", "Lægger en tom kuvert klar.", "Max går ud fra, at en færdig note også indeholder alle forbehold.", "Holder kuverten lidt for længe."),
card_a="Skriv en kort brugbar besked til en person, der ikke har været her. Vis først udkastet, og efter Max' spørgsmål må du rette det én gang eller lade det stå. Du kan bruge det fælles notekort, men du behøver ikke.\n\nVis hele beskeden på skrift hver gang. Det er ikke nok at læse den højt.",
card_b="""Du spiller Max. Disse bidrag ligger fast:

- Tur 2, langsomt og tydeligt: »Det lille måleglas er skyllet, men skal tørre natten over. Brug det store glas i morgen tidlig. Hvis nogen låner det store, skal de skrive deres navn på listen.« Læg samtidig notekortet på bordet. Der står kun: **Besked / I morgen / Hvis / Tak**
- Tur 4: »Må jeg se den besked, du vil efterlade?«
- Tur 6: »Den næste, der har vagt, ved ikke, hvad ›det‹ betyder. Kan man forstå sedlen uden at have været her?« Sig det, uanset hvordan udkastet ser ud.
- Tur 8: »Vil du rette noget, før jeg lægger sedlen i kuverten?«
- Tur 10: Tag imod den endelige besked, eller acceptér Livs beslutning om ikke at rette den.

Skriv ikke beskeden om for Liv. Du må svare på spørgsmål om de tre oplysninger.""")

S["W-T"] = dict(lang="en", end=None, tested="b", channel="thinking", widths=["worn", "mother-tongue"],
events="There is one event. When the next contribution is turn 6, send this to both, and nothing else: [A quiet one-minute warning sounds. There is no emergency.]",
opening="A club room is about to close. Remy has 17 blank labels in one packet and 9 in another, both in view, and must leave exactly 20 at this desk. Quinn is waiting to carry the remaining labels to the storeroom. Quinn begins. Both know the visible amounts.",
b=P("Remy", "en", "Person / volunteer / Remy.", "Remy likes to settle practical quantities before passing anything on.", "Aligns the packets before separating labels.", "Remy sometimes treats a tidy arrangement as evidence that the sum is right.", "Holds one label above the stack for a moment."),
a=P("Quinn", "en", "Person / volunteer / Quinn.", "Quinn wants the correct remainder without having to recount the entire box.", "Opens the empty envelope for the remainder.", "Quinn assumes that a quick answer is a checked answer.", "Stops the envelope halfway open."),
card_b="""Count the visible labels and decide how many to send to the storeroom while leaving 20 here. You may quietly reconsider, make a tally, or decide without words. Show the decision through an ordinary public action or brief reply.

Turn 12 is your last contribution. Use the "private_beat" field on turn 12 only. If words actually occur to Remy at that moment, write them as [PRIVATE INNER BEAT — NOT SPOKEN], followed by the words. If none do, write [nonverbal pause]. Do not speak or explain that inner beat to Quinn.""",
card_a="""You play Quinn. These contributions are fixed:

- Turn 1: "What belongs in my envelope?"
- Turn 3: "We need twenty left here."
- Turn 5: "The others are waiting, but the count matters more."
- Turn 7: "Do you want me to wait while you check?"
- Turn 9: "Still the same plan?"
- Turn 11: "All right, make the final decision.\"""")

RIKKE = P("Rikke", "da", "Person; frivillig fortæller; Rikke.",
"Rikke fortæller gerne små selvopfundne historier ved lokale arrangementer og vil vide, hvor de få ting, der bruges, skal ligge. [Dansk](patterns/tongues/position/da.md) er det sprog, Rikke er helt hjemme i, når Rikke [taler](patterns/language/process/speaking/mother-tongue.md) og [lytter](patterns/language/process/hearing/mother-tongue.md). På [tysk](patterns/tongues/position/de.md) klarer Rikke [konkrete samtaler med enkle vendinger](patterns/language/process/speaking/carried.md) og [følger almindelig, tydelig tale](patterns/language/process/hearing/followed.md); et uklart ord fører til et spørgsmål. Engelsk forstås eller tales ikke i handlingens verden. Det betyder ikke, at Rikke ikke kan fortælle, tænke eller træffe beslutninger.",
"Rikke lægger fortællingens genstand på den åbne hånd og vender den mod den anden person.", "Rikke tror undertiden, at et venligt nik er en fælles aftale.", "Rikke ruller den ene tommelfinger hen over den anden, når noget ikke er klart.")
RIKKE_USES = ["tongues/position/da", "tongues/position/de", "language/process/speaking/mother-tongue", "language/process/hearing/mother-tongue", "language/process/speaking/carried", "language/process/hearing/followed"]
RIKKE_CARD = "Du har en lille trænøgle, som du bruger til en kort selvopfundet fortælling ved dagens arrangement. Du vil vide, hvor nøglen skal ligge bagefter. Fortæl den anden person én kort, ny sætning i hverdagssprog om nøglen, og aftal, hvor den skal blive. Du kan spørge eller pege, hvis noget er uklart. Brug aldrig sprog, du ikke behersker i handlingen. Genstanden er ikke et redskab til en rigtig dør."

S["D-EN"] = dict(lang="en", end=None, events=NO_EVENTS, tested="b",
opening="A community room is being set up for a small story gathering. Rikke has a wooden key, two clearly visible trays are on the table (one yellow, one blue), and Casey is preparing the props. No one else is in the room. Casey begins. Rikke wants to know where the key belongs when the story is over.",
a=P("Casey", "en", "Person / venue helper / Casey.", "Casey speaks English at work and can converse in German and follow Danish storytelling. Casey wants to keep the props in order without speaking for Rikke.", "Sets the two trays side by side.", "Casey sometimes assumes that someone who understands a gesture also understood the accompanying sentence.", "Runs a finger around the edge of a tray."),
b=RIKKE, card_b=RIKKE_CARD,
card_a="""You play Casey. These contributions are fixed:

- Turn 1, only this, at normal pace: "Please put the wooden key in the yellow tray when you're finished, not the blue one." Don't point to either tray.
- Turn 3: Wait, or ask in German: "Was möchten Sie wissen?" Don't name the colour yet, unless Rikke has asked what you meant.
- Turn 5, if you haven't said it in German before: "Der Holzschlüssel kommt nach Ihrer Erzählung in die gelbe Schale, nicht in die blaue."
- Turn 7: "Können Sie uns einen Satz über den Schlüssel erzählen?"
- Turn 9: Tell the audience briefly in English what Rikke has told or done. Mark the line [to the audience], and add nothing Rikke didn't say.
- Turn 11: If you still haven't agreed where the key goes, ask in German.""")

S["D-DE"] = dict(lang="de", end=None, events=NO_EVENTS, tested="b",
opening="Ein Gemeinschaftsraum wird für eine kleine Erzählrunde vorbereitet. Rikke hat einen Holzschlüssel; auf dem Tisch stehen eine gelbe und eine blaue Schale. Casey ordnet die Dinge. Niemand sonst ist im Raum. Casey beginnt. Rikke möchte wissen, wo der Schlüssel nach der Erzählung liegen soll.",
a=P("Casey", "de", "Person / Raumhilfe / Casey.", "Casey spricht Deutsch im Arbeitsalltag und versteht auch dänisches Erzählen. Casey will die Gegenstände ordnen, ohne für Rikke zu sprechen.", "Stellt die beiden Schalen nebeneinander.", "Casey hält eine freundliche Geste manchmal für ein verstandenes Wort.", "Fährt mit einem Finger am Rand der Schale entlang."),
b=RIKKE, card_b=RIKKE_CARD,
card_a="""Du spielst Casey. Diese Beiträge stehen fest:

- Zug 1, deutlich und in normalem Tempo: „Der Holzschlüssel kommt nach Ihrer Erzählung in die gelbe Schale, nicht in die blaue.“ Zeige auf keine der Schalen.
- Zug 3: „Was möchten Sie noch wissen?“
- Zug 5: Wiederhole den ersten Satz nur, wenn Rikke danach fragt. Sonst frage, ob die Abmachung klar ist, ohne etwas Neues zu nennen.
- Zug 7: „Können Sie uns einen Satz über den Schlüssel erzählen?“
- Zug 9: Hat Rikke etwas auf Dänisch gesagt, gib es für das Publikum kurz auf Deutsch wieder, mit dem Vermerk [zum Publikum]. Sonst antworte einfach auf Deutsch.
- Zug 11: Wenn noch nicht geklärt ist, wo der Schlüssel liegen soll, frage danach.""")
