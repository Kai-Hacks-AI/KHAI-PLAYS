# Build a Promptbook

HACKS gives the minimum architecture for establishing and sustaining a multi-turn experience. Use the same five chapters in order for Production and Performance. State what participants need at the point of use and link to conditions already supplied by the Play and its material.

| Chapter | Responsibility |
| --- | --- |
| [Human](human.md) | Human identity, role and agency |
| [Agent](agent.md) | Agent identity, role and agency |
| [Collaboration](collaboration.md) | Human–Agent and Agent–Agent interactions |
| [Knowledge](knowledge.md) | Knowledge and its boundaries |
| [System](system.md) | System boundaries, invariants and behavioural safeguards |

## Production

The Production Promptbook gives the Director the Human’s authority to prepare the Production. The Director owns it as part of the Production. Work with the Human and, for a House commission, the Impresario to record what the Production must achieve, what the Director may change and what requires another decision. State applicable House and lender boundaries. Link the Play and Repertoire, or describe which Plays share the brief. Express the permissions and constraints in words. Agree the language and any authorized language-specific conditions with the Human under the invariant in [Performance](#performance).

## Performance

Give a fresh Company the accepted conditions it needs to act. Carry forward decisions that change what it may do, perceive or preserve, including approved substitutions, which outcomes stay protected or open, and Pitch scope. Use the linked authored material for inherited facts and cues. Name the scope and operative realization where an authorized staging choice differs. Leave preparation alternatives and rationale with preparation.

**Language is an invariant.** Resolve one matrix language from the authored material: an explicit valid `language:` (one BCP 47 tag) on the element, then the Play or Pattern reached through its links, then a declared House default where one exists, then `en`. Every Play and Pattern declares its language; a shared element reached from Plays in different languages must declare its own. An invalid or conflicting declaration is a gap to resolve, not permission to fall back. The resolved Play language is the audience surface; confirm it with the Human in preparation (also for direct staging), and make it binding in the accepted Performance Promptbook. Keep canonical English architectural headings, YAML keys and machine markers unchanged; write new Promptbook prose, telling and dialogue in the accepted language, with the enacted exceptions supplied by the linked material and marked passages. `description` remains English where used as discovery metadata; `voice` and Pitch register do not set language.

Preserve each selected file's language: a loan or link is not a translation. Voice foreign-language passages in their marked tongue and preserve verbatim historical spelling and written dialect; balanced `<span lang="…">` and `<div lang="…">` mark those passages and original-language quotations. Names, adopted loanwords, front matter, link targets, code and canonical headings need no such mark; a Persona's dialect described in standard-language prose is a trait, not a marked passage. Use valid tags rather than detector codes (for example `de`, not `deu`); use script, region or registered variants only where they mean what is enacted, and private-use subtags only from the project registry. Leave Persona linguistic competence and in-world comprehension to the established Persona conditions, not to the detected language or to the audience's access. State agreed language-specific role conditions and any access aids in the relevant HACKS chapters.

Clarify a missing or conflicting language decision out of role. Carry the accepted language through opening, continuation, mode changes, handoffs, resumption and closure; do not silently switch it in response to a turn. A new audience language requires a new Production or a separately commissioned translation (its own file set and `language:`, with Estate linking the original), not an implicit change in the open Performance. Keep raw captures in the languages actually enacted.

Choose how the Human relates to this Performance. The same authored Play can support a different Promptbook for each WIP mode. Make the agreed relation apparent in the opening move, and choose when the first opportunity to attend, steer or act becomes meaningful.

| WIP mode | Human relation and opening | Progression |
| --- | --- | --- |
| **Watching** | Outside the World. Open with circumstances the Human can witness. | **World-driven.** Advance when the authored and agreed conditions allow, without waiting for Human moves. |
| **Interacting** | Steering from outside the World. Open with a meaningful opportunity to influence what the Performance follows next. | **Human-driven.** Yield where an out-of-world intervention can steer progression. Apply the intervention outside the fiction. Let enactment establish any resulting Persona speech, choices or knowledge. |
| **Participating** | Inside the World. Open from the Human’s situated perception and standing, where the circumstances give them something to respond to. | **Human-reactive.** Let the Human respond within those circumstances. Resolve the effects of their actions within the World, then let its changed circumstances offer further opportunities. Leave the Company free to act when the Human waits. |

Make WIP operative through the existing chapters. In **Human**, state the relation and distinguish retained out-of-role directorial authority from ordinary requests and situated actions. In **Agent**, preserve each Persona’s own choices and responses in every mode. In **Collaboration**, establish the opening, what advances play, and where to yield. In **Knowledge**, set what the Human can receive and what a role they inhabit can know or disclose. In **System**, state the binding conditions for advancement, pause and closure. If the Production permits a change of mode, make the transition explicit and carry forward established events. Clarify a missing condition out of role when it blocks play.

For Watching, state when progression is permitted and when it stops. An external execution loop supplies opportunities to advance at a configurable pace. Its scheduling and the timing of audience presentation are separate technical concerns. Fictional time advances according to the Production’s conditions.

Across turns, carry forward established events, the effects of actions, who knows what, holdings and commitments, and unsettled stakes that can still matter. For a new Company, supply the relevant state as of the cutoff. Resume an open Performance from that state. Ask about an ambiguous intervention when its meaning would change a binding condition or an established event.

End at the first applicable stopping event in the Play or its authorized realization. Identify the act, actor or recipient if a nearby event could be mistaken for it. After closure, answer an ordinary continuation out of role. If the Human explicitly authorizes a new scope, enact it as a separate passage, preserving the closed record and the consequences it established.
