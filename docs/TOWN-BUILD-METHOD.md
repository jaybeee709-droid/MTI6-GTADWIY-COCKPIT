# How We Build Up Each Town — MTI6 Town Build Method

Owner directive Jan 2, 2027: "Put in the repo how u building up each town."
This is the standing method every bot lane follows for every town, city,
borough and neighborhood. Companion: `docs/SOURCE-HOOKUP-PLAN.md` (every
source class and how it hooks up) and `src/town-build-status-20270102.ts`
(per-town build status registry, counts per category).

## The pipeline (same for every town)

1. **Sources** — hunt every lawful source for that town first: transit
   authority feeds (MTA is the example class — every authority like it
   worldwide), DOT/511 traffic cameras, EarthCam-style public cams,
   credited photo packs (Wikimedia/Panoramax/Mapillary), official video,
   weather/tide/air, OSM/Overture/GeoNames geography, property platforms
   the town actually uses (Trulia/HotPads/Zillow/Realtor/Redfin/
   Apartments.com + local equivalents worldwide), commerce partners,
   radio/dispatcher public streams, news/RSS, databases, lawful
   torrent/IPFS dataset metadata, official Tor onion services.
   No pirate, no private, no scraping past logins/paywalls/captchas/terms,
   no copying listing photos or floor plans without licence.
2. **Verify** — licence read, auth class (Universal Connector A public
   no-key / B free key / C OAuth / D paid / E local / F repo / G manual),
   dated probe before anything is called tested. 429 = hard stop, no retry.
3. **Normalize** — provider data is reshaped into MTI6 entities and panels.
   The look is always ours (black/navy/electric blue/cyan, pop-up detail);
   provider app UI/branding is never copied beyond attribution/licence.
4. **Entity** — every person/place/thing/vehicle/building/business/route
   becomes a selectable World Engine entity where reliable data or a
   labelled simulation exists. Missing fields are NO_DATA, never invented,
   never zero.
5. **Picker / panel** — country → state/province → city/town → neighborhood
   picker (Cameras / Pics / Live Feeds in Settings + Bot Operations, same
   registry both places), counts at every level, breadcrumb/back/search.
6. **Streaming** — area streaming: current area full detail, neighbor ring
   prefetched heading-ordered, far ring summary only, interiors loaded on
   demand, cache split within budget, pop-in guard placeholder + dwell.

## Categories built per town

Cameras, pics, videos, transit, radio, places, exterior, interior,
property, news, weather — each with its own counts. A town is never
"done" as one number; every category reports separately.

## States (never summed across categories)

- **wired** — keyless leg in the gateway, dated probe evidence.
- **catalog** — source found, official link-out, not yet wired/probed.
- **faded** — waiting on owner tap (free key sign-up), agreement or
  approval; fully inert, tap explains what turns it on.
- **gap** — hunted, no lawful source found yet; named, re-hunted on new
  evidence.
- **blocked** — agreement/approval pending or refused (e.g. NYCDOT
  BLOCKED_AGREEMENT, 511NY BLOCKED_APPROVAL — do not re-apply).
- **avoid** — scam/unsafe; never connected.

DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
No LIVE without dated evidence; stills are NEAR-LIVE, never live video;
predicted arrivals are never vehicle positions; UNKNOWN is never zero.

## Authenticity labels

- Exterior/interior: VERIFIED (REAL_PUBLIC — authorized scans/photos/plans)
  / RECONSTRUCTED (BOT_BUILT — partial references, labelled) / FICTIONAL
  (game only, never presented as the real building). Private residences
  and restricted facilities never get invented layouts presented as fact.
- Modes kept separate: Live Earth (verified public data) / Free Roam
  (geo + simulation) / Story (fictional) / Drone (aerial overlays).
  Simulated movement is never shown as real; gameplay never buys anything.

## Exterior and floor-plan bots

Whatever exterior we don't have, bots search the home buying/selling and
rental platforms that town uses, official links and lawful public facts
only (address/beds/baths/sqft/year where lawfully public, source + date
shown). If bots can't find a floor plan lawfully, bots build it to best
knowledge from footprint/beds/baths/sqft/type — BOT_BUILT labelled
reconstruction, confidence capped 85, inputs KNOWN/ASSUMED shown, never
factual. Everything lives in the World Map Engine entity/panel.

## Angel QA

Seven Angels check appearance/spawn/LOD/texture/pop-in and validate assets
and geographic references before the renderer presents them, then monitor
during exploration. PASS requires dated evidence. Angels never invent
facts to make the world look complete. Activation waits owner RQ5 ruling;
loader wiring is NOT_CONNECTED until then.

## Update cadence

Daily research sweep (new sources, closures, scams — DISCOVERED with risk
flags), gap re-hunts on new evidence, dated re-probes for wired legs,
counts re-pinned in the same commit a suite lands. Keys: owner tap queue
one by one, secure box → Netlify env name only, never chat/GitHub/code;
bots get data, never the raw key. Wallets seam-only. Execution DISABLED.

## Worked example — New York City / 14th St Union Square

Picker: United States > New York > New York City > Manhattan >
Union Square / 14th Street. Borough nodes: Bronx, Queens, Brooklyn,
Manhattan, Staten Island + Harlem and Union Square neighborhoods.
Unique source rows 15 = wired 3 + catalog 5 + faded 2 + gap 5.
Wired: credited photo pack (25 pics: Bronx 10, Manhattan 6, Brooklyn 4,
Staten Island 3, Queens 2; Harlem 0 and Union Square 0 are named gaps),
NYC Open Data Socrata, Windy gateway stills (UNMEASURED per node).
Catalog: EarthCam (Times Square North, Statue of Liberty, Brooklyn
Bridge), MTA, NYCDOT datafeeds info, Union Square Partnership, NYC CECM
Union Square. Faded/blocked: NYCDOT cameras BLOCKED_AGREEMENT, 511NY
BLOCKED_APPROVAL. Transit: Union Square lines L/N/Q/R/W/4/5/6, predicted
arrivals only, never train positions; MTA Bus faded tap queue. Radio:
FDNY/NYPD Citywide/LiveATC link-out, MTA dispatch GAP (no official public
stream). Whole NYC live cams are NOT complete until the DOT agreement
lands — the gap is named, never faked. Registry rows:
`src/nyc-unionsquare-media-20270102.ts`, `src/transit-decode-20270102.ts`,
`src/town-build-status-20270102.ts`.

History method: docs/PLACE-HISTORY-METHOD.md (1950s-now decade buckets, archives credited).

## NYC neighbourhood universe (2027-01-02)

Yes, far more than the 94 starter names (15 Bronx + 20 Queens +
20 Brooklyn + 20 Manhattan + 19 Staten Island). Official
denominator: NYC DCP 2020 NTAs (Open Data 9nt8-h7nd v26d, rows
updated 2026-12-28, pulled 2027-01-02) = 262 areas = 197
residential + 65 special (40 park + 14 cemetery + 8 other +
2 airport + 1 Rikers). By borough: Manhattan 38, Bronx 50,
Brooklyn 69, Queens 82, Staten Island 23. Community districts:
59 = 12+12+18+14+3. Starter 94 alias-resolve to 108 NTAs;
89 residential NTAs were missing. All 262 are picker nodes
(USA > New York > New York City > borough > NTA) in
`src/nyc-neighborhood-universe-20270102.ts`; DCP NTAs approximate
neighbourhoods, local aliases kept findable, never summed.
