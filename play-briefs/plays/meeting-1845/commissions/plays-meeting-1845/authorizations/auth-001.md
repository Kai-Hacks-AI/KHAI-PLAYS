---
title: Authorization of the writing session for The Meeting
language: en
type: run-authorization
id: auth-001
guid: "991b863a-03b2-5963-b958-0e01618e8bf9"
commission: plays-meeting-1845
unit: plays/meeting-1845
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
start:
  way: "by hand, with the checklist chosen in #469"
  checklist: "https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100653800"
  receipt: manual-receipt.json
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools:
      - Read
      - Write
      - Edit
      - Skill
    minutes: 180
    inputs:
      - path: plays/meeting-1845/commissions/plays-meeting-1845/author-brief.md
        sha256: 194619008fbd3779c575e3577e1a26b1b40ef99834d9cfb8f928873b71efc56e
      - path: houses/grimm/personas/jacob-grimm.md
        sha256: null
      - path: houses/grimm/personas/wilhelm-grimm.md
        sha256: null
      - path: houses/andersen/personas/hans-christian-andersen.md
        sha256: null
      - path: the files under patterns/ that these Personas name
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
      - path: every file under playmaking/opera/skills/khai-playwright/references/
        sha256: null
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - The time is used up, or the output of the checks would have to go back a fourth time.
  - A weak text is never a reason to run again.
cost_ceiling: null
---

# Authorization of the writing session for The Meeting

This authorization covers one session, which writes the Play. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It may get the output of the format checks back up to three times in the same conversation. The checklist of #469 says how it is started, and its receipt has to pass before anyone uses the text.

**How the text is written is the author's choice.** Language of the time or of today, plain or rich: none of it is a reason to stop a session, to hand a text back or to run again. The program that checks the format gives its output back unchanged, and nobody adds a word about style.

The three borrowed Personas come in as their Houses wrote them. Their written form doesn't bind the Play, and nobody adapts them to it.

The Skill is given as `SKILL.md` and its folder `references/`, with one hash for each file, and without its tests and evaluations.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a session that reads the finished Play, a second version, a Performance or a Publication. Those need an authorization of their own.

Not a content approval.
