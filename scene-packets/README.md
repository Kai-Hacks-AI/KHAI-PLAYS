# Scene packets for the evaluation runs (rehearsal)

These are the 44 packets of the twelve test scenes behind proposal #438, built from the current drafts. **They are not frozen.** After the decisions on #435 and #438 and the Casting of the three Patterns, they are built once more from the cast files, checked by Scene Shop and only then frozen. Nothing here authorizes a run.

**For the operator only.** `scenes.py`, `cultures/`, `KEY.tsv` and this file show what each scene tests. No performer, Director or reader may see them. A seat gets the folder of its own part and the text in `seat.txt`, nothing else.

| Path | What it holds |
|---|---|
| `packets/p-NN/` | one version of one scene: `director/`, `performer-a/`, `performer-b/` and `opening.txt` |
| `packets/seat.txt` | how a seat reads its folder and answers the scene driver, the same for all |
| `packets/SHA256SUMS` | the hashes of all files in `packets/` |
| `KEY.tsv` | which packet is which version, and which seat is tested |
| `patterns-draft/` | the Pattern files the packets use, as drafts |

Use the packet's code as `--scene-id`, because the driver sends it to every seat. The numbers are not the order of the runs. The operator draws that order before the first run.

```sh
python3 build.py --out /tmp/new/packets                           # from the drafts
python3 build.py --out /tmp/new/packets --patterns <repository>   # from the cast Patterns
(cd packets && sha256sum -c SHA256SUMS)
bash rehearse.sh packets <folder with scene-driver.mjs> /tmp/new/runs
```

`rehearse.sh` runs the scene driver on every packet with a stand-in program, `seat-only-agent.mjs`. No model is called. The stand-in knows only `seat.txt`: it takes the form of its answers from there and must reach every file of its seat by the links. It also checks that each seat got exactly the files of its packet.

The three Pattern-alone runs and the three retrieval runs are single sessions and have no packet here. This folder replaces `cultures-packets/runs/` as soon as Scene Shop has confirmed the new wording.

`seat.txt` in this folder now has the sentence about `voice`, as in the frozen Tongues packets. The older copies in `packets/` were built before it and are drafts only.

The 34 packets with Language files are rebuilt with `--patterns` once #476 is merged. From the revision `daecfd7` of that pull request, with Tongues from `b062f33`, the list over their 405 files is `13a8d7215c5b9045c92f652a60dbf78ee8e0788f6150cabf234766a93eef444e`.
