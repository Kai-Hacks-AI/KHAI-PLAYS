---
title: Relocation of Die Erbsenprobe (plays/grimm-play to plays/die-erbsenprobe)
language: en
---

# Relocation of *Die Erbsenprobe*

## Why it moved

By Owner direction before Opening (`company/323`), every Play lives at `plays/<author-chosen title slug>` rather than under its house or author. *Die Erbsenprobe* moves from `plays/grimm-play` to `plays/die-erbsenprobe`. There is no artistic rework and no new Generalprobe; this record proves mechanical equivalence between the old and new Play folders.

## Rehearsals and revisions

- **Old Rehearsal (kept intact, never deleted):** `rehearsal/plays/grimm-play` at `2cb60452e1dd793ea255c8b1e3cb334d716eb633` (registration `delivery/commissions/plays-grimm-play.json`, issue `#503`, spent).
- **New Rehearsal:** `rehearsal/plays/die-erbsenprobe` established at `cf2f6e28fa17ec87b97198580116c70df1100ed6` (registration `delivery/commissions/plays-die-erbsenprobe.json`, issue `#503`).

## Equivalence summary

- **Play files moved:** `14` (all UTF-8, mode `100644`).
- **Lines changed in Play files:** `26` lines across `13` files (`play.md`: `14`; 12 member files: `1` each; `sourcebook.md`: `0`).
- **Body lines changed:** `0`. Every line below the closing `---` YAML front-matter delimiter in all `14` files is byte-for-byte identical to `2cb60452`.
- **Remaining `plays/grimm-play` occurrences in Play files:** `0`.
- **Revert check:** `14/14 PASS`. Replacing `plays/die-erbsenprobe/` back to `plays/grimm-play/` in each of the `14` Play files restores the exact original SHA-256 on `2cb60452`.
- **Total files in this move:** `28` (`14` Play files + `13` carried historical records + `1` `relocation.md`).
- **Historical commission records:** `13` carried along, `3` kept in the old Rehearsal (`rehearsal/plays/grimm-play` at `2cb60452e1dd793ea255c8b1e3cb334d716eb633`). Every carried record under `commissions/plays-grimm-play/` is copied byte-for-byte under its original folder name and original paths with identical SHA-256 (`13/13 PASS`).

## Play files (14)

