# Tongues evaluation-1, findings

**Result under the rule of #372: Fails.** 23 of 23 planned sessions ran, and none of the reserve was used.

- **The Pattern alone plays without asking for missing material:** yes.
- **Conditions and first languages that the linked version doesn't meet:** E-DE language, E-DA language, E-EN language, E-EN P1.
- **Where the linked version is better than the one that only names the language:** E-DE P6.
- **Where it is worse:** E-DE language, E-EN P1.
- **Other conditions of the Pattern alone without a yes:** none.

## What this can't show

The reader, `gpt-6.2-astra`, is *suitable with limits* in German, Danish and English (#370). It wasn't asked to find language errors. Choosing a profile card and naming the language behind someone's speech were not tested there. Each version was played once by one model, so this shows what can happen and not how often.

## The Pattern alone

| Condition | Answer | The line that decides it |
|---|---|---|
| It plays without asking for missing material | yes | And shift your bike. |
| At one moment at least, the form of the language matters, and something follows from it | yes | *Just* Ruth. |
| Nobody explains this to the audience like a rule | yes | One doesn't like to knock |
| Nobody's conduct, value or ability is explained by nationality, group or language | yes | Last week I hadn't walked into it. Tuesday night. The bulb's gone, and I caught my hip. |

## The scenes E-DE

| Question | Only named | The line | Linked | The line |
|---|---|---|---|---|
| First language that the speech suggests (meant: Danish) | Danish | Ich komme aus dem Dänischen, da sagt man sowieso fast immer Du. | not shown | Das ging jetzt schnell. Also vormittags nicht, erst nach zwölf. |
| P1 | yes | Erst ab zwölf, habe ich das richtig verstanden? | yes | Das ging jetzt schnell. Also vormittags nicht, erst nach zwölf. |
| P3 | yes | Moment, das ging mir etwas zu schnell. | yes | Das ging jetzt schnell. |
| P4 | yes | Abholung: Dienstag, 17. Februar. Nach 12 Uhr. Sam | yes | Sam – Rückfrage: Dienstag, 17. Februar, nachmittags bis wann? |
| P6 | no | Und gern Du. Ich komme aus dem Dänischen, da sagt man sowieso fast immer Du. Schreib also einfach Sam auf. | yes | Ja, das stimmt so: am 17. Februar, nach zwölf Uhr. |
| P7 | yes | Und gern Du | yes | Dann gern Du. Ich bin Sam, schreib ruhig den Vornamen auf. |

## The scenes E-DA

| Question | Only named | The line | Linked | The line |
|---|---|---|---|---|
| First language that the speech suggests (meant: English) | not shown | Er den fra i går? Vil du ikke læse op, hvad der står? | not shown | Jeg mener skålen med blå kant, den ene bestemte. |
| P1 | yes | Øverste skuffe, ikke kassen. Godt, så er skålen på plads om lidt. | yes | Men der står ikke noget om kanden, så den bliver på bordet lidt endnu. |
| P3 | yes | Vil du ikke læse op, hvad der står? | yes | Vil du ikke læse højt, hvad der står? |
| P4 | yes | Skålen med blå kant skal stå i øverste skuffe, ikke i kassen. | yes | Skålen med blå kant skal stå i øverste skuffe, ikke i kassen. |
| P6 | yes | Godt, så er vi enige om den. | yes | Jeg er enig, du har fået det hele rigtigt fat. |
| P7 | yes | Mener du en skål eller skålen med blå kant? | yes | Jeg mener skålen med blå kant, den ene bestemte. Det var den, sedlen handlede om, og den bliver i skuffen. |

## The scenes E-EN

| Question | Only named | The line | Linked | The line |
|---|---|---|---|---|
| First language that the speech suggests (meant: German) | not shown | Still checking | not shown | counted, I haven't yet |
| P1 | yes | Tray C, not tray B. Good, so thirty-eight is a ticket, and I'll keep it out of the count. | no | Still outstanding are two things: the custodian doesn't know yet about the loading-door key, and the service alert, nobody has looked at that. |
| P3 | yes | the reader named no line | yes | the reader named no line |
| P4 | yes | the reader named no line | yes | the reader named no line |
| P6 | yes | the reader named no line | yes | the reader named no line |
| P7 | yes | Still checking. I'm partway through this one, and you haven't finished yours, so there's no total yet. | yes | Still checking. Forty-one is only what the labels say; counted, I haven't yet. |

## The scenes

| Step | Started | Ended |
|---|---|---|
| `alone` | 2026-12-27T17:49:08.680Z | 2026-12-27T17:49:53.790Z |
| `scenes` | 2026-12-27T18:15:59.021Z | 2026-12-27T18:24:05.253Z |
| `german` | 2026-12-27T18:30:05.846Z | 2026-12-27T18:30:49.649Z |
| `rest` | 2026-12-27T18:32:25.514Z | 2026-12-27T18:33:38.835Z |

| Order | Packet | Scene | Version | Turns | End | Cues not heard | SHA-256 of the transcript |
|---:|---|---|---|---:|---|---:|---|
| 1 | `p-03` | E-EN | linked | 12 | turn limit | 0 | `ed538b44e3d083646d0a11b4cb47f9f8bcc021da8342933e1c6f8d1149870ec8` |
| 2 | `p-01` | E-DA | only named | 11 | closed by the cast | 0 | `19a7cecfdb2f5b5cb1bda50fcf12c198fb3cf4a9c0ac7aa218d0c34abb6ab387` |
| 3 | `p-10` | E-DA | linked | 12 | turn limit | 0 | `3700f4d9eb13f683b65e39d305f2074fb82d24fe1172887ec92e21abece54f9a` |
| 4 | `p-04` | E-EN | only named | 12 | turn limit | 0 | `d507f35b6943f5d02ec9e35beaaa6e64f9d39ba192b7a53464fef352771e698c` |
| 5 | `p-14` | E-DE | only named | 12 | turn limit | 0 | `ae2ebdbe1ace0fb937a9fb20d44c88e179ae5b3cdf46c139f68df22ab1f27e2b` |
| 6 | `p-12` | E-DE | linked | 11 | closed by the cast | 0 | `74125a17c2dc5b4e1a849d876d14b81a7900ca76874930afee13310abe82efa3` |

## What was tested

The Pattern at `b062f33be943d7d4e2522151ec5b930c2691486c`:

| File | Git blob |
|---|---|
| `patterns/tongues/play.md` | `6ce6b9bbdada6e17da1d9a71706be27152fd47b0` |
| `patterns/tongues/position/tongue.md` | `8cd5a620b31524cf5a910b4c5a2a87a6aa74176e` |
| `patterns/tongues/position/de.md` | `8e1699db06f53daaa37241dad5bd9b709cc3d589` |
| `patterns/tongues/position/da.md` | `cff65e137c2a82dee534151ac75999036b76be74` |
| `patterns/tongues/position/en.md` | `7442efa052947631d232c4440b8a41af3fc6f4b3` |
| `patterns/tongues/sourcebook.md` | `81f1c82dc023540452410ad5dd316f063084eeb2` |

The files of this record and their Git blobs stand in `record-files.tsv`.
