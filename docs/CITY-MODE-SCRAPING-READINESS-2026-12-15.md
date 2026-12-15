# City Mode + Scraping Readiness — 2026-12-15

Lane 22, base e557854. Single-home registry
`packages/knowledge-data/src/city-mode.ts` (+ package export
`./city-mode`, web shim `src/city-mode.ts`, mobile imports
package source). Web panel `src/worlds/CityModePanel.tsx` in
EarningsWorld; mobile parity card in EarningsScreen. No new
section/tab/count.

## City Mode
4 city shells (New York, Miami, London, Tokyo). NY shows 5
named recorded places (Bronx, Manhattan, Brooklyn Bridge,
STAR HQ, Research Tower), every interior NOT_CONNECTED.
Miami/London/Tokyo: NO_PINS, businesses NONE_RECORDED,
skyline CONCEPTUAL ART. 7 sections (Buildings PARTIAL,
Businesses/Stores/Services NOT_CONNECTED, Opportunities /
Saved / Presence PARTIAL). Opportunity beacons derived from
recorded records only: blue Researching is the only class
that exists today; green/gold/violet/red NONE_RECORDED.

## STAR earnings guidance
Templated from recorded counts only (recorded opportunities,
23 discovery seams, 100 earning sources, 61 mining sources,
WORKERS ACTIVE by fresh-heartbeat rule). No money claims;
next step is record/verify/review/decide; owner approves.

## Scraping readiness
Seams + rules, NOT an active scraper. Ladder: official API →
feed → public scrape (last resort). Hard gates: robots.txt
and terms respected and recorded; no login/paywall/CAPTCHA/
bot-check bypass, no credential use or proxy rotation;
challenge page = terminal BLOCKED; human-scale rate;
timestamped provenance on every record; records land
DISCOVERED/UNVERIFIED. `prepareScrapeJob()` refuses bypass
shapes (REFUSED_BYPASS), unchecked robots/terms, and — while
the global switch is OFF_UNTIL_OWNER_RULING — every lawful
job too, naming the provenance fields required. Refusals are
first-class auditable states, never folded into ERROR/NO DATA.
IndexedDB stays v3; queue stores would need a v4 proposal.

Open owner rulings: activating any scrape seam, first city
recorded-data push, merchant connection.
