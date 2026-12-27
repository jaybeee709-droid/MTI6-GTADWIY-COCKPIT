# Lanes 1–4 — dated probes + keyless consumers (2026-12-27)

Base: origin/development `6e831e7`. Main `f785c45` frozen, PR #1 on
HOLD, execution DISABLED. No push/commit in this lane worktree.
Hosted CI: UNMEASURED (nothing pushed).

## Audit (what already existed, not duplicated)

- Gateway catalog actions for Simli/Tavus/Anam/ElevenLabs/Deepgram/
  Cartesia already exist (`mti6-proxy-universal.mjs` CATALOG_LEGS);
  KEY_STORED recorded in `avatar-realistic-apis.ts`. Missing was a
  dated probe definition + classifier for those six
  (`api-hookup-probes.ts` had none).
- Lane 2 gateway legs already exist for Guardian, GNews,
  CourtListener, Congress, Census, OpenWeather, OpenAQ, adsb.lol,
  OpenSky, Transitland, MTA GTFS-RT, Windy, OSRM, Mapbox,
  OpenChargeMap. Some `api-hookup-probes.ts` rows are stale
  (GNews/OpenChargeMap etc. still NOT_CONNECTED/"no key yet" vs the
  2026-12-26 evening KEY_STORED census + matrix); OpenSky/MTA/OSRM
  had no probe definition. This lane records the corrected states
  in a new file instead of editing shared files — parent may fold
  the stale rows later.
- Already wired, not repeated: Wikipedia pageviews (tier4),
  Wikidata search (tier5), World Bank GDP (tier3), Overpass
  label/indoor queries (drone-floorplans/floor-plan-sources).

## What was added (new files only)

- `src/lanes1-4-probe-plan.ts` — 23 probes: Lane 1 = 6 catalog-only
  KEY_STORED voice/avatar; Lane 2 = 17 (news 2, civic 3, weather 2,
  aircraft 2, transit 3, traffic 5). States: KEY_STORED 15
  (incl. Transport for NSW with no gateway action), recorded-live
  not remeasured 3, configured-untested 3, unknown 1, not-connected
  1 (TomTom). Runnable 21 + status-only 2 = 23.
- `src/lanes1-4-keyless-consumers.ts` — 7 keyless consumers:
  Lane 3 = 4 (Wikipedia summary, Wikidata entity, World Bank
  population, World Bank country); Lane 4 = 3 (Overpass public
  POI, USGS Water IV, NOAA NDBC buoy). All CONFIGURED_UNTESTED,
  governed() TTL/dedupe/STALE/NO_DATA, fixture-tested parsers.
- `scripts/lanes1-4-test.mjs` — targeted checks, no network.
- Grand total rows: 23 + 7 = 30.

## Truth rules

- KEY_STORED != connected. Only a dated, source-matched,
  shape-matched measured envelope promotes a leg, only to
  CONNECTION_TESTED for that date — never LIVE, never STAR
  routing, never credits/minutes/inference.
- Catalog-only Lane 1: empty payload, list reads only; no
  session/TTS/STT/conversation is ever probed.
- 429/402/quota = hard stop, NEVER_AUTO retry, later batch steps
  NOT_RUN_HARD_STOP. Keyless fetchers note 429 into host cooldown.
- UNKNOWN = null, never 0 (USGS -999999 sentinel, NDBC MM,
  World Bank null years, OpenSky states:null).
- DeepSeek excluded. Env NAMEs only, never values. No accounts,
  no scraping, no secrets in this lane.

## Blocked / next steps (parent/Daniel)

- Transport for NSW: KEY_STORED on record, but no gateway action
  and no env NAME in repo — needs a gateway leg + NAME before any
  probe; nothing invented here.
- TomTom Traffic: CANDIDATE_NOT_CONNECTED, no account/key/action.
- Dated probes themselves were NOT run here (no gateway call from
  this worktree): parent runner must execute sequentially against
  the deployed preview/production gateway and record dates; only
  then may any leg move to CONNECTION_TESTED.
- USGS Water / NDBC / Overpass POI / Lane 3 consumers are
  UNMEASURED until a dated fetch answers (USGS Water timed out at
  earlier probes).
- Shared-file fold-in (optional, parent): update stale
  `api-hookup-probes.ts` rows and register consumers in
  `live-data.ts` barrel + run-all-tests list. Not done here to
  avoid shared-file conflicts across the 20 lanes.
