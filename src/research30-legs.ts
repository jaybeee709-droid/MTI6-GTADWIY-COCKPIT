/* Research Dec 30 lane A (2026-12-30): keyless gateway legs
 * + catalog-faded entries. Registry only — fetches nothing.
 * CONFIGURED_UNTESTED until dated Deploy Preview probes;
 * wired is not connected, never LIVE, never STAR routing.
 * Execution DISABLED, CAN_EXECUTE=false, UNKNOWN never zero.
 * Handler: netlify/functions/mti6-proxy-research30.mjs
 * Detail: docs/RESEARCH30-LEGS-2026-12-30.md
 * Licence evidence read from official pages 2026-12-30.
 * Catalog-faded (NOT wired): Noozra (key + saved card now,
 * personal/non-commercial), OAIO sentiment (licence UNKNOWN/
 * conflicting, audit owed), zachlagden malicious list (974k
 * entries, mixed upstream licences incl. CC BY-NC/GPL),
 * PocketWorld Windy leg, 19 unlicensed env-stream sources. */

export const RESEARCH30_STATE = 'CONFIGURED_UNTESTED' as const;
export const RESEARCH30_CAN_EXECUTE = false as const;
export const RESEARCH30_DATE = '2026-12-30' as const;

export interface Research30Leg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; attribution: string; licence: string;
  cadence: string; fallback: string;
  state: typeof RESEARCH30_STATE; probeOwed: string; truth: string;
}
const L = (l: Omit<Research30Leg, 'auth' | 'state'>): Research30Leg =>
  ({ ...l, auth: 'KEYLESS', state: RESEARCH30_STATE });

export const RESEARCH30_LEGS: Research30Leg[] = [
  L({ action: 'allratestoday.ecb', provider: 'AllRatesToday (ECB reference)',
    upstream: 'https://allratestoday.com/api/open/latest/{BASE}',
    attribution: 'Exchange rates by AllRatesToday — visible followable link to https://allratestoday.com required where rates shown publicly',
    licence: 'Free personal/commercial keyless use; attribution link required on public display (terms 3.4), verified 2026-12-30 at allratestoday.com/open-api/',
    cadence: 'REFERENCE_DAILY_NOT_LIVE; 1 req/min/IP, cache 1h+',
    fallback: 'NO_DATA rates; no substitute table invented, never shown as live mid-market',
    probeOwed: 'Dated Deploy Preview probe (base USD once; respect 1/min — do not re-probe inside a minute)',
    truth: 'ECB daily reference table re-based to any of 30 codes after the 16:00 CET fixing. Reference/invoice grade, not a trading quote' }),
  L({ action: 'pocketworld.earth', provider: 'PocketWorld (aggregator)',
    upstream: 'https://pocketworld.org/api/{live-summary|quakes|storms|wildfires|floods|sst}',
    attribution: 'PocketWorld (pocketworld.org); attribute underlying NASA/NOAA/USGS/Open-Meteo etc. per their terms',
    licence: 'Free keyless, 300 req/60s/IP; commercial terms unstated on API page — verify before commercial display, verified 2026-12-30',
    cadence: 'AGGREGATOR; freshness per-payload source_kind/status/simulated/stale, never blanket LIVE',
    fallback: 'NO_DATA / UNKNOWN_FRESHNESS; primary-source legs preferred where MTI6 has them',
    probeOwed: 'Dated Deploy Preview probe (kind summary, then sst to confirm source_kind/simulated surfacing)',
    truth: 'Aggregator fallback surface only. Simulated/stale-retained states surface verbatim; Windy webcam leg deliberately not wired' }),
  L({ action: 'envstreams.licensed', provider: 'Live Environment Streams (licensed subset)',
    upstream: 'https://raw.githubusercontent.com/william-ricchiuti/Live-Environment-Streams/main/sources.json',
    attribution: 'Live Environment Streams (William Ricchiuti) CC BY 4.0 dataset + each operator attribution kept',
    licence: 'Only 5/24 sources licensed/open-data: caltrans public-domain-in-general, iowa_dot CC BY 4.0, mdsha open data locations/links, vegvesen_video NLOD, tdx_city_cctv OGDL 1.0 (48/63). Data licences only — no live-footage rebroadcast right, verified 2026-12-30',
    cadence: 'Static export dated 2026-11-03 upstream; cameras may be offline',
    fallback: 'NO_DATA source rows; unlicensed 19 sources never substituted in',
    probeOwed: 'Dated Deploy Preview probe (confirm sources.json shape + exactly the 5 allowlisted rows return)',
    truth: 'Metadata/link-out for the 5 licensed sources only (2,776 of 6,619 streams as reported). Other 19 sources excluded, never surfaced' }),
  L({ action: 'dryscout.flood', provider: 'DryScout US Flood Calendar',
    upstream: 'https://waterdamagerestorationplanotexas.com/api/v1/{states.json|states/{XX}.json|areas/{XX-###}.json}',
    attribution: 'DryScout US Flood Calendar 2016-2025 v1.0.0, derived from NOAA/NCEI Storm Events',
    licence: 'CC BY 4.0 original compilation; cite DryScout + NOAA/NCEI; keyless, no published quota/uptime, verified 2026-12-30',
    cadence: 'HISTORICAL_2016_2025_NOT_LIVE; fixed versioned snapshot',
    fallback: 'NO_DATA totals; never presented as current flood risk or alerts',
    probeOwed: 'Dated Deploy Preview probe (state TX, then area TX-085)',
    truth: 'Historical NOAA Flood/Flash Flood reports, episodes and start-dates by state/area. No live warnings, no address prediction' }),
  L({ action: 'alterlab.headlines', provider: 'AlterLab Headlines',
    upstream: 'https://api.alterlab.io/api/v1/news?q=&category=&source=&language=&limit=',
    attribution: '"News via AlterLab" required wherever headlines displayed (alterlab.io/news-api)',
    licence: 'Keyless 60/hr/IP; metadata only, headlines/snippets remain publishers\', link-out only, verified 2026-12-30',
    cadence: 'CACHED_REFRESH_ABOUT_15_MIN_NOT_LIVE_WIRE',
    fallback: 'NO_DATA headlines; article text never scraped as a substitute',
    probeOwed: 'Dated Deploy Preview probe (limit 5, one category)',
    truth: 'Headline + snippet + publisher link only. Upstream scrape next_action deliberately dropped' }),
  L({ action: 'phishfeed.check', provider: 'jaym2026 phish-feed',
    upstream: 'https://feed.risingsunsolutions.com/phishfeed_{all|crypto|dns}.hosts',
    attribution: 'jaym2026 phish-feed (github.com/jaym2026/phish-feed)',
    licence: '"Data is published for defensive use. No warranty: verify before enforcement." verified 2026-12-30',
    cadence: 'HOURLY_CURRENT_STATE_NOT_ARCHIVE',
    fallback: 'NO_DATA verdict; absence never shown as safe',
    probeOwed: 'Dated Deploy Preview probe (one unlisted domain, slice all; listed-domain probe only from feed sample)',
    truth: 'Corroborating warn-tier only, never sole block authority. Single independent pipeline; confirm hits with a second source' }),
];