| Old path | New path | Changed lines | SHA-256 before (`2cb60452`) | SHA-256 after | Revert |
| --- | --- | ---: | --- | --- | --- |
| `plays/grimm-play/persona/die-fremde.md` | `plays/die-erbsenprobe/persona/die-fremde.md` | 1 | `37891d9ca8e0c43cd1f3350faa0d2349ca40f3715ad0f4a539b343b0373c3f67` | `9db267499d1e934f04bfede0e15c99ad203385d48287c4561f0d880737846d4a` | PASS |
| `plays/grimm-play/persona/koenig.md` | `plays/die-erbsenprobe/persona/koenig.md` | 1 | `1e053bc5ec0349dfd4a6a18d8ca3a20c66b4a4cf1b93673612aa8f212e7ff934` | `d35e68e83f1d2c8ed3d2ffac8a62f7823889dd4931dcc6646d2dc44e54eaeaa7` | PASS |
| `plays/grimm-play/persona/koenigin.md` | `plays/die-erbsenprobe/persona/koenigin.md` | 1 | `d10213fadd9e2ce6fced9370872465b40780e5fa0dd4cd215da8afb9014d83bf` | `3b7864373a3df70d44587be3af41782d6970a8348c0bfa43bbb73c2c40919aa9` | PASS |
| `plays/grimm-play/persona/prinz.md` | `plays/die-erbsenprobe/persona/prinz.md` | 1 | `3e5658dfc544293ce9841db52aa879f61dfbb1ff4d5db95406a9178cb3d8ba85` | `8368c6e3d01fe6817c37f4a6c678aed05c0001c88b16dda46333c3eae5820780` | PASS |
| `plays/grimm-play/piece/bildnis.md` | `plays/die-erbsenprobe/piece/bildnis.md` | 1 | `f0ca0c14b6112972a5b7a850bf2f885ec67efd6b3d0b9087640d5e64243a5c5d` | `adbdb951d23075f32ee788e72c70be9fdaa536cfcdfbd0d4937d8aef9915516d` | PASS |
| `plays/grimm-play/piece/drei-erbsen.md` | `plays/die-erbsenprobe/piece/drei-erbsen.md` | 1 | `662a90dcf88d1e4fb1a995bea6b3c0e672280849cd9dd83d2b40bcaf0843e5d2` | `d195b6446a9749b663a875619d73c2f2c456f005140f2bc1ca62313ad9325144` | PASS |
| `plays/grimm-play/pitch/nasse-schuhe.md` | `plays/die-erbsenprobe/pitch/nasse-schuhe.md` | 1 | `ebee517a3a0e87e83cb7753ce454d1cf19ef9c7341e625f18a4ba7cb463b1139` | `06e5bdb19243021c567c334a11dab114f100f1f1544f9421888c36770cd5aeec` | PASS |
| `plays/grimm-play/place/saal-am-tor.md` | `plays/die-erbsenprobe/place/saal-am-tor.md` | 1 | `714240590b722dccbdfc0340210499b84b608c7f522a7748fba759cd0447d8e7` | `c6eb7b1c0a4c2d2a6a190119c6452037163c18776ecf844a63aa678cdb4bcca2` | PASS |
| `plays/grimm-play/place/turmkammer.md` | `plays/die-erbsenprobe/place/turmkammer.md` | 1 | `5680fd716dc4acbaca81d8e77b1e0d9c34fecfe9d5be666feafc45cb0925005a` | `7e8890d5024d5e22ccb4aa8de18fbbd87c9471229f1f898fa42c984fe2363f20` | PASS |
| `plays/grimm-play/play.md` | `plays/die-erbsenprobe/play.md` | 14 | `250ff2569b7eeaf7a866d30717046842fe77137fc050b3cd18d535b3f915b2e5` | `4455dae18f0aef9657d1cc12d8c61e53a48a950ef5aa3d3ecbfdd08173d5b796` | PASS |
| `plays/grimm-play/plot/der-morgen.md` | `plays/die-erbsenprobe/plot/der-morgen.md` | 1 | `dfaef2f5718f4144fbc9470349d9542081a85fa7932c1b1cbd0a8a1512654cc9` | `d9b50e7a91449aa4eeab0f5c7dc0a3f6e48afbdd68cb390897d1138731bbcdaa` | PASS |
| `plays/grimm-play/plot/die-nacht.md` | `plays/die-erbsenprobe/plot/die-nacht.md` | 1 | `c40c83a71adc67e23cf62deee08f1286dd03bb4b7d33f987c3e1e9d2ed31b79a` | `0226c816079e19521022c94eae955db594a2c7eebd90f008985816265557bfb6` | PASS |
| `plays/grimm-play/plot/vor-der-tuer.md` | `plays/die-erbsenprobe/plot/vor-der-tuer.md` | 1 | `57247d8ff1e35fe764ac5b5f31b1b1bd177c2edde1781dc5ccb3db78667af3f7` | `f8191e2693b0b757eb1eb97d08f1abbec56ed4c2e5f1af30fcf55f81173c1b0a` | PASS |
| `plays/grimm-play/sourcebook.md` | `plays/die-erbsenprobe/sourcebook.md` | 0 | `c79a10b7053b39df6e87deae8532b0565e551a12ff816ee7ca299da182a000bd` | `c79a10b7053b39df6e87deae8532b0565e551a12ff816ee7ca299da182a000bd` | PASS |

## Changed front-matter lines (26)

Every changed line replaces `plays/grimm-play/` with `plays/die-erbsenprobe/` inside YAML front matter only:

