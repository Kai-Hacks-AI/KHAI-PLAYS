# TO PLAY Piece isolation pilot

**Result.** Both templates produced understandable standalone Pieces. The candidate made the shutoff handle's physical use explicit. In composition, both Plays made each Piece consequential and had a separate staging defect. This one-pair pilot supports keeping the candidate under review.

## The proposed authoring rule

A performer who receives the Piece file alone should be able to recognise it, handle or apply it, and understand what its use changes. Describe an essential fitting, setup, or counterpart in the Piece itself. A Persona can then bring a characteristic way of acting to that Piece, and a Place can supply the conditions under which they use it. The Plot puts their combined use under pressure.

The candidate uses Persona's taxonomy and ownership conventions. Place gives the starting moment and holder or location. Load Bearing explains what the Piece makes possible and what fails without it. Apparent supplies a performable detail. Yearbook traces the events that made people depend on it and marks restricted knowledge where relevant. These edits are bundled in the candidate.

[Candidate reference](fixtures/piece-candidate.md) · [Baseline reference](fixtures/piece-baseline.md) · [Commission](commission.md) · [Protocol](protocol.md)

## Stage 1. Piece alone

| Piece | Baseline A | Candidate B |
| --- | --- | --- |
| Shutoff handle | Form and Use 1/2. Reader inferred that the square socket fits a valve stem and had to supply the seating, direction and travel. | Form and Use 2/2. Reader could use the curled lip to seat the socket, then turn it a quarter turn in the given direction. The file also provides a bare-stage convention for the spindle. |
| Paper register | Form and Use 2/2. The keeper opens it and calls the name. The call consumes the turn. | Form and Use 2/2. The keeper finds a flat corner and displays the leaf to admit its household, then folds the corner after the wash. |

All four received 2/2 for Effect or Dependency, Starting State, and History. The reader judged all four understandable in isolation, including the baseline handle with its inferred operation. The candidate handle was the sole isolated file containing a private event. It identifies which performer knows it and when it can be disclosed. The baseline housed its private event in the Plot.

[Masked standalone reading](runs/01/isolated-reading.md) · [Reading key](runs/01/reading-key.json)

## Stage 2. Pieces in the Play

Both Plays let the reader trace a performer using each Piece in the opening Place. Removing the handle takes away control of the water supply. Removing the register takes away authority to admit a household. Both works scored 2/2 for each removal and for role knowledge.

- **A, A Turn at the Copper.** The opening state was clear. The emergency rehearsal may close the working supply, and the admission action gives no explicit way to reopen it. The reader recovered both endings by treating the rehearsal as simulated.
- **B, A Turn for the Bells.** Rehearsing with the supply off preserves the choice. The Company says the waiting household stays unseen and silent, while the Plot calls for the sound of the household wringing out a quilt. The reader could place the performers and Pieces and could not source that sound from the authored opening.

The candidate's clearest improvement was actionable handling in the standalone file. The complete Play still needs to carry cues and object state coherently from the opening through the decision.

[Baseline Play](runs/01/a/play.md) · [Candidate Play](runs/01/b/play.md) · [Masked composition reading](runs/01/composition-reading.md)

## Run boundaries

Four fresh, sequential processes used Codex CLI 0.179.0 with ephemeral threads, memories disabled, user config ignored, and read-only tool access. Every event log records one agent answer and zero tool calls. The standalone reader received only the masked Pieces. Its response was saved before the separate composition reader started. Both phases used the same CLI invocation settings. The model revision was unavailable in the recorded events. The processes shared the Windows host, so the trial demonstrates fresh conversation context and controlled prompt inputs.

One Play per arm is a pilot. The authoring variation spans two distinct adaptations from one brief, and the candidate bundles several edits. These readings were simulated with no live performers. The production reference on the target branch stays in use pending review.
