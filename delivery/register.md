# The register: who holds what

**It answers one question: who acts for whom, and who said so?** Each event is a small file of its own, a line, and nobody edits one that has arrived. The program works out from them how every address stands.

**Nothing asks the register yet.** Letters and commissions go their way as before, whether a line fits or not.

```
node delivery/company.ts
```

prints the table: every address, which of the four forms it has, who acts there and for what, the open grants, and what somebody should look at.

## A new line

`write` makes the file and fills in what a program knows better: identities, hashes, commits, and the grants of the address that go on.

```
git fetch --prune
node delivery/company.ts write danish-ear opened --ends "both texts are read" --text words.md
node delivery/company.ts write danish-ear assigned --agent new --runs-on "Claude Opus 5.6 in Claude Code" --for open --text words.md
```

| Step | Says | Its own fields |
|---|---|---|
| `opened` | this address exists, as a temporary seat | `--ends`, the event that ends it |
| `assigned` | this agent acts here from now on | `--agent`, `--runs-on`. At a temporary seat `--for`, and `--through` if it acts through a Persona |
| `handed-over` | another agent takes over | as for `assigned` |
| `remit-changed` | the same agent goes on for something else. It says everything again | as for `assigned` |
| `ended` | the agent has stopped, and nobody follows yet | |
| `cast` | a Persona holds the Position from now on. The assignment ends, because the next agent has to know her | `--persona` |
| `uncast` | she holds it no longer. The assignment ends too | |
| `granted` | the Owner allows something that only the Owner decides | `--post`, which kinds of records it allows, or `none`. `--ends`. If wanted `--for`, `--once` and `--goes-with address` |
| `withdrawn` | the Owner ends a grant | `--grant` |
| `used` | a grant for one act is spent, also if the act went wrong | `--grant`, `--act` |
| `retired` | a temporary seat is closed for ever | `--hands-on`, each open thing and the Position that takes it over |

- **The words under the envelope** come from `--text`: what the agent is there for, or what is allowed. They are for people.
- **An agent has a plain name such as `agent-7`.** It belongs to the agent and not to the seat. `--agent new` takes the next free one.
- **A grant goes with the assignment** unless the line says `--goes-with address`. A grant of the address has to be named again by every new assignment, or be withdrawn before it. So it neither ends nor goes on in silence.
- **Everything here is public for good.** No account, no address of a session, no mail address, no key.

## How it arrives

**One pull request from `register/<name>` into the default branch, with one line or several that belong together, and nothing else.** The Owner's approval is the decision itself.

```
git switch -c register/<name> origin/repertoire
node delivery/company.ts write …
node delivery/company.ts check company/register/<address>/<number>.md
git add company/register
git commit -m "REGISTER: <who acts where from now on>"
```

If something else has landed in the meantime, merge the default branch into it. If somebody else's line was first and yours no longer follows, write it anew.
