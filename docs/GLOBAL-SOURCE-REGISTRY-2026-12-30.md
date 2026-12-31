# Global Source Registry — Lane E, 2026-12-30

Base `e97ab0f`. Files: `src/global-source-registry.ts`,
`scripts/global-source-registry-test.mjs` (38 checks), this doc.
No shared files edited, no CSS, no install, no full build.
Execution DISABLED everywhere; nothing here fetches, signs up,
keys, pays, or wires a surface.

## Repo-first audit — already in (do not duplicate)

Counts measured 2026-12-30 at base by importing/bundling the
modules and reading their own count functions. Dated snapshot —
re-derive at wiring time, never restate by hand.

| Registry | Citation | Owns | Measured |
|---|---|---|---|
| Provider seed 2,100 | `src/provider-registry-2100.ts:33` (`Provider2100`), `:556` (counts) | Unique providers: function, connection, free-access class, lane, fallback relation/group | **999 / 2,100**, shortfall 1,101, problems [] |
| Gateway census | `src/gateway-action-census.ts:39`, `:767` | Every gateway action/family, handler, provider, key env NAMES, probe/signup cross-refs | **207 actions / 140 families** / 6 orphans |
| Hookup matrix | `src/api-full-hookup-matrix.ts:47` (statuses), `:60` (row), `:653` (counts) | One row per provider/seam, master+census+orphans exactly once; transport, fallback, honest status+basis, next test | **179 rows** (140 + 6 + 33 unfolded master); KEY_STORED 25, RECORDED_LIVE 19, NOT_CONNECTED 38 |
| Master universal registry | `src/master-universal-api-registry.ts:42`, `:55`, `:583` | Domain fallback chains + Guardian decisions | 24 domains, 212 chain legs, 109 candidates |
| API registry | `packages/knowledge-data/src/api-registry-types.ts:95`, `:81` | Key NAME/status, monthly limit+source, fallback wired?, cost class, usage UNKNOWN | 91 entries |
| Discovery/STAC | `src/discovery-stac-registry.ts:13` (AccessClass), `:28`, `:453` | Catalogs that discover providers; access/freshness class, licence, Guardian rule, source URL | 20 catalogs + 22 STAC = 42; 38 NOT_CONNECTED |
| Country sources | `src/country-sources-data.ts:14`, `:15`, `:54` | Per-country category legs + named gaps | 67 countries, 10 legs, 6 keyless |
| Source registry v1 | `src/source-registry-data.ts:5` | Generated id/name/provider/endpoint/provides/probedAt | 21 sources |
| Geo entity (Lane C) | `src/world-geo-entity.ts:34` (kinds), `:60` (GeoSourceRef), `:193` (freshness) | Entity kinds, source kinds, verification, freshness thresholds | 12 kinds |
| Live-data honesty | `src/live-data-honesty.ts:24`, `:64` (`classifyFreshness`) | LIVE/CACHED/STALE/NO_DATA/NOT_CONNECTED/NOT_CONFIGURED/UNMEASURED/UNKNOWN | 8 states |
| Signup queue | `src/free-signup-queue.ts:18`, `:25` | Owner-tap signup action/terms/licence/env NAME | cross-referenced by census exactly once |
| Data acquisition | `packages/knowledge-data/src/data-acquisition.ts:33`, `:292` | Priority P0_WIRED..P3_GATED, provenance, harvest rules | 4 tiers |

**Conclusion:** provider/gateway/hookup/API/discovery/country
truth already exists and is validated. A new seeded registry
would duplicate it. What was missing — and is built here — is
the shared layer on top: one source-record schema referencing
existing rows, the geographic hierarchy, architecture-vs-
observation separation, unified source states, and the
discovery pipeline as enforceable data.

## Built: `src/global-source-registry.ts`

### Schema (`GlobalSourceRecord`, architecture metadata)
`provider{name, owner, sourceKind}` (owner `UNKNOWN` until
identified), `url{homepage, docs, apiBase}` (https only, never
key-bearing), `coverage{levels, countryCodes, globalEvidence}`
(ISO alpha-2, or single `GLOBAL` with evidence, or `UNKNOWN`),
`apiAvailability` (derived from matrix status), `access`
(discovery `AccessClass` verbatim; mappings from provider
free-access and API cost classes — FREEMIUM counts as PAID for
controls), `licence{name, url, attributionRequired}` (`UNKNOWN`
stays UNKNOWN), `freshness{class, expectedCadenceMs, ttlMs}`
(null = UNKNOWN, never 0), `priority{tier P0–P3 aligned to
AcquisitionPriority, rank, fallbackGroup, basis}`,
`verification{GeoVerification state, verifiedAtMs, evidence}`,
`state` + `stateBasis`, `existingRefs{…}`, `recordedAtMs`,
`reviewDueMs`, `execution:'DISABLED'`.

Anti-duplication rule, validator-enforced: a record must
reference at least one existing row (provider seed / hookup
row / census family / gateway action / API registry /
discovery catalog / registered source / country leg / master
domain) **or** be an in-pipeline `discoveryCandidate`. Adapters
`recordFromHookupRow`, `recordFromProvider2100`,
`recordFromDiscoveryCatalog` build skeletons with explicit
UNKNOWNs — they never invent coverage, licence, or freshness.
A REFERENCE-mapped hookup row is capped at UNVERIFIED until its
licence is recorded (found by the test on `gateway.geo`).

