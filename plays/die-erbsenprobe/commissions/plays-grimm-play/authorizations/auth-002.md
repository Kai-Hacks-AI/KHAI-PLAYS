---
title: "Authorization of the second session in the Generalprobe of Die Erbsenprobe: the second playing"
language: en
type: run-authorization
id: auth-002
guid: "aee481b0-fd5d-4d56-bf22-4fbc8493d639"
commission: plays-grimm-play
unit: plays/grimm-play
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "8fa112916db3c4ff7cb2fd027d3474417a63a7a7"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: P2
    role: reading
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
      - path: plays/grimm-play/play.md
        sha256: "250ff2569b7eeaf7a866d30717046842fe77137fc050b3cd18d535b3f915b2e5"
      - path: plays/grimm-play/plot/vor-der-tuer.md
        sha256: "57247d8ff1e35fe764ac5b5f31b1b1bd177c2edde1781dc5ccb3db78667af3f7"
      - path: plays/grimm-play/plot/die-nacht.md
        sha256: "c40c83a71adc67e23cf62deee08f1286dd03bb4b7d33f987c3e1e9d2ed31b79a"
      - path: plays/grimm-play/plot/der-morgen.md
        sha256: "dfaef2f5718f4144fbc9470349d9542081a85fa7932c1b1cbd0a8a1512654cc9"
      - path: plays/grimm-play/persona/die-fremde.md
        sha256: "37891d9ca8e0c43cd1f3350faa0d2349ca40f3715ad0f4a539b343b0373c3f67"
      - path: plays/grimm-play/persona/prinz.md
        sha256: "3e5658dfc544293ce9841db52aa879f61dfbb1ff4d5db95406a9178cb3d8ba85"
      - path: plays/grimm-play/persona/koenigin.md
        sha256: "d10213fadd9e2ce6fced9370872465b40780e5fa0dd4cd215da8afb9014d83bf"
      - path: plays/grimm-play/persona/koenig.md
        sha256: "1e053bc5ec0349dfd4a6a18d8ca3a20c66b4a4cf1b93673612aa8f212e7ff934"
      - path: plays/grimm-play/place/saal-am-tor.md
        sha256: "714240590b722dccbdfc0340210499b84b608c7f522a7748fba759cd0447d8e7"
      - path: plays/grimm-play/place/turmkammer.md
        sha256: "5680fd716dc4acbaca81d8e77b1e0d9c34fecfe9d5be666feafc45cb0925005a"
      - path: plays/grimm-play/piece/bildnis.md
        sha256: "f0ca0c14b6112972a5b7a850bf2f885ec67efd6b3d0b9087640d5e64243a5c5d"
      - path: plays/grimm-play/piece/drei-erbsen.md
        sha256: "662a90dcf88d1e4fb1a995bea6b3c0e672280849cd9dd83d2b40bcaf0843e5d2"
      - path: plays/grimm-play/pitch/nasse-schuhe.md
        sha256: "ebee517a3a0e87e83cb7753ce454d1cf19ef9c7341e625f18a4ba7cb463b1139"
      - path: plays/grimm-play/commissions/plays-grimm-play/reading-play-playing.md
        sha256: "e9915e4e737e784a48b05f46d72335220ee945959d1cb6c903f3c24e64013b97"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the Generalprobe of Die Erbsenprobe: the second playing

This authorization covers one session, the second of three in the round that `round-play-generalprobe.md` describes, and falls under the Owner's one yes to that round. An Agent gets the Play itself, its three Plots in the order of its Arc, its four Personas given whole, its Places, its Pieces and its pitch, all in German, with the playing assignment, and plays the Play through once, all four parts. Nobody is cast by this, and the Play isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Play, that it is about to open, that it is played a first time as well, or that another Play is played too.

The answer is kept as it was given and laid down word for word as `text-play-playing-2.md`, for the reading, which gets an authorization of its own.

Before the round one dry run is started for its model. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the Play, or the round of the other Play.

Not a content approval.
