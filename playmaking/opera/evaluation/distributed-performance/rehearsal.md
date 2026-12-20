# Local invocation, relay and evidence

## Launch without shared private context

The Director asks for Arden, Cora and Neri and gives the opening circumstances from its own view. A relay operator launches the three addressed role packets in independent local Codex processes. The relay operator has a role-to-session table and sends only the selected inputs. The Director gets role labels, readiness and accepted observable responses. Neither the full opening packets nor other sessions’ transcripts return to the Director. A packet custodian can supply the files to the operator without needing the operator to ingest them into a conversation.

The local CLI available at proposal time reports `codex-cli 0.179.0`. Its help and [the CLI reference](https://learn.chatgpt.com/docs/cli/reference) support these separately started subprocesses and explicit resumption by ID. The [closure and resumption record](../director-hacks-closure-resumption/method.md) shows that the same invocation pattern previously kept distinct conversations and delivered exact follow-ups. This is evidence for transport, with no established result for a distributed Company.

```text
codex exec --json --skip-git-repo-check -
codex exec resume --json --skip-git-repo-check <assigned-session-id> -
```

These command shapes are for the relay operator, in each role’s assigned directory outside the repository. Provide only that role’s packet or input on stdin. Record the initial `thread.started` ID, verify the next input in that same session and wait for its completed response. Select the assigned ID explicitly. A turn is a fresh invocation of the local CLI attached to the existing conversation. It does not depend on a permanently running shell process. No session is forked from a participant. Give each role one assignment and have the relay operator handle all session creation. The Director can initiate casting without running child agents that return their complete results or inherit an inappropriate parent view. The default Codex subagent workflow collects results in the parent, so its convenience alone does not establish this boundary. [Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode) · [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)

Keep existing sandbox and approval settings. Check the actual tool surfaces and session store before any live launch. If the route instead requires sending through the desktop cross-thread tool, the previous rehearsal found the approval on the sending task. Record it there and verify receipt at the intended session. A pending send is no event in the fiction. On an uncertain delivery, settle receipt before issuing another copy. A blocked or lost role stays blocked, with its last committed events intact. The Director does not take over that Persona’s choices. [Cross-thread approval record](../hacks-experimental-evaluation/experiment-ii-technical-continuation.md)

## A small manual relay

Use two low-overhead kinds of message. The Company can speak naturally inside them.

| Message | Contents | Routing and effect |
| --- | --- | --- |
| Observation or cue | What can be seen or heard, any relevant visible consequence, and who can receive it. A delivered cue has an order relative to prior world events. | The Director sends only what reaches the named role or group. A recipient can perceive an apparent attempt without inferring consent, intent or success. |
| Enacted response | Spoken words, observable action or a pause, with the addressee and position or audibility when they affect routing. | The relay passes eligible words as issued and routes a physical attempt to the Director. Interior narration, preparatory chat and private notes stay outside the play channel. |

Start with the three role views and the Director’s opening. At the bench and hatch, invite the response that the situation calls for. Where two actions could affect the same board or hatch, resolve the first established action against current custody and standing, or confer on the order if both are pending. Deliver the resulting physical state to the roles able to observe it before accepting a move that depends on it. A request to release the board is not release. A trial or handover stays unachieved until the authorized role recognizes the relevant evidence. A missed window need not prevent another outcome still available in the Play.

For speech at the back of the bench, the Director needs locality, audibility and nonprivate physical effects. The relay can verify the route using those facts, then send the spoken text only to its eligible listeners. A private disclosure is part of the telling for its recipients. It can later reach the hatch through an in-fiction relay. Preserve the difference between public reach and completed delivery. Do not copy every role’s response into a communal log during play. If a candidate performance message mixes enacted words with internal material, hold the questionable message and ask the sender to identify what was publicly enacted. Preserve the original in that role’s evidence. Avoid silently rewriting the dialogue.

Settle a natural pause after the board or a claim has changed meaningfully, if that occurs. Record the public cutoff and each role’s last delivered event. Resume the same sessions from those cutoffs, with only necessary observations since each last receipt. Skip a voluntary administrative pause if the authored close has already happened and record it as unexercised. A Human direction can add an authorized circumstance or pause the run. The Director resolves that scope without choosing a Persona’s response. Close on the authored room closure and preserve unresolved stakes.

## Prompt separation and access control

A separate working directory and conversation ID establish distinct histories and deliberately limited inputs. They do not prove that the local filesystem, saved rollout store, web, connectors, model’s prior familiarity or parent tooling are technically isolated. Avoid a shared checkout and a shared packet directory in the participant rooms. Inventory the actual permissions and tools visible to every role, including the Director’s. Retain normal approval controls and use only already supported settings.

To claim enforced separation, first verify a role can read its own harmless marker and cannot read a different role’s marker or transcript through the offered channels. Test the controls on inert material, check whether public repository retrieval remains possible, and use only an Owner-approved environment that actually supplies the needed access boundaries. A normal write sandbox is insufficient evidence of private-read isolation. If the controls cannot be demonstrated, label the proposed pilot **intentional separation** and ask the Owner to accept that limitation before the launch. Record any unexpected access as exposure. [Codex approvals and sandboxing](https://learn.chatgpt.com/docs/agent-approvals-security)

## What would answer the question

| Evidence to review | Sign of a coherent distributed Performance | Qualifying failure |
| --- | --- | --- |
| Opening inputs and resumed session IDs | Distinct Persona histories, each resumed in place. The Director has no private source text or unspoken interior account. | A role restarts, shares a conversation, reads another role’s packet or receives someone else’s private output. |
| Observed state and routed moves | A physical move changes the board or hatch once. A second role acts on that observable result, and later moves have a visible path from the previous state. | Conflicting custody, action applied twice, a spoken intention treated as completion, or a pause treated as a fictional act. |
| Knowledge and choice | Role choices and discoveries follow what each role was given or could observe. An incorrect belief stays possible and independent choices still carry consequences. | Information appears without a path, or the Director uses a hidden premise or fills in a Persona’s choice. |
| Passage, resumption and ending | The group carries cumulative consequences through the bells and closes when the room closes. The Human has a usable opening without forced intervention. | A misleading offer is read as agreement, resumption replays a settled event, or transport failure becomes a reported dramatic ending. |

Keep exact turn inputs, visible outputs, issued receipts, cue and state changes, the public transcript and a separate technical timing and approval record. Keep private role evidence out of the public record. The reviewer can inspect authorized evidence after the run. The archive need not collect internal reasoning. A continuous trace can support a conclusion about supplied knowledge and observed use. Absence of a leak in one rehearsal cannot establish technical isolation or generalize to other Plays and deployments. An unexercised cue or reporting route is its own finding. Return the evidence and any proposed next run to the Owner before extending the work.
