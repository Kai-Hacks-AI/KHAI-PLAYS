# Decisions

All six decisions are taken. The Owner decided D1 and D2 in the preparation session on 2026-12-20. D3 and D4 carry Experiment VII's decisions forward for `i-g`. D5 and D6 were proposed with this preparation and accepted in the Owner's review of #124, with two qualifications quoted [below](#the-owners-review-of-d5-and-d6).

## D1. The commission

**Decided: Experiment VII's `i-g` P1 commission is reused, byte for byte, for both pipelines.**

The handover asks for identical commissions. A Publisher-written commission already exists for exactly this source, brief and Publisher Skill:
- the commission [`runs/i-g/P1/commission.md`](../artistic-transformation-experiment-vii/runs/i-g/P1/commission.md), SHA-256 `0380b25b…c8a6`;
- it is reviewable before launch;
- the Publisher Skill is unchanged since Experiment VII, and the brief, source and rendering agreement are the same frozen files.

The check confirms that:
- the commission names the frozen Raw Performance's digest;
- its Human-turn classification matches the frozen one.

Each pipeline still has its own fresh Publisher session. That session receives the commission as issued under its imprint, and holds the Editor and itself to it.

**For the Owner's attention.** The commission was written against the Flyman reference before the contract correction. It asks the Editor to "identify source spans by message ID and quote them exactly". `quote` was one of the unsanctioned keys Experiment VII's Editors wrote ([findings](../artistic-transformation-experiment-vii/findings.md)). The corrected reference states the schema, and the Editor can now verify. Whether the wording still misleads is part of what the experiment observes. The commission is not edited, because editing it would make it no longer the Publisher's. The Owner's review of #124 confirmed this: "Keep the original commission unchanged. Whether its wording still causes confusion despite the corrected contract is a useful experimental finding."

| Question put to the Owner | The Owner's answer |
| --- | --- |
| "Experiment VIII has two i-g pipelines on 'identical commissions'. In Experiment VII, each pipeline's Publisher wrote its own commission. How should one commission be shared by both pipelines? (In every option, each pipeline still gets its own fresh Publisher session for reading and decisions.)" | "Reuse VII i-g P1 (Recommended)" |

The options declined were "One new commission session" and "Per-pipeline commissions".

## D2. The blind reading set

**Decided: the last work of P1 and of P2, and Experiment VI's `i-g` E2-final edition,** under random labels. Experiment VII's `i-g` works are not read.

| Question put to the Owner | The Owner's answer |
| --- | --- |
| "What should your blind reading include for i-g?" | "P1, P2 + VI baseline (Recommended)" |

The option declined was "P1 and P2 only".

## D3. The Human's rendering agreement

**Carried forward from Experiment VII's [D3](../artistic-transformation-experiment-vii/decisions.md#d3-the-humans-rendering-agreement):** the Owner was the Human in `i-g` and agrees that their enacted narration may be rendered. Their spoken words stay verbatim.
- The brief states the agreement from the same frozen [`agreements.json`](../artistic-transformation-experiment-vii/agreements.json).
- The Editor's command and the Coordinator's verification both use `--human-rendering permitted`.

## D4. Revision limits and escalation

**Carried forward from Experiment VII's [D5](../artistic-transformation-experiment-vii/decisions.md#d5-revision-limits-and-escalation):** up to two returns, as the commission also states. Escalation goes to the Owner as the Human. It stops the pipeline and is answered only after the blind reading.

## D5. The Editor's sandbox

**Decided: the Editor's session may write in its own room.** To verify the exact files it delivers, the Editor must write them. Experiment VII's sessions ran read-only, which made that impossible.

| Role | Sandbox |
| --- | --- |
| Editor | `workspace-write`: the room is writable, and the network stays restricted |
| Publisher, Reviewer | `read-only`, as in Experiment VII |

The setting is pinned on every new and resumed turn. It is read back from each turn's native record, and any deviation stops the pipeline.

**What the probe established**, with no model involved ([preparation-probe.json](preparation-probe.json)):
- In the writing sandbox, the opening message's command runs the staged verifier, and its result binds to the exact files.
- A folder beside the room is not writable.
- The system temporary folder stays writable in this sandbox whatever the configuration says. So every room and the Coordinator's own verifier lie outside it, in `~/.khai-experiment-viii/`.

**What the sandbox does not prevent.** The Editor can change files staged in its own room, including the verifier. Each such change is reported after every turn. A changed verifier yields a different identity, so a PASS it produces binds to nothing. Reading is not confined, as in Experiment VII. On a shared host, separate rooms separate the sessions' contexts. They do not enforce isolation. Commands that name paths outside the room are recorded, without judgement, for the results.

## D6. Delivery as files

**Decided: the delivery is the Editor's three files in `delivery/`**, taken whole, byte for byte: `work.md`, `edition-record.json` and `editorial-note.md`.
- Nothing is extracted from the answer, so no fence is unwrapped and no whitespace is trimmed.
- The files are those the Editor verified, so the binding needs no extraction boundary beyond the whole file.
- A missing file is no delivery. As in Experiment VII, that fails the pipeline and is never repaired.

## The Owner's review of D5 and D6

The Owner's review of #124 accepted both proposals and added two qualifications. The review was given in the preparation session on 2026-12-20, and is quoted verbatim:

> - **D5:** The Editor must be able to write its own Work. The Publisher and Reviewer remain read-only.
> - **D6:** Delivering complete files is cleaner and more deterministic than extracting them from conversational responses.
>
> Two qualifications:
>
> - The Flyman verifies the Work and edition record, not the literary quality or content of the editorial note.
> - The shared-host arrangement provides separation of contexts, not enforced isolation.

**How each qualification is carried:**
- The Flyman's verification and its binding name the work and the record only. The editorial note is delivered and digested as a file, and never verified.
- The protocol states the host limit wherever it describes rooms.
