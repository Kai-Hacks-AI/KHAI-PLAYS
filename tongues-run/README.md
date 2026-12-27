# The Tongues test, one command for each step

For the operator of #438 and for the Owner. Nothing here starts without the Owner's yes to [the request](../start-request/tongues.md).

| Step | What it does | Sessions | Afterwards |
|---|---|---:|---|
| `check` | compares the frozen files, asks both programs for their version, goes through the whole test once with stand-ins on this machine, and draws the order of the six scenes | none | |
| `alone` | the Pattern alone, and its reading | 2 | a person reads whether the Pattern asked for missing material. If it did, the test ends |
| `scenes` | the six scenes | 18 | |
| `german` | the reading of the two German scenes | 1 | a person looks at condition P7, the choice between *du* and *Sie*. If it fails, the test ends |
| `rest` | the readings of the Danish and of the English scenes | 2 | |

`tongues.mjs` starts no step twice and none before the one that precedes it. It stops at a changed file, another version, a failed receipt, a fault of the scene driver, an API key in the window, or a login that turns up in the results. It never judges a result. The order of the scenes and the start and end of each step stand in `results/state.json`.

**Logins.** Claude Code gets the subscription token from `claude setup-token`, Codex its own ChatGPT login in `codex-login/`. That folder belongs to this test only. Delete it when the test is over.

**Source folder.** `source` must be a git clone with history (`make-files.mjs` calls `git ls-tree`). A plain archive stops with "not a git repository".

**`builtin-subscription.json`** is the isolation check's own list of what Claude Code 2.1.358 brings along, with two Skills more: `schedule` and `eval-builder`. Claude Code shows them only with a subscription login. The nine harness sessions of BASS on 27 December showed `eval-builder`, which no stand-in had shown. Without this list the check calls them a leak and fails every single session. No session of this test can use a Skill, because its only tool is Read.

`programs/` installs exactly Claude Code 2.1.358 and Codex 0.179.0, with the hash of every package. npm may run one install script, the one of Claude Code.

Tried on Linux with Node 24 and both real programs, with invented logins and stand-ins for the models. Windows and the real models are untried.