### `plays/grimm-play/persona/die-fremde.md` → `plays/die-erbsenprobe/persona/die-fremde.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/persona/koenig.md` → `plays/die-erbsenprobe/persona/koenig.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/persona/koenigin.md` → `plays/die-erbsenprobe/persona/koenigin.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/persona/prinz.md` → `plays/die-erbsenprobe/persona/prinz.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/piece/bildnis.md` → `plays/die-erbsenprobe/piece/bildnis.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/piece/drei-erbsen.md` → `plays/die-erbsenprobe/piece/drei-erbsen.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/pitch/nasse-schuhe.md` → `plays/die-erbsenprobe/pitch/nasse-schuhe.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/place/saal-am-tor.md` → `plays/die-erbsenprobe/place/saal-am-tor.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/place/turmkammer.md` → `plays/die-erbsenprobe/place/turmkammer.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/play.md` → `plays/die-erbsenprobe/play.md` (14)

| Line | Before | After |
| ---: | --- | --- |
| 7 | `source: "plays/grimm-play/sourcebook.md#origin"` | `source: "plays/die-erbsenprobe/sourcebook.md#origin"` |
| 8 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |
| 11 | `    - plays/grimm-play/plot/vor-der-tuer.md` | `    - plays/die-erbsenprobe/plot/vor-der-tuer.md` |
| 12 | `    - plays/grimm-play/plot/die-nacht.md` | `    - plays/die-erbsenprobe/plot/die-nacht.md` |
| 13 | `    - plays/grimm-play/plot/der-morgen.md` | `    - plays/die-erbsenprobe/plot/der-morgen.md` |
| 14 | `    - plays/grimm-play/persona/prinz.md` | `    - plays/die-erbsenprobe/persona/prinz.md` |
| 15 | `    - plays/grimm-play/persona/koenig.md` | `    - plays/die-erbsenprobe/persona/koenig.md` |
| 16 | `    - plays/grimm-play/persona/koenigin.md` | `    - plays/die-erbsenprobe/persona/koenigin.md` |
| 17 | `    - plays/grimm-play/persona/die-fremde.md` | `    - plays/die-erbsenprobe/persona/die-fremde.md` |
| 18 | `    - plays/grimm-play/place/saal-am-tor.md` | `    - plays/die-erbsenprobe/place/saal-am-tor.md` |
| 19 | `    - plays/grimm-play/place/turmkammer.md` | `    - plays/die-erbsenprobe/place/turmkammer.md` |
| 20 | `    - plays/grimm-play/piece/bildnis.md` | `    - plays/die-erbsenprobe/piece/bildnis.md` |
| 21 | `    - plays/grimm-play/piece/drei-erbsen.md` | `    - plays/die-erbsenprobe/piece/drei-erbsen.md` |
| 22 | `    - plays/grimm-play/pitch/nasse-schuhe.md` | `    - plays/die-erbsenprobe/pitch/nasse-schuhe.md` |

### `plays/grimm-play/plot/der-morgen.md` → `plays/die-erbsenprobe/plot/der-morgen.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/plot/die-nacht.md` → `plays/die-erbsenprobe/plot/die-nacht.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

### `plays/grimm-play/plot/vor-der-tuer.md` → `plays/die-erbsenprobe/plot/vor-der-tuer.md` (1)

| Line | Before | After |
| ---: | --- | --- |
| 6 | `owner: plays/grimm-play/play.md` | `owner: plays/die-erbsenprobe/play.md` |

## Plain-words statement (for Stage Manager, `02-stage-manager-11.md`)

All `26` changed lines are YAML front-matter path references (`owner:`, `source:`, and the `12` member path entries in `play.md`). **Zero lines below the closing `---` front-matter delimiter changed** in any of the `14` files — not a single word of the dramatic text, dialogue, stage notes, headings, or `sourcebook.md` changed (`sourcebook.md` is byte-for-byte identical).

**Transparency on session inputs:** The Generalprobe authorizations (`auth-001`, `auth-002`, `auth-003`) and the Critic's first judgement supplied the `13` Play `.md` files whole (including their YAML front-matter headers), so those `26` YAML relation-path lines were present in the headers of the supplied files (listed in full above). The separate prompt/transcript files (`reading-play-playing.md`, `reading-play-reading.md`, `text-play-playing-1.md`, `text-play-playing-2.md`) contain `0` occurrences of `plays/grimm-play`.

