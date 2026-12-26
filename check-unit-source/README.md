# The acceptance check finds its tools in the source

`check-unit.mjs` used to ask for the folder of an installed Opera Package. This draft takes the tools from the source instead, so the helper in `source-tools/` is no longer needed. Without an option it uses the clone given as `--repo`. When that clone doesn't hold the tools, `--source-dir` names one that does. `--package-dir` still works for packaging.

```sh
node check-unit.mjs houses/grimm --repo . --revision <full sha> --allow-new-form ...
SOURCE_DIR=<clone of KHAI-PLAYS> node --test check-unit.test.mjs
PACKAGE_DIR=<installed Opera Package> node --test check-unit.test.mjs
```

Install the dependencies first, with `npm ci --ignore-scripts` in `skills/khai-playwright`, `skills/khai-dramaturg` and `shared/lang-check` under `playmaking/opera`. If one is missing, the check says which folder needs it.

`v4.4-to-source.patch` holds the change to Tech Table's version 4.4. `record-in-pattern.patch` goes on top of it and is a separate proposal: once a Pattern holds the record of its evaluation, the check leaves that folder out, and it lets the Pattern's own Sourcebook point to its own findings and to nothing else there.
