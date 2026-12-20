# Preparation

This is everything Experiment VIII needs before its first session. **No experimental session has been launched.** The coordinator starts a real session only with `--launch`, after the Owner authorises the experiment.

## What is frozen

[`digests.json`](digests.json) holds the SHA-256 of every frozen input. Every room is staged only from frozen bytes, and the coordinator refuses any file whose digest differs. Every launch first checks the whole freeze, and refuses unless `digests.json` is the committed file.

| Frozen | Where | How it is checked |
| --- | --- | --- |
| **Source** | Experiment VII's `corpus/i-g/` (`source.md`, `source.json`, `promptbook.md`) and `corpus/manifest.json`, read in place | Each digest equals Experiment VII's own frozen digest. The Play is staged from the git blobs the manifest names. |
| **Brief, agreements, classification** | Experiment VII's `brief.md`, `agreements.json` and `human-turns.json`, read in place | Equal to Experiment VII's freeze |
| **Commission** | Experiment VII's [`runs/i-g/P1/commission.md`](../artistic-transformation-experiment-vii/runs/i-g/P1/commission.md) ([D1](decisions.md#d1-the-commission)) | Digested. It names the frozen Raw Performance's digest. |
| **Issued classification** | [`commission/human-turns.json`](commission/human-turns.json) | Exactly Experiment VII's `i-g` entry, alone |
| **Reused messages and form** | Experiment VII's `publisher-reading.md`, `publisher-decision.md`, `reviewer-opening.md` and `forms/fidelity.md` | Equal to Experiment VII's freeze |
| **New messages and form** | [`messages/`](messages): `publisher-opening`, `editor-opening`, `editor-revision`, `reviewer-concerns`. [`forms/owner-reading.md`](forms/owner-reading.md). | Digested |
| **Skills** | `khai-editor`, `khai-publisher` and the Flyman reference at `6aa2402` | Digested. The check also proves the Skill change since Experiment VII (`8695f8d`): the Editor Skill differs by the E4 sentence alone, and the Publisher Skill not at all. |
| **Verifier** | The Flyman's `package.json` and `scripts/command.ts`, `edition.ts`, `identity.ts` and `verify-edition.ts` at `6aa2402`, and the installed `@kaihacksai/kaal-shares` 0.0.1-rc.0, the version its lock records | Digested file by file. The Editor's copy and the Coordinator's copy are both staged from these bytes. The Coordinator verifies its own copy again before and after every run. |
| **Baseline** | Experiment VI's `runs/i-g/E2/revised/edition.md` | Digested, and verified again when the reading copies are written |
| **Coordinator and its test** | [`execution/`](execution) | Digested, so the code that runs is the code reviewed |

The Editor runs its verifier with the same bytes and the same inputs the Coordinator uses, so a result's identity can be compared exactly:
- `source/source.json` is Experiment VII's frozen `i-g` source;
- `commission/human-turns.json` is the issued classification;
- `--human-rendering permitted` is the agreement.

## The Editor can verify before delivery

[`preparation-probe.json`](preparation-probe.json) records `node execution/coordinator.ts probe`. With no model involved, the probe:
1. stages an Editor room exactly as a pipeline does;
2. writes a stand-in delivery, the Raw Performance kept verbatim;
3. runs the opening message's command inside the Codex sandbox an Editor session gets (`codex sandbox -P :workspace`, the profile of `sandbox_mode = "workspace-write"`).

| Result | |
| --- | --- |
| Verifier | Runs in the sandboxed room: PASS, exit 0 |
| Binding to the room's files | `verified-final` |
| Binding to the frozen source and classification, as the Coordinator computes it | `verified-final` |
| After one changed word in the work | `unbound`, differing in `edition` |
| A write in the room | Allowed |
| A write beside the room | Refused |
| Staged files | Unchanged |

**Limits.**
- The probe runs the sandbox directly. A session's sandbox is set through `codex exec`'s `sandbox_mode`, which every turn reads back from the native record, so a mismatch stops the pipeline rather than passing unseen.
- The system temporary folder stays writable in this sandbox, so rooms and the Coordinator's verifier are kept out of it ([D5](decisions.md#d5-the-editors-sandbox)).

## Verification of the preparation

| Check | Result |
| --- | --- |
| `node execution/coordinator.ts check` | No problems: 12 Experiment VII inputs, 3 Skill files, 5 verifier files, 22 dependency files and the baseline. The Skill facts and the issued classification check too. |
| `node execution/coordinator.ts probe` | Passed, as above |
| `node --test execution/test/coordinator.test.ts` | 15 pass, 0 fail, against the stub. No model session is launched. |
| Earlier evidence | Unchanged: nothing outside this Workshop is in the diff |

The test drives the coordinator end to end against [`stub-codex.mjs`](execution/test/stub-codex.mjs). Its Editor writes its record from the reference's own captured template and runs the staged verifier in its room. The test covers:
- a delivery verified on its exact files, round after round: `verified-final`, PASS;
- a change after the Editor's PASS: `unbound`, differing in `edition`;
- no run: `not-run`;
- a contract failure: `not-verified-final`, category `contract`, with the record-shape diagnostic;
- a verifier changed in the Editor's room: reported, and its PASS unbound, while the Coordinator's own copy verifies;
- a work given only in the answer: no delivery;
- a session failure, a wrong sandbox and a wrong model, each of which stops its pipeline;
- the pinned settings and sandbox on new and resumed turns, read back from the native record;
- room contents by role;
- the Publisher's opening, then the work before its record;
- a concurrent launch, an interrupted pipeline, never relaunched and closed with its last delivery;
- the reading copies with the baseline, the key's nonce and digest, a key never regenerated, and a replaced key refused;
- disclosure only after the notes;
- the Reviewer rating fidelity before it is given the history, then classifying the concerns;
- an interrupted Reviewer.

## To launch, after authorisation

```sh
node execution/coordinator.ts check
node execution/coordinator.ts pipeline i-g P1 --launch    # then P2; each checks the committed freeze first
node execution/coordinator.ts close i-g <P1|P2>            # only for a pipeline that was interrupted
node execution/coordinator.ts reading                      # then commit reading/, with reading-key.sha256, before the Owner reads
node execution/coordinator.ts disclose                     # after the Owner's notes are committed in reading/owner-notes.md
node execution/coordinator.ts reviewer i-g --launch
node execution/coordinator.ts close-review i-g             # only for a Reviewer session that was interrupted
```

The reading key is held at `~/.khai-experiment-viii/secrets/reading-key.json` until disclosure.
