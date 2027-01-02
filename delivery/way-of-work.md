---
title: "How work goes through KHAI PLAYS"
language: en
as_of: "2027-01-02"
authority: descriptive-only
queues:
  - id: Q1
    branch: queue/commission
    tool: delivery/items.mjs
    records: "delivery/items/<house>/<number>/<record>.md"
    lands_on_default: "no (standing PR grows with each push; archive proposed under company/302)"
    status: today
  - id: Q2
    branch: queue/communication
    tool: delivery/post.mjs
    records: "company/post/<seat>/<year>-<month>/<day>-<sender>-<number>.md"
    lands_on_default: "via Postmaster queue PR when quiet"
    status: today
  - id: Q3
    branch: queue/engagement
    tool: delivery/engagements.ts
    records: "company/engagements/<role>.md"
    lands_on_default: "no (never lands in content)"
    status: today
steps:
  - id: S1
    label: "Commission and brief (Impresario)"
    who: impresario
    in: "Owner direction, prior finding, or standing need"
    out: "Commission record 1.md (and brief/acceptance update when needed)"
    to: [dramaturg, writing-wing, preview-panel, fly-floor, stage-manager, postmaster]
    decides: "Impresario, within office authority"
    recorded: "queue/commission:delivery/items/company/<n>/1.md"
    status: today
    evidence: "erbsenprobe: company/252/1.md (replacing company/244); dickens_chairs: company/317/1.md (from company/261)"
  - id: S2
    label: "Research and grounding (Dramaturg)"
    who: dramaturg
    in: "Research commission, primary sources, holdings index"
    out: "Evidential grounding distinguishing source, conclusion, and invention"
    to: [impresario, writing-wing]
    decides: "Dramaturg on evidential assessment only"
    recorded: "queue/commission:delivery/items/company/<n>/3.md and Sourcebook"
    status: today
    evidence: "company/298, company/316, company/319, company/322, company/336, company/337; Propsmaster Skill has no holder today"
  - id: S3
    label: "Draft and Sourcebook (Writing Wing)"
    who: writing-wing
    in: "Commission brief, Dramaturg grounding, primary sources, Preview or review findings"
    out: "KHAI texts, Sourcebook entries, Workshop branch, and Casting PR"
    to: [impresario, preview-panel, stage-manager]
    decides: "Writing Wing decides wording in answer to findings"
    recorded: "workshop/* branch, Casting PR, queue/commission delivery"
    status: today
    evidence: "erbsenprobe: PR #915 (0da9a70a), PR #938 (ec795ef0); dickens_chairs: PR #964 (d82a4f94..b865a62a)"
  - id: S4
    label: "Preview blind playing (Preview Panel)"
    who: preview-panel
    in: "Preview commission with pinned commit and SHA-256 digests"
    out: "Blind solo/ensemble playings, findings (never proposed wording), and Preview: clear lines"
    to: [impresario, writing-wing]
    decides: "Preview Panel clears or withholds clearance mechanically on company/ and playhouses/"
    recorded: "queue/commission delivered record and Casting PR comment"
    status: today
    evidence: "erbsenprobe: preview passes before PR #915 (plays/ not CI-gated); dickens_chairs: company/329 (Pass 1 finding, Pass 2 clear) and company/340 (2 findings)"
  - id: S5
    label: "Review and Owner decision (Intendant / Owner)"
    who: intendant-owner
    in: "PR diff, Impresario recommendation, Preview record, Critic judgement"
    out: "APPROVED on exact head, CHANGES_REQUESTED rework, or spoken Owner word recorded verbatim"
    to: [stage-manager, impresario, writing-wing, fly-floor]
    decides: "Owner decides; Intendant oversees and records Owner approval within grant, never merges"
    recorded: "GitHub PR review and company/post/ answer letters"
    status: today
    evidence: "erbsenprobe: PR #959, #962, #966, #967 approvals; dickens_chairs: PR #964 CHANGES_REQUESTED (16:52Z and 19:54Z)"
  - id: S6
    label: "Casting lands in Rehearsal (Stage Manager / Fly Floor)"
    who: stage-manager
    in: "Approved Casting PR with green Delivery route and Template compliance"
    out: "Merge commit on registered rehearsal/* branch (preserving commit pins)"
    to: [writing-wing, fly-floor, impresario]
    decides: "Stage Manager calls landing order; merge executed under Owner merge grant"
    recorded: "Git merge commit on rehearsal/* branch"
    status: today
    evidence: "erbsenprobe: PR #915 (0da9a70a), PR #938 (ec795ef0), PR #962 (f8ac5ada)"
  - id: S7
    label: "Draft Opening raised early (Writing Wing)"
    who: writing-wing
    in: "Rehearsal tip ready for Generalprobe"
    out: "Draft Opening PR into repertoire (stays red until Closing and records exist where gated)"
    to: [stage-manager, critic, impresario]
    decides: "Opening readiness waits for Generalprobe, Critic judgements, Closing, and Owner yes"
    recorded: "Draft PR from rehearsal/* to repertoire"
    status: today
    evidence: "erbsenprobe: PR #944 (draft, later closed) replaced by PR #967"
  - id: S8
    label: "Generalprobe round (Stage Manager)"
    who: stage-manager
    in: "Owner-approved round page and auth-*.md authorizations"
    out: "Counting runner records (auth-*-record.md) and stage playing texts"
    to: [impresario, critic]
    decides: "Stage Manager runs authorized sessions only and holds cues when anything is missing"
    recorded: "<unit>/commissions/<round>/authorizations/ and text-*-playing-*.md"
    status: today
    evidence: "erbsenprobe: PR #941 (9c728c88), PR #946 (5d85aef2), auth-001/002/003-record.md"
  - id: S9
    label: "Two blind judgements (Critic)"
    who: critic
    in: "Two blind letters with finished text, then four letters with stage playings"
    out: "Two independent judgements (text, then stage); neither approval nor bar"
    to: [owner, impresario]
    decides: "Critic alone judges; Owner receives first; verbatim comments posted on draft Opening PR"
    recorded: "Draft Opening PR comments and final-review-record.md (recorded by another seat)"
    status: today
    evidence: "erbsenprobe: PR #944 comments 8307295805 and 8307388174; final-review-record.md via PR #949 (2b061de0)"
  - id: S10
    label: "Closing Casting spent mark (Fly Floor)"
    who: fly-floor
    in: "Stage Manager or Impresario cue on finished Rehearsal"
    out: "Single-file workshop/*/close PR adding spent: true byte-preservingly"
    to: [owner, stage-manager]
    decides: "Separate Owner approval (purpose under separate review with Stage Manager)"
    recorded: "delivery/commissions/<commission>.json on rehearsal/*"
    status: today
    evidence: "erbsenprobe: PR #956 (21247610, old) and PR #966 (4e96d15e, new)"
  - id: S11
    label: "Sync with default branch (Fly Floor)"
    who: fly-floor
    in: "Current repertoire tip ahead of Rehearsal tip"
    out: "Pure Sync PR workshop/*/sync-<sha7> merging default tip into Rehearsal"
    to: [owner, stage-manager]
    decides: "Owner approves fresh state; Stage Manager calls landing"
    recorded: "Merge commit on rehearsal/* branch"
    status: today
    evidence: "erbsenprobe: PR #958 (2cb60452, old) and PR #971 (4db89e43, new)"
  - id: S12
    label: "Relocation move Casting (Fly Floor)"
    who: fly-floor
    in: "Owner direction to move Play to title-named folder (company/323)"
    out: "New registration, move Casting keeping YAML-pinned authorizations on old Rehearsal, relocation.md"
    to: [impresario, owner, stage-manager]
    decides: "Impresario chose Option 1 (no rule change); Owner approved registration and move"
    recorded: "PR #959 (cf2f6e28), PR #962 (f8ac5ada), relocation.md, preserved rehearsal/plays/grimm-play@2cb60452"
    status: today
    evidence: "erbsenprobe: checkStated() refused auth-001/002/003.md pins on moved Rehearsal; Option 1 kept all 3 untouched"
  - id: S13
    label: "Opening lands on repertoire (Stage Manager)"
    who: stage-manager
    in: "Synced Rehearsal, spent mark, green checks, renewed Owner approval"
    out: "Unit files and records merged onto default branch repertoire"
    to: [impresario, owner, company]
    decides: "Owner approves exact head; Stage Manager lands under merge grant (at most one ready Opening)"
    recorded: "Merge commit on repertoire"
    status: today
    evidence: "erbsenprobe: PR #967 merged 2027-01-02T19:58:48Z (1c5ea0aa) under plays/die-erbsenprobe/"
  - id: S14
    label: "Post and queue stewardship (Postmaster)"
    who: postmaster
    in: "Direct queue pushes, files placed on seat branches, and meeting calls"
    out: "Copied queue entries (unchanged, one kind per queue, author kept), seat watches, silent-seat view"
    to: [all-seats, owner, impresario]
    decides: "Postmaster holds the road, never the letter; decides nothing and commissions nothing for others"
    recorded: "queue/communication, queue/commission, delivery/seat-signs.ts (company/280)"
    status: today
    evidence: "PR #929 (908ce548) silent-seat view live; Postmaster currently holds no engagement line"
  - id: P1
    label: "Merge queue on repertoire (company/339)"
    who: fly-floor
    in: "Owner direction to prepare merge queues on default branch alone"
    out: "Step 1 checks listening to merge_group (PR #970 open); ruleset activation and multi-PR proof proposed"
    to: [stage-manager, owner]
    decides: "Owner approves Step 1, Step 2 ruleset, and activation separately"
    recorded: "company/339/1-2.md; PR #970 (open, not yet merged)"
    status: proposed
    evidence: "Wildcard Rehearsals stay without merge queue; multi-PR queue capacity assessed separately from merge-group size"
  - id: P2
    label: "Fixed-state queue archive (company/302)"
    who: postmaster
    in: "Continuously growing queue/commission (and later queue/communication)"
    out: "Snapshot archive branch reviewed and landed without pausing the live queue"
    to: [impresario, owner]
    decides: "Owner approves snapshot proposal and each archived state"
    recorded: "company/302/1-2.md; PR #954 (open plan)"
    status: proposed
    evidence: "Replaces standing queue PR that kept invalidating approvals"
  - id: P3
    label: "Turn view and engagement order (company/305)"
    who: postmaster
    in: "Commission queue history and Owner-confirmed role chain"
    out: "Extended items.mjs open showing whose turn, since when, and what waits; Agent/Unit order corrected"
    to: [impresario, all-seats]
    decides: "Impresario accepts; Owner approves changes to rules and engagements guide"
    recorded: "company/305/1-2.md"
    status: proposed
    evidence: "Not yet built; delivery/engagements.md still shows Unit before Agent"
  - id: P4
    label: "Standards, tooling, and relay PRs"
    who: writing-wing-fly-floor
    in: "Owner reviews and pending process commissions"
    out: "House chair standard (331), folder rule (324), index (325), Danish spellcheck (310), approval-age stage 2 (285), PR sending (160)"
    to: [impresario, preview-panel, owner]
    decides: "Owner decides each change and any blocking gate"
    recorded: "queue/commission:delivery/items/company/{160,285,310,324,325,331}/"
    status: proposed
    evidence: "dickens_chairs aligns against company/331; PR #953 (yaml parser), #939 (post offices), #942 (settles) open"
