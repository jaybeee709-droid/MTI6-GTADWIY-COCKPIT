# Intelligent Meaning Stars — Doctrine

Owner direction: Daniel, 2026-12-13 ("Proceed despite the check" / "Do all" /
"build in major parallel"). Base: `development` da8be04. Track 1 landed locally
first (shared contract + Crypto Globe 58); this document covers Tracks 2–4.
`main` stays untouched, PR #1 is never merged by this work, financial
execution stays DISABLED, IndexedDB stays v3.

## The law in one paragraph

Every star is a meaning-bearing signal, not decoration. A star starts
**neutral** (white core, electric-blue rim, slow twinkle) and shifts colour
and twinkle **only** from a recorded, provenance-carrying event (source,
timestamp, category, qualitative priority, canonical found-by). No event, no
shift: unknown fields read **UNKNOWN — never zero**, there is no 0–100 score,
no win-rate, no APY, and absence is never green.

## Colours and twinkles

| Colour | Meaning | Requires |
|---|---|---|
| White / electric-blue | Neutral — nothing recorded yet | Default resting state |
| Gold | Opportunity | Recorded opportunity event (pipeline caps at PREPARED, never EXECUTED) |
| Green `#32D74B` | Earnings / yield / success | Sourced recorded amount or confirmed recorded success; victory/badge/celebration additionally require **verified net-positive** (Anti-Fake-Win, below) |
| Blue | Infrastructure | Recorded infrastructure state event |
| Purple `#8B5CFF` | Intelligence / research | Recorded research/practice/intelligence event (violet = STAR/AI/bot work) |
| Orange | Attention | Recorded NO_DATA / NOT_CONNECTED / gated / unconfirmed risk |
| Red | Alert / risk | **CONFIRMED + ACTIVE only** — anything less is orange |
| White | Normal / watching | Recorded normal/watching state |

Twinkles: slow (healthy/resting), double (minor update), pulsing-glow
(action suggested), rapid-pulse (attention), beacon (high priority only).
Reduced-motion renders static / withholds motion effects.

Found-by is canonical only: **STAR** (he/him, above the principals), the
twelve Tribe principals — JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH,
SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN — or UNASSIGNED. Role
labels (Research, Yield, …) are assignments, never bot names. Angels are a
separate registry and are never a found-by value or badge holder.

## Surfaces

- **Crypto Globe 58** (Track 1): all 58 pin stars neutral until recorded
  visits / DEX Practice outcomes / structured-registry state shift them;
  glass card + legend; counts preserved — 53/58 live-leg + 2
  structured + 3 gated/no-feed + 0 no-live-leg, modes on 31, bots
  present 58/58. Gold/green/blue/red
  derivation there is PLANNED (no such recorded events reach it yet).
- **World Globe** (Track 2): Meaning Stars layer over recorded alerts
  (red only CONFIRMED + ACTIVE) and recorded Tribe assignments (purple).
  Crypto pins stay sphere-only (D6). STAR filtering understands
  *"show only green stars"*, *"show only red stars"* and the other
  colour/meaning words deterministically; an ununderstood command leaves
  the filter unchanged and STAR says so.
- **Expo mobile/tablet** (Track 4): Meaning Stars sheet on the Globe
  screen, same setup on phone and tablet, consuming the same shared
  contract. No recorded star registry is wired on mobile yet, so it
  honestly shows NOT_CONNECTED / UNKNOWN rather than invented stars.
  No Expo/EAS/device proof is claimed by the panel existing.

## Density

- **Minimal** — only ACTION_SUGGESTED-or-above recorded stars drawn; the
  rest rest neutral and unlabelled (hidden, not deleted).
- **Standard** — every star in the surface registry, named.
- **Advanced** — Standard plus constellation UI.
- **Intelligence Universe** — Advanced plus entity/place/opportunity
  stars beyond the registry, each provenance-gated; discovery is not
  verification. **PLANNED**: no extra registry is wired, so no extra
  stars are invented.

## Constellations

A constellation is a recorded relationship grouping with provenance per
grouping. Only `RECORDED` constellations draw as fact. The
Ethereum → Aave/Uniswap/Lido/Curve grouping is **EXAMPLE_STRUCTURE**:
relationship shape only, always labelled, asserting no live state, value,
TVL, yield or price. Recorded constellation edges are NOT_CONNECTED until
a provenance-carrying edge registry is wired.

## Anti-Fake-Win law (Track 3)

Single home: `packages/knowledge-data/src/meaning-stars-victory.ts`
(no Anti-Fake-Win module existed on da8be04).

- Green / victory / badge / celebration **only** from a verified,
  recorded, **net-positive** outcome with provenance (source, timestamp,
  canonical found-by, sourced net amount in its recorded unit).
- **Unrealized, projected, simulated and practice outcomes are never
  celebrated** and never turn a star green, however large the number.
  A recorded non-financial success without a net amount is not a victory.
- Red only CONFIRMED + ACTIVE; confirmed-only or active-only is orange.
- Amounts are never converted between units, never turned into a
  percentage, score, win-rate or APY.
- A victory record describes something already recorded; it authorizes
  nothing. Bots prepare to PREPARED; Daniel approves and signs.

## Daily Victory

