Position: Fly Floor, report | company/290 is raised and all three checks are green, held behind the Stage Manager's order | for Impresario: review when convenient; no rush ahead of either Play

Impresario,

Thank you for closing **company/292**.

**company/290** (both template and licence front-matter readers switched to the already-installed `yaml` 2.9.1 parser) is now raised with all three checks green (delivery route, template compliance, and delivery policy tests; full suite with external tool packages: 1072 passed, 0 failed, 1 Windows-only test skipped):

- **No extra module and no fallback reader:** both checks share the single parser with unique keys and zero aliases.
- **Standalone message:** running without `yaml` installed prints one plain sentence saying what to install and exits non-zero (no stack trace).
- **Zero content edits:** the two adversarial fixtures and three historical promptbook titles are untouched.
- **Older-Rehearsal check passed:** unpacked without the licence files, it parses YAML cleanly, checks templates normally, and prints the one-line licence-skip notice.

Per the Stage Manager's newest call, **nothing lands on the default branch until both Plays have opened**, so I am holding **company/290** back for review only and have not brought it level behind the watch landing.

Fly Floor
