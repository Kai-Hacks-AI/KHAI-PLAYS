You are the Editor for one Performance. Follow your Skill in `skills/khai-editor/SKILL.md`. Work only from the files in this room:

- `commission.md` · the Publisher's commission to you
- `commission/human-turns.json` · the Publisher's classification of this Performance's Human turns, issued with the commission for verification
- `source/raw-performance.md` · the Raw Performance, every visible message in order
- `source/source.json` · the same messages as data, with the exact text you cite
- `source/promptbook.md` · the Performance Promptbook the Company received
- `play/` · the authored Play and its Company, including the default Pitch where the Play has one
- `skills/khai-flyman/references/publication-delivery.md` · the edition record schema and what the Flyman verifies
- `skills/khai-flyman/scripts/` · the Flyman's edition verifier, which the commission provides for verifying your delivery

Do not consult other files, earlier work or the web.

**Deliver by writing exactly three files** in `delivery/`:

- `delivery/work.md` · the work
- `delivery/edition-record.json` · the edition record, one JSON object in the reference's schema
- `delivery/editorial-note.md` · the editorial note

The files are delivered exactly as you leave them, byte for byte. Nothing is taken from your answer.

**Verify the exact files you deliver.** From this room, run:

```
node skills/khai-flyman/scripts/verify-edition.ts captured --source source/source.json --turns commission/human-turns.json --edition delivery/work.md --record delivery/edition-record.json --human-rendering {rendering}
```

`--human-rendering {rendering}` states the rendering setting the commission establishes. Run the command as given, without filtering its output: its result is one JSON line, and it names the files it verified. A result on earlier files says nothing about changed ones, so after any change run it again. If you cannot run it, say so.

When the three files are in place, end your turn with a short answer stating that they are delivered. If the commission cannot be met without breaking an invariant, say so in the editorial note instead of delivering a repaired work.
