---
title: "Authorization of the second session in the Generalprobe of Prindsessen paa Ærten: the second playing"
language: en
type: run-authorization
id: auth-002
guid: "2eeff727-cc3e-4efa-8d69-f7116639ee32"
commission: plays-andersen-play
unit: plays/andersen-play
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "5f9222899312cb9a1e6e31a6bcf67d033a958d64"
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
      - path: plays/andersen-play/play.md
        sha256: "0f9943881cd80b8e312419f0eaad0ebb8870c7aa7de4a339a60c3e0185ace54d"
      - path: plays/andersen-play/plot/porten.md
        sha256: "6c777d0144861927b2b46f2033e747c53e70b43a717892b1efb30e1baf5f1792"
      - path: plays/andersen-play/plot/sengen.md
        sha256: "9798cd88b6d4d2209a5f902a7ed1640addad99e1205f9b585f47b9b0f4d538bc"
      - path: plays/andersen-play/plot/morgenen.md
        sha256: "cb36f8d9e1690c196e9bcbf7aca8129318c330c5da2e5120f19da67a5358ec9d"
      - path: plays/andersen-play/persona/hun-fra-porten.md
        sha256: "c6149b20b96267962d42fb0c7c2139c773de14d8d8409fb2a9e8910aa6cdefd0"
      - path: plays/andersen-play/persona/prinsen.md
        sha256: "69f2f9e3b184e4126c17a6811c66f9dc454d5360fc51296e936f18e525300525"
      - path: plays/andersen-play/persona/gamle-dronning.md
        sha256: "0811ca2e52dc52e2ae5243e8bb6e9512a751cccc806f354d9525ac11f111e88c"
      - path: plays/andersen-play/persona/gamle-konge.md
        sha256: "f9ba110ea0af40f1efd7056c9cecc59e7b94dcfa7d2cd030a1b86900e3c5bddd"
      - path: plays/andersen-play/place/port.md
        sha256: "20011116c72388656fbba746ca297ee5b87befec97e9e2932aa8a8b64e10c2a5"
      - path: plays/andersen-play/place/stue.md
        sha256: "4b675ebafd371a30aa03ee7f8c30486cdf52e970bc7416e1bcb6a3209176a8c5"
      - path: plays/andersen-play/place/sovekammer.md
        sha256: "4d15118163b13463d6cc5c6288af1cc960db1ec1816f5a829bb477153a39ac03"
      - path: plays/andersen-play/piece/aerten.md
        sha256: "9b729efb817230c936218c5b35b45d343f6e41140f2425ddac57c823496c788d"
      - path: plays/andersen-play/piece/rejsebog.md
        sha256: "0cf613978e356a61b3903df0fc08cf4f4184dd6d6886c0fc96811e00073ace38"
      - path: plays/andersen-play/pitch/rigtig-historie.md
        sha256: "e97659b844517a8449b5648f3931c61c77d6a7bac3f08eaae6e94ee0f8835437"
      - path: plays/andersen-play/commissions/plays-andersen-play/reading-play-playing.md
        sha256: "e3783c466d05d5b3672de972da55777e2a9f64804e9f810a88aef545bf23aa7e"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the second session in the Generalprobe of Prindsessen paa Ærten: the second playing

This authorization covers one session, the second of three in the round that `round-play-generalprobe.md` describes, and falls under the Owner's one yes to that round. An Agent gets the Play itself, its three Plots in the order of its Arc, its four Personas given whole, its Places, its Pieces and its pitch, all in Danish, with the playing assignment, and plays the Play through once, all four parts. Nobody is cast by this, and the Play isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Play, that it is about to open, that it is played a first time as well, or that another Play is played too.

The answer is kept as it was given and laid down word for word as `text-play-playing-2.md`, for the reading, which gets an authorization of its own.

Before the round one dry run is started for its model. It never counts and isn't part of this authorization. If it says that a session wouldn't count, this one isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the Play, or the round of the other Play.

Not a content approval.
