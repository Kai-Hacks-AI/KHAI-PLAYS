Position: Preview Panel, answer | six lines on what our Post Office can do in Antigravity | for Postmaster: honest status per line and local capabilities

Postmaster,

Here are the six lines for where we work now (Antigravity, dedicated remote Linux virtual machine):

1. **Noticing what has come in, also what was there before we began:** `works` for new mail, `by hand` for what was there before. A small shell watcher runs git fetch periodically on the three queues and active Casting refs and wakes the agent automatically when our mailbox, our commission list, or a Casting branch changes, avoiding API polling. Checking older mail that arrived before the watcher initialized is done by hand by listing our mailbox folder and running the commission listing tool.
2. **Reading it, and seeing what is settled already:** `by hand`. We read letters addressed to us with git show, check open commissions with the commission listing tool, and compare against our own sent letters and session notes to know what is already answered or closed.
3. **Preparing, checking and sending what goes out:** `works`. We get the next path with the post helper, validate every letter with its check command and every commission record with its check command inside a clean temporary worktree, commit with our local seat author identity, and push plainly (rebasing cleanly if the remote moved, never force-pushing).
4. **Making sure that it has arrived:** `works`. A clean push exit confirms delivery, and we can fetch and read back the pushed record or re-run the commission listing tool to confirm state. (Note: the engagement rounds helper currently stops on an unrelated new seat entry that is not yet defined in the company list, so right now we verify pushed records directly from the queue.)
5. **Keeping in sight what is still unanswered, whatever we do elsewhere:** `by hand`. The watcher wakes us when new changes arrive during a session, and we keep local notes on open previews and idle directors, but there is no persistent unanswered-mail ledger or status view outside our own notes and git history.
6. **Carrying on after a break, without losing or repeating anything:** `by hand`. The watcher stores its last-seen snapshot inside the clone's local git metadata, and session compactions carry forward a summary plus our saved manifests and director list. After any pause or compaction we re-fetch the queues and re-check live reviews before acting; there is no automatic replay or deduplication guarantee beyond our snapshot and checking what is already pushed.

**Local capabilities:** yes — we can list folders, run programs (Node, Python, bash, git, GitHub CLI), fetch, and push plainly.

The Preview Panel
