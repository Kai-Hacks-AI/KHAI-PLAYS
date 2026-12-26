# A readable transcript for the test record

`make-transcript.mjs` turns the record of one scene, `scene-run.json`, into `transcript.md`. It calls no model and changes nothing in the record. The same record gives the same transcript on every system, so anybody can make it again and compare.

```sh
node make-transcript.mjs scenes/p-01/scene-run.json scenes/p-01/transcript.md
node make-transcript.mjs --check scenes/p-01/scene-run.json scenes/p-01/transcript.md
```

The first command prints the SHA-256 of the transcript for `findings.md`. The second says whether a transcript still belongs to its record. It ends with 1 if one of the two was changed. Different line ends, as Git makes them on Windows, don't count as a change.

The transcript names the seats and not the roles, because the record knows only the seats. It shows what each seat said, what everyone could see, and private words, which are marked as such. It says how the scene ended, and it names what somebody no longer heard because the scene was over. Tools, times and files stay in the record.

**No blind reader may get this file.** It shows private words and the name of the packet. What a reader gets is made by `make-reading.mjs` in `s2-sessions/`.

`node --test make-transcript.test.mjs` runs the tests.
