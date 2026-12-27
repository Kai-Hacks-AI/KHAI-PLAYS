# The next change to the briefs of the two Princess Plays (1122, 1135)

**Ready to be cast on the merged briefs** (#551, #552), one Play at a time, before each writing session is authorized.

| Patch | Applies on | What it does |
|---|---|---|
| `grimm-play.patch` | `b80bd12`, the tip of `rehearsal/plays/grimm-play` | everything below, and the Owner's clarification of #217 in the same four places as in the Andersen Play |
| `andersen-play.patch` | `0c0ea96`, the tip of `rehearsal/plays/andersen-play` | everything below, and "a Andersen Play" becomes "an Andersen Play" |

**In both:**

- **Forces, costs and a stop, no list of endings** (the Owner's decision 5 on [#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553)). "Both answers can be played, and they lead to different ends." becomes: "Both answers can be played, and the Play marks neither as the right one. Name the forces that meet and the costs of their choices, and say what brings the Play to a stop. Do not list the endings."
- **The acceptance follows.** O2 reads "a decision the tale does not have, both answers playable, each at a cost, no list of endings". The reading question asks what each answer costs, and no longer what each playable end costs.
- **No wait for Language and Tongues** (the Owner's [decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8132647908) on 1123). `commission.md` says: a Play takes one of them in only where it adds meaningful dramatic tension, as its test has shown. Otherwise the Play goes ahead with its own lens.
- `play.md` names itself as its owner (#512), and "House" becomes "Playhouse" (#550).

In the writing session the author reads only `author-brief.md`. The reading question of #543 stands in `acceptance.md`, so the author doesn't see it.

| File after the patch | Bytes | SHA-256 |
|---|---:|---|
| Grimm Play, `author-brief.md` | 18788 | `4cd0634cca911e0dfbe00ebf24ab0d7cc4344213519a52b8ad99baa9937eccac` |
| Grimm Play, `acceptance.md` | 5763 | `ab12372520f66c29c931335e4df9881fb9d1d84f2d0fd4065cc3abed9b413ce8` |
| Grimm Play, `operator-brief.md` | 5027 | `cfdd0ac03477b1db478b5b0016958c177b15d42783b35e93cb90a272f14648b3` |
| Grimm Play, `commission.md` | 2678 | `c7119e9b9f08ba2286e52f4c2c0a9c36456a4915f9541ff9f8ec3ceb26c6c49b` |
| Andersen Play, `author-brief.md` | 22448 | `12cbf3e358bc8538c04f0bf7550a75b5f393d352c65e4a466258a8353fce7705` |
| Andersen Play, `acceptance.md` | 5797 | `c7742c06b439e1fd91baf78502405a58d000e3131b75ccecfc232e3eed3366ca` |
| Andersen Play, `operator-brief.md` | 4229 | `43b0ce402f0b1698ca950c37ace6879d026945680c2b4628c4758a520aeb744b` |
| Andersen Play, `commission.md` | 2732 | `c09ad1e0a229052fa0cb3b02335d075d9282ad5e8036e73b368dcb5dbb6781c4` |

The language check says the same before and after for every file.
