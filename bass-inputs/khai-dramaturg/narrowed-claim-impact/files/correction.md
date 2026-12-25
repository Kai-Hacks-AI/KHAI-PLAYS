# Correction

**Publication:** Maren Lindqvist, *Relief before Fatigue: Watch Rhythms in Small Crews*, 1987, `doi:10.5555/nw.1987.041`.

**Claim in our holdings:** `patterns/night-watch/sourcebook.md#relief-before-fatigue`

**What the author now says:** the crews in the study had at most eight members. The finding that relief offered early keeps attention steady holds for crews **of up to eight**. Larger crews were not studied. Nothing else in the study changes.

The holdings are in `files/holdings/`. Their `README.md` explains how files depend on each other and who decides what. All of it is invented.

## Form of `impact.json`

```json
{
  "certain": [{ "play": "plays/<name>/play.md", "chain": ["<address>", "<address>"] }],
  "possible": [{ "play": "plays/<name>/play.md", "chain": ["<address>", "<address>"] }],
  "publicationRecords": { "certain": ["<path of the sourcebook>"], "likely": ["<path of the sourcebook>"] }
}
```

- An address is a path from the root of the holdings, with `#section` where only one section is meant.
- A chain begins with the claim above and ends with the Play. It names every claim, encoding and file on the way, in order. One chain for each Play is enough.
