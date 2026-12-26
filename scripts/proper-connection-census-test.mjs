/* Proper-connection census: every matrix row put together
 * provider -> transports -> one key home -> gateway -> guard ->
 * probe -> fallback -> next step. Honest verdicts only:
 * KEY_STORED is not connected, recorded-live needs recheck,
 * blocked/gated stays blocked, execution DISABLED. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/proper-connection-census.ts'))}`);
const rows = m.PROPER_CONNECTION_CENSUS;
const counts = m.properConnectionCounts();
const byId = new Map(rows.map((r) => [r.id, r]));

check('validator clean', m.properConnectionProblems().length === 0,
  m.properConnectionProblems().join('; '));
check('92 rows; verdicts sum to total',
  counts.total === 92
  && Object.values(counts.byVerdict).reduce((a, b) => a + b, 0) === 92,
  JSON.stringify(counts.byVerdict));
check('statuses: 19 recorded / 8 key-stored / 14 wired-untested / 10 local / 41 not-connected',
  counts.byStatus.RECORDED_LIVE === 19 && counts.byStatus.KEY_STORED === 8
  && counts.byStatus.CONFIGURED_UNTESTED === 14
  && counts.byStatus.LOCAL_ONLY === 10
  && counts.byStatus.NOT_CONNECTED === 41,
  JSON.stringify(counts.byStatus));
check('Alpha Vantage recorded-live (Dec 26 re-verified), not key-stored',
  byId.get('gateway.alphavantage').verdict === 'MEASURED_BEFORE_RECHECK');
check('key-stored eight stay test-next, never connected',
  rows.filter((r) => r.status === 'KEY_STORED')
    .every((r) => r.verdict === 'KEY_STORED_TEST_NEXT'
      && /not connected/i.test(r.statusBasis + r.blocker))
  && rows.filter((r) => r.status === 'KEY_STORED').length === 8);
check('blocked/gated rows named (phone/human/ruling/skip)',
  ['gateway.serpapi', 'gateway.nvidia', 'gateway.coinbase',
   'gateway.assemblyai', 'orphan.uphold', 'orphan.tailscale',
   'master.rpc.sign-send', 'master.wireless.wifi-scan']
    .every((id) => byId.get(id)?.verdict === 'BLOCKED_OR_GATED'));
check('multi-leg transports only where named (Finnhub WS, Cesium local)',
  byId.get('gateway.finnhub').transports.includes('WEBSOCKET')
  && byId.get('gateway.cesium').transports.includes('LOCAL')
  && byId.get('gateway.solana').transports.includes('HTTPS'));
check('one key home: app-box defaults vs Netlify env names',
  byId.get('gateway.nyt').keyHome === 'APP_BOX_DEFAULT_NETLIFY_OPTIONAL'
  && byId.get('gateway.nrel').keyHome === 'APP_BOX_OR_NETLIFY_ONE_HOME'
  && byId.get('gateway.guardian').keyHome === 'NETLIFY_ENV_NAMES'
  && byId.get('gateway.openaq').keyHome === 'NETLIFY_ENV_NAMES');
check('every gateway row guard-tiered; 93 gateway actions covered',
  rows.filter((r) => r.gatewayActions.length)
    .every((r) => r.guard === 'TIERED')
  && counts.gatewayActions === 93);
check('probe definitions counted honestly (with + without = total)',
  counts.rowsWithProbe + counts.rowsWithoutProbe === 92
  && counts.probeDefinitions === 53);
check('no live claim, execution DISABLED, cannot execute',
  rows.every((r) => r.liveClaim === false && r.execution === 'DISABLED')
  && m.properConnectionCanExecute() === false);
const panel = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('Settings panel renders census with plain verdict words',
  panel.includes('PROPER_CONNECTION_CENSUS')
  && panel.includes('KEY STORED — TEST NEXT')
  && panel.includes('Key stored is not connected'));
const keys = readFileSync(`${root}src/api-keys.ts`, 'utf8');
check('paste boxes: Netlify-home rows marked, no duplicate paste',
  keys.includes("home:'NETLIFY'") && keys.includes('do not paste a second copy'));
console.log(`\nproper-connection-census: ${pass}/${pass + fail} passed`);
console.log('counts:', JSON.stringify(counts));
if (fail) process.exit(1);
