/* Get3-C keyless legs (2026-12-29, Lane A). Registry only —
 * fetches nothing. Direct upstream probes 2026-12-29 answered
 * HTTP 200 keyless for all 14; that is NOT gateway promotion:
 * CONFIGURED_UNTESTED (JSONPlaceholder TEST_ONLY forever) until
 * one dated Deploy Preview gateway probe per leg after deploy.
 * Never LIVE, never STAR-routing authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keyless-get3c.mjs.
 * Detail: docs/API-GET3-C-KEYLESS-2026-12-29.md. */

export const API_GET3_C_STATE = 'CONFIGURED_UNTESTED' as const;
export const API_GET3_C_CAN_EXECUTE = false as const;

export interface ApiGet3CLeg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; attribution: string; licence: string;
  fallback: string; state: 'CONFIGURED_UNTESTED' | 'TEST_ONLY';
  probeOwed: string; truth: string;
}
const L = (l: Omit<ApiGet3CLeg, 'auth' | 'state'>): ApiGet3CLeg =>
  ({ ...l, auth: 'KEYLESS', state: API_GET3_C_STATE });

export const API_GET3_C_LEGS: ApiGet3CLeg[] = [
  L({ action: 'ecb.fxRate', provider: 'European Central Bank',
    upstream: 'https://data-api.ecb.europa.eu/service/data/EXR/D.{currency}.EUR.SP00.A',
    attribution: 'European Central Bank (ECB Data Portal)', licence: 'ECB reuse with attribution',
    fallback: 'fx.rates (Frankfurter) named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (USD, 7d window)',
    truth: 'Direct probe 2026-12-29 HTTP 200 keyless; reference rate not tradable quote' }),
  L({ action: 'boe.series', provider: 'Bank of England',
    upstream: 'https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp',
    attribution: 'Bank of England Interactive Database', licence: 'Bank of England terms; attribution',
    fallback: 'fred.csv / fx.rates named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (XUDLUSS, 7d)',
    truth: 'Direct probe 2026-12-29 HTTP 200 CSV; empty cell=null never 0' }),
  L({ action: 'launchlibrary.upcoming', provider: 'Launch Library 2',
    upstream: 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/',
    attribution: 'Launch Library 2 by The Space Devs', licence: 'Launch Library terms; attribution',
    fallback: 'NO_DATA launch rows',
    probeOwed: 'Dated Deploy Preview probe (limit 1)',
    truth: 'Direct probe 2026-12-29 HTTP 200; NET scheduled can slip, unauth pool tight' }),
  L({ action: 'openf1.sessions', provider: 'OpenF1',
    upstream: 'https://api.openf1.org/v1/sessions',
    attribution: 'OpenF1 (openf1.org)', licence: 'Historical keyless; real-time paid',
    fallback: 'jolpica.results named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (2024 Race)',
    truth: 'Direct probe 2026-12-29 HTTP 200 historical; current/future year rejected, never live timing' }),
  L({ action: 'jolpica.results', provider: 'Jolpica F1',
    upstream: 'https://api.jolpi.ca/ergast/f1/{season}/{round}/results.json',
    attribution: 'Jolpica F1 API (Ergast successor)', licence: 'Jolpica/Ergast terms; attribution',
    fallback: 'openf1.sessions named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (2024/1)',
    truth: 'Direct probe 2026-12-29 HTTP 200; archive, absent points=null' }),
  L({ action: 'worms.taxon', provider: 'WoRMS',
    upstream: 'https://www.marinespecies.org/rest/AphiaRecordsByName/{name}',
    attribution: 'World Register of Marine Species', licence: 'CC BY; cite WoRMS',
    fallback: 'gbif.occurrences named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (Abra alba)',
    truth: 'Direct probe 2026-12-29 HTTP 200; taxon register rows as reported' }),
  L({ action: 'chembl.molecule', provider: 'ChEMBL',
    upstream: 'https://www.ebi.ac.uk/chembl/api/data/molecule/{id}.json',
    attribution: 'ChEMBL, EMBL-EBI', licence: 'CC BY-SA 3.0',
    fallback: 'NO_DATA molecule row',
    probeOwed: 'Dated Deploy Preview probe (CHEMBL25)',
    truth: 'Direct probe 2026-12-29 HTTP 200; research data not medical advice' }),
  L({ action: 'rcsb.entry', provider: 'RCSB PDB',
    upstream: 'https://data.rcsb.org/rest/v1/core/entry/{id}',
    attribution: 'RCSB Protein Data Bank', licence: 'CC0',
    fallback: 'alphafold.prediction named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (4HHB)',
    truth: 'Direct probe 2026-12-29 HTTP 200; experimental structure, absent resolution=null' }),
  L({ action: 'alphafold.prediction', provider: 'AlphaFold DB',
    upstream: 'https://alphafold.ebi.ac.uk/api/prediction/{uniprotId}',
    attribution: 'AlphaFold DB, EMBL-EBI / DeepMind', licence: 'CC BY 4.0',
    fallback: 'rcsb.entry named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (P69905)',
    truth: 'Direct probe 2026-12-29 HTTP 200; PREDICTED model never experimental' }),
  L({ action: 'opentargets.target', provider: 'Open Targets',
    upstream: 'https://api.platform.opentargets.org/api/v4/graphql',
    attribution: 'Open Targets Platform', licence: 'CC BY 4.0 data terms',
    fallback: 'europepmc.search named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (ENSG00000157764)',
    truth: 'Direct probe 2026-12-29 HTTP 200 fixed GraphQL; caller GraphQL rejected; not clinical advice' }),
  L({ action: 'checklistbank.datasets', provider: 'ChecklistBank',
    upstream: 'https://api.checklistbank.org/dataset',
    attribution: 'ChecklistBank / Catalogue of Life', licence: 'Per-dataset varies; null=UNKNOWN',
    fallback: 'gbif.occurrences named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (limit 1)',
    truth: 'Direct probe 2026-12-29 HTTP 200; licence per row or null' }),
  L({ action: 'librivox.audiobooks', provider: 'LibriVox',
    upstream: 'https://librivox.org/api/feed/audiobooks/',
    attribution: 'LibriVox', licence: 'Recordings public domain; metadata as reported',
    fallback: 'archive.search / openlibrary.search named, then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (limit 1)',
    truth: 'Direct probe 2026-12-29 HTTP 200; metadata only, no audio proxy' }),
  L({ action: 'poetrydb.poem', provider: 'PoetryDB',
    upstream: 'https://poetrydb.org/title/{title}',
    attribution: 'PoetryDB; poem by named author', licence: 'Per-poem rights UNKNOWN',
    fallback: 'NO_DATA poem rows',
    probeOwed: 'Dated Deploy Preview probe (Ozymandias)',
    truth: 'Direct probe 2026-12-29 HTTP 200; lines capped 40, no bulk harvest' }),
  { action: 'jsonplaceholder.post', provider: 'JSONPlaceholder (TEST ONLY)',
    upstream: 'https://jsonplaceholder.typicode.com/posts/{id}', auth: 'KEYLESS',
    attribution: 'JSONPlaceholder fake test data', licence: 'Test fixture; content is fake',
    fallback: 'NO_DATA; test plumbing only', state: 'TEST_ONLY',
    probeOwed: 'None: TEST_ONLY forever, never promoted',
    truth: 'Direct probe 2026-12-29 HTTP 200 fake post; never a provider, never CONNECTION_TESTED, never STAR/user data' },
];

export function apiGet3CProblems(legs: ApiGet3CLeg[] = API_GET3_C_LEGS): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    const want = l.action === 'jsonplaceholder.post' ? 'TEST_ONLY' : 'CONFIGURED_UNTESTED';
    if (l.state !== want) problems.push(`${l.action} state ${l.state} != ${want}`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 14) problems.push(`expected 14 legs, got ${legs.length}`);
  return problems;
}
