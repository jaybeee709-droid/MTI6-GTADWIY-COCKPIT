/* Lane C: GI Bronx + NYC registry drift audit. Cameras BLOCKED
 * (agreement/approval), never LIVE; drift pinned to file evidence;
 * execution DISABLED. No network. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };

const root = new URL('../', import.meta.url).pathname;
const bundle = (entry) => buildSync({ entryPoints: [`${root}${entry}`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(bundle('src/nyc-registry-audit.ts'))}`);
const read = (f) => readFileSync(`${root}${f}`, 'utf8');
const byId = new Map(m.NYC_TRUTH_ROWS.map((r) => [r.id, r]));
const driftById = new Map(m.NYC_REGISTRY_DRIFT.map((d) => [d.id, d]));

check('validator clean', m.nycRegistryAuditProblems().length === 0,
  m.nycRegistryAuditProblems().join('; '));
const c = m.nycRegistryAuditCounts();
check('counts: 9 truth rows = 1 agreement + 3 submitted + 2 tested-dated + 1 untested + 2 absent; 0 ingest',
  c.truthRows === 9 && c.blockedAgreement === 1
  && c.blockedSubmittedDoNotReapply === 3
  && c.connectionTestedDatedNotLive === 2
  && c.keylessConfiguredUntested === 1 && c.absentFromRegistry === 2
  && c.canIngest === 0 && c.doNotReapply === 4, JSON.stringify(c));
check('counts: 8 drift = 2 HIGH + 4 MEDIUM + 2 LOW; execution disabled',
  c.drift === 8 && c.driftHigh === 2 && c.driftMedium === 4 && c.driftLow === 2
  && c.canExecute === false && m.nycRegistryAuditCanExecute() === false);
check('Bronx dashboard: 30 categories, 3 camera categories claim CONNECTED (the HIGH drift)',
  c.bronxDashboardCategories === 30 && c.bronxCameraCategoriesConnected === 3,
  JSON.stringify(c));
check('NYCDOT truth BLOCKED_AGREEMENT_UNSIGNED, cannot ingest',
  byId.get('nycdot-cameras').truth === 'BLOCKED_AGREEMENT_UNSIGNED'
  && byId.get('nycdot-cameras').canIngest === false);
check('511NY truth BLOCKED submitted do-not-reapply, cannot ingest',
  byId.get('511ny-cameras').truth === 'BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
  && byId.get('511ny-cameras').doNotReapply === true
  && byId.get('511ny-cameras').canIngest === false
  && /DO NOT re-apply/.test(byId.get('511ny-cameras').nextStep));
check('no truth row is LIVE or CONNECTED; cameras never LIVE',
  m.NYC_TRUTH_ROWS.every((r) => r.truth !== 'LIVE' && r.truth !== 'CONNECTED'));
check('nyc.socrata truth CONNECTION_TESTED dated, not LIVE, licence hold named',
  byId.get('nyc-socrata-gateway').truth === 'CONNECTION_TESTED_DATED_NOT_LIVE'
  && /2026-12-27/.test(byId.get('nyc-socrata-gateway').evidence)
  && /licence per dataset/.test(byId.get('nyc-socrata-gateway').evidence));
check('every truth/drift row carries file evidence under src/',
  [...m.NYC_TRUTH_ROWS, ...m.NYC_REGISTRY_DRIFT]
    .every((r) => /src\/[a-z0-9-]+\.ts/.test(r.evidence)));
check('HIGH drift ids present: gi-cameras-connected + lld-camera-url-ungated',
  driftById.get('gi-cameras-connected')?.severity === 'HIGH'
  && driftById.get('lld-camera-url-ungated')?.severity === 'HIGH');

/* File-evidence pins: the audited claims really are in the sources. */
check('evidence pin: GI COVERAGE 511NY KEY_REQUIRED + PILOT Bronx',
  /511NY KEY_REQUIRED/.test(read('src/global-intelligence.ts'))
  && /PILOT=\{place:BRONX/.test(read('src/global-intelligence.ts')));
check('evidence pin: LLD NY camera registry 511ny + BRONX place',
  /admin1==='NY',adapter:'IBI511',base:'https:\/\/511ny\.org'/.test(read('src/live-local-dashboard.ts'))
  && /export const BRONX/.test(read('src/live-local-dashboard.ts')));
check('evidence pin: guardian NYCDOT BLOCKED_AGREEMENT + 511NY do-not-reapply',
  /BLOCKED_AGREEMENT_UNSIGNED/.test(read('src/guardian-approvals.ts'))
  && /APPLICATION_SUBMITTED_DO_NOT_REAPPLY/.test(read('src/guardian-approvals.ts')));
check('evidence pin: earth 511NY APPROVAL_REQUIRED + NYC Open Data NOT_CONNECTED',
  /provider: '511NY'[^\n]*status: 'APPROVAL_REQUIRED'/.test(read('src/earth-provider-registry.ts'))
  && /provider: 'NYC Open Data \(Socrata\)'[^\n]*status: 'NOT_CONNECTED'/.test(read('src/earth-provider-registry.ts')));
check('evidence pin: CCC nycdot DISCONNECTED row, no 511ny row',
  /id: 'nycdot-cameras'[^}]*status: 'DISCONNECTED'/.test(read('src/connection-control-center.ts'))
  && !/id: '511ny'/.test(read('src/connection-control-center.ts')));
check('evidence pin: census nyc.socrata CONNECTION_TESTED 2026-12-27',
  /family: 'nyc', actions: \['nyc\.socrata'\]/.test(read('src/gateway-action-census.ts'))
  && /CONNECTION_TESTED 2026-12-27/.test(read('src/gateway-action-census.ts')));

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
