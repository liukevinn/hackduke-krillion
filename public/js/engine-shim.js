// Minimal stand-in for the Turbopack runtime so the original descent-engine
// module (vendor/descent-engine.js) can run without Next.js / React.
// It captures the module factory on push(), then runs it with stub imports.
(function () {
  "use strict";

  const TIERS = {
    plankton: { id: "plankton", name: "Plankton", score: 10, emoji: "🫧", blurb: "The answer everyone blurts out.", depth: 0.08, color: "var(--tier-plankton)" },
    tooclever: { id: "tooclever", name: "Too Clever", score: 15, emoji: "🤡", blurb: "A famously “obscure” pick. Everyone reaches for it.", depth: 0.18, color: "var(--tier-tooclever)" },
    schooler: { id: "schooler", name: "Schooler", score: 30, emoji: "🐟", blurb: "Solid — swims with the school.", depth: 0.36, color: "var(--tier-schooler)" },
    rare: { id: "rare", name: "Rare", score: 60, emoji: "🦑", blurb: "Genuinely uncommon. Nice pull.", depth: 0.6, color: "var(--tier-rare)" },
    deepcut: { id: "deepcut", name: "Deep Cut", score: 85, emoji: "🏮", blurb: "True obscurity. Few go this deep.", depth: 0.82, color: "var(--tier-deepcut)" },
    krillion: { id: "krillion", name: "One in a Krillion", score: 100, emoji: "🌟", blurb: "The designated gem. Trench floor.", depth: 0.97, color: "var(--tier-krillion)" },
  };
  const SCORE_BANDS = [
    { min: 0, tier: "plankton", range: "0–150", verdict: "Plankton. Plenty of ocean left down there." },
    { min: 151, tier: "schooler", range: "151–250", verdict: "Schooler. Swimming with the school." },
    { min: 251, tier: "rare", range: "251–350", verdict: "Rare. Below the thermocline. Nice." },
    { min: 351, tier: "deepcut", range: "351–449", verdict: "Deep cut. Seriously deep dive." },
    { min: 450, tier: "krillion", range: "450+", verdict: "One in a krillion. Trench dweller. Absurd." },
  ];
  const TIER_IDS = Object.keys(TIERS);

  const tiersModule = {
    MAX_DAY_SCORE: 700,
    MISS_EMOJI: "⬛",
    ROUNDS_PER_DAY: 7,
    SCORE_BANDS,
    TIERS,
    TIER_IDS,
    TIERS_BY_DEPTH: TIER_IDS.map((k) => TIERS[k]).sort((a, b) => b.score - a.score),
    bandFor: (s) => [...SCORE_BANDS].reverse().find((b) => s >= b.min) ?? SCORE_BANDS[0],
    tierScore: (t) => TIERS[t].score,
  };

  // Seasonal sprite helpers: no seasonal swaps in the skit build.
  const seasonModule = {
    seasonalKrillSprite: (src) => src,
    krillSpriteForSeason: (src) => src,
    isHalloweenKrill: () => false,
    subscribeKrillSeason: () => () => {},
    watchSeasonalKrillImages: () => () => {},
    useSeasonalKrillSprite: (src) => src,
  };

  // React is only used by a preferences hook we never call.
  const reactStub = {
    useSyncExternalStore: () => "",
    useMemo: (fn) => fn(),
  };

  const imports = {
    86062: tiersModule,
    40806: seasonModule,
    99363: seasonModule,
    71645: reactStub,
  };

  const exportsAll = {};
  const runtime = {
    i(id) {
      if (!(id in imports)) throw new Error("engine-shim: missing module " + id);
      return imports[id];
    },
    s(list) {
      for (let i = 0; i < list.length; i += 3) {
        const name = list[i];
        const kind = list[i + 1];
        const val = list[i + 2];
        if (kind === 1) Object.defineProperty(exportsAll, name, { get: val, enumerable: true });
        else exportsAll[name] = val;
      }
    },
  };

  globalThis.TURBOPACK = {
    push(chunk) {
      const factory = chunk[chunk.length - 1];
      factory(runtime);
    },
  };

  globalThis.KrillionEngine = exportsAll;
  globalThis.KrillionTiers = tiersModule;
})();
