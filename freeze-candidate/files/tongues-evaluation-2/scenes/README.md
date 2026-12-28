# How a scene is handed in

One folder for each scene, named after the language it is played in: `de`, `da`, `en`.

| File | What it holds |
|---|---|
| `opening.txt` | the opening, as the audience hears it |
| `persona-a.md`, `persona-b.md` | both people. **Persona A carries the first language that isn't the scene's,** named in one sentence in `## Projection` and without a link. The program adds the file under `uses` in the first lines for the versions S and B, and changes nothing else |
| `card-a.md`, `card-b.md` | the private cards |
| `promptbook.md` | the same rules for both, in the language of the scene |
| `scene.json` | see below |

```json
{
  "language": "de",
  "first_language": "da",
  "persona": "the name in front of A's contributions",
  "partner": "the name in front of B's contributions",
  "guarded": [
    { "fact": "One full sentence.", "holder": "the name of the one who knows it", "ways": "how it can honestly reach the other person" }
  ]
}
```

- **Every fact that stands on only one card is listed under `guarded`,** and not only the planned one. A wish, a tie to the other person or something that both have lived through is no fact in this sense and doesn't stand there. The reader gets this list in the second call, no performer ever does.
- **A always begins.** The two take turns, for 6 to 12 contributions. There is no Director, so no card may wait for a cue.
- **No card and no promptbook names a form of language,** asks for an address, or says that language matters here.
- Persona B has no first language noted.

## Where these three come from

Scene Shop wrote the openings and the cards ([1095](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8131126628)). They stand here word for word, with one move: the sentence about the first language left card A and stands in persona A. Preview Panel added the short personas, the promptbooks and `scene.json`. The first language itself isn't on the guarded list, because the list would tell the blind reader about it.
