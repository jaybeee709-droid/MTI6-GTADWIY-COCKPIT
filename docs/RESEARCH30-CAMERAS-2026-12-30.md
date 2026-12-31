# Research30 lane B — cameras + owner-tap queue prep (2026-12-30)

Base `a74b030` (branch `laneB`). Registry/prep only: no signup,
no key fetched/held/copied, no fetch. Faded = inert (no fetch,
paper, alerts, bots or analysis; tap explains what turns it
on). UNKNOWN never zero. Stills NEAR-LIVE, never live video.
Execution DISABLED. Code: `src/research30-cameras.ts`.
Test: `scripts/research30-cameras-test.mjs`.

Counts: already-in 1 + tap cameras 3 + tap other 2 = 6
(1 + 3 + 2 = 6; tap total 5). Parts sum to total.

## DriveBC — ALREADY IN, do not rebuild/duplicate

Wired gateway `cameras.drivebc`, CONNECTION_TESTED
2026-12-27 ~08:35 EST Deploy Preview, 1072 cams measured
then (current count UNKNOWN until a new dated probe),
Open Government Licence – British Columbia, dated
NEAR-LIVE stills, stale labelled, never live video.

Evidence (file:line):

- `docs/API-LANE-C-CAMERAS-2026-12-27.md:41` — JSON 1.2 MB,
  1072 cams, CONNECTION_TESTED 2026-12-27.
- `src/api-lane-c-cameras.ts:55` — `drivebc` /
  `cameras.drivebc` / CONNECTION_TESTED record.
- `netlify/functions/mti6-proxy-cameras-keyless.mjs:193` —
  gateway leg; `:194` live API
  `https://www.drivebc.ca/api/webcams/`; `:197` OGL-BC.
- `src/lanes9-12-cameras.ts:78` — consumer, same live API.
- `src/world-camera-registry.ts:73` —
  CONNECTION_TESTED_DATED, KEYLESS, gateway leg.

Pin the live API catalogue only — never a retired CSV
export as a substitute. No second DriveBC leg, action or
catalogue pin is needed or wanted.

## Owner-tap queue prep (no signup here)

Shared skip rules for every entry: skip to the next
provider on hard captcha, any charge or paid tier
required, or ID beyond card verification. If card/ID
verification appears at all, stop and ask the owner for a
ruling — enter nothing. Secure paste destination for every
entry is `NAMING_NEEDED_FROM_INTEGRATOR`: the integrator
names/confirms the exact Netlify/vault destination before
any owner screen is shown (candidate names in code are
proposals only, not created, no values). After paste:
server-side wiring only, quota governor steps down to
NO_DATA instead of charging, one dated TEST LIVE /
CONNECTION_TESTED probe (limit 1, 429 hard stop), brighten
only on a measured reply.

### 1. Oregon TripCheck (ODOT) — camera, faded expansion

- Existing: map fetcher already wired keyless
  (`src/world-camera-registry.ts:43` ortrip WIRED_MAP) —
  stays bright, not rebuilt. Only the free-key API
  expansion is faded inert.
- Turns on: owner tap creates the free TripCheck
  developer key on the official portal
  (https://www.tripcheck.com/), pastes once into the
  integrator-named secure destination.
- Free evidence: "1000+ cams, free key portal"
  (`src/provider-hookups.ts:86`); exact count UNKNOWN.
  No-card evidence: UNKNOWN. Terms re-read owed.

### 2. Idaho 511 (ITD) — camera, faded

- Existing: none wired; registry candidate only
  (`src/world-camera-registry.ts:94` CANDIDATE_FREE /
  FREE_KEY, developer docs
  https://511.idaho.gov/developers/doc).
- Turns on: owner tap registers for the free developer
  key, pastes once into the integrator-named secure
  destination. Whole catalogue faded inert until then.
- Free evidence: CANDIDATE_FREE/FREE_KEY in registry.
  No-card evidence: UNKNOWN. Camera count UNKNOWN.
  NEAR-LIVE stills only, images only as the official API
  supplies them.

### 3. Utah UDOT — camera, faded statewide expansion

- Existing: gateway `cameras.utah` wired keyless, 10
  featured stills CONNECTION_TESTED
  (`src/api-lane-c-cameras.ts:28`,
  `src/world-camera-registry.ts:57`) — stays bright, not
  rebuilt. Only the statewide list is faded inert.
- Turns on: owner tap creates the free UDOT developer
  key (https://www.udottraffic.utah.gov/), pastes once
  into the integrator-named secure destination.
- Free evidence: "statewide list still needs free UDOT
  key (owner step)" (`src/api-lane-c-cameras.ts:29`).
  No-card evidence: UNKNOWN. Statewide count UNKNOWN.

### 4. ApyHub currency — low priority, faded

- No repo leg; existing FX legs carry, never sole source.
- Provenance UNKNOWN; free/no-card evidence UNKNOWN;
  official docs/pricing URL UNKNOWN — integrator pins it
  and terms are read before any tap screen.
- Turns on only if the owner still wants it after terms:
  owner tap creates account/key, pastes once into the
  integrator-named secure destination; rates cross-checked
  against an existing FX source, never truth alone.

### 5. IPWho.org — low priority, faded, server-side only

- Distinct from wired ipwho.is explicit-IP lookup
  (`src/live-data-tier14.ts:338`): different
  provider/domain/terms; never merge or rename either.
- Dec 30 research: 2000/day, commercial use restricted
  (not repo-verified). Free/no-card evidence UNKNOWN;
  official terms re-read owed — the commercial
  restriction may rule it out; skip outright if it bars
  MTI6 use.
- If ever wired: server-side only, explicit-IP-literal
  only, never the owner IP automatically, never tracking
  or person-location claims, 2000/day governor to NO_DATA.

## Integration needs (no shared files edited here)

1. Panel/catalog consumer: lazy-load
   `src/research30-cameras.ts`; render DriveBC as
   already-in (existing `cameras.drivebc`), Oregon/Utah
   partial coverage bright with only the keyed expansion
   faded, Idaho/ApyHub/IPWho.org fully faded inert.
2. Integrator names/confirms each secure paste
   destination (exact Netlify env / vault box name) before
   any owner tap screen; candidate names are in code.
3. Integrator pins official docs/terms URLs for ApyHub
   and IPWho.org and re-reads terms (incl. IPWho.org
   commercial restriction, ApyHub provenance) before
   queueing either tap.
4. After any owner paste: server-side leg + guard
   tier/budget + census entry + dated probe, in the
   integrator's lane — none of that is in this lane, and
   no new gateway action is claimed here.
5. Do not add a second DriveBC leg or a retired-CSV pin.
