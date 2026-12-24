# Transitions

Land a transition as `delivery/transitions/<commission>.json`. List at least two affected units and every changed path. A transition that includes an OPERA Skill unit may also update `playmaking/opera/skills/README.md`. Delivery paths stay in Rigging.

Each `before` and `after` value is a 40-character Git blob ID or `null` for an absent file. The before values must match the baseline commit in default branch history. Existing files keep their mode and new files use mode `100644`. A reverse transition uses `kind: "transition"` and adds `reverses` with the path of the consumed transition. Swap each before and after value. Restored files recover the original mode.

For example, `delivery/transitions/share-example.json` could contain the following.

```json
{
  "kind": "transition",
  "commission": "share-example",
  "units": ["playmaking/opera/skills/example", "playmaking/opera/shared/example"],
  "baseline": "0123456789abcdef0123456789abcdef01234567",
  "changes": [
    {
      "path": "playmaking/opera/skills/example/references.md",
      "before": "1111111111111111111111111111111111111111",
      "after": "2222222222222222222222222222222222222222"
    },
    {
      "path": "playmaking/opera/shared/example/source.md",
      "before": null,
      "after": "3333333333333333333333333333333333333333"
    }
  ]
}
```

Use `node delivery/scripts/manifest.mjs verify <manifest-path> <default-tip> [proposed-commit]` to validate the record and, with a proposed commit, its complete work diff.
