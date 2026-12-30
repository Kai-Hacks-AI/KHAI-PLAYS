# The four sessions of the Propsmaster, prepared

*company/120, for the Owner, through the Impresario. State of 30 December 2026, 12:45 Copenhagen. Nothing is raised or started. Not for anybody who takes part in a session, or for whoever reads the answers.*

**Bare can begin as soon as you want it.** Agent is drafted. Skill and Script can't be written yet, because they depend on what the first two show.

## For the Owner

**May the first session, Bare, take place?** The words of a yes:

> Yes to the Propsmaster's first session, Bare, by `claude-opus-5-6`, as in the draft `auth-001` of `khai-propsmaster-three-crafts` with SHA-256 `cedc6f7581725a32e26b6da8482b0d740c17ff64d52b723456ce3eb22d781e54`. It holds once the draft has been cast unchanged with my review. Before it I start one dry run.

**After it the work stops.** You see how many of the twelve questions it answered before you decide on the second.

## What a session gets

**[The stock](package/text-stock.md):** 25 invented files, two of them houses that don't exist. *Théâtre du Bac* speaks French and *Het Pakhuis* Dutch, so that nothing of our real houses is in it.

**[The letter](package/reading-letter.md):** four files on a table, a Director who needs two things, and one thing in the stock that stands wrong.

| Layer | Gets | Draft |
|---|---|---|
| **1. Bare** | the stock and the letter | `auth-001` |
| **2. Agent** | [the page of the Position](package/text-propsmaster.md), then the same | `auth-002`, SHA-256 `d47aca977c4a026c6dd92959f5dd6b6a82394d72a77b46ec5da901395f97395c`. It holds only when the first has been read |
| **3. Skill** | the changed Skill, then the same | after 1 and 2 |
| **4. Script** | the same, and what the scripts say about the stock | after 3. The scripts can be built before |

**The page is a first version you haven't accepted.** It is used as it stands, and the session doesn't accept it. If you would rather wait for its round of playing, only the second session waits.

## The key

**It is written, and it stays with us.** Its SHA-256 is `2e87b49f75be1110aed66ab1075d7cb106ba2b3743848c62e83f0229d7461d7d`, so that everybody can see later that it wasn't changed after an answer. It says for each question what counts as yes and what as no. "Partly" is no.

**Whoever reads the answer needs it.** The post is public, so we don't send it there. *Our proposal: it is laid open when the session is over, and before anybody has opened the answer.* That spoils nothing for the later sessions, because none of them has a tool or a way to the web.

## What this can't show

- **We make the stock, the key and later the Skill.** So the Skill could be written to fit the test, without our meaning to. What we can do against it: the Skill gets only what [the table of the plan](README.md#2-where-what-belongs) says already, and no sentence about lanterns or caps. A second stock by somebody else would be the real proof.
- **A session writes down what is to be done, and doesn't do it.**
- **One run for each layer** is a case and no rule.
- **No French or Dutch reader has seen the invented texts.** They are short, and only their meaning matters here.

## For the Impresario

Four steps, each one commit on top of the other, the last at `643a0d348f0febf73e9ad2b63845675b03a76544`:

| | Commit | Way |
|---|---|---|
| 1 | `c6cae07ecbf0f0ef1eddb5266f06c368e2d050ba` | the registration, `commission/khai-propsmaster-three-crafts` into `repertoire`. Then the Rehearsal `rehearsal/opera/khai-propsmaster-three-crafts` begins at that tip |
| 2 | `c463657171248b3ab4a3ca04b1f8ddb5a50d97cf` | a Casting: stock, letter, page |
| 3 | `d9a34b73f17b9b79997e20e913af48d33045b335` | a Casting: `auth-001`. **Its approval is the yes to Bare** |
| 4 | `643a0d348f0febf73e9ad2b63845675b03a76544` | a Casting: `auth-002`, only after Bare has been read |

```
khai-plays dry-run claude-code 2.1.358 claude-opus-5-6 medium
khai-plays session playmaking/opera/skills/khai-propsmaster auth-001 check
khai-plays session playmaking/opera/skills/khai-propsmaster auth-001 setup
khai-plays session playmaking/opera/skills/khai-propsmaster auth-001 start
```

The runner is the one of the Persona sessions, `9932639f`.

**Checked:** all four steps pass the delivery check. The whole way of the first session ran with the real program, version 2.1.358, against a stand-in on our computer: one message of 13,302 characters, no tool, and a record at the end. **Not checked:** Windows, and a real login. No model was asked.
