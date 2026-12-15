# Globe Sourced Dataset + Gated-Three Prep — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Lane E (owner: "Build all that up and put a few bots on it so it be
fast"). Counts unchanged: **53/58 live + 5 structured, modes 31,
bots 58/58**. Nothing in this lane flips a screen live, opens a
seat, or mounts a pin. Execution DISABLED throughout.

> Superseding ruling noted at integration: owner ruled "Open all
> three gated screens" Dec 14, 2026 17:12 EST, after this lane's
> paper was written. Section 2 stands as the mapping analysis and
> decision record; seat-opening itself is a separate lane.

## 1. Globe structured screen — sourced dataset hunt

Standing law (D6): crypto is sphere-only on the Globe — no crypto
pins or place figures until a **sourced, verified** location
dataset exists. Verified crypto locations today: **NONE_RECORDED**.

Prior probe (2026-12-14T21:57Z): OpenStreetMap Overpass main
instance returns a permanent-ban error body for this egress
(HTTP 200, 225 B, CORS `*`), no data, count UNKNOWN (never zero).
No mirror-hunting to evade the ban — that door stays closed.

### New probes (2026-12-14T22:06Z, keyless, read-only)

| Candidate | Result | CORS | Shape | Limits |
|---|---|---|---|---|
| BTC Map API `api.btcmap.org/v4/places?limit=2&fields=…` | HTTP 200, 322 B, 0.8 s | reflected origin | JSON array; id/name/lat/lon/icon/osm_id/updated_at; community `verified_at` on some rows, absent on others (absence recorded, never filled) | No rate-limit headers → UNKNOWN |
| CoinMap `coinmap.org/api/v1/venues/` | HTTP 404 (site now serves an unrelated homepage) | none observed | No API surface found | — |
| NY open data (Socrata catalog, data.ny.gov, "virtual currency") | Catalog search returned 0 datasets | `*` | No official licensed-entity dataset found to probe | — |

### Verdict

- **BTC Map is reachable and sourced, but community-mapped**
  (OSM-derived) and **owner-unverified**. Its `verified_at` is
  community verification, not owner verification. Under D6 it
  cannot light pins. Recorded as a bridge candidate with probe
  evidence (`btcmap-api` registry entry, not wired); Globe stays
  structured, readiness band now RECORDED_EVIDENCE_GROWING
  (evidence base grew — coverage did not).
- CoinMap's API is gone; not a candidate. No official keyless
  licensed-entity location dataset was found; that remains the
  unlock class alongside an owner-verified recorded import.
- Recorded-focus seam deepened: `recordedPlaceFocus()` accepts a
  dataset place record **only** when `OWNER_VERIFIED` with
  `verifiedAt` + coordinates provenance; COMMUNITY_VERIFIED and
  UNVERIFIED records are refused whole. The seam is ready the day
  a verified dataset is recorded; it mounts nothing today.

### Owner decision that would unlock Globe pins

Rule a verification path: (a) owner verifies BTC Map (or other
sourced) records one by one / by record class into a recorded
import, or (b) record an official dataset import. Until then:
sphere-only, NO_DATA pins, honest.

## 2. Gated three (identity / gamefi / socialfi) — sealed drafts

Kept-A (2026-12-12): OWNER_GATED. This lane deepens paper only.
No seat opened, no gated bridge probed, nothing flipped live,
no canonical Major Activity invented.

### Canonical Major Activity mapping analysis (paper)

The canonical 60 Majors (28 families) contain **no** Identity,
GameFi, or SocialFi major. Nearest neighbours, and why none fits
without forcing (taxonomy stays protocol-neutral; a forced fit
would mislabel the seat's subject):

- **Identity** — nearest: Governance Participation
  (family-governance-dao) observes voting/delegation acts, not
  name/identity resolution; Asset Permission Management observes
  allowances, not identity. Neither observes the identity
  subject. **No fit.**
- **GameFi** — nearest: NFT-Fi observes NFT finance, DePIN &
  Decentralized Compute observes compute participation, Gauge &
  Incentive Markets observes incentive allocation. None observes
  game economies or player activity. **No fit.**
- **SocialFi** — nearest: Governance Participation (DAO acts),
  Payments & Settlement (value transfer). Neither observes social
  economies, creator markets, or social-graph activity. **No fit.**

Conclusion: each seat needs either a **new canonical Major
Activity recorded by the owner** or a ruling that the seat maps
onto an existing major with the subject redefined. Muse does not
choose. Note: suitable families already exist in the canonical
data with zero majors in them — `family-gamefi-socialfi-media`
("GameFi / SocialFi / Media") and `family-privacy-identity`
("Privacy / Identity Infrastructure") — so the ruling is "new
major into an existing empty family (or elsewhere)", not family
invention.

### Candidate sources (named, UNPROBED, behind the gate)

Already drafted in `structured-bridges.ts`, unchanged by this
lane: identity — ENS public resolver via governed RPC read,
Snapshot space registry read; gamefi — DefiLlama Protocols /
Fees category reads (category name verified only at probe time,
after the gate opens); socialfi — DefiLlama Protocols category
read, Snapshot space registry read. Naming is never coverage;
probe + registry-record happen only after seat + major exist.

### Decision package for the owner (in order)

1. **Major Activity ruling per seat** — new major (name + family)
   or map-to-existing with redefined subject, or keep sealed.
2. **Seat-opening ruling per seat** — explicit, one by one;
   opening one opens none of the others.
3. Only then: probe + registry-record the named candidate,
   per-record evidence discipline, structured → live only when
   the source genuinely observes the seat's subject.

Until step 1: checklist unmet, readiness GATED_SEALED, arena /
commons / identity feed stay dark and honest.
