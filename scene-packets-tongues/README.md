# The six scene packets for Tongues

Tongues has seven runs in #438: the Pattern alone, which has no packet, and these six scenes. In each of three scenes the first language is once only named and once linked to its file.

| Scene | Only named | Linked |
|---|---|---|
| `E-DE` | `p-14` | `p-12` |
| `E-DA` | `p-01` | `p-10` |
| `E-EN` | `p-04` | `p-03` |

They were built with `scene-packets/build.py` from the cast Pattern, `2379ac0`. **None of them holds a file of Language or Cultures,** so they don't wait for either.

| Path | What it holds |
|---|---|
| `packets/` | the six packets and `seat.txt`, with their hashes in `SHA256SUMS` |
| `SHA256SUMS-other-inputs` | the hashes of the message for the Pattern alone and of the eight texts for the readings, seen from the root of the repository |

`seat.txt` has the sentence on the line `voice` that all three teams agreed to. Without it the file was the same as in `scene-packets/`.

They are frozen once their hashes are posted on #438. After that, nothing here changes. A fault in a packet means a new list and a new post.

For the operator only, like the table above.
