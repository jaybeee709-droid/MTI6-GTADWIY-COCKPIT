# Lane 29 — Gold unify + ungate shared governor cache + positional hub label (2026-12-15)

Base `e557854`. Local commit only; nothing pushed.

## 1. One colour-law gold

Three golds had drifted apart: `#D4AF37`/`#FFD76A` (earnings design),
`#d4a017` (mobile token + mining strategy), `#D9A441` (analytics,
appearance, mining panels, opportunity-beacon high-potential), plus
strays `#E3B341` (wallet depth 2), `#E8C15A` (encyclopedia evidence),
`#FFB800`-as-gold (mining gift panel — visually amber, blurring the
gold/amber law boundary).

Canonical gold is now **`#D9A441`** (the majority value), homed in
`MTI6_COLORS.valueGold` (`src/tokens.ts`) and
`STATUS_COLORS.value` (`src/appearance.ts`); mobile
`colors.gold` matches. `EARN.goldBright` remains as a key for
call-site compatibility at the same canonical value — no second
gold. Caution uses of `#FFB800` (locks, settings warning, bell)
moved to amber `#FFB020`; value-gate locks moved to gold.
`scripts/honesty-colour-law-test.mjs` pins the canonical homes and
fails if a retired gold shade reappears in src code (dated audit
docs keep their historical text).

## 2. Ungate shared governor cache

`https://api.llama.fi/protocols` was fetched under 8 governor keys
(seven ungate category kinds + protocol index), uncoalesced across
kinds. Now one governed entry — `llama:protocols:payload`,
`LLAMA_PROTOCOLS_TTL = 600_000`, union projection (identity fields
+ `tvl`) in `src/live-data-defillama.ts` — serves all of them.

Consumers **derive** (`deriveObservation` in `live-data-core.ts`):
status and `fetchedAt` pass through verbatim, so a CACHED/STALE
payload is never relabelled LIVE at projection time; provenance is
still recorded per consumer key; NO_DATA keeps
value/source/fetchedAt null. Empty category in a fetched payload
reads `value: []` answered-empty with an explicit note (UI strip
updated to say so), not NO_DATA. Identity is a two-leg composite
(shared payload + governed Snapshot spaces): worst-leg status,
older-leg `fetchedAt`, both legs named in the note — a failed
Snapshot leg is recorded, never silently swallowed.

TTL note: ungate kinds previously refreshed the payload at
300_000; the shared entry uses 600_000 (the index's prior TTL), so
category rows can read a payload up to 10 min old — honestly
labelled CACHED with the real `fetchedAt`.

Test: `scripts/ungate-llama-shared-test.mjs` (mocked network):
1 call across kinds+index, CACHED repeat, STALE past TTL,
answered-empty, identity legs, null TVL = UNKNOWN.

## 3. Positional hub honesty label

Meaning Stars constellation hub = first recorded member
(`unique[0]`), a layout anchor — but "hub → members" rendering
implied centrality/leadership that no recorded data supports.
`POSITIONAL_HUB_LABEL` (single home:
`packages/knowledge-data/src/meaning-stars-depth.ts`) now renders
wherever the hub is drawn/listed, and quest copy reads
"positional hub + 2 recorded members". Pinned in
`scripts/globe-meaning-stars-depth-test.mjs`.
