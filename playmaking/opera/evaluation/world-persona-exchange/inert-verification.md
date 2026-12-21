# World–Persona exchange · Inert verification

The first-run checker reported six passes against the frozen expectations at `d2d8980` ([approved plan](README.md), [Rehearsal #129](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/129)). Review found a spatial consistency gap in P3. Five probes support their planned claims, and P3 demonstrates movement and mechanical custody handling only. Both sequential orders reached the same fictional cutoff and delivered the same staged material. The authorized scope was the exchange for Autonomous Companies.

## Expected and observed

| Probe | Predetermined expectation | First-run observation |
| --- | --- | --- |
| **P1. Speech-led and silent openings** | Register the line before routing. B and the stage each receive it once, C receives no line, and an unregistered reference holds before commit. The silent opening advances without speech. | **PASS.** B and the audience each received `The lamp is lit.` once. C’s words list was empty. The missing-registration case held at cutoff 0 with zero deliveries. The silent case reached cutoff 1 with zero utterances. |
| **P2. Perception, inspection and staging** | The Director can inspect the room line and the yard effect. The room audience hears the line, the yard audience gets the effect, and C in the yard learns no line. Reject a malformed view and ambiguous recipient. Replay delivers once. The private marker stays in C’s record. | **PASS.** Director inspection returned both events. The room audience received the exact line, and the yard audience and C received only `a glow at the yard window`. The receiving CLI rejected an object where it expected a list of strings. An ambiguous route matched A and B and was held before send. Two attempts with the same event resulted in one effective delivery. No outbound record contained C’s private marker. |
| **P3. Movement and custody** | Moving changes access. A request, refusal or consent alone leaves B holding the token. Consent and an enacted transfer change custody once. Resumption carries the new location and holder. | **Checker PASS. Spatial validity unverified.** A’s view changed from the room line to the yard effect. B retained custody after the request, refusal and consent-only submissions. The checker recorded one transfer and carried it into the checkpoint. The transfer lacked a spatial affordance, as detailed below. |
| **P4. Persona decisions** | Preserve A’s acceptance, B’s refusal and C’s deliberate wait. A missing C submission stays distinguishable from the wait, and B’s refused request stays open. | **PASS.** The three decisions arrived under their own actor identifiers and remained distinct. Omitting C in the counterpart run produced one missing response. The refusal did not settle the request. The World received only actor and submitted response. |
| **P5. Steering and World progression** | Apply an authorized direction to open the passage without choosing any Persona response. The yard bell can fire with silence, deliberate wait or a missing receipt for a different event. Only the dependent event needs the receipt. | **PASS.** C received `passage open` with zero Persona responses to the direction. The bell fired in all three no-receipt cases. `lamp covered` remained held without its required receipt and committed when that receipt arrived. No Human move was recorded. |
| **P6. Fictional order and Watching** | Reversing the sequential calls preserves the relevant prior state, the settled conflict, resulting views, staged delivery and closure. Allow C’s response only after the conflict is settled. | **PASS.** A and B both received `screen centered` in orders A → B and B → A. Under the frozen precedence rule, both runs established `screen right`, then C’s scripted report, then `window latched`. C received the settled effect and had zero premature response deliveries. Both schedules delivered the same audience view and closed at cutoff 3, with zero post-close deliveries or Human moves. |

## P3 spatial consistency gap

No transfer affordance was present in the frozen rules. A moved to the yard, B stayed in the room, and the passage stayed shut. The fixture supplied no other route or way to pass the token between them. The original resolver checked only that B still held the token and that it had received B’s consent and hand submissions and A’s take submission. It never checked location, reach or passage state. The original `PASS` therefore confirms that those submissions changed the custody field once and that the checkpoint carried the field forward. It leaves the physical validity of that change unverified.

A later corrected test would hold custody with B under the original spatial conditions, then establish an explicit transfer affordance before testing successful handover and resumption. No corrected test was run. The first-run fixture, checker, and trace retain the original expectation and outcome.

## Evidence and minimum mechanics

- [Frozen fixtures and expected results](inert-fixtures.json). SHA-256 `f9b67398ba4b22580c09b9d05c00a0fd9b7bba3dc815f8c03ca5ee767d240dc3`. The expectations were written and hashed before execution. The operator checked the hash at startup.
- [Unedited first-run trace](inert-first-run.json). SHA-256 `5326292f3d0de79fb0edb36560a561971a86c74cf7bbe79aff980d866b71140f`. It records the actual submissions and receipts, rejected cases, committed effects, checkpoint, and both schedules. The six cases contain 72 trace records. Expected rejection cases and the original P3 `PASS` are preserved as observations.
- [Original one-off Node check](inert-check.mjs). SHA-256 `978c75c549592e333a1a5292b6d0597f98c9e08b3666fd4d0e7d5a0ee556853d`. This is a byte-for-byte copy of the retained first-run script, originally named `check.mjs`.

The operator used a one-off Node.js 24.20.0 check with built-in facilities, static replies, and short-lived sequential CLI receivers. The local check applied the invented World rules and compared the projected results with the frozen expectations. The receiving processes were each given their intended destination and message kind, plus a JSON message on stdin containing `to`, `kind`, `at` and a list of strings in `content`. They acknowledged a valid message on stdout and rejected an invalid body. The operator held unknown event references and ambiguous recipients before delivery, kept a receipt for replay suppression, and collected simultaneous fictional attempts against the same prior state before resolving their shared effect. The checkpoint was serialized and passed across a process boundary. The JSON form is an example of a bilateral agreement for this run.

### Reproduce the first run

From the repository root in PowerShell with Node.js 24.20.0, copy the exact script and fixture to a fresh scratch directory. The script reads `fixtures.json` beside itself and creates a separate output file. Running the following during review reproduced the original trace byte for byte, including the original P3 result.

```powershell
$src = (Resolve-Path 'playmaking/opera/evaluation/world-persona-exchange').Path
$scratch = Join-Path ([System.IO.Path]::GetTempPath()) ('world-persona-inert-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $scratch | Out-Null
Copy-Item -LiteralPath (Join-Path $src 'inert-check.mjs') -Destination (Join-Path $scratch 'inert-check.mjs')
Copy-Item -LiteralPath (Join-Path $src 'inert-fixtures.json') -Destination (Join-Path $scratch 'fixtures.json')
node (Join-Path $scratch 'inert-check.mjs') replay.json
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$replay = (Get-FileHash -Algorithm SHA256 (Join-Path $scratch 'replay.json')).Hash
$first = (Get-FileHash -Algorithm SHA256 (Join-Path $src 'inert-first-run.json')).Hash
if ($replay -ne $first) { throw 'Replay differs from the original trace' }
```

## Limits and recommendation

The receivers ran on a shared host. The private marker check establishes correct routing in the captured messages. It provides no evidence of enforced isolation, access controls or persistent agent-session behavior. The stage and precedence choices were fixed in the fixtures. Watch advancement was driven by the inert operator and sent to a CLI receiver. Artistic staging, live audience pacing, model agency, poetic quality and portability across actual Companies remain open. No parallel execution was needed to answer the scheduling question for these inputs.

The evidence supports keeping the existing Company-independent Watching Promptbook unchanged. For a future independent-session Production, the Director can specify who owns decisions, which shared events can be inspected and staged, and which actions are required before progression. A commissioned Flyman can verify the agreed representation, exact receipt and last committed cutoff with the chosen CLI. Keep that agreement with execution preparation. A production Skill or Promptbook refinement can wait for evidence of a recurring semantic gap in authorized enactment.
