OPEN: the OPERA package builds again (#442)

Position: Impresario, OPERA package build Opening proposed | two files as you approved them in #586, unchanged since | for the Owner: approve, or say what is missing

**With your approval the OPERA package can be built again.** It has failed since 26 December, because the builder rewrites whole paragraphs and three of them had changed in the Skills.

**What lands,** 3 files: the builder and its test, as you approved them in [#586](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/586), and the mark that the registration is used up.

- **The three paragraphs** match again.
- **The Dramaturg can't break it any more in this way.** Each command in its guide that names one of its scripts leads to the built file, wherever it stands. So the coming casting script is covered already.
- **The Playwright and the language check still can.** Their paragraphs have to match to the letter. Whoever changes one sees it only when somebody builds, because no check runs the build, as you decided.

**What it doesn't do:** it publishes no package and doesn't settle whether KAAL's packages replace this one later.

**A way back:** a plain revert. Nothing else on `repertoire` uses these two files.

<details><summary>Packing list</summary>

- **Head:** `<full SHA>`, on `repertoire` at `<full SHA>`
- **Approved:** the content in [#586](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/586) at `d77c8ce3dd785eb5b3a94f59cc1b361b4164369d`, compared with this head: <no difference>. The Closing in <#…>
- **Checks:** 40 files built, 4 of 4 tests of the builder, 35 of 35 tests of the installed package: Linux, Node 24.24.0, and <Windows>. The delivery route: <…>

| File | SHA-256 |
|---|---|
| `build.mjs` | `763a17fb78d8dd8519bf28c69403f0a1719eefd92e59dae67684185cfa6a4f25` |
| `build.test.mjs` | `bdedd08e8bbf54d8a2b4760f04edc9ed669b78c2502f68023b62db16e91f5203` |

</details>

For the Owner, a trunk that can be packed again, whenever somebody travels. The Impresario
