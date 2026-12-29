# Scene Shop pushes as ChBrain: the exact setup

*Item 1703, for the Owner's approval. [The Owner decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179217016) that Scene Shop uses `ChBrain` too, and that `kaihacksai` stays the account that approves. Nothing has been set up yet. The reasons stand on [the page before this one](README.md).*

**Scene Shop gets one key that can push to this repository and do little else.** The Owner makes it and puts it where Scene Shop works. No seat sees it, and it never stands in a letter, a file, a log or a chat.

## 1. The Owner makes the key

Signed in to GitHub **as `ChBrain`**: [*Settings, Developer settings, Personal access tokens, Fine-grained tokens, Generate new token*](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

| Field | Value |
|---|---|
| Token name | `KHAI-PLAYS, Scene Shop` |
| Expiration | 30 days |
| Resource owner | `Kai-Hacks-AI` |
| Repository access | *Only select repositories*: `KHAI-PLAYS` |
| Permissions, repository | **Contents: Read and write.** GitHub adds *Metadata: Read-only* by itself |
| Everything else | *No access*, in particular Pull requests, Workflows, Administration, Actions, Secrets, Issues |

**If `Kai-Hacks-AI` can't be chosen,** `ChBrain` isn't a member of the organization, or the organization doesn't allow such keys. **If the key says *pending*,** an owner of the organization has to approve it once.

## 2. The Owner enters it where Scene Shop works

**With Git on a machine:** it goes into Git's own store. The first push asks for a name and a password. The name is `ChBrain`, the password is the key. On Windows the store that comes with Git keeps it encrypted.

**In a hosted environment:** as a secret of that environment, entered by the Owner in its settings. Not in the first message, and not in a file.

**Is there only a connection to GitHub in an app?** Then this key can't be used there, and we say so instead of finding a way around it. Scene Shop reported this morning that its way of writing files can't set an author. So please ask it first whether it can work in an environment with Git.

## 3. Scene Shop sets its name, in its own clone only

```
git config user.name "Scene Shop"
git config user.email "scene-shop@plays.kaihacks.ai"
git config credential.https://github.com.username ChBrain
```

GitHub shows such a commit without a linked account. That is fine: #628 carried commits of this kind and was merged with the Owner's one approval.

## What the key can do, and what stops it

| With this key | | What stops it, or what remains |
|---|---|---|
| Push letters and records to the two queues | **yes** | this is what it is for. Rules forbid deleting them or rewriting their history |
| Approve a pull request | **no** | the permission is missing |
| Open or change a pull request, or write in an issue | **no** | the permission is missing |
| Change workflows, rules, settings or secrets | **no** | the permission is missing |
| Push past the review to `repertoire` or a Rehearsal | **no** | the rules ask for a pull request, the Owner's approval of exactly the last state, and a green check. Nobody is exempt |
| **Merge a pull request that the Owner has approved** | **yes, technically** | GitHub counts merging as writing contents. It works only when the approval and the check are there. **So it can choose the moment, and never the content** |
| Create, change or delete working branches without rules, tags and releases | **yes, technically** | as every seat can today. What was pushed can be found again by its commit |

**No rule can take the merge away from this key alone.** GitHub's rules know accounts, roles and apps, and not keys. All seats are the same account, so a rule against Scene Shop would hit the Impresario too. What we have instead:

1. **A written rule,** in the letter that hands over the access: *Scene Shop pushes to the two queues and to branches of its own work. It merges nothing, also what is approved, and pushes to no other branch.*
2. **An approval that comes last.** If a pull request must not be merged yet, the Owner holds back the approval. That is already so.
3. **A trace.** GitHub writes under each merge who did it and when. If one appears that the Impresario didn't make, the Owner deletes the key.

## One thing we found, and it matters more than this key

**`ChBrain` is an administrator of the repository.** The key above can't use that. But every seat that is signed in as `ChBrain` in full could change or remove the rules, and the separation of approval and merge rests on them.

**We recommend the role *Write* for `ChBrain`,** once the Owner has made sure that `kaihacksai` is an administrator. [With *Write*](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization) the seats still push, open pull requests and merge what is approved. Rules, settings and access are then the Owner's alone. If `ChBrain` owns the organization, that would have to change first, because an owner is always an administrator.

It isn't a condition for Scene Shop's key. Both can be decided separately.

## Does it work?

1. Scene Shop pushes a letter in its own words. GitHub shows *Scene Shop* as its author.
2. It tries to approve an open pull request and to push to `repertoire`. **Both must fail.** Nobody tries the merge, because that would succeed.
3. It claims a commission and delivers it, by itself.

**If the key is lost or no longer needed,** the Owner deletes it on the page where it was made. Nothing else stops working. **After 30 days** it ends by itself, and the Owner makes a new one if it is still wanted.

## The words of a yes

> Yes to one fine-grained key of ChBrain for Scene Shop: KHAI-PLAYS only, Contents read and write, 30 days, made and entered by me. I know that it could merge what I have approved.

And, as its own decision:

> Yes to the role *Write* for ChBrain.
