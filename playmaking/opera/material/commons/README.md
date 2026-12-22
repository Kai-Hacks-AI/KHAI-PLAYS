# Commons · Pattern and host interface

[Commons](play.md) is the OPERA realization of the legacy Commons Engine. Its anchor and reusable interface is [The Governed Pool](place/the-governed-pool.md), a Place. It retains the Engine's shared pool, access boundary, and means of observing use and responding under local rules.

## Bind the Place

Take the Place in the host section that owns the choice. Link the Pattern's Play for its contract, and use the exact authored file or section the host actually depends on. For a host Play in `plays/<host>/play.md`, a whole-Place selection takes this form.

```markdown
- Uses (required) [The Governed Pool](../../playmaking/opera/material/commons/place/the-governed-pool.md).
```

In the host's own material, make the supply and draw concrete, give the rules to the people entitled to use and shape them, and state what can be seen and who can answer a report. Retain the host's own Plot and Pitch unless it selects [A Draw Is Called](plot/a-draw-is-called.md) or [In Sight of the Next](pitch/in-sight-of-the-next.md) as well. A host that needs only the standing rule can select `#holds` and give its other conditions elsewhere.

These are two proposed bindings of the same Place. The irrigation host selects `#holds` and authors its own additional conditions. The inlet host selects the full Place. Each describes opening facts and available choices for a fictional host.

| What the host supplies | An irrigation branch | A shared fishing inlet |
| --- | --- | --- |
| Supply and physical boundary | Water remaining in a release through a division gate. The gate and inlet line can be seen from the path. | The catch available on a marked ground during this opening. A landed basket can be seen at the landing. |
| Entitlement and allocation | Listed growers draw in rotation. A transfer requires the two affected growers to agree before the keeper records it. | Cooperative members can land a specified share. A change to the limit requires agreement through the members' established procedure. |
| A draw and its observation | Turning the gate sends the remaining flow one way; a witness at the gate can see its position. Arrival further down requires a separate observation. | A basket leaves the inlet and is tallied at the landing; a waiting member can see the basket and tally, while the condition of the ground requires its own account. |
| Response and stopping event | The keeper can hear a report and record whether a transfer was made. The release ends at the local cutoff. | The agreed tally keeper can record a disputed landing for the members to hear. The opening ends at the posted closure. |

Neither binding requires a particular quantity or outcome from the Pattern. A host draws on the same canonical material by supplying its own concrete conditions. The irrigation example is a review illustration. [*The Last Turn*](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/189) remains a separate draft without a Commons dependency.

## Trace the warrant

For the Pattern itself, `play.md#company` selects the Place. Its [Sourcebook](sourcebook.md) encodes the Place's Holds against [bounded access and allocation](../../foundations/common-pool-governance.md#bounded-access-and-allocation), which identifies Ostrom's 2010 publication and its inspected passages. The same index can trace back from that claim to `#standing-rules-at-the-pool`, the Place's Holds, and the selecting Play. Offers, Withheld, and the Plot's Stage have their own encodings. A consumer of Holds can inspect its particular basis before deciding whether a change is relevant to its use.

For a new Pattern, search the pinned LORE index and legacy holdings before establishing a claim or borrowing authored material. The Propsmaster reports matches, access and unresolved leads. The Dramaturg judges equivalence and scope. The Playwright judges the dramatic operation and owns the Pattern and any host connection. Keep applicability and source assessment in the owning LORE. Keep fictional decisions and operational bindings in the authored work. [OPERA Dramaturgy](../../skills/khai-dramaturg/references/dramaturgy.md) · [LORE index](../../skills/khai-dramaturg/references/lore-index.md)

## One Play model, four Pattern families

| Family | Poetic contribution | Reusable interface in OPERA |
| --- | --- | --- |
| **Engine** | Phenomenon | Anchor in the ordinary material type that makes its pressure playable. Commons offers a Place and its rules of access. |
| **Composite** | Interaction | Declare constituent Patterns and the interaction this composition owns. Bind the requirements that apply to the host. Clime relates what happens on a day, the standing regime, and the run through which people try to read it. Legacy Clime (source: ChBrain/khai @ c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00, packages/composites/clime/README.md; retired location) |
| **Misfit** | Systemic contradiction | Preserve the conditions that allow locally reasonable action to produce a collective bind. A host can cast the relevant Plot, Plan or other offered material. The legacy *The Commons* stages the pressure of one more private draw and a shared cost. Legacy *The Commons* (source: ChBrain/khai-misfits @ 47fa13fdf5629b3bbe4114821b0d488f06b6034a, misfits/the_commons/play_the_commons.md; retired location) |
| **Culture** | Context and belonging | Keep the complete composition and its historical cast in its Estate. A borrowing Persona links the named Culture Position. |

Each family uses the ordinary Play model and the existing anchor, scope and host binding contract. A Play can also begin with a literary source or an original commission. Use a Pattern where its offer serves that Play.

### Culture Positions

A Culture's Play composes its own historical Plots, Personas, Positions, Places, Processes, Pieces and Pitch, with Plans where the work needs them. Schleswig-Holstein stages coastal and border life through its Plots and Company, including dyke building and the borderland Position. Its Playwright instructions give a host Persona the **Schleswig-Holstein Culture Position** as the connection. Valencia stages a different history and Company, including the Water Court and an Albufera preservation Plan. Its instructions export **La Cultura Valenciana** as the belonging connection. Each Company serves the composition that owns it. Schleswig-Holstein composition and instructions (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-de-schleswig-holstein; retired location) · Valencia composition and instructions (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-es-valencian-community; retired location)

Both instructions allow a Persona to belong to multiple Cultures. Link each independently relevant Position and let its existing nesting carry the broader belonging where it already covers it. Culture supplies what belonging offers, asks or costs in context. Tongues identify languages and varieties. The Language Engine governs their use, including how a Persona speaks, hears or otherwise works with a tongue. The Persona owns their particular history, abilities and response. Being in a Culture leaves room to assent, dissent or act differently. Schleswig-Holstein Playwright instructions (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-de-schleswig-holstein/playwright_instructions.md; retired location) · Valencia Playwright instructions (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-es-valencian-community/playwright_instructions.md; retired location) · Tongues (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-tongues/playwright_instructions.md; retired location) · Language Engine (source: ChBrain/khai @ c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00, packages/engines/language; retired location)

Document dated historical accounts in Origin and their scope in Restrictions. Distinguish them from measured patterns, aggregates and adapted estimates, then identify the resulting poetic choices in Encoding. The Schleswig-Holstein reference names a national comparison as the basis for its regional Pitch. The Valencia reference labels its adjustment as estimated. These are provenance for authored tonal choices. A particular Persona's conduct belongs to the Play and the performer. Schleswig-Holstein references (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-de-schleswig-holstein/REFERENCES.md; retired location) · Valencia references (source: ChBrain/khai-cultures @ 7a5dbc5f759c054c0744470b741cfcd8427d2e98, packages/khai-cultures-es-valencian-community/REFERENCES.md; retired location)
