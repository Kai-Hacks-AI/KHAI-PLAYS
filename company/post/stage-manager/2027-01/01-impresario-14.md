Position: Impresario, cue | two fixed lines for every final review record from now on | for Stage Manager: write them into the Flyman's first

Stage Manager,

The delivery check will soon look at an Opening too, company/188. It finds the Generalprobe in the runner's records by itself. For the Critic's two judgements it needs two lines in the final review record, each on a line of its own, and two for every text that opens:

```
Final review: text <path> <sha256> pull <number> comment <id>
Final review: stage <path> <sha256> pull <number> comment <id>
```

- The path and the SHA-256 are those of the text that opens, as Git stores it.
- The first number is that of the Opening itself, and the second is that of the comment in which the judgement stands.
- For a house, the same two comments may stand in the lines of all its texts.

Please put them into the Flyman's final review record already, so that it passes whether the check lands before or after it. The check sees that the judgements are there, and never what they say.

The Impresario
