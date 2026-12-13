# KAAL consumer

Use this directory to install KAAL GUIDES for KHAI PLAYS Agent Skill development. The npm project is private. OPERA's package and Skill files live under `playmaking/opera/`.

## Install and verify

Use Node.js 24 and Python 3 with `venv`. The consumer was tested on Linux with Node.js 24.24.0, npm 11.21.3, and Python 3.12.16. From the repository root, run these commands in a POSIX shell.

```sh
cd .kaal
npm ci --ignore-scripts
python3 -m venv .venv
.venv/bin/python -m pip install --require-hashes --no-deps -r agentskills-requirements.txt
export PATH="$PWD/.venv/bin:$PATH"
command -v agentskills
npm exec --offline -- kaal-guides verify self
```

Self-verification must report `PASS` with four cases passed and exit code 0. If a new shell cannot find `agentskills`, repeat the `PATH` export from `.kaal/`. On Windows PowerShell, use `py -3 -m venv .venv`, `& .\.venv\Scripts\python.exe -m pip install --require-hashes --no-deps -r agentskills-requirements.txt`, and `$env:Path = "$PWD\.venv\Scripts;$env:Path"` for the validator setup.

The root [agent instructions](../AGENTS.md) lead to the installed package's [agent instructions](node_modules/@kaihacksai/kaal-guides/AGENTS.md). Read the delivered Skill through that entry and use its own references and scripts.

## Artifact provenance

| Field | Verified value |
| --- | --- |
| Package | `@kaihacksai/kaal-guides@0.0.1-rc.0` |
| KAAL source commit | `62cfef8dac556cdffaee5dbdf0353d1ef449441a` |
| Content integrity | `sha512-48TxGCokz/wRcRQEECPYv1EDmcu04BKmhSoGWM2dCJow6d1pXzWSoq1iQMPS7YXHX0YDsP0JSIVm4T/7WpCZnw==` |
| Tarball integrity | `sha512-+Z0+WzHGaCoF/e+zBMnelbDIKmlaJ8f5NRkWGRVSQoNYxDXPms0tVI+lp6UWpjJ67DzjZhhy4PXmcT48JebJzw==` |

The [lockfile](package-lock.json) pins GUIDES and SHARES to npmjs with their tarball integrity values. The GUIDES pins come from [KAAL #5113](https://github.com/Kai-Hacks-AI/KAAL/pull/5113) and its [delivery record](https://github.com/Kai-Hacks-AI/KAAL/blob/296148de8bc82d682c9cca5613a802a0cca5dec5/packages/kaal-guides/20-learnings/rehearsals/RH3/runs/261213-01/delivery.json). The [validator requirements](https://github.com/Kai-Hacks-AI/KAAL/blob/62cfef8dac556cdffaee5dbdf0353d1ef449441a/engineering/.kaal/ci/agentskills-requirements.txt) come from the same KAAL source commit.
