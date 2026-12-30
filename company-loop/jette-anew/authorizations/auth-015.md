---
title: Authorization of the session that cuts Jette to the bone
language: en
type: run-authorization
id: auth-015
guid: "<new>"
commission: playhouses-andersen
unit: playhouses/andersen
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "<the Casting with these files>"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "<the accepted runner that can rewrite>"
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    skill: khai-playwright
    makes:
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-short-1.md
        type: persona
        owner: playhouses/andersen/playhouse.md
        rewrites:
          path: playhouses/andersen/commissions/playhouses-andersen/text-jette-1.md
          sha256: "<of text-jette-1.md>"
      # <and one entry like the first for each further version that is there: text-jette-short-2.md from text-jette-2.md, text-jette-short-3.md from text-jette-3.md>
      - path: playhouses/andersen/commissions/playhouses-andersen/text-<name>.md
        type: <kind that the map names, at most four of these entries>
        owner: playhouses/andersen/playhouse.md
    message:
      path: playhouses/andersen/commissions/playhouses-andersen/writing-jette-2.md
      sha256: "82f7cb63ddfad0be368629088976b1deceebddaa4df6940acd135fef7445b796"
    inputs:
      - path: playhouses/andersen/commissions/playhouses-andersen/author-brief-jette-2.md
        sha256: "<of the finished brief>"
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: "f0555a751b949ed024071c2c721b7a07e0712d1fd4a80aa1ea500020a6d76d66"
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: "0a8ca81885504b1a8ce2d42c8f319960f6824499f5aa5bdb978452f2c4df9d54"
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: "77a5a9b6fe893e3d7433762519e3ed291341c5e455767b1e2506050ed7ff7f0d"
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: "f86bc4e3ad8e47c2d399cbb98e15af2b48ae2ab1b9cb5d02af8b71172b352494"
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: "51da0b465d101573bb13646b93fb95dc02e89f3d4b967a8a409a2391980d1a84"
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: "24dea05456e47ee65343e1d6881e9a2591b29edf84220e8fd28ce60ae9f3e4c6"
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: "4023f0eabad972072e9de04efa251bdd35885053ef882b46289a8ccf40f89557"
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: "45bf93d2db5eb8cd29eb19ce7a47f86c3cfba5f3a416e474225c13522f94b482"
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: "087f4e1483af058c0d058f6e422bc188ccf3ff243af52afa043507720bd7998e"
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: "83014affe5d014ba654c18ce9659668f89fc96d95bf86eb2c81bb6d760a5c590"
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: "2f845fecdfbf5f110b76764701bd6e95d92ce5779a04b4de233f1c19d11feca4"
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: "428f609b7ab9574f6757a50178dc436beea759b7b091d462951275d1b4def115"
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

# Authorization of the session that cuts Jette to the bone

It covers the third session of the round that `round-jette.md` describes, and falls under the one yes to that page.

A new author gets the brief with the map in it, the Playwright Skill and every version that is there, and writes one short page of her, and the few files that the map has named. Where there are several versions, a page from each is allowed and not asked for. What the author leaves out isn't missing. The long versions stay as they are.

The author doesn't know who wrote them or who drew the map. The session has done its work when one whole page of her is there. One more is held back for a technical failure only and needs the Owner's word.

It covers no acceptance of a text, no casting and no telling.

Not a content approval.
