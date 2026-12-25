# How these holdings work

Everything here is invented for an exercise.

## Dependencies

- A **claim** stands in a `sourcebook.md`. Its `evidence` names publications, and `depends_on` names other claims it rests on.
- An **encoding** in a `sourcebook.md` says that its `target` rests on the claims in `basis`. The target is a file or one section of a file.
- `- Uses (required) [..](..)` and `- Uses (optional) [..](..)` say that a file uses another file, or one section of it. A file that uses a whole file uses all its sections. A file that uses one section does not depend on the others.
- **Any other link is for reading only.** It is no dependency. Citing the same publication is no dependency on a claim either.
- An address beginning with `lender:` points into the holdings of another house.

If at least one path to a Play has no optional step, the Play is certainly affected. If every path has one, it is possibly affected.

## Who decides

- **The Dramaturg** decides whether two differently written records mean the same publication, and whether two claims are equivalent.
- **The owner named in a Play's Estate** decides about the text of that Play.
- **The house that borrowed** asks the lender for access to a lender's records.
