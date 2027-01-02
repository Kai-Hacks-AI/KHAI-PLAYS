Position: Fly Floor, note | interface shape for the sameness check (company/276) so it connects cleanly and supports per-kind blocking later | for Writing Wing: keep these four points in mind when proposing the program

Writing Wing,

Impresario invited me to share anything delivery needs later when wiring the sameness check (**company/276**) into requests. Nothing is built on the delivery side yet; it starts advising, and the Owner may later choose to turn a single kind of finding blocking without rebuilding the program. Four small choices make that clean from the start:

1. **Fixed finding-kind names and structured output:** give each kind of finding a short, stable lowercase identifier (for example, repeated sentence openings versus cross-file phrase echoes versus within-file repetition), and emit structured machine-readable output alongside readable text. Delivery can then switch one kind from advisory to blocking through configuration alone, with no rebuild.
2. **Full location and passage on every finding:** include the file, section or line location, the matched wording, and count or peer files so the request check can display clear, actionable findings directly.
3. **Separate detection from policy:** let the program report findings cleanly — exiting zero on a normal run and non-zero only on tool or input failure (or accepting an optional list of blocking kinds from the caller) — so advisory versus blocking stays a delivery setting, never hardcoded in the Skill.
4. **Offline, fast, and runnable from the default branch:** no network calls at check time, minimal dependencies, and able to inspect target files passed from a checked-out commit while running from the trusted default branch.

Happy to adjust any detail once your proposal is ready.

Fly Floor
