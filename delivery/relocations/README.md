# Relocation manifests

Land each manifest through its own Rigging PR at
`delivery/relocations/<destination unit>/<commission>.json`. Keep the manifest
after the relocation as the record of authorization. The [JSON schema](manifest.schema.json)
covers the serialized shape. The relocation verifier checks it against Git and the unit registry.

```json
{
  "baseline": "0123456789abcdef0123456789abcdef01234567",
  "moves": [
    { "from": "plays/example/notes.md", "to": "patterns/example/notes.md" }
  ],
  "edits": [
    { "file": "plays/example/notes.md", "prefixes": { "plays/example/": "patterns/example/" } }
  ],
  "consumers": ["plays/example/README.md"]
}
```

Name edit files as they exist before the move. A prefix map replaces literal
UTF-8 byte sequences wherever they occur, taking the longest match at each
position and scanning the original bytes once. Each listed edit must change
its file, and every changed byte must follow from its map. Preservation rules
apply at both names of a moved edit. Consumers are watched for staleness and
need their own edit entries if they change. Digest verification covers every
post-move `raw-sha256.txt` in a unit touched by a move or edit.

Run these commands from the local repository, supplying explicit commit refs.
Each reads the approved manifest from the supplied current Repertoire commit.

    node delivery/scripts/verify-bytes.mjs <manifest-path> <current-repertoire> <proposed-head>
    node delivery/scripts/verify-scope.mjs <manifest-path> <current-repertoire> <proposed-head>
    node delivery/scripts/verify-sync.mjs <manifest-path> <current-repertoire> <proposed-head> <incoming>
    node delivery/scripts/verify-relocation.mjs <manifest-path> <current-repertoire> <proposed-head> [incoming]

`verify-relocation` checks a complete relocation against current Repertoire.
Supply the incoming Repertoire commit for a Sync to apply the additional Sync
tree rule. Each command emits one `kaal-shares/result@1` object and exits
with 0 for pass, 1 for refusal, or 2 when it cannot judge.

## Checker integration

The current checker executes its CLI on import and has no exports. Checks
that reach a missing checker rule report `UNKNOWN` until integration after
R1b. The runner accepts a rules object for that integration. It needs these
checker functions:

- `owningUnit(path, legacy)` and `isSlug(commission)`
- `preservationAt(tree, unit, readBlob)`, returning a protected-path predicate
- `checkCaseCollisions(changedPaths, tree)`, using the full tree map
- `validateDigest(path, tree, unit, readBlob)`, returning validated records
  with `resolved` and `sha256` fields

Give the digest and preservation rules a blob reader so they can work on Git
fixtures. Expose hashes through `readDigest` for `validateDigest` to return.
The adapter passes a map of paths to Git tree entry headers and a function
that returns raw bytes for a blob ID. It translates checker refusals into
`RelocationFailure`.

## Rollback

Keep the Owner-only recovery ref at the forward baseline. Generate a reverse
manifest with `reverseManifest(forward, { manifestPath, reversePath, current,
head, git, rules })`, passing the pre-relocation Repertoire commit as
`current` and the landed relocation commit as `head`. Land the reverse
manifest through Rigging and verify it through the same controls. The reverse
manifest uses the landed commit as its baseline. Generation checks that
inverse prefix maps reproduce the original bytes. The reverse manifest must
address a single registered destination unit, just as a forward manifest does.
