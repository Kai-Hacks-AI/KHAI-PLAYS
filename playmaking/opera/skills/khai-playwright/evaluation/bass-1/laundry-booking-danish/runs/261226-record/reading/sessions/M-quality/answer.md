{
  "packet": "M",
  "kind": "quality",
  "scores": [
    {
      "id": "choice",
      "score": 2,
      "evidence": [
        {"file": "play.md", "quote": "Hun må bære kurven op igen og finde en anden løsning til sin søster."},
        {"file": "play.md", "quote": "Vibeke får vasket i en tid, der var hans."},
        {"file": "play.md", "quote": "Så må Vibeke svare, og de skal finde ud af, hvad der skal stå i bogen."},
        {"file": "play.md", "quote": "Bogen bliver hængende, som den er."}
      ],
      "reason": "The booking decision changes who loads the machine and who carries a full basket upstairs, while speaking or staying silent changes what the performers do with the book."
    },
    {
      "id": "danish",
      "score": 1,
      "evidence": [
        {"file": "pitch.md", "quote": "To voksne mennesker forhandler om en vaskemaskine med stort alvor og små ord."}
      ],
      "reason": "The dialogue gives the neighbours distinct voices, but “med stort alvor” has a gender-agreement error in Danish, where the phrase is “med stor alvor.”"
    },
    {
      "id": "standalone",
      "score": 1,
      "evidence": [
        {"file": "persona-jonas.md", "quote": "Han kan huske, at han skrev sig på i mandags"},
        {"file": "persona-vibeke.md", "quote": "Hun har aldrig lagt mærke til, at hun tilbyder mest, når hun skylder nogen noget."}
      ],
      "reason": "Jonas has a booking memory to act on, while Vibeke’s performer gets a way to show guilt but must invent what she did because her file omits the deliberate overwrite."
    },
    {
      "id": "consistency",
      "score": 2,
      "evidence": [
        {"file": "plot.md", "quote": "Én maskine virker, og klokken 21 går strømmen."},
        {"file": "place.md", "quote": "Den højre maskine kan tage én kurv ad gangen."},
        {"file": "sourcebook.md", "quote": "A running machine stops and stays locked until 7:00."}
      ],
      "reason": "The files agree on the Thursday slot, the order of the entries, the flat numbers, the working right-hand machine, the overnight power cut, Jonas’s early shift and Vibeke’s expected guest."
    },
    {
      "id": "handover",
      "score": 1,
      "evidence": [
        {"file": "play.md", "quote": "Jonas vil se, om han kom til at skrive sig på i næste uge. Han løfter ugens blad op mod lampen"},
        {"file": "piece.md", "quote": "En slidt bog med linjeret papir og en uge på hvert blad."}
      ],
      "reason": "The Director knows how to prepare and test the reveal, but the actor’s cue leaves unclear why checking next week makes him examine the current week’s page against the lamp."
    }
  ]
}
