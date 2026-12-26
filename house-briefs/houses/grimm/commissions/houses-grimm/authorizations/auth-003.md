---
title: "Authorization of the sessions that read the Grimm House"
language: en
type: run-authorization
id: auth-003
guid: "a9794763-c615-5f4e-96b1-fb74086ab328"
commission: houses-grimm
unit: houses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: 58bc2e8c186b7fb3278eb8a53c31647f5045109a
start:
  way: "by hand, with the checklist chosen in #469"
  checklist: "https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100653800"
  receipt: manual-receipt.json
sessions:
  - id: R1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: "Claude Code 2.1.351"
    tools: []
    minutes: 30
    binds_to: W1
    inputs: []
  - id: R2
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: "Claude Code 2.1.351"
    tools: []
    minutes: 30
    binds_to: [W2, W1]
    inputs: []
reserve:
  reading: 1
ceiling: 3
stop_rules:
  - "The planned number of sessions is reached."
  - "A reader misses a planted error: no repeat, and nothing found counts as unknown."
  - "The file fails a question and no source supports a correction by hand: ask the Owner, no new writing session."
  - "Wrong model, tool list or program version, a tool call in a reading, a file read outside the folder, or use of the network: stop at once."
  - "A weak text is never a reason to run again."
cost_ceiling: null
---

# Authorization of the sessions that read the Grimm House

This authorization covers two sessions. They read the two finished Personas, one session for each. The second one also gets the first file, because it compares the two brothers without their names. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

Each session is new and starts in an empty folder, without tools, web, connectors, memory or sub-agents. The hash of each finished file is written into the results before its reading starts.

**The readers look for errors and for what the text says. They don't judge how it is written.** #370 tested them only with language of today. If a Persona is written in language of its time, an old form is no error, and "nothing found" says nothing about the old forms: that part stays unknown. Whether the text is alive on a stage is judged by a person, in the artistic reading of the acceptance.

If one of the programs or models can't be had, the sessions wait and the Owner is asked. No other model steps in.

It does not cover a new test of the readers, a second version of a Persona, a Play, a Performance or a Publication.

Not a content approval.
