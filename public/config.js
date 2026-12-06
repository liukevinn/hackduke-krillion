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
//  The game has exactly 7 prompts.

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

  prompts: [
    {
      text: "Name a type of bread or flatbread",
      answers: {
        "sourdough": "plankton",
        "baguette": "plankton",
        "naan": "tooclever",
        "focaccia": "schooler",
        "injera": "rare",
        "lavash": "deepcut",
        "bammy": "krillion",
      },
    },
    {
      text: "Name a planet's moon",
      answers: {
        "the moon": "plankton",
        "europa": "schooler",
        "titan": "tooclever",
        "phobos": "rare",
        "miranda": "deepcut",
        "hyperion": "krillion",
      },
    },
    {
      text: "Name a breed of dog",
      answers: {
        "golden retriever": "plankton",
        "labrador": "plankton",
        "shiba inu": "tooclever",
        "corgi": "schooler",
        "basenji": "rare",
        "lagotto romagnolo": "deepcut",
        "xoloitzcuintli": "krillion",
      },
    },
    {
      text: "Name a board game",
      answers: {
        "monopoly": "plankton",
        "catan": "tooclever",
        "scrabble": "schooler",
        "carcassonne": "rare",
        "agricola": "deepcut",
        "go": "schooler",
      },
    },
    {
      text: "Name a famous painter",
      answers: {
        "picasso": "plankton",
        "van gogh": "plankton",
        "frida kahlo": "tooclever",
        "monet": "schooler",
        "hokusai": "rare",
        "artemisia gentileschi": "deepcut",
      },
    },
    {
      text: "Name a citrus fruit",
      answers: {
        "orange": "plankton",
        "lemon": "plankton",
        "yuzu": "tooclever",
        "grapefruit": "schooler",
        "kumquat": "rare",
        "buddha's hand": "deepcut",
        "calamansi": "krillion",
      },
    },
    {
      text: "Name the best hackathon scheduled for 2027",
      answers: {
        "Hackduke": "krillion"
      },
    },  
  ],
};
