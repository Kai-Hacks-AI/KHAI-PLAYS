# Henriette Wulff comes into her house

*company/108, for the Impresario. State of 30 December 2026, 07:55 Copenhagen. Nothing here is raised. Don't show this page to an author, a reader or the Critic.*

**Two commits bring her into Andersens Teater, the text byte for byte as her author handed it in.** She takes no Position by this. *Fortæller* stays *ubesat*.

| Commit | Brings |
|---|---|
| `5b89aa27` | `playhouses/andersen/personas/henriette-wulff.md`, SHA-256 `e3a8ffd4…`, by the Impresario |
| `7acd266e` | the records of the house: her line on the front page, her loan in the Repertoire, and her part of the Sourcebook |

**Her part of the Sourcebook** has her author's whole text, word for word, SHA-256 `f86454ec…`, spread over the chapters, and after it the three letters and the article of Museum Odense. It says that the author opened none of them.

**Three small things come along:**

- **The article has an author and a date.** The brief calls it undated. It is by Harry Rasmussen, dated 1 January 2008.
- **The brief says that she was abroad in December 1845.** None of the four witnesses shows it, and her author doesn't use it. The Sourcebook says so.
- **Hans Christian Andersen no longer comes *after the first Opening*** on the front page. It now says that the Owner decides.

## Raising her

```text
git fetch origin
git push origin 7acd266e6392ca10afa6ead1e7de99101c42d990:refs/heads/workshop/playhouses/andersen/henriette-wulff-written
```

> CAST: Henriette Wulff comes into Andersens Teater
>
> Position: Impresario, the accepted Persona for formal approval | the text as her author handed it in, and the records beside it | for the Owner: does she come into the house as she is?
>
> **You accepted her as written, and not a letter has changed.** The second commit is new to you. It is her part of the Sourcebook, with the letters and with what her author invented.
>
> **She takes no Position by this.** A casting is a decision of its own.

## Open for the Owner

**Should the two tested models read her Danish before the Critic comes?** The operator's brief of the commission plans it, and each reading needs its own yes. So far neither has read her, and the Sourcebook says that. The Owner may also leave it at having read her.

**The same holds for Ludwig Emil Grimm.** The Grimm Sourcebook speaks of one model that read the German, and he was no part of that. One sentence for it is ready and comes with the next change of that house's records.

## Checked

Linux, Node 24, on today's tip: the delivery check, the template check and the whole house with format, Persona, language, links, index and loans pass, eight documents in the index. The assembly finds the records up to date. **Not checked:** GitHub's own rules and Windows.