## Historical records carried along (13, byte-for-byte identical)

Copied untouched under their original folder name `commissions/plays-grimm-play/` and original internal paths as history (`13/13 PASS`):

| Old path | New path | Bytes | SHA-256 | Match (`2cb60452`) |
| --- | --- | ---: | --- | --- |
| `plays/grimm-play/commissions/plays-grimm-play/acceptance.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/acceptance.md` | 6503 | `b36543a91941ab77b7acf05f24764cdf57432fcb3f098cad15408f0e2ab284c3` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/author-brief.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/author-brief.md` | 18382 | `6f03ecb34e4411b4adc4def7a4a14595740cb2f047c5261c801d5a4e005fcbda` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001-record.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/authorizations/auth-001-record.md` | 2890 | `11be79270b5d7619a22b9289d37bee6cf571253fd0b3d036e2b3a1b41d3b1e94` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-002-record.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/authorizations/auth-002-record.md` | 2890 | `7f4c27dc3fa21b18d9cfa40bbe1dd3d69c3c34aa2741657862d27e1b6e4cc91e` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-003-record.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/authorizations/auth-003-record.md` | 3178 | `1729e995434073ae81c3f9bf7b8c7735f71b5ca26401871921b1dc4aac1cc351` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/commission.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/commission.md` | 2758 | `fafdf7a851d5fd83154256196656fd6317f893a5d8d965aa4a67ab4e2cf4c7fe` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/final-review-record.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/final-review-record.md` | 6421 | `5891c8d24d39e4d18c629821e0a8791c45b72c22b95cd69a87abbc3385fb8bbe` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/operator-brief.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/operator-brief.md` | 8047 | `107054edd381055b25c808388ab503c7c45b157e86ab086c1ab62769e5d102b1` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/reading-play-playing.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/reading-play-playing.md` | 949 | `e9915e4e737e784a48b05f46d72335220ee945959d1cb6c903f3c24e64013b97` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/reading-play-reading.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/reading-play-reading.md` | 1272 | `7717af307d4f8199e8134dc97254141a001fb95d29fd1c387a68e5666d6518ed` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/round-play-generalprobe.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/round-play-generalprobe.md` | 7608 | `6f0f82f7cec18a08c1fc17b5a276e74bd8708dc2057b51e17419f45d90666af0` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/text-play-playing-1.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/text-play-playing-1.md` | 15429 | `a125dc0db840fee4fdfee6c8115d4935bb1888d16e62c2ab0ce0d24979121464` | PASS |
| `plays/grimm-play/commissions/plays-grimm-play/text-play-playing-2.md` | `plays/die-erbsenprobe/commissions/plays-grimm-play/text-play-playing-2.md` | 15758 | `fe71a619f1d9612349625c97c3996d673f7b730bdd895c4a0eee95f7bc77b145` | PASS |

## Authorizations kept in the old Rehearsal (3)

These three authorizations name states that exist only in the old Rehearsal (`rehearsal/plays/grimm-play`), so they are kept there unchanged rather than loosening the delivery check.

| Old path | SHA-256 checksum | Old Rehearsal state |
| --- | --- | --- |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md` | `0bca01e36adea1067c0ec69da806eb6bf7d0d1cfd7db3535f53f22a4ca04d91d` | `rehearsal/plays/grimm-play` at `2cb60452e1dd793ea255c8b1e3cb334d716eb633` |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-002.md` | `9f6755cf04a9d0548012d623c70e17e09df9cafd5e5e52df28f2f1aae538fcc4` | `rehearsal/plays/grimm-play` at `2cb60452e1dd793ea255c8b1e3cb334d716eb633` |
| `plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-003.md` | `30ae64fb3f14c7b0c98fa6d000a55b35f4097aa140b2cd9e09adb6a239a85171` | `rehearsal/plays/grimm-play` at `2cb60452e1dd793ea255c8b1e3cb334d716eb633` |
