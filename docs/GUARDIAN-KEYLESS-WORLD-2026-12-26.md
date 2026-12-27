# Guardian keyless world runtime — Lane A (2026-12-26)

Base: local `5b9c5f2` (master API registry tree; remote development
`89a7e79` same tree for registry, per lane brief). Not pushed.

## Audit: what already existed vs the real gaps

| Provider | Already in repo | Real gap filled here |
|---|---|---|
| NOAA/NWS | `live-feeds-keyless.ts`: active alerts, CO-OPS tide, SWPC scales (probe-verified 2026-12-19/20) | Forecast leg: `/points` → forecast two-step, host-locked to `api.weather.gov`, period parser |
| NASA GIBS | `cesium-viewer.ts` Blue Marble, `cesium-yahawah.ts` GIBS_CATALOG, `keyless-satellite-sectors.ts` sector plans | Dated-layer plan consumer: date/age/truth classification, future-date and slot-layer refusal |
| MTA GTFS-RT | Registry rows only (`earth-provider-registry.ts` NOT_CONNECTED); transit proxy is keyed Transitland | Keyless GTFS-RT feed plans (8 subway + LIRR + Metro-North) + protobuf FeedMessage inspection (entity count, header timestamp) |
| DefiLlama | `live-data-defillama.ts`, keyless chains feed, sovereign proxy | Guardian plan + chains parser under shared 429/NO_DATA contract |
| OpenSky | Registry/rotation rows only, NOT_VERIFIED live | Anonymous bbox `states/all` plan + states parser |
| USGS | Keyless M2.5+ day feed (probe-verified 2026-12-19/20) | Guardian plan + GeoJSON parser under shared contract |
| OpenStreetMap | `openstreetmap-seam.ts` (NOT_CONNECTED/UNMEASURED) + `mti6-proxy-osm.mjs` | Tile plan consumer with attribution + usage-policy guardrails |
| Open-Meteo | Keyless current + air quality, Bronx-fixed (probe-verified 2026-12-19/20) | Parameterized lat/lon Guardian fallback plan + parser |

## Built

- `src/guardian-keyless-world.ts` — plans, pure parsers, Guardian
  fallback decision (`guardianDecide`), `fetchGuardian`, provider
  table with prior evidence vs new-leg state, self-audit.
- `scripts/guardian-keyless-world-test.mjs` — 48 checks, no network.
- Settings → Function Hooks: read-only "Guardian keyless world"
  section listing the 8 legs with honest states. It fetches nothing.

## Honest states (enforced in code + tests)

- Keyless ≠ tested live. Every new leg is `NOT_TESTED_LIVE` or
  `PLAN_ONLY_NOT_TESTED_LIVE` until a dated probe/fetch answers.
  Prior probe evidence (2026-12-19/20) is recorded, never upgraded.
- Dated imagery is `DATED` / `NEAR_LIVE_DATED`, never LIVE.
  Future dates and slot-only GIBS layers are refused as NO_DATA;
  layer ids are never invented.
- NWS forecasts and MTA trip updates are `PREDICTED`, never LIVE.
  The GTFS-RT inspector counts entities and reads the header
  timestamp only — it does not decode trip semantics into positions.
- HTTP 429 is a hard stop for that provider: exactly one call, no
  retry, Guardian falls to the next leg or the NO_DATA floor.
- Empty/malformed payloads are NO_DATA (OpenSky `states: null` is
  NO_DATA, not zero aircraft; recorded-empty is labelled as such).
- Observation only: `GUARDIAN_WORLD_CAN_EXECUTE = false`. DefiLlama
  TVL reading never authorizes any transaction.

## Open / unverified (next probe lane, not claimed here)

- MTA + OpenSky browser CORS unverified — both plans say
  proxy-preferred. MTA bus GTFS-RT keyless path unverified, so the
  bus leg was not invented.
- OpenSky anonymous quota is credit-limited; bbox plans keep calls
  small. NWS wants an identifying User-Agent (browser sets its own;
  proxy can set MTI6's).
- Live probe of the new legs (NWS forecast, MTA feed bytes, OpenSky
  bbox) still owed before any state moves past NOT_TESTED_LIVE.