/* ---- Catalog-faded: readable, inert, NOT wired ------------ */
export interface Research30CatalogEntry {
  id: string; name: string;
  state: 'FADED_INERT_CATALOG_ONLY' | 'OWNER_TAP_QUEUE_NOT_CONNECTED';
  truth: string; flags: readonly string[];
  officialUrl: string; nextStep: string;
  faded: true; inert: true; canExecute: false;
}
const C = (c: Omit<Research30CatalogEntry, 'faded' | 'inert' | 'canExecute'>): Research30CatalogEntry =>
  ({ ...c, faded: true, inert: true, canExecute: false });

export const RESEARCH30_CATALOG: Research30CatalogEntry[] = [
  C({ id: 'noozra-headlines', name: 'Noozra headlines API',
    state: 'OWNER_TAP_QUEUE_NOT_CONNECTED',
    truth: 'No longer keyless (official page verified 2026-12-30): every request needs a free API key, an account with a saved card (nothing charged), 100 req/day, personal and non-commercial use; earning-money use needs paid API Pro. Older directory listings claiming keyless are stale. Not signed up, no key, nothing wired; headlines would be link-out only.',
    flags: ['KEY_AND_SAVED_CARD_REQUIRED', 'PERSONAL_NON_COMMERCIAL_FREE_TIER', 'DIRECTORY_KEYLESS_CLAIM_STALE', 'OWNER_TAP_ONLY', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://noozra.com/api',
    nextStep: 'Owner ruling/tap only: commercial-use limit + saved-card requirement first. AlterLab keyless leg covers headlines meanwhile.' }),
  C({ id: 'oaio-sentiment', name: 'OAIO market sentiment',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth: 'Keyless sentiment scores, but licence UNKNOWN/conflicting (checked 2026-12-30): developers page invites use in own site/app while terms restrict sharing to personal non-commercial links and forbid republishing readings as own work; no explicit commercial/redistribution licence. Catalog faded, audit owed — do not wire, never a trading signal.',
    flags: ['LICENCE_UNKNOWN_CONFLICTING', 'AUDIT_OWED', 'NOT_WIRED', 'NEVER_TRADING_SIGNAL', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://oaio.io/developers',
    nextStep: 'Licence audit from primary terms (or written permission) before any wiring proposal.' }),
  C({ id: 'zachlagden-malicious', name: 'zachlagden Pi-hole malicious list',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth: 'Weekly merged malicious.txt, 974,362 entries as reported 2026-12-27 (repo MIT, but upstream feeds keep mixed licences incl. CC BY-NC 4.0 and GPL-3.0). Too large for a bounded gateway verdict read and licence-unclear for MTI6 display. Corroborating warn-tier reference/link-out only, never sole block authority; nothing fetched or wired.',
    flags: ['MIXED_UPSTREAM_LICENCES_INCL_NC_GPL', 'TOO_LARGE_BOUNDED_READ', 'CORROBORATING_WARN_ONLY', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://github.com/zachlagden/Pi-hole-Optimized-Blocklists',
    nextStep: 'Revisit only with a licence-clean subset or a Pi-hole-side install ruling; gateway check stays unwired.' }),
  C({ id: 'pocketworld-windy-webcams', name: 'PocketWorld Windy webcam leg',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth: 'Legacy GET /api/webcams/{country} needs server-side Windy configuration and provider availability. Skipped by design; the retained webcam-directory metadata is a separate surface, not wired here.',
    flags: ['WINDY_LEG_SKIPPED', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://pocketworld.org/api',
    nextStep: 'None in this lane. Camera work stays on licensed/official sources.' }),
  C({ id: 'envstreams-unlicensed-19', name: 'Live Environment Streams — 19 unlicensed sources',
    state: 'FADED_INERT_CATALOG_ONLY',
    truth: '19 of 24 sources publish no licence/open-data terms, or terms are unclear/unread (incl. vdot unclear; mndot/seattle_sdot/ladotd_511/deldot and 9 Indonesian families none found; trafficvision/hessen_mobil + 3 Indonesian families not read). Being listed grants no right to the video. Never surfaced by envstreams.licensed.',
    flags: ['NO_LICENCE_FOUND_OR_UNCLEAR', 'NEVER_SURFACED', 'NOT_WIRED', 'DISCOVERED_NOT_VERIFIED'],
    officialUrl: 'https://github.com/william-ricchiuti/Live-Environment-Streams',
    nextStep: 'Per-source operator terms/permission first; only then propose adding a source to the allowlist.' }),
];

export const RESEARCH30_LICENSED_ENV_SOURCES = [
  'caltrans', 'iowa_dot', 'mdsha', 'vegvesen_video', 'tdx_city_cctv',
] as const;

/** Derived counts — never hand-typed; parts sum to total. */
export function research30Counts(): {
  wiredConfiguredUntested: number; catalogFaded: number; total: number;
  canExecute: false;
} {
  return {
    wiredConfiguredUntested: RESEARCH30_LEGS.length,
    catalogFaded: RESEARCH30_CATALOG.length,
    total: RESEARCH30_LEGS.length + RESEARCH30_CATALOG.length,
    canExecute: RESEARCH30_CAN_EXECUTE,
  };
}

export function research30Problems(
  legs: Research30Leg[] = RESEARCH30_LEGS,
  catalog: Research30CatalogEntry[] = RESEARCH30_CATALOG,
): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if (l.auth !== 'KEYLESS') problems.push(`${l.action} not keyless`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback || !l.cadence)
      problems.push(`${l.action} missing probe/licence/attribution/fallback/cadence`);
    if (/noozra|oaio|zachlagden|windy/i.test(l.action))
      problems.push(`${l.action} catalog-only provider wired`);
  }
  for (const c of catalog) {
    if (seen.has(c.id)) problems.push(`duplicate ${c.id}`);
    seen.add(c.id);
    if (!c.faded || !c.inert || c.canExecute !== false)
      problems.push(`${c.id} must stay faded/inert/cannot-execute`);
    if (!c.flags.includes('NOT_WIRED')) problems.push(`${c.id} missing NOT_WIRED flag`);
    if (!c.officialUrl.startsWith('https://')) problems.push(`${c.id} officialUrl must be https`);
  }
  if (RESEARCH30_LICENSED_ENV_SOURCES.length !== 5)
    problems.push('licensed env sources must be exactly 5');
  if (RESEARCH30_CAN_EXECUTE !== false) problems.push('CAN_EXECUTE promoted');
  return problems;
}
