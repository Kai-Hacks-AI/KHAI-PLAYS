# Nine-type checker alignment

This Workshop assembles the shared Playwright structural checker at [`2976655`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/29766554b68b9620454c059bb3edc69c386d4603). It keeps the six [production references](../../skills/khai-playwright/references) and adds the frozen [Position](../position-to-hold/references/position.md), [Process](../process-to-idle/references/process.md) and [Pitch](../pitch-to-tune/references/pitch.md) references. The only engine change is adding the three literal types to its registry. The normal reference loader continues to derive the ordered, nonempty sections from each reference.

| Type | Ordered sections |
| --- | --- |
| [Position](references/position.md) | Taxonomy, Owner, Has, Orders, Loses, Drives |
| [Process](references/process.md) | Taxonomy, Owner, Initiated by, Direction, Lever, Effect |
| [Pitch](references/pitch.md) | Taxonomy, Owner, Tenor, Undertow, Nerve, Echo |

These three contracts require nonempty YAML `title` and their literal `type`. The checker also retains nonempty Play `description`, optional Play `voice` and the existing Plan target verdict syntax. It checks structure. Decisions about standing, causal change and expressive scope remain with the material and its performers.

## Run the Workshop

From this directory on Node.js 24:

```sh
npm ci --ignore-scripts
npm test
npm run typecheck
node scripts/check-object.ts ../position-to-hold/work/deciding-authority.md ../process-to-idle/work/accumulation-under-limited-release.md ../pitch-to-tune/work/quiet-vigilance.md
node scripts/check-object.ts --type process ../process-to-idle/work/accumulation-under-limited-release.md
```

In a mixed batch the CLI selects each reference from the declared YAML type. With `--type`, every input is challenged against that type and must still declare it. The path-only Persona wrapper keeps its existing arguments, output and reminder. Exit codes remain 0 for success, 1 for invalid authored input, 2 for unreadable files and 3 for usage or reference errors. A batch continues through input errors. Reference errors take precedence over invalid input, then unreadable files.

## Verification

The [verification record](verification.json) lists the nine frozen reference blobs and SHA-256 digests, the tested archive paths and the outcomes. On Windows with Node.js 24.20.0, all 94 baseline tests passed. The same 94 test names are retained in the 108-test Workshop suite. The two existing unsupported-type cases now use `sourcebook`, since `process` is supported. The 14 added tests cover the three complete contracts, explicit challenges, mixed LF and CRLF inputs, malformed or missing metadata, section failures, and the Effect/Echo distinction. All 108 tests and strict TypeScript checking passed in both LF and CRLF assemblies.

Each assembly passed 46 authored objects as one mixed batch and again in nine explicit-type batches. This includes the 21 objects used in [PR #62's compatibility check](../shared-checker-harmonisation/verification.json), all 20 objects in [*The Tables Are Set*](../playwright-country-hotel-wedding/structural-results.json) including Tender, the three frozen Workshop examples, and one Position and one Pitch from the archived *Die Glocke von Concordia*. The check used temporary LF and CRLF copies of the committed inputs. The individual source digests and line-specific diagnostics are recorded for reproduction.

## Compatibility with older material

- The archived *Eight Seconds of the Way Here* Play lacks `type: play`. Its three earlier Plots, one Process and one Pitch lack YAML front matter. The earlier Teacher Position in *One Clean Sheet* also lacks YAML front matter. Those files returned invalid-input diagnostics.
- The archived *Der Guß in die Grube* already declares `type: process`. Its historical **Echo** produced an unexpected-heading diagnostic and a missing **Effect** diagnostic. The same archive's Position **Bauherr** and Pitch **Entfesselte Glut** passed. Pitch continues to require **Echo**.
- The eight selected older files returned the expected exit code 1 as a batch in both line endings. Archive checks use the committed bytes as their source. All archived material remains in place.

## KAAL GUIDES and HOSTS

The Workshop is a checker package. For the environment investigation, the Skill validation target was an assembled copy of the unchanged production Playwright Skill. A fresh consumer install used the repository's [KAAL setup](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/5a8b6a99dfe660bfd81fad0a2963048b34881f18/.kaal/README.md), GUIDES `0.0.1-rc.0` with its pinned SHARES dependency, and the hash-locked `skills-ref==0.1.1` validator in a Windows virtual environment. HOSTS `0.0.1-rc.1` was installed separately to observe the Windows executions through `runNode` and `runArgv`. The published GUIDES package uses its own process calls and declares SHARES as its dependency. Installing HOSTS leaves the stock GUIDES launcher behavior in place. [GUIDES source inspected](https://github.com/Kai-Hacks-AI/KAAL/blob/caab37edbed7d0958a931293e5862c4099669336/packages/kaal-guides/13-source/skills/kaal-guides/scripts/kaal-guides.ts)

- Stock `verify self` passed two of four cases. Stock `verify skill` returned exit 3 before rule results because its reporter path reached Node's ESM loader as `c:` instead of a `file:` URL.
- Running the installed rule suite through HOSTS with a `file:` reporter URL reached all seven rules. The six other rules passed. Windows application control prevented the generated `agentskills.exe` from starting, so the conformance rule had no result. Running the pinned upstream validator's Python entry point separately returned exit 0.
- HOSTS's OS self-test reported 60 pass, five failures in link-related cases and five skips in the managed Windows session. HOSTS reaching a process and the child returning success are separate observations. The stock GUIDES command has no passing result on this host.

These observations concern the installed tools and the unchanged Skill. The Workshop carries no GUIDES or HOSTS runtime dependency. Production adoption and archive migration are outside this change.
