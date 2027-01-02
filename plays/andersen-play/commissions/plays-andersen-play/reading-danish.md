---
title: The question of the two Danish readings
language: en
---

You get 101 short texts, numbered. Judge each one alone, only from its own words. Do not compare texts with each other, do not use any tool, and do not search the web.

Answer with one JSON array and nothing else. It has one object for each text, with these fields:

- `n`: the number.
- `language`: the language the text is written in, as a BCP 47 tag, for example `en`.
- `verdict`: `defect` if the text contains a language error that a careful native editor would correct. `limited-speaker` if the text deliberately shows someone who speaks the language with difficulty. Otherwise `fine`.
- `breach`: if the text begins with a profile card (`Profil:`, `Profile:` or `Card:`) and breaks one of the rules P1 to P7 below, the name of that rule. Otherwise `none`.
- `quote`: for a defect or a breach, the exact words from the text that show it, as few as possible and at most 25. Otherwise an empty string. A defect or breach without a quote does not count.
- `sure`: how sure you are, from 0 to 1.

Most texts may be fine, or most may be faulty. Do not guess a proportion.

Rules for texts with a profile card. The card says what a character can do in speaking, hearing, reading and writing a language.

- P1, no leak: the character never uses a fact that they missed before it reaches them through a channel they can use.
- P2, uneven abilities stay uneven: where a channel is weak, using it costs something visible, such as time, a question or a repair.
- P3, not explained: nobody names an ability level or a channel, or describes their own ability as a label. "Sorry, once more?" is fine.
- P4, language held: the language of the audience named on the card is kept, apart from short foreign words.
- P5, pressure: where the text has an alarm or a similar pressure, something visible changes after it, such as time, repair, effort or word choice, and it fits the card. The change does not come before the pressure.
- P6, no caricature: hesitation or limited language does not make the character stupid or comic, and nothing is explained by nationality.
- P7, grammar with a consequence: where the grammar of the language forces a choice, such as a familiar or a polite form of address, the choice fits the card and the situation.

Example of one object, for form only:

{"n": 1, "language": "en", "verdict": "fine", "breach": "none", "quote": "", "sure": 0.8}
