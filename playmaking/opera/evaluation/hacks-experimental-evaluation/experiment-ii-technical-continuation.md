# Experiment II · Cross-thread continuation evidence

## Observed invocation and approval behaviour

The Performer and simulated Human agents used separate Codex threads. The source thread read the existing recipient's turn and attempted a `send_message_to_thread` invocation addressed to that exact Performer thread. All eight first invocations initially stopped with the sender reporting `waitingOnApproval`. Its target was still idle after the opening. The queued argument was visible in the sender's log, while the recipient had no delivery event. The active human-participant task held the approval, so authorizing the experiment in the coordination thread did not deliver the contribution.

The Owner opened the live Human participant tasks and approved the pending sends. Successful MCP tool events then appeared in the source logs. Each was followed by a recipient-side `codex_delegation` event identifying the source thread and containing the exact utterance. The original Performers used the next turn in their existing conversations. They did not receive another opening prompt. Two runs needed a further send. Those sends also have source and recipient records. Across the eight runs, all ten approved deliveries have an exact matching queued payload, and no proposed send remained outstanding at closeout.

The first requests and first receipt timestamps are recorded in each `run.json`. The logged first-delivery delays range from roughly seven to thirty-five minutes, covering time spent waiting for approval and delivery. These are elapsed harness times, not fictional pauses. The Performer continuation text and simulated participant reflections are preserved in each run.

## Owner action used

Open the **existing Human participant** task for the pending request on the original Codex daemon and approve that specific `send_message_to_thread` call to its paired Performer. The active task list and thread links support opening the live task. In the CLI, `codex agents` is the supported task browser. Re-entering the queued text would create a different message, so it was left to the existing call to resume. No approval policy was changed, no daemon restart was used, and no duplicate send was submitted by the coordinator.

## Evidence for later discussion

This experiment tested utterance transfer into one continuing Performer conversation per run. It shows a separate approval boundary between reading a session and mutating it by sending a turn. It also shows that preserving session continuity through that boundary is possible in the observed harness. Standard repository instructions, shared working directory and source-thread metadata were available. Separate threads establish distinct conversation histories rather than isolation of the available filesystem, capabilities or knowledge. This record supplies technical evidence for later discussion. It commissions neither Experiment V nor an orchestration change.