edges:
  - from: S1
    to: S2
    kind: flow
    label: "research commission"
    status: today
  - from: S1
    to: S3
    kind: flow
    label: "writing commission"
    status: today
  - from: S2
    to: S3
    kind: flow
    label: "grounding and sources"
    status: today
  - from: S3
    to: S4
    kind: flow
    label: "Casting PR for preview"
    status: today
  - from: S4
    to: S3
    kind: rework
    label: "preview finding (company/329, 340)"
    status: today
  - from: S4
    to: S5
    kind: flow
    label: "Preview: clear"
    status: today
  - from: S5
    to: S3
    kind: rework
    label: "CHANGES_REQUESTED (PR #964)"
    status: today
  - from: S5
    to: S6
    kind: flow
    label: "approved exact head"
    status: today
  - from: S6
    to: S7
    kind: flow
    label: "Rehearsal tip ready"
    status: today
  - from: S7
    to: S8
    kind: flow
    label: "round authorized"
    status: today
  - from: S8
    to: S9
    kind: flow
    label: "text then stage letters"
    status: today
  - from: S9
    to: S5
    kind: flow
    label: "judgements to Owner first"
    status: today
  - from: S8
    to: S10
    kind: flow
    label: "after Generalprobe"
    status: today
  - from: S10
    to: S11
    kind: flow
    label: "default tip advanced"
    status: today
  - from: S6
    to: S12
    kind: rework
    label: "title-folder move (company/323)"
    status: today
  - from: S12
    to: S10
    kind: flow
    label: "moved Rehearsal"
    status: today
  - from: S11
    to: S13
    kind: flow
    label: "synced and approved"
    status: today
  - from: S10
    to: S13
    kind: flow
    label: "spent mark carried"
    status: today
  - from: S14
    to: S1
    kind: question
    label: "letters and placed files"
    status: today
  - from: S3
    to: S14
    kind: question
    label: "questions and handoff notes"
    status: today
  - from: S13
    to: P1
    kind: proposed
    label: "queued repertoire landings"
    status: proposed
  - from: S14
    to: P2
    kind: proposed
    label: "archive snapshots"
    status: proposed
  - from: S14
    to: P3
    kind: proposed
    label: "turn view and order"
    status: proposed
  - from: S5
    to: P4
    kind: proposed
    label: "standard and tooling updates"
    status: proposed
