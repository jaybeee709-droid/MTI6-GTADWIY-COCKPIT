/* Gateway action census: 165 dispatcher actions / 107 families (get3 lane B keyless +8 actions/+5 families 2026-12-27; openmeteo/openlibrary legs join existing families) pinned
 * against the actual netlify/functions source, probe/signup records
 * accounted exactly once, env NAMES literal in code, no LIVE claim,
 * validator execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const out = buildSync({ entryPoints: [`${root}src/gateway-action-census.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
const census = m.GATEWAY_ACTION_CENSUS, orphans = m.GATEWAY_CENSUS_ORPHANS;
const byFamily = new Map(census.map((f) => [f.family, f]));

/* --- pinned against dispatcher source, not hand counts --- */
const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
const listed = [...proxy.match(/actions: \[(.*?)\]/s)[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
const cased = [...proxy.matchAll(/case "([^"]+)":/g)].map((x) => x[1]);
const censusActions = census.flatMap((f) => f.actions);
check('dispatcher allowlist = switch cases = 165 actions',
  listed.length === 165 && cased.length === 165
  && listed.every((a) => cased.includes(a)));
check('census actions exactly match dispatcher (no invented/missing)',
  censusActions.length === 165
  && [...censusActions].sort().join() === [...listed].sort().join(),
  censusActions.filter((a) => !listed.includes(a)).join(','));
check('107 families, counts derived agree',
  m.GATEWAY_CENSUS_COUNTS.families === 107
  && m.GATEWAY_CENSUS_COUNTS.actions === 165
  && m.GATEWAY_CENSUS_COUNTS.keyedFamilies
    + m.GATEWAY_CENSUS_COUNTS.keylessOrInternalFamilies === 107);
check('every action sits in its named family',
  census.every((f) => f.actions.every((a) => a.startsWith(`${f.family}.`))));

/* --- guard coverage pinned against guard source --- */
const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
const tiered = [...guard.match(/ACTION_TIERS = \{(.*?)\n\};/s)[1]
  .matchAll(/"([^"]+)":/g)].map((x) => x[1]);
check('guard tiers cover all 165 actions incl memory.* (Dec 26)',
  tiered.length === 165
  && listed.every((a) => tiered.includes(a))
  && byFamily.get('memory').guardCoverage === 'TIERED'
  && census.filter((f) => f.guardCoverage === 'UNTIERED_GAP').length === 0);

/* --- env NAMES only, each literal in functions code --- */
const fnSource = readdirSync(`${root}netlify/functions`)
  .filter((f) => f.endsWith('.mjs'))
  .map((f) => readFileSync(`${root}netlify/functions/${f}`, 'utf8')).join('\n');
const envNames = census.flatMap((f) => [...f.keyEnvNames, ...f.configEnvNames]);
check('every census env entry is a bare NAME literal in netlify/functions',
  envNames.length > 0 && envNames.every((n) => /^[A-Z][A-Z0-9_]+$/.test(n)
    && fnSource.includes(n)),
  envNames.filter((n) => !fnSource.includes(n)).join(','));
check('handler modules named exist (or dispatcher-internal)',
  census.every((f) => f.handler.split(' + ')
    .every((h) => existsSync(`${root}netlify/functions/${h.split(' ')[0]}`))),
  census.map((f) => f.handler).join(' | '));

/* --- probe/signup cross-reference honesty --- */
check('census validator clean (probe+signup accounted exactly once)',
  m.gatewayActionCensusProblems().length === 0,
  m.gatewayActionCensusProblems().join('; '));
check('12 probe-defined families, 95 with no probe definition',
  m.GATEWAY_CENSUS_COUNTS.probeDefinedFamilies === 12
  && m.GATEWAY_CENSUS_COUNTS.noProbeFamilies === 95);
check('9 signup-queued families; 6 orphans with no invented action',
  m.GATEWAY_CENSUS_COUNTS.signupQueuedFamilies === 9
  && orphans.length === 6 && orphans.every((o) => o.actions.length === 0)
  && orphans.map((o) => o.id).sort().join()
    === 'dune,newsapi,socket,tailscale,uphold,wireless-free');
check('readiness repeats recorded state, never promotes',
  m.probeReadiness(byFamily.get('lifi')) === 'PROBE_DEFINED_KEY_STORED_NOT_CONNECTED'
  && m.probeReadiness(byFamily.get('groq')) === 'PROBE_DEFINED_RECORDED_LIVE_NOT_REMEASURED'
  && m.probeReadiness(byFamily.get('coinbase')) === 'PROBE_DEFINED_NOT_CONNECTED_OPEN'
  && m.probeReadiness(byFamily.get('relay')) === 'NO_PROBE_DEFINITION'
  && m.signupReadiness(byFamily.get('relay')) === 'SIGNUP_QUEUE_ENTRY'
  && m.signupReadiness(byFamily.get('cmc')) === 'NO_SIGNUP_QUEUE_ENTRY'
  && m.signupReadiness(byFamily.get('fx')) === 'NOT_APPLICABLE_KEYLESS_OR_INTERNAL');
check('every family names at least one missing probe/signup step',
  census.every((f) => m.missingSteps(f).length >= 1)
  && orphans.every((o) => o.missingSteps.length >= 1));
check('known gaps named: browser refused, serpapi parked, finnhub relay, arrowspace artifact',
  byFamily.get('browser').access === 'REFUSED_STAGE_0'
  && m.missingSteps(byFamily.get('serpapi')).join(' ').includes('budget')
  && m.missingSteps(byFamily.get('finnhub')).join(' ').includes('wsSnapshot')
  && m.missingSteps(byFamily.get('arrowspace')).join(' ').includes('NOT_CONFIGURED'));

/* --- read-only / write honesty --- */
check('write families are not labelled read-only',
  ['bots', 'paper', 'memory', 'assemblyai']
    .every((id) => byFamily.get(id).readOnly === false)
  && census.filter((f) => !f.readOnly).length === 4);
check('quote families stay quote-only (lifi/relay/crypto/dexpaprika)',
  ['lifi', 'relay', 'crypto', 'dexpaprika', 'alphavantage']
    .every((id) => byFamily.get(id).access === 'QUOTE_ONLY'
      && byFamily.get(id).readOnly === true));

/* --- no fake live, execution disabled --- */
check('guardian/cesium families: env NAMES only, alpha canonical first',
  byFamily.get('guardian').keyEnvNames.join() === 'MTI6_GUARDIAN_API_KEY'
  && byFamily.get('cesium').keyEnvNames.join() === 'MTI6_CESIUM_ION_TOKEN'
  && byFamily.get('alphavantage').keyEnvNames[0] === 'MTI6_ALPHA_VANTAGE_API_KEY');
check('no LIVE claim anywhere; execution DISABLED; validator cannot execute',
  census.every((f) => f.liveClaim === false && f.execution === 'DISABLED')
  && orphans.every((o) => o.liveClaim === false && o.execution === 'DISABLED')
  && m.canExecuteGatewayActionCensus() === false
  && m.canExecuteGatewayActionCensus(census[0]) === false);

console.log(`\n${pass}/${pass + fail} gateway-action-census checks passed`);
process.exit(fail ? 1 : 0);
