/* API Tier 25 candidates (Wave49, 2026-12-16) contract test.
 * Catalog only — no network, no fetcher. Pins: exactly 6
 * free/no-key or key-optional candidates fitting existing
 * panel taxonomy lanes, all NOT_CONNECTED with health
 * UNMEASURED and no LIVE claim, disjoint from the derived
 * keyless tier providers, the keyed seams, and the Tier 15-21
 * candidates, derived counts unchanged (candidates outside
 * every count), official-docs verification recorded per
 * candidate, limits UNKNOWN unless docs state a number, no
 * key material, no DeepSeek, and the catalog kept out of
 * API_TIER_PROVIDERS / ApiTierPanel until a future authorized
 * wiring wave. KEY STORED != CONNECTED. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const C = await loadBundled(
  'packages/knowledge-data/src/api-tier25-candidates.ts', 'api-tier25-candidates');
const M = await loadBundled(
  'packages/knowledge-data/src/api-tier-metadata.ts', 'api-tier-metadata-18');
const T15 = await loadBundled(
  'packages/knowledge-data/src/api-tier15-candidates.ts', 'api-tier15-candidates-18');
const T16 = await loadBundled(
  'packages/knowledge-data/src/api-tier16-candidates.ts', 'api-tier16-candidates-18');
const T17 = await loadBundled(
  'packages/knowledge-data/src/api-tier17-candidates.ts', 'api-tier17-candidates-19');
const T18 = await loadBundled(
  'packages/knowledge-data/src/api-tier18-candidates.ts', 'api-tier18-candidates-21');
const T19 = await loadBundled(
  'packages/knowledge-data/src/api-tier19-candidates.ts', 'api-tier19-candidates-21');
const T20 = await loadBundled(
  'packages/knowledge-data/src/api-tier20-candidates.ts', 'api-tier20-candidates-35');
const T21 = await loadBundled(
  'packages/knowledge-data/src/api-tier21-candidates.ts', 'api-tier21-candidates-49');
const T22 = await loadBundled(
  'packages/knowledge-data/src/api-tier22-candidates.ts', 'api-tier22-candidates-49');
const T23 = await loadBundled(
  'packages/knowledge-data/src/api-tier23-candidates.ts', 'api-tier23-candidates-49');
const { check, report } = makeChecks('API Tier 25 candidates');

check('exactly 6 Tier 25 candidates', C.TIER25_CANDIDATES.length === 6
  && C.TIER25_CANDIDATE_COUNT === C.TIER25_CANDIDATES.length);
check('unique candidate ids', new Set(C.TIER25_CANDIDATES.map((c) => c.id)).size === 6);
check('candidate ids exact', C.TIER25_CANDIDATES.map((c) => c.id).join(',') ===
  'arxiv-paper-search,orcid-record-search,chesscom-player-profile,opentdb-questions,pokeapi-pokemon-lookup,dogceo-breed-list');

// Counts derived, not asserted: relations against the metadata
// module's own derivations, with the current measured census
// pinned separately so a silent drift is caught.
const derivedKeyless = M.API_TIER_PROVIDERS.reduce((n, t) => n + t.providers.length, 0);
check('keyless count derived from tiers and unchanged by catalog',
  M.API_TIER_KEYLESS_COUNT === derivedKeyless
  && M.API_TIER_PROVIDERS.every((t, i) => t.tier === i + 1 && t.providers.length === 6)
  && !M.API_TIER_PROVIDERS.some((t) => t.tier >= 15));
check('keyed count derived from KEYED_SEAMS and unchanged by catalog',
  M.API_TIER_KEYED_COUNT === M.KEYED_SEAMS.length
  && M.KEYED_SEAMS.every((s) => s.costClass === 'FREE_KEY_REQUIRED'));
check('current census pinned: 84 keyless + 7 keyed, Tier15-23 6 each uncounted',
  derivedKeyless === 84 && M.KEYED_SEAMS.length === 7
  && T15.TIER15_CANDIDATES.length === 6 && T16.TIER16_CANDIDATES.length === 6
  && T17.TIER17_CANDIDATES.length === 6 && T18.TIER18_CANDIDATES.length === 6
  && T19.TIER19_CANDIDATES.length === 6 && T20.TIER20_CANDIDATES.length === 6
  && T21.TIER21_CANDIDATES.length === 6 && T22.TIER22_CANDIDATES.length === 6
  && T23.TIER23_CANDIDATES.length === 6);
check('candidates disjoint from keyless + keyed + Tier15-23 ids and names', (() => {
  const existingIds = new Set([
    ...M.API_TIER_PROVIDERS.flatMap((t) => t.providers.map((p) => p.id)),
    ...M.KEYED_SEAMS.map((s) => s.id),
    ...T15.TIER15_CANDIDATES.map((c) => c.id),
    ...T16.TIER16_CANDIDATES.map((c) => c.id),
    ...T17.TIER17_CANDIDATES.map((c) => c.id),
    ...T18.TIER18_CANDIDATES.map((c) => c.id),
    ...T19.TIER19_CANDIDATES.map((c) => c.id),
    ...T20.TIER20_CANDIDATES.map((c) => c.id),
    ...T21.TIER21_CANDIDATES.map((c) => c.id),
    ...T22.TIER22_CANDIDATES.map((c) => c.id),
    ...T23.TIER23_CANDIDATES.map((c) => c.id),
  ]);
  const existingNames = new Set([
    ...M.API_TIER_PROVIDERS.flatMap((t) => t.providers.map((p) => p.name)),
    ...M.KEYED_SEAMS.map((s) => s.name),
    ...T15.TIER15_CANDIDATES.map((c) => c.name),
    ...T16.TIER16_CANDIDATES.map((c) => c.name),
    ...T17.TIER17_CANDIDATES.map((c) => c.name),
    ...T18.TIER18_CANDIDATES.map((c) => c.name),
    ...T19.TIER19_CANDIDATES.map((c) => c.name),
    ...T20.TIER20_CANDIDATES.map((c) => c.name),
    ...T21.TIER21_CANDIDATES.map((c) => c.name),
    ...T22.TIER22_CANDIDATES.map((c) => c.name),
    ...T23.TIER23_CANDIDATES.map((c) => c.name),
  ]);
  return C.TIER25_CANDIDATES.every((c) => !existingIds.has(c.id) && !existingNames.has(c.name));
})());

check('every candidate NOT_CONNECTED, health UNMEASURED, no LIVE claim',
  C.TIER25_CANDIDATES.every((c) => c.status === 'NOT_CONNECTED' && c.healthState === 'UNMEASURED')
  && !JSON.stringify(C.TIER25_CANDIDATES).includes('"LIVE"'));
check('free/no-key exact: FREE_WITH_LIMITS + NONE_REQUIRED, no keyed candidate',
  C.TIER25_CANDIDATES.every((c) => c.costClass === 'FREE_WITH_LIMITS'
    && c.credentialState === 'NONE_REQUIRED'));
check('docs honestly UNVERIFIED this wave, no borrowed DOCS_VERIFIED claim',
  C.TIER25_CANDIDATES.every((c) => c.verificationState === 'UNVERIFIED'
    && c.docsCheckedAt === 'NOT_CHECKED_THIS_WAVE' && c.docsUrl.startsWith('https://')
    && c.docsNote.length > 40 && c.priorEvidence.length > 20));
check('limits UNKNOWN for every candidate, never unlimited',
  C.TIER25_CANDIDATES.every((c) => c.limitsNote.includes('UNKNOWN')
    && c.limitsNote.includes('never unlimited')));
check('endpoints https, no key material / secret / execution surface',
  C.TIER25_CANDIDATES.every((c) => c.endpoint.startsWith('https://')
    && !/api[_-]?key=|token=|secret|privateKey|seed phrase/i.test(c.endpoint)));
check('taxonomy lanes already in panel use, one per candidate',
  C.TIER25_CANDIDATES.map((c) => c.discoveryLane).join(',') ===
    'SCHOLARLY,SCHOLARLY,SPORTS,CULTURE,CULTURE,ENVIRONMENT'
  && (() => {
    const lanesInUse = new Set([
      ...M.API_TIER_PROVIDERS.flatMap((t) =>
        t.providers.map((p) => p.discoveryLane).filter(Boolean)),
      ...T15.TIER15_CANDIDATES.map((c) => c.discoveryLane),
      ...T16.TIER16_CANDIDATES.map((c) => c.discoveryLane),
      ...T17.TIER17_CANDIDATES.map((c) => c.discoveryLane),
      ...T18.TIER18_CANDIDATES.map((c) => c.discoveryLane),
      ...T19.TIER19_CANDIDATES.map((c) => c.discoveryLane),
    ...T20.TIER20_CANDIDATES.map((c) => c.discoveryLane),
    ...T21.TIER21_CANDIDATES.map((c) => c.discoveryLane),
      ...T22.TIER22_CANDIDATES.map((c) => c.discoveryLane),
      ...T23.TIER23_CANDIDATES.map((c) => c.discoveryLane),
    ]);
    return C.TIER25_CANDIDATES.every((c) => lanesInUse.has(c.discoveryLane));
  })());
check('next step recorded (probe + KEY STORED != CONNECTED before any LIVE)',
  C.TIER25_CANDIDATES.every((c) => c.nextStep.includes('NOT_CONNECTED')
    && c.nextStep.includes('429') && c.nextStep.includes('KEY STORED')));
check('no DeepSeek anywhere in catalog',
  !/deepseek/i.test(JSON.stringify(C.TIER25_CANDIDATES)));

const catalogSrc = readFileSync(
  'packages/knowledge-data/src/api-tier25-candidates.ts', 'utf8');
check('catalog header pins separation + derived counts + UNMEASURED',
  catalogSrc.includes('NOT in') && catalogSrc.includes('API_TIER_PROVIDERS')
  && catalogSrc.includes('NOT_CONNECTED') && catalogSrc.includes('DERIVED')
  && catalogSrc.includes('UNMEASURED') && catalogSrc.includes('KEY STORED'));
check('metadata registry untouched by catalog (no tier25 import)',
  !readFileSync('packages/knowledge-data/src/api-tier-metadata.ts', 'utf8')
    .includes('tier25'));
check('panel does not mount candidates (fetch-on-demand surface unchanged)',
  !readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8').includes('TIER25')
  && !readFileSync('mobile/src/components/ApiTierPanel.tsx', 'utf8').includes('TIER25'));
check('package export registered for shared web+mobile home',
  readFileSync('packages/knowledge-data/package.json', 'utf8')
    .includes('"./api-tier25-candidates": "./src/api-tier25-candidates.ts"'));
check('privacy risks recorded, not hidden (ORCID personal fields, Chess.com explicit username, Wave42 Tier24 assumption)',
  C.TIER25_CANDIDATES.find((c) => c.id === 'orcid-record-search')
    .docsNote.includes('never identity proof')
  && C.TIER25_CANDIDATES.find((c) => c.id === 'chesscom-player-profile')
    .docsNote.includes('explicitly supplied username')
  && readFileSync('packages/knowledge-data/src/api-tier25-candidates.ts', 'utf8')
    .includes('Wave42'));
check('no unbounded catalogue endpoint (no /all, no select *)',
  C.TIER25_CANDIDATES.every((c) => !c.endpoint.includes('/all')
    && !/select\+\*/i.test(c.endpoint)));

report();
