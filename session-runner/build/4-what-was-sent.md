# The runner judges what was sent (company/75)

**Two commits on the Rehearsal's tip `b63d0557`:** [`79bd283a`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/79bd283ab67225a10c45c005ab6ab2bd6e178409), and [`0613e1af`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/0613e1afadc82c3fae58b54c3e1256400be6ae4d) with the Owner's correction: the order of the lines counts too. The route is `workshop/opera/session-runner/what-was-sent` → `rehearsal/opera/session-runner`.

## What we found

**The account can reach the model, and the old check wouldn't have named it.** If the lent login has run out, Claude Code renews it at the start and learns whose it is. Then its log gets the note `credential_org`, and a paragraph with the account's email address goes out before our message, in the same request. We saw this with invented accounts in 2.1.351 and 2.1.358, against a stand-in. The program's note of our message, the record `user`, stays the same.

Whether it was so in the refused Grimm reading, only its room can say:

```
node session-runner/look-again.ts <runner>/scripts/session <room of auth-007>
```

[It](../look-again.ts) prints two lines, yes or no, and none of the text. It works for every kept session of Claude Code that has a `message.txt` and a `config` in its room.

## What is new

| | |
|---|---|
| **The request decides** | it is put together from the program's own records, and every hash is worked out again. Our message once, by itself, no tool, no field that we don't know |
| **What stands around the message is compared** | with a trial without an account, line for line and in the same order. `start` makes that trial itself, before anything is begun. If it fails, the reading isn't used up |
| **The program asks for nothing else** | `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`. In our trials no address went out any more, also when the login was renewed |
| **A login that runs out soon is refused** | before the reading begins. A dry run renews it |
| **`khai dry-run <program> <version> <model> <effort>`** | one neutral message through the real login. It shows what the login adds, covers addresses, and says whether a reading would count |

**With an own opening text nothing changes for the reader.** With the program's own words two paragraphs are there that a start with the account had left out: one on pasted text and one on private details.

## Afterwards

- **Claude Code readings need the new commit of the runner as `harness_commit`:** the repeated German one (`auth-009`, draft in `final-briefs/playhouse-openings/grimm`), both readings by the Critic and the Danish one with Claude Code. Readings with Codex can stay with the old one.
- **On Windows** please run `npm test`, `khai try claude-code 2.1.351` (17 points now) and `khai try claude-code 2.1.358`.
- **The start of the writing sessions has the same gap.** It isn't part of this commission. The same switch would close it there.

## For the repeated reading

1. The commit is merged into the Rehearsal of the runner. Its merge commit goes into the draft, in the place of `harness_commit: null`. Nothing else in it changes.
2. The Owner's yes names the draft: `auth-009`, SHA-256 `ffc28f9f0d0a2c53075729336cd178d1407e0d4b8b47b8480587c02f4026a6da`.
3. The Owner starts `khai dry-run claude-code 2.1.351 claude-sonnet-5-6 medium`. If it says that a reading would count, the reading can start.

*Words for a yes: "Owner yes to one repeated German reading of Schauspielhaus Grimm by claude-sonnet-5-6, as in the draft auth-009 of playhouses-grimm with SHA-256 ffc28f9f0d0a2c53075729336cd178d1407e0d4b8b47b8480587c02f4026a6da. harness_commit is filled in with the merged runner. Before it I start one dry run."*
