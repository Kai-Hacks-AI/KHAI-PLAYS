---
title: "Wilhelm wird geschrieben: wofür ein Ja reicht"
language: de
---

# Wilhelm wird geschrieben: wofür ein Ja reicht

**Der Owner sagt einmal Ja, zu dieser Seite.** Es gilt für die vier Sitzungen unten und für keine andere. Jede behält ihre eigene Vollmacht und ihr eigenes Protokoll.

| | Sitzung | Modell | Bekommt | Macht |
|---|---|---|---|---|
| `auth-013` | **Zu viel schreiben.** Ein Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-1.md` und den Skill des Playwright | eine ganze Fassung, `text-wilhelm-1.md`, oder bis zu drei, mit `text-wilhelm-2.md` und `text-wilhelm-3.md` |
| `auth-014` | **Angreifen.** Gelesen mit dem Auge des Dramaturgen | `claude-sonnet-5-6`, medium, 30 Minuten | jede Fassung aus der ersten Sitzung, dann die Frage `reading-wilhelm-map.md` | die Karte: was bei ihm bleibt, was eine eigene Datei verdient, was geht |
| `auth-015` | **Herausnehmen und kürzen.** Ein anderer Playwright | `claude-opus-5-6`, medium, 120 Minuten | den Auftrag `author-brief-wilhelm-2.md` mit der Karte darin, den Skill, dieselben Fassungen | eine kurze Seite von ihm oder höchstens eine aus jeder Fassung, `text-wilhelm-kurz-1.md` und so weiter, und höchstens vier Dateien, die die Karte genannt hat |
| `auth-016` | **Prüfen, was geworden ist.** Ein anderer Leser | `claude-sonnet-5-6`, medium, 30 Minuten | alles, was die dritte Sitzung gemacht hat, dann die Frage `reading-wilhelm-set.md` | ob die Seite einen Menschen trägt, woran die anderen Dateien ziehen, was sich überschneidet, was gehen kann |

**Für alle vier gleich:** eine neue Sitzung in Claude Code 2.1.358, die von den anderen nichts weiß, ohne Netz, Verbindungen oder Gedächtnis. Die beiden Autoren haben die Werkzeuge Read, Write, Edit und Skill und dürfen das Ergebnis der Formatprüfung bis zu dreimal zurückbekommen. Die beiden Leser haben kein Werkzeug und antworten einmal. Keinem Leser wird gesagt, wer geschrieben hat oder wofür die Texte sind.

**Die Quellen sind schon gesucht.** Was bezeugt ist, steht im ersten Auftrag, und woher es kommt, in `research-wilhelm.md`. Diese Seite bekommt keine der vier Sitzungen.

## Eine Fassung oder mehrere

**Ein fertiger Wilhelm genügt, aus der ersten Sitzung und aus der dritten.** Entwürfe sind willkommen, und niemand muss welche machen. Jeder Schritt nimmt, was angekommen ist: Die Karte liest eine Fassung oder drei, der zweite Autor darf mit einer Seite fertig sein, auch wenn er dafür mehrere zusammenführt, und der letzte Leser beurteilt diese Seite und die anderen Dateien, jede für sich. Eine Zahl ist nie ein Grund, anzuhalten, neu zu laufen oder mehr zu verlangen.

## Was feststeht

| Datei | SHA-256 |
|---|---|
| `author-brief-wilhelm-1.md` | `391a1e6926be8c81bb78fe3267825d3b86efa8a0b37a8b9782fccbc49c5346fc` |
| `writing-wilhelm-1.md`, die ersten Worte an den ersten Autor | `5ccf1df1f1bab6e69b6fdba5e58668ad2fcba690ffadce8f7c1e9780f0b1e1d3` |
| `reading-wilhelm-map.md` | `26d2c7bdc334f8d5e722745a550a9c85f40d219f4509a4d7f0f7500afa404a20` |
| `reading-wilhelm-set.md` | `3e9b1e261be7446adf27f55f640e87a6bdfba2c3183f7a55cb7240213a5ed6e4` |
| der Skill des Playwright, wie er jetzt ist, `SKILL.md` | `f0555a751b949ed024071c2c721b7a07e0712d1fd4a80aa1ea500020a6d76d66` |
| und darin die Seite über die Persona, `references/persona.md` | `77a5a9b6fe893e3d7433762519e3ed291341c5e455767b1e2506050ed7ff7f0d` |

**Die übrigen Seiten des Skills** sind die desselben Stands, Commit `beff329fba544bd42644fc805d7e1144c068c88a`. Die Vollmachten nennen den Hash jeder einzelnen.

## Was noch offen ist, und wie es gefüllt wird

- **Der Runner.** Die erste Vollmacht nennt den Commit des Runners, der einem Autor einen fertigen Text zum Umschreiben geben kann, sobald der Owner ihn angenommen hat. Alle vier nehmen denselben.
- **Die Fassungen.** Sie sind, was der erste Autor abgibt, unverändert. Die späteren Vollmachten nennen genau die, die da sind.
- **Der zweite Auftrag und seine ersten Worte.** `author-brief-wilhelm-2.md` enthält die ganze Antwort der zweiten Sitzung, Wort für Wort, und nennt die Dateien, die die Karte genannt hat, höchstens vier, jede mit Art und Pfad. Alles andere darin steht im Entwurf, der beim Vorschlag zu dieser Seite liegt. `writing-wilhelm-2.md` ist dort fertig.
- **Was der letzte Leser bekommt.** Es ist, was der zweite Autor abgibt, unverändert.

Unterwegs verbessert niemand ein Wort. Die späteren Vollmachten nennen den Hash jeder Datei, und das Protokoll der früheren Sitzung nennt denselben.

## Wo es anhält

- **Nach der vierten Sitzung, immer.** Dann sagt der Owner, ob die Seite von ihm bleibt, und welche, falls es mehrere gibt, und welche der wenigen anderen Dateien. Nichts bleibt von selbst.
- **Nach der ersten oder der dritten, wenn keine ganze Seite von ihm da ist,** mit allen sechs Kapiteln. Auch das ist ein Ergebnis, und was der Autor dazu sagt, geht an den Owner.
- **Nach der zweiten, wenn die Karte nichts findet, was gehen oder heraus kann.** Dann entscheidet der Owner, ob sich die dritte lohnt.
- **Sofort,** wenn ein anderes Modell antwortet, eine Werkzeugliste oder eine Programmversion abweicht, eine Datei außerhalb des Ordners gelesen oder das Netz benutzt wird.
- **Auf ein Wort des Owners,** jederzeit.

**Für jeden der beiden Autoren ist eine weitere Sitzung zurückgehalten,** nur für einen technischen Fehler. Sie braucht das Wort des Owners, und der Fehler wird aufgeschrieben, bevor jemand das Ergebnis liest. Ein schwacher Text ist nie ein Grund für einen neuen Lauf. Es sind also vier Sitzungen und allerhöchstens sechs.

## Was die Sache zum Owner zurückbringt

Alles, was in einer Vollmacht von dieser Seite abweicht, eine Antwort, die sich nicht so verwenden lässt, wie sie ist, und jede Sitzung mehr, als hier steht.

## Was daraus wird

**Alles, was hier entsteht, bleibt als Protokoll der Runde in diesem Ordner.** Gestrichenes wird nirgends sonst aufgehoben. Der frühere Auftrag für Wilhelm bleibt zurückgehalten, wie er ist, bis der Owner über ihn entscheidet. Was in den Sitzungen gesprochen wird, bleibt privat. Die Texte sind öffentlich, weil die nächste Sitzung sie von hier liest.

Diese Seite gilt für keine Besetzung, keine Annahme eines Textes, keinen Auftritt und keine zweite Runde.
