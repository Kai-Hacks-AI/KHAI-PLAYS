# The test of the installed package (1524, for #441 and #455)

The Owner made it [mandatory](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/442) on 26 December: 35 of 35 on the *installed* package, on Windows and on Linux. It never ran, because the package didn't build.

**On Linux it passes now, 35 of 35,** on the Rehearsal of #442 at `f881c790175a9f9ec09dea9000c93d2006d25f5f`, with Node 24.24.0.

**The test itself had to change first.** As it was written, it gave 33 of 35. Both failures were in the test and not in the package: the source tree gave the same two. The Opening of [#536](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/536) had turned a rule round. Since then a Play names itself as its owner, and before that it wasn't allowed to name one.

| Test | Before | Now |
|---|---|---|
| C5, a file that names another Play as its owner | one finding | two: it also counts as a loan without a revision |
| C5b, a Play that names an owner | refused | itself is right, another Play is refused |

We checked it back through history: 35 of 35 at `4d3de6b`, the last state before #536, and 33 of 35 from `84adb39` on, its merge.

## On Windows, before the Closing

After the Closing the two files can't be changed any more. So a failure on Windows should show up before it. In a clean clone at `f881c790175a9f9ec09dea9000c93d2006d25f5f`, with `$T` as an empty folder and `$Tests` as the folder `structural-relations` of our branch:

```powershell
foreach ($f in 'skills/khai-playwright','skills/khai-dramaturg','shared/lang-check') { npm ci --ignore-scripts --prefix "playmaking/opera/$f" }
node playmaking/opera/company/build.mjs
node --test playmaking/opera/company/build.test.mjs
npm pack ./playmaking/opera/company/dist --pack-destination $T
Set-Location $T
npm init -y
npm install (Get-ChildItem *.tgz).FullName
$env:PACKAGE = "$T\node_modules\@kaihacksai\khai-plays-opera"
node --test "$Tests\front-matter.test.mjs"
```

Expected: 40 files, 4 of 4, 35 of 35. The installation gets 70 public packages from npm. On Linux the same commands work with `export PACKAGE=…`. No model is called.

## What becomes of the two issues

- **#455, the package can't be built: no further patch is needed.** The three causes that Tech Table lists in [1493](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8156152928) are all in #586, and the fourth, the Dramaturg's casting, is covered in advance. It is done with the Opening of #442.
- **#441, the language check: only this test was missing.** It is done when Windows passes as well.

The Owner also spoke of macOS for the day a package is published. That stays open, and nobody publishes one now.
