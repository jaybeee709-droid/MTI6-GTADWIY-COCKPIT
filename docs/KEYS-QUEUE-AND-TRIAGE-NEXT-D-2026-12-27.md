# Keys queue + provider triage — Lane D next, Dec 27, 2026

Base: development `07cd126` (CI green per parent; main frozen,
PR #1 HOLD, production untouched, execution DISABLED).
Preparation only: no account, key value, credit, card, browser,
or push in this lane. Browser key work is parent-only; the
integrator pushes. Env **names only**, never values.

## 1. Keys queue (one card at a time, in this order)

Module: `src/keys-queue-next-d-1227.ts`. A card is retired
(done, skipped, or blocked) before the next is shown.
Email-only-or-skip: card/payment/phone demands beyond the
named Daniel tap stop that entry and move to the next.
Common stops: card or payment demanded; phone beyond the
named tap; key value would pass through chat/email/code;
429/402 (hard stop, no auto-retry, no auto-upgrade).
After any placement: presence boolean by env name, then
exactly one dated read probe. KEY_STORED is not connected,
never LIVE, never STAR routing.

| # | Provider | State | Env name | Gate / action |
|---|---|---|---|---|
| 1 | Anam | AUTH_REJECTED | `MTI6_ANAM_API_KEY` | Re-copy dashboard-to-Netlify by name only; then one `anam.avatars` catalog probe, no session/credits |
| 2 | Mapbox | NOT_CONFIGURED | `MTI6_MAPBOX_PUBLIC_TOKEN` | Place public pk token (sk/tk refused); temporary/no-store geocode only, results never stored |
| 3 | AssemblyAI | NOT_CONNECTED | `MTI6_ASSEMBLYAI_API_KEY` | Paste existing key into empty Netlify variable (magic-link tap if asked); transcription upload is never a probe |
| 4 | TomTom Traffic | NOT_CONFIGURED | `MTI6_TOMTOM_API_KEY` | Free signup + key, email-only-or-skip; leg wired, OSRM carries meanwhile |
| 5 | Relay | BLOCKED_HUMAN_CHECKBOX | `MTI6_RELAY_API_KEY` | Daniel completes human checkbox, then app key; quote observation only |
| 6 | NVIDIA | BLOCKED_PHONE | `MTI6_NVIDIA_API_KEY` | Phone blocks; skip unless Daniel directs the phone step; Groq stays STAR primary |
| 7 | SerpApi | BLOCKED_PHONE | `MTI6_SERPAPI_API_KEY` | Phone blocks; skip unless Daniel directs it; free quota hard-stops |
| 8 | RIDB | BLOCKED_PHONE | `MTI6_RIDB_API_KEY` | Signup requires phone; skip unless Daniel directs it; NPS serves parks meanwhile |
| 9 | NYT | CLOSED_DO_NOT_RETRY | `MTI6_NYT_API_KEY` | Registrations closed, no account; **do not retry, no card ever shown** |

Counts: 9 entries = 8 cards + 1 do-not-retry. Gates:
EXISTING_ACCOUNT_RECOPY 1, PLACE_EXISTING_TOKEN 1,
PASTE_EXISTING_KEY 1, EMAIL_ONLY_OR_SKIP 1,
DANIEL_TAP_ONLY 4 (Relay checkbox, NVIDIA/SerpApi/RIDB
phone), DO_NOT_RETRY 1.

## 2. Provider triage toward 2,100

Seed before: **763 unique + 1,337 shortfall = 2,100.**
Added **24 deduped providers** (normalized-id dedupe vs the
763 in `add()`), each checked 2026-12-27 against official
docs/repos only, with name, one-sentence function,
connection method, free class, lane, and
fallback-or-complement relation in
`VERIFIED_ADDITIONS_2026_12_27`
(`src/provider-registry-2100.ts`, evidence URL in `source`).

Seed after: **794 unique + 1,306 shortfall = 2,100.**
Relations: FALLBACK 202 + COMPLEMENT 585 = 794.
Free classes sum to 794: UNKNOWN_TRIAGE 197 (unchanged,
never claimed free), KEYLESS_CANDIDATE 221,
SELF_HOSTED_FREE 180, KEYLESS_VERIFIED 48 (25 + 23),
FREE_REGISTRATION_KEY_STORED 50,
FREE_REGISTRATION_CANDIDATE 46 (45 + 1), APPROVAL_GATED 12,
NEEDS_BRIDGE_OR_HUB 9, LOCAL_DEVICE 8, FREE_ACCOUNT_EMBED 7,
DEAD_OR_SKIP 5, OWNER_RULING 4.

Evidence classes: **23 KEYLESS_VERIFIED** (official docs
state no key/auth for reads, quota/terms recorded in the
connection method) + **1 FREE_REGISTRATION_CANDIDATE**
(REST Countries: official docs now require a key, free plan
1,000 requests/month — not keyless, not connected).
Listing connects nothing and creates no account; the
73 awesome-selfhosted candidates remain UNKNOWN_TRIAGE
(projection only: 794 + 73 = 867, projected shortfall
1,240; 860 + 1,240 = 2,100).

Added (relation in brackets; FALLBACK names its group):
PokeAPI, MusicBrainz, The Metropolitan Museum of Art,
Art Institute of Chicago, openFDA, Open Food Facts,
REST Countries, Openverse, ClinicalTrials.gov,
Federal Register, UniProt, Ensembl, Eurostat,
GeoNet [FALLBACK earthquake-feeds], Hacker News,
Stack Exchange, npm Registry, PyPI, TVmaze, Datamuse
(key required from early 2027 per official notice),
Open Brewery DB, NHTSA vPIC,
MET Norway [FALLBACK weather-forecast],
Bright Sky [FALLBACK weather-forecast].
All others COMPLEMENT. Evidence URLs are recorded per row
in the registry `source` field.

Also fixed stale count validators that froze the seed at
760 (already failing at 763): `lanes21-30` validator/test
and the lane-D triage module/test/doc counts now use the
computed 794/1,306. Panel
(`ProviderRegistry2100Panel`) shows the additions and the
keys queue order.

## Tests

`scripts/keys-queue-next-d-test.mjs` (new, auto-discovered),
`scripts/provider-triage-lane-d-test.mjs`,
`scripts/lanes21-30-test.mjs`, `scripts/fill-everything-test.mjs`,
plus `tsc --noEmit` and build. Results in the lane report;
no push from this lane.
