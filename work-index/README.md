# Every work of a house on one page

*Item 1609. The tables stand on the front pages: [Grimm](../entrances/example/playhouses/grimm/README.md), [Andersen](../entrances/example/playhouses/andersen/README.md). They arrive with the doors of each house. Nothing is cast.*

**The front page of a house shows every work it has, plans or considers,** in the language of the house: first what is made for the stage, then what lives in the house itself. Each row says where the work stands and what comes next.

## The five states

| | Grimm | Andersen | It means | It changes when |
|---|---|---|---|---|
| proposed | Vorschlag | forslag | a seat has proposed it, and nothing is decided | the Owner decides |
| planned | geplant | planlagt | it shall come | its commission is registered |
| in the making | in Arbeit | i gang | the commission is registered | its Opening lands |
| open | eröffnet | åbnet | it can be read here, and the row links to it | never |
| held | zurückgestellt | sat på hold | it waits for something else, and the row says for what | that has happened |

**A proposal is no promise.** The Owner lets undecided works stand on the page [as long as they are marked as proposals](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164561729). So each page says under its table, in its own language, that a proposal is neither accepted nor commissioned, and that nobody may begin with it.

**A proposal that is refused loses its row.** The letter that proposed it stays.

## The key of a row

1. **The established register of the author first:** `KHM-1843-182`, `HCA-8`. The number of a Grimm tale always has the year of its edition.
2. **Otherwise a name of ours:** the house and the English name of the file, such as `grimm-teller`. The title may change and the key doesn't.
3. **A Play of both houses has one key and stands on both pages,** in the same state.

## So that nothing is missed

```
node work-index/works.mjs <a clean clone>
```

It changes nothing. It reports:

- a registered Play or Playhouse that stands in no index;
- a text in the Company or among the Personas of a house without a row;
- a registration that is closed while no row of it is open;
- a Play of both houses with two different states;
- an unknown state, a missing next step, a key that stands twice, or an open work without a link to its text.

**What it can't see:** proposals in letters and comments. **Whoever proposes a work for a house says so to the Impresario, who gives it a row.** Once the Commission Queue is there, a row names its item instead of an issue. The script knows both.

## Who changes a row

**The Impresario, after each decision, registration and Opening.** A page of the doors changes by Rigging, so each change costs an approval. Several rows travel together, and nobody has to hurry for a single word. Before each Opening of a house the script has to pass.

**Why no script writes the rows:** what comes next is a sentence in German or Danish, and no program knows it. If one day there are more rows than anybody can look after, the states can be filled in by a script, and the sentences stay ours.

## What is in it on 28 December

| | Grimm | Andersen |
|---|---:|---:|
| for the stage | 2 | 2 |
| in the house | 10 | 6 |

**Three proposals wait for the Owner:** Dortchen Wild and Marie Hassenpflug at Grimm, Henriette Wulff at Andersen. They come from Scene Shop ([1591](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8162002225), [1592](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8162018549)). *Frau Holle* and *Den lille Havfrue* are out: [the Owner returned both](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165254911), and no Piece is considered until a house needs one from its own core. The numbers need not match, and no row is there for the sake of the other house.

**Not in it:** the two old lenses. They are evidence and no works of a house.
