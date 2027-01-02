// API live-prep seams (lane api-live2, base 3206abf): every
// OUTSIDE-SOURCES inventory source has an honest NOT_CONNECTED
// seam with the exact Netlify env NAME (or a clearly-proposed
// name code does not read yet). No network, no keys, no values.
// KEY_STORED != CONNECTED; execution DISABLED everywhere.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';
const { check, report } = makeChecks('API live-prep seams');
installLocalStorageShim();
const bundle = (entry) => import(`data:text/javascript;base64,${Buffer.from(
  execFileSync(ESBUILD, [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node'], { encoding: 'utf8' }),
).toString('base64')}`);
const m = await bundle('src/api-live-prep-seams.ts');
const {
  API_LIVE_PREP_SEAMS, OWNER_FIRST_ENV_NAMES, seamByEnvName,
  ownerQueue, summarizeApiLivePrep, seamReadiness, validateApiLivePrepSeams,
} = m;

const summary = summarizeApiLivePrep();
check('registry validates clean (incl. read-site cross-check)',
  validateApiLivePrepSeams().length === 0,
  validateApiLivePrepSeams().join('; '));
check('every seam NOT_CONNECTED + execution DISABLED',
  API_LIVE_PREP_SEAMS.every((s) => s.seamState === 'NOT_CONNECTED' && s.execution === 'DISABLED')
  && summary.seamState === 'NOT_CONNECTED' && summary.execution === 'DISABLED');
check('group census: 13 owner-pending, 41 stored, 4 keyless, 12 registry, 15 proposed, 1 no-seam-yet = 86 (recount 2027-01-02, +Cesium +26 gateway seams)',
  summary.total === 86
  && summary.byGroup['owner-key-pending'] === 13
  && summary.byGroup['stored-recorded'] === 41
  && summary.byGroup['keyless-recorded'] === 4
  && summary.byGroup['registry-candidate'] === 12
  && summary.byGroup['proposed-candidate'] === 15
  && summary.byGroup['no-seam-yet'] === 1,
  JSON.stringify(summary));

// Daniel's five, exact names, exact order, wired read sites.
check('owner-first five exact Netlify names in order',
  OWNER_FIRST_ENV_NAMES.join(',') ===
  'MTI6_COINGECKO_API_KEY,MTI6_CMC_API_KEY,MTI6_NASA_FIRMS_MAP_KEY,VITE_MTI6_REOWN_PROJECT_ID,MTI6_LOCATIONIQ_KEY');
check('owner-first five EXACT_READ_BY_CODE, all stored-recorded (NASA placed 2026-12-16)',
  OWNER_FIRST_ENV_NAMES.every((n) => seamByEnvName(n)?.envNameState === 'EXACT_READ_BY_CODE'
    && seamByEnvName(n).group === 'stored-recorded' && seamByEnvName(n).ownerStep === null)
  && ['VITE_MTI6_REOWN_PROJECT_ID']
    .every((n) => seamByEnvName(n).recordedState.includes('KEY_STORED')));
check('CoinGecko legacy alias is recorded, never a placement target',
  seamByEnvName('COINGECKO_API_KEY') === null
  && seamByEnvName('MTI6_COINGECKO_API_KEY').recordedState.includes('falls back to COINGECKO_API_KEY')
  && seamByEnvName('MTI6_COINGECKO_API_KEY').recordedState.includes('no Daniel copy step'));
check('CMC exact code name, not older doc name',
  seamByEnvName('MTI6_COINMARKETCAP_API_KEY') === null
  && seamByEnvName('MTI6_CMC_API_KEY').provider === 'CoinMarketCap');
check('LocationIQ revoked tokens never reused; Reown is public ID only',
  seamByEnvName('MTI6_LOCATIONIQ_KEY').recordedState.includes('validity UNVERIFIED')
  && seamByEnvName('VITE_MTI6_REOWN_PROJECT_ID').surface === 'client-public-id');
check('remaining wired pending: Relay quote-only, OpenAQ; LI.FI/Helius stored-recorded',
  seamByEnvName('MTI6_RELAY_API_KEY').quoteOnly
  && seamByEnvName('MTI6_RELAY_API_KEY').group === 'owner-key-pending'
  && seamByEnvName('MTI6_OPENAQ_API_KEY').group === 'owner-key-pending'
  && seamByEnvName('MTI6_LIFI_API_KEY').group === 'stored-recorded'
  && seamByEnvName('MTI6_HELIUS_API_KEY').group === 'stored-recorded'
  && seamByEnvName('MTI6_ALPHA_VANTAGE_API_KEY').envName === 'MTI6_ALPHA_VANTAGE_API_KEY'
  && seamByEnvName('MTI6_CESIUM_ION_TOKEN').group === 'stored-recorded');

// Stored != connected; Anthropic lapse ruling preserved.
check('stored-recorded seams keep NOT_CONNECTED label (KEY_STORED ceiling)',
  API_LIVE_PREP_SEAMS.filter((s) => s.group === 'stored-recorded')
    .every((s) => s.preGoLiveLabel === 'NOT_CONNECTED'));
check('Anthropic lapse 2026-12-18, no replacement; DeepSeek absent',
  seamByEnvName('ANTHROPIC_API_KEY').recordedState.includes('lapse 2026-12-18')
  && !API_LIVE_PREP_SEAMS.some((s) => /deepseek/i.test(s.id + s.provider + (s.envName ?? ''))));

