# Cesium — what else we do (2026-12-26)

Daniel asked: "What else we do for cesium". This is the audit of
b72ed59 (remote development reported 56e62ec, same content).
Machine-readable copy: `src/cesium-readiness.ts` +
`scripts/cesium-readiness-test.mjs`. No token values anywhere in
this doc. Main f785c45 frozen, PR #1 HOLD, production untouched,
execution DISABLED.

## Where Cesium stands today (honest states)

- **KEY_STORED, not connected.** Token stored in Netlify
  2026-12-24 as `MTI6_CESIUM_ION_TOKEN`, URL-restricted to the
  Deploy Preview origin only (**PREVIEW_ONLY**).
- Gateway: `cesium.status` = presence boolean only, no probe.
  `cesium.token` = owner-session + deploy-preview context only,
  memory-only hand-off on explicit ULTRA/CINEMATIC tap; other
  contexts refuse `PREVIEW_ONLY`. Paste box stays the fallback.
- Viewer: CesiumJS 1.147 lazy-loaded from pinned CDN on tap.
  Free layers everywhere: NASA GIBS Blue Marble (dated, z≤8) +
  OpenStreetMap detail. ULTRA/CINEMATIC tap loads, in one stack:
  World Terrain + OSM Buildings + Google Photorealistic tiles,
  globe hidden. Quota governor steps down to free HD, never
  charges. Entry surfaces clamp persisted ULTRA to HD — Google
  never auto-loads.
- **NOT_CONNECTED / UNMEASURED:** no dated preview ULTRA tiles
  load has been recorded yet. Until that test, nobody may say
  Cesium ion is connected.

## Remaining, in plain order (who does it)

1. `preview-ultra-test` — **Muse.** In Deploy Preview #1, owner
   session, tap ULTRA HD once. Record date, CONNECTED vs ERROR
   text, screenshot, assets loaded. Costs 1 of 1,000 Google root
   tiles/month. This flips KEY_STORED → tested, or names the
   blocker. UNMEASURED until done.
2. `asset-depot-google` — **Owner step (Muse in browser, Daniel
   taps sign-in only if asked).** Only if step 1 errors: in
   Cesium ion Asset Depot, Google Photorealistic 3D Tiles must
   be added to My Assets before a token can stream it; also
   confirm token scope `assets:read` and selected assets include
   1 / 96188 / 2275207. UNVERIFIED for this account today.
3. `unstack-osm-buildings` — **Muse code lane.** Today OSM
   Buildings loads under Google = double buildings + wasted
   streaming. ULTRA should be Google only; World Terrain + OSM
   Buildings become the token-but-no-Google fallback tier.
4. `bing-choice` — **Daniel tap.** Bing Maps Aerial (asset 2) is
   NOT_WIRED: sharper satellite drape on terrain, uses imagery
   sessions. Free GIBS+OSM already works. Bing or free — no card
   either way.
5. `attribution-check` — **Muse.** Cesium/Google/Bing/OSM/NASA
   credits must be visible in every tier (licence). Verify on
   the step-1 screenshot; fix credit container if panels hide it.
   UNMEASURED.
6. `quota-truth` — **Muse.** Local governor counts Google roots
   only; stream GB is never recorded (always 0, so that leg of
   the ratio is fiction) and `dailySoftCap` is unused. Record
   estimates or label UNMEASURED; provider truth is the ion
   Usage page, checked monthly.
7. `phone-perf` — **Muse.** Galaxy A14 5G ULTRA/CINEMATIC fps,
   heat, data UNMEASURED. 192 MB tile cache + continuous render
   while Google is on may be heavy; add step-down if it
   stutters. Tablet: same check when owned.
8. `webgl-fallback` — **Muse.** No-WebGL 2D fallback landed.
   Still prove each failure lands honest: WebGL context fail,
   CDN fail, token refused (403, wrong origin), quota exhausted,
   offline → free layers or 2D + NOT_CONNECTED text, never a
   dead blue screen.
9. `production-token` — **Owner step, only when Daniel rules
   production.** Editing the stored token's URL restriction
   would regenerate/invalidate it, so it stays preview-only.
   Production needs a NEW token: `assets:read` only, selected
   assets only, Allowed URLs = production origin (requests must
   send a referer header), stored in Netlify by Muse in-browser.
   Main/production gate unchanged — not now.
10. `offline` — **Muse, by licence NOT_APPLICABLE.** Google/ion
    tiles are streamed content, never cached offline. Offline =
    app shell + free/2D layers where cached, honest NO_DATA for
    ULTRA. No code should cache ion tiles.
11. `licence-watch` — **Daniel tap, only if that day comes.**
    Community is individual personal non-commercial. If MTI6
    ever charges money or goes public-commercial, a paid Cesium
    plan comes first. No card now.

## Assets (public catalogue ids, not secrets)

| Asset | id | In MTI6 today |
|---|---|---|
| Cesium World Terrain | 1 | ULTRA tap (`createWorldTerrainAsync`); hidden under Google |
| Bing Maps Aerial | 2 | NOT_WIRED — owner choice (step 4) |
| Cesium OSM Buildings | 96188 | ULTRA tap (`createOsmBuildingsAsync`); should unstack (step 3) |
| Google Photorealistic 3D Tiles | 2275207 | ULTRA tap (`createGooglePhotorealistic3DTileset`); replaces terrain+imagery |
| Sentinel-2 / other depot imagery | — | NOT_WIRED; no id recorded, do not invent one |
| NASA GIBS + OpenStreetMap | — | Free direct, keyless, every origin |

## Free plan terms (checked 2026-12-26)

Cesium ion **Community**: free, individual use only, personal /
non-commercial. Includes 10 GB storage, 15 GB data streaming/mo,
1,000 global imagery sessions/mo, 1,000 Google Photorealistic
3D Tiles root tiles/mo, 50,000 geocodes/mo. One Google root
request ≈ up to a 3-hour session; refresh/reopen can spend
another. No card on Community = hitting quota stops access, it
does not bill. ONE account only — duplicate accounts to evade
quota are prohibited; MTI6 falls back to free layers instead.
Local governor caps (1000 roots / 15 GB / 1000 sessions / 10 GB)
match the plan and are test-locked to never exceed it.

Token hygiene (Cesium guidance): client tokens are visible by
design, so scope `assets:read` only, select only used assets,
set Allowed URLs to the app origin, separate token per
environment, rotate by creating new then revoking old.

## Sources

- Cesium ion pricing / Community limits:
  https://cesium.com/platform/cesium-ion/pricing/
- Google Photorealistic 3D Tiles via ion FAQ (root tiles,
  session, streaming-only):
  https://cesium.com/learn/google-photorealistic-3d-tiles-with-cesium-ion-faq/
- Access tokens, Allowed URLs, referer, rotation:
  https://cesium.com/learn/ion/cesium-ion-access-tokens
- Asset ids 1 / 2 / 96188 / 2275207 (cross-checked):
  https://developer.unigine.com/en/docs/latest/code/plugins/cesium/assets?id=2&section=13&implementationLanguage=cpp
  and https://au.mathworks.com/help/uav/ug/visualize-with-cesium.html
