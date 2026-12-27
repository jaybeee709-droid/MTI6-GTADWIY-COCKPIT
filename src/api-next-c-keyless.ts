/* Next lane C (2026-12-27): keyless knowledge/nature gateway legs.
 * Registry only — fetches nothing. Every leg is
 * CONFIGURED_UNTESTED until the integrator records a dated
 * Deploy Preview probe; wired is not connected, never LIVE,
 * never STAR-routing authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keyless-knowledge.mjs.
 * Detail: docs/API-NEXT-C-KEYLESS-2026-12-27.md.
 * ReliefWeb skipped: pre-approved appname required since
 * 2025-11-01 (official ReliefWeb API docs) — not keyless. */

export const API_NEXT_C_STATE = 'CONFIGURED_UNTESTED' as const;
export const API_NEXT_C_CAN_EXECUTE = false as const;

export interface ApiNextCLeg {
  action: string;
  provider: string;
  upstream: string;
  auth: 'KEYLESS';
  attribution: string;
  licence: string;
  state: typeof API_NEXT_C_STATE;
  probeOwed: string;
  truth: string;
}

const L = (l: Omit<ApiNextCLeg, 'auth' | 'state'>): ApiNextCLeg =>
  ({ ...l, auth: 'KEYLESS', state: API_NEXT_C_STATE });

export const API_NEXT_C_LEGS: ApiNextCLeg[] = [
  L({ action: 'nasa.eonet', provider: 'NASA EONET',
    upstream: 'https://eonet.gsfc.nasa.gov/api/v3/events',
    attribution: 'NASA EONET', licence: 'NASA open data; source agencies credited per event',
    probeOwed: 'Dated Deploy Preview probe (status open, limit 1)',
    truth: 'Curated/dated events, never a warning; polygon lat/lon null = UNKNOWN' }),
  L({ action: 'gbif.occurrences', provider: 'GBIF',
    upstream: 'https://api.gbif.org/v1/occurrence/search',
    attribution: 'GBIF.org + dataset publishers', licence: 'Per dataset CC0/CC BY/CC BY-NC; cite publishers/DOI',
    probeOwed: 'Dated Deploy Preview probe (point + limit 1)',
    truth: 'Historical occurrences, not live presence; coords/recorder dropped' }),
  L({ action: 'inaturalist.observations', provider: 'iNaturalist',
    upstream: 'https://api.inaturalist.org/v1/observations',
    attribution: 'iNaturalist + each observer', licence: 'Per observation; null licenceCode = UNKNOWN',
    probeOwed: 'Dated Deploy Preview probe (point + limit 1)',
    truth: 'Community observations, not verified presence; observer/coords/photos dropped; ~1 req/s guidance' }),
  L({ action: 'openlibrary.search', provider: 'Open Library',
    upstream: 'https://openlibrary.org/search.json',
    attribution: 'Open Library (Internet Archive)', licence: 'Catalogue metadata; work rights stay with rights-holders',
    probeOwed: 'Dated Deploy Preview probe (bounded query)',
    truth: 'Community catalogue metadata; null year/count = UNKNOWN' }),
  L({ action: 'archive.search', provider: 'Internet Archive',
    upstream: 'https://archive.org/advancedsearch.php',
    attribution: 'Internet Archive + contributors', licence: 'Per item; null licenceUrl = UNKNOWN, never assumed public domain',
    probeOwed: 'Dated Deploy Preview probe (bounded query)',
    truth: 'Metadata only, no item content carried' }),
  L({ action: 'europepmc.search', provider: 'Europe PMC',
    upstream: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search',
    attribution: 'Europe PMC (EMBL-EBI) + publishers', licence: 'Per article; isOpenAccess as reported',
    probeOwed: 'Dated Deploy Preview probe; 429 hard stop, no fallback hop',
    truth: 'Metadata only, not medical advice; cited-by Europe PMC-reported only' }),
  L({ action: 'pubmed.search', provider: 'PubMed E-utilities',
    upstream: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi',
    attribution: 'PubMed / National Library of Medicine (NCBI)', licence: 'Index metadata; abstracts may be publisher-copyright (not carried)',
    probeOwed: 'Dated Deploy Preview probe; 429 hard stop, no fallback hop',
    truth: 'IDs/count only, not medical advice; keyless <=3 req/s, tool sent, no email' }),
  L({ action: 'semanticscholar.search', provider: 'Semantic Scholar',
    upstream: 'https://api.semanticscholar.org/graph/v1/paper/search',
    attribution: 'Semantic Scholar (Allen Institute for AI)', licence: 'API terms; per-paper rights stay with publishers',
    probeOwed: 'Dated Deploy Preview probe; 429 hard stop, no fallback hop',
    truth: 'Unauthenticated shared pool (key optional, none used); cited-by per-provider only' }),
];

export const API_NEXT_C_SKIPPED = [
  { provider: 'ReliefWeb', reason: 'Pre-approved appname required on every request since 2025-11-01 (official ReliefWeb API documentation); account-like credential, not keyless. Needs owner-approved appname step before any leg.' },
] as const;

export function apiNextCProblems(legs: ApiNextCLeg[] = API_NEXT_C_LEGS): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if (!l.probeOwed || !l.licence || !l.attribution) problems.push(`${l.action} missing probe/licence/attribution`);
    if (/live|connected/i.test(l.truth) && !/not|never/i.test(l.truth))
      problems.push(`${l.action} live claim`);
  }
  if (legs.length !== 8) problems.push(`expected 8 legs, got ${legs.length}`);
  return problems;
}
