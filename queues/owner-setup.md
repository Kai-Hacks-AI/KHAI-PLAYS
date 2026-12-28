# For the Owner: two branches and two rules for the queues

*Item 1641. [Approved in principle](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164509811) on 28 December. This page holds the exact names and settings for your review. Nothing of it is active, and you switch it on yourself.*

**May these two branches and these two rulesets be set up, exactly as they stand here?** They can come once [the pull request with the queues](README.md#step-3) has landed.

## What would be there

| Branch | What waits there | Who writes there |
|---|---|---|
| `post/queue` | letters | every seat, without a pull request |
| `item/queue` | records of commissions | every seat, without a pull request |

| Ruleset | Goes for | Forbids | Excepted |
|---|---|---|---|
| `queues` | `post/*` and `item/*`: both queues, and every box that takes something from them | rewriting what was pushed, so also every force push | nobody |
| `queues-stay` | `post/queue` and `item/queue` | deleting the two queues | nobody |

**Why two and not one:** a box is a branch that has done its work once it is merged, and then it may go. A queue may not.

## What you asked for, and what keeps it

| You asked for | It is kept by |
|---|---|
| **no force pushes** | `queues` |
| **governed integration** | the protection that `repertoire` has today, unchanged. From a queue, a text gets there only in a box: a pull request with our check and an approval, at first yours for each box |
| **records are preserved** | on the queues, both rulesets. On `repertoire`, our check: it refuses a box that changes or removes a letter or a record that has arrived |

**What the rules don't do:** they don't read a text when it is pushed. Whoever may write to this repository can push to a queue. The check reads it when a box takes it along, and a text that it refuses stays behind.

## The exact settings

They are files of the pull request with the queues, `delivery/rulesets/queues.json` (blob `c4565b9433c2f2d6ad457ce06294612cc6f8bc6a`):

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
        "refs/heads/item/*",
        "refs/heads/post/*"
      ]
    }
  },
  "rules": [
    {
      "type": "non_fast_forward"
    }
  ]
}
```

and `delivery/rulesets/queues-stay.json` (blob `c9f45063d0064d028b46a2a132af0611e1da4420`):

```json
{
  "name": "queues-stay",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "exclude": [],
      "include": [
        "refs/heads/item/queue",
        "refs/heads/post/queue"
      ]
    }
  },
  "rules": [
    {
      "type": "deletion"
    }
  ]
}
```

## How you switch it on

You need a `gh` that is signed in as you, because only an administrator may add a ruleset. In a fresh clone of `repertoire`, after the pull request has landed:

```
node delivery/rulesets.mjs install queues
node delivery/rulesets.mjs install queues-stay
git push origin origin/repertoire:refs/heads/post/queue origin/repertoire:refs/heads/item/queue
```

**The rules come first and the branches second,** so no queue is ever without them. Each `install` reads the ruleset back from GitHub and compares it with the file.

**Then look, without changing anything:**

```
node delivery/rulesets.mjs diff
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/post/queue --jq '.[].type'
gh api repos/Kai-Hacks-AI/KHAI-PLAYS/rules/branches/item/queue --jq '.[].type'
```

The first says `MATCH opening`, `MATCH queues` and `MATCH queues-stay`. It also says `MISSING rehearsal`, as it does today: that is an old ruleset for a kind of branch we no longer make, and it has nothing to do with this. The other two each name `non_fast_forward` and `deletion`. Until you have switched it on, `diff` reports the two rulesets as missing, and that is right.

## The way back

**In GitHub under *Settings, Rules, Rulesets*** you can disable or delete each of the two at any time. The branches stay until you delete them, and what has arrived on `repertoire` stays in any case. No script of ours can loosen or remove a ruleset.
