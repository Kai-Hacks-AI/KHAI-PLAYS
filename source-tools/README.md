# Tools from the source, without a package

The acceptance script `check-unit.mjs` asks for the folder of an installed Opera Package. The Owner took the package off the way to content on 26 December 2026, and it can't be built once the new language check has opened. This script makes a folder in the same shape that starts the tools straight from the source.

```sh
node make-source-tools.mjs <clone of KHAI-PLAYS> <new folder>
node check-unit.mjs houses/grimm --repo . --revision <full sha> --package-dir <new folder> ...
```

Install the dependencies of the three tools first, with `npm ci --ignore-scripts` in `skills/khai-playwright`, `skills/khai-dramaturg` and `shared/lang-check` under `playmaking/opera`. Make the new folder outside the clone, because the acceptance script stops when the clone isn't clean.

It can go as soon as `check-unit.mjs` finds the source by itself.
