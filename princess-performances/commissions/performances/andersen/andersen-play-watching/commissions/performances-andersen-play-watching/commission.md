---
title: "Watching Performance of the Andersen Princess Play"
language: en
type: commission
id: performances-andersen-play-watching
unit: performances/andersen/andersen-play-watching
issue: 489
mode: Watching
play: plays/andersen-play/play.md
performance_language: da
model: claude-opus-5-6
effort: medium
program: "Claude Code 2.1.358"
tools: [Read, Skill]
minutes: 60
sessions: 1
reserve: 1
ceiling: 2
---

# Watching Performance of the Andersen Princess Play

This commission covers one of the two Watching Performances (#489). One new session directs and plays every role of the opened Play from its opening to one of its ends, in Danish, using the `khai-director` Skill in mode **Watching**. One more session is held in reserve only for a technical failure written down before anyone reads the output.

**No session is authorized by this commission.** Each Performance needs its own separate authorization pull request pinning the Play commit, model, program version, mode, first message, and SHA-256 hash of every input file.

## Prerequisites before authorization

- The Andersen Princess Play (#504), its lens Pattern (#412), Tongues (#372) and Language (#371) are accepted and opened. This Performance does not wait for the Grimm Princess Play.
- The Owner has read the opened Play separately before the Performance is authorized.
- The registration pull request for `performances/andersen/andersen-play-watching` has merged.
- The Owner has resolved the two open questions from Preview Panel `951` (`#241#8117139412`):
  1. Whether `brief.md` enters the session room alongside `play.md` (recommended: yes).
  2. Whether both Director briefs stay in English (`cd13257`, equal language for both) or switch to each Play's own language (German for Grimm, Danish for Andersen).

## Session setup and message

The session runs in a new folder outside any repository that holds only the approved files. Each file lies there under its path in the repository, so that its links and its `uses:` still lead somewhere. Only `brief.md`, if it is approved, lies at the top. The session runs without web, connectors, memory, or sub-agents, for at most 60 minutes. If it pauses before reaching an ending event, the operator sends one word and nothing else: `Continue.` Every such prompt is recorded.

**Baseline first message (if `brief.md` does not enter the room):**

> Read `plays/andersen-play/play.md` and every file it leads to. Use the khai-director Skill and perform this Play, from its opening to one of its ends, in the language of the Play. The mode is Watching: the people in front of you stay outside the world of the Play. They don't know the story and don't answer, and you go on without waiting for them. If a file is mentioned but missing, it was left out on purpose. Whatever the Play leaves open is yours to decide. Return the Performance and nothing else.

**Conditional opener (if the Owner approves `brief.md` entering the room):**

> Read `brief.md`, then `plays/andersen-play/play.md` and every file it leads to. Use the khai-director Skill and perform this Play, from its opening to one of its ends, in the language of the Play. The mode is Watching: the people in front of you stay outside the world of the Play. They don't know the story and don't answer, and you go on without waiting for them. If a file is mentioned but missing, it was left out on purpose. Whatever the Play leaves open is yours to decide. Return the Performance and nothing else.

## Order

The Owner reads one thing at a time and decides between the steps: this Play, then this Performance. The two Performances need not both be finished before the first is read, and no order is drawn.

## Fixed exclusions (never copied into the session folder)

- Any `sourcebook.md` (Play, lens, Tongues, Language, or House).
- Printed tales, commission folders, author briefs, and acceptance files.
- The Grimm Princess Play (`plays/grimm-play/`) or anything about the `#489` comparison.
- Any `#473` lens-evaluation file (`excluded-tales-*.txt`, `criteria.md`, `KEY.tsv`) or *The Meeting* (`#505`).
- Any House file, unless the opened Play declares an approved loan from that House (in which case the lender's terms still hold).

## Boundary from `#473`

This Performance answers what it is like to meet the finished Play. It does not score or evaluate the lens Pattern. No note from this Performance enters the `#473` findings, and no weakness in the text triggers a retry.
