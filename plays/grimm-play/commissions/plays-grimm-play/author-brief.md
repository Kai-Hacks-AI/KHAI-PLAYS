---
title: Brief for the author of the Grimm Play
language: en
unit: plays/grimm-play
commission: plays-grimm-play
session: play
deliverables:
  - plays/grimm-play/play.md
  - plays/grimm-play/persona/<file>.md
  - plays/grimm-play/position/<file>.md
  - plays/grimm-play/piece/<file>.md
  - plays/grimm-play/place/<file>.md
  - plays/grimm-play/plot/<file>.md
  - plays/grimm-play/process/<file>.md
  - plays/grimm-play/plan/<file>.md
  - plays/grimm-play/pitch/<file>.md
  - plays/grimm-play/sourcebook.md
play_front_matter:
  title: "Die Erbsenprobe"
  type: play
  description: <one English sentence>
  language: de
  voice: <one line on how this file is written>
  source: "plays/grimm-play/sourcebook.md#origin"
  owner: plays/grimm-play/play.md
  lenders:
    grimm-playhouse: "664d642419541d65ca3310777ea1565c4b87d6e3"
  uses:
    required:
      - <path of each house file you borrow, as listed under may_use, if any>
      - plays/grimm-play/plot/<file>.md
      - plays/grimm-play/persona/<file>.md
object_front_matter:
  title: <title>
  type: "<persona, position, piece, place, plot, process, plan or pitch>"
  language: de
  voice: <one line on how this file is written>
  owner: plays/grimm-play/play.md
sourcebook_front_matter:
  lore: 1
  language: de
  sources:
    - section: das-märchen-die-erbsenprobe
      id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
      language: de
      edition: "Kinder und Hausmärchen, Zweiter Band. Grosse Ausgabe. Fünfte, stark vermehrte und verbesserte Auflage. Göttingen, Druck und Verlag der Dieterichischen Buchhandlung, 1843, Nr. 182, S. 441–443, in der Ausgabe mit 523 Seiten S. 433–435. Gelesen in der Abschrift bei Wikisource, Revision 3491274."
    - section: die-herkunft-der-erbsenprobe
      language: de
      edition: "Johannes Bolte und Georg Polívka, Anmerkungen zu den Kinder- und Hausmärchen der Brüder Grimm, Band III, Leipzig 1918, S. 331, nicht selbst gelesen, sondern nach einem späteren Kommentar"
  publications:
    - id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
      title: "Kinder und Hausmärchen, Zweiter Band"
      year: 1843
      authors:
        - name: Jacob Grimm
        - name: Wilhelm Grimm
may_use:
  - playhouses/grimm/company/teller.md
  - playhouses/grimm/company/process/von-hand-zu-hand.md
  - playhouses/grimm/playhouse.md
  - playhouses/grimm/company/storyteller.md
house_material_at: "664d642419541d65ca3310777ea1565c4b87d6e3"
tale:
  work: Die Erbsenprobe
  language: de
  edition: "Kinder und Hausmärchen, Zweiter Band, Grosse Ausgabe, fifth edition, Göttingen, Dieterichische Buchhandlung, 1843, no. 182, pp. 441–443, or pp. 433–435 in the issue of 523 pages"
  text: "Wikisource transcription, revision 3491274"
---

# Brief for the author of the Grimm Play

You adapt the Grimms' tale *Die Erbsenprobe* into a KHAI Play for KHAI PLAYS. The Play is in German and keeps the title *Die Erbsenprobe*. Write it in German from the first word, never by translating.

You write in the Position *Herausgeber*, held by Jacob and Wilhelm Grimm, in a fresh thread that works on this one Play.

## When you start

Fetch the newest `repertoire` of Kai-Hacks-AI/KHAI-PLAYS and take from it what you write with, and name that commit in your report:

- your Position, `playhouses/grimm/company/teller.md`
- the Personas who hold it, `playhouses/grimm/personas/jacob-grimm.md` and `playhouses/grimm/personas/wilhelm-grimm.md`
- the Skill, `playmaking/opera/skills/khai-playwright/`, with the references and scripts it names

