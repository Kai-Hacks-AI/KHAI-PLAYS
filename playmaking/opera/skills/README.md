# OPERA Skill references

The Dramaturg maintains the canonical [Sourcebook · LORE](khai-dramaturg/references/sourcebook.md). The [Playwright copy](khai-playwright/references/sourcebook.md) and [Director copy](khai-director/references/sourcebook.md) distribute that same text with each Skill so its local link works in a standalone installation, including offline. The Playwright path also preserves the existing Sourcebook entry point.

Edit the Dramaturg file when LORE changes, then regenerate both distributed copies from it in the same change. From this directory in a POSIX shell, copy and compare the files.

```sh
canonical=khai-dramaturg/references/sourcebook.md
cp "$canonical" khai-playwright/references/sourcebook.md
cp "$canonical" khai-director/references/sourcebook.md
cmp "$canonical" khai-playwright/references/sourcebook.md &&
  cmp "$canonical" khai-director/references/sourcebook.md
```

Include the Skill's full directory when installing it. A reference can be read locally without any other Skill being present.
