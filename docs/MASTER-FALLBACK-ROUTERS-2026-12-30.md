# Master Fallback Engine + Routers — Lane J, 2026-12-30

Base `e97ab0f`. Repo-first audit: build ONLY what was missing.
Execution DISABLED throughout. Nothing here connects, fetches,
grants, or executes.

## Already in (cited, extended — not replaced)

| Module | What it already does | Relation to this lane |
|---|---|---|
| `src/api-fallback-lanes/` | 20 per-API chains: primary → fallback → labelled cache → NO_DATA; 80% near-limit switch; 429 hard stop | Legs this engine may rank |
| `src/api-rotation.ts` | 3+ providers/function, headroom rotation, UNKNOWN cap never invented | Feeds the cost/quota factor |
| `src/quota-config.ts` | Ruled quotas, `NEVER_AUTO_UPGRADE` | Quota gate source |
| `src/tool-router-*.ts` | Capability/Tool Router: registry, decide/assign/scope/equip; grants DISABLED until owner tap (`tool-router-grants.ts`, owner-only confirm) | Extended by router seams; authority unchanged |
| `src/universal-capability.ts` | Equipment planning, `PROPOSED_NO_GRANT` | Capability peer |
| `src/provider-hookup-types.ts` | Hookup registry PRESENT / PARTIAL / MISSING_GATED with evidence | Method evidence source |
| `src/resource-registry-az.ts` + knowledge-layer `resourceEngine` | Resource Engine categories, fallback order, NOT_CONNECTED/NO_DATA | Extended, not replaced |
| `src/world-camera-engine.ts` | Camera LIVE/NEAR_LIVE/STALE/OFFLINE derivation; last-good labelled STALE | Snapshot peer; location gate was missing |

Missing, now built in `src/master-fallback-engine.ts`: a
cross-capability compatibility model, the camera location rule,
authorized-snapshot fallback outcome, 10-factor scoring + selection
validator, API/File/Device router seams, and a method registry for
the additional methods below.

## Compatibility law (hard gates, before any scoring)

A fallback candidate is compatible ONLY if all match the request:

1. **Capability** — exactly the requested capability, not a cousin.
2. **Coverage** — same coverage identity, not just nearby.
3. **Licence class** — same class; `UNKNOWN` licence never substitutes.
4. **Freshness class** — same class; dated never poses as live.

Plus usability gates: status must be WIRED (NOT_CONNECTED /
RECOGNIZED_ONLY / DISABLED legs are rejected), auth ready (key
stored ≠ ready), quota not exhausted, no 429 hard stop.

**Camera law:** a different location is NEVER the selected camera —
same city, next exit, perfect score, none of it matters. Only the
exact `locationId` may serve a camera request
(`CAMERA_LOCATION_SUBSTITUTION_FORBIDDEN`).

**Snapshot law:** if no compatible leg exists, the outcome is the
last *authorized* snapshot for the same capability + coverage (and
same camera location), labelled
`STALE — last authorized snapshot <timestamp> from <source>; not current conditions, never LIVE`.
Unauthorized, mismatched, or timestamp-less snapshots are refused.
Otherwise: honest `NO_DATA` — nothing substituted, nothing invented.

## 10 selection factors (scoring among compatible legs only)

| Factor | Weight | Hard gate? |
|---|---|---|
| capability | 0.16 | yes |
| coverage | 0.14 | yes |
| licence | 0.12 | yes |
| freshness | 0.12 | yes |
| reliability | 0.12 | no |
| latency | 0.08 | no |
| cost/quota | 0.10 | no |
| auth readiness | 0.06 | no |
| security | 0.06 | no |
| attribution | 0.04 | no |

Weights sum to 1. UNKNOWN factor values renormalize out and are
reported (`unknownFactors`, `evidenceCoverage`) — never silently
zero. `validateSelection()` re-checks any produced outcome:
selected leg compatible and ranked first, stale label carries its
timestamp and never claims LIVE, NO_DATA carries no ranked legs.

