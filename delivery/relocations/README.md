# Relocations

Land the JSON at `delivery/relocations/<destination-unit>/<commission>.json`. Use a commit from the default branch's history for `baseline`. List every file move and keep its Git mode. Each `edits[].from` names a moved source file. Apply its prefix pairs in order to the file's bytes. The inverse pairs, applied in the opposite order, must restore the original bytes. Evidence and Raw records move byte-identically. The checker recomputes affected Raw digests as part of verification.

List links to the moved paths under `consumers` by giving the paths of the files that contain them. The checker compares those files with the baseline. Record the completed moves in `playmaking/opera/company/relocations.md` through a separate Company commission.

For example, `delivery/relocations/playmaking/opera/evaluation/example/move-example.json` could contain the following.

```json
{
  "kind": "relocation",
  "commission": "move-example",
  "baseline": "0123456789abcdef0123456789abcdef01234567",
  "moves": [
    { "from": "plays/example/README.md", "to": "playmaking/opera/evaluation/example/README.md" }
  ],
  "edits": [
    { "from": "plays/example/README.md", "prefixes": [["plays/example/", "playmaking/opera/evaluation/example/"]] }
  ],
  "consumers": ["playmaking/opera/company/catalogue.md"]
}
```

A reverse uses the same keys plus `reverses`, the repository-relative path of the consumed relocation, and sets `kind` to `reverse`. Use the return destination in its filename. Swap all move endpoints, key each edit by its new source, and swap and reverse the prefix pairs. Use a current baseline that contains the original move's output. List current consumers of the paths being moved back.

Run the helper from the repository root. Generation takes a JSON array of move objects and a JSON array of ordered prefix pairs. It applies the map to eligible moved files where it changes bytes. Review the output and fill in its consumer list before landing it.

```sh
node delivery/scripts/manifest.mjs generate <commission> <baseline> <moves.json> <prefixes.json>
node delivery/scripts/manifest.mjs reverse <original-manifest-path> <commission> <default-tip> [consumers.json]
node delivery/scripts/manifest.mjs verify <manifest-path> <default-tip> [proposed-commit]
```

`verify` reads the manifest from the supplied tip or from its local file before landing. Supply a proposed commit to check the complete work diff against the tip before Closing Casting.
