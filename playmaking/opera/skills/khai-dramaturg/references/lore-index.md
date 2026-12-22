# LORE index and query

Use Node.js 24 and Git. From the Dramaturg Skill directory install the locked dependencies with `npm ci --ignore-scripts`. Run these scripts against a supplied repository. The scripts read tracked Markdown at a full commit SHA and write JSON to standard output. Save the output outside the authored holdings when you need to reuse it.

```sh
node scripts/build-lore-index.ts --repo "$REPOSITORY" --revision "$REVISION" > lore-index.json
node scripts/query-lore.ts --index lore-index.json --kind publication --key 'doi:10.1037/0022-3514.81.1.33'
node scripts/query-lore.ts --index lore-index.json --kind claim --key 'playmaking/opera/foundations/common-pool-governance.md#self-governance'
```

The default scan covers authored `playmaking/` and `plays/` holdings. It skips Skills, evaluations, rehearsals, and vendored copies. Repeat `--scope <repository-path>` for explicit scopes, including fixture directories when evaluating. Repeat `--lender <snapshot-json>` with `name`, local `repo`, full commit `revision` and optional list `scope`. The borrower declares `- Lender: <name> at <full Git SHA>` in Estate, Owner or LORE Origin. If a supplied revision differs, the index reports both revisions and leaves the dependency unresolved even if the supplied snapshot contains the target. The scripts do not fetch external holdings.

Query with `--kind researcher|publication|claim|authored` and `--key <identity-or-address>`. To compare a proposed bibliography, pass `--record <json-file>` with `authors` as ordered credited names, `title`, `year` and optional `id`. ORCID matches and documented author credits are exact identities. Equal unverified names and bibliographic fallbacks are leads. A fallback key with more than one declaration needs an identity decision before dependent work can rely on it. Review the specific declarations before changing a citation.

Read each trace's `definite` and `optional` address lists together with its edges. The same address can be reached through both. The reverse trace from a claim reveals direct encodings and transitive consumers. Shared ancestry retains the routes through the claims and publications that connect related work. An affected section also reaches any consumer that selected its whole file. Review `unresolvedAddresses`, diagnostics and coverage gaps before reporting completeness.

Exit code 0 means the invocation completed without validation findings. Code 1 keeps the JSON output and flags findings to review. Code 2 means the invocation or root snapshot could not be read. An older Sourcebook without metadata, or an inaccessible lender, limits coverage even when reachable branches resolve. Rebuild the index at a new revision after editing the owning files. Keep the index as derived output.