## Router seams (extend Tool Router + Resource Engine)

All three: `SEAM_ONLY_NOT_CONNECTED`, grants
`DISABLED_OWNER_GATED`, `canExecute: false`. Selection is a
proposal; Router ALLOWED + owner grant still required before use.

- **API_ROUTER** (12 methods) — capability request → compatible API
  leg; existing fallback lanes/rotation/quota stay in charge.
- **FILE_ROUTER** (11 methods) — file-shaped sources; licence +
  freshness gates before any read; heavy files server-side.
- **DEVICE_ROUTER** (6 methods) — owner devices/sensors; chooser +
  owner tap per session; connect/open/write refused until ruled.

## Method registry — recognize ≠ implement (29 methods)

Status counts: **2 WIRED_EVIDENCED / 8 SEAM_PARTIAL /
12 RECOGNIZED_ONLY / 7 NOT_CONNECTED.** Wired/seam rows cite repo
evidence in the module; recognized/not-connected rows claim nothing.

- WIRED_EVIDENCED: RSS (`provider-hookup-types` RSS_ATOM PRESENT,
  `local-news.ts`), GeoJSON (`live-feeds-keyless.ts` USGS feed).
- SEAM_PARTIAL: Atom (shared feed seam, unmeasured), GeoTIFF/COG,
  STAC, OGC WFS, OGC WMS, DASH, MJPEG, S3 — all via
  `provider-hookup-types.ts` PARTIAL rows (+ `discovery-stac-registry.ts`,
  `provider-hookups.ts` for MJPEG).
- RECOGNIZED_ONLY: vector tiles (mention in
  `world-engine-free-roam.ts`), Git, GitHub Actions (CI records read,
  never dispatched), PostGIS (registry row), Parquet/GeoParquet
  (catalog rows, no reader), Arrow, NATS, USB-serial (chooser seam
  only, I/O refused), Modbus, OPC-UA (PLANNED registry row), Zigbee,
  Matter (OWNER_ONLY_EXPLICIT, no hardware recorded).
- NOT_CONNECTED: MBTiles, PMTiles, SpatiaLite (no repo evidence at
  base — recognized here only), RTSP, SSH/SFTP, Kafka, AMQP
  (MISSING_GATED in `provider-hookup-types.ts`).

## Build priority tiers

- **P1 (3)** — wired or one measured leg from use: RSS, Atom, GeoJSON.
- **P2 (11)** — seam partial / high-value format: GeoTIFF, STAC, WFS,
  WMS, MBTiles, PMTiles, vector tiles, DASH, MJPEG, S3, Parquet.
- **P3 (6)** — new seam or owner step: Git, GitHub Actions, PostGIS,
  SpatiaLite, Arrow, USB-serial.
- **P4 (9)** — server/hardware/industrial gated, owner ruling +
  backend first: RTSP, SSH, Kafka, NATS, AMQP, Modbus, OPC-UA,
  Zigbee, Matter.

## Protected list (fallback never touches)

Locked foundations (Part 1 / Encyclopedia v1 / 28 Families /
canonical 60 / Master Shell / STAR window-manager / navigation),
canonical taxonomy, secret wall (gateway holds keys, bots get
data), IndexedDB v3, execution disabled (`CAN_EXECUTE = false`),
"DEX and CEX World" naming + faded-inert availability law, Tool
Router grants owner-gated, honesty labels (UNKNOWN never zero, no
LIVE without dated evidence). Full text: `PROTECTED_LIST` in the
module, asserted by the validator.

## Wiring status

Model + registry + validator only — deliberately no shared-file
edits this lane, so nothing in the app imports it yet. Next slice:
gateway/panel consumers rank existing fallback-lane legs through
`selectFallback()` and surface rejection reasons + STALE labels.

Tests: `scripts/master-fallback-engine-test.mjs` — 30/30 passed
(fetch tripwire; esbuild bundle when installed, Node type-stripping
otherwise). No install, no CSS, no shared edits.
