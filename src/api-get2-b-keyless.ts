/* Get2 lane B (2026-12-27): next keyless gateway legs.
 * Registry only — fetches nothing. Dated Deploy Preview
 * probes 2026-12-27 ~17:22 EST (coordinator record,
 * dated-probes-get2b-2026-12-27.ts): all 8 legs answered
 * ok RESULTS, CONNECTION_TESTED for that date/leg only —
 * never LIVE, never STAR-routing authorized.
 * Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keyless-get2b.mjs.
 * Detail: docs/API-GET2-B-KEYLESS-2026-12-27.md.
 * Skipped: REST Countries (v5 key required), Nominatim /
 * USGS water / NOAA / GBIF (already wired), BLS v2 registered
 * tier (registration key; only unregistered v1 used). */

export const API_GET2_B_STATE = 'CONNECTION_TESTED' as const;
export const API_GET2_B_TESTED_AT = '2026-12-27' as const;
export const API_GET2_B_CAN_EXECUTE = false as const;

export interface ApiGet2BLeg {
  action: string;
  provider: string;
  upstream: string;
  auth: 'KEYLESS';
  attribution: string;
  licence: string;
  fallback: string;
  state: typeof API_GET2_B_STATE;
  probeOwed: string;
  truth: string;
}

const L = (l: Omit<ApiGet2BLeg, 'auth' | 'state'>): ApiGet2BLeg =>
  ({ ...l, auth: 'KEYLESS', state: API_GET2_B_STATE });

export const API_GET2_B_LEGS: ApiGet2BLeg[] = [
  L({ action: 'dbpedia.lookup', provider: 'DBpedia Lookup',
    upstream: 'https://lookup.dbpedia.org/api/search?format=json',
    attribution: 'DBpedia + Wikipedia contributors',
    licence: 'CC BY-SA 3.0 and GFDL',
    fallback: 'Wikidata leg, then NO_DATA entity rows (caller decision, no auto-hop on 429)',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 3; recheck dated before relying',
    truth: 'Entity lookup metadata; snapshot can lag Wikipedia; absent = null' }),
  L({ action: 'musicbrainz.artists', provider: 'MusicBrainz',
    upstream: 'https://musicbrainz.org/ws/2/artist/?fmt=json',
    attribution: 'MusicBrainz (MetaBrainz Foundation)',
    licence: 'Core data CC0; supplementary CC BY-NC-SA 3.0 (not carried)',
    fallback: 'NO_DATA artist rows; no substitute music metadata invented',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 3; recheck dated before relying',
    truth: 'Official: no API key currently, meaningful User-Agent, max 1 call/sec (503/429 hard stop); non-commercial service term' }),
  L({ action: 'openfoodfacts.product', provider: 'Open Food Facts',
    upstream: 'https://world.openfoodfacts.org/api/v2/product/{barcode}.json',
    attribution: 'Open Food Facts contributors',
    licence: 'Database ODbL 1.0; contents DbCL 1.0; images CC BY-SA (not carried)',
    fallback: 'NO_DATA product row; no substitute nutrition verdict',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, product returned; recheck dated before relying',
    truth: 'Reads need no auth beyond custom User-Agent; 15 product reads/min/IP upstream, guard far below; crowd-sourced, absent nutrient null' }),
  L({ action: 'bls.series', provider: 'U.S. Bureau of Labor Statistics',
    upstream: 'https://api.bls.gov/publicAPI/v1/timeseries/data/{seriesId}',
    attribution: 'U.S. Bureau of Labor Statistics (cite BLS)',
    licence: 'US government data, public domain',
    fallback: 'FRED CSV leg (different series), then NO_DATA rows',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 3; recheck dated sparingly (25/day unregistered)',
    truth: 'Unregistered v1 only: official FAQ says v2 requires registration; unregistered 25 queries/day, guard far below; suppressed value null, reported 0 real' }),
  L({ action: 'fcc.block', provider: 'FCC Geo API',
    upstream: 'https://geo.fcc.gov/api/census/block/find?format=json',
    attribution: 'FCC; census geography by U.S. Census Bureau',
    licence: 'US federal data, public domain',
    fallback: 'Census Geocoder leg (address, different input), then NO_DATA block',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, block returned; recheck dated before relying',
    truth: 'Public Geo API, no auth documented; no match = NO_DATA nulls, never guessed; vintage named' }),
  L({ action: 'census.geocode', provider: 'U.S. Census Bureau Geocoder',
    upstream: 'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress',
    attribution: 'U.S. Census Bureau Geocoding Services (MAF/TIGER)',
    licence: 'US federal data, public domain',
    fallback: 'OSM Nominatim leg (different coverage/terms), then NO_MATCH',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 1; recheck dated before relying',
    truth: 'Keyless documented request form, US/PR/island areas only, TIGER interpolation not rooftop; joins keyed census family, leg itself keyless' }),
  L({ action: 'wikidata.search', provider: 'Wikidata',
    upstream: 'https://www.wikidata.org/w/api.php?action=wbsearchentities',
    attribution: 'Wikidata (courtesy; CC0 requires none)',
    licence: 'CC0 1.0 structured data',
    fallback: 'DBpedia leg, then NO_DATA entity rows',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 3; recheck dated before relying',
    truth: 'Label search, ambiguous without description; Wikimedia UA/robot policy, 429 hard stop' }),
  L({ action: 'tvmaze.shows', provider: 'TVmaze',
    upstream: 'https://api.tvmaze.com/search/shows',
    attribution: 'TVmaze (link back via each show url, carried per row)',
    licence: 'CC BY-SA (attribution + ShareAlike)',
    fallback: 'NO_DATA show rows; no substitute schedule invented',
    probeOwed: 'Answered Deploy Preview 2026-12-27 ~17:22 EST, count 3; recheck dated before relying',
    truth: 'Keyless public API, at least 20 calls/10s/IP upstream, guard far below; metadata only, absent rating null' }),
];

export const API_GET2_B_SKIPPED = [
  { provider: 'REST Countries', reason: 'Not keyless: official v5 docs state every endpoint requires an API key; v1-v4 taken down. Needs owner-approved free signup.' },
  { provider: 'Nominatim / USGS water / NOAA / GBIF', reason: 'Duplicates: already wired gateway legs/consumers (osm.geocode, gbif.occurrences, NOAA/USGS legs); not re-wired.' },
  { provider: 'BLS API v2 registered tier', reason: 'Registration key required for v2 limits/catalog; only the unregistered v1 surface (25 queries/day) is wired keyless.' },
] as const;

export function apiGet2BProblems(legs: ApiGet2BLeg[] = API_GET2_B_LEGS): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONNECTION_TESTED' || !/2026-12-27/.test(l.probeOwed))
      problems.push(`${l.action} state not dated-tested`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 8) problems.push(`expected 8 legs, got ${legs.length}`);
  return problems;
}

export const API_GET2_B_COUNTS = (() => {
  const byState: Record<string, number> = {};
  for (const l of API_GET2_B_LEGS)
    byState[l.state] = (byState[l.state] ?? 0) + 1;
  return { total: API_GET2_B_LEGS.length, byState,
    connectionTested: byState.CONNECTION_TESTED ?? 0,
    liveClaims: 0, starRoutingAuthorized: 0,
    execution: 'DISABLED' as const };
})();
