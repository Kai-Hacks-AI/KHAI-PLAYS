---
title: "Wilhelm wird geschrieben: wofür ein Ja reicht"
language: de
---

# Wilhelm wird geschrieben: wofür ein Ja reicht

**Der Owner sagt einmal Ja, zu dieser Seite.** Es gilt für die Sitzungen unten und für keine andere. Jede behält ihre eigene Vollmacht und ihr eigenes Protokoll.

| | Sitzung | Modell | Bekommt | Macht |
|---|---|---|---|---|
| `auth-013` | **1. Zu viel schreiben.** Ein Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-1.md` und den Skill des Playwright | eine ganze Fassung, `text-wilhelm-1.md`, oder bis zu drei, mit `text-wilhelm-2.md` und `text-wilhelm-3.md` |
| `auth-014` | **2. Die ganze Fassung spielen.** Ein Director und einer, der ihn spielt | beide `claude-opus-5-6`, medium, sechs Runden, zusammen 60 Minuten | der Director: `director-wilhelm.md`. Der Spieler: die Fassung, dann `performer-wilhelm.md` | eine Szene |
| `auth-015` | **3. Angreifen.** Gelesen mit dem Auge des Dramaturgen | `claude-sonnet-5-6`, medium, 30 Minuten | jede Fassung, ihre Szene, dann die Frage `reading-wilhelm-map.md` | die Karte: was das Spiel aus ihm geholt hat, was bei ihm bleibt, was eine eigene Datei verdient, was geht |
| `auth-016` | **4. Herausnehmen und kürzen.** Ein anderer Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-2.md` mit der Karte darin, den Skill, dieselben Fassungen | **eine kurze Seite von ihm,** `text-wilhelm-kurz.md`, und höchstens vier Dateien, die die Karte genannt hat |
| `auth-017` | **5. Die kurze Seite spielen.** Wieder zwei | wie in 2 | der Director: dasselbe `director-wilhelm.md`. Der Spieler: die kurze Seite, dann dasselbe `performer-wilhelm.md` | eine Szene |
| `auth-018` | **6. Prüfen, was der Schnitt bewahrt und verloren hat.** Ein anderer Leser | `claude-sonnet-5-6`, medium, 30 Minuten | jede lange Fassung, die kurze Seite, die anderen Dateien, dann die Szene jeder langen Seite und die der kurzen, dann die Frage `reading-wilhelm-set.md` | was geblieben ist, was fehlt, ob die Seite einen Menschen trägt, und was gehen kann |

**Für alle gleich:** neue Sitzungen in Claude Code 2.1.358, die von den anderen nichts wissen, ohne Netz, Verbindungen oder Gedächtnis. Die beiden Autoren haben die Werkzeuge Read, Write, Edit und Skill und dürfen das Ergebnis der Formatprüfung bis zu dreimal zurückbekommen. Wer spielt oder liest, hat kein Werkzeug. Keinem wird gesagt, wer geschrieben hat oder wofür die Texte sind.

**Die Quellen sind schon gesucht.** Was bezeugt ist, steht im ersten Auftrag, und woher es kommt, in `research-wilhelm.md`. Diese Seite bekommt keine der Sitzungen.

## Die beiden Spiele

**Sie sind gleich gebaut, und eine Datei ist anders:** die Seite, nach der er gespielt wird. Beide beginnen mit denselben Sätzen, die im Auftrag des Director stehen. Danach erfindet der Director frei. Er kennt die Seite nicht und erfährt nicht, dass es zwei gibt oder welche gerade gespielt wird. Er erfindet, was geschieht, und nie, was Wilhelm tut, fühlt oder weiß.

**Zwei Nachmittage verlaufen verschieden.** Darum fragt der letzte Leser bei allem, was fehlt, ob seine Worte gestrichen sind oder ob es nur nicht dazu kam. Je ein Spiel ist je ein Fall. Es hilft bei der Wahl und beweist nichts.

## Was von Schritt zu Schritt weitergeht

| Von | An | Was | Wie |
|---|---|---|---|
| 1 | 2, 3, 4, 6 | jede ganze Fassung | als Datei in diesem Ordner, unverändert |
| 2 | 3, 6 | die Szene | von Rechner zu Leser. Der Runner nimmt sie aus dem Raum des Spiels und prüft ihren Hash. Sie liegt nie im Repository |
| 3 | 4 | die ganze Antwort mit der Karte | Wort für Wort im zweiten Auftrag. Der zweite Autor sieht keine Szene, nur was die Karte daraus zitiert |
| 4 | 5, 6 | die kurze Seite, und an 6 auch die anderen Dateien | als Dateien in diesem Ordner, unverändert |
| 5 | 6 | die Szene | wie bei 2 |
| 6 | Owner | die Antwort | privat |

## Eine Fassung oder mehrere

**Ein fertiger Wilhelm aus der ersten Sitzung genügt.** Entwürfe sind willkommen, und niemand muss welche machen. Gibt es eine zweite oder dritte Fassung, wird auch sie einmal gespielt, vor der Karte und genau wie die erste. Das sind `auth-019` und `auth-020`, und dieses Ja gilt auch für sie. Gibt es sie nicht, fallen beide weg. Eine Zahl ist nie ein Grund, anzuhalten, neu zu laufen oder mehr zu verlangen.

**Am Ende steht eine kurze Seite.** Der zweite Autor nimmt sie aus einer Fassung oder führt mehrere zusammen.

## Was feststeht

