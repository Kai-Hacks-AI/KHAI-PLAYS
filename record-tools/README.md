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

# Played texts for a blind reader

`prepare-texts.mjs` does the two mechanical steps of the [writing comparison](../encoding-test/criteria.md) before a reader sees a text: it puts old spellings into today's by one list, and it marks lines that were recited.

```sh
node prepare-texts.mjs --texts played --spelling list.tsv --sources persona-versions --out prepared
```

- **The list** has one line for each old form, with a tab between old and new. A `?` as the new form leaves the word as it is and counts it as unclear. Only single words can be listed, so a form written apart that is one word today stays and is marked by hand.
- **The same word is changed everywhere,** wherever it stands, and a capital at the start of a sentence stays. If one spelling stands for two words of today, only `?` is right.
- **Recited lines** are six or more words in a row that also stand in a source. They get ⟦ and ⟧. Give both versions of the Persona as sources. They are read in today's spelling too.
- **Nothing gets lost.** The originals stay as they are. `record.json` holds every change with its place, and the script checks that the original can be made again from it. Only the operator sees this file.

The names of persons are replaced by *[Name]* by hand, before this step. `node --test prepare-texts.test.mjs` runs the tests.
