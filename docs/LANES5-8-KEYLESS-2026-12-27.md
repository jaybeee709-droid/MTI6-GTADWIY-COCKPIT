# Lanes 5–8 keyless seams (2026-12-27)

Base `origin/development` 6e831e7. All sources **NOT_CONNECTED** until a
dated anonymous probe is recorded by the integrator. 429 = hard stop
(no retry, no fallback hop in the same call). No secrets/accounts/credits.

## Audit (not duplicated)
- Keyed FRED: `src/api-fallback-lanes/lane-20-fred.ts`, `src/api-keys.ts`
- Crossref search: `src/live-data-tier4.ts` · NYC 311 + DOT speeds:
  `live-local-dashboard.ts`, `ultra-hd-earth.ts` · Digitraffic summary:
  `live-data-tier13.ts`, MQTT in `hookups-full.ts`
- OpenAlex 429 history in tiers 4–12; USAspending timed out 2026-12-13.

## Built (new files only)
- `src/lanes5-8-core.ts` — source type, `RateLimitStop`, one-shot fetch, chain
- Lane 5 `lanes5-8-lane5.ts` — FRED fredgraph.csv parser (`.` = null),
  SEC EDGAR submissions parser (gateway User-Agent owed, no CORS),
  USAspending agencies/awards parsers. Fallbacks named per source.
- Lane 6 `lanes5-8-lane6.ts` — Crossref DOI singleton → arXiv Atom
  (preprint-labelled, gateway, 1 req/3 s) → OpenAlex last (small shared
  keyless budget / 429 history). `mailto` only if owner supplies one.
- Lane 7 `lanes5-8-lane7.ts` — NYC Socrata allowlisted SoQL builder
  ($limit ≤ 100), catalog discovery, row parser. Licence varies per
  dataset — absent licence stays null, never assumed CC.
- Lane 8 `lanes5-8-lane8.ts` — Digitraffic Marine aggregate (CC BY 4.0
  Fintraffic attribution), MMSI never carried, Finland/Baltic only.
  Fallback: existing Digitraffic MQTT hookup → NO_DATA. AISStream DEAD.
- `src/lanes5-8-index.ts`, `scripts/lanes5-8-test.mjs` (pure fixtures)

## Owed before claiming live
Dated probe per source (SEC/arXiv via gateway), CORS check, then wire
into shared registries/panel in an integration lane. Execution disabled.
