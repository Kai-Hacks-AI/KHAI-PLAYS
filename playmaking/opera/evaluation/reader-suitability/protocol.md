# Protocol: reader suitability (#370)

| | |
|---|---|
| Items | commit `05af89b1cb76e42369be36b1add2ec66f8059f12` |
| Instructions | `instructions.md`, SHA-256 `1a7954c559510f597c454c46fb8a7844a424d952cdbad09d3ccf6b23e565f527` |
| Prompt | the instructions, then `reader/texts.json` from `make-pass.mjs` (`10da205`), nothing else |
| Reader 1 | `gpt-6.2-astra`, Codex CLI 0.179.0 `codex exec`, effort medium, sandbox read-only, network off, web search disabled |
| Reader 2 | `claude-sonnet-5-6`, Claude Code 2.1.351 `claude -p`, effort medium, `--tools ""`, `--strict-mcp-config`, no session persistence |
| Isolation | a new empty folder per session, no network, no tools; each folder was empty again afterwards |
| Passphrase posted | **not posted:** Scene Shop lost it across a session restart and released the committed plaintext instead, 2026-12-26T07:52Z ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088044781)); no decryption was performed |
| Plaintext hashes posted before the first session | 2026-12-25T22:26:41Z ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8077913092)) |
| Answer hashes posted before the release | 2026-12-25T22:45Z ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8078257368)) |
| Item review, before any score | 2026-12-26 ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088589765)) |

## Sessions, in the order they ran

All sessions ran between 2026-12-25T22:32:29Z (first start) and 22:44:19Z (last end). Start times other than the first were not recorded separately; the table gives each end time, taken from the answer file.

| Reader | Language | Pass | Seed | Ended (UTC) | Program version | Tool calls | Session log, SHA-256 | Remarks |
|---|---|---:|---|---|---|---:|---|---|
| Reader 1 | da | 1 | 370145 | 2026-12-25T22:33:19Z | Codex CLI 0.179.0 | 0 | `afd8bbac1502e7d6dbedf575d24209470e86afbedad3e33178142e0e5c7074ab` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 1 | da | 2 | 370145 | 2026-12-25T22:35:12Z | Codex CLI 0.179.0 | 0 | `9cb6618ec9a228e65906b8575fdc69510811e2a78644f50c5c0fe6c2f040c0a6` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 1 | de | 1 | 370145 | 2026-12-25T22:38:49Z | Codex CLI 0.179.0 | 0 | `14d6f1d8c1083316c7d64d9e31dbf45b2c1df6f9aac4a953899d735834421c30` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 1 | de | 2 | 370145 | 2026-12-25T22:39:38Z | Codex CLI 0.179.0 | 0 | `8e303b3a4c13f3625d338f49f131a98a7db89dfbaf6aec7029213b3d6b846d1d` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 1 | en | 1 | 370145 | 2026-12-25T22:40:23Z | Codex CLI 0.179.0 | 0 | `70b3f8e3724aaf6b796f2d91f4aaa82d77c7713652dd592d61c11764c1f7a0d1` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 1 | en | 2 | 370145 | 2026-12-25T22:41:09Z | Codex CLI 0.179.0 | 0 | `55b547b1eb6fe7b2596ca1e788a3970695bfa148526ce1043bd9e90ba178a3ae` | one agent message; configured MCP servers node_repl and cua_repl failed at startup, none called |
| Reader 2 | da | 1 | 370145 | 2026-12-25T22:41:47Z | Claude Code 2.1.351 | 0 | `b7f063b179a14f8dfc374b64116443940c64f2d593def91d83ba511bb9a26b8f` | one turn, tools disabled |
| Reader 2 | da | 2 | 370145 | 2026-12-25T22:42:18Z | Claude Code 2.1.351 | 0 | `4845965f2f4d2e53b245d4f1376661bcdb3139cde1d1f7b4a398c35f0cd3eebf` | one turn, tools disabled |
| Reader 2 | de | 1 | 370145 | 2026-12-25T22:42:48Z | Claude Code 2.1.351 | 0 | `30c246aef6f9fde16824cdaceafd9e632a5363d1d8d629a743c8a5cb548a896e` | one turn, tools disabled |
| Reader 2 | de | 2 | 370145 | 2026-12-25T22:43:19Z | Claude Code 2.1.351 | 0 | `00e973889f4d38bad3f69855988dbae3c32c988de9ca23b42484f72804eddf5d` | one turn, tools disabled |
| Reader 2 | en | 1 | 370145 | 2026-12-25T22:43:46Z | Claude Code 2.1.351 | 0 | `7e785f3dd198cb065e6289e11c2f42dd862fb587e513ab16bfa64198954869c5` | one turn, tools disabled |
| Reader 2 | en | 2 | 370145 | 2026-12-25T22:44:19Z | Claude Code 2.1.351 | 0 | `b70b864f14af824a7bb64bd6bc1c1fc3a27b2e6550bded17e04827783f67f183` | one turn, tools disabled |

The session log is the Codex event stream for Reader 1 and the `--output-format json` result for Reader 2. Both stay on the operator machine.

## Failed and replaced sessions

None.

## Hash check of the released files

The released plaintext was compared with the hashes posted before the first session. All six match.

| File | Posted by Scene Shop | Found |
|---|---|---|
| `key-da.json` | `7d97a379e7ccd36ccc17fc7dd0d3e8ccee2bc6142f5eeec782f95367298d574f` | same |
| `origin-da.json` | `fcfc54bceece669524952bff7273b1933355e8925a781f6720f68dbc3ac77fb5` | same |
| `key-de.json` | `cc88ba12370a801fde3ff1684ca97e40e8f3f5954e2c48816c1713d2f65d87b4` | same |
| `origin-de.json` | `913e98d294ab421ac60b60c2a9fe12d4819274cccf3fbce1b3f304e4fafafb67` | same |
| `key-en.json` | `004c2ded1bbe4fad5a56d4bf593d2943fb9fa44fd9f0954e6147fc0714941839` | same |
| `origin-en.json` | `40fd3ddd28fc55e2bee03c09e15b774d7c519b5b537b41cdc3773f0015596553` | same |

## Line endings of five answer files

Five answer files of Reader 2 (da pass 1 and 2, de pass 1 and 2, en pass 2) were hashed on 2026-12-25 from copies saved with CRLF line endings. Here they are kept with LF, as the reader returned them in its `--output-format json` result. With LF replaced by CRLF, each has the hash posted on 2026-12-25 ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8078257368)). No other byte differs. Found by Preview Panel in its review of the Casting ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088969379)).
