// Live-data honesty prep (lane data-live): freshness/provenance/
// stale classification + go-live sequence. Pure fixtures, NO
// network, NO keys. NO_DATA != 0, UNMEASURED != 0, UNKNOWN != 0,
// NOT_CONNECTED / NOT_CONFIGURED never conflated, and nothing
// may claim LIVE past TTL or without ordered go-live evidence.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';
const { check, report } = makeChecks('Live-data honesty');
installLocalStorageShim();
const bundle = (entry) => import(`data:text/javascript;base64,${Buffer.from(
  execFileSync(ESBUILD, [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node'], { encoding: 'utf8' }),
).toString('base64')}`);
const h = await bundle('src/live-data-honesty.ts');
const {
  classifyFreshness, formatHonestNumber, formatHonestUsd,
  provenanceProblems, staleCensus, LIVE_SURFACES,
  GO_LIVE_CHECKLIST, evaluateGoLive, liveDataHonestyProblems,
} = h;

const NOW = 1_700_000_000_000;
const TTL = 300_000;

// Freshness states, each distinct.
check('fresh LIVE inside TTL may claim live',
  classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW - 1000, ttlMs: TTL, now: NOW }).state === 'LIVE'
  && classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW - 1000, ttlMs: TTL, now: NOW }).mayClaimLive);
check('CACHED inside TTL is not LIVE',
  classifyFreshness({ obsStatus: 'CACHED', fetchedAt: NOW - 1000, ttlMs: TTL, now: NOW }).state === 'CACHED'
  && !classifyFreshness({ obsStatus: 'CACHED', fetchedAt: NOW - 1000, ttlMs: TTL, now: NOW }).mayClaimLive);
check('LIVE stamp past TTL downgrades to STALE (never relabelled current)',
  classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW - TTL, ttlMs: TTL, now: NOW }).state === 'STALE'
  && classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW - TTL - 1, ttlMs: TTL, now: NOW }).state === 'STALE');
check('governor STALE inside TTL stays STALE',
  classifyFreshness({ obsStatus: 'STALE', fetchedAt: NOW - 1000, ttlMs: TTL, now: NOW }).state === 'STALE');
check('NO_DATA distinct from zero/unmeasured',
  classifyFreshness({ obsStatus: 'NO_DATA', fetchedAt: null, ttlMs: TTL, now: NOW }).state === 'NO_DATA');
check('NOT_CONNECTED outranks a catalogue value',
  classifyFreshness({ connected: false, obsStatus: 'LIVE', fetchedAt: NOW, ttlMs: TTL, now: NOW, hasValue: true }).state === 'NOT_CONNECTED');
check('NOT_CONFIGURED distinct from NO_DATA',
  classifyFreshness({ notConfigured: true, now: NOW }).state === 'NOT_CONFIGURED');
check('unrun check is UNMEASURED, not NO_DATA/0',
  classifyFreshness({ measured: false, now: NOW }).state === 'UNMEASURED'
  && classifyFreshness({ now: NOW }).state === 'UNMEASURED');
check('missing fetch time / TTL / clock skew is UNKNOWN freshness',
  classifyFreshness({ obsStatus: 'LIVE', fetchedAt: null, ttlMs: TTL, now: NOW }).state === 'UNKNOWN'
  && classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW - 1, ttlMs: null, now: NOW }).state === 'UNKNOWN'
  && classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW + 60_000, ttlMs: TTL, now: NOW }).state === 'UNKNOWN');

// NO_DATA != 0 rendering.
check('absent value renders label, measured zero renders 0',
  formatHonestNumber(null) === 'NO_DATA' && formatHonestNumber(undefined) === 'NO_DATA'
  && formatHonestNumber(NaN) === 'NO_DATA' && formatHonestNumber(0) === '0'
  && formatHonestUsd(null) === 'NO_DATA' && formatHonestUsd(0) === '$0.00'
  && formatHonestUsd(null, 'NOT_CONNECTED') === 'NOT_CONNECTED');

// Provenance completeness.
check('complete LIVE provenance is clean',
  provenanceProblems({ value: 1, status: 'LIVE', source: 'CoinGecko', fetchedAt: NOW, chain: ['CoinGecko'], note: 'n' }).length === 0);