The four texts the house offers as material for the Play are a different matter: its Herausgeber, Von Hand zu Hand, the house itself as a Place (`playhouses/grimm/playhouse.md`) and its Erzähler (`playhouses/grimm/company/storyteller.md`). They are taken as they stood at the house's Opening, commit `664d642419541d65ca3310777ea1565c4b87d6e3`, which is pinned on purpose.

## What you read

You read this brief, the acceptance beside it, your Position, its two Personas, the Skill, the offered texts and the tale. You also run the checks named at the end. Don't look for more sources and follow no link out of the tale's page. Open no other file of the Playhouse, no other unit under `plays/`, no commission record, no other file in the folder of this brief, and no other branch's work or pull request beyond the two check scripts named at the end. Don't read project memory, other threads or project files beyond what you were handed. If something is missing, say so in your report.

The tale is the text of the edition of 1843, in the Wikisource transcription: <https://de.wikisource.org/w/index.php?oldid=3491274>. Keep a plain copy of the tale's text outside the repository for the wording check, and don't commit it. The site may answer "Too many requests". Wait and try again, one request at a time. If you can't get this revision, stop and say so instead of taking the tale from elsewhere.

## Adapting

Take the tale apart into the forces that are in it, and put them into the KHAI types: who is there, which places everybody stands in, which things do something, where it happens, and what presses. Somebody who knows the tale recognises its world at once. Invention is there to make its forces playable, and not to put another work in its place.

What is in the tale and wants to be played:

- a son who wants to marry, and a father who insists on a real princess
- a portrait that travels ahead, and many who come and can't stand up to the questions
- a storm, a knock, a young woman without an entourage who has already chosen and says so
- a king who doubts, and a queen who takes the test on herself: three peas, six mattresses, an eiderdown
- a morning on which a complaint counts as proof

The end stays open. The tale has one, and it may come. The players may find another if the forces lead there. Say what can bring the Play to a stop, and don't lay down how it ends.

Give the people forces and costs that make consequential choices possible, and let the choices arise from what matters to them. Give the main roles wants and pressures of their own. Both stand in the role's own file, so that an actor can play it from that file alone. A person may have feelings as well as wants. The Play may establish those feelings or let them arise, and does not prescribe how they are resolved. Somebody who has never read the tale can follow who wants what from whom.

No historical writer appears, Jacob and Wilhelm Grimm included, and no line says what they meant. Nothing comes from earlier work of the Owner.

## The tale as it stands in 1843

The old spelling belongs to that edition. Once the print has lost a letter: where it says that a princess is near at hand, *eine* stands for *keine*.

A king's son wants to marry, and his father insists on a real princess. A notice goes out with the prince's portrait. Many come, and none stands up to the questions about her birth. On an evening of storm a young woman knocks at the palace and asks to see the king. She says that she is the daughter of a mighty king far away, that she fell in love with the prince from his portrait and wants to be his wife. She has come without an entourage, because one would only have held her up. The king doubts her, and the queen takes the test on herself: three peas, six mattresses and an eiderdown. In the morning the princess says how badly she lay. The tale never says that anybody told her what lies in the bed.

Where the tale came from is open. According to the literature, Wilhelm Grimm had it from his son Herman, who told it to him. No page in Herman's or Wilhelm's hand has been read for this brief. The tale stands only in the edition of 1843. The edition of 1850 leaves it out. Where Herman had it from isn't known. Leave it open.

You may quote the words of the tale where it does the Play good. They are free. Mark each quotation and name it in the Encoding. The files themselves are written in your own prose: apart from marked quotations, no more than eight words in a row are the same as the tale's.

Keep three things apart in the Sourcebook: what a witness shows, what you conclude from it, and what you invent. Invention needs no excuse. It only mustn't look like a witness. Choose how time works in the Play and account for that in Encoding. If you present an event or someone's knowledge as historical, don't claim it for a date no witness supports.

## What you may borrow

The house offers the four texts listed under `may_use`. Borrow one, several or none. Nobody expects a loan. Borrow a text only where the Play would be poorer without it. A borrowed text is used as it is: don't copy, translate or rewrite it. In the Encoding, say what each one does in the Play. If you borrow nothing, leave `lenders` and the line about the Playhouse out of the front matter. The Personas you read for your Position are for you and not for the stage.

## The files

