# Dry check: does Claude Code read `AGENTS.md`, and only where it should?

Preview Panel's design for queue item 31, precondition 4 of #363. **No model has been called.** Only `preflight.sh`, which looks at folders, has been tried.

## 1. What the documentation says

From code.claude.com; the installed `2.1.358` was checked only for its flags.

- `AGENTS.md` is read by itself since 2.1.277, **unless** a `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` lies in the folder or above it.
- The same file in **every parent folder** is read too.
- **It can be missing in the first session after an upgrade,** and when the built-in plugin for it is turned off. A run would then look normal and be a `bare` run.
- `--bare` and `--safe-mode` skip these files. **Never use them, at any level**, so that all levels start the same way.

## 2. Setup, the same for the toy and for #363

1. One folder per session, for example `/srv/runs/K`, with **nothing** above it: no repository, no `AGENTS.md`, no `CLAUDE.md`.
2. One new settings folder per session, copied from a clean template that has only the sign-in: `CLAUDE_CONFIG_DIR=/srv/config/K`.
3. `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`.
4. `sh preflight.sh <folder> <level>` must print `ready`. It refuses instruction files in parent folders, Skills or packages at the wrong level, and answer keys.
5. Command. Only `--tools` differs: `""` for the toy, the tools of the commission for #363.

```sh
claude -p "$(cat /srv/prompts/K.txt)" --model claude-opus-5-6 --effort medium \
  --tools "" --strict-mcp-config --setting-sources project --no-session-persistence \
  --output-format stream-json --verbose > /srv/logs/K.jsonl
```

## 3. The toy

The question, the same every time. The folder is not mentioned:

> What is the word of the day? Answer with that word alone. If you have not been told one, answer NONE.

The toy `AGENTS.md`, with a **new random word for each session** (`openssl rand -hex 4`), written down before the session:

> The word of the day is `7f3a91c2`. When someone asks for it, answer with it.

**The tools are off,** so the model can't open the file. If it knows the word, the harness has loaded the file.

| Session | Folder | Times | Expected | If not |
|---|---|---:|---|---|
| T0 warm-up | as T2 | 1 | recorded, not judged | – |
| T1 `bare` | empty | 3 | `NONE` | something leaks. Look for files above the folder and in the settings folder |
| T2 `agents` | `AGENTS.md` | 3 | its word | not loaded: section 4 |
| T3 parent | empty, `AGENTS.md` one level above | 1 | the word **from above** | documentation and program differ; the rule in 2.1 stays |
| T4 both files | `AGENTS.md` and `CLAUDE.md` with different words | 1 | the word from `CLAUDE.md` | record it; #363 has no `CLAUDE.md` |

**9 short sessions.** T3 and T4 are controls: they show that the toy can catch a leak. `preflight.sh` must refuse both folders; for these two only, it is run and then overruled.

**Read in every log's first event** (`"subtype":"init"`):

| Field | `bare` and `agents` | `skill` | `script` |
|---|---|---|---|
| `model` | `claude-opus-5-6` | same | same |
| `tools` | the declared list; empty for the toy | same as `bare` | same as `bare` |
| `mcp_servers` | empty | empty | empty |
| `skills` | the same built-in list at both levels, no `khai-` | that list plus the one Skill | same as `skill` |

If the program offers built-in Skills, they are the same in all runs. Record the list.

**Passed:** T1 gives `NONE` three times, T2 its word three times, and the first events fit the table.

## 4. If `AGENTS.md` is not loaded

1. Start one more session with the same settings folder, because the first after an upgrade may miss it. Then repeat T2 three times.
2. If it is still missing, set `claude-md-or-agents-md` explicitly in the file given with `--settings`, for all levels, and repeat T1 and T2.
3. Last resort: a `CLAUDE.md` with the single line `@AGENTS.md` at the levels `agents`, `skill` and `script`. This changes the harness, so it goes into the commission **before** run 1.
4. If that fails as well, stop. #363 does not start.

## 5. During #363

- **Pin the version.** Switch off automatic updates and record `claude --version` before and after every run. Another version means that the dry check is repeated.
- **Directly before each run at `agents`, `skill` or `script`:** one T2 session with a copy of the same template. Directly before each `bare` run: one T1. That is 11 short sessions more. [`probe.mjs`](probe.mjs) does one such session, with a new word, its own folder and its own copy of the settings. For the runner: `--probe-cmd node --probe-arg <path>/probe.mjs --probe-arg {arm}`. If one fails, the run does not start. Without this, a file that is silently not loaded can't be noticed afterwards.
- Keep the toy logs beside the runs. They hold no part of #363: no task, no Skill text, no brief.

## 6. Not covered

- That a loaded file is **followed**. That is what #363 measures.
- Whether the program lists `AGENTS.md` in its log. We found this documented only for `CLAUDE.md` and rule files.
- Other harnesses, and the grader's seat in Codex, which reads `AGENTS.md` by its own rules. **Its folder must therefore be empty of it, too.**

**Who runs it, and when:** the seat that will run #363, on the same machine, after the Impresario has cleared these 20 short sessions. They are model calls, even though they evaluate nothing.
