# Blind grader packets for #363

Preview Panel's draft for queue item 29. A packet is a folder with everything one grading session gets and nothing else. The script calls no model.

```sh
node packet.mjs make laundry-booking-danish quality <run>/work K packets/K
node packet.mjs check packets/K K.json
sh test-packets.sh
```

| Session | Who gets it | Contents of the packet |
|---|---|---|
| **quality**, 7 sessions | Playwright 4, Director 3 | situation, supplied files, criteria with anchors, the work |
| **scoring**, 11 sessions | all runs | situation, supplied files, the assertions that need judgment, the key, the work |

- **Blind:** the packet names no level, no Skill, no path and no other output. `make` stops if the work itself shows how it was made, for example by naming a command. The key holder then replaces those words by `[removed]` in a copy and logs it.
- **Letters** are drawn at random. The person who makes the packets keeps the list and doesn't grade.
- **Extra files** in the work are left out and logged.
- **Evidence:** `check` refuses a score without a quote, and a quote that does not stand in the file word for word.
- **`score.mjs` in the task folder stays the source** for the assertions it can decide. The packet holds only the others.
- **`danish` is never counted** until the grader has passed the reader check (#370).

`pilot-sheets/` holds Preview Panel's own sheets for the ten pilot packets. **We wrote the pilots, so these are no blind result.** Never give them to a grader. The grader's first task is to score the same ten packets; its totals must separate the same pairs before run 1 is graded.
