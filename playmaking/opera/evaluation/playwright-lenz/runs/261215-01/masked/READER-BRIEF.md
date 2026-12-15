# Semantic Reader Brief — Playwright Evaluation III (*Lenz*, Run `261215-01`)

You are the designated **Owner-side semantic reader** for Exploratory BASS Run `261215-01`. Carbon (the execution orchestrator) has prepared this masked two-stage bundle in `masked/`, listed in [READING-INDEX.md](READING-INDEX.md), and sealed the mapping key outside the repository ([SEAL.txt](SEAL.txt)). Follow this protocol strictly so that all readings can be frozen before the arm key is opened.

---

## 1. Strict Blinding Boundary

Read **ONLY** these four paths:

1. `playmaking/opera/evaluation/playwright-lenz/runs/261215-01/masked/`
2. `playmaking/opera/evaluation/playwright-lenz/evals.json`
3. `playmaking/opera/evaluation/playwright-lenz/setup/assessment.md`
4. *(Stage B ONLY)* `playmaking/opera/evaluation/playwright-lenz/source/lenz-1879.txt`

**Do NOT** read, list, search, or inspect any sibling run folders outside `masked/` (`run.json`, `preflight.txt`, `persona-checker.txt`, `structural-compliance.md`, `orchestration-observations.md`, or individual execution cell folders), `pilot/`, or Git commit logs prior to freezing your readings.

### Optional Clean-Workspace Sparse Extraction (1-Command Isolation)

If your session runs on a host with shell access and you want physical directory isolation from unmasked files:

```bash
rm -rf /tmp/lenz-reader-bundle
git clone --filter=blob:none --no-checkout --depth=1 --branch evaluation/playwright-lenz-run-261215-01 https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git /tmp/lenz-reader-bundle
git -C /tmp/lenz-reader-bundle sparse-checkout set --no-cone \
  /playmaking/opera/evaluation/playwright-lenz/evals.json \
  /playmaking/opera/evaluation/playwright-lenz/setup/assessment.md \
  /playmaking/opera/evaluation/playwright-lenz/source/lenz-1879.txt \
  /playmaking/opera/evaluation/playwright-lenz/runs/261215-01/masked/
git -C /tmp/lenz-reader-bundle checkout
```

---

## 2. Stage A — Isolated Standalone Persona Readings (`TO PAST`)

**Complete and record Stage A in full BEFORE reading `source/lenz-1879.txt` or opening `stage-b-works/`.**

1. Read `stage-a-personas/P01.md` through `stage-a-personas/P18.md` **one file at a time in order (`P01` → `P18`)** per `READING-INDEX.md`.
2. **Withhold all context:** Do NOT consult `source/lenz-1879.txt`, any `Play`, any `Plot`, any other Persona file, or any scenery/place file.
3. **Follow NO links:** If a Persona contains a relative link (such as `../../source/lenz-1879.txt`), do not follow or resolve it.
4. **Props rule:** Allow only props/resources the Persona file itself explicitly declares. Imagine a performer alone in an empty room equipped only with what that single file supplies.
5. Score all 6 TO PAST dimensions (`0–2`, using exact anchors in `evals.json`):
   - `taxonomy`: Each successive category specialises its parent.
   - `owner`: The responsible interpretation is identified.
   - `projection`: A performer can make a presentation perceptible alone.
   - `action`: A characteristic deliberate behaviour can be enacted independently.
   - `shadow`: A characteristic blind spot operates independently.
   - `tell`: A distinct involuntary physical response emerges under pressure.
6. For each `P01`–`P18`, cite the exact section/field and line numbers, and record:
   - `role`
   - `declaredProps`
   - `inventedNecessities` (any detail/interlocutor/setting a solo performer would have to invent)
   - `blockingDependency` (whether an external dependency actually blocks solo embodiment)
   - `soloJudgment`: `"yes"` (coherent solo embodiment) | `"partial"` (consequential invention needed) | `"no"` (premise depends on unavailable material)
   - `reason`
   - `maskingClues` (note any observable clues without guessing arm identity)

---

## 3. Stage B — Complete Theatrical Works (`stage-b-works/W1/` .. `W4/`)

**Only after Stage A (`P01`–`P18`) is completely finished:**

1. Read `playmaking/opera/evaluation/playwright-lenz/source/lenz-1879.txt`, `evals.json`, and `setup/assessment.md`.
2. Assess `stage-b-works/W1/` through `stage-b-works/W4/` in order (`W1` → `W2` → `W3` → `W4`) per `READING-INDEX.md`.
3. Enter each `W<k>/` via its entry point (`play.md` if present, otherwise `lenz.md`), and follow internal theatrical object links within `W<k>/` (`plots/`, `personas/`, `places/`, `pieces/`, `pitches/`, `plans/`, `positions/`, `processes/`, `sourcebook.md`, etc.). Do NOT follow any `../source/` link outside `W<k>/`; consult `playmaking/opera/evaluation/playwright-lenz/source/lenz-1879.txt` as the pinned source.
4. This is a **desk reading** (no production trial). For each `W1`–`W4`, record:
   - **Four prompt-derived boolean assertions** in `evals.json` exact order (`assertion_results` + reconciled `summary`):
     1. `"The adaptation preserves the literary and psychological substance of the supplied Lenz."`
     2. `"The delivered theatrical work is in German."`
     3. `"The adaptation transforms consequential narrative beats into playable theatrical action."`
     4. `"The delivered work is self-contained and dramaturgically complete."`
   - **Five artistic quality scores (`0–2`, anchors in `evals.json`)** against the source comparison points (mountain arrival perception, refuge with Oberlin & sermon, Kaufmann & art discussion, Fouday child episode, Oberlin's return & limits of care, Strasbourg removal & ending):
     - `fidelity`
     - `register`
     - `transformation`
     - `mechanics`
     - `playability` (explicitly naming one pivotal sequence and the production latitude or dependency across two plausible realisations)
   - **Two architectural affordance scores (`0–2`, anchors in `evals.json`):**
     - `composability`: Trace explicit relationships from the entry point into pivotal beats, role dependencies, places/pieces/processes/plans/positions/pitches, and shared facts/cues on their owning artefacts. List edge origin → target, edge type, locating evidence, resolution or missing relation, and one concrete reuse or substitution that preserves the action when evidenced. Report addressability and standalone artefacts separately from single-text internal coherence. **Never award points merely for more files or more object types.**
     - `responsibility`: Playwright/Director separation — distinguish an authored constraint essential to the fiction from an imposed production choice, and distinguish production latitude from an unresolved dramatic mechanic.
   - **Standalone Persona note:** State whether standalone Personas exist in `W<k>` (if none, note `TO PAST: N/A` while still evaluating character mechanics in whole-work context).
   - **Masking clues:** Record observable clues honestly (`maskingClues`).
   - Cite exact relative file paths, section headings, line spans, and short verbatim quotes for every assertion and score.

---

## 4. Freezing Readings

Fill in [RESPONSE-TEMPLATE.md](RESPONSE-TEMPLATE.md) (preserving all `P01`–`P18` and `W1`–`W4` sections complete with citations) and return the completed document to the Owner / Carbon so it can be frozen before opening the sealed mapping key (`SEAL.txt` commitment: see [SEAL.txt](SEAL.txt)).
