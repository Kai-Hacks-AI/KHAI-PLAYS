---
title: Authorization of the session that writes too much of Jette
language: en
type: run-authorization
id: auth-013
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
  harness_commit: "<the accepted runner that can play, rewrite and hand over a scene>"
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
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-1.md
        type: persona
        owner: playhouses/andersen/playhouse.md
        rewrites:
          path: playhouses/andersen/personas/henriette-wulff.md
          sha256: "e3a8ffd422d73655ef73938b04d3d8ba623f8293c9bf59c1ab5a29f2d363f9be"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-2.md
        type: persona
        owner: playhouses/andersen/playhouse.md
        rewrites:
          path: playhouses/andersen/personas/henriette-wulff.md
          sha256: "e3a8ffd422d73655ef73938b04d3d8ba623f8293c9bf59c1ab5a29f2d363f9be"
      - path: playhouses/andersen/commissions/playhouses-andersen/text-jette-3.md
        type: persona
        owner: playhouses/andersen/playhouse.md
        rewrites:
          path: playhouses/andersen/personas/henriette-wulff.md
          sha256: "e3a8ffd422d73655ef73938b04d3d8ba623f8293c9bf59c1ab5a29f2d363f9be"
    message:
      path: playhouses/andersen/commissions/playhouses-andersen/writing-jette-1.md
      sha256: "efb4438a1401e0626dc7c221d5630df160d37fa6502d2b4c82cc892b2006dd9d"
    inputs:
      - path: playhouses/andersen/commissions/playhouses-andersen/author-brief-jette-1.md
        sha256: "3b33310c12b69b3cf384b33225efebd90ea0cc5bfa2cbf1d18ca8624a80d0f21"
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

# Authorization of the session that writes too much of Jette

It covers the first session of the round that `round-jette.md` describes, and falls under the one yes to that page.

One author gets the brief, the Playwright Skill and Jette's page of today, and writes her anew, too long on purpose. The page of today is a file to begin from. It isn't changed. One complete version is enough, and up to three are welcome. The three entries above are what may be made and not what has to be made. The author isn't told that anybody will cut, compare or play anything beyond what the brief says: later somebody looks at what becomes a file of its own, and then her page gets short.

The session has done its work when one whole page of her is there. One more session is held back for a technical failure only and needs the Owner's word.

It covers no acceptance of a text, no casting and no telling.

Not a content approval.
