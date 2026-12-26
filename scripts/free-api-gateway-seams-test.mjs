/* Free API gateway seams: catalog only, no network/keys/money.
 * Keys NOT yet: all NOT_CONNECTED, quote/read only, execution
 * DISABLED, duplicate accounts separate. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

/* Bundle with esbuild when available (local, then the sibling
 * integration worktree); otherwise import the .ts directly
 * (Node >= 22 type stripping). Writes only to a temp dir. */
async function loadModule() {
  const entry = path.join(WORKTREE, 'src/free-api-gateway-seams.ts');
  const esbuild = [
    path.join(WORKTREE, 'node_modules/.bin/esbuild'),
    path.join(WORKTREE, '../integration-live-prep/node_modules/.bin/esbuild'),
  ].find((p) => existsSync(p));
  if (!esbuild) return import(pathToFileURL(entry).href);
  const out = path.join(mkdtempSync(path.join(tmpdir(), 'free-api-gateway-')), 'seams.mjs');
  execFileSync(esbuild, [entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`]);
  return import(pathToFileURL(out).href);
}

const M = await loadModule();
const seams = M.FREE_API_GATEWAY_SEAMS;
const byProvider = Object.fromEntries(seams.map((s) => [s.provider, s]));

check('8 gateway seams derived', seams.length === 8 && M.FREE_API_GATEWAY_COUNT === 8);
check('exact provider set Groq/OpenWeather/DexPaprika/AlphaVantage/Finnhub/SerpApi/LI.FI/OpenAQ',
  ['Groq', 'OpenWeather', 'DexPaprika', 'Alpha Vantage', 'Finnhub', 'SerpApi', 'LI.FI', 'OpenAQ']
    .every((p) => byProvider[p]));
check('honest dated states: 4 LIVE_VERIFIED (Alpha Dec 26), rest not promoted, DISABLED',
  seams.filter((s) => s.state === 'LIVE_VERIFIED').length === 4
  && byProvider['Alpha Vantage'].measuredDate === '2026-12-26'
  && seams.every((s) => s.execution === 'DISABLED'
    && (s.state !== 'LIVE_VERIFIED'
      || (s.healthState === 'MEASURED_OK' && s.verificationState === 'VERIFIED'
        && ['2026-12-18', '2026-12-26'].includes(s.measuredDate)))));
check('key states Dec 26: 7 KEY_STORED + SerpApi KEY_NOT_YET (phone)',
  seams.filter((s) => s.keyState === 'KEY_STORED').length === 7
  && byProvider.SerpApi.keyState === 'KEY_NOT_YET');
check('canonical MTI6_<PROVIDER>_API_KEY env names, unique',
  seams.every((s) => /^MTI6_[A-Z0-9_]+_API_KEY$/.test(s.envName))
  && new Set(seams.map((s) => s.envName)).size === 8
  && byProvider.Groq.envName === 'MTI6_GROQ_API_KEY'
  && byProvider.OpenWeather.envName === 'MTI6_OPENWEATHER_API_KEY'
  && byProvider.DexPaprika.envName === 'MTI6_DEXPAPRIKA_API_KEY'
  && byProvider['Alpha Vantage'].envName === 'MTI6_ALPHAVANTAGE_API_KEY'
  && byProvider.Finnhub.envName === 'MTI6_FINNHUB_API_KEY'
  && byProvider.SerpApi.envName === 'MTI6_SERPAPI_API_KEY'
  && byProvider['LI.FI'].envName === 'MTI6_LIFI_API_KEY'
  && byProvider.OpenAQ.envName === 'MTI6_OPENAQ_API_KEY');
check('queue aliases recorded for reconciliation, none collides with canonical',
  byProvider.OpenWeather.queueAliasEnvName === 'MTI6_OPENWEATHER_KEY'
  && byProvider.Groq.queueAliasEnvName === null
  && seams.every((s) => s.queueAliasEnvName !== s.envName));
check('quote/read only, execution never enabled, unconnected read is NO_DATA',
  seams.every((s) => ['QUOTE_ONLY', 'READ_ONLY'].includes(s.accessMode)
    && M.canExecuteGatewaySeam(s) === false
    && (s.state === 'LIVE_VERIFIED' || M.gatewayReadState(s) === 'NO_DATA')));
check('DEX/routing/markets seams are QUOTE_ONLY',
  ['DexPaprika', 'Alpha Vantage', 'Finnhub', 'LI.FI']
    .every((p) => byProvider[p].accessMode === 'QUOTE_ONLY'));
check('every seam has capability/free limit/licence/fallback ending NO_DATA',
  seams.every((s) => s.capability && s.freeLimit && s.licence
    && s.fallback.length >= 1 && s.fallback[s.fallback.length - 1] === 'NO_DATA'));
check('free limits recorded (Groq 30/min, AlphaVantage 25/day, SerpApi 250/mo)',
  /30 req\/min/.test(byProvider.Groq.freeLimit)
  && /25 requests\/day/.test(byProvider['Alpha Vantage'].freeLimit)
  && /250 searches\/month/.test(byProvider.SerpApi.freeLimit)
  && /60 calls\/min/.test(byProvider.OpenWeather.freeLimit)
  && /60\/min, 2000\/hour/.test(byProvider.OpenAQ.freeLimit));
check('licence guards recorded (ODbL, non-commercial, personal, no One Call)',
  /ODbL/.test(byProvider.OpenWeather.licence)
  && /One Call/.test(byProvider.OpenWeather.freeLimit)
  && /non-commercial/i.test(byProvider.DexPaprika.licence)
  && /Personal/.test(byProvider.Finnhub.licence)
  && /never auto-upgrade/.test(byProvider.SerpApi.licence));
check('Groq STAR routing not authorized by seam alone',
  /STAR routing needs separate authorization/.test(byProvider.Groq.capability));
check('LI.FI quote drops transactionRequest, never execute/bridge',
  /drop any transactionRequest/.test(byProvider['LI.FI'].capability)
  && /never execute/.test(byProvider['LI.FI'].licence));
check('validator clean', M.freeApiGatewayProblems().length === 0);
check('validator catches duplicate env / connected state / bad fallback', (() => {
  const bad = seams.map((s) => ({ ...s, fallback: [...s.fallback] }));
  bad[1].envName = bad[0].envName;
  bad[2].state = 'CONNECTED';
  bad[3].fallback = ['Finnhub'];
  return M.freeApiGatewayProblems(bad).length >= 3;
})());
check('lookup by id, unknown id is null',
  M.gatewaySeamById('gateway.groq')?.provider === 'Groq'
  && M.gatewaySeamById('gateway.nope') === null);
check('duplicate account = separate seam id + suffixed env, still NOT_CONNECTED', (() => {
  const dup = M.duplicateAccountSeam(byProvider.Groq, 'Danieljrich169@gmail.com', 'RICH169');
  return dup.id === 'gateway.groq.rich169'
    && dup.envName === 'MTI6_GROQ_API_KEY_RICH169'
    && dup.envName !== byProvider.Groq.envName
    && dup.accountEmail === 'Danieljrich169@gmail.com'
    && dup.state === 'NOT_CONNECTED' && dup.keyState === 'KEY_NOT_YET'
    && dup.execution === 'DISABLED'
    && M.freeApiGatewayProblems([byProvider.Groq, dup]).length === 0;
})());
check('primary account scope is jaybeee709 for all 8',
  seams.every((s) => s.accountEmail === 'jaybeee709@gmail.com'));
check('excluded provider absent from catalog',
  !seams.some((s) => /deepseek/i.test(s.id + s.provider + s.gatewayMethod)));
const src = readFileSync(path.join(WORKTREE, 'src/free-api-gateway-seams.ts'), 'utf8');
check('no network/env read/key value in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/(\bsk-[A-Za-z0-9]{8,})/.test(src));

console.log(`\nFree API gateway seams: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
