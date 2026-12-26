# What changed against the texts of 154 and 155

The Sourcebook sections were rewritten sentence by sentence, so they stand in the files and not here. Everything else is listed with old and new wording.

## `grimm-play.md`

**Status line names the open decision**

`````text
- > **Status:** draft for the Owner. Not authorized. Prepared by
+ > **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by
`````

**No `Source:` line any more: `source` in the front matter replaces it, and the account of where the material comes from stays in the prose (188)**

`````text
- - One fixed line stays for now, because the checker needs it: in `Estate`, `Source: [title of the Sourcebook](sourcebook.md#origin)`.
+ - `Estate` says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs. No fixed line is required.
`````

**`source` in the front matter of the Play**

`````text
- In `play.md`, `uses` lists everything the Play needs, under `required` or `optional`:
- 
- ```yaml
- uses:
+ In `play.md`, `source` names the place where the Sourcebook tells the origin, and `uses` lists everything the Play needs, under `required` or `optional`:
+ 
+ ```yaml
+ source: plays/<grimm-play-slug>/sourcebook.md#origin
+ uses:
`````

**Precondition names the fields of version 2; no kinds files**

`````text
- - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
+ - **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention and Playwright references say so.
`````

**Origin and Restrictions as prose: every source has a heading of its own, and its language and edition move to the front matter (188). The grades A, I and O are now words, and terms such as Publication and lens are said in plain words (222)**

**New: the front matter for the sources, without ids, and marks as words**

**Sourcebook row names `sources`**

`````text
- | `lore: 1`, `language: de` |
+ | `lore: 1`, `language: de`, `sources` as given below |
`````

**Operator adds the ids, so that the author sees no web address (103)**

`````text
- ### Publication metadata for the Sourcebook (operator inserts it after the authoring session)
+ ### Publication metadata for the Sourcebook (operator inserts it after the authoring session)
+ 
+ Every source with an id from the register gets it in `sources`, as `id:` under its `section`. The author never sees these addresses:
+ 
+ | `section` | `id` |
+ |---|---|
+ | `das-märchen-die-erbsenprobe` | `url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg` |
+ | `gaslicht-unter-den-linden-1826` | `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` |
+ | `mietshäuser-in-der-gartenstraße-1824` | `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` |
+ | `das-museum-am-lustgarten-1830` | `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` |
+ | `eine-maschinenfabrik-in-der-chausseestraße-1837` | `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` |
+ | `die-eisenbahn-von-berlin-nach-potsdam-1838` | `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` |
`````

**The same, without the row numbers**

`````text
- If `G04`–`G08` are used, they share one source, `url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html` (register key BER). It is undated, so it stands in `Origin` only and gets no `publications:` entry.
+ The five sections from the Berlin chronicle share one source (register key BER). It is undated, so it gets no `publications:` entry.
`````

## `andersen-play.md`

**Status line names the open decision**

`````text
- > **Status:** draft for the Owner. Not authorized. Prepared by
+ > **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by
`````

**No `Source:` line any more: `source` in the front matter replaces it, and the account of where the material comes from stays in the prose (188)**

`````text
- - One fixed line stays for now, because the checker needs it: in `Estate`, `Source: [title of the Sourcebook](sourcebook.md#origin)`.
+ - `Estate` says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs. No fixed line is required.
`````

**`source` in the front matter of the Play**

`````text
- In `play.md`, `uses` lists everything the Play needs, under `required` or `optional`:
- 
- ```yaml
- uses:
+ In `play.md`, `source` names the place where the Sourcebook tells the origin, and `uses` lists everything the Play needs, under `required` or `optional`:
+ 
+ ```yaml
+ source: plays/<andersen-play-slug>/sourcebook.md#origin
+ uses:
`````

**Precondition names the fields of version 2; no kinds files**

`````text
- - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
+ - **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention and Playwright references say so.
`````

**Origin and Restrictions as prose: every source has a heading of its own, and its language and edition move to the front matter (188). The grades A, I and O are now words, and terms such as Publication and lens are said in plain words (222)**

**New: the front matter for the sources, without ids, and marks as words**

**Sourcebook row names `sources`**

`````text
- | `lore: 1`, `language: da` |
+ | `lore: 1`, `language: da`, `sources` as given below |
`````

**Operator adds the ids, so that the author sees no web address (103)**

`````text
- ### Publication metadata for the Sourcebook (operator inserts it after the authoring session)
+ ### Publication metadata for the Sourcebook (operator inserts it after the authoring session)
+ 
+ Every source with an id from the register gets it in `sources`, as `id:` under its `section`. The author never sees these addresses:
+ 
+ | `section` | `id` |
+ |---|---|
+ | `eventyret-prindsessen-paa-ærten` | `url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16` |
`````

## `meeting-play.md`

**Status line names the open decision**

`````text
- > **Status:** draft for the Owner. Not authorized. Prepared by
+ > **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by
`````

**No `Source:` line any more: `source` in the front matter replaces it, and the account of where the material comes from stays in the prose (188)**

`````text
- - One fixed line stays for now, because the checker needs it: in `Estate`, `Source: [title of the Sourcebook](sourcebook.md#origin)`.
+ - `Estate` says in a sentence of its own where the material comes from, and links the Sourcebook on words that this sentence needs. No fixed line is required.
`````

**`source` in the front matter of the Play**

`````text
- In `play.md`, `uses` lists everything the Play needs, under `required` or `optional`:
- 
- ```yaml
- uses:
+ In `play.md`, `source` names the place where the Sourcebook tells the origin, and `uses` lists everything the Play needs, under `required` or `optional`:
+ 
+ ```yaml
+ source: plays/meeting-1845/sourcebook.md#origin
+ uses:
`````

**Precondition names the fields of version 2; no kinds files**

`````text
- - **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention and Playwright references say so. If the Owner decides on another form, only the section "How the files are written" in Part 1 and the table row for `play.md` change. `kind` is added by the operator only if the kinds files exist by then.
+ - **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention and Playwright references say so.
`````

**Origin and Restrictions as prose: grades F, I and O are now words, one heading for each of the six gatherings P1 to P6 (188)**

**Operator inserts text and `sources` together**

`````text
- Replace the two placeholder lines in `plays/meeting-1845/sourcebook.md` with these sections, word for word. This is Scene Shop's text 126 v1.1 with the corrections of 137.
+ Replace the two placeholder lines in `plays/meeting-1845/sourcebook.md` with these sections, word for word, and add the `sources` below to its front matter. The content is Scene Shop's text 126 v1.1 with the corrections of 137, now in whole sentences. The first six headings under `Restrictions` are P1 to P6, in this order.
`````

**New: language, edition and id of every source as `sources`**

**No `Source:` line any more**

`````text
- ; `Source: [The Meeting Sourcebook](sourcebook.md#origin)`)
+ , and tells where the material comes from)
`````

**Marks as words**

`````text
- Here `[F]` means the same as grade `A` in the packet below.
+ Here `[F]` means the same as grade `A` in the packet below. The letters are for you alone. In every file you write, say in words what is attested, inferred, open or invented.
`````

**Follows from `sources`**

`````text
- Undated sources stand in `Origin` only.
+ Undated sources stand in `Origin` and in `sources` only.
`````

## `grimm-house.md`

**Status line names the open decision**

`````text
- > **Status:** draft for the Owner. Not authorized. Prepared by
+ > **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by
`````

**Origin and Restrictions as prose: the fixed lines move to the front matter, the grades F, I and U are now words, and the table of candidate widths is a paragraph (188)**

**New: language, edition and id of every source as `sources`**

**§4 says that the text was put into sentences**

`````text
- are Scene Shop's final text 125 v1.1. It stands below, word for word, and already rests on
+ rest on Scene Shop's final text 125 v1.1, now in whole sentences. The text stands below and is used word for word. It already includes
`````

**§4 names `sources`**

`````text
- The operator adds the publication metadata from register 115 v1.5.
+ The operator adds `sources` and `publications` from §9.
`````

**File table names `sources`**

`````text
- | `lore: 1`, `language: en` |
+ | `lore: 1`, `language: en`, `sources`, `publications` |
`````

**Precondition names the fields of version 2; no kinds files**

`````text
- 3. **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention says so. If the Owner decides on another form, the front matter in Part 1 and §3 change. `kind` is added by the operator only if the kinds files exist by then.
+ 3. **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention says so.
`````

**The width path is only an example (181)**

`````text
- Otherwise leave it out and let the prose say what isn't known.
+ Otherwise leave it out, also from `uses`, and let the prose say what isn't known. The width path in the example below only shows the form.
`````

**`Encoding` names the grades in words (188)**

`````text
- - Source keys and grades from the packet, such as `J-F1` or `[A]`, never appear in the file.
+ - Source keys and grades from the packet, such as `J-F1` or `[A]`, never appear in the file. Your text for `Encoding` says in words what is attested, inferred, unknown or invented.
`````

**The same change for the brothers (181)**

`````text
- Both are written in German and stay German wherever they are borrowed.
+ Both Personas are written in German and stay in German wherever they are borrowed.
`````

## `andersen-house.md`

**Status line names the open decision**

`````text
- > **Status:** draft for the Owner. Not authorized. Prepared by
+ > **Status:** draft for the day the Owner decides on [version 2 of the front-matter proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/435). If the Owner decides against it, the version one folder up stays valid. Not authorized. Prepared by
`````

**Origin and Restrictions as prose: the fixed lines move to the front matter, the grades F, I and U are now words, and the table of candidate widths is a paragraph (188)**

**New: language, edition and id of every source as `sources`**

**§4 says that the text was put into sentences**

`````text
- are Scene Shop's final text 125 v1.1. It stands below, word for word, and already rests on
+ rest on Scene Shop's final text 125 v1.1, now in whole sentences. The text stands below and is used word for word. It already includes
`````

**§4 names `sources`**

`````text
- The operator adds the publication metadata from register 115 v1.5.
+ The operator adds `sources` and `publications` from §9.
`````

**File table names `sources`**

`````text
- | `lore: 1`, `language: en` |
+ | `lore: 1`, `language: en`, `sources`, `publications` |
`````

**Precondition names the fields of version 2; no kinds files**

`````text
- 3. **The rule for prose and front matter (item 166) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses` and `lenders`, and the Sourcebook convention says so. If the Owner decides on another form, the front matter in Part 1 and §3 change. `kind` is added by the operator only if the kinds files exist by then.
+ 3. **The rule for prose and front matter (item 166, #435) decided by the Owner,** and its first two steps opened: the tools read `owner`, `uses`, `lenders`, `source` and `sources`, and the Sourcebook convention says so.
`````

**The width path is only an example (181)**

`````text
- Otherwise leave it out and let the prose say what isn't known.
+ Otherwise leave it out, also from `uses`, and let the prose say what isn't known. The width path in the example below only shows the form.
`````

**`Encoding` names the grades in words (188)**

`````text
- - Source keys and grades from the packet, such as `H-F1` or `[A]`, never appear in the file.
+ - Source keys and grades from the packet, such as `H-F1` or `[A]`, never appear in the file. Your text for `Encoding` says in words what is attested, inferred, unknown or invented.
`````

**Scene Shop's wording: the Persona, not the man (181)**

`````text
- He is written in Danish and stays Danish wherever he is borrowed, whatever language the Play or its audience speaks.
+ His Persona is written in Danish, and it stays in Danish wherever another work borrows it, whatever language the Play or its audience speaks.
`````
