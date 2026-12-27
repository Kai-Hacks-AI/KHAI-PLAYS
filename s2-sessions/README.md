# Starting the single sessions of the Pattern tests

`start-session.mjs` starts one session of #438 through Tech Table's isolation check. It makes new, empty folders for every session, fills in the model, the program version, the tools and the time limit from the request, and calls `check-host-isolation.mjs`, which must lie beside it. Nobody copies argument lists by hand.

```sh
export SESSIONS=/path/outside/any/repository   # a new folder for every session is made here
export REPO=/path/to/KHAI-PLAYS                # no session may see it
export CLAUDE_CMD=/path/to/claude-2.1.358 CLAUDE_ASSESS_CMD=/path/to/claude-2.1.351 CODEX_CMD=/path/to/codex-0.179.0
export CLAUDE_LOGIN=ANTHROPIC_API_KEY          # the name of the variable, never its value
export CODEX_LOGIN=CODEX_API_KEY               # or: export CODEX_AUTH_FILE=/path/to/auth.json
```

With a subscription login, `BUILTIN_FILE` names the list of Skills that Claude Code itself may bring along: `tongues-run/builtin-subscription.json`. Without it the check stops at the Skills `schedule` and `eval-builder`.

If a command ends in `.js`, the script starts it through Node. That avoids the `.cmd` files on Windows.

A blind reading takes two calls with the same name. The first saves the answer. Only then does the second one start, in the same session, with the pass conditions. Afterwards the login file is deleted. The log of Codex names neither its model nor its version, so the script reads both from the session file that Codex keeps for itself.

## Messages, files and readings

`messages/` holds the fixed message for each session that is not a scene. `make-files.mjs` collects the files such a session may see from one commit: the Pattern and whatever its files lead to. It leaves out the Sourcebook, the test record and the commission. Two of the retrieval sessions also get the small Personas in `retrieval-files/`.

```sh
node make-files.mjs pattern-alone language "$REPO" <full commit> /new/folder
node make-files.mjs retrieval director "$REPO" <full commit> /new/folder
```

`readings/` holds the questions and the pass conditions of each reading. `make-reading.mjs` puts the transcripts in, in a random order and without packet names, models or private words. Only the scene about private thinking shows private words, because they are the question there.

```sh
node make-reading.mjs E-DE-language ../scene-packets/KEY.tsv /folder/with/the/runs /new/folder
node make-reading.mjs alone-language /folder/of/the/pattern-alone/session /new/folder
```

The new folder holds `blind.txt` for the first call, `conditions.txt` for the second and `key.json` for the operator. A reader never gets the key. If a performer names a file aloud, the script says so and changes nothing, because a transcript is never edited.

`node --test make.test.mjs` runs the tests. They need no model.