divergences:
  - id: D1
    topic: "Positions vs. post seats vs. engagement files"
    pages_say: "company/README.md lists 3 Positions; delivery/seats.md and post.md show Tech Table and Scene Shop examples"
    records_show: "7 Position pages on repertoire; 11 seats in check.mjs (Scene Shop stood down, Tech Table retired); 8 engagement files; dramaturg.md on rehearsal/company/dramaturg; postmaster.md on postmaster/position-page; Postmaster has no engagement line"
    status: today
    ref: "delivery/check.mjs:536-546; queue/engagement; 02-impresario-34.md; 02-postmaster-43.md"
  - id: D2
    topic: "Propsmaster Skill has no holder"
    pages_say: "khai-playwright SKILL.md and sourcebook.md reference Propsmaster findings"
    records_show: "No Position page, no mailbox, no engagement file; nobody holds khai-propsmaster today. Holdings searches were run by Dramaturg, Writing Wing, and historically Scene Shop"
    status: today
    ref: "02-impresario-34.md; company/120, 230, 263, 298, 316"
  - id: D3
    topic: "Preview and Opening CI gates omit plays/*"
    pages_say: "delivery/README.md describes preview, Generalprobe, and Critic judgements for Openings"
    records_show: "needsPreview() and checkOpened() cover only company/ and playhouses/ (not plays/*); Die Erbsenprobe Opening checks were green as a draft and relied on human review"
    status: today
    ref: "delivery/check.mjs:1845-1854, 2059-2085; PR #967"
  - id: D4
    topic: "checkStated() refuses cross-Rehearsal authorization pins"
    pages_say: "Historical records travel untouched when a Play moves to a new Rehearsal"
    records_show: "auth-001/002/003.md pin commits on rehearsal/plays/grimm-play; checkStated() rejects non-ancestors of route.merge and refuseOtherRehearsal() blocks merging the old Rehearsal. Option 1 kept all 3 on the preserved branch"
    status: today
    ref: "delivery/check.mjs:1221-1231, 2318-2335; PR #962; 02-impresario-29.md"
  - id: D5
    topic: "pull_request_target blocked on public repositories"
    pages_say: "delivery/post.md and engagements.md describe PR auto-landing via sending.yml"
    records_show: "GitHub blocks pull_request_target by default in public repos (since 2026-12-02). sending.yml runs end in startup_failure and no workflow relay runs today (seats push directly or Postmaster copies placed files). approval-age.yml pull_request_target runs also end in startup_failure with 0 jobs while pull_request_review runs succeed and read arrival timestamps from those blocked runs"
    status: today
    ref: "02-postmaster-43.md; company/285/2.md; .github/workflows/sending.yml; .github/workflows/approval-age.yml"
  - id: D6
    topic: "Engagement hierarchy order reversed"
    pages_say: "delivery/engagements.md states Work <- Skill <- Position <- Persona <- Unit <- Agent"
    records_show: "Owner confirmed Agent before Unit in company/305/1.md; updating engagements.md remains proposed"
    status: proposed
    ref: "delivery/engagements.md:3; company/305/1.md; 02-postmaster-43.md"
  - id: D7
    topic: "Closing Casting purpose under separate review"
    pages_say: "delivery/README.md mandates a separately approved Closing Casting before Opening"
    records_show: "PR #966 approved Closing Casting under current rules while recording that the purpose of Closing will be examined separately with the Stage Manager"
    status: today
    ref: "PR #966 review (2027-01-02T16:56:01Z)"
  - id: D8
    topic: "Standing commission-queue PR never lands"
    pages_say: "delivery/items.md describes one standing PR taking queue/commission to repertoire"
    records_show: "Every new record pushed invalidates approval on the standing PR, so it never lands; archive snapshots are proposed in company/302 (PR #954)"
    status: proposed
    ref: "delivery/items.md:78; company/302/1.md; PR #954"
  - id: D9
    topic: "Playhouse Company standard uncovered during review"
    pages_say: "delivery/README.md says a Playhouse chooses its Positions and checks only that company/README.md exists"
    records_show: "PR #964 received CHANGES_REQUESTED requiring identifiable house-authored Playwright and Director anchors for Writing Wing and Preview Panel (now being aligned via company/331)"
    status: today
    ref: "PR #964 reviews (16:52Z and 19:54Z); company/331/1.md"
  - id: D10
    topic: "Shared GitHub accounts limit mechanical attribution"
    pages_say: "Seats act under distinct seat names and emails"
    records_show: "Seats share @ChBrain and @kaihacksai; automated checks verify record format and history consistency, not which seat wrote a commit"
    status: today
    ref: "delivery/README.md:82,84; delivery/post.md:89; delivery/engagements.md:78"
  - id: D11
    topic: "Die Erbsenprobe first Casting landed unplayed; Danish spellcheck moved to Writing Wing"
    pages_say: "Previews run until nothing is left to change; tooling sits with Fly Floor"
    records_show: "company/252/3.md flagged the landed state was not played (later reworked in company/282/283); company/309 was withdrawn and Danish spellcheck moved to Writing Wing as company/310"
    status: today
    ref: "company/252/3.md; company/309/2.md; company/310/1.md"
