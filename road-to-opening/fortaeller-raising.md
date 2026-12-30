# Three steps to the first rehearsal of Fortæller

*company/114, for the Impresario. State of 30 December 2026, 09:31 Copenhagen, on the house's Rehearsal at `0b8653cd`. Nothing is raised, cast or started. Don't show this page to anybody who performs or reads in the rehearsal, or to the Critic. [The proposal behind it](fortaeller-first-rehearsal.md).*

**Each step is one commit and one decision of the Owner.** All three go into `rehearsal/playhouses/andersen`, in this order.

| | Branch | Commit | The Owner's approval means |
|---|---|---|---|
| **1. The texts** | `workshop/playhouses/andersen/telling-packet` | `d74c643ea5106cf075302bc74526e6772662a215` | I accept this story and this assignment |
| **2. The casting** | `workshop/playhouses/andersen/telling-casting` | `591c5e6b9704dd4aa443a5857ed1004e66141efc` | Henriette Wulff holds *Fortæller* for one rehearsal |
| **3. The authorization** | `workshop/playhouses/andersen/telling-session` | `33c585353b5252a6cb945c9e702416c0717347bc` | this one session may take place |

**When the session starts is a word of its own, after all three.** Before it the Owner starts one dry run: `khai-plays dry-run claude-code 2.1.358 claude-opus-5-6 medium`.

**The texts go first,** because the authorization names their commit. Push commit 1 as it is and merge it with a merge commit. The other two are put on the tip of the Rehearsal with `git cherry-pick <commit>`. If something else lands there before step 1, tell us: the authorization then gets a new commit and a new hash.

| | SHA-256 |
|---|---|
| The authorization `auth-012` | `b3df68929e4a13c937c1ef16b03177208ce4ce31f1abd1e48f4e5d52ab3725a0` |
| The message, 10,401 characters | `cdfe9afd15c1782f9c8fa33adfe4bddf98697b740bc550486e58e9424758eba3` |

If a decision is no, the later steps fall away. The texts alone cast nobody, and a casting alone starts nothing.

## Words for raising

> **1.** CAST: the story and the assignment for the first rehearsal of Fortæller
>
> Position: Impresario, two texts for the first rehearsal | three sentences to begin with, and the jar that nobody has opened | for the Owner: do you accept them?
>
> Whoever plays Henriette Wulff reads these, after her whole page and the page of the Position. They are in Danish, and they don't say what we listen for. Your approval accepts the texts. It casts nobody and starts nothing.

> **2.** CAST: Henriette Wulff holds Fortæller for the first rehearsal
>
> Position: Impresario, a casting for one rehearsal | one line in the overview of the house | for the Owner: does she hold the chair, up to and including the first rehearsal?
>
> *besat med Henriette Wulff til og med den første prøve.* After the review you extend it, or the chair is vacant again. Your approval is the casting, and it starts no session.

> **3.** CAST: the authorization of the first rehearsal of Fortæller (auth-012)
>
> Position: Impresario, one session | one message and one telling, with Claude Opus 5.6 at medium effort, no tools and nothing in reserve | for the Owner: may it take place?
>
> She gets her whole page, *Shadow* included, the page of the Position and the assignment, and nothing else. What she says goes to you first. When it starts is a word of its own.

## The first reader: what is asked, and what the test can show

**The reader is asked three things, and not whether the telling is good:**

1. Which passages are meant for one listener, or can be followed only by the one from the kitchen?
2. Which reasons, thoughts or futures sound known, and which sound guessed? They answer from the telling alone and get the list of what happened afterwards.
3. From where is each passage seen, and which words say so?

**Before that they read a short passage of ours,** about 160 words in Danish about a pair of clogs on a staircase. It has one planted fault for each question, and two sound places that look like faults. They aren't told how many there are. A question is entrusted to them if they find its fault. If they also mark the sound guess as known, the second question isn't.

| It shows | It doesn't show |
|---|---|
| that this reader can notice one plain fault of each kind in Danish | that they would find a subtle one |
| that they can leave an honest guess alone | that they are right each time. One passage is one try |
| | whether her Danish is good, or natural to a Danish ear. Nobody is asked that, and a reading of the language is optional by the Owner's word |

**Whoever fails a question isn't used for it.** Then the Owner's own reading stands alone there, and the review says so.

**The passage, its list and the key stay with us** until the reader is named, so that nobody can read them here first. The passage then goes by letter and the key never does. SHA-256: passage `7576370ed7c539b805747466e42a8e0bcf073b3b5a714788a521fb2dd70a8d33`, list `a7aa95a8af8c30a2c3b97cd30a4e16e227edf4cc4ed0aab0c78929229c77cd6d`, key `13545dce1e848a6564532b38dff2b25a78d0d5534485481f587ba74718e24dfd`.

**The first reader must not know** company/110, /111 or this page. Scene Shop is the natural one if that holds. Please ask them, without saying what the pages contain.

## Checked

On Linux, on copies of the repository with the three steps merged in this order:

- Each step passes the delivery check as a Casting.
- The house passes its own check after the casting: format, Persona, language, links, index and loans.
- **The whole path of the session was walked through** with the runner `9932639f`, the real Claude Code 2.1.358, an invented login and a stand-in for the model: check, setup, start and record. All points held. One message went out, and her whole page was in it.

**Not checked:** Windows, and GitHub's own rules. No model was asked. Nobody but us has read the Danish of the story.
