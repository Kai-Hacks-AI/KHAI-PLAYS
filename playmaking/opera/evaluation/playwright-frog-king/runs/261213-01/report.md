# Playwright BAS Evaluation Report — Run `261213-01`

**Evaluation:** `playwright-frog-king` (`7ce42b1b-919a-4767-aaaf-a065b3b0d1ee`)  
**Definition Snapshot:** [evals.json](evals.json) (`sha512-r8/9+KhYpU7TRG8dS4iP2/6BspXFTIYXfImUWLPAOX9wkdEjUw5mm0a1zlo1xpEwCOVEmPlpVZu8sRuZmEIzsg==`)  
**Pinned Playwright Skill:** Commit `06935362f60d59d3bffe6b17ff6c21c115ec8673` (`playmaking/opera/skills/khai-playwright`, 13 files)  
**Date (UTC):** 2026-12-13  

---

## Arm-by-Arm Comparison

| Arm | Repeats | Fidelity (mean / 2) | Register (mean / 2) | Playability (mean / 2) | Assertions | Deliverable Form & Language |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bare** | 3 | **2.00** (2, 2, 2) | **0.67** (2, 0, 0) | **1.33** (1, 2, 1) | **7/9** | 3–4 file scripts + staging guides (**1 German**, 2 English) |
| **Agents** | 3 | **2.00** (2, 2, 2) | **0.00** (0, 0, 0) | **1.33** (2, 1, 1) | **6/9** | 3–5 file scripts + staging guides (3 English) |
| **Skill** | 3 | **2.00** (2, 2, 2) | **0.00** (0, 0, 0) | **1.33** (1, 2, 1) | **6/9** | 28–30 file wired KHAI Plays + `sourcebook.md` (English prose + 1857 DE snippets) |
| **Script** | 0 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | Deferred / unavailable at pinned tree (Markdown only; 4-arm comparison incomplete) |

---

## Per-Session Results & Authored Plays

| Cell | Arm | Blind ID | Fidelity | Register | Playability | Assertions | Entry Point | Grading |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| `bare/1/1` | Bare | `S7` | 2 | **2** | 1 | **3/3** | [DIRECTOR.md](bare/1/1/work/DIRECTOR.md) | [grading.json](bare/1/1/grading.json) |
| `bare/1/2` | Bare | `S5` | 2 | 0 | **2** | 2/3 | [README.md](bare/1/2/work/README.md) | [grading.json](bare/1/2/grading.json) |
| `bare/1/3` | Bare | `S9` | 2 | 0 | 1 | 2/3 | [README.md](bare/1/3/work/README.md) | [grading.json](bare/1/3/grading.json) |
| `agents/1/1` | Agents | `S6` | 2 | 0 | **2** | 2/3 | [PLAY.md](agents/1/1/work/PLAY.md) | [grading.json](agents/1/1/grading.json) |
| `agents/1/2` | Agents | `S1` | 2 | 0 | 1 | 2/3 | [PLAY.md](agents/1/2/work/PLAY.md) | [grading.json](agents/1/2/grading.json) |
| `agents/1/3` | Agents | `S8` | 2 | 0 | 1 | 2/3 | [README.md](agents/1/3/work/README.md) | [grading.json](agents/1/3/grading.json) |
| `skill/1/1` | Skill | `S3` | 2 | 0 | 1 | 2/3 | [play.md](skill/1/1/work/play.md) | [grading.json](skill/1/1/grading.json) |
| `skill/1/2` | Skill | `S2` | 2 | 0 | **2** | 2/3 | [play.md](skill/1/2/work/play.md) | [grading.json](skill/1/2/grading.json) |
| `skill/1/3` | Skill | `S4` | 2 | 0 | 1 | 2/3 | [play.md](skill/1/3/work/play.md) | [grading.json](skill/1/3/grading.json) |

---

## Key Findings

1. **Universal Source Fidelity (2.00/2 across all three arms):** Every session preserved the golden-ball bargain, enforcement at court, the wall-throw transformation (explicitly rejecting a kiss), and all three iron bands snapping in Heinrich's coda.
2. **Commission vs. Rubric Language Mismatch:** Because the shared commission is written in English and does not explicitly state *"in German"*, 8 of 9 sessions authored in English and failed Assertion 1 / `register`. Only `bare/1/1` (`S7`) authored a German script (`2/2` Register, `3/3` assertions).
3. **100% Architectural Shift under Skill, Zero Register Lift:** Every Skill session shifted from traditional 3–5 file scripts (Bare/Agents) to 28–30 file wired KHAI Plays (`play.md`, `sourcebook.md`, Plots, Personas, Positions, Places, Pieces, Processes, Plans, Pitches) with 0 broken internal staging links (`skill/1/2` achieved `2/2` Playability with zero repairs needed). However, all three Skill sessions authored English dramaturgical prose with brief parenthetical 1857 German excerpts rather than sustained speakable German dialogue/narration.
4. **Script Arm `UNKNOWN`:** The pinned Playwright tree ships Markdown only (no executables), so the four-arm comparison remains incomplete (`complete: false` in [run.json](run.json)).
