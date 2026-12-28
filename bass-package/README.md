# The pinned package of the first BASS evaluation, rebuilt (item 697)

**The package itself is not in GitHub,** because no binary is. Whoever needs it builds it with the commands below and puts it into this folder on the own machine. `bass-run/bass.mjs` compares its hash before each step.

`kaihacksai-khai-plays-opera-0.0.0-draft.0.tgz` is built from commit `7596e722ddfce01035a4bad5818ded6781872acc` with the unchanged builder, on Linux with Node 24.24.0. Its SHA-256 is the one pinned in `evals.json`:

`8b76c812d71333c9d8eb506f2f9f71923aba621c8de3476f1a3a98dc1eeed547`

npm 10.9.9 and npm 12.2.3 give the same file. The build on Windows gives `74f29e49a5e586bb1ef4dba8c47b35243edecee79d8f82d8125860d732c1b8e8`, because five scripts have no executable bit there. All 40 files are identical byte for byte.

To repeat it on Linux, with `umask 022`:

```sh
git worktree add --detach src 7596e722ddfce01035a4bad5818ded6781872acc
for unit in skills/khai-playwright skills/khai-dramaturg shared/lang-check; do
  (cd "src/playmaking/opera/$unit" && npm ci --ignore-scripts)
done
cd src/playmaking/opera/company && node build.mjs && npm pack ./dist
```

To see the Windows hash, take the executable bit away from every file in `dist/` before `npm pack`. With `umask 077` the hash is different again.

Nobody has run the package. This folder starts nothing.
