# For the Owner: two queues, and no third one

*Items 1641 and 1650, amended on 28 December as [you directed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165706134): exactly `queue/communication` and `queue/commission`. This page holds the exact names and settings for your review. Nothing of it is active, and you switch it on yourself.*

**May these two queues and these two rulesets be set up, exactly as they stand here?** They can come once [the pull request with the queues](README.md#step-3) has landed.

## The whole list of names

| Branch | What it is | Who writes there |
|---|---|---|
| `queue/communication` | the queue of the letters | every seat, without a pull request |
| `queue/commission` | the queue of the records of commissions | every seat, without a pull request |
| `box/communication` | the pull request that takes letters into `repertoire` | whoever packs it. Removed after landing |
| `box/commission` | the same for the records | the same |

**The two boxes need your word too, because you named only the queues.** A queue can't be a pull request itself: every new letter would push to it and take away your approval while you read. So a box holds still what you are looking at. It isn't a queue, nothing waits in it, and the check lets through only what lies word for word in its queue. There is one at a time for each queue, always under the same name.

**If you don't want the boxes,** say so. Then the two queues work all the same. Everybody writes and reads there, and only nothing is taken into `repertoire`.

## How a third name is prevented

| Somebody tries to | What stops it |
|---|---|
| create `queue/other`, `queue/a/b`, `box/other`, or a branch called just `queue` | **GitHub refuses the push.** The ruleset `queue-names` forbids creating anything under `queue/` or `box/` except the four names. Nobody is excepted, you neither |
| spell it differently, `Queue/other` | GitHub lets such a branch be made, as it does any other name. It is no queue: no script reads it, and our check refuses it |
| merge such a branch into `repertoire` or a Rehearsal | **the required check refuses it, whatever is in it** |
| merge one of the two queues directly | the check refuses it. Only the boxes go, and only into `repertoire` |
| bring a letter or a record on any other branch | the check refuses the file on every other route |
| rewrite or delete one of the two queues | GitHub refuses it, by the ruleset `queues` |
| add a queue later | a pull request that changes the list in the check and in the ruleset file, with your approval, and then your own change in GitHub's settings. Both are needed |

**Who can create the two queues?** Until they exist, anybody who may push. That is why the rules come first and you create both right after. From then on they can't be deleted, so nobody can create them anew. **Who can create a box?** Anybody who may push. It needs your approval like every pull request.

**What the rules don't do:** GitHub doesn't read a text when it is pushed to a queue. The check reads it when a box takes it along.

## The two rulesets

`queues`, for exactly the two queues. No force push, no deletion:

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

`queue-names`, for everything else under `queue/` and `box/`. Nothing can be created:

```json
{
  "name": "queue-names",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "exclude": [
        "refs/heads/box/commission",
        "refs/heads/box/communication",
        "refs/heads/queue/commission",
        "refs/heads/queue/communication"
      ],
      "include": [
        "refs/heads/box",
        "refs/heads/box/**/*",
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

**What governs the way into `repertoire` stays as it is:** a pull request, the check *Delivery route*, your approval, and nobody excepted.

## How you switch it on

You need a `gh` that is signed in as you, because only an administrator may add a ruleset. In a fresh clone of `repertoire`, after the pull request has landed:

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
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/box/other --jq '.[].type'
```

The first says `MATCH opening`, `MATCH queues` and `MATCH queue-names`. It also says `MISSING rehearsal`, as it does today: that is an old ruleset for a kind of branch we no longer make. The next two each name `deletion` and `non_fast_forward`, and the last two name `creation`.

**And one real try,** which has to fail:

```
git push origin origin/repertoire:refs/heads/queue/other
```

If GitHub accepts it, the pattern doesn't reach as far as its documentation says. Then please delete that branch, and nobody uses the queues until we have looked.

## The way back

**In GitHub under *Settings, Rules, Rulesets*** you can disable or delete each of the two at any time. The branches stay until you delete them, and what has arrived on `repertoire` stays in any case. No script of ours can loosen or remove a ruleset.