---

# How work goes through KHAI PLAYS

This page is a single-file map of how work actually moves between the Positions and seats of KHAI PLAYS, as of 2 January 2027. **It creates no new rule, no new gate, and no new authority.** What is **done today** and what is **proposed** are kept strictly apart, and every mismatch between the Company's pages and its real records is named plainly.

The YAML front matter above carries the structured version for agents (`queues`, `steps`, `edges`, and `divergences`). The diagram below carries the same steps and edges for people, and `delivery/workflow.test.mjs` checks that both stay in lockstep with no companion file beside this page.

```mermaid
flowchart TD
  classDef today fill:#eef5ff,stroke:#2b5d9e,color:#111
  classDef proposed fill:#fff7e6,stroke:#b07419,stroke-dasharray:5 5,color:#111

  subgraph today["Done today"]
    S1["S1: Commission and brief (Impresario)"]:::today
    S2["S2: Research and grounding (Dramaturg)"]:::today
    S3["S3: Draft and Sourcebook (Writing Wing)"]:::today
    S4["S4: Preview blind playing (Preview Panel)"]:::today
    S5["S5: Review and Owner decision (Intendant / Owner)"]:::today
    S6["S6: Casting lands in Rehearsal (Stage Manager / Fly Floor)"]:::today
    S7["S7: Draft Opening raised early (Writing Wing)"]:::today
    S8["S8: Generalprobe round (Stage Manager)"]:::today
    S9["S9: Two blind judgements (Critic)"]:::today
    S10["S10: Closing Casting spent mark (Fly Floor)"]:::today
    S11["S11: Sync with default branch (Fly Floor)"]:::today
    S12["S12: Relocation move Casting (Fly Floor)"]:::today
    S13["S13: Opening lands on repertoire (Stage Manager)"]:::today
    S14["S14: Post and queue stewardship (Postmaster)"]:::today
  end

  subgraph proposed["Proposed (not yet in force)"]
    P1["P1: Merge queue on repertoire (company/339)"]:::proposed
    P2["P2: Fixed-state queue archive (company/302)"]:::proposed
    P3["P3: Turn view and engagement order (company/305)"]:::proposed
    P4["P4: Standards, tooling, and relay PRs"]:::proposed
  end

  S1 -->|"research commission"| S2
  S1 -->|"writing commission"| S3
  S2 -->|"grounding and sources"| S3
  S3 -->|"Casting PR for preview"| S4
  S4 -.->|"preview finding (company/329, 340)"| S3
  S4 -->|"Preview: clear"| S5
  S5 -.->|"CHANGES_REQUESTED (PR #964)"| S3
  S5 -->|"approved exact head"| S6
  S6 -->|"Rehearsal tip ready"| S7
  S7 -->|"round authorized"| S8
  S8 -->|"text then stage letters"| S9
  S9 -->|"judgements to Owner first"| S5
  S8 -->|"after Generalprobe"| S10
  S10 -->|"default tip advanced"| S11
  S6 -.->|"title-folder move (company/323)"| S12
  S12 -->|"moved Rehearsal"| S10
  S11 -->|"synced and approved"| S13
  S10 -->|"spent mark carried"| S13
  S14 -.->|"letters and placed files"| S1
  S3 -.->|"questions and handoff notes"| S14
  S13 -.->|"queued repertoire landings"| P1
  S14 -.->|"archive snapshots"| P2
  S14 -.->|"turn view and order"| P3
  S5 -.->|"standard and tooling updates"| P4
```

