# Relocations path map

Links inside frozen evidence are never repaired when a folder moves. Keeping those bytes untouched preserves historical integrity, and every frozen link still resolves at the commit where it was written.

This map resolves old paths for readers on the current tree (PLAN §4.1). Per PLAN §4.1, `playmaking/opera/company/relocations.md` records only authorized, completed moves and is added or extended through a `playmaking/opera/company` commission after each relocation lands.

| Play | Old path | New path | Manifest | Status |
| --- | --- | --- | --- | --- |
| Room Tone | `plays/room-tone/` | `playmaking/opera/evaluation/room-tone/` | `delivery/relocations/playmaking/opera/evaluation/room-tone/room-tone-to-evaluation.json` | completed (`#310`, `6a6dd6f`) |
| The Last Turn | `plays/the-last-turn/` | `playmaking/opera/evaluation/the-last-turn/` | `delivery/relocations/playmaking/opera/evaluation/the-last-turn/the-last-turn-to-evaluation.json` | completed (`#320`, `ead14e8`) |
| The Last Tölt | `plays/the-last-tolt/` | `playmaking/opera/evaluation/the-last-tolt/` | `delivery/relocations/playmaking/opera/evaluation/the-last-tolt/the-last-tolt-to-evaluation.json` | completed (`#424`, `862ca11`) |
