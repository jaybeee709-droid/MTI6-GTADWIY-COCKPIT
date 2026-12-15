/* API Tier 15 candidates (2026-12-15) contract test.
 * Catalog only — no network, no fetcher. Pins: exactly 6
 * free-first candidates, all NOT_CONNECTED with no LIVE claim,
 * disjoint from the 84 keyless tier providers and the 7 keyed
 * seams, counts unchanged (84 + 7, candidates outside both),
 * official-docs verification recorded per candidate, limits
 * UNKNOWN unless docs state a number, no key material, no
 * DeepSeek, and the catalog kept out of API_TIER_PROVIDERS /
 * ApiTierPanel until a future authorized wiring wave. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const C = await loadBundled(
  'packages/knowledge-data/src/api-tier15-candidates.ts', 'api-tier15-candidates');
const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata');
const { check, report } = makeChecks('API Tier 15 candidates');

check('exactly 6 Tier 15 candidates', C.TIER15_CANDIDATES.length === 6
  && C.TIER15_CANDIDATE_COUNT === 6);
check('unique candidate ids', new Set(C.TIER15_CANDIDATES.map((c) => c.id)).size === 6);
check('candidate ids exact', C.TIER15_CANDIDATES.map((c) => c.id).join(',') ===
  'met-museum-collection-search,rxnorm-drug-name-lookup,usgs-water-instantaneous-values,' +
  'obis-marine-occurrences,worms-marine-taxonomy,blockstream-esplora-btc-tip');

check('84 keyless unchanged: Tiers 1-14 x 6, derived count 84',
  M.API_TIER_PROVIDERS.length === 14
  && M.API_TIER_PROVIDERS.every((t, i) => t.tier === i + 1 && t.providers.length === 6)
  && M.API_TIER_KEYLESS_COUNT === 84);
check('7 keyed seams unchanged, outside the 84',
  M.KEYED_SEAMS.length === 7 && M.API_TIER_KEYED_COUNT === 7
  && M.KEYED_SEAMS.map((s) => s.id).join(',') ===
    'lifi,relay,openaq,nasa-firms,coinmarketcap,helius,locationiq'
  && M.KEYED_SEAMS.every((s) => s.costClass === 'FREE_KEY_REQUIRED'));
check('candidates disjoint from 84 keyless + 7 keyed ids', (() => {
  const existing = new Set([
    ...M.API_TIER_PROVIDERS.flatMap((t) => t.providers.map((p) => p.id)),
    ...M.KEYED_SEAMS.map((s) => s.id),
  ]);
  return existing.size === 91
    && C.TIER15_CANDIDATES.every((c) => !existing.has(c.id));
})());
check('candidates not in API_TIER_PROVIDERS / counts (no 90 claim)',
  !M.API_TIER_PROVIDERS.some((t) => t.tier === 15)
  && M.API_TIER_KEYLESS_COUNT + M.API_TIER_KEYED_COUNT === 91);

check('every candidate NOT_CONNECTED, no LIVE claim',
  C.TIER15_CANDIDATES.every((c) => c.status === 'NOT_CONNECTED')
  && !JSON.stringify(C.TIER15_CANDIDATES).includes('"LIVE"'));
check('free-first exact: FREE_WITH_LIMITS + NONE_REQUIRED, no keyed candidate',
  C.TIER15_CANDIDATES.every((c) => c.costClass === 'FREE_WITH_LIMITS'
    && c.credentialState === 'NONE_REQUIRED'));
check('official docs verified 2026-12-15 for every candidate',
  C.TIER15_CANDIDATES.every((c) => c.verificationState === 'DOCS_VERIFIED'
    && c.docsCheckedAt === '2026-12-15' && c.docsUrl.startsWith('https://')
    && c.docsNote.length > 40 && c.priorEvidence.length > 20));
check('limits UNKNOWN unless docs state a number (only Met 80/s stated)',
  C.TIER15_CANDIDATES.filter((c) => c.limitsNote.includes('UNKNOWN')).length === 5
  && C.TIER15_CANDIDATES.find((c) => c.id === 'met-museum-collection-search')
    .limitsNote.includes('80 requests per second'));
check('endpoints https, no key material / secret / execution surface',
  C.TIER15_CANDIDATES.every((c) => c.endpoint.startsWith('https://')
    && !/api[_-]?key=|token=|secret|privateKey|seed phrase/i.test(c.endpoint)));
check('discovery lanes + next step recorded (probe before any LIVE)',
  C.TIER15_CANDIDATES.every((c) => c.discoveryLane !== ''
    && c.nextStep.includes('NOT_CONNECTED') && c.nextStep.includes('429')));
check('no DeepSeek anywhere in catalog',
  !/deepseek/i.test(JSON.stringify(C.TIER15_CANDIDATES)));

const catalogSrc = readFileSync(
  'packages/knowledge-data/src/api-tier15-candidates.ts', 'utf8');
check('catalog header pins separation from 84 + 7',
  catalogSrc.includes('NOT in') && catalogSrc.includes('API_TIER_PROVIDERS')
  && catalogSrc.includes('NOT_CONNECTED'));
check('metadata registry untouched by catalog (no tier15 import)',
  !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier15'));
check('panel does not mount candidates (fetch-on-demand surface unchanged)',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('TIER15')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('TIER15'));
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier15-candidates": "./src/api-tier15-candidates.ts"'));

report();
