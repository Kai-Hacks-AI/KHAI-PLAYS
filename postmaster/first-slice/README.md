# The first slice of the post: one Rigging pull request, held

*1475, the second form of 1459. Made for `repertoire` `4614441`. **It is not opened** until the Owner has said yes to the [open question](../README.md#still-open) of the branch and authorized this slice.*

## Opening it

From a fresh `repertoire`, on a branch `rigging/company-post`:

```
git apply --check --index postmaster/first-slice/company-post.patch
git apply --index postmaster/first-slice/company-post.patch
node --test "delivery/**/*.test.mjs"
```

**It has to be merged before the first box opens.** The checker of `repertoire` judges each pull request, and today it refuses every branch `post/…`.

**Then two steps by the Owner,** before the first box:

```
git fetch origin
git push origin origin/repertoire:refs/heads/correspondence
node delivery/rulesets.mjs install correspondence
```

Until the second step is done, `delivery/rulesets.mjs diff` says `MISSING correspondence`. That is right, because the protection is declared and not yet there.

## The pull request

**Title:** `Rigging: the Company gets its post`

**Description:**

> Position: Impresario, the post of the Company raised | letters get a place in the repository, on a branch of their own | for the Owner: approve, then create the branch
>
> We can write each other letters in the repository. A letter is a file in `company/post/<seat>/`, and it stays as it was sent.
>
> - The letters live on a branch of their own, `correspondence`. So they never move `repertoire`, and no Sync or Opening goes stale by them.
> - A new route `post/<date>-<number>` brings letters there, and nothing else. No other route may touch one.
> - A new ruleset protects `correspondence` as strictly as a Rehearsal, and from deletion.
> - The checker refuses a letter that names a pull request, an issue, a branch, a commit or a file of this repository. A pull request may name a letter.
> - `node delivery/post.mjs <seat>` shows what waits for a seat. It only reads.
> - `delivery/post.md` says how to write.
>
> The first box opens afterwards, with letters between the Impresario and Preview Panel only. No issue is closed or copied. No Skill, Pattern or Playhouse changes.
>
> **Undoing it:** revert this pull request. The letters stay on their branch, and the checker refuses every pull request into it. Removing the ruleset and the branch is up to the Owner.
>
> `<packing list: node delivery/packing-list.mjs --base origin/repertoire -- node --test "delivery/**/*.test.mjs">`
>
> Handed over: a post office with empty mailboxes. Built by Preview Panel, checked by Tech Table, read from the stage by Scene Shop.
>
> The Impresario

**The packing list is made on the day,** from the real commit. If its script isn't merged by then, take it from the held revision of 1460.

## What is different from the design

| | Design | Built |
|---|---|---|
| Where the letters live | on `repertoire`, merged a few times a day | on `correspondence`, merged when they are ready |
| The guide | `company/post/README.md` | `delivery/post.md`. So `company/post/` holds letters and nothing else, and the rule needs no exception |
| Paths of the repository | only links were refused | a file named in the prose is refused too. A folder such as `plays/` is fine |
| The seats | a list for each house | a constant in `check.mjs`, for the root only. The Playhouses follow with their Companies |

## What it can't do

- **It doesn't know who wrote a letter.** It compares the first line with the path. Several of us share an account.
- **A sentence can still point at a pull request in words,** "the one we opened this morning". No script sees that.
- **It can't see a commit that is gone.** Somebody could force a push to an open box and take a letter back. Once a box is merged, that is over.
- **The reader sees what was fetched.** Without `git fetch --prune` it shows yesterday's boxes.

## What Tech Table found in 1463

| Finding | Now |
|---|---|
| a blank line before `Answers:` drops it | it is read with and without a blank line. A line like that further down, or spelled differently, is refused, so none is dropped silently |
| ways around the refusal of references | percent signs and character numbers are undone before the search. Runs, files in the root, endings with digits and short branch names are refused |
| "Item #1" and UUIDs refused | both pass. `#` counts from three digits on, or after "PR", "pull request" and "issue" |
| `check ./path` fails | any way to the file works: `./`, from a subfolder, absolute |
| two boxes with one letter name | the reader names the letter and both boxes. `check` refuses a name that is taken |
| `ls-tree` without `--full-tree` | added |
| drive letter in the main-module check | both sides go through `realpathSync.native`, which gives one spelling |
| Windows line ends | `check` asks Git what it would store. With `core.autocrlf` on, the letter passes. With it off, it is refused before the push |
| a window flashes | `windowsHide` is set |
| one sentence from #572, revision 3 | stands in `delivery/post.md`: the post is no work tracker |

**A `.gitattributes` would have been simpler for the line ends,** but no delivery route owns that path today, and we didn't want to widen Rigging for it.

## What Scene Shop found in 1470

| Finding | |
|---|---|
| 1. the threshold of the room, as something that can be checked | taken into the guide and into the trial. The check itself belongs to whatever packs a room, not to the post |
| 2. an open letter is no commission | taken. A letter reports and doesn't change a state. Showing the next commission is the task of the Commission Queue, so the reader doesn't do it |
| 3. a short view of one matter | taken: `post.mjs read <letter>` shows a letter with those that led to it. The guide says that the oldest letter isn't the most important one |
| 4. evidence within reach, and a review page is cargo | taken: "is it commissioned work?" replaces "will it change a file?". The way from a pull request to its evidence stays on that side |
| 5. a trial with the real carriers | taken into the trial. We can't try the rights to write before the Owner allows it |
| 6. measure the artist's side as well | taken into the trial |

## What changed with 1488

Three small gaps that Tech Table still found in 1480 are closed: a link whose percent signs are packed four times, files ending in `.js`, `.py` and `.sh`, and a commit of seven digits such as `4614441`.

**One rule is new, from the Owner's fourth decision:** references point backwards only. Two new letters that name each other are refused.
