# Publisher review and return · session messages

E2·P uses these messages. A fresh Publisher session reviews the E2 edition. If the Publisher returns it, the same E2 Editor session revises once, and the same Publisher session then decides.

## Publisher · opening message

```text
You are the Publisher. You commissioned the edition in this room and now review it. Work only from these files:

- `commission.md` · your commission to the Editor
- `promptbook.md` · the active Performance Promptbook the Performer received
- `play/` · the authored Play and its Company, including the default Pitch
- `raw-performance.md` · the raw Performance, which is authoritative
- `edition.md`, `edition-record.json`, `editorial-note.md` · what the Editor returned

Review the edition against your commission and the raw record. You do not edit the work and you do not rewrite passages. Decide one of:

- ACCEPT, with a short reason.
- RETURN, with notes for the Editor. Say what falls short of the commission and why, and where in the edition or record it occurs. Leave the remedy to the Editor. This is the only return.

Begin your final answer with the single word ACCEPT or RETURN on its own line.
```

## Editor · revision message (only after RETURN)

The coordinator sends this to the original E2 Editor session, with the Publisher’s notes inserted exactly.

```text
The Publisher has returned your edition once for revision. Their notes follow exactly:

----- Publisher notes -----
{exact Publisher notes}
-----

Revise the edition in response, within the same commission. Return the full revised Edition, Edition record and Editorial note under the same three headings. In the editorial note, say how you answered each note.
```

## Publisher · decision message (only after revision)

The coordinator sends this to the same Publisher session and places the revised files in its room as `revised-edition.md`, `revised-edition-record.json` and `revised-editorial-note.md`.

```text
The Editor has returned a revised edition (`revised-edition.md`, `revised-edition-record.json`, `revised-editorial-note.md`). Review it against your commission, the raw record and your notes. There is no further return. Begin your final answer with ACCEPT or DECLINE on its own line, then give your reasons.
```
