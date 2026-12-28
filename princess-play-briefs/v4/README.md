# Version 4 of the Princess briefs (1188)

These patches follow the Critic's [findings](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8135321444) and Scene Shop's [answers](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8135789102). The plain patches are in #555 (`8830504`) and #556 (`d58e196`) since 28 December. Any of the other five applies on these heads, in any order.

| Patch, for `grimm-play` and `andersen-play` | What it does |
|---|---|
| `….patch` | the plain corrections 1.3, 1.5, 1.6 and 1.7. In the acceptance, the unit command loses `--package-dir`, because the script starts the tools from the source |
| `…-owner-1-choices.patch` | 1.1 and 1.2: no longer one choice with two answers, and no line that states the theme. Changes O1, O2, V7 and the reading question |
| `…-owner-2-sourcebook.patch` | the Sourcebook accounts for the inventions that shape the work, not for every single one. Changes O7 |
| `…-owner-3-lamp.patch` | one sentence instead of two against the story of a lamp. The subject stays excluded, because Andersen wrote a tale about an old street lamp in 1847. The author isn't told why |
| `…-owner-4-independence.patch` | 1197: the two Plays are written independently and copy nothing from each other, but they needn't differ. Changes one passage in the operator's brief |
| `…-5-lens-result.patch` | the commission and the operator's brief no longer say that the lens test met its conditions. It ended as *Not established* (#473), and the Owner opens the Pattern on an artistic reading |
| `…-6-last-corrections.patch` | **on the pushed heads** `401fc8b` (#555) and `a1ada5c` (#556), which hold an earlier version of patch 5: the commission's two sentences on the lens test, and two sentences of Scene Shop's cold read (1201) in the operator's brief |

`check` in the start script and `prepare-authorization.mjs` need no change. Whoever stamps an authorization takes the hash from the cast brief.

## Where this departs from Scene Shop's wording

- **1.2:** O1 wants the question in one sentence. So the brief says where it goes: into the Line of Work in the Sourcebook.
- **1.4:** the softer sentence about the Sourcebook waits together with O7. Otherwise the author would be told less than the acceptance asks.
- **1.5:** the operator's brief for the Andersen Play named the number three as well. It names "once upon a time" now.
- **1.6:** says that the Owner judges the dramatic tension.
- **Lamp:** Scene Shop would delete both sentences, or give the reason in Restrictions. The author would then see it there, and the operator's brief forbids that.
