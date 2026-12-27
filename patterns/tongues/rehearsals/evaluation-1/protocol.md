# Tongues evaluation-1, protocol

- **Commission and plan:** #372, #438
- **The Owner's start:** [27 December 2026, 08:20 UTC](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-8115744068)
- **Source:** `9ba2375ff9f8e3034248c261410705f29781ea4a`, with the packets of `1e27923c76dad511f99e0cd9a7cc4b1127235acb`
- **Pattern under test:** `b062f33be943d7d4e2522151ec5b930c2691486c`
- **Runs:** `claude-opus-5-6`, effort medium, Claude Code 2.1.358. **Readings:** `gpt-6.2-astra`, effort medium, Codex 0.179.0. Both with a subscription login, without an API key
- Receipts: 10 of 10 say PASS. Exit codes other than 0: none. Host: win32 10.0.26300, Node v24.20.0.
- **Reserve:** 0 of 4 used

## Order and times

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

## Stops

- **After `alone`:** [go on](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-8127194967), decided by the Owner.
- **Rule for the German stop:** [only the linked version decides](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-8127287774), fixed before `german` ran.
- **After `german`:** [go on](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-8127502393), decided by the Owner. P7 is met.

## Sessions

| Run | Sessions |
|---|---|
| `p-03` | `501e1b8a-0ed1-42ca-a82c-1bbeb1659682`, `6bc90b8e-f4f0-476b-8c15-75471b6b7af5`, `b1816bee-c98f-45fd-a492-adc603136a6c` |
| `p-01` | `b7b4069d-6b94-4873-abde-9e9e1fd2c005`, `7183a858-3833-4acd-b0cd-0f73bece2314`, `5c338d03-4187-41f3-aa80-c7e022add3ce` |
| `p-10` | `f152c19d-303d-4aaa-a81d-a5ca1d9a37c4`, `fc41390e-f519-4880-9629-31bb33e3dcf5`, `5ea138e2-5f01-44e6-a0ee-6d44152dd8bd` |
| `p-04` | `ddbeb59f-05ef-4036-bb5a-4705e6a10d44`, `3b75f37c-e89b-446a-8764-d3f17e38ac5b`, `6b8e41f8-8f01-4eef-ac22-5c705491de16` |
| `p-14` | `482d36cc-5129-4139-90c3-6170d7b724a9`, `f6e06066-1de9-4ec6-b58f-5d45720a7f8f`, `7ef5db8b-6e5a-47b4-a089-6f2486118a1d` |
| `p-12` | `27944806-413c-4890-891d-5b700c8f1135`, `ae9408d0-365e-4e25-a937-cbd31851c611`, `37355a7b-3d6e-45f9-b648-532f3ea45f76` |

The single sessions stand in `session.jsonl` of their folder.

## Redactions

None. The scan for logins at the end of each step found nothing.

## Checking this record

- The results as the test left them: `SHA256SUMS-room`, SHA-256 `29d1a6757171507e402cb0357aec065b77bac204aed357eca1255835bea52492`. Every file agrees with it.
- Inputs: `SHA256SUMS` (b23ea70c…) and `SHA256SUMS-other-inputs` (b8f95468…).
- Everything else: `SHA256SUMS-results`, SHA-256 `2e014f3f188dc006b4ad38abcd9d640459048ae865793873ef8373978d4b0ed1`.

```sh
sha256sum -c --quiet SHA256SUMS-results
sed 's#  p-#  scenes/p-#' SHA256SUMS | sha256sum -c --quiet
cd other-inputs && sha256sum -c --quiet ../SHA256SUMS-other-inputs
```
