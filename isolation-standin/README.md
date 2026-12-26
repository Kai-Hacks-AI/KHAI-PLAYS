# A stand-in server for trying the real programs without a model

`standin-server.mjs` runs on this machine and answers every request of Claude Code with fixed words in the form the scene driver expects. So the exact command lines of #438 can be tried with the real program before the first run, and no model is reached.

```sh
node standin-server.mjs 18999 requests.jsonl
```

Then start the scene driver or the starter with `ANTHROPIC_BASE_URL=http://127.0.0.1:18999` and an invented value in `ANTHROPIC_API_KEY`. Pass both names on with `--pass-env`. Never do this with a real key, and take `ANTHROPIC_BASE_URL` away again before a real run.

`builtin.json` lists the Skills and plugins that the two versions of Claude Code named in #438 bring along by themselves in an empty folder on Linux.
