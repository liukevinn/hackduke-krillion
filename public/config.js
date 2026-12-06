// ─────────────────────────────────────────────────────────────
//  KRILLION skit config: edit this file, then refresh the page.
// ─────────────────────────────────────────────────────────────
//
//  Tiers (shallow → deep):
//    "plankton"  10 pts   the answer everyone blurts out
//    "tooclever" 15 pts   the "obscure" pick everyone reaches for
//    "schooler"  30 pts   solid, swims with the school
//    "rare"      60 pts   genuinely uncommon
//    "deepcut"   85 pts   true obscurity
//    "krillion" 100 pts   one in a krillion (gold, trench floor)
//
//  Each answer can be a tier string, or an object:
//    "injera": { tier: "rare", display: "Injera", quip: "custom line under the tier name" }
//
//  Answers are matched case-insensitively, ignoring punctuation and extra spaces.
//  List 1–7 prompts; the HUD always shows "PROMPT n OF 7".

window.KRILLION_CONFIG = {
  diveNumber: 144,
  streak: 9,

  // Seconds on the clock per prompt (the real game uses 25).
  answerSeconds: 25,

  // What happens when you type something that isn't listed for the prompt:
  //   "reject"   → like the real game: shake + `"xyz": no echo. try again`
  //   "miss"     → it sinks as NOTHING LANDED (0 pts)
  //   any tier   → e.g. "plankton" scores every unlisted answer as that tier
  unknownAnswer: "reject",

  // Results screen: "better than N% of today's players" (set null to hide).
  betterThan: 87,

  // Show the "Puffer Party" card on the start screen.
  showPufferParty: true,
  pufferPartyPlaying: 7495,

  // Only the prompts listed here are played. The HUD still reads "PROMPT 1 OF 7".
  // After the last listed prompt, the DESCEND button resets to the start screen
  // (handy for retakes).
  prompts: [
    {
      text: "What's a good way to get better at coding?",
      answers: {
        "hackathons": "schooler",
      },
    },
    {
      text: "Name the best hackathon scheduled for 2027",
      answers: {
        "Hackduke": "krillion",
      },
    },
  ],
};
