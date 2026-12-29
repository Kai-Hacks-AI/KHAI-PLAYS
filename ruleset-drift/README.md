# When a live ruleset is no longer the approved one

*Item 1719, for the Impresario and the Owner. Built and tested, nothing raised. The patch is [`1-drift.patch`](1-drift.patch), a Rigging pull request on `repertoire` at `42a591ba`. Afterwards the tree is `d0067d0d201373b9a800c8d9d9f926d4b1f55b3e`.*

**Most of it was there already.** `delivery/rulesets/` holds the approved rulesets, and a script compared them with GitHub. Nobody ran it, and it reported a ruleset as missing that was retired long ago. **Now it runs by itself, names each difference, and tells a change that is still to be set from one that nobody approved.** It only reports.

Today all four live rulesets are as approved.

## What it says

| | Means | What to do |
|---|---|---|
| **pinned** | GitHub has what is approved here | nothing |
| **outdated** | GitHub has the version approved before this one. The change has landed here and isn't set there yet | the Owner sets it in GitHub |
| **drift** | anything else: a changed setting, a ruleset without a file, one that is missing, two with one name | undo it in GitHub, or propose it here |

For example, if we allowed only merge commits on the default branch, it would say until the Owner has changed the setting:

```
outdated opening (27846980)
  rule pull_request allowed_merge_methods: GitHub has ["merge","rebase","squash"], approved is ["merge"]
pinned queue-names (30774667)
```

These are KAAL's three words, by the Impresario's description. The version before comes from the history of the file, so nobody keeps a second list.

## Where it runs

**On every pull request to `repertoire`, after every landing, and whenever somebody asks.** GitHub starts no workflow when a ruleset changes, so we look at the moments that count, and need no clock. It is red when something isn't pinned. **No merge waits for it,** which is KAAL's *audit* mode.

**The token of a workflow can read everything but one thing.** [GitHub says](https://docs.github.com/en/rest/repos/rules): reading a ruleset needs only *Metadata: read*, and the list of those who may bypass it is shown only to an account that may change the ruleset. So the workflow says *the bypass list is not shown to this account*, and never takes that for an empty list. **The whole comparison comes from a seat** with `node delivery/rulesets.ts diff`. We propose that the Impresario runs it before each Opening. No broader right is needed. We haven't tried the token itself, because that takes a workflow on GitHub. The first run will show it.

## How a rule changes on purpose

1. The file and its page of reasons change in a Rigging pull request, and the Owner approves it.
2. After the landing the Owner sets the same in GitHub. Until then it says *outdated*.
3. It says *pinned*.

The first such change is probably [merge commits only](../queues/implementation.md#2-the-switch).

## What is in the pull request

- `delivery/rulesets.ts` in place of `rulesets.mjs`, and its tests. One JavaScript program less.
- `delivery/rulesets/controls.md`: why each rule is there. A test makes sure that no rule is without a reason.
- `.github/workflows/rulesets.yml`, which may read and nothing else.
- `delivery/rulesets/rehearsal.json` goes, because GitHub no longer has that ruleset. The exception for the old `repertoire` ruleset goes too.
- The tests of `delivery/` also run when they are TypeScript. [The new queues](../queues/implementation.md) need the same line.

**No live ruleset is touched.** `.github/` and `delivery/` belong to the Owner, so the pull request needs the Owner's approval.

## A KAAL package instead?

**None carries it today.** Three KAAL packages are published on npm: `kaal-hosts`, `kaal-shares` and `kaal-guides`. We looked through all three, and none knows rulesets or drift. `kaal-guards` and `kaal-controls` aren't published. We didn't open KAAL's repository.

**What we would ask KAAL for,** in words that can be filed:

> **A published judge for drift.** Given what is live, what is approved now and what was approved before, it returns *pinned*, *outdated* or *drift*, and each difference by its place. It must
> 1. take plain data and fetch nothing, so that every host can use it;
> 2. have a way to say that a part couldn't be seen, and never count that part as equal;
> 3. treat lists as sets where the caller says so, because GitHub gives them in any order;
> 4. never act.
>
> KHAI PLAYS would use it for the rulesets on GitHub and keep only the reading and its own policy.

When it exists, two functions in our file go: `judge` and `differences`.
