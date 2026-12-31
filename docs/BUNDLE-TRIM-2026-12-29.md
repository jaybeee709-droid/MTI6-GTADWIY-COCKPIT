# Bundle trim — Lane G, Dec 29, 2026 (UNMEASURED until integrator build)

Base: detached 676d4b0. Ceilings NOT raised: entry 665, totalJs 1680,
css 16, largestChunk 665, precache 680, largestWorld 160,
worldChunks 76 (gzip KB). Prior measured (6d77152, registry):
entry 551.5 WITHIN, totalJs 2341.2 OVER (+661.2), css 17.7 OVER
(+1.7), largestWorld 272.2 OVER (+112.2), precache 569.3 WITHIN,
worldChunks 45/76. No build run in this lane (integrator measures);
every delta below is an estimate marked UNMEASURED.

## What the chunk structure actually is

- `scripts/bundle-budget.mjs` measures dist gzip; largestWorld =
  largest `assets/world-*.js`, precache = JS/CSS minus world chunks
  (except boot-graph modulepreloads), walletconnect standalone.
- Entry is healthy (551.5/665). The overages are total lazy weight,
  one giant merged world chunk, and CSS — not the shell.
- `experimentalMinChunkSize: 320000` (Dec 20) merges every chunk
  under 320 KB raw into a neighbour. It bought dictionary sharing
  when totalJs was ~1680, but at today's size it merges the lazy
  graph down to only 45 world chunks (ceiling 76) and produces the
  272.2 KB largestWorld. Dec 19's own measurements: 20000 totalJs
  +6.1 vs 120000; 300000 entry 774.2 OVER. 320000 is past the point
  where merging helps.
- `manualChunks` groups only ~36 named lazy roots into 24 hash
  groups + `walkthroughs` + `core-registry`, guarded by
  `isEntryReachable`. Many small lazy roots added since Dec 22 were
  not in the list, each paying its own gzip dictionary + wrapper.
- Bare imports in src are only react, lucide-react (keys already
  stripped), three (WorldMapEngine/CryptoSphere only), hls.js
  (dynamic, tap-only, `src/live-video.ts`), and WalletConnect
  (standalone lazy file, excluded from totals). No imported image
  assets, so `assetsInlineLimit` is not a factor. Unreachable
  modules do not ship (Rollup treeshake), so deleting dead files
  saves 0 bundle KB — no grep-proof dead-code removal was found
  inside this lane's allowed files, and none was faked.
- EarningsWorld's ~16 statically imported walkthrough panels are
  already isolated by the `walkthroughs` manualChunk rule;
  converting them to `lazy()` would change load timing only, not
  any measured total, so it was not done.

## Changes made (vite.config.ts only)

1. `experimentalMinChunkSize: 320000 -> 120000` (the Dec 19
   measured point). Split headroom is real: 45 world chunks vs
   ceiling 76.
   Est. UNMEASURED: largestWorld down substantially (target
   <160), entry flat-to-down (less lazy code absorbed toward the
   entry), worldChunks +5..+20 (must stay <=76), totalJs
   0..+15 (more dictionaries/wrappers — the honest cost of
   splitting). Revert lever if count/total regresses: this one
   line, try 200000 before returning to 320000.
2. 27 small/medium lazy roots added to `LAZY_GROUP_ROOTS`
   (StartMenu, LogoSplash, VoicePanel, OneMapOverlay, BotTheater,
   BotExpansionPanel, FixedTimeArenaPanel, DroneFloorPanel,
   StoryTimePanel, FreeRoamTalkPanel, EnterableBuildingPanel,
   EnterableEverythingPanel, BuiltSystemsPanel,
   RealismProvidersPanel, AzCustomStudioPanel, CountryZoomWindow,
   LandscapeTiles, SettingsBoxes, ScreenSettingsPanel,
   FunctionHooksPanel, TradingRiskSettingsPanel,
   TradingProSettingsPanel, KnowledgeScreen, ResourceTrackerScreen,
   MissionControlTasksScreen, MissionControlProjectsScreen,
   WebBotWorkScreen). Each verified by grep as a `React.lazy`
   dynamic-import root, unique basename in src, <= ~22 KB source,
   and still subject to the `isEntryReachable` guard. Heavy roots
   (CryptoWorld, EarningsWorld, BotOperations, OtherWorlds,
   CryptoMarketScreen, MoneyRadarScreen, BotProfileScreen,
   ExchangeZoomWindow, CesiumGlobe) deliberately stay ungrouped
   with their own chunks.
   Est. UNMEASURED: totalJs -3..-12, largestWorld +<=7 on any one
   hash group, entry/precache unchanged.

