---
title: "Authorization of the third session in the Generalprobe of Prindsessen paa Ærten: the reading"
language: en
type: run-authorization
id: auth-003
guid: "b706dadf-dfe7-486d-ac55-69e0bb35dd1b"
commission: plays-andersen-play
unit: plays/andersen-play
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "1910d532bcf5851d03b2dc46099bf1226f1ce509"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: P3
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
      - path: plays/andersen-play/commissions/plays-andersen-play/text-play-playing-1.md
        sha256: "550bc5ad146d922c7c8ea2e842ce02d3ed0c3229779e41187b6051156403cdd5"
      - path: plays/andersen-play/commissions/plays-andersen-play/text-play-playing-2.md
        sha256: "284787b387c854e23069ad0d092ba74e7d6392df0816f7b04271b8dcc3703650"
      - path: plays/andersen-play/commissions/plays-andersen-play/reading-play-reading.md
        sha256: "9dd4c1c65b4158f9479cbd99e3656d27378bcfe8984f710bf644382ab2c166b5"
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the session doesn't count."
  - A weak answer is never a reason to begin again.
cost_ceiling: null
---

# Authorization of the third session in the Generalprobe of Prindsessen paa Ærten: the reading

This authorization covers one session, the third of three in the round that `round-play-generalprobe.md` describes, and falls under the Owner's one yes to that round. A fresh Agent gets the Play with its thirteen texts, in Danish, then both playings as they were answered, headed *Første opførelse* and *Anden opførelse*, and the reading assignment, and answers its five questions. Nobody is cast by this, and the Play isn't accepted by it.

The session is new, with one message and one answer. It has no tool, web, connector or memory. It isn't told what anybody thinks of the Play, that it is about to open, or that another Play is played too.

The answer stays in its record.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts changes, this authorization no longer holds and a new one is needed.

It does not cover an Opening, a casting, a change of any text of the Play, or the round of the other Play.

Not a content approval.
