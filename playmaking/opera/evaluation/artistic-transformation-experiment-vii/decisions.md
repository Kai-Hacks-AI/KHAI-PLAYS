# Decisions

All five decisions are taken. D2 was decided in the [proposal review](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/96#issuecomment-7888873404). D1 and D5 follow the preparation handover after #96 merged, and the Owner confirmed D3 and D4 explicitly on 2026-12-20. The confirmation is quoted [below](#the-owners-confirmation-of-d3-and-d4).

## D1. Pipelines per source

**Decided: two independent pipelines, P1 and P2,** for each of the six sources: twelve in all.

## D2. The unseen wedding source

**Decided: `hz` (Hazel).** The six proposed sources are kept. `ash` is not used, and no new Play or Performance is commissioned for this experiment.

## D3. The Human's rendering agreement

**Decided: rendering is agreed for all six sources** ([`agreements.json`](agreements.json)).
- **`i-g`, `i-v` and `wm`:** the Owner was the Human and agrees that their enacted narration of their own action may be rendered. Their spoken words stay verbatim.
- **`ii-g2`, `iv-d2` and `hz`:** the Human was simulated. The Owner agrees as commissioning Human.

The Owner's words are in the [confirmation record](#the-owners-confirmation-of-d3-and-d4). The brief states the agreement in the Publisher's room, and the Flyman verifies every delivery with `--human-rendering permitted`.

## D4. The Window Map Promptbook

**Decided: the Performance Promptbook alone is released.** No Persona packet, role view, Production Promptbook, session or routing record is released.
- The released file matches, byte for byte, the digest that the public [evidence index](../distributed-performance/evidence/evidence-index.json) records for `restricted/packets/performance-promptbook.md`.
- It is frozen as [`corpus/wm/promptbook.md`](corpus/wm/promptbook.md).
- It contains only the Company-level Human, Agent, Collaboration, Knowledge and System sections.
- The Owner's words are in the [confirmation record](#the-owners-confirmation-of-d3-and-d4).

## D5. Revision limits and escalation

**Decided: up to two returns.** Escalation goes to the Owner as the Human. It stops the pipeline and is answered only after the blind reading.

## The Owner's confirmation of D3 and D4

The preparation handover asked for both permissions explicitly:

> Two permissions still need your explicit confirmation: rendering your own enacted narration and releasing the Window Map Performance Promptbook. I recommend both, without releasing private Persona packets.

The preparation agent put three questions to the Owner in its working session, and the Owner chose one option for each. Questions and answers are quoted verbatim from the session record. The questions were put at 2026-12-20T15:04:05Z, and the answers were recorded at 2026-12-20T15:05:20Z. Each option label carried "(Recommended)" because the agent proposed it.

| Decision | Question put to the Owner | The Owner's answer |
| --- | --- | --- |
| **D3, actual Human** | "Experiment VII, decision D3: in i-g, i-v and The Window Map you were the actual Human. Do you agree that the Editor may render (recast) your enacted narration of your own actions in the work's mode? Your spoken words always stay verbatim and the Flyman checks them." | "Agree for all three (Recommended)" |
| **D3, simulated Human** | "Experiment VII, D3 for the simulated-Human sources ii-g2, iv-d2 and Hazel: may you, as commissioning Human, agree to rendering there too?" | "Agree for all three (Recommended)" |
| **D4** | "Experiment VII, D4: release The Window Map's Performance Promptbook (only that file, no private Persona packets or role material) from your restricted archive into the experiment? If yes, put the file somewhere I can read it and give me its path in the notes; I'll freeze it by digest in the preparation PR." | "Release the Promptbook only (Recommended)" |

**Options declined:**
- for D3, actual Human: "Agree, except one source" and "Refuse for all three";
- for D3, simulated Human: "Refuse";
- for D4: "Public material only".

**How the released file was identified.** The D4 answer gave no path. The file was taken from the Owner's restricted bundle on the Owner's machine. It was accepted only because its SHA-256 equals the digest the public evidence index records for `restricted/packets/performance-promptbook.md`. [`extract-window-map.ts`](execution/extract-window-map.ts) enforces that check. Nothing else from the bundle was read into the experiment or committed.

The session record is kept with the Owner, not in this repository. The Owner's approval of this preparation, given on the pull request, makes the confirmation public.
