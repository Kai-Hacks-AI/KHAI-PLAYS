# Decisions

All five decisions are taken. D2 was decided in the [proposal review](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/96#issuecomment-7888873404). D1 and D5 follow the preparation handover after #96 merged, and the Owner confirmed D3 and D4 explicitly on 2026-12-20.

## D1. Pipelines per source

**Decided: two independent pipelines, P1 and P2,** for each of the six sources: twelve in all.

## D2. The unseen wedding source

**Decided: `hz` (Hazel).** The six proposed sources are kept. `ash` is not used, and no new Play or Performance is commissioned for this experiment.

## D3. The Human's rendering agreement

**Decided: rendering is agreed for all six sources** ([`agreements.json`](agreements.json)).
- **`i-g`, `i-v` and `wm`:** the Owner was the Human and agrees that their enacted narration of their own action may be rendered. Their spoken words stay verbatim.
- **`ii-g2`, `iv-d2` and `hz`:** the Human was simulated. The Owner agrees as commissioning Human.

The brief states the agreement in the Publisher's room, and the Flyman verifies every delivery with `--human-rendering permitted`.

## D4. The Window Map Promptbook

**Decided: the Performance Promptbook alone is released.** No Persona packet, role view, Production Promptbook, session or routing record is released.
- The released file matches, byte for byte, the digest that the public [evidence index](../distributed-performance/evidence/evidence-index.json) records for `restricted/packets/performance-promptbook.md`.
- It is frozen as [`corpus/wm/promptbook.md`](corpus/wm/promptbook.md).
- It contains only the Company-level Human, Agent, Collaboration, Knowledge and System sections.

## D5. Revision limits and escalation

**Decided: up to two returns.** Escalation goes to the Owner as the Human. It stops the pipeline and is answered only after the blind reading.
