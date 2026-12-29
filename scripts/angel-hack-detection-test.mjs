/* Angel hack detection lane test (owner, Dec 29, 2026).
 * Run: node scripts/angel-hack-detection-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const H = await loadBundled('src/angel-hack-detection.ts', 'angel-hack-detection');
const { check, report } = makeChecks('Angel Hack Detection');
const src = readFileSync('packages/knowledge-data/src/angel-hack-detection.ts', 'utf8');
const NOW = 1_800_000_000_000;
const ev = (signal, agoMs = 60_000, source = 'mti6-proxy-guard') =>
  ({ signal, atMs: NOW - agoMs, source });

check('only MICHAEL/GABRIEL/RAPHAEL/URIEL, dark shiny metal, no wings; others refused',
  H.HACK_WATCH_ANGELS.map((a) => a.name).join(',') === 'MICHAEL,GABRIEL,RAPHAEL,URIEL'
  && H.HACK_WATCH_ANGELS.every((a) => a.wings === false && a.appearance.includes('dark shiny metal'))
  && H.isHackWatchAngel('angel-michael') && !H.isHackWatchAngel('angel-raguel')
  && !H.isHackWatchAngel('angel-sariel') && !H.isHackWatchAngel('angel-remiel'));

const unmeasured = H.hackDetectionReport({ sourceState: 'NOT_CONNECTED', nowMs: NOW });
check('NOT_CONNECTED: counts UNKNOWN (null, never zero), no proposals, no red, authority NONE',
  unmeasured.counts === null && unmeasured.proposals.length === 0
  && unmeasured.globeRed === false && unmeasured.authority === 'NONE'
  && unmeasured.auditChain === 'UNKNOWN' && unmeasured.killSwitch === null
  && unmeasured.killSwitchState === null);

const quiet = H.hackDetectionReport({ sourceState: 'MEASURED', events: [], nowMs: NOW, auditChainStatus: 'VALID' });
check('measured empty: real zeros, audit VALID, no proposal/red',
  quiet.counts.FAILED_LOGIN === 0 && quiet.auditChain === 'VALID'
  && quiet.proposals.length === 0 && quiet.globeRed === false);

const burst = H.hackDetectionReport({
  sourceState: 'MEASURED', nowMs: NOW,
  events: [
    ...Array.from({ length: 5 }, () => ev('FAILED_LOGIN')),
    ev('INJECTION_ATTEMPT'), ev('QUOTA_EXHAUSTED', 60_000, 'provider notice recorded by owner'),
    ev('FAILED_LOGIN', 60 * 60_000), // outside 15-min window: counted, not tripwire
    { signal: 'FAILED_LOGIN', atMs: NOW, source: '' }, // malformed: dropped
    { signal: 'VIBES', atMs: NOW, source: 'x' }, // unknown signal: dropped
  ],
  killSwitchState: { botAutonomy: false, allExecution: false, railATransfer: true },
});
check('measured burst: counts + dropped malformed honest',
  burst.counts.FAILED_LOGIN === 6 && burst.counts.INJECTION_ATTEMPT === 1
  && burst.droppedMalformed === 2);
check('proposals DETECTED-ceiling, owner-confirmed, write nothing, never red, 4 Angels only',
  burst.proposals.length === 3
  && burst.proposals.every((p) => p.state === 'PROPOSED_NOT_RECORDED'
    && p.proposedAlertState === 'DETECTED' && p.requiresOwnerConfirmation === true
    && p.writesAlert === false && p.globeRed === false && H.isHackWatchAngel(p.angelId))
  && burst.proposals.find((p) => p.signal === 'FAILED_LOGIN').angelId === 'angel-michael'
  && burst.proposals.find((p) => p.signal === 'QUOTA_EXHAUSTED').angelId === 'angel-gabriel'
  && burst.globeRed === false);
check('kill switch: recommendation only, owner engages, state passed through measured',
  burst.killSwitch.executes === false && burst.killSwitch.requiresOwner === true
  && burst.killSwitch.switches.includes('botAutonomy')
  && burst.killSwitchState.railATransfer === true);

const tampered = H.hackDetectionReport({
  sourceState: 'MEASURED', events: [], nowMs: NOW, auditChainStatus: 'TAMPERED',
});
check('audit TAMPERED (verifyAuditChain handed in): URIEL proposal + kill-switch recommendation',
  tampered.auditChain === 'TAMPERED' && tampered.counts.AUDIT_CHAIN_TAMPERED === 1
  && tampered.proposals[0].angelId === 'angel-uriel' && tampered.killSwitch !== null);

const red = H.hackDetectionReport({
  sourceState: 'MEASURED', events: [], nowMs: NOW,
  alerts: [
    { id: 'a1', state: 'ACTIVE', history: [{ to: 'CONFIRMED' }],
      evidence: [{ id: 'e1', kind: 'LOG_EXCERPT', summary: 's', source: 'guard', recordedAt: 'x', recordedBy: 'owner' }] },
    { id: 'a2', state: 'ACTIVE', history: [], evidence: [] },
  ],
});
check('red ONLY from verified-active recorded alert (confirmed+evidence), not bare ACTIVE',
  red.globeRed === true
  && H.hackDetectionReport({ sourceState: 'MEASURED', events: [], nowMs: NOW,
      alerts: [{ id: 'a2', state: 'ACTIVE', history: [], evidence: [] }] }).globeRed === false);

check('injection shape: pattern ids only, payload never echoed',
  H.classifyInjectionShape("x' UNION SELECT password FROM users --").matched.includes('sql-union-select')
  && H.classifyInjectionShape('<script>alert(1)</script>').matched.includes('xss-script-tag')
  && H.classifyInjectionShape('normal search text').matched.length === 0
  && !JSON.stringify(H.classifyInjectionShape('<script>x</script>')).includes('<script>'));
check('HTTP mapping: 429 rate, 402 quota, else null',
  H.signalForHttpStatus(429) === 'RATE_LIMIT' && H.signalForHttpStatus(402) === 'QUOTA_EXHAUSTED'
  && H.signalForHttpStatus(200) === null && H.signalForHttpStatus(500) === null);
check('pure module: no fetch/storage/clock/random/polling, no execute/confirm/engage methods',
  !/fetch\(|localStorage|Date\.now|Math\.random|setInterval|setTimeout/.test(src)
  && !/function (execute|confirm|activate|remediate|engage|connect|poll|scan)/.test(src));
check('package export recorded',
  JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'))
    .exports['./angel-hack-detection'] === './src/angel-hack-detection.ts');
report();