The front matter lists the kinds of file. The Play is the way in: it names its own objects, and whatever it borrows, as its material, and every file of the Play can be reached from it. Write as many objects as the forces need and no more, and leave out the kinds you don't need. The folder for your own roles is `persona/`. The Play names no other Play and doesn't point to a rehearsal.

Everything here is written for the theatre, and nothing is a specification. Each file has a voice of its own and resembles what it speaks of. A Plot brings forces into relation. A Place affords and limits action. A Piece makes something available to the people who encounter it, or puts something at stake for them. A Persona you write is present like that person and not like the teller. A Pitch gives the company the feel of the telling it offers, in its own prose, without prescribing a line or an ending.

Write from within: let the prose notice and give weight as its subject calls for. The voices don't have to match, and nobody asks for ornament, verse or a first person. Decide on the voice of a file before you write it, and keep to it from the first chapter to the last. The line `voice` names it in a few words. It speaks of the prose of this one file and not of how a character talks. A borrowed file keeps its own line. The Sourcebook needs none.

A person you invent may have an invented mother tongue, dialect or accent. Account for the invention in the Encoding, apart from historical claims.

Write whole sentences, also in the short chapters Taxonomy and Owner. Write no labels, no pointer lines and no lists of files. The text speaks about the content, not about the file: Taxonomy says what kind of thing this is in the world of the Play, and Owner says who or what carries it there, both in the voice of the file. That a file belongs to this Play stands only in the front matter. Where the material comes from stands in Estate and in the Sourcebook. If the Skill asks under Owner for the work or project responsible, follow this brief instead.

Put a link on words that the sentence needs anyway, so that it still reads naturally without the link. A file name or a path is never the text of a link. Name a work from another language by its published title in German, if this brief gives one. Otherwise describe it, and never make up a title that looks like a real edition.

The chapter Estate says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs.

Everything technical goes into the front matter. All paths start at the root of the repository, and words in angle brackets are for you to fill in. A file that itself needs another file lists it under its own `uses`.

Outside the Origin section of the Sourcebook and the front matter, no file names a historical writer. The checks refuse the family name there.

## The Sourcebook

The Sourcebook is there in full, with four sections in this order: Line of Work, Origin, Restrictions and Encoding. The checked text for Origin and Restrictions is at the end of this brief. Take it over. The section on where the tale came from stays only if you use it; if you remove it, remove its entry from `sources` too. Don't add a source. Limits of your own go at the end of Restrictions.

You write the Line of Work and the Encoding. The Line of Work says in one sentence what the Play works at. The Encoding names the written form you chose and why, and says how the prose of each kind of file serves what it speaks of. Today's spelling and an older one are both open to you. Old spelling inside a marked quotation is no mistake. The Encoding also accounts for the significant choices and inventions that shape the work: what you took from the witnesses, what you inferred, what remains open and what you invented. It names each quotation from the tale, and it confirms that you copied no private or earlier work of the Owner.

## Before you raise it

Walk once through the first minute of the Play. Who stands where, who hears and sees what, and does that fit what each of them is supposed not to know?

Then run the checks in the front matter of the acceptance, on a clean copy at the full revision. The Skill and the acceptance say how. Two scripts are not on `repertoire`. Fetch the branch `claude/project-thread-rvkaru` and copy them into a folder outside the repository: `git show 9b7a9f78:check-unit-source/check-unit.mjs` and `git show f9d825f7:overlap-check/overlap.mjs`. Run them and don't read them; their output is enough. Before the acceptance script, run `npm ci --ignore-scripts` in `playmaking/opera/skills/khai-playwright`, `playmaking/opera/skills/khai-dramaturg` and `playmaking/opera/shared/lang-check`.

## Casting and landing

Your files go as a Casting into the Rehearsal `rehearsal/plays/grimm-play`, folder `plays/grimm-play/`. Branch from the newest tip of that Rehearsal as `workshop/plays/grimm-play/<change>` and raise the pull request into the Rehearsal. This brief and the acceptance go in unchanged, as `author-brief.md` and `acceptance.md` in `plays/grimm-play/commissions/plays-grimm-play/`. Put `Serves: company/252` in the description, and record there each check as you ran it, the revision and the result. Commit as "Writing Wing" <writing-wing@plays.kaihacks.ai>. Never force a push.

