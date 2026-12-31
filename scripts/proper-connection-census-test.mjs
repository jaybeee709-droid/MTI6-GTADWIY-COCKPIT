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
check('179 rows; verdicts sum to total',
  counts.total === 179
  && Object.values(counts.byVerdict).reduce((a, b) => a + b, 0) === 179,
  JSON.stringify(counts.byVerdict));
check('statuses: 19 recorded / 30 connection-tested / 1 rate-limited / 2 upstream-error / 25 key-stored / 14 configured + 40 wired-keyless / 10 local / 38 not-connected = 179',
  counts.byStatus.RECORDED_LIVE === 19 && counts.byStatus.CONNECTION_TESTED === 30
  && counts.byStatus.RATE_LIMITED === 1 && counts.byStatus.UPSTREAM_ERROR === 2
  && counts.byStatus.KEY_STORED === 25
  && counts.byStatus.CONFIGURED_UNTESTED === 14 && counts.byStatus.WIRED_KEYLESS_UNTESTED === 40
  && counts.byStatus.LOCAL_ONLY === 10
  && counts.byStatus.NOT_CONNECTED === 38,
  JSON.stringify(counts.byStatus));
check('Alpha Vantage recorded-live (Dec 26 re-verified), not key-stored',
  byId.get('gateway.alphavantage').verdict === 'MEASURED_BEFORE_RECHECK');
check('key-stored eighteen stay test-next, never connected',
  rows.filter((r) => r.status === 'KEY_STORED')
    .every((r) => r.verdict === 'KEY_STORED_TEST_NEXT'
      && /not connected/i.test(r.statusBasis + r.blocker))
  && rows.filter((r) => r.status === 'KEY_STORED').length === 25);
check('verdicts: 19 measured / 30 tested-dated / 1 rate-limited / 2 upstream-error / 25 key-test-next / 54 wired / 10 local / 17 seam / 21 blocked = 179',
  counts.byVerdict.MEASURED_BEFORE_RECHECK === 19
  && counts.byVerdict.CONNECTION_TESTED_DATED_RECHECK === 30
  && counts.byVerdict.RATE_LIMITED_HARD_STOP === 1
  && counts.byVerdict.UPSTREAM_ERROR_NOT_TESTED === 2
  && counts.byVerdict.KEY_STORED_TEST_NEXT === 25
  && counts.byVerdict.WIRED_UNTESTED === 54 && counts.byVerdict.LOCAL_ONLY === 10
  && counts.byVerdict.SEAM_READY_NOT_CONNECTED === 17
  && counts.byVerdict.BLOCKED_OR_GATED === 21
  && rows.filter((r) => r.status === 'CONNECTION_TESTED')
    .every((r) => r.verdict === 'CONNECTION_TESTED_DATED_RECHECK'
      && /not LIVE/i.test(r.blocker) && r.liveClaim === false));
check('semanticscholar rate-limited hard stop, never tested/live',
  byId.get('gateway.semanticscholar').verdict === 'RATE_LIMITED_HARD_STOP'
  && /429/.test(byId.get('gateway.semanticscholar').blocker)
  && /not connection-tested/i.test(byId.get('gateway.semanticscholar').blocker)
  && byId.get('gateway.semanticscholar').liveClaim === false
  && ['gateway.gbif','gateway.inaturalist','gateway.openlibrary',
    'gateway.archive','gateway.europepmc','gateway.pubmed']
    .every((id) => byId.get(id).verdict === 'CONNECTION_TESTED_DATED_RECHECK'));
check('commons/loc upstream-error 502 not retried, never tested/live; get-B 5 + get2-B 7 rows tested-dated, census key-test-next',
  ['gateway.commons', 'gateway.loc'].every((id) =>
    byId.get(id).verdict === 'UPSTREAM_ERROR_NOT_TESTED'
    && /502/.test(byId.get(id).blocker)
    && /not retried/.test(byId.get(id).blocker)
    && /not connection-tested/i.test(byId.get(id).blocker)
    && byId.get(id).liveClaim === false)
  && ['gateway.openverse','gateway.openfda','gateway.sunrise',
    'gateway.swpc','gateway.grants','gateway.dbpedia','gateway.musicbrainz',
    'gateway.openfoodfacts','gateway.bls','gateway.fcc','gateway.wikidata',
    'gateway.tvmaze']
    .every((id) => byId.get(id).verdict === 'CONNECTION_TESTED_DATED_RECHECK')
  && byId.get('gateway.census').verdict === 'KEY_STORED_TEST_NEXT'
  && /census\.geocode CONNECTION_TESTED 2026-12-27 ~17:22 EST/.test(byId.get('gateway.census').statusBasis));
check('NYT/RIDB blocked honestly (registrations closed / phone-required)',
  byId.get('gateway.nyt').verdict === 'BLOCKED_OR_GATED'
  && /registrations closed/.test(byId.get('gateway.nyt').blocker)
  && byId.get('gateway.ridb').verdict === 'BLOCKED_OR_GATED'
  && /phone/.test(byId.get('gateway.ridb').blocker));
check('blocked/gated rows named (phone/human/ruling/skip)',
  ['gateway.serpapi', 'gateway.nvidia', 'gateway.coinbase',
   'gateway.assemblyai', 'orphan.uphold', 'orphan.tailscale',
   'master.rpc.sign-send', 'master.wireless.wifi-scan']
    .every((id) => byId.get(id)?.verdict === 'BLOCKED_OR_GATED'));
check('multi-leg transports only where named (Finnhub WS, Cesium local)',
  byId.get('gateway.finnhub').transports.includes('WEBSOCKET')
  && byId.get('gateway.cesium').transports.includes('LOCAL')
  && byId.get('gateway.solana').transports.includes('HTTPS'));
check('one key home: evening keys are Netlify-home, NYT blocked app-box in principle',
  byId.get('gateway.nyt').keyHome === 'APP_BOX_DEFAULT_NETLIFY_OPTIONAL'
  && ['gateway.nrel', 'gateway.gnews', 'gateway.openchargemap', 'gateway.nps',
    'gateway.fred', 'gateway.eia', 'gateway.congress', 'gateway.census',
    'gateway.usda', 'gateway.courtlistener']
    .every((id) => byId.get(id).keyHome === 'NETLIFY_ENV_NAMES')
  && byId.get('gateway.guardian').keyHome === 'NETLIFY_ENV_NAMES'
  && byId.get('gateway.openaq').keyHome === 'NETLIFY_ENV_NAMES');
check('every gateway row guard-tiered; 207 gateway actions covered',
  rows.filter((r) => r.gatewayActions.length)
    .every((r) => r.guard === 'TIERED')
  && counts.gatewayActions === 207);
check('probe definitions counted honestly (with + without = total)',
  counts.rowsWithProbe + counts.rowsWithoutProbe === 179
  && counts.probeDefinitions === 60);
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
