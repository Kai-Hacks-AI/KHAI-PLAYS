---
title: "Authorization of the writing and reading sessions for the Grimm House"
language: en
type: run-authorization
id: auth-001
guid: "8ee9e891-1f5f-44b1-a79b-5d73718b8bfe"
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
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: "Claude Code 2.1.358"
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    inputs:
      - path: houses/grimm/commissions/houses-grimm/author-brief-jacob.md
        sha256: d39ca3ceb37bc3b9fd6cf5f678f0b311c8acf2b890bf9c5161ac293f7fba3de4
      - path: patterns/tongues/position/de.md
        sha256: null
      - path: patterns/tongues/position/da.md
        sha256: null
      - path: patterns/language/process/speaking/worn.md
        sha256: null
      - path: patterns/language/process/speaking/carried.md
        sha256: null
      - path: patterns/language/process/speaking/borrowed.md
        sha256: null
      - path: patterns/language/process/writing/polished.md
        sha256: null
      - path: patterns/language/process/writing/drafted.md
        sha256: null
      - path: patterns/language/process/writing/copied.md
        sha256: null
      - path: patterns/language/process/hearing/followed.md
        sha256: null
      - path: patterns/language/process/hearing/caught.md
        sha256: null
      - path: patterns/language/process/hearing/decoded.md
        sha256: null
      - path: patterns/language/process/reading/caught.md
        sha256: null
      - path: patterns/language/process/reading/followed.md
        sha256: null
      - path: patterns/language/process/reading/deciphered.md
        sha256: null
      - path: patterns/cultures/position/culture.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
  - id: W2
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: "Claude Code 2.1.358"
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    inputs:
      - path: houses/grimm/commissions/houses-grimm/author-brief-wilhelm.md
        sha256: 9b014b8d7ee1003fefd40109db0dd4bb85157872a1a859626b9fdd5611d2c54d
      - path: patterns/tongues/position/de.md
        sha256: null
      - path: patterns/tongues/position/da.md
        sha256: null
      - path: patterns/language/process/speaking/worn.md
        sha256: null
      - path: patterns/language/process/speaking/carried.md
        sha256: null
      - path: patterns/language/process/speaking/borrowed.md
        sha256: null
      - path: patterns/language/process/writing/polished.md
        sha256: null
      - path: patterns/language/process/writing/drafted.md
        sha256: null
      - path: patterns/language/process/writing/copied.md
        sha256: null
      - path: patterns/language/process/hearing/followed.md
        sha256: null
      - path: patterns/language/process/hearing/caught.md
        sha256: null
      - path: patterns/language/process/hearing/decoded.md
        sha256: null
      - path: patterns/language/process/reading/caught.md
        sha256: null
      - path: patterns/language/process/reading/followed.md
        sha256: null
      - path: patterns/language/process/reading/deciphered.md
        sha256: null
      - path: patterns/cultures/position/culture.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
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
  writing: 1
  reading: 1
ceiling: 6
stop_rules:
  - "The planned number of sessions is reached."
  - "A reader misses a planted error: no repeat, and nothing found counts as unknown."
  - "The file fails a question and no source supports a correction by hand: ask the Owner, no new writing session."
  - "Wrong model, tool list or program version, a tool call in a reading, a file read outside the folder, or use of the network: stop at once."
  - "A weak text is never a reason to run again."
cost_ceiling: null
---

# Authorization of the writing and reading sessions for the Grimm House

This authorization covers four sessions. Two write the Personas, one for each brother, and two read them. Two more are held back for technical failures, one for writing and one for reading. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the sessions on one machine. Every session is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. The two writing sessions know nothing of each other. The second reading also gets the first file, because it compares the two brothers without their names. The hash of each finished file is written into the results before its reading starts.

If one of the programs or models can't be had, the sessions wait and the Owner is asked. No other model steps in. If a brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a second version of a Persona, a new test of the readers, a Play, a Performance or a Publication.

Not a content approval.
