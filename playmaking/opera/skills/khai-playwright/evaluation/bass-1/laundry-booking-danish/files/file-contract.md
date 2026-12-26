# File contract

Write exactly these eight Markdown files, all in one folder.

| File | `type` | Headings, in this order |
|---|---|---|
| `play.md` | `play` | Estate, Name, Arc, Company, Triggers, Stakes |
| `persona-vibeke.md`, `persona-jonas.md` | `persona` | Taxonomy, Owner, Projection, Action, Shadow, Tell |
| `place.md` | `place` | Taxonomy, Owner, Shown, Holds, Offers, Withheld |
| `piece.md` | `piece` | Taxonomy, Owner, Place, Load Bearing, Apparent, Yearbook |
| `plot.md` | `plot` | Taxonomy, Owner, Cue, Aim, Stage, Tension |
| `pitch.md` | `pitch` | Taxonomy, Owner, Tenor, Undertow, Nerve, Echo |
| `sourcebook.md` | none | Line of Work, Origin, Restrictions, Encoding |

## Every file

- It starts with YAML front matter between two lines of `---`. The headings are level two (`##`), in English, spelled as above. The text under them is in the language of the file. No HTML.
- The seven files with a type have `title`, `type` and `language: da` in the front matter. `play.md` also has `description`, one sentence in English.
- The front matter of `sourcebook.md` is `lore: 1` and `language: en`.

## What the headings ask for

- **Play:** *Estate* says who owns the work and has one line `Source: original work`. *Name* holds only the title. *Arc* tells how the evening moves and links the Plot. *Company* links the Personas, the Place, the Piece and the Pitch. *Triggers* says what is true, and who knows it, at the start, and what sets things in motion. *Stakes* says what can be won or lost.
- **Persona:** *Taxonomy* goes from general to specific. *Owner* names the work. *Projection* is what others see and hear. *Action* is one deliberate move. *Shadow* is what the Persona does not know about itself. *Tell* is one involuntary sign under pressure.
- **Place:** what one senses on arrival, what belongs there, what it makes possible, what it keeps out of reach.
- **Piece:** where it belongs, what depends on it, how it looks and feels, and the moments that gave it its weight.
- **Plot:** the situation at the opening, what each one openly wants, where they stand, and what someone privately knows or resists.
- **Pitch:** the dominant tone, what runs underneath, what the audience feels, and what stays afterwards.
- **Sourcebook:** the question, the notes read, what they do and do not support, and which decision rests on which note.

## Links

- In `play.md`, every used file stands on its own line: `- Uses (required) [Title](file.md)`.
- In the Sourcebook, each note you read gets its own heading under *Origin*, `### note-1` and so on. Under *Encoding*, every decision that rests on a note links to it: `[note-1](#note-1)`.

## Counting words

Words are counted after the front matter, as separated by spaces.
