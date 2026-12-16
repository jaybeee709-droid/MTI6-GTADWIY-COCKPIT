/* API Tier 18 seam prep (Wave 6, 2026-12-15) contract test.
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
  'packages/knowledge-data/src/api-tier18-seam.ts', 'api-tier18-seam');
const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata-18-seam');
const { check, report } = makeChecks('API Tier 18 seam prep');

check('one seam per candidate, ids exact and in catalog order',
  S.TIER18_SEAMS.map((s) => s.candidateId).join(',') ===
    'wikimedia-commons-file-search,jpl-horizons-ephemeris,inspirehep-literature-search,' +
    'rubygems-gem-metadata,photon-place-search,bank-of-canada-valet-observations');
check('every seam NOT_CONNECTED, health UNMEASURED, fetcher + panel leg null',
  S.TIER18_SEAMS.every((s) => s.status === 'NOT_CONNECTED'
    && s.healthState === 'UNMEASURED'
    && s.fetcher === null && s.panelLeg === null
    && s.metadataHome === 'candidate-catalog-only'));
check('no LIVE claim anywhere in the seam prep',
  !JSON.stringify(S.TIER18_SEAMS).includes('"LIVE"'));
check('KEY STORED != CONNECTED pinned per seam',
  S.TIER18_SEAMS.every((s) => s.keyStoredCountsAsConnected === false
    && s.wiringGate.some((g) => g.includes('KEY STORED'))));
check('duplicate audit clean: no exact duplicate, all count as new if wired',
  S.TIER18_SEAMS.every((s) => s.duplicateOf === null && s.countsAsNewProvider === true));

const p = S.TIER18_COUNT_PREVIEW;
check('count preview derived from metadata + seam array (relations)',
  p.currentKeyless === M.API_TIER_KEYLESS_COUNT
  && p.currentKeyless === M.API_TIER_PROVIDERS.reduce((n, t) => n + t.providers.length, 0)
  && p.currentKeyedSeams === M.KEYED_SEAMS.length
  && p.candidates === S.TIER18_SEAMS.length
  && p.duplicateCandidates === S.TIER18_SEAMS.filter((s) => s.duplicateOf).length
  && p.netNewIfWired === p.candidates - p.duplicateCandidates
  && p.keylessIfTier18WiredAlone === p.currentKeyless + p.netNewIfWired);
check('current census pinned: 84 + 7 now, preview 90 only if wired alone',
  p.currentKeyless === 84 && p.currentKeyedSeams === 7
  && p.candidates === 6 && p.netNewIfWired === 6
  && p.keylessIfTier18WiredAlone === 90);
check('seam module asserts no count literals (derived only)', (() => {
  const src = readFileSync('packages/knowledge-data/src/api-tier18-seam.ts', 'utf8');
  return !/\b(84|90)\b/.test(src) && src.includes('API_TIER_KEYLESS_COUNT')
    && src.includes('TIER18_SEAMS.length');
})());
check('wiring gate ordered: authorize, probe (429 stop), fetcher, panel, counts',
  S.TIER18_SEAMS.every((s) => s.wiringGate.length === 6
    && s.wiringGate[0].includes('authorizes')
    && s.wiringGate[1].includes('429')
    && s.wiringGate[5].includes('LIVE')));
check('validateTier18Seams clean; tampered seams are caught',
  S.validateTier18Seams().length === 0
  && S.validateTier18Seams(
    S.TIER18_SEAMS.map((s, i) => (i === 0 ? { ...s, status: 'LIVE' } : s)),
  ).length > 0
  && S.validateTier18Seams(
    S.TIER18_SEAMS.map((s, i) => (i === 0 ? { ...s, healthState: 'LIVE' } : s)),
  ).length > 0
  && S.validateTier18Seams(
    S.TIER18_SEAMS.map((s, i) => (i === 0 ? { ...s, keyStoredCountsAsConnected: true } : s)),
  ).length > 0);
check('seam not mounted: panel + metadata carry no tier18 seam import',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('tier18')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('tier18')
  && !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier18'));
check('proposed fetcher home does not exist yet (prep, not wiring)',
  (() => {
    try { readFileSync('src/live-data-tier18.ts', 'utf8'); return false; }
    catch { return true; }
  })());
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier18-seam": "./src/api-tier18-seam.ts"'));
check('MAP doc records NOT_CONNECTED + UNMEASURED + derived counts',
  (() => {
    const doc = readFileSync('docs/API-TIER18-HUNT-MAP-2026-12-15.md', 'utf8');
    return doc.includes('NOT_CONNECTED') && doc.includes('UNMEASURED')
      && doc.includes('derived') && doc.includes('KEY STORED');
  })());

report();
