# For the Owner: two queues, and no third one

*Items 1641 and 1650, amended on 28 December to your decisions: [exactly these two names](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165706134), and [no branches between a queue and `repertoire`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166581048). This page holds the exact names and settings for your review. Nothing of it is active, and you switch it on yourself.*

**May these two queues and these two rulesets be set up, exactly as they stand here?** They can come once [the pull request with the queues](README.md#step-3) has landed.

| Branch | What waits there |
|---|---|
| `queue/communication` | letters |
| `queue/commission` | the records of commissions |

**A letter or a record reaches its queue as a plain push. The only pull request is the queue itself into `repertoire`.** No pull request goes into a queue, and no rule asks for one.

## How a third name is prevented

| Somebody tries to | What stops it |
|---|---|
| create `queue/other`, `queue/a/b`, or a branch called just `queue` | **GitHub refuses the push.** The ruleset `queue-names` forbids creating anything under `queue/` except the two names. Nobody is excepted, you neither |
| spell it differently, `Queue/other` | GitHub lets such a branch be made, as it does any other name. It is no queue: no script reads it, and our check refuses it |
| merge such a branch into `repertoire` or a Rehearsal | **the required check refuses it, whatever is in it** |
| open a pull request into a queue | the check refuses it. A queue has no required check, so GitHub itself wouldn't stop the merge. Whoever did it has done no more than a push, and the queue's own pull request is checked all the same |
| bring a letter or a record on any other branch | the check refuses the file on every other route |
| rewrite or delete one of the two queues | GitHub refuses it, by the ruleset `queues` |
| add a queue later | a pull request that changes the list in the check and in the ruleset file, with your approval, and then your own change in GitHub's settings. Both are needed |

**Who can create the two queues?** Until they exist, anybody who may push. That is why the rules come first and you create both right after. From then on they can't be deleted, so nobody can create them anew.

**What the rules don't do:** GitHub doesn't read a text when it is pushed to a queue. The check reads all of it when the queue goes to `repertoire`.

## When things cross each other

**A queue goes on while you review it.** That is the price of having no branch in between. No gate gets weaker by it: what you haven't approved can't land.

| What happens | What follows |
|---|---|
| **Two seats push at the same moment** | Git takes the first and refuses the second. The second fetches, puts its letter on top and pushes again. For a commission this also decides who has it |
| **A letter comes in while the pull request is open** | It belongs to the pull request from then on, and the check runs again. If you had approved, GitHub takes the approval back. You read the one new letter and approve the new state |
| **A letter comes in between your approval and the merge** | The merge names the state that you approved. GitHub refuses it, because the queue has moved. Nothing lands that you haven't seen |
| **It happens again and again** | The Postmaster asks the others by letter for a short pause. It is a request and no lock. Meanwhile everybody can read and write as before |
| **Something else has landed in `repertoire`** | The queue takes it in by a plain push, and you approve the new state. So the two queues go one after the other and never at once |
| **The last push came from your own account** | GitHub doesn't let you approve it. Somebody with another account pushes last, for example with the newest `repertoire` |

**How often will that be?** We don't know yet. A round is quick, because the check needs about a minute and you see only what is new since your last look. The merge queue later takes away the fifth row, but not the second.

## When something is wrong: waiting or accepted

**What may be put right depends on one thing: has it been accepted into `repertoire`?**

| | **It still waits in the queue** | **It has been accepted into `repertoire`** |
|---|---|---|
| **May a later commit repair it or take it out?** | yes, a plain one | **never.** It stays for good, as it is |
| **How is it corrected?** | in its place, or by a new text | **only by a new record.** A letter is replaced by a new letter that names it with `Replaces:`. A commission goes on with its next record, or is withdrawn and written anew. Both stay readable |
| **What guards that?** | the description of the pull request names what was changed or taken out before you review it | **the required check.** On a queue it refuses every text that is already on `repertoire` and was changed, moved or removed. On every other route it refuses any touch of a letter or a record |

**So this is about the left column only.** Nobody rewrites a queue there either. The next plain commit puts it right.

| What is wrong | What happens |
|---|---|
| **A letter or a record that the check refuses** | It holds up its queue until it is repaired, and only that queue. Its sender repairs it. If the sender isn't there, anybody takes it out and writes to the sender. A record goes together with those of the same item that come after it |
| **A good one was changed or taken out before it was accepted** | The script and the description of the pull request name it, so that you see it. Anybody puts it back |
| **Something that is no letter, or a changed file of ours** | The check refuses the whole queue until the file is as it is in `repertoire` |
| **Something private or a binary** | Taking it out isn't enough, because **the history keeps it**, and the history lands too. Only you can lift the rule against rewriting. Please do that only for this |

**Talk doesn't stop in any of these cases.** Every letter can be read and answered from its push.

## The two rulesets

`queues`, for exactly the two queues. No force push, no deletion, and no pull request asked for:

```json
{
  "name": "queues",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "exclude": [],
      "include": [
        "refs/heads/queue/commission",
        "refs/heads/queue/communication"
      ]
    }
  },
  "rules": [
    {
      "type": "deletion"
    },
    {
      "type": "non_fast_forward"
    }
  ]
}
```

`queue-names`, for everything else under `queue/`. Nothing can be created:

```json
{
  "name": "queue-names",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "exclude": [
        "refs/heads/queue/commission",
        "refs/heads/queue/communication"
      ],
      "include": [
        "refs/heads/queue",
        "refs/heads/queue/**/*"
      ]
    }
  },
  "rules": [
    {
      "type": "creation"
    }
  ]
}
```

**What governs the way into `repertoire` stays as it is:** a pull request, the check *Delivery route*, your approval of the newest state, and nobody excepted.

## How you switch it on

You need a `gh` that is signed in as you, because only an administrator may add a ruleset. In a fresh clone of `repertoire`, after #615 and the small patch on [who may claim](../addressed-claims/README.md) have landed:

```
node delivery/rulesets.mjs install queues
node delivery/rulesets.mjs install queue-names
git push origin origin/repertoire:refs/heads/queue/communication origin/repertoire:refs/heads/queue/commission
```

Each `install` reads the ruleset back from GitHub and compares it with the file.

**Then look, without changing anything:**

```
node delivery/rulesets.mjs diff
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/queue/communication --jq '.[].type'
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/queue/commission --jq '.[].type'
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/queue/other --jq '.[].type'
```

The first says `MATCH opening`, `MATCH queues` and `MATCH queue-names`. It also says `MISSING rehearsal`, as it does today: that is an old ruleset for a kind of branch we no longer make. The next two each name `deletion` and `non_fast_forward`, and the last one names `creation`.

**And one real try,** which has to fail:

```
git push origin origin/repertoire:refs/heads/queue/other
```

If GitHub accepts it, the pattern doesn't reach as far as its documentation says. Then please delete that branch, and nobody uses the queues until we have looked.

**One thing to look at after the first merge:** the repository deletes a branch once its pull request has landed. [GitHub says](https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches) that rules can prevent this, and `queues` forbids deletion for everybody. We couldn't try it. If a queue is gone all the same, nothing is lost, because everything in it has just landed. You create it again with the line above and switch off *Automatically delete head branches*.

## The way back

**In GitHub under *Settings, Rules, Rulesets*** you can disable or delete each of the two at any time. The branches stay until you delete them, and what has arrived on `repertoire` stays in any case. No script of ours can loosen or remove a ruleset.
