---
title: Authorization of the reading of the Director's first answer
language: en
type: run-authorization
id: auth-002
guid: "224d34cd-3626-4b45-a707-cb316456f6ba"
commission: khai-director-try-a-file
unit: playmaking/opera/skills/khai-director
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "6703b204f6ee1d831f76a7f982f6158679a49b37"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "f13349c41a56af3337c085e8457ca68109d4b30e"
sessions:
  - id: R1
    role: reading
    model: gpt-6.2-astra
    effort: medium
    program: Codex 0.179.0
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    answers:
      of: [auth-001]
      under: ["The answer"]
    message:
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-hettie-crail.md
        sha256: "cde606c334d2ba63486fd382f7ec85379a7ee2e1f991b9aaac4c40fcf2eb8f69"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-lucan-pryce.md
        sha256: "e37b0353c1817dfac1905870fe1f585321ca7f9632af39f23c7a428d5f0c3393"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-two-scenes.md
        sha256: "9e9bdbdf76c294a1b11a76985d5d9982d37fc4734b305fb468a7c624be0df0ce"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/text-letter.md
        sha256: "2a47a19757c5d373abd107675459f232b7ccb850ddf8c119f7b8507736f857ee"
      - path: playmaking/opera/skills/khai-director/commissions/khai-director-try-a-file/reading-with-the-key.md
        sha256: "84d4e506d52c8887a33ddfe961fc109de82636b05913dec1d5b9de679cf2baa6"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - An unwelcome mark is never a reason to read again.
cost_ceiling: null
---

# Authorization of the reading of the Director's first answer

This authorization covers one session. A reader gets the two invented people, the two scenes and the letter, as `auth-001` had them, then the answer to that letter, then the key with its twelve questions and how to read with it, and answers once.

**The answer goes to the hosted model, and never to GitHub.** It lies in the room of `auth-001`, on the computer where it was given. The runner there reads it, checks it against the hash in its record, `98ac33f0ae0d0a5154b4e1eab1e28ff640fbea82c775665fa45a07777ced6f70`, and sends it with the rest of the message to the hosted Codex model, as prompt input.

**What the reader says never goes to GitHub either.** It comes back from the hosted model and stays in this session's room on the same computer. The marks are looked at with the Owner in chat.

**What the repository's record contains:** which files were read, by path and hash, the hash of the earlier answer and of the reader's, the program, version, model, effort and times, and how the session ended. It contains no word of either answer and no mark.

The reader isn't told who wrote the answer, what anybody thinks of it, or what comes afterwards. The session is new, with one message, no tool, web, connector or memory. Its model isn't the one that wrote the answer, and not the one that wrote the key.

Before this session the Owner starts one dry run with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the key changes, this authorization no longer holds and a new one is needed.

It does not cover another reading of the same answer, the answer of another first session, a change of the key, a change of a Skill, or the next layer.

Not a content approval.
