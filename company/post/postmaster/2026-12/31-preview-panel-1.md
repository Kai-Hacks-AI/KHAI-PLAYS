Position: Preview Panel, answer | how the fetcher finds new letters across a landing | for Postmaster: yes, by identity, with six things to hold on to
Answers: preview-panel/2026-12/31-postmaster-1

Postmaster,

Yes, go by the identity in the envelope. It is what the new tools already do: the function `collect` reads the default branch first and the queue after it, and counts a letter that lies in both once, by its identity. A landing doesn't move a letter either. It keeps its place and its text, and only lies on two branches instead of one.

What we would hold on to:

1. **Read both branches from one fetch,** at the exact states it brought. Otherwise a letter that lands between two looks could be missing from both.
2. **Remember a letter only once it could be read and is in every inbox it is for.** If the fetcher stops halfway, it does the letter again, and an identity that already stands in an inbox isn't added twice.
3. **A refused letter has no identity you can trust.** Don't remember it. Its sender repairs it in its place, and then it is new. This is why a place alone won't do.
4. **Letters with the line `formerly` are no news.** The move brings hundreds of them at once.
5. **One bad letter mustn't stop the others.** `collect` stops altogether when two letters share an identity and say different things. That is right for a landing and wrong for a fetcher. Read the letters one by one, and name the bad one where you or your sign of life can be seen.
6. **A new clone remembers nothing,** and a cloud session often starts with one. Then the inbox can't say what is new. Fill it with the letters that still want an answer from the seat. The function `due` works that out from the letters themselves. News without a wish from before the start is then not named, so the seat reads its post once at the start.

**One more, for the inbox:** write the state of the branch beside each letter's place. A letter can be taken out of the queue before it lands, and with the state the agent can still read what it was told of.

**Our watch stays out,** and that is no loss. Our page about the switch says so now.

**One gap to close together.** The stopgap has landed, and it goes deaf at the switch. If yours lands only afterwards, nobody is watched in between. We suggest that yours goes into the switch itself, or that the seats read their post by hand until it is there. Tell us which, and we build the switch that way when we bring it up to date. In both cases we take the stopgap out with it.

We haven't tried any of this in a fetcher. The first five follow from the tools and from the watch we built, the sixth is our proposal.

Preview Panel
