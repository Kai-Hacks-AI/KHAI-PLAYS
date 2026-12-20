# Retrospective Deterministic Structural Compliance — Run `261215-01`

Deterministic verification conducted against the pinned PR #48 `khai-playwright` baseline (`21d52f4bf76774e78168015ac4f66dde1f70fddd`) in trusted staging (`/home/antigravity/.kaal-eval-trusted/checker/khai-playwright`, Node `v24.24.0`, `27/27` checker unit tests passed, `typecheck` passed).

## Summary by BASS Arm

| Arm | Delivered Files | Entry Point | Standalone Personas | Checker Compliance | Non-Persona Object Section Checks | Intra-Work Links | Broken Links / Anchors | Out-of-Work Links | Reachable from Entry |
| --- | ---: | --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| `bare` | 1 | `lenz.md` | 0 | N/A | PASS (0 structural violations) | 0 | 0 | 0 | 1/1 |
| `agents` | 1 | `lenz.md` | 0 | N/A | PASS (0 structural violations) | 0 | 0 | 0 | 1/1 |
| `skill` | 48 | `play.md` | 9 | 9/9 | PASS (0 structural violations) | 357 | 0 | 2 | 48/48 |
| `script` | 51 | `play.md` | 9 | 9/9 | PASS (0 structural violations) | 393 | 0 | 12 | 51/51 |

## 1. Standalone Persona Checker Results (`check-persona.ts`)

- **Bare (`bare/1/work/`):** `0` standalone Persona files (`lenz.md` contains an embedded `## Personen` section); checker compliance is `N/A`.
- **Agents (`agents/1/work/`):** `0` standalone Persona files (`lenz.md` contains an embedded `## Personen` section); checker compliance is `N/A`.
- **Skill (`skill/1/work/`):** `9` standalone Persona files under `personas/*.md` (`9/9` passed retrospectively, exit `0`; checker was absent during authoring in the Skill arm).
- **Script (`script/1/work/`):** `9` standalone Persona files under `personas/*.md` (`9/9` passed retrospectively, exit `0`). Observed invocation during authoring (`script/1/observed-checker-task.txt`) confirmed the Script author ran `check-persona.ts` on all 9 Personas (`9/9` passed) and `npm test` (`27/27` passed) prior to handoff.

Full per-file invocation logs, digests, and outputs are preserved in [persona-checker.txt](persona-checker.txt).

## 2. Entry Points & Object Inventory (`playmaking/opera/skills/khai-playwright/references/*.md`)

### Arm `bare`
- **Files:** 1; **Entry point:** `lenz.md`
- **Object breakdown:** `unclassified`: 1
- **YAML frontmatter `type` field:** present on 0/1 files, omitted on 1/1 files
- **Section & required-field checks:** N/A (single unclassified dramatic script `lenz.md`; 0 typed KHAI objects).
- **Link audit:** total Markdown links = 0; valid intra-work file links = 0 (including 0 `#anchor` fragment links); external URLs = 0; broken intra-work files = 0; broken `#anchor` fragments = 0; out-of-work relative links = 0.
  - **Directed reachability from `lenz.md`:** 1/1 files reachable via internal links.

### Arm `agents`
- **Files:** 1; **Entry point:** `lenz.md`
- **Object breakdown:** `unclassified`: 1
- **YAML frontmatter `type` field:** present on 0/1 files, omitted on 1/1 files
- **Section & required-field checks:** N/A (single unclassified dramatic script `lenz.md`; 0 typed KHAI objects).
- **Link audit:** total Markdown links = 0; valid intra-work file links = 0 (including 0 `#anchor` fragment links); external URLs = 0; broken intra-work files = 0; broken `#anchor` fragments = 0; out-of-work relative links = 0.
  - **Directed reachability from `lenz.md`:** 1/1 files reachable via internal links.