## How work moves today

Work enters through three append-only queues: **`queue/commission`** (`delivery/items.mjs`), **`queue/communication`** (`delivery/post.mjs`), and **`queue/engagement`** (`delivery/engagements.ts`, which never lands on `repertoire`). No workflow relay runs today. Most seats push straight to the queue matching their allowance; a seat that cannot reach a queue places its file on a branch it can push to, and the Postmaster's watch finds it and copies each file unchanged onto its queue (one kind per queue, author kept, nothing merged across kinds). The Guest for `company/299` writes itself under the connected account by the Owner's leave.

The **Impresario** opens commissions and keeps the ways open; the **Dramaturg** researches and grounds evidence (and `khai-propsmaster` is a Skill with no holder today — nobody holds it today; holdings searches in the records were run by the Dramaturg, the Writing Wing, and historically Scene Shop). The **Writing Wing** drafts texts and Sourcebooks and answers findings. The **Preview Panel** plays Company and Playhouse texts blindly and emits `Preview: clear <path> <sha256>` lines. The **Intendant** reviews and records the Owner's exact-head approval without merging; the **Owner** decides. The **Stage Manager** calls landings and runs authorized Generalprobe rounds. The **Critic** reads blind (first text, then stage) and gives two judgements that are neither approval nor bar. The **Fly Floor** handles Rigging, registrations, Syncs, Closing Castings, and moves without approving or merging. The **Postmaster** guards the post, runs the silent-seat view (`company/280`, landed in PR `#929`), and holds no engagement line today. **Scene Shop** (stood down on the Owner's decision) and **Tech Table** (retired) appear only as names one may meet in older records.

