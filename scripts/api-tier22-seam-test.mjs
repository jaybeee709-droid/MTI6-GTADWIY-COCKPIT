/* API Tier 22 seam prep (Wave 28, 2026-12-16) contract test.
 * Seam prep only: every candidate NOT_CONNECTED, health
 * UNMEASURED, fetcher and panel leg null, metadata unmoved,
 * KEY STORED pinned as not CONNECTED, duplicate audit clean
 * (no exact duplicate of a wired capability), and the count
 * preview derived — relations against api-tier-metadata
 * derivations, never asserted literals in the seam module.
 * No network, no signup, no key, no account. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const S = await loadBundled(
  'packages/knowledge-data/src/api-tier22-seam.ts', 'api-tier22-seam');
const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata-18-seam');
const { check, report } = makeChecks('API Tier 22 seam prep');

check('one seam per candidate, ids exact and in catalog order',
  S.TIER22_SEAMS.map((s) => s.candidateId).join(',') ===
    'usgs-earthquake-event-search,open-meteo-forecast-point,frankfurter-reference-rates,overpass-amenity-query,open-brewery-db-search,dictionaryapi-word-lookup');
check('every seam NOT_CONNECTED, health UNMEASURED, fetcher + panel leg null',
  S.TIER22_SEAMS.every((s) => s.status === 'NOT_CONNECTED'
    && s.healthState === 'UNMEASURED'
    && s.fetcher === null && s.panelLeg === null
    && s.metadataHome === 'candidate-catalog-only'));
check('no LIVE claim anywhere in the seam prep',
  !JSON.stringify(S.TIER22_SEAMS).includes('"LIVE"'));
check('KEY STORED != CONNECTED pinned per seam',
  S.TIER22_SEAMS.every((s) => s.keyStoredCountsAsConnected === false
    && s.wiringGate.some((g) => g.includes('KEY STORED'))));
check('duplicate audit clean: no exact duplicate, all count as new if wired',
  S.TIER22_SEAMS.every((s) => s.duplicateOf === null && s.countsAsNewProvider === true));

const p = S.TIER22_COUNT_PREVIEW;
check('count preview derived from metadata + seam array (relations)',
  p.currentKeyless === M.API_TIER_KEYLESS_COUNT
  && p.currentKeyless === M.API_TIER_PROVIDERS.reduce((n, t) => n + t.providers.length, 0)
  && p.currentKeyedSeams === M.KEYED_SEAMS.length
  && p.candidates === S.TIER22_SEAMS.length
  && p.duplicateCandidates === S.TIER22_SEAMS.filter((s) => s.duplicateOf).length
  && p.netNewIfWired === p.candidates - p.duplicateCandidates
  && p.keylessIfTier22WiredAlone === p.currentKeyless + p.netNewIfWired);
check('current census pinned: 84 + 7 now, preview 90 only if wired alone',
  p.currentKeyless === 84 && p.currentKeyedSeams === 7
  && p.candidates === 6 && p.netNewIfWired === 6
  && p.keylessIfTier22WiredAlone === 90);
check('seam module asserts no count literals (derived only)', (() => {
  const src = readFileSync('packages/knowledge-data/src/api-tier22-seam.ts', 'utf8');
  return !/\b(84|90)\b/.test(src) && src.includes('API_TIER_KEYLESS_COUNT')
    && src.includes('TIER22_SEAMS.length');
})());
check('wiring gate ordered: authorize, probe (429 stop), fetcher, panel, counts',
  S.TIER22_SEAMS.every((s) => s.wiringGate.length === 7
    && s.wiringGate[0].includes('authorizes')
    && s.wiringGate[1].includes('UNVERIFIED') && s.wiringGate[2].includes('429')
    && s.wiringGate[6].includes('LIVE')));
check('validateTier22Seams clean; tampered seams are caught',
  S.validateTier22Seams().length === 0
  && S.validateTier22Seams(
    S.TIER22_SEAMS.map((s, i) => (i === 0 ? { ...s, status: 'LIVE' } : s)),
  ).length > 0
  && S.validateTier22Seams(
    S.TIER22_SEAMS.map((s, i) => (i === 0 ? { ...s, healthState: 'LIVE' } : s)),
  ).length > 0
  && S.validateTier22Seams(
    S.TIER22_SEAMS.map((s, i) => (i === 0 ? { ...s, keyStoredCountsAsConnected: true } : s)),
  ).length > 0);
check('seam not mounted: panel + metadata carry no tier22 seam import',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('tier22')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('tier22')
  && !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier22'));
check('proposed fetcher home does not exist yet (prep, not wiring)',
  (() => {
    try { readFileSync('src/live-data-tier22.ts', 'utf8'); return false; }
    catch { return true; }
  })());
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier22-seam": "./src/api-tier22-seam.ts"'));
check('MAP doc records NOT_CONNECTED + UNMEASURED + derived counts',
  (() => {
    const doc = readFileSync('docs/API-TIER22-HUNT-MAP-2026-12-16.md', 'utf8');
    return doc.includes('NOT_CONNECTED') && doc.includes('UNMEASURED')
      && doc.includes('derived') && doc.includes('KEY STORED');
  })());

report();
