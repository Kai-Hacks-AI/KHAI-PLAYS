# The four sessions of the Propsmaster, prepared

*company/120, for the Owner, through the Impresario. State of 30 December 2026, 18:47 Copenhagen. Nothing is raised or started. Not for anybody who takes part in a session, or for whoever reads the answers.*

**The Propsmaster's Skill now has a standing Rehearsal,** and Bare is built for it: `rehearsal/opera/khai-propsmaster`, set up at `7d866afc`, commit `0ae8f259fa6809879818fe54d87bd6a1e16b81f2`. It holds the stock, the letter and `auth-001`. The page of the Position isn't in it any more, because Bare doesn't get it and it has changed in its round since. What stands below about the older registration is replaced by this.

**Bare can begin as soon as you want it.** Agent is drafted. Skill and Script can't be written yet, because they depend on what the first two show.

## For the Owner

**May the first session, Bare, take place?** The words of a yes:

> Yes to the Propsmaster's first session, Bare, by `claude-opus-5-6`, as in the draft `auth-001` of `khai-propsmaster` with SHA-256 `3a70948f41beeedf9803007a3cb9a3414e9e83f71b461389d8c5268b408505f1`. It holds once the draft has been cast unchanged with my review. Before it I start one dry run.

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

**Whoever reads the answer needs it.** So it is laid open when the session is over, and before anybody has opened the answer. That spoils nothing for the later sessions, because none of them has a tool or a way to the web.

## What this can't show

- **What another house, another letter or another model would show.** Against the Skill being written to fit the test there is the second letter, below.
- **A session writes down what is to be done, and doesn't do it.**
- **One run for each layer** is a case and no rule.
- **No French or Dutch reader has seen the invented texts.** They are short, and only their meaning matters here.

## The second letter, held back

**We write the key and later the Skill.** Without meaning to, we could teach the Skill the twelve questions. So there is a second test that we don't know:

1. **Somebody else makes it:** a second invented stock, a letter that asks for the same three things, twelve questions and a key. *We suggest Scene Shop.* They get [the table of what belongs where](README.md#2-where-what-belongs) and nothing of our stock, letter or key.
2. **Until the Skill is fixed, only the fingerprints are known.** Files that are cast are public. So the second stock is cast only after the changed Skill lies in a commit that nobody touches any more.
3. **Then two sessions:** the second letter Bare, and the second letter with the Skill. Without Bare nobody could say whether the second letter was simply easier.
4. **If the Skill helps with our letter and not with theirs, it has learned the test.** Then it goes back, and the second letter is used up.

**That makes two sessions more than planned,** each with its own yes. Scene Shop begins only when you commission it. We won't ask them what is in it.

**In the Skill itself** every sentence has to be found in the table already, or in what a session showed about storing in general. A sentence that only makes sense in this stock is struck.

## The scripts are there

**One program with five questions,** [`stock.ts`](scripts/stock.ts), with its [tests](scripts/stock.test.ts). It reads and never changes a file, and it answers in plain sentences:

| Question | What it says |
|---|---|
| `list` | each finished text: type, title, language, owner, address, and whether it has a number of its own |
| `doubles` | what stands twice: by number, by type and title, or by nearly the same prose |
| `who-names <address>` | everybody who leads to a file, before it is moved |
| `leads-nowhere` | each address with nothing behind it. What stands in a captured Performance is reported as something that stays |
| `find <word> ...` | the texts that hold these words, in any language |

**In the invented stock** it finds the double and everybody who names it, and nothing it wasn't asked for. It doesn't know which of the two has to go. It also doesn't find *The building first* beside *The quiet minute*, because they say the same in other words. That is left to the Propsmaster.

**In our real stock** it lists 19 texts, and nothing stands twice. Four addresses lead nowhere, and nothing is lost behind them. Two belong to a package that is installed first. One is a Pitch of which the Grimm Sourcebook says that it wasn't written. The fourth is an example in the README of the Commons, which stands among the protected evidence and stays as it is.

**For versions and loans** it doesn't look: Git and the Dramaturg's index know them already. **It lies here and in no Skill** until the third layer has shown what the Skill needs.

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
