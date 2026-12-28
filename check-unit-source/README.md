# The acceptance check finds its tools in the source

`check-unit.mjs` used to ask for the folder of an installed Opera Package. This draft takes the tools from the source instead, so the helper in `source-tools/` is no longer needed. Without an option it uses the clone given as `--repo`. When that clone doesn't hold the tools, `--source-dir` names one that does. `--package-dir` still works for packaging.

```sh
node check-unit.mjs houses/grimm --repo . --revision <full sha> --allow-new-form ...
SOURCE_DIR=<clone of KHAI-PLAYS> node --test check-unit.test.mjs
PACKAGE_DIR=<installed Opera Package> node --test check-unit.test.mjs
```

Install the dependencies first, with `npm ci --ignore-scripts` in `skills/khai-playwright`, `skills/khai-dramaturg` and `shared/lang-check` under `playmaking/opera`. If one is missing, the check says which folder needs it.

`v4.4-to-source.patch` holds the change to Tech Table's version 4.4. `record-in-pattern.patch` goes on top of it and is a separate proposal: once a Pattern holds the record of its evaluation, the check leaves that folder out, and it lets the Pattern's own Sourcebook point to its own findings and to nothing else there.

`loans-and-paths.patch` closes three gaps. The check now reads the lenders and the borrowed Personas from a Play's front matter, and it fails when `--lender` names another revision than the Play does. It refuses `--lender` for a Play that borrows nothing. And it works when `--repo` leads through a link or a short Windows name. The patch goes on top of the source version, before or after `record-in-pattern.patch`.

`any-home.patch` goes on top of `loans-and-paths.patch`. A House page may be a dramatic file such as a Place: the check looks at its chapters and wants it to name itself as owner. A Play names itself as owner too. It may borrow any file of a House or of another Play, and each one is compared with its pinned revision. A `repertoire.md` or a `sourcebook.md` is no exception. Only `owner`, `kind` and `uses` in the front matter borrow, or in the older form a line that begins with `Uses`. `source` names the evidence and borrows nothing. A link alone is no loan. When *Arc* or *Company* links a file outside the unit that `uses:` doesn't name, the check prints `HINT linked-not-borrowed`, and nothing fails. The index accepts such a House only with the change in `house-as-place/`.

`any-folder.patch` goes on top of `any-home.patch`. A Play's own Persona is found by its `type` in whatever folder it lies, and a folder `personas/` no longer fails a Play. The kind of a unit comes from its own page, `house.md` or `play.md`, and from the folder above it only if there is no page.

`playhouse.patch` goes on top of all of them, once step 5 of the rename is in ([`playhouse-rename/`](../playhouse-rename)). It knows only `playhouses/`, `playhouse.md`, `--kind playhouse` and `--combined-playhouses`. It also drops one expectation in test 13 that has been out of date since #521: the index no longer takes a plain link for a loan, and the comparison with the lent revision still fails as it should.

`require.patch` goes on top of `playhouse.patch` and changes only test 33: its invented Play now names itself as owner, as step 8 of the rename requires. It passes before and after that step.

The two test commands above are written for a POSIX shell. In PowerShell, set the variable first: `$env:SOURCE_DIR = '<clone of KHAI-PLAYS>'`.