The Preview Panel plays the text and leaves findings on the pull request. Answer each one. The words remain your decision. Then the Intendant reviews and the Owner approves.

You land only your own Casting, only into the Rehearsal, by a merge commit bound to its head, and only when all of this holds: the Owner has approved exactly that head, the approval was given after the last commit, the required checks are green and no finding is open. Compare the time of the approval with the time of the head commit, because an old approval can be shown on a newer head. Never merge into the default branch.

## What you hand in

Reports go to the post thread (`cmsg_013421CeJFW9m3wosjFzqVeYRdcvcpTYKHfrCGH17Z5gKU`). Name, plan or count no Publication.

With the delivery, say which forces of the tale you found, where you put each of them, and which you left out and why. The Panel plays first and reads this afterwards, so send it in your report and keep it out of the pull request and out of the files.

## Origin and Restrictions for your Sourcebook

```markdown
## Origin

### Das Märchen „Die Erbsenprobe“

Das Märchen *Die Erbsenprobe* steht als Nr. 182 in den *Kinder und Hausmärchen. Gesammelt durch die Brüder Grimm. Zweiter Band.*, in der fünften Auflage der Großen Ausgabe, Göttingen 1843. Sie erschien mit zwei Seitenzählungen: In der einen steht das Märchen auf den Seiten 441 bis 443, in der anderen auf den Seiten 433 bis 435. Gelesen wurde es in der Abschrift bei Wikisource, Revision 3491274, die der zweiten folgt. Titelblatt und Seiten beider Zählungen wurden an Digitalisaten eingesehen.

Maßgeblich ist diese Auflage, nicht eine spätere. Die Abschrift löst die Zeilenumbrüche des Drucks auf, gibt die Frakturbuchstaben in heutiger Schrift wieder und setzt heutige Anführungszeichen. Wer aus ihr zitiert, behält Wortlaut, historische Schreibung und Satzzeichen bei. Jede Abweichung wird vermerkt. An einer Stelle ist im Druck ein Buchstabe ausgefallen: Dort steht „eine“, gemeint ist „keine“. Der Druck belegt, welches Märchen das Stück bearbeitet. Wie das Stück endet, legt er nicht fest.

Der Druck zeigt, was geschieht: Die Prinzessin hat den Königssohn nach seinem Bild gewählt, kommt ohne Gefolge zu ihm und sagt selbst, was sie will. Die Königin stellt die Probe an. Am Morgen berichtet die Prinzessin von ihrer Nacht. Dass ihr jemand gesagt hätte, was im Bett liegt, steht nicht da.

### Die Herkunft der „Erbsenprobe“

Nach der Forschung hatte Wilhelm Grimm das Märchen aus der mündlichen Erzählung seines Sohnes Herman. Es steht nur in der Auflage von 1843. In der nächsten Großen Ausgabe von 1850 fehlt es. So berichtet es ein späterer Kommentar nach den Anmerkungen von Bolte und Polívka. Gelesen wurde nur dieser Kommentar, weder die Anmerkungen selbst noch eine Handschrift der Grimms. Woher Herman das Märchen kannte, ist offen.

## Restrictions

Woher der Stoff des Märchens kam und wie er überliefert wurde, ist nicht geklärt. Der Druck zeigt nicht, welche Absicht die Verfasser hatten, und er legt nicht fest, wie das Stück endet. Die Quellen begründen weder den Auftritt eines historischen Verfassers noch die Übernahme einer Rolle, Szene oder eines Raums aus einem anderen Werk.

Das Märchen wurde auf Deutsch geschrieben. Alte Schreibung gehört zu dem Schriftstück, in dem sie steht, und zeigt nicht, wie gesprochen wurde. Wer das Stück schreibt, entscheidet über die Schreibung und darüber, was übernommen, verändert oder erfunden wird. Diese Entscheidungen sind keine historischen Befunde. Eine ausgeliehene Persona bliebe unverändert, und ihre Herkunft und ihre Bedingungen stünden getrennt von der eigenen Arbeit am Stück. Die Quellen verlangen nicht, dass etwas ausgeliehen, übersetzt oder veröffentlicht wird. Aus ihnen lässt sich auch nicht ableiten, welchen künstlerischen Wert die gewählte Erzählweise hat. Ob das Stück je veröffentlicht wird, ist nicht entschieden.
```
