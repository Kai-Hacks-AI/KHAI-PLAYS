---
title: "Wilhelm wird geschrieben: wofür ein Ja reicht"
language: de
---

# Wilhelm wird geschrieben: wofür ein Ja reicht

**Der Owner sagt einmal Ja, zu dieser Seite.** Es gilt für die vier Sitzungen unten und für keine andere. Jede behält ihre eigene Vollmacht und ihr eigenes Protokoll.

| | Sitzung | Modell | Bekommt | Macht |
|---|---|---|---|---|
| `auth-013` | **Zu viel schreiben.** Ein Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-1.md` und den Skill des Playwright | zwei ganze Fassungen, `text-wilhelm-1.md` und `text-wilhelm-2.md` |
| `auth-014` | **Angreifen.** Gelesen mit dem Auge des Dramaturgen | `claude-sonnet-5-6`, medium, 30 Minuten | beide Fassungen, dann die Frage `reading-wilhelm-map.md` | die Karte: was bei ihm bleibt, was eine eigene Datei verdient, was geht |
| `auth-015` | **Herausnehmen und kürzen.** Ein anderer Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-2.md` mit der Karte darin, den Skill, beide Fassungen | `text-wilhelm-kurz-1.md`, `text-wilhelm-kurz-2.md` und höchstens vier Dateien, die die Karte genannt hat |
| `auth-016` | **Den Satz prüfen.** Ein anderer Leser | `claude-sonnet-5-6`, medium, 30 Minuten | alles, was die dritte Sitzung gemacht hat, dann die Frage `reading-wilhelm-set.md` | was zieht, was sich überschneidet, was gehen kann |

**Für alle vier gleich:** eine neue Sitzung in Claude Code 2.1.358, die von den anderen nichts weiß, ohne Netz, Verbindungen oder Gedächtnis. Die beiden Autoren haben die Werkzeuge Read, Write, Edit und Skill und dürfen das Ergebnis der Formatprüfung bis zu dreimal zurückbekommen. Die beiden Leser haben kein Werkzeug und antworten einmal. Keinem Leser wird gesagt, wer geschrieben hat oder wofür die Texte sind.

**Die Quellen sind schon gesucht.** Was bezeugt ist, steht im ersten Auftrag, und woher es kommt, in `research-wilhelm.md`. Diese Seite bekommt keine der vier Sitzungen.

## Was feststeht

| Datei | SHA-256 |
|---|---|
| `author-brief-wilhelm-1.md` | `0c2a387123f5a79c97aaebeaeb2a19ae65486b6b54c367e9d01ec3d8f41ef063` |
| `writing-wilhelm-1.md`, die ersten Worte an den ersten Autor | `1ee8d38cf0d58ba7b733c481e4ef67ec466e1b6db0be5a3d8ceb14b5d86d6213` |
| `reading-wilhelm-map.md` | `f19c57e91bf2080e21c8558d5d4ce85075a3d13599e6255459a64d914824c304` |
| `reading-wilhelm-set.md` | `0c2c88a160bf73feedc0ed539f8b7382e5546ab718e27298115e17c43810644e` |
| der Skill des Playwright, wie er jetzt ist, `SKILL.md` | `f0555a751b949ed024071c2c721b7a07e0712d1fd4a80aa1ea500020a6d76d66` |
| und darin die Seite über die Persona, `references/persona.md` | `77a5a9b6fe893e3d7433762519e3ed291341c5e455767b1e2506050ed7ff7f0d` |

**Die übrigen Seiten des Skills** sind die desselben Stands, Commit `beff329fba544bd42644fc805d7e1144c068c88a`. Die Vollmachten nennen den Hash jeder einzelnen.

## Was noch offen ist, und wie es gefüllt wird

- **Der Runner.** Die erste Vollmacht nennt den Commit des Runners, der einem Autor einen fertigen Text zum Umschreiben geben kann, sobald der Owner ihn angenommen hat. Alle vier nehmen denselben.
- **Die Fassungen.** `text-wilhelm-1.md` und `text-wilhelm-2.md` sind, was der erste Autor abgibt, unverändert.
- **Der zweite Auftrag und seine ersten Worte.** `author-brief-wilhelm-2.md` enthält die ganze Antwort der zweiten Sitzung, Wort für Wort, und nennt die Dateien, die die Karte genannt hat, höchstens vier, jede mit Art und Pfad. Alles andere darin steht im Entwurf, der beim Vorschlag zu dieser Seite liegt. `writing-wilhelm-2.md` ist dort fertig.
- **Der Satz.** Er ist, was der zweite Autor abgibt, unverändert.

Unterwegs verbessert niemand ein Wort. Die späteren Vollmachten nennen den Hash jeder Datei, und das Protokoll der früheren Sitzung nennt denselben.

## Wo es anhält

- **Nach der vierten Sitzung, immer.** Dann wählt der Owner, welcher Wilhelm bleibt und welche der wenigen anderen Dateien. Nichts bleibt von selbst.
- **Nach der ersten, wenn sie keinen Menschen gefunden hat.** Auch das ist ein Ergebnis. Gibt es nur eine Fassung, geht die Runde mit einer weiter.
- **Nach der zweiten, wenn die Karte nichts findet, was gehen oder heraus kann.** Dann entscheidet der Owner, ob sich die dritte lohnt.
- **Sofort,** wenn ein anderes Modell antwortet, eine Werkzeugliste oder eine Programmversion abweicht, eine Datei außerhalb des Ordners gelesen oder das Netz benutzt wird.
- **Auf ein Wort des Owners,** jederzeit.

**Für jeden der beiden Autoren ist eine weitere Sitzung zurückgehalten,** nur für einen technischen Fehler. Sie braucht das Wort des Owners, und der Fehler wird aufgeschrieben, bevor jemand das Ergebnis liest. Ein schwacher Text ist nie ein Grund für einen neuen Lauf. Es sind also vier Sitzungen und allerhöchstens sechs.

## Was die Sache zum Owner zurückbringt

Alles, was in einer Vollmacht von dieser Seite abweicht, eine Antwort, die sich nicht so verwenden lässt, wie sie ist, und jede Sitzung mehr, als hier steht.

## Was daraus wird

**Alles, was hier entsteht, bleibt als Protokoll der Runde in diesem Ordner.** Gestrichenes wird nirgends sonst aufgehoben. Der frühere Auftrag für Wilhelm bleibt zurückgehalten, wie er ist, bis der Owner über ihn entscheidet. Was in den Sitzungen gesprochen wird, bleibt privat. Die Texte sind öffentlich, weil die nächste Sitzung sie von hier liest.

Diese Seite gilt für keine Besetzung, keine Annahme eines Textes, keinen Auftritt und keine zweite Runde.