### Hierarchy
`continent → country → state → city → neighborhood → street →
building → data`. Aligned to Lane C kinds for
country/state/city/neighborhood. **Additions beyond Lane C,
named as such:** continent (Lane C `region` ≠ continent),
street (`place` is a point), building (`business`/`place` sit
inside one), data (observation layer, terminal only).
Region/place/landmark/business/exchange/camera/sensor/hazard
attach at/below the level they describe; never promoted.
`hierarchyPathProblems` requires strictly descending levels
(skips allowed), `data` last, non-empty ids.

### Architecture vs observations
Records are slow-changing architecture (who/where/how/licence).
`GlobalSourceObservation{sourceId, entityId, level,
observedAtMs, fetchedAtMs, state, valueRef}` is one measured
payload. Validators reject observations carrying architecture
keys (provider/licence/coverage/…) and records carrying
observation keys (value/observedAtMs/…), so neither can drift
into the other's job or masquerade as current.

### Source states — mapped, no parallel language
`LIVE / REFERENCE / STALE / UNVERIFIED / OFFLINE /
NOT_CONNECTED / SIMULATED`.

- Hookup status → state: RECORDED_LIVE/CONNECTION_TESTED/
  LOCAL_ONLY → REFERENCE; WIRED_KEYLESS_/CONFIGURED_UNTESTED →
  UNVERIFIED; KEY_STORED/NOT_CONNECTED → NOT_CONNECTED;
  RATE_LIMITED/UPSTREAM_ERROR → OFFLINE (as of that dated
  measurement). **No hookup status maps to LIVE.**
- FreshnessState → state: only LIVE → LIVE; CACHED →
  REFERENCE (`mayClaimLive` stays false); STALE → STALE;
  NO_DATA/UNMEASURED/UNKNOWN → UNVERIFIED (not OFFLINE — the
  source never said it is down); NOT_CONNECTED/NOT_CONFIGURED
  → NOT_CONNECTED.
- GeoFreshness → state: FRESH/AGING → REFERENCE (FRESH is not
  LIVE); STALE/OFFLINE/UNAVAILABLE/SIMULATED verbatim-ish;
  UNKNOWN → UNVERIFIED.
- `deriveGlobalSourceState` precedence: SIMULATED >
  NOT_CONNECTED > OFFLINE > UNVERIFIED > STALE > LIVE >
  REFERENCE. LIVE is reachable only through
  `classifyFreshness` returning LIVE on a measured fetch
  inside TTL from a verified source. Validator additionally
  refuses a LIVE record without VERIFIED + known licence +
  TTL window + tested/recorded API leg + measurement basis.

### Universal Data Discovery — 10 steps + approval controls
1 discover (dedupe vs 999 seed / 179 matrix / 42 catalogs —
already-in rows are referenced, never re-added) ·
2 identify-owner · 3 read-docs (captcha/hard-API wall = skip) ·
4 check-licence (UNKNOWN blocks proposal) · 5 check-auth
(ID/card-charge = skip pending owner ruling) · 6 check-cost
(UNKNOWN cost never spent blind; paid needs exact terms) ·
7 check-coverage (GLOBAL only with evidence) ·
8 check-freshness · 9 propose · **10 owner-approval (tap)**.
Then, only after approval: integrate → test (dated probe =
CONNECTION_TESTED/REFERENCE at best, 429 = hard stop) →
monitor (state re-derived per observation).

Steps 1–9 are prepare-only. `autoSignup/autoKey/autoPay` are
literal `false`; `evaluateDiscoveryCandidate` returns
IN_PIPELINE / BLOCKED_NAMED_GAP / READY_FOR_OWNER_TAP /
APPROVED_TO_INTEGRATE / REJECTED_SHAPE and names each owner
step (`owner-tap-signup`, `owner-tap-key-paste-secure-box`,
`owner-tap-paid-exact-terms`). Approval covers exactly the
named scope; silence is never approval, including for keyless
candidates.

## Verification
`node scripts/global-source-registry-test.mjs` — **38 passed,
0 failed** (plain node, no bundler/install; cross-checks real
census 207/140, matrix 179, discovery 42, registered 21 so
audit counts/mappings cannot drift silently).
`node scripts/world-geo-entity-test.mjs` — 29 passed (Lane C
untouched). Full build / full sweep not run (lane rule).

## Wiring owed (not done here)
- Populate records for real sources via adapters + discovery
  steps 4/7/8 evidence (licence/coverage/freshness per source);
  skeleton UNKNOWNs are named gaps, not data.
- Join priority tier/rank from data-acquisition at wiring;
  adapter default P2 is a placeholder with basis saying so.
- Surface consumer (World Engine / globe panel) reading state
  via `deriveGlobalSourceState` per observation; no UI built.
- Lane C ruling if continent/street/building should become
  entity kinds; until then they stay hierarchy-only.
- Bundle/360px/sweep checks belong to the integration lane
  once a surface imports this module (currently unimported,
  so zero bundle cost).
