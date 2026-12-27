# API lane B — keyless database consumers (2026-12-27)

Base: development head `83d851c` per task (snapshot
`fifty-a-1227`). Work tree `apis-b-1227`. No push from this
lane. Main/PR #1/production untouched. Execution DISABLED.
No secrets, accounts, credits, or scraping: documented public
endpoints only, one upstream call per action, fixed hosts,
allowlisted parameters (no caller URL/SoQL/path).

## What was missing

Client consumers/plans existed (`fifty-b-lane11..15`,
`fifty-lanes1-10` FRED CSV) but no gateway actions for SEC
EDGAR, USAspending, NYC Socrata, Digitraffic Marine, or
Crossref/arXiv/OpenAlex; FRED had only the keyed `fred.series`
leg. This lane wires the gateway read actions.

## Actions wired

Handler: `netlify/functions/mti6-proxy-keylessdb.mjs`
(`handleKeylessDbLeg`), dispatched in `mti6-proxy.mjs`,
guard tier `keyless` + per-provider budget in
`mti6-proxy-guard.mjs`, census families + hookup-matrix rows
(`WIRED_KEYLESS_UNTESTED`), registry
`src/api-lane-b-keyless-db.ts`. Universal action map entries
only where a registry leg already existed (Digitraffic Marine,
SEC EDGAR).

| Action | Upstream | Notes |
|---|---|---|
| `edgar.submissions` `{cik, limit?}` | `data.sec.gov/submissions/CIK##########.json` | Declared User-Agent, SEC fair access ≤10 req/s (guard 5/min). Issuer-reported; empty dates null. |
| `usaspending.awards` `{group, startDate, endDate, keyword?, agency?, limit?, page?}` | `api.usaspending.gov/api/v2/search/spending_by_award/` POST | Bounded window required. Obligations ≠ outlays; null amount = NO_DATA. |
| `nyc.socrata` `{dataset, limit?, offset?, orderField?, select?, where?}` | `data.cityofnewyork.us/resource/{dataset}.json` | Structured `$where` only, `$limit` ≤100. Licence per dataset, unstated = HOLD (`licence: null`). |
| `digitraffic.marine` `{endpoint?}` | `meri.digitraffic.fi` ais-locations / port-calls / sea-state | `Digitraffic-User` + `Accept-Encoding: gzip`; CC BY 4.0 attribution; aggregate only, no MMSI/name/IMO; ais-vessels excluded. Finland/Baltic only. |
| `crossref.work` `{doi}` | `api.crossref.org/works/{doi}` | Retracted `null` = UNKNOWN; cited-by Crossref-only. |
| `arxiv.search` `{id\|query, limit?}` | `export.arxiv.org/api/query` Atom | Preprints not peer-reviewed; cited-by null. |
| `openalex.work` `{doi\|id}` | `api.openalex.org/works/...` | Metadata CC0; cited-by OpenAlex-only. |
| `fred.csv` `{seriesId, start?, end?, limit?}` | `fred.stlouisfed.org/graph/fredgraph.csv` | `.` = not reported → null. Per-series licence (`licence: null` = UNKNOWN). Keyed `fred.series` separate. |

Scholarly legs are separate actions on purpose: no chain/fallback
hop inside an action. Every leg: absent = `null` never 0,
upstream 429/402 = hard stop (`RATE_LIMITED`/`QUOTA`), no retry,
normalized fields only (upstream body never echoed).

## Anonymous shape checks (one curl each, 2026-12-27, build host)

Read-only, declared User-Agent, no key. These are shape checks
only — **not** the dated Deploy Preview probe, and no leg is
claimed connected/live from them.

- EDGAR: HTTP 200, 163,474 B — submissions shape confirmed.
- USAspending: timeout 20 s, 0 B, not retried (2026-12-13
  timeout also on record). Endpoint documented/keyless; wired
  honestly, handler answers `UPSTREAM_ERROR` on timeout.
- NYC Socrata: HTTP 200, 1,740 B (`h9gi-nx95`, `$limit=2`).
- Digitraffic Marine: HTTP 406 — gzip compression required.
  Handler sets `Accept-Encoding: gzip` (Node fetch decompresses);
  response shape remains unmeasured until preview probe.
- Crossref: HTTP 200, 13,648 B. arXiv: HTTP 200, 2,962 B Atom.
  OpenAlex: HTTP 200, 32,217 B.
- FRED CSV: timeout 20 s, 0 B, not retried. Documented keyless
  endpoint + existing parser; wired, probe owed.

No endpoint required a key/account, so none was left
NOT_CONNECTED for that reason; USAspending/FRED/Digitraffic
shapes are the unmeasured ones.

## State

All eight legs: **CONNECTION_TESTED 2026-12-27 ~08:35 EST** —
answered on Deploy Preview (parent record; see
`docs/DATED-PROBES-PREVIEW-2026-12-27.md`). Dated only: never
LIVE, never STAR-routing authorized; 429 = stop that provider.
Success responses carry `connection: "CONNECTION_TESTED"`,
`connectionTested: "2026-12-27"` and `execution: "DISABLED"`.

Counts after this lane: 126 gateway actions / 81 census
families (was 118/74).

Tests: `scripts/api-lane-b-keyless-db-test.mjs` (fixtures, no
network), plus updated census/matrix pins.
