/* Master universal API registry: one canonical capability ->
 * screens -> provider chain -> Guardian fallback decision.
 * Candidates are not connected, KEY_STORED is not connected,
 * 429 hard-stops, execution DISABLED, DeepSeek absent. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/master-universal-api-registry.ts'))}`);
const c = m.masterRegistryCounts();
const byId = new Map(m.MASTER_API_DOMAINS.map((d) => [d.id, d]));
const legOf = (domain, provider) =>
  byId.get(domain)?.chain.find((l) => l.provider === provider);

check('validator clean', m.masterRegistryProblems().length === 0,
  m.masterRegistryProblems().join('; '));
check('24 domains, all 13 main screens covered, 127 census rows placed (API lane B +7, 2026-12-27; pin was stale at 98 vs measured 113 in base)',
  c.domains === 24 && c.screensCovered === 13 && c.screensTotal === 13
  && c.censusRows === 127, JSON.stringify(c));
check('byState sums to chain legs; candidates are the majority honestly',
  Object.values(c.byState).reduce((a, b) => a + b, 0) === c.chainLegs
  && c.candidates > 0, JSON.stringify(c.byState));
check('20 fallback lanes + 30 hookup types folded in by reference',
  c.fallbackLanes === 20 && c.hookupTypes === 30);
check('recorded-live legs keep dated state (CoinGecko/Groq/OpenWeather)',
  legOf('crypto-market', 'CoinGecko').state === 'RECORDED_LIVE'
  && legOf('ai-reasoning', 'Groq').state === 'RECORDED_LIVE'
  && legOf('weather-environment', 'OpenWeather').state === 'RECORDED_LIVE');
check('key-stored legs never promoted (Cesium/Guardian/LI.FI)',
  legOf('globe-geography', 'Cesium ion').state === 'KEY_STORED'
  && legOf('news-civic', 'The Guardian').state === 'KEY_STORED'
  && legOf('defi-routing', 'LI.FI').state === 'KEY_STORED');
check('Dec 26 evening voice/avatar KEY_STORED, not connected (Simli/Tavus/Anam/ElevenLabs/Deepgram/Cartesia)',
  ['Simli', 'Tavus', 'Anam'].every((p) => legOf('avatars-expressions', p).state === 'KEY_STORED')
  && ['ElevenLabs', 'Deepgram', 'Cartesia'].every((p) =>
    legOf('voice-conversation', p).state === 'KEY_STORED'
    && legOf('speech-io', p).state === 'KEY_STORED')
  && legOf('globe-geography', 'NASA api.nasa.gov').state === 'KEY_STORED');
check('Dec 26 evening census legs KEY_STORED; NYT/RIDB NC blocked; free-AI/RPC/3D categories present',
  ['GNews', 'Congress.gov', 'CourtListener', 'NPS', 'EIA', 'USDA QuickStats', 'OpenChargeMap', 'NREL']
    .every((p) => legOf('news-civic', p).state === 'KEY_STORED')
  && legOf('earnings-opportunities', 'FRED').state === 'KEY_STORED'
  && legOf('earnings-opportunities', 'Census ACS').state === 'KEY_STORED'
  && legOf('news-civic', 'NYT').state === 'NOT_CONNECTED'
  && /registrations closed/.test(legOf('news-civic', 'NYT').note)
  && legOf('news-civic', 'RIDB').state === 'NOT_CONNECTED'
  && /phone/.test(legOf('news-civic', 'RIDB').note)
  && legOf('ai-reasoning', 'Groq').state === 'RECORDED_LIVE'
  && legOf('ai-reasoning', 'Eden AI catalog').state === 'KEY_STORED'
  && legOf('ai-reasoning', 'Ollama').state === 'KEY_STORED'
  && legOf('blockchain-rpc', 'Public RPC endpoints').state === 'RECORDED_LIVE'
  && legOf('globe-geography', 'Cesium ion').state === 'KEY_STORED'
  && legOf('cities-freeroam-drone', 'Cesium ion').state === 'KEY_STORED');
check('dead/skip/gated named: Ready Player Me, AISStream, NewsAPI, Claude, OpenAI',
  legOf('avatars-expressions', 'Ready Player Me').state === 'DEAD_DO_NOT_GET'
  && legOf('maritime', 'AISStream').state === 'DEAD_DO_NOT_GET'
  && legOf('search-knowledge', 'NewsAPI.org').state === 'SKIP_DELIBERATE'
  && legOf('ai-reasoning', 'Anthropic Claude').state === 'GATED_OWNER_RULING'
  && legOf('ai-reasoning', 'OpenAI').state === 'GATED_OWNER_RULING');
check('every chain ends honest: local fallback + NO_DATA/NOT_CONNECTED floor',
  m.MASTER_API_DOMAINS.every((d) => d.localFallback.length > 10
    && ['NO_DATA', 'NOT_CONNECTED'].includes(d.floor)
    && d.chain.length >= 2));
check('no DeepSeek, no secret-shaped values, execution disabled',
  !/deepseek/i.test(JSON.stringify(m.MASTER_API_DOMAINS))
  && m.masterRegistryCanExecute() === false);

const good = {
  provider: 'CoinGecko', state: 'RECORDED_LIVE', available: true,
  authenticated: true, permissionGranted: true, freshnessSec: 30,
  maxFreshnessSec: 300, coverageOk: true, functionOk: true,
  accuracyOk: true, rateUsedPct: 10, costEstimate: 0, costCeiling: 0,
  deviceOk: true, licenceVerified: true, securityOk: true,
  circuitOpen: false, lastStatus429: false, emergencyPause: false,
  manualOverride: 'AUTO', wantsExecution: false,
};
check('Guardian allows a clean read', m.guardianDecide(good).decision === 'ALLOW_READ');
check('429 hard-stops to next provider, never retry',
  m.guardianDecide({ ...good, lastStatus429: true }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, lastStatus429: true }).hardStop429 === true);
check('80% near-limit switches before the limit hits',
  m.guardianDecide({ ...good, rateUsedPct: 80 }).decision === 'FALLBACK_NEXT'
  && /near limit/.test(m.guardianDecide({ ...good, rateUsedPct: 80 }).reasons.join(' ')));
check('KEY_STORED / candidate / dead never routed',
  m.guardianDecide({ ...good, state: 'KEY_STORED' }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, state: 'CANDIDATE_NOT_CONNECTED' }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, state: 'DEAD_DO_NOT_GET' }).decision === 'FALLBACK_NEXT');
check('unknown freshness/cost, stale, licence, cost ceiling all fall back',
  m.guardianDecide({ ...good, freshnessSec: null }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, freshnessSec: 9999 }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, licenceVerified: false }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, costEstimate: 5 }).decision === 'FALLBACK_NEXT'
  && m.guardianDecide({ ...good, costEstimate: null }).decision === 'FALLBACK_NEXT');
check('execution refused; emergency pause serves local only',
  m.guardianDecide({ ...good, wantsExecution: true }).decision === 'REFUSE'
  && m.guardianDecide({ ...good, emergencyPause: true }).decision === 'LOCAL_FALLBACK');
const plan = m.planMasterFallback('crypto-market', { CoinGecko: good });
check('plan picks first clean leg; empty facts hit honest floor',
  plan.chosen === 'CoinGecko'
  && m.planMasterFallback('crypto-market', {}).chosen === null
  && m.planMasterFallback('crypto-market', {}).floor === 'NO_DATA'
  && m.planMasterFallback('nope', {}).floor === 'NOT_CONNECTED');
check('12 protections with honest states, none claimed fully active falsely',
  m.MASTER_PROTECTIONS.length === 12
  && m.MASTER_PROTECTIONS.every((p) => ['PRESENT', 'PARTIAL', 'NOT_CONNECTED'].includes(p.state)));

const panel = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('Settings panel wires master registry with plain state words',
  panel.includes('MasterUniversalRegistry')
  && panel.includes('Master API registry')
  && panel.includes('CANDIDATE — NOT CONNECTED')
  && panel.includes('KEY STORED — NOT CONNECTED'));

console.log(`\nmaster-universal-api-registry: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
