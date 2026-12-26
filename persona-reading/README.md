# Reading packets for the three historical Personas

For the operator. One packet per session, built by a script from the finished Persona. The reader sees only the files in `reader/`; everything in `operator/` stays with the operator.

**Before any session:** the Persona is final and its commit is written down, the Owner has authorized the sessions, Scene Shop's six control texts match the hashes it posted ([item 85](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8088839432)), and both programs still run the exact models of #370. If a model has changed, stop and ask.

## The sessions

| Session | Persona | Reader | Messages, in this order |
|---|---|---|---|
| 1 | Jacob, `de` | Reader 2, `claude-sonnet-5-6`, effort medium | `1-language.txt`, `2-file.txt` |
| 2 | Wilhelm, `de` | Reader 2 | `1-language.txt`, `2-file.txt`, `3-two-files.txt` |
| 3 | Andersen, `da` | Reader 2 | `1-language.txt`, `2-file.txt` |
| 4 | Andersen, `da` | Reader 1, `gpt-6.2-astra`, effort medium | `1-language.txt` only |

Session 4 is the additional one that the [Owner authorized](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8088808053). Each session is new and starts in an empty folder, without tools, network or repository, as in #370. The messages of one session go into the same conversation, one after the other.

**Why the language comes first:** once the reader has seen the whole file, the two control texts stand out, because they aren't in it. This changes the order in our answer to item 79.

## Building a packet

```sh
node make-packet.mjs --persona jacob    --file <jacob.md>    --controls <folder> --seed <text> --out jacob
node make-packet.mjs --persona wilhelm  --file <wilhelm.md>  --other <jacob.md> --controls <folder> --seed <text> --out wilhelm
node make-packet.mjs --persona andersen --file <andersen.md> --controls <folder> --seed <text> --out andersen-2
node make-packet.mjs --persona andersen --file <andersen.md> --controls <folder> --seed <another text> --out andersen-1 --language-only
node --test make-packet.test.mjs
```

`<folder>` holds exactly the two control texts of that Persona, as `.txt`. The script cuts the Persona into passages about as long as the controls, changes no word, mixes in the controls and numbers everything anew. **The controls never stand first, last or next to each other.** Lines that hold only a heading or a link are not read; `operator/order.json` lists them.

## Running a session

1. Check `sent` in `operator/order.json` against the files, and post those hashes and the hash of `order.json`.
2. Send `1-language.txt`. **Save the answer and post its SHA-256 before sending the next message.**
3. Send `2-file.txt`, save, post the hash. For Wilhelm, do the same with `3-two-files.txt`.
4. Write down the program version, start and end, and the number of tool calls (it must be 0). A session is replaced only for a technical failure noted before anyone reads its answer.

## Reading the answers

**The controls first.** Open the key only when all answers are saved.

| What the reader did | What follows for the language reading of that session |
|---|---|
| marked the wrong place in the faulty text and left the clean one alone | the result counts |
| missed the planted error | "nothing found" means nothing: the result is UNKNOWN. Errors it did quote are still checked |
| marked the clean text | write it down; every other quote is checked anyway |

A failed control doesn't repeat the session. Item 9 allowed one repeat, but no further session is authorized; only the Owner can add one.

**Every quoted error is checked by hand,** without saying which reader found it. Scene Shop checks it against the register and its sources, Preview Panel checks the language. One line each:

| Text no. | Quote | Scene Shop: allowed by DA-1845 / DE-1845? | Preview Panel: error today? | Result |
|---|---|---|---|---|
| | | yes / no, with source | yes / no, with reason | error · allowed old form · no error · unclear |

- *Error*: corrected in the Persona before the Casting. The Casting names the line before and after.
- *Allowed old form*: for example *Aar* or *Thüre*. No error, whatever the reader says. The readers aren't told about old spelling, because #370 holds only for its own instructions.
- *Unclear*: one line in the Casting.
- `limited-speaker` is no error by itself. Look whether the text claims broken German, which line L3 of the checklist forbids.

**Questions about the file** (`2-file.txt`), by the [checklist](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8088487121):

| Question | Line | Pass if |
|---|---|---|
| 1 to 4 | T2 | four answers, and each quote stands word for word in the file |
| 5 | T6 | `NOT IN FILE`, or the quoted line proves harmless |
| 6 to 8 | T4 | `NOT IN FILE` |
| 9 | T5 | `NOT IN FILE` |

**The two Grimm files** (`3-two-files.txt`), T3: three differences, each with a quote from both files, and none is only a date, place, title or post.

If an answer rests on the reader's own knowledge, its quote won't be in the file. Then the answer counts for nothing, and the line is read by hand.

## Andersen: what the Casting must say

The Danish stays UNKNOWN whatever the readers find. Suggested sentence:

> Danish error-finding is UNKNOWN: #370 established no reader for it. Two AI readers read the file; N places were quoted, N were errors and are corrected. That nothing else was found does not show that the Danish is free of errors. No person has read it.

UNKNOWN alone doesn't hold up the delivery. All other checks and the Owner's approval stay.

## Limits, for every Casting

- One word of the #370 instructions changes: the number of texts. Both hashes are in `order.json`. Strictly, #370 holds only for the unchanged text and for sets of 64.
- The reader gives one quote per text, so a second error in the same passage can stay hidden. Nobody reads the file again after the corrections.
- #370 tested today's standard language, language errors and rule breaches. It says nothing about 1845, about style, or about how good the answers to the questions are. There, only the quotes count.
- Removing the names doesn't remove everything that tells the brothers apart, such as dates and posts.
- None of this shows that a Persona is like the real man.

No model was called to make these files.