## Two real traces

### 1. *Die Erbsenprobe* (`plays/grimm-play` → `plays/die-erbsenprobe`)

- **Commission and drafting:** Issue `#503` (26 December 2026) and registration PR `#506` (`cb80b787`) opened `rehearsal/plays/grimm-play`. After `company/244` (*Gut gelegen?*, PR `#900` closed) was superseded by `company/252`, Writing Wing cast *Die Erbsenprobe* in PR `#915` (`0da9a70a`) — noting in `company/252/3.md` that the landed state itself had not been played — then reworked findings from `company/282` and `company/283` in PR `#938` (`ec795ef0`).
- **Generalprobe and Critic:** Draft Opening PR `#944` went up early (`2027-01-02T11:37:42Z`). Stage Manager ran `auth-001` and `auth-002` (PR `#941`, `9c728c88`) and `auth-003` (PR `#946`, `5d85aef2`). The Critic posted two blind judgements on PR `#944` (`8307295805` and `8307388174`), recorded in `plays/die-erbsenprobe/commissions/plays-grimm-play/final-review-record.md` via PR `#949` (`2b061de0`). Two facts stand openly with the Opening:
  - The Critic sessions ran outside the runner in the cloud, so no program wrote the record and program, model, and effort were not reported with the judgements.
  - To locate the draft Opening, the Critic had to look through the list of drafts, whose titles showed that a second Play waited and in which language.
