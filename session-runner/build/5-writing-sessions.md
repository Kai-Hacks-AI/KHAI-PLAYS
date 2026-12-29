# Part 5: one command, khai-plays, and writing sessions in it

*company/96, for the Impresario to raise and to try on Windows. Three commits on `rehearsal/opera/session-runner`, on its merge `c764a9b3`. The runner isn't on the default branch yet, so they can't lie there. No session was held, no real login used, nothing is live.*

| Commit | What it does |
|---|---|
| `a960bf01` | the command, every message, test and page say `khai-plays`. The Skill keeps its name |
| `48a1a414` | an authorization that writes can be tried, set up, started and given back. The page for the operator is `references/writing-sessions.md` |
| `9932639f` | **the runner checks the author's text itself, and only that goes back.** `return` takes no file any more |

`khai-plays session <unit> <authorization> check`, `setup`, `start`, `return`, `record <worktree>`. Beside them `khai-plays try claude-code <version> writing`, which needs no authorization, and `khai-plays dry-run claude-code <version> <model> <effort> writing`, which the Owner starts.

## Every safeguard, and where it stands now

| Today, in PowerShell | In the runner |
|---|---|
| the room lies outside the profile and every repository | the same check as for a reading. It also looks through links, and closes the room to other accounts |
| the authorization is read at the commit that cast it, unchanged, not replaced | the same check as for a reading. Nobody types the commit any more |
| only authorized files, each with its hash, no link, unchanged since the yes | the same, and compared again with the authorization just before the start |
| the paths that may reach an author | the same list. New: a Play's brief has to speak of the house from whose Company a text comes |
| the Skill whole, and offered as the only one | the same |
| the first message is a listed file | it is a file `writing-<name>.md` of the commission, with its hash in the authorization. So the Owner accepts it too |
| only Read, Write, Edit and Skill. Outside the folder everything is refused, and so is the shell | the same, tried before every message and not only at the setup. New: reading the login is tried and refused |
| what went to the model is on record and compared with the trial. One line beside the brief, and it stops with the author's first words | the same. The measure is taken fresh before every message, so no file with it lies around |
| lines that the program adds later stop the next message until the Owner has seen them | the same, `--seen` |
| model, effort, version, tools, connectors and Skills after each message | the same |
| one time limit for all messages | the same. New: the login has to last until then |
| nothing in the folder changes between two messages | the same |
| the checks go back three times at most, in the same conversation, from a file that the operator names | **stricter: the runner runs the checks itself,** and `return` takes no file. See below |
| one reserve, for a technical failure only. The room is renamed by hand | `setup --reserve`. It looks at how the session ended and refuses after a good end, after the time limit and after somebody stopped it. The failed room is kept |
| the login is pasted and stands in a variable | **no paste.** It is the login of the readings, lent as a file while the program runs. Billed keys are refused |
| the record is put together afterwards | written after each message, and before it for the case that the runner itself is ended |

## Nothing but the checks can go back

**The Owner asked how the runner knows that a return is the output of the checks.** At the second commit it didn't: it took a file and trusted the operator. Now it takes none.

- `return` runs the format checks on every text of the house that the author made, as it lies in the room at that moment, shows what they say, and sends exactly that.
- **A changed or added line has no way in.** A file named behind `return` is refused as an unknown word, and a file laid into the room under any name is refused or ignored. The tests try both.
- **What was said about an earlier version can't be sent.** The author changes the text, and the next return speaks about the new one. If somebody else changes one line of the author's text, nothing is sent.
- **The limit of three holds, unchanged.** A fourth is refused. A text that passes sends nothing and uses none of the three.
- **The checks are those of the Skill that the author reads,** from the same commit, with the packages of the runner, which are compared before. Whether they run on this computer is tried before the room is made, so nobody finds out after the author has written.
- **If their output names anything beside the author's files,** nothing is sent and the Owner is asked.

One limit stays: whoever rewrites both the author's text and the runner's own notes in the room, by hand, isn't noticed at that moment. The record names the hash of every text and message.

## What was tried on Linux

- **262 tests pass,** 3 are skipped because they belong to Windows or to a cloud folder.
- **The real Claude Code 2.1.358 against a stand-in:** all 20 points of the trial hold, with the invented brief and with Jette's real brief and the whole Skill.
- **A whole session with Jette's brief** in a copy of the repository, under an invented authorization and an invented login: check, setup, start, one return, record. The return carried what the real checks said about the author's file, sign for sign. The first message was, sign for sign, the one that is listed today.
- **One sentence more beside the brief** in the real program: the session was ended, the sentence stood in a private file, and no public line quoted it.
- **The dry run for an author** with an invented login: it would count.
- **The delivery check** passes as a Casting, 37 files.

## What the Windows trial should show

In a normal PowerShell window, Node 24:

```
git worktree add --detach <folder> 9932639fafa53c3f3cf050087d5fe85a30b7f27d
cd <folder>/playmaking/opera/skills/khai-flyman
npm ci --ignore-scripts
npm test
npm link
khai-plays machine
khai-plays try claude-code 2.1.358 writing
khai-plays try claude-code 2.1.358
```

1. `npm test`: no failure. It takes some minutes.
2. `khai-plays machine`: the places, the programs and the login that is there already are found. No new login is needed.
3. `try … writing`: 20 lines with `ok` and then *Everything holds. No model was asked.* Look above all at *reading the login is refused* and *the time limit ends the program*.
4. `try` without `writing`: as before, so the readings are untouched.
5. Afterwards no folder `try-…` is left beside the rooms.

A dry run with `writing` asks the model once with the real login. It is the Owner's to start, and it is the last thing before a first session.

## What to know

- **The Critic's readings don't wait for this.** Their drafts name the runner `c764a9b3`, whose command is still `khai`. They stay valid with that checkout, and both commands can be linked side by side. If the Critic should be started with `khai-plays`, the two drafts need the new commit and new hashes.
- **An authorization in the old form doesn't run here.** Jette's `auth-001` names no runner and no first message, and the runner refuses it. She needs a new one that replaces it, with a number that is free in both open commissions of her house, `auth-009` today, and a small file with her first message. We can prepare both once this is merged, because the authorization names the merged commit.
- **The login is not encrypted by the runner.** It lies as an ordinary file in the runner's folder in the Windows profile, as the program itself keeps it. Other accounts without administrator rights can't read it, a program that runs as the same account can.
- **The wall is Claude Code's own.** It refuses what lies outside the folder, and every trial asks for it. No wall of the system stands behind it, today as before. The login now lies beside the folder while the program runs. That is why reading it is one of the steps.
- **`writing-sessions/format-checks.mjs` belongs to the old way now.** The new runner doesn't use it.
- **`npm ci` brings 35 small packages more,** those of the format checks. Their versions are the ones that the Playwright Skill fixes.
- **The PowerShell start files are untouched,** and Ludwig's session ends the old way.
