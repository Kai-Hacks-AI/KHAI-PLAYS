# The four BASS runs, as commands (item 719)

For the operator of `bass-1/laundry-booking-danish` ([#363](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/363), [#427](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/427)). The commands to paste are in our comment on [#241](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241).

| File | From | SHA-256 |
|---|---|---|
| `bass-runner-v5.mjs` | Tech Table, [item 74](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8088732556), unchanged | `bb29aba5…05a0` |
| `check-host-isolation.mjs` | Tech Table, [v3.3](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8097482111), unchanged | `a1a759a2…a046` |
| `check-host-isolation.test.mjs` | Tech Table, [v3.3](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8097482701), unchanged | `dc6e0186…8578` |
| `bass.mjs` | Preview Panel | starts the others with fixed values and writes `conditions.json` |
| `claude/` | Preview Panel | the exact Claude Code to install, with the hash of every package. npm 12 blocks install scripts, and `allowScripts` lets only this one run, in this one version |

`bass.mjs` compares every file with its pinned hash before each step. It never judges a result and never starts a run a second time.

**The run folders don't lie in `C:\khai-bass`.** They lie in `C:\desk`, because the answer key is in `C:\khai-bass`, and because the name of the folder must not tell a run what it belongs to.

**After each run it looks at the log** for another model, version or tool list, for a connector, for a Skill at the wrong level, and for tools that touched the network or a file outside the run's folder. If it finds one, the series stops and a person reads the lines it prints. This finds traces only. It doesn't block the network.

Tried on Linux with Claude Code 2.1.358 and a stand-in for the model. Windows and the real model are untried.