Judged at a configurable local time, **default 21:00 (9 PM)**, from
recorded outcomes for that day against a recorded start-of-day baseline:

- `NO_BASELINE` — no baseline recorded: the day cannot honestly be
  called a victory or a loss. (An explicitly recorded zero baseline is
  measured data and is different from UNKNOWN.)
- `NOT_YET_DUE` — before the configured time.
- `VICTORY` — eligible verified net-positive total (baseline unit)
  exceeds the recorded baseline.
- `NO_VERIFIED_WIN` — baseline present, no eligible win above it.
- `DISABLED` — turned off in settings.

Celebrations: **Off / Minimal / Standard / Premium / Cinematic**, and
they fire only on `VICTORY`. Reduced-motion withholds the cinematic sweep.
Today no recorded financial-outcome/baseline registry is wired to web or
mobile, so both surfaces honestly read `NO_BASELINE` — PLANNED wiring,
never a faked win.

## Bot Green Victory Badges and star evolution

A Green Victory Badge is earned only by eligible wins found by STAR or a
canonical Tribe principal (tiers at 1 / 3 / 5 / 10 eligible recorded
wins). No wired registry yet = no badge earned, stated plainly.

Star evolution levels 1–5 (Spark → Noted → Proven → Constellation anchor
→ Victory star) rise only on recorded events and verified recorded wins.
Unknown counts stay **UNKNOWN** (no level guessed).

## Settings contract

Single home: `meaning-stars-victory.ts` (`MeaningStarsSettings`):
density, filter, celebration level, Daily Victory enabled + hour/minute
(default 21:00), reduced-motion. Untrusted stored settings are normalized
with named violations; invalid fields fall back to defaults. Web persists
to localStorage (`mti6_meaning_stars_settings_v1`); mobile settings are
session state until durable mobile storage is wired (PLANNED — no fake
persistence claim). IndexedDB is untouched and stays v3.

## Honesty ledger

LIVE/RECORDED in this slice: shared contracts + validators, Crypto Globe
star derivation (Track 1), World Globe layer over recorded alerts and
assignments, STAR colour filtering, density views, constellation UI with
EXAMPLE_STRUCTURE labelling, Daily Victory computation, celebration
planning, badge/evolution computation, settings normalization, web
settings persistence, mobile/tablet panel.

PLANNED / NOT_CONNECTED: gold/green/blue/red derivation on Crypto Globe,
recorded constellation edges, Intelligence Universe extra registries,
recorded financial-outcome + baseline registry (hence NO_BASELINE today),
durable mobile settings storage, Expo device proof.

## Depth (2026-12-13, Globe X + Meaning Stars depth track)

`packages/knowledge-data/src/meaning-stars-depth.ts` (shared web +
Expo, shim `src/meaning-stars-depth.ts`): per-star recorded-event
history (invalid events reported with violation codes, never hidden
or allowed to shift a star), qualitative freshness
(RECORDED_TODAY/RECENT/STALE/UNKNOWN — no score), measured universe
summary + per-density visible/hidden counts (counted only from
recorded states handed in), RECORDED constellations built only from
provenance-carrying recorded groups (positional hub + 2 recorded members — hub is the first recorded member, a layout anchor only, never a leader/centre/centrality;
EXAMPLE_STRUCTURE stays shape-only), and STAR compound filtering
(colour + minimum priority + found-by canonical Tribe/STAR he/him).
World Globe layer wires all of it: recorded constellations derive
from recorded alerts sharing a domain and recorded assignments
sharing a role. Globe X polish in the same module: layer readiness
from measured counts only (unmeasured = UNKNOWN, never zero, never
self-declared LIVE; NOT_CONNECTED stays), verb coverage, and
mode+layer availability. Test: `scripts/globe-meaning-stars-depth-test.mjs`.

## Relationship graph depth (2026-12-15, Lane 24)

Direct recorded relationship edges (`recordedRelationshipEdges`),
recorded neighbours (`starNeighbours`) and the measured graph
summary (`starRelationshipGraph`: connected / isolated / hubs /
recorded degree) live in the shared depth contract. Edges exist
only as hub↔member pairs inside RECORDED, provenance-carrying
constellations; EXAMPLE_STRUCTURE contributes no edge, neighbour
or connected claim. Endpoint meanings read from recorded states,
UNKNOWN when unrecorded. Degree is a measured count of recorded
groupings — never importance, strength or a score; map layout
distance still means nothing. Web layer and mobile panel consume
the same contract (mobile quest counts stay UNKNOWN while its
registry is NOT_CONNECTED). 360px toggle fix: web chips wrap
inside a viewport-bounded dialog; mobile header rows wrap and
titles shrink instead of pushing toggle chips off-screen.
Test: `scripts/meaning-stars-relationships-test.mjs` (19/19).

Encyclopedia evidence (same lane): the evidence panel now reads
the DefiLlama protocols index only through the governed
`fetchProtocolIndex()` — one shared governor cache (600 s) +
in-flight dedup, provenance recorded — killing the raw
double-fetch into a private panel cache. A failed governed read
is NO_DATA/UNKNOWN, never auto-retried, and no HTTP code (429)
is claimed unobserved. Records stay UNVERIFIED; promotion still
needs an owner ruling per record class.
