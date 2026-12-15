/* API Tier 16 candidates (Wave 4, 2026-12-15) contract test.
 * Catalog only — no network, no fetcher. Pins: exactly 6
 * free/no-key or key-optional candidates fitting existing
 * panel taxonomy lanes, all NOT_CONNECTED with health
 * UNMEASURED and no LIVE claim, disjoint from the derived
 * keyless tier providers, the keyed seams, and the Tier 15
 * candidates, derived counts unchanged (candidates outside
 * every count), official-docs verification recorded per
 * candidate, limits UNKNOWN unless docs state a number, no
 * key material, no DeepSeek, and the catalog kept out of
 * API_TIER_PROVIDERS / ApiTierPanel until a future authorized
 * wiring wave. KEY STORED != CONNECTED. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const C = await loadBundled(
  'packages/knowledge-data/src/api-tier16-candidates.ts', 'api-tier16-candidates');
const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata-16');
const T15 = await loadBundled(
  'packages/knowledge-data/src/api-tier15-candidates.ts', 'api-tier15-candidates-16');
const { check, report } = makeChecks('API Tier 16 candidates');

check('exactly 6 Tier 16 candidates', C.TIER16_CANDIDATES.length === 6
  && C.TIER16_CANDIDATE_COUNT === C.TIER16_CANDIDATES.length);
check('unique candidate ids', new Set(C.TIER16_CANDIDATES.map((c) => c.id)).size === 6);
check('candidate ids exact', C.TIER16_CANDIDATES.map((c) => c.id).join(',') ===
  'va-museum-object-search,jpl-ssd-close-approaches,uk-ea-flood-warnings,' +
  'digitraffic-rail-station-board,oecd-sdmx-macro-series,geonet-volcanic-alert-levels');

// Counts derived, not asserted: relations against the metadata
// module's own derivations, with the current measured census
// pinned separately so a silent drift is caught.
const derivedKeyless = M.API_TIER_PROVIDERS.reduce((n, t) => n + t.providers.length, 0);
check('keyless count derived from tiers and unchanged by catalog',
  M.API_TIER_KEYLESS_COUNT === derivedKeyless
  && M.API_TIER_PROVIDERS.every((t, i) => t.tier === i + 1 && t.providers.length === 6)
  && !M.API_TIER_PROVIDERS.some((t) => t.tier === 15 || t.tier === 16));
check('keyed count derived from KEYED_SEAMS and unchanged by catalog',
  M.API_TIER_KEYED_COUNT === M.KEYED_SEAMS.length
  && M.KEYED_SEAMS.every((s) => s.costClass === 'FREE_KEY_REQUIRED'));
check('current census pinned: 84 keyless + 7 keyed, Tier15 6 uncounted',
  derivedKeyless === 84 && M.KEYED_SEAMS.length === 7
  && T15.TIER15_CANDIDATES.length === 6);
check('candidates disjoint from keyless + keyed + Tier15 ids and names', (() => {
  const existingIds = new Set([
    ...M.API_TIER_PROVIDERS.flatMap((t) => t.providers.map((p) => p.id)),
    ...M.KEYED_SEAMS.map((s) => s.id),
    ...T15.TIER15_CANDIDATES.map((c) => c.id),
  ]);
  const existingNames = new Set([
    ...M.API_TIER_PROVIDERS.flatMap((t) => t.providers.map((p) => p.name)),
    ...M.KEYED_SEAMS.map((s) => s.name),
    ...T15.TIER15_CANDIDATES.map((c) => c.name),
  ]);
  return C.TIER16_CANDIDATES.every((c) => !existingIds.has(c.id) && !existingNames.has(c.name));
})());

check('every candidate NOT_CONNECTED, health UNMEASURED, no LIVE claim',
  C.TIER16_CANDIDATES.every((c) => c.status === 'NOT_CONNECTED' && c.healthState === 'UNMEASURED')
  && !JSON.stringify(C.TIER16_CANDIDATES).includes('"LIVE"'));
check('free/no-key exact: FREE_WITH_LIMITS + NONE_REQUIRED, no keyed candidate',
  C.TIER16_CANDIDATES.every((c) => c.costClass === 'FREE_WITH_LIMITS'
    && c.credentialState === 'NONE_REQUIRED'));
check('official docs verified 2026-12-15 for every candidate',
  C.TIER16_CANDIDATES.every((c) => c.verificationState === 'DOCS_VERIFIED'
    && c.docsCheckedAt === '2026-12-15' && c.docsUrl.startsWith('https://')
    && c.docsNote.length > 40 && c.priorEvidence.length > 20));
check('limits UNKNOWN unless docs state a number (V&A + Digitraffic stated)',
  C.TIER16_CANDIDATES.filter((c) => c.limitsNote.includes('UNKNOWN')).length === 5
  && C.TIER16_CANDIDATES.find((c) => c.id === 'va-museum-object-search')
    .limitsNote.includes('3,000 API calls per day')
  && C.TIER16_CANDIDATES.find((c) => c.id === 'digitraffic-rail-station-board')
    .limitsNote.includes('60 requests/min'));
check('endpoints https, no key material / secret / execution surface',
  C.TIER16_CANDIDATES.every((c) => c.endpoint.startsWith('https://')
    && !/api[_-]?key=|token=|secret|privateKey|seed phrase/i.test(c.endpoint)));
check('taxonomy lanes already in panel use, one per candidate',
  C.TIER16_CANDIDATES.map((c) => c.discoveryLane).join(',') ===
    'CULTURE,SPACE,ENVIRONMENT,TRANSPORT,MACRO,DISASTER'
  && (() => {
    const lanesInUse = new Set([
      ...M.API_TIER_PROVIDERS.flatMap((t) =>
        t.providers.map((p) => p.discoveryLane).filter(Boolean)),
      ...T15.TIER15_CANDIDATES.map((c) => c.discoveryLane),
    ]);
    return C.TIER16_CANDIDATES.every((c) => lanesInUse.has(c.discoveryLane));
  })());
check('next step recorded (probe + KEY STORED != CONNECTED before any LIVE)',
  C.TIER16_CANDIDATES.every((c) => c.nextStep.includes('NOT_CONNECTED')
    && c.nextStep.includes('429') && c.nextStep.includes('KEY STORED')));
check('no DeepSeek anywhere in catalog',
  !/deepseek/i.test(JSON.stringify(C.TIER16_CANDIDATES)));

const catalogSrc = readFileSync(
  'packages/knowledge-data/src/api-tier16-candidates.ts', 'utf8');
check('catalog header pins separation + derived counts + UNMEASURED',
  catalogSrc.includes('NOT in') && catalogSrc.includes('API_TIER_PROVIDERS')
  && catalogSrc.includes('NOT_CONNECTED') && catalogSrc.includes('DERIVED')
  && catalogSrc.includes('UNMEASURED') && catalogSrc.includes('KEY STORED'));
check('metadata registry untouched by catalog (no tier16 import)',
  !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier16'));
check('panel does not mount candidates (fetch-on-demand surface unchanged)',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('TIER16')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('TIER16'));
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier16-candidates": "./src/api-tier16-candidates.ts"'));

report();
