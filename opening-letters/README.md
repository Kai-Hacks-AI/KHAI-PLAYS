# The first letters of the four Openings (1340, 1461, 1500)

**28 December, evening:** the Playwright Skill has opened. The Director's Sync has landed (#582), and [`director.md`](director.md) is complete and ready to raise. The two lenses follow, one after the other.

An Opening asks the Owner one question, and its description is the first letter of that pull request ([#572, item 2](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8147682343)). It stays as it was sent. So everything that isn't known yet stands in the packing list, and the letter above it is finished.

| | Letter | Closed in |
|---|---|---|
| Playwright Skill | [`playwright.md`](playwright.md) | #564 |
| Director Skill | [`director.md`](director.md) | #571 |
| Grimm lens | [`grimm.md`](grimm.md) | #568 |
| Andersen lens | [`andersen.md`](andersen.md) | #569 |

**On the day,** after the Sync has been merged and fetched:

```
node opening-letters/first-letter.mjs <clone> playwright <folder>
```

It fills in the head and the base, and compares the content with the commit the Owner approved. If one byte differs, it stops. By hand you add the line with the checks, and then the letter goes out. If something changes after that, a new letter follows as a comment.

The files are hashed already. They can't change any more, since a closed Rehearsal takes only a Sync.

The texts for the Openings in `skill-castings/openings.md` are replaced by these. `lens-opening/open-lens.mjs` uses them too.

## After the Director's Opening: the lenses, Grimm first (1500)

For each lens the same command runs twice. The first run prepares the Sync, the second one the Opening with its letter. In between somebody merges the Sync who won't approve the Opening.

```
git -C <clone> fetch --prune origin
node lens-opening/open-lens.mjs grimm <clone> <folder> --decision https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144856306
```

Then the same with `andersen`, once Grimm has opened. Without `--decision` it stops, because the tests ended as *Not established*.

**Made anew on the day:** the head and the base, by the script. The line with the checks, by hand. Everything else in [`grimm.md`](grimm.md) and [`andersen.md`](andersen.md) stays, the hashes too. If #586 or anything else lands in between, the next run makes one more Sync.

Tried on a copy, from the Director's Opening at `3c7e3bf` through both lenses: each Sync and each Opening passes the route of `4614441`, and apart from the head and the base both letters come out as they stand here.
