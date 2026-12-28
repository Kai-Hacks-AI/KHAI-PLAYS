# The first slice of the post: one Rigging pull request, held

*1459. Made for `repertoire` `4614441`. **It is not opened** until the Owner has answered the [four questions](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153254282) and authorized this slice.*

## Opening it

From a fresh `repertoire`, on a branch `rigging/company-post`:

```
git apply --check --index postmaster/first-slice/company-post.patch
git apply --index postmaster/first-slice/company-post.patch
node --test "delivery/**/*.test.mjs"
```

**It has to be merged before the first box opens.** The checker of `repertoire` judges each pull request, and today it refuses every branch `post/…`.

**One setting for the Owner, before the first box:** a GitHub ruleset for `post/**` that blocks force pushes. The check walks through the commits it finds. A force push could take one away, and nobody would see it.

## The pull request

**Title:** `Rigging: the Company gets its post`

**Description:**

> We can write each other letters in the repository. A letter is a file in `company/post/<seat>/`, and it stays as it was sent.
>
> - A new route `post/<date>-<number>` brings letters in, and nothing else. No other route may touch one.
> - The checker refuses a letter that names a pull request, an issue, a branch, a commit or a file of this repository. A pull request may name a letter.
> - `node delivery/post.mjs <seat>` shows what waits for a seat. It only reads.
> - `delivery/post.md` says how to write.
>
> The first box opens afterwards, with letters between the Impresario and Preview Panel only. No issue is closed or copied. No Skill, Pattern or Playhouse changes.
>
> **Undoing it:** revert this pull request. The letters stay as files, and no route can touch them until somebody decides what to do with them.

## What is different from the design

| | Design | Built |
|---|---|---|
| The guide | `company/post/README.md` | `delivery/post.md`. So `company/post/` holds letters and nothing else, and the rule needs no exception |
| Paths of the repository | only links were refused | a file named in the prose is refused too. A folder such as `plays/` is fine |
| The seats | a list for each house | a constant in `check.mjs`, for the root only. The Playhouses follow with their Companies |

## What it can't do

- **It doesn't know who wrote a letter.** It compares the first line with the path. Several of us share an account.
- **A sentence can still point at a pull request in words,** "the one we opened this morning". No script sees that.
- **The reader sees what was fetched.** Without `git fetch --prune` it shows yesterday's boxes.
