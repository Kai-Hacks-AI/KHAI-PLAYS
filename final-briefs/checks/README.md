# The language check on *The Meeting* (1030)

| File | What it is for |
|---|---|
| `meeting-operator-brief.patch` | puts the last section of `operator-brief.md`, which stood in German, into English. Applied in #519 |
| `meeting-author-brief-read.json` | the 23 paragraphs of `author-brief.md` from "What is known" to the end that a person has read and that are English, pinned by hash |
| `renew-reviewed.mjs` | finds the passages the check is unsure about, makes sure that each lies in a paragraph that was read, writes the list for `--exemptions` and runs the check with it. It stops at a wrong language, a changed paragraph or one that wasn't read |
| `meeting-author-brief-reviewed.json` | its result for `eec0fac` (#519). Copy it to the root of a clean clone |
| `meeting-l198.patch`, `meeting-author-brief-reviewed-l198.json` | a clearer line 198, and the result for that text |

After an edit elsewhere in the file:

```powershell
node renew-reviewed.mjs meeting-author-brief-read.json <clone>\playmaking\opera\shared\lang-check\lang-check.mjs <clone> <clone>\meeting-author-brief-reviewed.json
```

**The list of read paragraphs and `meeting-author-brief-reviewed-1351.json` belong to the author's brief after [`playhouse-rename/7-meeting.patch`](../../playhouse-rename/7-meeting.patch)**, with the historical correction and Scene Shop's changes (1350, 1351). The two older results above belong to the older text.

`playhouse-quotations.json` (1356) is the list for the three Persona briefs under `final-briefs/playhouses/`: the German and Danish quotations and the English around them. Run from `final-briefs/`: `node <lang-check.mjs> --gate-detection --root . --exemptions checks/playhouse-quotations.json` and all three briefs in one run, because an entry for a missing file counts as an error. Without it, the check with `--gate-detection` ends with an error on these three files.
