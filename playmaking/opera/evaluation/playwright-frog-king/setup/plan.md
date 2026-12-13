# Playwright evaluation plan

Prepared for execution-readiness review. The only OPERA Skill under evaluation is Playwright.

## Commission

Every arm receives the prompt from [the definition](../evals.json) and the identical German text of the Brothers Grimm’s *Der Froschkönig oder der eiserne Heinrich*, KHM 1, seventh edition, Göttingen, Dieterich, 1857, pp. 1–5. The [fixture](../source/khm-001-1857.txt) is the original German from [Wikisource revision 3433594](https://de.wikisource.org/w/index.php?oldid=3433594&title=Der_Froschk%C3%B6nig_oder_der_eiserne_Heinrich_%281857%29), with page markers and bibliographic attribution.

> Adapt the supplied 1857 *Der Froschkönig oder der eiserne Heinrich* into a short, playable stage work in the Grimms’ Märchenton. Adapt the whole tale. Deliver the play so a separate LLM acting as Director can stage it from the material you provide.

Pass only the prompt, source and the support specified for each arm to its authoring session. Keep the definition, grader material, pilot outputs and other OPERA Skills outside that session. Collect each session’s deliverable under `work/` in the evidence directory. The author may choose the form of the play.

## BASS inputs

| Arm | Inputs beyond the shared commission and source |
| --- | --- |
| Bare | None |
| Agents | A [Playwright-scoped AGENTS.md](AGENTS.md) staged at the working root. The pinned source branch has no package entry instructions, so this is a navigation fixture for this evaluation. |
| Skill | Agents inputs plus the isolated Playwright folder at `skills/khai-playwright/`. |
| Script | Unavailable. The complete pinned Playwright tree contains `SKILL.md` and 12 Markdown references. Record its cells as UNKNOWN and leave the four-arm comparison incomplete. |

For the available arms, prepare three fresh sessions per arm with the same model settings and tools. Keep their work areas separate and record the runtime, settings, and tools it exposes. Record any use of materials from a higher arm as an observation. Select and record the runtime before any execution.

## Pins

Playwright uses the PR #41 source commit `06935362f60d59d3bffe6b17ff6c21c115ec8673` and Git tree `07055eb86797278daaa689b8db8bd8f04bc97692` for `playmaking/opera/skills/khai-playwright`. The [file manifest](skill-files.sha256) covers the entire 13-file isolated Skill. The setup archive is an evaluation fixture. Publication evidence must bind to the actual packed OPERA artifact.

Stage a fresh checkout of the pinned commit, copy just the named Skill folder to a fresh directory as `khai-playwright/`, and from that directory run the following with GNU tar. Compare SHA-256 values with `kaal.digests` in the definition before any sessions start.

```sh
sha256sum -c /absolute/eval/path/setup/skill-files.sha256
LC_ALL=C tar --format=ustar --sort=name --mtime=@0 --owner=0 --group=0 \
  --numeric-owner --mode='u=rwX,go=rX' -cf - khai-playwright | gzip -n > skill-fixture.tar.gz
sha256sum skill-fixture.tar.gz /absolute/eval/path/setup/skill-files.sha256 \
  /absolute/eval/path/setup/AGENTS.md /absolute/eval/path/source/khm-001-1857.txt
```

Record the SHA-512 SRI of the exact `evals.json` bytes before execution and preserve its byte-for-byte snapshot with any subsequent results. Check the definition with `kaal-guides verify eval <location> --definition` from the pinned GUIDES consumer.

## Grading

Give the evaluator anonymized authored outputs and the pinned source. Grade source fidelity against the opening loss and bargain, the promise enforced at court, the wall transformation, and the carriage coda with three bands. For Märchenton, cite specific spoken phrasing and explain what its rhythm, repetition, images or direct speech contribute to the action.

For playability, first ask the evaluator to read only the authored delivery as an LLM Director. Have it cite where it would begin, sketch the scene order and transitions, identify who learns what and when, and mark the events it must preserve and the staging choices it can make. It must identify any gap it would have to repair. Use that written reconstruction as evidence for the playability assertion. A separate staging run is outside this Playwright-only evaluation.

Record each assertion and its evidence alongside the three anchored scores in the definition. Record use of conventions such as a Sourcebook or a wired Pattern as observations. The [calibration pilot](../pilot/calibration.md) gives a strong and a theatrically weak playable example.

## Preparation evidence

GUIDES `0.0.1-rc.0` passed self-verification (4/4 cases), the isolated Playwright Skill, and the evaluation definition. The skill check emitted the advisory for Playwright’s declared CC-BY-NC-SA-4.0 licence against the KAAL MIT default. The definition verified here has SHA-512 SRI `sha512-r8/9+KhYpU7TRG8dS4iP2/6BspXFTIYXfImUWLPAOX9wkdEjUw5mm0a1zlo1xpEwCOVEmPlpVZu8sRuZmEIzsg==`.
