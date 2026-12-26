# Comparing new texts with the questions of the tests

The Owner returned the second Castings of Tongues and Language, so that they are written from within. When the new texts are there, this folder helps to see in one pass whether the tests of #438 still fit them. No model is called. **No performer, no reader and no author of the texts needs this folder.**

```sh
python3 compare.py --old ../scene-packets-candidate --new <repository with the new texts> \
  --packets ../scene-packets-candidate/packets --out sheet.md
```

- **`must-hold.tsv`** says for each of the 28 files that a performer may read what must still be findable in it, and which test depends on that. It is taken from the present texts and from the pass conditions of the readings. It asks for the content and not for any wording.
- **The sheet** shows every changed chapter before and after, the packets that carry the file, and a line for the judgement. Somebody who reads the language decides it. The program doesn't judge.
- **What the program sees by itself:** a missing `voice` line, the same voice in two files, a change in the front matter beyond `voice`, other chapters than before, a new or missing file, and seven or more words in a row that stand in more than one file.

If a file no longer lets a performer find out what it must, it goes back before the freeze. If the meaning of a level has changed on purpose, the question of the test is changed and not the text, and both teams look at it again.
