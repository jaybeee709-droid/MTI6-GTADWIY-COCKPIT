# Universal Runtime Connect — 2026-12-26

Owner direction: "Get all from our universal connector to connect
providers we need correctly." The Master Universal API Registry
(24 domains, 212 legs) now chains at runtime through the gateway.

## What landed

- `netlify/functions/mti6-proxy-universal.mjs` — runtime table,
  fallback router, dated probe, catalog + keyless handlers.
- `netlify/functions/mti6-universal-registry-data.mjs` — generated
  mirror of the canonical registry; test asserts equality.
- Gateway actions (116 total, 73 families):
  - `universal.status` — every leg disposition; probes nothing.
  - `universal.route {domain}` — walks the chain in registry
    order, first answering read/catalog/status/quote leg wins,
    else the domain floor (NO_DATA / NOT_CONNECTED).
  - `universal.probe {domain}` — same walk as a dated probe
    record; answering legs are CONNECTION_TESTED that date only.
  - Catalog legs (key stored 2026-12-26 evening, no inference,
    session, minutes or credits): `simli.faces`,
    `tavus.replicas`, `anam.avatars`, `elevenlabs.voices`,
    `deepgram.projects`, `cartesia.voices`.
  - `nasa.apod` (MTI6_NASA_API_KEY; dated imagery, never live).
  - Keyless legs: `nws.forecast` (PREDICTED), `openmeteo.current`,
    `usgs.quakes`, `defillama.chains`, `opensky.states`
    (states:null = UNKNOWN, never zero), `mta.gtfsRt`
    (PREDICTED arrivals; bus leg omitted, keyless path unverified),
    `osrm.route` (demo server, PREDICTED duration, no traffic).
- USDA env fix: stored name `MTI6_USDA_API_KEY` read first,
  `MTI6_USDA_QUICKSTATS_API_KEY` fallback.
- Guard: new actions tiered + budgeted; `nvidia.chat` moved to
  inference tier. Guard remains observe-only (Daniel tap to enforce).
- Settings → Function Hooks → Universal runtime: pick an area,
  one tap Dated test or Route read, plain result.
- Census after: 112 rows — RECORDED_LIVE 19, KEY_STORED 24,
  CONFIGURED_UNTESTED 22, LOCAL_ONLY 10, NOT_CONNECTED 37.
  Registry legs: RECORDED_LIVE 20, KEY_STORED 31,
  CONFIGURED_UNTESTED 21, CANDIDATE 110, NOT_CONNECTED 17,
  GATED 6, LOCAL 2, DEAD 3, SKIP 2.

## Truth rules kept

- KEY_STORED is not connected until a dated probe answers.
- Candidates (110), gated, dead and skip legs cannot answer;
  they are skipped in the walk and named in attempts.
- Inference/session legs (Groq, OpenRouter, AssemblyAI, NVIDIA)
  are INFERENCE_GATED: never auto-run, no credits/minutes
  without Daniel authorization. STAR routing still needs its
  own ruling.
- 429 and QUOTA (402) hard-stop that provider for the run;
  a distinct next provider may answer. Never retry same provider.
- No write/sign/send/order action exists in any chain.
  Execution DISABLED. Main/PR #1/production untouched.

## Next

- Dated probes per domain in Deploy Preview after this lands
  (catalog legs prove the stored keys; keyless legs prove reach).
- Signup queue for candidates, email-only-or-skip, free-first.
- Guard ratecap/enforce only on Daniel's tap.
