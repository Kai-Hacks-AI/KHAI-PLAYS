---
title: "Literary sources of the closed evaluations"
language: en
---

# Literary sources of the closed evaluations

Four Playwright evaluations worked from a text by somebody else. The texts are named here with their edition, page revision and hash. They aren't stored in the current tree, and a small script brings back the exact bytes.

| Text | Edition | Page | SHA-256 |
|---|---|---|---|
| Goethe, *Faust. Eine Tragödie* | Tübingen: Cotta, 1808 | [Wikisource, revision 3790310](https://de.wikisource.org/w/index.php?title=Faust_-_Der_Trag%C3%B6die_erster_Teil&oldid=3790310) | `fb3a425ac072f943280269d6e7da1dee2b475b92e7c6fe3d2062018af83f420f` |
| Brothers Grimm, *Der Froschkönig oder der eiserne Heinrich* | *Kinder- und Haus-Märchen*, vol. 1, 7th edition, Göttingen: Dieterich, 1857, pp. 1–5 | [Wikisource, revision 3433594](https://de.wikisource.org/w/index.php?oldid=3433594&title=Der_Froschk%C3%B6nig_oder_der_eiserne_Heinrich_%281857%29) | `ac84fbe791cf7f37b1600321d561089a2cb740b0de47be80af83a78c3deca08e` |
| Schiller, *Das Lied von der Glocke* | *Musen-Almanach für das Jahr 1800*, Tübingen: Cotta, pp. 251–272 | [Wikisource, revision 4149996](https://de.wikisource.org/w/index.php?title=Das_Lied_von_der_Glocke_(1800)&oldid=4149996) | `6b3df779d7d6f737ed7ea56c741eb7fad0cfc32fe3a6be1bee0c0b0e74901628` |
| Büchner, *Lenz* | *Sämmtliche Werke*, ed. Franzos, Frankfurt am Main: Sauerland, 1879, pp. 205–239 | [Wikisource, revision 3071239](https://de.wikisource.org/wiki/Special:PermanentLink/3071239) | `b15706838e7bffd19705c2316dc7f1617e88cb7eab19d18f014b2bf097503caf` |

All four works are in the public domain. The transcriptions were made by the contributors of German Wikisource. The history of each page names them.

## Bringing a text back

Run this from the root of the repository:

```
node playmaking/opera/evaluation/literary-sources/sources.mjs check
node playmaking/opera/evaluation/literary-sources/sources.mjs get all <folder>
node playmaking/opera/evaluation/literary-sources/sources.mjs compare glocke-1800
```

- **`check`** shows that each text can be had with its recorded bytes, and that each record of the evaluations still names that hash.
- **`get`** writes the exact bytes below a folder of your choice, at the paths that the evaluations used. Give the root of the repository to put them where the old links point. Delete these copies afterwards and don't commit them.
- **`compare`** opens the pinned page and looks for every line of the text in it, in order. It compares letters only, because layout, page numbers and editorial marks differ.

## Where the exact bytes come from

**They come from this repository's own history,** at commit `d88e99ec0d9c2f56b2143c03f5dafecd52a4490e`. In a shallow clone the script fetches that commit.

**They can't be made again from the page alone.** When the evaluations were prepared, page numbers, notes and markup were taken out by hand, and a pinned page can include other pages that aren't pinned. So the page shows where a text comes from, and the hash shows that it is the same text that the authors were given.

## What was done to each text

- ***Faust*:** the title page, dedication, the prelude in the theatre, the prologue in heaven and all scenes were kept, with their spelling and stage directions. Page and verse numbers, notes and markup were removed. [The plan](../playwright-faust-i/setup/plan.md) says more. A second evaluation, [persona-isolation-faust-i](../persona-isolation-faust-i/setup/plan.md), used the same bytes.
- ***Der Froschkönig*:** the German of the page, with page markers and two lines on top that name the book. [The plan](../playwright-frog-king/setup/plan.md) names the page.
- ***Die Glocke*:** [its own record](../playwright-glocke/source/provenance.md).
- ***Lenz*:** [its own record](../playwright-lenz/source/provenance.md).

The records of the evaluations are closed and stay as they are. Some of them link to a text that is no longer beside them. Those links work again after `get`.
