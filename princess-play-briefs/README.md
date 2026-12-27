# The next change to the briefs of the two Princess Plays

**Ready to be cast after #551 and #552,** one Play at a time, before each writing session is authorized. Those two PRs bring in the passage and the reading question of [#543](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/543); these patches bring in the rest.

| Patch | Applies on | What it does |
|---|---|---|
| `grimm-play.patch` | `56037fe`, the head of #551 | `play.md` names itself as its owner; the Owner's clarification of #217 in the same four places as in the Andersen Play; "House" becomes "Playhouse" |
| `andersen-play.patch` | `493fddb`, the head of #552 | `play.md` names itself as its owner; "a Andersen Play" becomes "an Andersen Play"; "House" becomes "Playhouse" |

In the writing session the author reads only `author-brief.md`. The reading question of #543 stands in `acceptance.md`, so the author doesn't see it.

| File after the patch | Bytes | SHA-256 |
|---|---:|---|
| Grimm Play, `author-brief.md` | 18653 | `ee4e7f7da20149b1c331e3b08d0c74a13c810f38779f67f089b006510a647e28` |
| Grimm Play, `acceptance.md` | 5753 | `96254bb2473b0a1d41321f6df703c0da1a02c41518ac0429f290016b9643fa9b` |
| Grimm Play, `operator-brief.md` | 5027 | `cfdd0ac03477b1db478b5b0016958c177b15d42783b35e93cb90a272f14648b3` |
| Andersen Play, `author-brief.md` | 22313 | `59486666658d2842479ace7f1b6bce7c88a13604db32d8657e40c5e1f4d1a98e` |
| Andersen Play, `acceptance.md` | 5787 | `f7c8b7f5e8ed3e3d066be43fe8a4dfe87e1ee01e4675f650e8506f0a0ab493e5` |
| Andersen Play, `operator-brief.md` | 4229 | `43b0ce402f0b1698ca950c37ace6879d026945680c2b4628c4758a520aeb744b` |

The language check says the same before and after for every file.
