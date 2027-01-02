---
title: "Authorization of the second Danish reading of Prindsessen paa Ærten"
language: en
type: run-authorization
id: auth-005
guid: "93c3d7f3-c6c4-489b-a302-203b83bf600c"
commission: plays-andersen-play
unit: plays/andersen-play
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "29dc5c4df6f978d1f2abcd6ac04c0f72d2718ed8"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: D2
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.351
    tools: []
    minutes: 30
    instructions: null
    layout: passages
    message:
      - path: plays/andersen-play/commissions/plays-andersen-play/reading-danish.md
        sha256: "933492f689d5696623a65ee139b602eea3deedb73ebaea73cc944d40b5585bd5"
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
reserve:
  reading: 0
ceiling: 1
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file that isn't listed here, or a tool that is used: the reading doesn't count."
  - A weak or unwelcome answer is never a reason to read again.
cost_ceiling: null
---

# Authorization of the second Danish reading of Prindsessen paa Ærten

This authorization covers one session, the second of the two readings of the Play's Danish that its acceptance asks for under *The Danish itself* (company/304). The runner holds one session to an authorization, so the two readings have one authorization each, and both come before the Owner in one request.

A reader looks for errors in the Danish of the fourteen texts of the Play, at the commit named above, as they stand in its Rehearsal and were played and judged. It is one of the two readers whose Danish was tested, with the model, effort and instructions of that test, and it gets the question of the house's readings. Only the number of texts in its first line is different.

The texts arrive in 101 numbered passages that don't follow each other. The reader isn't told that they belong together, whose they are or what they are for. It gets no brief, checklist, acceptance, Sourcebook, earlier reading or authorization, and nothing of the other reader, the playings or the Critic. The session is new, without a tool, web, connector or memory.

The reader changes nothing and accepts nothing. After both readings, a seat that didn't write the Danish checks every mark by hand, against a dictionary or a grammar and against what the texts say about their spelling, and the record names each mark and what became of it. What happens to a mark was decided before anybody read:

1. A mark that doesn't hold is written down with the reason.
2. A small slip, or a matter of taste, is written down and goes into the next state of the Play. The text that was played and judged stays as it is.
3. A real mistake that a Danish visitor would stumble over goes before the Owner with the two ways there are: open with the mistake named, or mend it and repeat what depends on the text.

Neither reader has been shown to be a dependable finder of errors in Danish, and no reader who grew up with Danish has read the Play. The record says both.

The runner judges by what was sent to the model, and it keeps the program from asking for anything else with the account. By that, two paragraphs of the program's own words may stand before the message that a start with the account leaves out: one on pasted text and one on private details. Neither is about language.

Before this session one dry run is started with the same program, model and effort. It never counts and isn't part of this authorization. If it says that a reading wouldn't count, this session isn't started.

Nothing is held in reserve. If the session fails, or another model answers, that is written down and the Owner is asked. If one of the texts or the question changes, this authorization no longer holds and a new one is needed.

It does not cover the other Danish reading (`auth-004`), a reading of changed texts, the Closing or the Opening.

Not a content approval.
