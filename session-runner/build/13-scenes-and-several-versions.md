# A reader gets scenes, and an author several versions

*company/138, for the Impresario and the Owner. State of 30 December 2026, 18:10 Copenhagen. Not raised. No session starts with it. How it is used stands in the Skill's own pages, `references/reading-sessions.md` and `references/writing-sessions.md`.*

**The rounds of Jette and Wilhelm now play a page before and after the cut, and the runner lacked two small things for that.**

## A reader gets scenes of earlier plays

```yaml
    scenes:
      of: [auth-014, auth-017]
      under: ["The long page, played", "The short page, played"]
```

- **The scene comes from the computer where it was played.** Until now it could only have come through the repository, which is public.
- **The play has to be of the same commission and played to its end,** and the scene has to have the hash that its record names. Otherwise nothing begins.
- **The names and the order are those of the authorization.** This reader has to know which scene belongs to which page. That is the difference to the [answers](12-answers-of-earlier-sessions.md), which are blind.

## An author makes one text out of several

`rewrites` may now be a list. The new text lies beside the old ones, all of them stay, and the brief has to name each. With one old text everything is as it was. The round needs this only if there are several drafts, because it ends with one page.

## Raising it

| | Branch | Commit |
|---|---|---|
| 6 | `workshop/opera/session-runner/played-scenes` | `2fa2ca78f465f51a72bb2ff1bb86c760b2a57d3b` |

It is the sixth in [the row](12-answers-of-earlier-sessions.md#raising-it-all-waiting-steps-in-one-row), on top of the Dramaturg on the web.

## Checked

- **The whole runner:** 356 tests, 353 pass, and 3 are for Windows only and were skipped here. Five of them are new.
- The type check and the delivery check.
- **The authorizations of both rounds,** read with this code and stand-ins for what is missing, with one version and with three.

**Not checked:** Windows, and a real login. No model was asked.