check('LIVE without source/time/chain/note is flagged',
  provenanceProblems({ value: 1, status: 'LIVE', source: null, fetchedAt: null, chain: [], note: '' }).length >= 4);
check('NO_DATA must carry no value/source/time; clean NO_DATA passes',
  provenanceProblems({ value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain: ['X'], note: 'failed' }).length === 0
  && provenanceProblems({ value: 0, status: 'NO_DATA', source: 'X', fetchedAt: NOW, chain: ['X'], note: 'n' }).length === 3);

// Stale census: three states never merged.
check('unrun census is UNMEASURED with null counts (not 0 stale)',
  (() => { const c = staleCensus(null, false); return c.state === 'UNMEASURED' && c.staleCount === null && c.label.includes('UNMEASURED'); })());
check('measured census may honestly read 0 stale; unknown counted apart',
  (() => {
    const c = staleCensus([
      classifyFreshness({ obsStatus: 'LIVE', fetchedAt: NOW, ttlMs: TTL, now: NOW }),
      classifyFreshness({ obsStatus: 'LIVE', fetchedAt: null, ttlMs: TTL, now: NOW }),
    ], true);
    return c.state === 'MEASURED' && c.staleCount === 0 && c.unknownFreshnessCount === 1 && c.total === 2;
  })());

// Surface registry: price/DEX/API covered, execution disabled,
// APY NOT_CONNECTED, key names only.
check('registry covers price + dex + api families',
  ['price', 'dex', 'api'].every((f) => LIVE_SURFACES.some((s) => s.family === f)));
check('all surfaces execution DISABLED; APY NOT_CONNECTED chainless',
  LIVE_SURFACES.every((s) => s.execution === 'DISABLED')
  && LIVE_SURFACES.find((s) => s.id === 'dex.earnings-apy').preGoLiveLabel === 'NOT_CONNECTED');
check('keyed surfaces name exact env vars (names only)',
  LIVE_SURFACES.find((s) => s.id === 'price.coingecko').keyEnvName === 'MTI6_COINGECKO_API_KEY'
  && LIVE_SURFACES.find((s) => s.id === 'price.cmc').keyEnvName === 'MTI6_CMC_API_KEY'
  && LIVE_SURFACES.find((s) => s.id === 'api.nasa-firms').keyEnvName === 'MTI6_NASA_FIRMS_MAP_KEY');
check('model validation clean', liveDataHonestyProblems().length === 0);

// Go-live sequence: keys -> proxy test -> preview verify -> live label.
check('checklist order is keys, proxy, preview, live label',
  GO_LIVE_CHECKLIST.map((s) => s.id).join(',') === 'key-placed,proxy-test,preview-verify,live-label');
check('no evidence: next is key-placed, label NOT_CONFIGURED, no live claim',
  (() => { const v = evaluateGoLive({}); return v.nextStep === 'key-placed' && v.label === 'NOT_CONFIGURED' && !v.mayLabelLive; })());
check('KEY_STORED alone is not CONNECTED/live',
  (() => { const v = evaluateGoLive({ keyPlaced: true }); return v.completedSteps === 1 && v.nextStep === 'proxy-test' && !v.mayLabelLive; })());
check('out-of-order evidence promotes nothing',
  (() => {
    const v = evaluateGoLive({ previewVerified: true, ownerLiveCall: true });
    return v.completedSteps === 0 && !v.mayLabelLive && v.reason.includes('Out-of-order');
  })());
check('full ordered evidence allows LIVE label',
  (() => {
    const v = evaluateGoLive({ keyPlaced: true, proxyTestPassed: true, previewVerified: true, ownerLiveCall: true });
    return v.mayLabelLive && v.label === 'LIVE' && v.nextStep === null;
  })());
check('missing owner call keeps label UNMEASURED (preview step)',
  (() => {
    const v = evaluateGoLive({ keyPlaced: true, proxyTestPassed: true });
    return v.nextStep === 'preview-verify' && v.label === 'UNMEASURED' && !v.mayLabelLive;
  })());

// No live calls / keys in the module itself.
const src = readFileSync(path.join(WORKTREE, 'src/live-data-honesty.ts'), 'utf8');
check('module makes no network/env access and holds no key value',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src));

finish(report);
