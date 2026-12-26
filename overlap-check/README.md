# Overlap check (O6)

Finds every run of **more than eight words** that a Play shares word for word with one of its sources. Draft for item 151 of issue 241. It needs Node 20 or later and nothing else.

```sh
node overlap.mjs --play plays/<slug> --source <tale.txt> --source <more.txt>
node --test overlap.test.mjs
```

- `--play` and `--source` take a file or a folder, and may be given several times. In folders it reads `.md` and `.txt`.
- `--json` prints the same result as data, with the SHA-256 of every file it read.
- `--words` changes the shortest run that is reported. The default is 9.

| Exit code | Meaning |
|---:|---|
| 0 | nothing shared |
| 1 | shared runs found, each with file, line, column and character offsets on both sides |
| 2 | wrong use, or a file that is missing, empty, not UTF-8 or not text |

A valid result always begins with `Shared runs of`, or with `{` for `--json`. No output means no check.

**Counts as the same word:** capitals and small letters, `ſ` and `s`, `ß` and `ss`, `ä` and `ae`, `å` and `aa`, `ø` and `oe`, and a word divided at a line end. Punctuation, emphasis and link targets are ignored.

**Offsets** count UTF-16 units from the start of the file, as JavaScript, Java and most editors on Windows do. A file with Windows line ends has other offsets than the same file with Unix line ends. Line and column stay the same.

**What it does not see:** a run with one changed word in every nine, another spelling such as *Thür* and *Tür*, a translation, or a retold plot. Page numbers and running titles inside a source divide a run, so sources should be clean text. A hit is a place to look at, not a verdict: a formula or a book title can be shared rightly.