// Candidates: exact-recorded vs proposed-not-read never conflated.
check('registry candidates use exact recorded names, no read-site claim',
  ['MTI6_CENSUS_API_KEY', 'MTI6_BRAVE_API_KEY', 'MTI6_OPENSEA_API_KEY',
   'MTI6_YOUTUBE_API_KEY', 'MTI6_JUPITER_API_KEY'].every(
    (n) => seamByEnvName(n)?.envNameState === 'EXACT_RECORDED'));
check('proposed + no-seam-yet names are PROPOSED_NOT_READ, owner told not to place yet',
  API_LIVE_PREP_SEAMS
    .filter((s) => s.group === 'proposed-candidate' || s.group === 'no-seam-yet')
    .every((s) => s.envNameState === 'PROPOSED_NOT_READ'
      && s.ownerStep.includes('Do NOT place a key yet')));
check('former no-seam-yet seven now exact groups; only NewsAPI remains no-seam-yet',
  ['MTI6_OPENWEATHER_API_KEY', 'MTI6_GROQ_API_KEY', 'MTI6_FINNHUB_API_KEY']
    .every((n) => seamByEnvName(n)?.group === 'stored-recorded')
  && ['MTI6_SERPAPI_API_KEY', 'MTI6_DEXPAPRIKA_API_KEY']
    .every((n) => seamByEnvName(n)?.group === 'owner-key-pending')
  && seamByEnvName('MTI6_ALPHAVANTAGE_API_KEY')?.group === 'stored-recorded'
  && seamByEnvName('MTI6_NEWSAPI_API_KEY')?.group === 'no-seam-yet');
check('gateway queue aliases resolve to canonical seam, never a second account',
  ['MTI6_OPENWEATHER_KEY', 'MTI6_SERPAPI_KEY', 'MTI6_DEXPAPRIKA_KEY',
   'MTI6_ALPHAVANTAGE_KEY', 'MTI6_FINNHUB_KEY', 'MTI6_OPENAQ_KEY'].every(
    (n) => seamByEnvName(n)?.aliasEnvNames?.includes(n)
      && seamByEnvName(n).envName.endsWith('_API_KEY')));
check('keyless four have no env name and no owner key step',
  API_LIVE_PREP_SEAMS.filter((s) => s.group === 'keyless-recorded')
    .every((s) => s.envName === null && s.ownerStep === null && s.costClass === 'FREE_KEYLESS'));
check('no VITE_ secret: VITE_ seams are public IDs only',
  API_LIVE_PREP_SEAMS.filter((s) => s.envName?.startsWith('VITE_'))
    .every((s) => s.surface === 'client-public-id')
  && API_LIVE_PREP_SEAMS.filter((s) => s.surface === 'client-public-id').length === 2);

// Owner queue + readiness gate.
const queue = ownerQueue();
check('owner queue: Daniel five first, then wired pending, then confirmations; no candidates',
  queue.slice(0, 5).map((s) => s.envName).join(',') === OWNER_FIRST_ENV_NAMES.join(',')
  && queue.every((s) => s.group === 'owner-key-pending' || s.group === 'stored-recorded')
  && queue.length === 5 + 13,
  queue.map((s) => s.id).join(','));
check('readiness with no evidence promotes nothing',
  (() => { const v = seamReadiness('coingecko'); return !v.mayLabelLive && v.nextStep === 'key-placed'; })());
check('key placed alone is not CONNECTED/live',
  (() => { const v = seamReadiness('coinmarketcap', { keyPlaced: true });
    return v.completedSteps === 1 && !v.mayLabelLive; })());
check('unknown seam stays NOT_CONNECTED',
  (() => { const v = seamReadiness('nope', { keyPlaced: true, proxyTestPassed: true, previewVerified: true, ownerLiveCall: true });
    return !v.known && !v.mayLabelLive && v.label === 'NOT_CONNECTED'; })());

// Mutation probes: validator must catch softening.
const clone = () => API_LIVE_PREP_SEAMS.map((s) => ({ ...s }));
check('validator catches CONNECTED softening + execution flip',
  validateApiLivePrepSeams(clone().map((s, i) => i === 0 ? { ...s, seamState: 'CONNECTED' } : s)).length > 0
  && validateApiLivePrepSeams(clone().map((s, i) => i === 0 ? { ...s, execution: 'ENABLED' } : s)).length > 0);
check('validator catches duplicate name, DeepSeek, value field, VITE_ secret',
  validateApiLivePrepSeams([...clone(), { ...clone()[0], id: 'dupe' }]).length > 0
  && validateApiLivePrepSeams(clone().map((s, i) => i === 0 ? { ...s, provider: 'DeepSeek' } : s)).length > 0
  && validateApiLivePrepSeams(clone().map((s, i) => i === 0 ? { ...s, value: 'x' } : s)).length > 0
  && validateApiLivePrepSeams(clone().map((s) => s.id === 'coingecko'
    ? { ...s, envName: 'VITE_MTI6_COINGECKO_API_KEY' } : s)).length > 0);

// Module itself: no network, no env read, no key value.
const src = readFileSync(path.join(WORKTREE, 'src/api-live-prep-seams.ts'), 'utf8');
const proxy = readFileSync(path.join(WORKTREE, 'netlify/functions/mti6-proxy.mjs'), 'utf8');
check('proxy server-only CoinGecko fallback MTI6_ then legacy name',
  proxy.includes('coingecko: pick(env.MTI6_COINGECKO_API_KEY) || pick(env.COINGECKO_API_KEY)'));
check('module makes no network/env access and holds no key value',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src));

finish(report);
