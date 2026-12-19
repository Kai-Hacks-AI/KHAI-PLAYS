# Position Obligations alignment

This Workshop applies the Owner's terminology decision prospectively. Position keeps **TO HOLD** and its six sections in order. **Obligations** replaces **Orders** in Position, with the original section text preserved. Plan · **TO DOIT** retains **Orders**. [Owner decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/69#pullrequestreview-6423416136)

| Contract | Contribution |
| --- | --- |
| [Position · Obligations](references/position.md#obligations) | Obligations and conditions arise from holding standing, irrespective of a particular undertaking. |
| [Plan · Orders](references/plan.md#orders) | Commitments, responsibilities and handoffs arise from a particular undertaking. |

The checker still derives headings from the selected reference, so the change needs no engine special case or alias. The shared engine, both CLI entry points and the other eight reference contracts are byte-identical to [the merged nine-type Workshop at `ec47529`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/ec475291abcd20b12b41275dec4978cd2bd42c4b). Process continues to use **Effect** and Pitch continues to use **Echo**.

[Deciding Authority](work/deciding-authority.md) demonstrates the renamed heading with the same authored standing and obligations. Its ownership link points back to the original Position Workshop. The copied [selection guidance](references/choosing-material.md) names the distinction at the point of choosing a type. It uses the staged nine-type guidance from [the ferry evaluation](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/69) as its source. That evaluation retains the original authored deliveries, staged inputs and historical findings at their recorded revisions.

## Regression and compatibility

Run from the Workshop directory with Node.js 24.

```sh
npm ci --ignore-scripts
npm test
npm run typecheck
node scripts/check-object.ts --type position work/deciding-authority.md
```

The previous 108 tests remain in the suite, with the expected Position headings updated to match the prospective reference. One new mixed-batch test rejects Position with **Orders** and Plan with **Obligations** and confirms that valid files of both types still pass in the same batch.

The [verification record](verification.json) gives source revisions, digests and line-specific diagnostics. Both LF and CRLF assemblies passed 109 tests and strict TypeScript checking, a 69-object mixed batch and nine explicit type challenges. The accepted inputs include the 24 unedited authored files from both ferry arms. The historical *Deciding Authority* and *Bauherr* still declare Position and use **Orders**. Under the prospective reference they produce the expected unexpected-heading and missing-**Obligations** diagnostics, alongside eight previously recorded older-file rejections. Compatibility was checked on temporary copies. Historical inputs were not migrated.

## Alignment route

This is a separate Workshop Rehearsal against the merged nine-type baseline. The Owner can review the reference change, the amended example, the selection guidance and compatibility evidence together. The proposal leaves production unchanged and keeps PR #69 as historical authoring evidence. Any later production adoption can take the reviewed contract and its regression expectation through a separate PR. Performance remains a separate Owner review decision.
