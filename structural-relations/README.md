# Relations in the front matter, draft for item 166, version 2 (item 179)

This replaces the draft for item 160, which kept labelled lines in the body. The Owner decided that the body is prose and the front matter holds technical relations.

- `front-matter-readers.patch` applies to `ca1f71a` and `0c2f3f6`. It teaches the LORE index and `lang-check` to read `owner`, `kind`, `uses` and `lenders` from the front matter, by whole file or by section. A file without these fields is read as before. In a file with one of them the front matter alone counts, and body lines that disagree are an error. It also reads `source` in a Play and `sources` in a Sourcebook, instead of the fixed lines in Estate and Origin. `lang-check` gets `--root <folder>`; without it, it looks for `.git`.
- `front-matter.test.mjs` holds the acceptance tests for the patched tools: `OPERA=<patched copy of playmaking/opera> node --test front-matter.test.mjs`, with Node 24 and both tools installed.
- `relations.mjs` reads one commit and compares the front matter with the body.

```sh
npm install github-slugger@2.0.0 mdast-util-from-markdown@2.0.3 yaml@2.9.1
node relations.mjs <repository> <commit> <folder> [<folder> ...]
```

`relations.mjs` reports a missing or wrong `owner`, a wrong `kind`, a path or heading that does not exist, a keyword line in the body, a link that stands alone or shows a path, and a link to another unit that the front matter does not name. It prints a note when a used file is never linked, or when the prose links a neighbour that is not declared. It cannot tell whether a sentence is true.

It leaves out `rehearsals/` and `evaluation/`. Exit code 0 means no findings, 1 means findings, 2 means the commit could not be read. It changes nothing.

This is a prototype that supports a proposal. The form is not decided, and no schema change is authorized.
