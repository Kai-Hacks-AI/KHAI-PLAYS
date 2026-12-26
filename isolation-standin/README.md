# A stand-in server for trying the real programs without a model

`standin-server.mjs` runs on this machine and answers every request of Claude Code with fixed words in the form the scene driver expects. So the exact command lines of #438 can be tried with the real program before the first run, and no model is reached.

```sh
node standin-server.mjs 18999 requests.jsonl
```

Then start the scene driver or the starter with `ANTHROPIC_BASE_URL=http://127.0.0.1:18999` and an invented value in `ANTHROPIC_API_KEY`. Pass both names on with `--pass-env`. Never do this with a real key, and take `ANTHROPIC_BASE_URL` away again before a real run.

`builtin.json` lists the Skills and plugins that the two versions of Claude Code named in #438 bring along by themselves in an empty folder on Linux. The plugin names there are the values of `source` in the first log entry; the field `name` leaves out `@builtin`.

`codex-standin.mjs` does the same for Codex, on the Responses API:

```sh
node codex-standin.mjs 18998 requests.jsonl plain
```

Codex takes the address from its own settings, which the starter doesn't let through. So for the trial `agent_cmd` points to a small script that starts Codex with `-c 'openai_base_url="http://127.0.0.1:18998/v1"'` and passes everything else on. The last word chooses what the stand-in asks for first: `plain` nothing, `script` a script, `command` a shell command, `agent` a second agent. Codex tries a WebSocket a few times before it falls back, which the log shows as errors. That is expected here.
