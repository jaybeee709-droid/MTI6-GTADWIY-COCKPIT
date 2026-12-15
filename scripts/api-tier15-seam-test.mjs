/* API Tier 15 seam prep (Wave 2 C1, 2026-12-15) contract test.
 * Seam prep only: every candidate NOT_CONNECTED, fetcher and
 * panel leg null, metadata unmoved, counts still 84 + 7, and
 * the Blockstream duplicate flagged (already wired via
 * fetchBitcoinTip) so a future wave cannot count it twice:
 * wired as-is nets 89 keyless, 90 only if Blockstream is
 * replaced by a non-duplicate. No network, no signup, no key. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const S = await loadBundled(
  'packages/knowledge-data/src/api-tier15-seam.ts', 'api-tier15-seam');
const { check, report } = makeChecks('API Tier 15 seam prep');

check('one seam per candidate, ids exact and in catalog order',
  S.TIER15_SEAMS.map((s) => s.candidateId).join(',') ===
    'met-museum-collection-search,rxnorm-drug-name-lookup,usgs-water-instantaneous-values,' +
    'obis-marine-occurrences,worms-marine-taxonomy,blockstream-esplora-btc-tip');
check('every seam NOT_CONNECTED, fetcher + panel leg null, metadata unmoved',
  S.TIER15_SEAMS.every((s) => s.status === 'NOT_CONNECTED'
    && s.fetcher === null && s.panelLeg === null
    && s.metadataHome === 'candidate-catalog-only'));
check('no LIVE claim anywhere in the seam prep',
  !JSON.stringify(S.TIER15_SEAMS).includes('"LIVE"'));
check('Blockstream duplicate flagged, counts as 0 new providers',
  (() => {
    const b = S.TIER15_SEAMS.find((s) => s.candidateId === 'blockstream-esplora-btc-tip');
    return !!b && b.countsAsNewProvider === false
      && b.duplicateOf.includes('fetchBitcoinTip')
      && b.duplicateOf.includes('blockstream.info/api/blocks/tip/height')
      && S.TIER15_SEAMS.filter((s) => s.duplicateOf).length === 1;
  })());
check('duplicate evidence is real: fetchBitcoinTip already wired to that endpoint',
  readFileSync('src/live-data-prices.ts', 'utf8')
    .includes('https://blockstream.info/api/blocks/tip/height'));
check('count preview honest: current 84 + 7, as-is 89, replaced 90',
  S.TIER15_COUNT_PREVIEW.currentKeyless === 84
  && S.TIER15_COUNT_PREVIEW.currentKeyedSeams === 7
  && S.TIER15_COUNT_PREVIEW.candidates === 6
  && S.TIER15_COUNT_PREVIEW.duplicateCandidates === 1
  && S.TIER15_COUNT_PREVIEW.netNewIfWiredAsIs === 5
  && S.TIER15_COUNT_PREVIEW.keylessIfWiredAsIs === 89
  && S.TIER15_COUNT_PREVIEW.keylessIfDuplicateReplaced === 90);
check('wiring gate ordered: authorize, probe (429 stop), fetcher, panel, counts',
  S.TIER15_SEAMS.every((s) => s.wiringGate.length === 6
    && s.wiringGate[0].includes('authorizes')
    && s.wiringGate[1].includes('429')
    && s.wiringGate[5].includes('LIVE')));
check('validateTier15Seams clean; tampered seam is caught',
  S.validateTier15Seams().length === 0
  && S.validateTier15Seams(
    S.TIER15_SEAMS.map((s, i) => (i === 0 ? { ...s, status: 'LIVE' } : s)),
  ).length > 0);
check('seam not mounted: panel + metadata carry no tier15 seam import',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('tier15')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('tier15')
  && !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier15'));
check('proposed fetcher home does not exist yet (prep, not wiring)',
  (() => {
    try { readFileSync('src/live-data-tier15.ts', 'utf8'); return false; }
    catch { return true; }
  })());
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier15-seam": "./src/api-tier15-seam.ts"'));
check('MAP doc records duplicate + 89-vs-90 count rule',
  (() => {
    const doc = readFileSync('docs/API-TIER15-WIRING-MAP-2026-12-15.md', 'utf8');
    return doc.includes('Blockstream') && doc.includes('duplicate')
      && doc.includes('89') && doc.includes('NOT_CONNECTED');
  })());

report();
