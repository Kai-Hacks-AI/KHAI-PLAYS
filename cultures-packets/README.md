# Cultures test packets (item 152)

The files of [item 142](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8090549848), one folder per seat, word for word. **Draft:** not frozen until Scene Shop has checked the facts (item 146) and the Pattern is cast. No run is authorized by this folder.

**Operator only:** folder names, `messages/reader-*`, `messages/dramaturg.txt` and this file show what the test is about. Copy the content of one seat folder into a new, empty folder with a neutral name, and give the session nothing else.

| Folder | For | Add from the cast Pattern |
|---|---|---|
| `runs/c1-without/<person>/` | one performer | nothing |
| `runs/c1-with/<person>/`, `runs/c2-one/<person>/`, `runs/c2-two/<person>/` | one performer | `patterns/cultures/position/culture.md`, and what it links to, under the same paths |
| `runs/<run>/director/` | the Director | nothing |
| none, only `messages/pattern-alone.txt` | the Pattern-alone run | all files of `patterns/cultures/` except `sourcebook.md` and `rehearsals/`, and what they link to |

**Messages:** `performer-first.txt` opens each performer's session. The Director's card holds the opening and the fixed lines. For the second reading message of scene 2, use `-p` if text P has two memberships and `-q` if text Q has.

**Check:** `sha256sum -c SHA256SUMS`, in this folder. It covers every file except itself. All files end lines with LF, also on Windows.