| Datei | SHA-256 |
|---|---|
| `author-brief-wilhelm-1.md` | `391a1e6926be8c81bb78fe3267825d3b86efa8a0b37a8b9782fccbc49c5346fc` |
| `writing-wilhelm-1.md`, die ersten Worte an den ersten Autor | `5ccf1df1f1bab6e69b6fdba5e58668ad2fcba690ffadce8f7c1e9780f0b1e1d3` |
| `director-wilhelm.md`, für beide Spiele | `598f57c01d5d402f9c8b5b4d2f0f134f482c76e08b3d607894f7a87e7aaf98a5` |
| `performer-wilhelm.md`, für beide Spiele | `dfac7e8ecf96c353c461e04afecdf28115fbf4513bea2dd0c03b5c3526070141` |
| `reading-wilhelm-map.md` | `a95f29ed46ccb5e4c543338a2200df5b626eec5235c552b68d5b03c25fa24f9b` |
| `reading-wilhelm-set.md` | `57f3455eef439f185352732f99f56997ae9605e87bc0224ef7bc9ebfc610cbc9` |
| der Skill des Playwright, wie er jetzt ist, `SKILL.md` | `f0555a751b949ed024071c2c721b7a07e0712d1fd4a80aa1ea500020a6d76d66` |
| und darin die Seite über die Persona, `references/persona.md` | `77a5a9b6fe893e3d7433762519e3ed291341c5e455767b1e2506050ed7ff7f0d` |

**Die übrigen Seiten des Skills** sind die desselben Stands, Commit `beff329fba544bd42644fc805d7e1144c068c88a`. Die Vollmachten nennen den Hash jeder einzelnen.

## Was noch offen ist, und wie es gefüllt wird

- **Der Runner.** Die erste Vollmacht nennt den Commit des Runners, der Spiele in Runden führt, einem Autor einen fertigen Text zum Umschreiben gibt und einem Leser eine Szene, sobald der Owner ihn angenommen hat. Alle nehmen denselben.
- **Die Fassungen.** Sie sind, was der erste Autor abgibt, unverändert. Die späteren Vollmachten nennen genau die, die da sind.
- **Die Szenen.** Die Vollmacht des Lesers nennt die Spiele, aus denen sie kommen, und das Protokoll jedes Spiels nennt ihren Hash.
- **Der zweite Auftrag und seine ersten Worte.** `author-brief-wilhelm-2.md` enthält die ganze Antwort der dritten Sitzung, Wort für Wort, und nennt die Dateien, die die Karte genannt hat, höchstens vier, jede mit Art und Pfad. Alles andere darin steht im Entwurf, der beim Vorschlag zu dieser Seite liegt. `writing-wilhelm-2.md` ist dort fertig.
- **Was der zweite Autor abgibt,** unverändert.

Unterwegs verbessert niemand ein Wort. Die späteren Vollmachten nennen den Hash jeder Datei, und das Protokoll der früheren Sitzung nennt denselben.

## Wo es anhält

- **Nach der sechsten Sitzung, immer.** Dann sagt der Owner, ob die kurze Seite der Wilhelm für die Öffnung ist, ob ein Satz der langen zurück soll, und welche der wenigen anderen Dateien bleiben. Nichts bleibt von selbst.
- **Nach der ersten oder der vierten, wenn keine ganze Seite von ihm da ist,** mit allen sechs Kapiteln. Auch das ist ein Ergebnis, und was der Autor dazu sagt, geht an den Owner.
- **Nach einem Spiel, das nicht bis zum Ende ging.** Ohne die Szene der ganzen Fassung wird nichts gekürzt.
- **Nach der dritten, wenn die Karte nichts findet, was gehen oder heraus kann.** Dann entscheidet der Owner, ob sich die vierte lohnt.
- **Sofort,** wenn ein anderes Modell antwortet, eine Werkzeugliste oder eine Programmversion abweicht, eine Datei außerhalb des Ordners gelesen oder das Netz benutzt wird.
- **Auf ein Wort des Owners,** jederzeit.

**Für jeden der beiden Autoren und für jedes Spiel ist eines zurückgehalten,** nur für einen technischen Fehler. Es braucht das Wort des Owners, und der Fehler wird aufgeschrieben, bevor jemand das Ergebnis liest. Ein schwacher Text oder ein mattes Spiel ist nie ein Grund für einen neuen Lauf. Mit einer Fassung sind es also zwei Schreibsitzungen, zwei Spiele und zwei Lesungen, mit drei Fassungen vier Spiele.

## Was die Sache zum Owner zurückbringt

Alles, was in einer Vollmacht von dieser Seite abweicht, eine Antwort, die sich nicht so verwenden lässt, wie sie ist, und jede Sitzung mehr, als hier steht.

## Was daraus wird

**Alles, was hier entsteht, bleibt als Protokoll der Runde in diesem Ordner.** Gestrichenes wird nirgends sonst aufgehoben. Der frühere Auftrag für Wilhelm bleibt zurückgehalten, wie er ist, bis der Owner über ihn entscheidet. Was in den Sitzungen gesprochen wird, bleibt privat, bis auf die Antwort der dritten Sitzung, die im zweiten Auftrag steht, mit den Zeilen, die sie aus den Szenen zitiert. Die Texte sind öffentlich, weil die nächste Sitzung sie von hier liest.

Diese Seite gilt für keine Besetzung, keine Annahme eines Textes, kein weiteres Spiel und keine zweite Runde.
