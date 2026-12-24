# OPERA Skill references

The Dramaturg maintains the canonical [Sourcebook · LORE](../shared/sourcebook/sourcebook.md), which lives in `playmaking/opera/shared/sourcebook/`. The [Director copy](khai-director/references/sourcebook.md), [Dramaturg copy](khai-dramaturg/references/sourcebook.md) and [Playwright copy](khai-playwright/references/sourcebook.md) are derived copies, each declared in its Skill's `shared.json`. They distribute that same text with each Skill so its local link works in a standalone installation, including offline. The Playwright path also preserves the existing Sourcebook entry point.

When LORE changes, update the canonical shared asset and every derived copy together in the same transition — no copy changes alone. From this directory in a POSIX shell, copy and compare the files.

```sh
canonical=../shared/sourcebook/sourcebook.md
cp "$canonical" khai-director/references/sourcebook.md
cp "$canonical" khai-dramaturg/references/sourcebook.md
cp "$canonical" khai-playwright/references/sourcebook.md
cmp "$canonical" khai-director/references/sourcebook.md &&
  cmp "$canonical" khai-dramaturg/references/sourcebook.md &&
  cmp "$canonical" khai-playwright/references/sourcebook.md
```

Include the Skill's full directory when installing it. A reference can be read locally without any other Skill being present.
