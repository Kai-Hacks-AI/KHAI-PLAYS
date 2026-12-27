---
title: "Authorization of the session that writes the Andersen lens"
language: en
type: run-authorization
id: auth-001
guid: "ef4feff9-815b-5818-aa9f-e1ca1ef10b24"
commission: patterns-andersen
unit: patterns/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: 04d0d9e374b923f170292e37b046d480ea9b9ea6
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
start:
  way: "by hand, with the checklist chosen in #469"
  checklist: "https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8107608559"
  receipt: manual-receipt.json
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: "Claude Code 2.1.358"
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    inputs:
      - path: patterns/andersen/commissions/patterns-andersen/author-brief.md
        sha256: 67fb8967e15ef39ca7276e683c354fca66ca8330515420c03ef81ea3ea346bdd
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: b6e45f30ca3e5395d27cea8ffa1142442bba36fb5e6a64442bf96825cfeff592
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: 4dde29d8baedb42828c7f406eee52489192035a766d661d11f36b3dde2ffc075
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: 5e882bbc69cbcadf2d76182c8eaf031fd42955dcda0c94f797420fd96a665c33
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: 0df7fc69efc844078d072d5e958ee4f76708507744b9865d9c2d44632b74e82c
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: 51da0b465d101573bb13646b93fb95dc02e89f3d4b967a8a409a2391980d1a84
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: 4fff7182e49d3e968b1eaadb4dcd2811429b804659ecdf19fb51e0dafc557aeb
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: dbddf5ecdce8c235cd43eee8beb15456cd9ed9226fe8295bcbf53b2b3a170d48
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: a81cee4bab2634effdb2a890c64a0cc65a7c25f577cd0319853edba4985feefc
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: c5364a24c8b3d4f92cc38ceb5f895e460ffef134d364c4a3801e181c0bc364bc
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: 4cc940879c9a6d19cb39a37c1130075bd302e84333d23e4365955555eeda04fe
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: 191d4df99b1f718874c5ca7fac0a65e8c809295ca6f4efcf6ed19c4f1606bcaa
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: 4686c21b496f34315bd060751a54fde56293e5c1988cf72a9b185fe51e5c3e25
      - path: playmaking/opera/skills/khai-playwright/references/sourcebook.md
        sha256: 6de765109ce9d0bf215c4ba3e7524e4d82653699579ca3d4709938198ac1f91c
    first_message:
      path: lens-evaluation/messages/write-andersen.txt
      sha256: 44bb05fffb5bdf5bb979223cd4c78e9b64a478897ed91753c9802f1ddd659f31
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - "The session has ended."
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - "The author reports that something is missing: stop and ask the Owner."
  - "The time is used up, or the output of the checks would have to go back a fourth time."
  - "A weak text is never a reason to run again."
cost_ceiling: null
---

# Authorization of the session that writes the Andersen lens

This authorization covers one session, which writes the five files of the Pattern. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

It takes effect only when the conditions named in its pull request are met: the inputs of the test are frozen, the start by hand was tried once without a model, and the Danish reader texts are checked. The Impresario records this on #473 before the session starts.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It gets the author's brief and the Playwright Skill and nothing else, and nobody tells it what happens to the Pattern afterwards. It may get the output of the acceptance commands back up to three times in the same conversation. The checklist of #469 says how it is started, and its receipt has to pass before anyone uses the text.

**How the text is written is the author's choice.** The output of the commands goes back unchanged, and nobody adds a word about style.

The Skill is given as `SKILL.md` and its folder `references/`, with one hash for each file, and without its tests and evaluations.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It covers no other session, no second version, no Performance and no Publication.

Not a content approval.
