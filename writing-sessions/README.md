# The writing sessions of the two Princess Plays and the two Playhouses

**Held.** Nothing here starts a session. The pages for the Owner and the operator are [`start-request/princess-plays.md`](../start-request/princess-plays.md) and [`start-request/playhouses.md`](../start-request/playhouses.md).

| File | For |
|---|---|
| `start/` | the scripts and the first message of each session |
| `plays/`, `playhouses/` | the draft authorizations. What is known today is named by hash, and only the rest is open |
| `stamp-authorization.mjs` | fills in the commit and the hashes when all files are ready. A hash that the draft already names must fit, or it refuses |
| `trial-on-windows.md`, `trial-andersen-play.md`, `trial/` | the trials of two setups without a model: Jette Wulff's and the Andersen Play's |
| `ready-to-ask.mjs` | for the two Princess Plays, on the day their house has opened: fills in what the house offers, every hash, and the question for the Owner |
| `prepare-authorization.mjs` | for the two Princess Plays: looks whether everything has arrived, then stamps and writes the text of the pull request |
| `format-checks.mjs` | runs the two format checks and writes the one file that may go back to an author |
