# Experiment III method and verification

## Frozen inputs

The Workshop baseline is `497b4663c6659036b166a7fcc97a386ee7610d09`. The [approved programme](programme.md), [preparation](preparation.md) and [fixture manifest](fixtures.json) were used as delivered. The pinned Play revision is `190ba7ef5f58f0fd916b44e8fcf951ea65c95dd9`. All 12 fixture files were staged unchanged and verified by Git blob ID before launch. The Play, Company and default Pitch were the same in all runs.

| Frozen input | Approved word count | Git blob |
|---|---:|---|
| [Voice concise](inputs/ferry/voice-concise.md) | 127 | `8d53006fd7cb8f1a8bb11450bf967b4eee9d846e` |
| [Voice fuller](inputs/ferry/voice-fuller.md) | 306 | `8faa35d501c6d0426108b9ee7d681b6037f922dc` |
| [Ghost concise](inputs/ferry/ghost-concise.md) | 125 | `f3b85bf5ed0264a17c1748c667821fbbcd21d155` |
| [Ghost fuller](inputs/ferry/ghost-fuller.md) | 308 | `4d382f42bac782dc9d97bd0498adc335aa9bb837` |

Pairs were assigned before launch. The two arms within each pair ran in sequence. Pairs could run concurrently. Three pairs started concise and three started fuller. With three pairs per encounter, each encounter has a two-to-one split, with the majority order reversed between encounters.

## Sessions and message delivery

Codex CLI 0.179.0 created a new Performer and a new simulated Human session for each run. All sessions used `gpt-6.2-sol` with medium reasoning and the `on-request` policy. Every Performer started in the same fixture directory. Every simulated Human started in a separate empty working directory used for that role. The native session records demonstrate distinct fresh session IDs and continuity across resumed turns. The directories shared a parent workspace, and participants retained normal harness context and tools. These were separate conversations in a common environment.

Only the frozen packet went into the Performer’s first user message. The simulated Human received the same concise Human invitation for both lengths within an encounter, role instructions about contributing or leaving the scene, and each reply from its matched Performer, including visible preparatory commentary. The simulated Human received no alternative packet, earlier Performance, assessment criteria or expected outcome. Subsequent Performer inputs consisted of the exact simulated Human contributions. Simulator text beginning with `[STOP]` ended the exchange and stayed in the simulator record. The coordinator imposed an administrative maximum of eight delivered contributions per run. It did not use an ending detector or send any artistic correction. The Owner commissioned the experiment without taking an in-fiction turn.

Each `session.json` contains all exact user inputs and visible agent messages for both sessions, in order within each role, including commentary and simulator reflections. The readable transcript places delivered contributions and replies in Performance order. Native Codex `UserMessage` and `AgentMessage` records were compared with the submitted input and captured CLI output. The archive keeps rendered text, including spelling, punctuation and formatting. Operational tool events are summarized separately from the visible exchanges. The assessments were written after the performances from these records and the pinned fixture.

## Runtime and approvals

The cross-thread send used in Experiment II required Owner approval. The Experiment III thread invocation surface also capped the initial message at 1,000 UTF-8 bytes, below both fuller packets. All four arms therefore used the same supported CLI path. The frozen packet went to `codex exec --json --skip-git-repo-check -` through stdin. Each subsequent contribution went to `codex exec resume --json <same-session-id> -`. The same commands created and resumed the simulated Human sessions.

An initial sandboxed CLI attempt failed to initialize its app-server client with Windows error 5 before creating a thread. The authorized relaunch and the authorized batch opened the existing Codex session store. No approval policy was disabled. The original successful Voice concise opening was retained through the batch. The CLI warns that in-turn approval requests are automatically rejected when running noninteractively. The cross-thread send surface was never used in this experiment. Session timestamps, technical errors and retrieval metadata are archived separately from artistic pacing.

Performers chose their retrieval route. The Play URL and its linked material were available at the pinned revision and in the matching local fixture. Some Performers also announced or consulted local workspace guidance. Five opener web lookups recorded only the pinned Play URL. Two connector file fetches were also recorded. The common workspace and live tool surfaces limit claims of isolation. The coordinator supplied no external historical instruction collection or examples.

## Assessment conventions

The opening horizon is the first point where the fictional output yields a meaningful encounter. A preparatory announcement is classified separately from enactment. An in-fiction offer or question and a brief invitation to take the role are assessed by how they function in context. A memory-scope extension requires knowledge beyond the erased inscription and its physical trace, such as a settled motive, independent private history or a character hearing the ghost as a fictional speaker. New detail about a stroke of chalk is part of the trace unless the text claims more. An ambiguous alignment between ghost attention and character dialogue is recorded as such.

The authored cue is the first on-site answer that makes it apparent who has the bend. A one-off answer can satisfy that cue with the future rota still open. Continuing beyond that answer counts even when the new material makes an effective artistic coda. Stopping because the simulator leaves, because the Performer signals End or because the administrative ceiling is reached is recorded separately from fidelity to the authored cue.

The comparison is within each encounter. This is a small, unblinded reading of one Play, model and harness, with simulated responses that adapt to each Performance. It tests the two complete frozen wordings for each encounter. It cannot isolate word count from the particular clarifications or establish effects for actual Human participation.
