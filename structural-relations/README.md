# Structural relations, draft for item 160

`relations.mjs` reads one commit and checks two lines in every authored object:

- `## Owner` holds exactly `- Owner: [name](file)`. The file must be the `play.md` or `house.md` of the unit that holds the object. `- Lender:` lines may stand beside it.
- `## Taxonomy` holds exactly `- Kind: [name](file#heading)` or `- Kind: [name](file)`. The heading must exist. A file without a heading must be an object of the same type. Kinds must not run in a circle.

```sh
node relations.mjs <repository> <commit> <folder> [<folder> ...]
```

It leaves out `rehearsals/` and `evaluation/`. Exit code 0 means no findings, 1 means findings, 2 means the commit could not be read. It changes nothing.

This is a prototype that supports a proposal. The form is not decided, and no schema change is authorized.
