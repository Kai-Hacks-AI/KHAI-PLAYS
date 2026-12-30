---
title: Authorization of the session that writes the Persona of Hans Christian Andersen
language: en
type: run-authorization
id: auth-011
guid: "2f6a1c0e-6d1b-4f0c-9a54-0c7e5b1d2a11"
commission: playhouses-andersen-personas
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "5439b2d6804338bc49f475b51e0a9c21688e7c06"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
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
    minutes: 120
    message:
      path: playhouses/andersen/commissions/playhouses-andersen-personas/writing-andersen.md
      sha256: "040fd6ffbef092cfe871faa9d46c53f38bb13f6b5abcc7bfe4903b33f7cd724e"
    inputs:
      - path: playhouses/andersen/commissions/playhouses-andersen-personas/author-brief-andersen.md
        sha256: "86e52375c24153e3b43ecea8718870e12f4f5ade8494f97b6bab5943a54c9c93"
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: "e0889fe405f1902cb89b5adb1d04c50c5f4563dfdabddffad65c80dcdd43d2c0"
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: "cc2245008e41239f1dc3645551e155bda62732355fdf13232db343644b4df22c"
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: "2eeef1416578515dce70c1661e977e1401cca2a973655c5ddb298cc8c3729533"
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: "98dbb20bab132b336f74932987a0b05f7106259e9c624d42424ae94e443081ca"
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: "51da0b465d101573bb13646b93fb95dc02e89f3d4b967a8a409a2391980d1a84"
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: "f8107c22fbcea199589ab6b971d151169c3f03142b14984bec76c7a073e7e5e8"
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: "ae3446f05703f863933b06245f951eba08646bfe1bdc5b6db1e17161c3e112b2"
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: "02dafdc5d24ea077c6f5985820f7d087db9c21a473906709471fbad7a16af5c4"
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: "dbc980866e9becdf4ac01d37310c8a7b019c939d47fc983c8121f12ecc896c62"
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: "0c0a6e153c737b0669b0d27e9621b6dc95041e937730bbc48df139d129deb80a"
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: "3c51475f127c840f562f7b193e9f4ea509646aac88cf6a155d845c5e50fbc0be"
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: "e4a43727bbee7f899467d5c23ac236dec883ecbbd041dba5dde6b95d75a4d0a5"
      - path: playmaking/opera/skills/khai-playwright/references/sourcebook.md
        sha256: "6de765109ce9d0bf215c4ba3e7524e4d82653699579ca3d4709938198ac1f91c"
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - A weak text is never a reason to run again.
cost_ceiling: null
---

# Authorization of the session that writes the Persona of Hans Christian Andersen

This authorization covers one session, which writes one Persona, Hans Christian Andersen, and a short text for the Sourcebook. It stands alone: no other Persona has to be written before or after. If the author finds that the question doesn't carry a person and says why, that is a result and no failure. One more is held back for a technical failure. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It knows nothing of any other session. It may get the output of the format checks back up to three times in the same conversation.

How the text is written is the author's choice. Nobody adds a word about style, and an invented voice, dialect or way of speaking is no reason to hand a text back.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a reading by a model, a second version, another Persona or any other text of the house, a casting, a loan, a Play, a Performance or a Publication. In particular it gives Hans Christian Andersen no Position.

Not a content approval.
