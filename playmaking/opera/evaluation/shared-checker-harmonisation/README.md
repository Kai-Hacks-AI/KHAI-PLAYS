# Shared checker harmonisation

This Workshop extends the shared structural checker from Persona, Place and Piece to Plot, Plan and Play. It starts from [`73d5ddf`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/73d5ddf84402c2d248297860da030f6bd794f788) and stages byte-identical copies of the [adopted elementary references](../../skills/khai-playwright/references), [frozen Plot](../plot-to-cast/references/plot.md), [frozen Plan](../plan-to-doit/references/plan.md) and [frozen Play](../play-enacts/references/play.md). The package is self-contained for review. Production material and archived works retain their existing files.

## CLI and contracts

Run from this Workshop directory on Node.js 24 or later.

```sh
npm ci --ignore-scripts
node scripts/check-object.ts persona.md place.md piece.md plot.md plan.md play.md
node scripts/check-object.ts --type plan plan.md
npm test
npm run typecheck
```

The canonical CLI derives a reference from each file's YAML `type`. With `--type`, a different or missing declaration fails the challenge. One engine reads the complete ordered chapter list from the selected reference's six level-two headings and requires content under each. All types require textual `title` and `type`. Play also requires a nonempty textual `description` and accepts optional `voice`. The language and sentence count of the description remain editorial judgments.

In Plan, write each target as a Markdown list item under `## Targets`, starting with one of `[ ]`, `[x]`, `[F]`, `[W]` or `[-]`, then result text. A verdict is a plain-text or inline-code token followed by whitespace or the end of the paragraph. An empty, whitespace-only or single-character bracket token at the start of the result is checked as a second marker. Repeated and unknown markers there are errors. Markdown links and ordinary bracketed prose remain available, including bracket tokens later in a sentence. Use an escaped opening bracket, as in `\[X]`, for a literal short label at the start of a result.

The checker accepts any mixture of verdicts, including all open or all settled. It checks marker syntax and the presence of result text. Reviewers judge whether a verdict has evidence, whether the undertaking succeeded, and whether the objects can be played as authored.

The path-only `node scripts/check-persona.ts persona.md` wrapper retains its arguments, diagnostics and successful batch reminder. Exit codes remain 0 for success, 1 for invalid authored input, 2 for unreadable files and 3 for usage or reference errors. A batch continues through input errors. A reference error takes precedence over invalid input, and invalid input takes precedence over an unreadable file.

## Verification

The [verification record](verification.json) identifies the baseline, tested files and results on Windows with Node.js 24.20.0. All **94 tests** and strict TypeScript checking passed in both an LF package and a package checked out with `core.autocrlf=true`. The 78 original test cases remain. Two unsupported-type cases now use `process` because `plot` is supported. The legacy Persona test file is byte-identical to the baseline. The 16 added cases cover all six contracts, a mixed batch with both line endings, explicit challenges, Plot Aim and Persona Action, Plan verdict syntax and the boundary with result prose and links, and the Play description and optional voice.

The CLI passed **21 archived objects** in one mixed batch and again in six explicit-type batches, with each archived input tested in LF and CRLF. This covers the 11 standalone aligned objects in the Plot, Plan and Play Workshops and the 10 elementary objects from *Eight Seconds of the Way Here*. Casting excerpts, progress illustrations and performance transcript files are supporting documents. Their prose and tables are outside the object contract.

## Compatibility with older material

- **Persona, Place and Piece.** The adopted contracts and legacy Persona invocation carry forward unchanged. Earlier elementary files lacking the already-required metadata still need it when adopted.
- **Plot.** A pre-alignment file may need YAML `title` and `type: plot` and a review of its `Action` material when migrating to `Aim`. Changing the heading alone cannot establish reusable forces or open outcomes.
- **Plan.** Older Plans may need `title`, `type: plan`, and normalized per-target verdict syntax. Preserve the observed results and inherited progress when revising a Plan for a Play.
- **Play.** Existing shelf entries with `title` and `description` need an explicit `type: play` for this CLI. Preserve the description and optional voice. An explicit type challenge still requires the YAML declaration.

The four archived pre-alignment Plot and Play files from *Eight Seconds of the Way Here* were checked as a compatibility batch. They returned exit 1 for missing Plot front matter or missing Play `type`, as expected. The checker leaves their bytes intact and never infers type from a filename.
