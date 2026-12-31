# Research30 legs — Lane A (2026-12-30)

Keyless gateway legs, **CONFIGURED_UNTESTED** (no live claim; dated Deploy
Preview probes owed per leg). No signup, key, wallet, or execution.
`CAN_EXECUTE=false`, UNKNOWN never zero, absent = null, reported 0 stays 0.
One upstream call per action, fixed HTTPS hosts, allowlisted parameters,
bounded rows, 429/402 hard stop with no retry or fallback hop.

Files (this lane only; shared files untouched):

- `src/research30-legs.ts` — registry + catalog-faded entries + validator
- `netlify/functions/mti6-proxy-research30.mjs` — handler `handleResearch30Leg`
- `scripts/research30-legs-test.mjs` — fixture-only test (no network)

## Wired actions (6)

| Action | Upstream | Cadence / honesty label | Licence evidence (official page, 2026-12-30) |
|---|---|---|---|
| `allratestoday.ecb` | `allratestoday.com/api/open/latest/{BASE}` | REFERENCE_DAILY_NOT_LIVE; 1 req/min/IP, cache 1h+ | Free personal/commercial keyless; **visible followable attribution link required** where rates shown publicly (terms 3.4), allratestoday.com/open-api/ |
| `pocketworld.earth` | `pocketworld.org/api/{live-summary\|quakes\|storms\|wildfires\|floods\|sst}` | AGGREGATOR_FALLBACK; simulated/stale/source_kind surfaced, freshness SIMULATED/STALE/UNKNOWN_FRESHNESS, never blanket LIVE | Free keyless 300/60s/IP; commercial terms unstated — verify before commercial display; attribute NASA/NOAA/USGS/Open-Meteo etc. |
| `envstreams.licensed` | `raw.githubusercontent.com/william-ricchiuti/Live-Environment-Streams/main/sources.json` | Static export 2026-11-03; metadata/link-out only | Dataset CC BY 4.0; only **5/24** sources licensed/open-data (below); no live-footage rebroadcast right |
| `dryscout.flood` | `waterdamagerestorationplanotexas.com/api/v1/{states.json\|states/{XX}.json\|areas/{XX-###}.json}` | HISTORICAL_2016_2025_NOT_LIVE | CC BY 4.0 compilation; cite DryScout + NOAA/NCEI; keyless, no quota/uptime guarantee |
| `alterlab.headlines` | `api.alterlab.io/api/v1/news` | CACHED ~15 min, link-out only | Keyless 60/hr/IP; "News via AlterLab" attribution required; headlines/snippets are publishers' |
| `phishfeed.check` | `feed.risingsunsolutions.com/phishfeed_{all\|crypto\|dns}.hosts` | HOURLY_CURRENT_STATE; CORROBORATING_WARN_ONLY_NEVER_SOLE_BLOCK | "Data is published for defensive use. No warranty: verify before enforcement." (github.com/jaym2026/phish-feed) |

### Live Environment Streams licensed subset (5 of 24, 2,776 of 6,619 streams as reported)

Verified from the repo README 2026-12-30. Only these source records are
returned; the other 19 never surface:

- `caltrans` — California DOT, 1,675 — public domain in general (do not degrade streaming service)
- `iowa_dot` — Iowa DOT, 543 — CC BY 4.0
- `mdsha` — Maryland SHA, 404 — open data for locations/links (live cameras for viewing current traffic only)
- `vegvesen_video` — Statens vegvesen (Norway), 106 — NLOD
- `tdx_city_cctv` — Keelung City (Taiwan), 63 — OGDL 1.0 for 48 of 63; 15 streams licence-not-confirmed, excluded from any stream surface

Dataset credit "Live Environment Streams (William Ricchiuti)" plus each
operator's `attribution`. Licences cover data; none mentions live footage —
ask the operator before recording/rebroadcasting. Probe owed to confirm
`sources.json` shape; unknown shape returns NO_DATA, never invented rows.

### PocketWorld notes

Aggregator fallback only — primary-source legs win where MTI6 has them.
`simulated`/`stale`/`source_kind`/`status`/`observed_at`/`generated_at`/
`dataset_id`/`fallback_reason` surface verbatim when present; absent
freshness proof = `UNKNOWN_FRESHNESS`, never LIVE. The Windy webcam leg
(`/api/webcams/{country}`, needs server-side Windy config) is **skipped**.

### DryScout notes

Historical NOAA/NCEI Flood + Flash Flood reports 2016–2025 by state/area.
Reports, episodes, and distinct start-dates are different units — never
summed. Not live alerts, not a forecast, not property-level risk.

### AlterLab notes

Headline + ≤300-char snippet + publisher link only. The upstream
`next_action` scrape suggestion is deliberately dropped; MTI6 never
scrapes the linked article through this leg. Non-HTTPS links dropped.

## Catalog-faded, NOT wired (5)

- **Noozra headlines** — no longer keyless: official page (2026-12-30)
  requires a free API key, an account with a **saved card**, 100 req/day,
  personal/non-commercial; earning use needs paid API Pro. Directory
  "keyless" listings are stale. Owner-tap queue; AlterLab covers headlines.
- **OAIO sentiment** — licence UNKNOWN/conflicting: developers page invites
  use in own site/app, terms restrict to personal non-commercial link
  sharing and forbid republishing readings. Faded, audit owed, do not wire,
  never a trading signal.
- **zachlagden malicious list** — 974,362 entries (2026-12-27), repo MIT
  but upstream feeds keep mixed licences incl. CC BY-NC 4.0 / GPL-3.0; too
  large for a bounded gateway verdict read. Corroborating warn-tier
  link-out only, never sole block authority.
- **PocketWorld Windy webcams** — skipped by design (above).
- **Env-streams 19 unlicensed sources** — no terms found / unclear / unread;
  listed grants no video right. Never surfaced.

## Integration needs (integrator, shared files — not done in this lane)

1. `netlify/functions/mti6-proxy.mjs`: import `handleResearch30Leg` +
   `RESEARCH30_ACTIONS`, add the 6 actions to the allowlist/dispatch
   (null fallthrough already handled), gateway census/matrix rows
   (+6 actions; families per integrator taxonomy), guard/rate rules —
   note AllRatesToday 1/min/IP needs a ≥60s cache/cooldown guard,
   AlterLab 60/hr/IP, PocketWorld 300/60s/IP.
2. Panel/registry surface: render `RESEARCH30_LEGS` CONFIGURED_UNTESTED
   and `RESEARCH30_CATALOG` faded/inert; AllRatesToday + AlterLab
   attribution links must render wherever their data shows.
3. Dated Deploy Preview probes per `probeOwed` (respect AllRatesToday
   1/min — single probe, no immediate re-probe) before any label above
   CONFIGURED_UNTESTED; confirm PocketWorld `sst` source_kind fields and
   env-streams `sources.json` shape on first probe.
4. Counts/docs refresh by integrator; bundle check after panel import
   (registry is unimported in this lane, so current bundle delta = 0).