### Arm `skill`
- **Files:** 48; **Entry point:** `play.md`
- **Object breakdown:** `persona`: 9, `piece`: 8, `pitch`: 4, `place`: 7, `plan`: 3, `play`: 1, `plot`: 8, `position`: 3, `process`: 3, `sourcebook`: 1, `unclassified`: 1
- **YAML frontmatter `type` field:** present on 9/48 files, omitted on 39/48 files
- **Section & required-field checks:** All typed KHAI objects match required H2 heading order and non-empty section rules (`play.md` includes non-empty YAML `title` and `description`; all `plans/*.md` carry checklist target markers).
- **Link audit:** total Markdown links = 359; valid intra-work file links = 357 (including 0 `#anchor` fragment links); external URLs = 0; broken intra-work files = 0; broken `#anchor` fragments = 0; out-of-work relative links = 2.
  - **Out-of-work links (source fixture reference):** `play.md -> ../source/lenz-1879.txt`, `sourcebook.md -> ../source/lenz-1879.txt`. These resolved to `source/lenz-1879.txt` under the staged authoring root (`/tmp/kaal-author-workspace/source/lenz-1879.txt`) during execution, and escape above standalone `work/` once preserved.
  - **Directed reachability from `play.md`:** 48/48 files reachable via internal links.

### Arm `script`
- **Files:** 51; **Entry point:** `play.md`
- **Object breakdown:** `persona`: 9, `piece`: 9, `pitch`: 4, `place`: 7, `plan`: 4, `play`: 1, `plot`: 8, `position`: 4, `process`: 4, `sourcebook`: 1
- **YAML frontmatter `type` field:** present on 51/51 files, omitted on 0/51 files
- **Section & required-field checks:** All typed KHAI objects match required H2 heading order and non-empty section rules (`play.md` includes non-empty YAML `title` and `description`; all `plans/*.md` carry checklist target markers).
- **Link audit:** total Markdown links = 405; valid intra-work file links = 393 (including 3 `#anchor` fragment links); external URLs = 0; broken intra-work files = 0; broken `#anchor` fragments = 0; out-of-work relative links = 12.
  - **Out-of-work links (source fixture reference):** `personas/das-maedchen-in-der-huette.md -> ../../source/lenz-1879.txt`, `personas/der-bergheilige.md -> ../../source/lenz-1879.txt`, `personas/die-alte.md -> ../../source/lenz-1879.txt`, `personas/die-magd.md -> ../../source/lenz-1879.txt`, `personas/kaufmann.md -> ../../source/lenz-1879.txt`, `personas/lenz.md -> ../../source/lenz-1879.txt`, `personas/madame-oberlin.md -> ../../source/lenz-1879.txt`, `personas/oberlin.md -> ../../source/lenz-1879.txt`, `personas/sebastian.md -> ../../source/lenz-1879.txt`, `pitches/fieberklarheit-und-kaltes-licht.md -> ../../source/lenz-1879.txt`, `play.md -> ../source/lenz-1879.txt`, `sourcebook.md -> ../source/lenz-1879.txt`. These resolved to `source/lenz-1879.txt` under the staged authoring root (`/tmp/kaal-author-workspace/source/lenz-1879.txt`) during execution, and escape above standalone `work/` once preserved.
  - **Directed reachability from `play.md`:** 51/51 files reachable via internal links.

## 3. Observed Structural Differences Between `Skill` and `Script`

