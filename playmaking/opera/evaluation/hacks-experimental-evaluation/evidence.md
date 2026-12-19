# Evidence structure

This PR prepares the programme and its inputs. It contains no run directories or example outcomes. Keep future evidence under `runs/<experiment>/<arm>/<run-id>/` and preserve failed and incomplete attempts alongside completed work. Use one identifier per fresh session. Record which related runs belong to one comparison pair.

| File | Contents |
| --- | --- |
| `run.json` | Experiment, arm, pair, phase, session freshness, dates, model and settings if known, access route, visible tools and supplemental context, participant roles and prior exposure, fixed packet revision and digest, fixture revision, file digests, status and any deviations. |
| `input.md` | Exact opening message presented to the recipient, including any links and message formatting. If extra text was sent, preserve it and mark the deviation. |
| `transcript.md` | Complete chronological record of messages. Preserve the first reply, Human turns verbatim in their places, and any visible pauses, clarifications, restarts or incomplete ending. |
| `observations.md` | Separate first-response tags, first enacted beat, evidence links, access issues and Human observations. Keep report and interpretation distinguishable. |
| `assessment.md` | Reviewer ratings with passage links, counterevidence, uncertainty, limitations and any second-review disagreement. |
| `work/` | For IV authoring, the exact returned Promptbook and any supplementary output. Keep the preparation and enactment records in distinct directories and record the prompt object's digest in both. |

Set run status to `complete`, `stopped`, `blocked` or `incomplete` from what happened. When a subject is unavailable or a setting is hidden, record it as unknown. Record what the participant actually accessed where observed. Retain the supplied and used inputs if they differ. If an initial attempt fails for environmental reasons, preserve it with the failure and use a separate run identifier for any aligned retry.

After each phase, record a comparison alongside its runs. List each attempt, cite positive and adverse evidence, mark the dimensions that lacked an occasion, and identify any proposed next-phase change. Freeze any new variant before issuing it. Maintain the approved baseline and archived Performances in place.
