# Preparation

This is everything Experiment IX needs before its first session. **No experimental session has been launched.** The coordinator starts a real session only with `--launch`, after the Owner authorises it: first the commission sessions, then, separately, the pipelines.

## What is frozen

[`digests.json`](digests.json) holds the SHA-256 of every frozen input. Every room is staged only from frozen bytes, and the coordinator refuses any file whose digest differs. Every launch first checks the whole freeze, and refuses unless `digests.json` is the committed file.

| Frozen | Where | How it is checked |
| --- | --- | --- |
| **Sources** | Experiment VII's `corpus/<source>/` (`source.md`, `source.json`, `promptbook.md`) for `i-g`, `wm` and `iv-d2`, `corpus/manifest.json` and `corpus/wm/manifest.json`, read in place | Each digest equals Experiment VII's own frozen digest. The Play is staged from the git blobs the manifests name. |
| **Classification** | [`classification/`](classification): one file per source | Each is Experiment VII's frozen entry alone. `i-g`'s is the file Experiment VIII issued. ([D3](decisions.md#d3-the-classification-issued-to-the-flyman)) |
| **Brief and permissions** | [`brief.md`](brief.md), [`permissions.json`](permissions.json) | Digested. The check confirms `permissions.json` records the Owner's decisions. ([D2](decisions.md#d2-the-permissions)) |
| **Reused messages** | Experiment VII's `publisher-commission`, `publisher-reading`, `publisher-decision`. Experiment VIII's `publisher-opening`, `editor-revision`, `reviewer-concerns`. Read in place. | Each equals its experiment's own freeze |
| **New messages and forms** | [`messages/`](messages): `editor-opening` (Experiment VIII's, with the setting as a parameter) and `reviewer-opening`. [`forms/fidelity.md`](forms/fidelity.md) (the proposal's revised form). [`forms/owner-reading.md`](forms/owner-reading.md) (Experiment VIII's, with "The Human's part"). | Digested |
| **Skills** | `khai-editor`, `khai-publisher` and the Flyman reference at `653a1a6` | Digested. The check also proves the change since `5f6fad5`, [below](#the-skill-change-is-the-approved-wording-alone). |
| **Verifier** | The Flyman's `package.json` and `scripts/command.ts`, `edition.ts`, `identity.ts` and `verify-edition.ts` at `653a1a6`, and the installed `@kaihacksai/kaal-shares` 0.0.1-rc.0 | Digested file by file. Each script and `package-lock.json` is byte for byte the one Experiment VIII ran (`6aa2402`). |
| **Comparison works** | Experiment VIII's `reading/i-g/C.md`, with its disclosed key and committed digest. Experiment VI's `runs/iv-d2/E2/revised/edition.md`. | Digested. The check proves from the key that C is Experiment VIII P1. |
| **Coordinator and its test** | [`execution/`](execution) | Digested, so the code that runs is the code reviewed |

**Not frozen before launch:** the commissions and `commissions.json`. They are produced in the commission phase, returned to the Owner, and committed before any pipeline ([D4](decisions.md#d4-the-rendering-setting)).

## The Skill change is the approved wording alone

The check rebuilds the three changed files from `5f6fad5` and the approved [proposal](../editorial-refinement/proposal.md#proposed-wording) at `653a1a6`, and compares them with `653a1a6` byte for byte:
- the proposal's five replacements, three in the Editor Skill and two in the Publisher Skill, each of whose current text must occur exactly once;
- its two additions to the Flyman reference: the sentence on `dramatic`, and the paragraph "What the Human-turn check guarantees, and what it does not".

Every other file of the three Skill paths is unchanged since `5f6fad5`, and their file lists are the same. The verifier is unchanged since Experiment VIII.

## The Editor can verify before delivery

[`preparation-probe.json`](preparation-probe.json) records `node execution/coordinator.ts probe`. With no model involved, for each source, the probe stages an Editor room exactly as a pipeline does, writes a stand-in delivery (the Raw Performance kept), and runs the opening message's command with the setting the proposal expects, inside the Codex sandbox an Editor session gets (`codex sandbox -P :workspace`).

| Result | `i-g` (`permitted`) | `iv-d2` (`permitted`) | `wm` (`not-permitted`) |
| --- | --- | --- | --- |
| Verifier in the sandboxed room | PASS, exit 0 | PASS, exit 0 | PASS, exit 0 |
| Binding to the room's files | `verified-final` | `verified-final` | `verified-final` |
| Binding to the frozen source and classification | `verified-final` | `verified-final` | `verified-final` |
| After one changed word | `unbound`, in `edition` | `unbound`, in `edition` | `unbound`, in `edition` |
| Staged files | Unchanged | Unchanged | Unchanged |

**For `wm`**, the stand-in also removes the Markdown presentation from every Human turn (the `>` and the asterisks), and it still passes: under `not-permitted`, presentation may change and wording may not. A second stand-in marks one Human turn (`m02`) `rendered`, and it fails as `FAIL-rendered-without-agreement`. So the verbatim default is mechanical for `wm`.

A write in the room is allowed, and a write beside the room is refused.

**Limits.**
- The probe runs the sandbox directly. A session's sandbox is set through `codex exec`'s `sandbox_mode`, which every turn reads back from the native record.
- The system temporary folder stays writable in this sandbox, so rooms and the Coordinator's verifier are kept out of it.
- Under `permitted`, the probe shows the setting reaches the verifier. It shows nothing about what a `rendered` passage contains, which is judged.

## Verification of the preparation

| Check | Result |
| --- | --- |
| `node execution/coordinator.ts check` | No problems: 13 Workshop files, 15 Experiment VII inputs, 3 Experiment VIII messages, 3 Skill files, 5 verifier files, 22 dependency files and 4 comparison files. The Skill change, the verifier's identity with Experiment VIII's, the classifications, the permissions and Experiment VIII's key check too. |
| `node execution/coordinator.ts probe` | Passed, as above |
| `node --test execution/test/coordinator.test.ts` | 20 pass, 0 fail, against the stub. No model session is launched. |
| Earlier evidence | Unchanged: nothing outside this Workshop is in the diff |

The test drives the coordinator end to end against [`stub-codex.mjs`](execution/test/stub-codex.mjs). It covers Experiment VIII's cases, adapted, and these new ones:
- a commission session per source: a read-only Publisher room with the source's brief and no commission, Editor material or classification; the `wm` Promptbook note; never relaunched; an interrupted one closed and never confirmed;
- each brief's Human part and permission, with no placeholder left;
- the Owner's confirmation: a valid setting only, once per source, and no pipeline until it is committed;
- the confirmed setting in the Editor's command, in the self-verification binding and in the independent verification;
- `wm` under `not-permitted`: a kept delivery passes, and a rendered Human turn fails as `FAIL-rendered-without-agreement`;
- `iv-d2` under `permitted`: a rendered Human turn passes, and `human-part.json` records its quoted speech and treatments;
- the six reading copies in three sets, with the comparisons byte for byte, and no arm named in the index;
- one Reviewer for all four works, each in its source's folder, with every source staged, fidelity and the unquoted speech asked first, then the histories.

## To launch, after authorisation

```sh
node execution/coordinator.ts check                         # before any record exists
node execution/coordinator.ts commission i-g --launch       # gate 4: after the Owner authorises the commission sessions
node execution/coordinator.ts commission iv-d2 --launch
node execution/coordinator.ts commission wm --launch
node execution/coordinator.ts close-commission <source>     # only for a commission session that was interrupted
# The commissions return to the Owner. For each source the Owner accepts, at the Owner's instruction:
node execution/coordinator.ts confirm <source> <permitted|not-permitted>
# Commit commissions.json. Gate 5: after the Owner authorises the pipelines:
node execution/coordinator.ts gate                          # once records exist: checks the committed freeze as a launch does
node execution/coordinator.ts pipeline i-g P1 --launch      # then i-g P2, iv-d2 P1, wm P1
node execution/coordinator.ts close <source> <P>            # only for a pipeline that was interrupted
node execution/coordinator.ts reading                       # then commit reading/, with reading-key.sha256, before the Owner reads
node execution/coordinator.ts disclose                      # after the Owner's notes are committed in reading/owner-notes.md
node execution/coordinator.ts reviewer --launch
node execution/coordinator.ts close-review                  # only for a Reviewer session that was interrupted
```

The reading key is held at `~/.khai-experiment-ix/secrets/reading-key.json` until disclosure.
