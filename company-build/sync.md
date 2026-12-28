SYNC: opera-company-front-matter with repertoire f068512

**Sync** of the closed Rehearsal of the OPERA package build with `repertoire` at `f06851215b5877f69653f322c3ded6f3034af0bf`. It brings in the Director's Opening (#587) and the Grimm Playhouse registration (#589), and changes neither of the two files of the build. **Land it with a merge commit.** The Impresario merges it, so that the Owner can approve the Opening.

Its tree is `d9b80ce6f98d27516b11c8ed30ea27f52f00152f`, the same as a clean merge of `f8bfee6407220144b4039359d04d775d79cefa6a` and `f06851215b5877f69653f322c3ded6f3034af0bf`. After it the package builds with 40 files, 4 of 4 tests of the builder pass and 35 of 35 of the installed package (Linux, Node 24.24.0).

---

*For the Impresario, not part of the text above.* The branch is made with:

```
git switch -c workshop/opera/opera-company-front-matter/sync-f068512 f8bfee6407220144b4039359d04d775d79cefa6a
git merge --no-ff f06851215b5877f69653f322c3ded6f3034af0bf -m "SYNC: opera-company-front-matter with repertoire f068512"
git rev-parse HEAD^{tree}
```

The last line has to print the tree above.