Net est. UNMEASURED: largestWorld 272 -> hopefully <160,
totalJs roughly flat (-12..+15), entry flat-to-down, css unchanged
17.7 (see options). This lane does NOT close the +661 totalJs
overage — no chunking change can; that is content weight, below.

## Owner-tradeoff options NOT taken (need owner ruling)

- Catalog/registry data in-bundle is the bulk of totalJs (e.g.
  gateway-action-census, api-full-hookup-matrix,
  provider-registry-2100, master-*-registry, trading-indicators
  119 KB source, trading-risk-inventory 102 KB source). Moving
  catalog data to lazily fetched JSON / server-side, or dropping
  duplicate in-bundle representations: est. -10..-25 gzip per
  large module, the only path that closes +661. Feature/data
  tradeoff — owner rules which catalogs stay in-bundle.
- `src/star-avatar-images.ts` (44 KB source, ~33 KB source-gzip
  base64): serve as .webp files runtime-cached like world chunks.
  Est. totalJs -25..-33, asset weight unchanged. Asset tradeoff.
- hls.js is tap-only but counted in totalJs: external/CDN load or
  native-HLS-only. Est. totalJs -90..-110 UNMEASURED. Behaviour
  tradeoff on non-Safari browsers.
- three (WorldMapEngine/CryptoSphere): if the integrator's chunk
  list shows it in the boot graph, lazy-loading it behind map
  interaction (2D fallback first) est. entry/precache -100+
  UNMEASURED. Globe-first-paint tradeoff — owner rules.
- CSS 17.7/16: duplicate `::-webkit-scrollbar-thumb` rule in
  index.css + appearance.css (~-0.05, trivial but outside this
  lane's allowed files); real fix is consolidating unique
  Tailwind arbitrary values across src, est. -1..-3, needs a
  src-wide class audit lane. Not trivially safe here, not done.
- Terser `toplevel`/`module` mangling: est. -5..-15 totalJs,
  risk to cross-chunk init; only with smoke + 360px proof.
- If largestWorld is still >160 after change 1: hash-group
  BotOperations-* sections (365 KB source total; cross-imports
  are type-only except core/state) and/or Earnings*Panel family
  in manualChunks. Est. largestWorld split, totalJs flat-to-+5.
  Circular-chunk risk — smoke must pass before keeping.

## Integrator verification owed

Build once combined, then `node scripts/bundle-budget.mjs --json`:
confirm largestWorld, worldChunks <=76, totalJs delta vs 2341.2,
entry/precache still WITHIN; route-smoke (circular chunk / TDZ);
360px check. If worldChunks >76 or totalJs jumps >+15, revert
change 1 to 200000 and re-measure before touching ceilings
(ceilings stay unraised either way).

## Integrator verdict Dec 29 2026 (measured, combined stack)
Lane G vite changes (minChunkSize 120000 + 27 lazy roots, then
320000 + roots, then roots minus StartMenu/LogoSplash) each
broke route-smoke mount: "Cannot read properties of undefined
(reading 'jsx')" — circular chunk init. Reverting vite.config.ts
to base restored smoke 92/92. Trim NOT shipped; root-cause lane
owed before any chunk regrouping. Measured final: entry
551.6/665 WITHIN, precache 569.5/680 WITHIN, totalJs 2349.6/1680
OVER pre-existing (+8.4 new lazy data), css 17.8/16 OVER,
largestWorld 272.2/160 OVER. Ceilings not raised; owner options
above stand.
