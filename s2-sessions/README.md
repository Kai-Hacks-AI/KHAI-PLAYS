# Starting the single sessions of the Pattern tests

`start-session.mjs` starts one session of #438 through Tech Table's isolation check. It makes new, empty folders for every session, fills in the model, the program version, the tools and the time limit from the request, and calls `check-host-isolation.mjs`, which must lie beside it. Nobody copies argument lists by hand.

```sh
export SESSIONS=/path/outside/any/repository   # a new folder for every session is made here
export REPO=/path/to/KHAI-PLAYS                # no session may see it
export CLAUDE_CMD=/path/to/claude-2.1.358 CLAUDE_ASSESS_CMD=/path/to/claude-2.1.351 CODEX_CMD=/path/to/codex-0.179.0
export CLAUDE_LOGIN=ANTHROPIC_API_KEY          # the name of the variable, never its value
export CODEX_LOGIN=CODEX_API_KEY               # or: export CODEX_AUTH_FILE=/path/to/auth.json
```

If a command ends in `.js`, the script starts it through Node. That avoids the `.cmd` files on Windows.

A blind reading takes two calls with the same name. The first saves the answer. Only then does the second one start, in the same session, with the pass conditions. Afterwards the login file is deleted. The log of Codex names neither its model nor its version, so the script reads both from the session file that Codex keeps for itself.