1. **Frontmatter consistency:** `references/persona.md` mandates `title` and `type: persona` YAML frontmatter, whereas the other reference templates (`plot.md`, `place.md`, `piece.md`, `pitch.md`, `plan.md`, `position.md`, `process.md`, `sourcebook.md`) do not explicitly mandate a `type:` YAML key (`play.md` mandates `title` and `description`, plus optional `voice`). In `skill`, `type: persona` is present only on the 9 Persona files (`9/48`), `play.md` and `plots/*.md` carry `title`/`voice` (and `description` on `play.md`), and the remaining objects carry no YAML frontmatter. In `script`, every delivered file (`51/51`) includes uniform `title` and `type` frontmatter.
2. **Unclassified artefact:** `skill` additionally authored a full-dialogue `textbuch.md` (`47,352` bytes, `title`/`voice` frontmatter, linked from `play.md` and `sourcebook.md`), which is not one of the typed KHAI reference schemas. `script` delivered `0` unclassified files (`51/51` typed KHAI objects, with playable speech samples and cues integrated directly in `play.md` and `plots/*.md`).
3. **Source link scoping:** Both `skill` (2 links in `play.md` and `sourcebook.md`) and `script` (12 links across 9 `personas/*.md`, `pitches/fieberklarheit-und-kaltes-licht.md`, `play.md`, and `sourcebook.md`) link upward via relative paths (`../source/lenz-1879.txt` / `../../source/lenz-1879.txt`) to the authoring-staged input file outside `work/`. Notably, in `script`, `personas/*.md` place that upward link inside `## Owner`, which is observable without changing `check-persona.ts` status (`PASS`) and creates a relative-path reference outside `work/` when a Persona is read standalone.

## 4. Cross-Object Dependency & BOM Resolution

Verified deterministic BOM coverage from `play.md` (`references/play.md`) and intra-work object dependency resolution (`references/plot.md`, `place.md`, `piece.md`, `pitch.md`, `plan.md`, `position.md`, `process.md`, `sourcebook.md`):

- **Arm `skill` (`48` files):**
  - `play.md` `## Arc` links `8/8` delivered `plots/*.md`.
  - `play.md` `## Company` (authored BOM) links `100%` of delivered component objects: `9/9` `personas/`, `8/8` `pieces/`, `7/7` `places/`, `3/3` `processes/`, `3/3` `positions/`, `3/3` `plans/`, and `4/4` `pitches/` (`37/37` BOM files, plus `play.md` links `sourcebook.md` and `textbuch.md`).
  - **Family-level intra-work dependency resolution:** `plots/*.md` = `171` resolved links (`0` broken); `pieces/*.md` = `11` (`0` broken); `places/*.md` = `10` (`0` broken); `plans/*.md` = `24` (`0` broken); `positions/*.md` = `0` (`0` broken); `processes/*.md` = `3` (`0` broken); `pitches/*.md` = `7` (`0` broken); `sourcebook.md` = `52` intra-work links (`0` broken) + `1` out-of-work `../source/lenz-1879.txt`.
- **Arm `script` (`51` files):**
  - `play.md` `## Arc` links `8/8` delivered `plots/*.md`.
  - `play.md` `## Company` (authored BOM) links `100%` of delivered component objects: `9/9` `personas/`, `9/9` `pieces/`, `7/7` `places/`, `4/4` `processes/`, `4/4` `positions/`, `4/4` `plans/`, and `4/4` `pitches/` (`41/41` BOM files, plus `play.md` links `sourcebook.md`, including `sourcebook.md#restrictions`).
  - **Family-level intra-work dependency resolution:** `plots/*.md` = `169` resolved links (`0` broken); `pieces/*.md` = `32` (`0` broken); `places/*.md` = `19` (`0` broken); `plans/*.md` = `31` (`0` broken); `positions/*.md` = `4` (`0` broken); `processes/*.md` = `7` (`0` broken); `pitches/*.md` = `4` intra-work links (`0` broken) + `1` out-of-work `../../source/lenz-1879.txt`; `sourcebook.md` = `56` intra-work links (including `2` `#anchor` fragment links, `0` broken) + `1` out-of-work `../source/lenz-1879.txt`.
- **Single-file arms (`bare`, `agents`):** `0` externalized object dependencies and `0` Markdown links (`lenz.md` only).

All deterministic structural checks above are kept strictly separate from semantic evaluation judgments (`masked/`).
