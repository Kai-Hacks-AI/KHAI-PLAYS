# The first letters of the four Openings (1340)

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