- **Old Closing, move (`company/323`), and Opening:** After Closing PR `#956` (`21247610`) and Sync PR `#958` (`2cb60452`), the Owner directed a title-based folder (`plays/die-erbsenprobe`). Registration PR `#959` (`cf2f6e28`) opened the new Rehearsal. Move Casting PR `#962` hit `checkStated()` (`delivery/check.mjs:2333-2335`) because `auth-001/002/003.md` pin commits on the preserved `rehearsal/plays/grimm-play` branch; Impresario chose Option 1 (no rule change), keeping those three untouched at `2cb60452` and carrying the remaining 13 historical records, 14 Play files (26 front-matter path lines changed, zero body lines), and `relocation.md` into PR `#962` (`f8ac5ada`). Closing Casting PR `#966` (`4e96d15e`) added `"spent": true` (with an Owner review note to examine the purpose of Closing separately with the Stage Manager). Sync PR `#971` (`4db89e43`, `2027-01-02T19:50:30Z`) levelled the Rehearsal with `908ce548`, and Opening PR `#967` merged onto `repertoire` at **`1c5ea0aa`** (`2027-01-02T19:58:48Z`).

### 2. Dickens house three chairs (`company/317` / `329` / `331` / `340`, PR `#964`)

- **Draft and Preview rework (`company/329`):** Following `company/230`, `261`, `263`, registration PR `#907` (`0ef81f3e`), and findings PR `#961` (`de128fd2`), Writing Wing raised the Author, Manager, and Prompter in PR `#964` (`994d9955`; earlier PR `#963` closed). Preview Panel Pass 1 (`company/329/3.md`) cleared `author.md` and `manager.md` and returned **1 finding** on `prompter.md` (reciting the stop rule verbatim under pressure). Impresario returned the item (`company/329/4.md`); Writing Wing split the stop into each chair's own voice at `91f70aa8`. Pass 2 (`company/329/5.md`) cleared all three (`0 findings`).
- **Owner alignment rework and `company/340`:** PR `#964` received two `CHANGES_REQUESTED` reviews (`16:52Z`, then `19:54Z` clarifying alignment without artistic homogenisation: preserve all three voices, add the `Director` discovery mapping to `Manager`, clarify the Prompter's stop as an artistic device rather than operational authority, and align across houses via `company/331`). Writing Wing aligned the pages at `7ffd239f`, and Impresario commissioned `company/340` (`02-impresario-56.md`, `02-writing-wing-85.md`). Preview Panel delivered **2 open findings** on the unchanged `## Has` stop paragraphs of `manager.md` and `prompter.md` (`company/340/3.md`, withholding clearance while changed lines were clean). Impresario returned `company/340` (`4.md`, `02-impresario-28.md`), and Writing Wing trimmed both stop paragraphs at **`b865a62a`** for a focused quarrel re-play.

## Where Company pages and records diverge

| ID | Topic | Pages say | Records show |
|---|---|---|---|
| D1 | Positions vs. seats vs. engagements | `company/README.md` lists 3 Positions; `seats.md`/`post.md` cite Tech Table and Scene Shop | 7 Position pages on `repertoire`; 11 seats in `delivery/check.mjs` (Scene Shop stood down, Tech Table retired); 8 engagement files; `dramaturg.md` and `postmaster.md` are off-`repertoire`; Postmaster has no engagement line |
| D2 | Propsmaster | `khai-playwright` docs refer to Propsmaster findings | Nobody holds `khai-propsmaster` today (no Position page, mailbox, or engagement); holdings searches were run by Dramaturg, Writing Wing, and historically Scene Shop |
| D3 | `plays/*` CI gates | Opening narrative reads broadly across works | `needsPreview()` and `checkOpened()` enforce only `company/` and `playhouses/`, not `plays/*` (PR `#967` was green as a draft) |
| D4 | Cross-Rehearsal pins | Historical records stay untouched on move | `checkStated()` refuses non-ancestor commit pins and `refuseOtherRehearsal()` blocks merging the old Rehearsal; Option 1 kept `auth-001/002/003.md` on `rehearsal/plays/grimm-play@2cb60452` |
| D5 | `pull_request_target` on public repos | `post.md` / `engagements.md` describe PR auto-landing via `sending.yml` | GitHub blocks `pull_request_target` by default (since 2026-12-02). `sending.yml` hits `startup_failure` and no workflow relay runs today. `approval-age.yml` `pull_request_target` runs also end in `startup_failure` with 0 jobs created, while its `pull_request_review` runs succeed and read arrival timestamps from those blocked runs (`company/285/2.md`) |
| D6 | Engagement hierarchy order | `delivery/engagements.md` reads `Unit ← Agent` | Owner confirmed `Agent` before `Unit` (`company/305/1.md`); updating the guide is proposed |
| D7 | Closing Casting purpose | Separate Closing Casting required before Opening | PR `#966` approved Closing under current rules while noting its purpose will be examined separately with the Stage Manager |
| D8 | Standing queue PR | `delivery/items.md` describes one standing PR taking `queue/commission` home | Each push invalidates approval, so it never lands; snapshot archiving is proposed (`company/302`, PR `#954`) |
| D9 | Playhouse Company anchors | `delivery/README.md` checks only that `company/README.md` exists | PR `#964` reviews require identifiable house-authored Playwright and Director anchors for Writing Wing and Preview Panel (`company/331`) |
| D10 | Shared GitHub accounts | Seats act under distinct names and addresses | Seats share `@ChBrain` and `@kaihacksai`; checks prove record consistency, not writer identity |
| D11 | Unplayed first landing & spellcheck | Preview until nothing changes; tooling with Fly Floor | `company/252/3.md` landed an unplayed state (reworked in `282`/`283`); Danish spellcheck moved from Fly Floor (`company/309`, withdrawn) to Writing Wing (`company/310`) |

## Done today vs. Proposed

| Done today | Proposed (not yet in force) |
|---|---|
| `queue/commission`, `queue/communication`, `queue/engagement` (direct push or Postmaster copying placed files; no workflow relay) | **`company/160`:** PR-based sending script for every seat (awaits trial) |
| `Delivery route` (`delivery/check.mjs`), `Template compliance` (`check-templates.mjs` + `check-license.mjs`), `verify-verdict.mjs` | **`company/339`:** Merge queue on `repertoire` alone (Step 1 PR `#970` open; activation proposed, with Owner direction to allow multiple PRs in the queue without equating queue capacity with merge-group size, demonstrate multiple queued PRs progressing safely, assess multi-PR merge groups explicitly, and preserve exact-head approvals, combined-state checks, and genuine dependency ordering) |
| Silent-seat view (`company/280`, PR `#929`, `908ce548`) and `seat-watch.ts` (PR `#833`) | **`company/302`:** Fixed-state queue archive snapshots (PR `#954` open plan) |
| `needsPreview()` / `checkOpened()` on `company/` and `playhouses/`; human review on `plays/*` | **`company/305`:** Turn-based `items.mjs open` view and revised `Agent`/`Unit` order in `delivery/engagements.md` |
| Display-only `Approval age` (`company/256`, PR `#919`; not required in any ruleset) | **`company/285`:** Stage-two blocking `Approval age` (blocked on `pull_request_target` reliability and proofs) |
| Title-folder move via Option 1 (`company/323`, PRs `#959`, `#962`, `#966`, `#967`) | **`company/324`**, **`company/325`**, **`company/310`**, **`company/331`**, **`company/290`** (PR `#953`), **`company/291`** (PR `#939`), **`company/297`** (PR `#942`), and separate Closing Casting review |
| `meetings` route (`company/meetings/`); `register` route (unenforced today) | **`company/289` / `company/315`:** Written Stage Manager landing-order authority and two-way Company View |
