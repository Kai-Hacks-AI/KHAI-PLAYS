# Held revisions of four Patterns (1177)

**Held. Nobody has commissioned them.** They are Scene Shop's proposals 1147, 1148 and 1151 on [#544](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/544), made into whole patches. In all of them the performers' files stop explaining what a tongue, a tale or an ability does *not* decide. The Sourcebook says it once. Each needs the Owner's commission and a Casting of its own.

| Patch | Applies on | Files |
|---|---|---:|
| `tongues.patch` | `60e7028` | 6 |
| `grimm.patch` | `49c542b` | 2, with the right pages of *Die Erbsenprobe* |
| `andersen.patch` | `1a20127` | 2, with the same pages |
| `language.patch` | `97d33f9` | 7 |
| `grimm-after-lens-opening.patch`, `andersen-after-lens-opening.patch` | the same tips, once the patch of [`lens-opening`](../lens-opening) is in | 2 each, without the pages |

`tongues.patch` and `language.patch` also apply after the `owner` lines of the rename.

## What each one costs in testing

| | Commissioned before its test starts | Commissioned after its test |
|---|---|---|
| **Tongues** | no extra session. The new text goes into evaluation-2 before it is frozen, and its 45 planned sessions test the new text | 45 again |
| **Grimm** | no extra session, but new hashes, a new freeze and one more check on Windows | 21 again, because the performers get `play.md`. Or the Owner accepts two untested sentences |
| **Andersen** | the same | 29 again, or the same decision |
| **Language** | no extra session. 28 of the 34 packets are built again before the freeze | nearly all of the 70 again: `process/language.md` is in 28 packets |

The five packets that hold Tongues files belong to the third part of the Language test. They are built again in any case if Tongues changes.

## What we recommend

1. **Tongues and Language: decide before their freeze.** Then the change is free.
2. **Both lenses: don't hold up their tests for this.** They are ready to start, the change is two sentences in one chapter, and the Princess Plays wait for them. Keep it for the next revision that is needed anyway.

Until now the Owner's word on evaluation-2 has been that the Tongues files don't change. So this would be a new decision.

## To know before a yes

- **Danish needs a native reader** in `tongues.patch` (`da.md`) and `andersen.patch`.
- **The guard moves out of the performers' sight.** In Tongues the sentences against judging a person by their language leave the files that performers read, and a performer doesn't get the Sourcebook. Scene Shop asks for one rule in the working instructions instead. It isn't written yet.
- **Tongues' Sourcebook says that its Positions are the ones that were tested.** That would no longer be true, so the patch names the commit of the tested ones and says that the new ones are untested. This sentence is ours.
- **Language's Sourcebook:** Scene Shop's sentence on private thought replaces the half sentence that said part of the same.

**Checked:** each patch applies on its tip. The object check and the language check pass, and the index has no finding, before and after. No test with a model was made.
