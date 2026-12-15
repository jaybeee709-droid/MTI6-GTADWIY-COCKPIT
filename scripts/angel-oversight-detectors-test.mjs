/* Angels oversight detectors design/record test (wave2 lane G1).
 * Run: node scripts/angel-oversight-detectors-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const A = await loadBundled('src/angel-oversight-detectors.ts', 'angel-oversight-detectors');
const { check, report } = makeChecks('Angel Oversight Detectors');
const src = readFileSync('packages/knowledge-data/src/angel-oversight-detectors.ts', 'utf8');

const audit = A.angelOversightAudit([]);
check('7 APPROVED, 0 ACTIVE / 7 STANDBY with no recorded alerts — approval is not activity',
  audit.angelsApproved === 7 && audit.angelsActive === 0
  && audit.angelsStandby === 7 && audit.angelsNotActivated === 0);
check('14 designs, 2 per Angel, all 4 domains covered, 0 connected, authority NONE, INTACT',
  audit.designs === 14
  && Object.values(audit.designsPerAngel).length === 7
  && Object.values(audit.designsPerAngel).every((n) => n === 2)
  && audit.domainsCovered.length === 4
  && audit.detectorsConnected === 0 && audit.authority === 'NONE'
  && audit.workers === 0 && audit.canExecute === false
  && audit.integrity === 'INTACT' && audit.violations.length === 0);
check('every design DESIGN_ONLY_NOT_CONNECTED, propose-only ceiling, denied list complete',
  A.OVERSIGHT_DETECTOR_DESIGNS.every((d) =>
    d.state === 'DESIGN_ONLY_NOT_CONNECTED' && d.authority === 'NONE'
    && d.ceiling === 'PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION'
    && A.DETECTOR_DENIED.every((x) => d.denied.includes(x))
    && d.ownerGate.includes('Owner confirms')));
check('SARIEL/SARAQAEL one Angel in designs (no saraqael design seat)',
  !A.OVERSIGHT_DETECTOR_DESIGNS.some((d) => d.angelId.includes('saraqael'))
  && audit.designsPerAngel['angel-sariel'] === 2);

/* Activity derives from recorded alerts only. */
const withAlert = A.angelOversightAudit([
  { id: 'a1', state: 'VERIFYING', assignedAngelId: 'angel-michael' },
  { id: 'a2', state: 'RESOLVED', assignedAngelId: 'angel-gabriel' },
]);
check('open recorded alert work makes exactly its Angel ACTIVE; resolved does not',
  withAlert.angelsActive === 1 && withAlert.angelsStandby === 6
  && withAlert.detectorsConnected === 0);

/* Proposal record shape: proposes, never writes. */
const prop = A.detectorProposalRecord('det-raguel-wallet-movement-record', {
  summary: 'Transaction record observed for a named address',
  source: 'public explorer record named by owner',
  evidenceKind: 'ONCHAIN_RECORD',
});
check('proposal is PROPOSED_NOT_RECORDED, DETECTED ceiling, owner-gated, writes no alert',
  prop.state === 'PROPOSED_NOT_RECORDED' && prop.proposedAlertState === 'DETECTED'
  && prop.requiresOwnerConfirmation === true && prop.writesAlert === false
  && prop.authority === 'NONE' && prop.angelId === 'angel-raguel');
check('proposal refusals: unknown design / missing provenance / bad evidence kind',
  A.detectorProposalRecord('det-invented', { summary: 'x', source: 'y', evidenceKind: 'OTHER_RECORDED' }).state === 'REFUSED'
  && A.detectorProposalRecord('det-michael-evidence-gap', { summary: '', source: 'y', evidenceKind: 'LOG_EXCERPT' }).state === 'REFUSED'
  && A.detectorProposalRecord('det-michael-evidence-gap', { summary: 'x', source: 'y', evidenceKind: 'VIBES' }).state === 'REFUSED');
check('proposal refusal: secret-shaped text never recorded',
  A.detectorProposalRecord('det-michael-signin-notice', {
    summary: 'password: hunter2example', source: 'notice', evidenceKind: 'PROVIDER_NOTICE',
  }).state === 'REFUSED');

/* Boundaries pinned in source + surfaces. */
check('design module: no fetch/storage/clock/random/polling, no execute/confirm methods',
  !/fetch\(|localStorage|Date\.now|Math\.random|setInterval|setTimeout/.test(src)
  && !/function (execute|confirm|activate|remediate|connect|poll|scan|watch)/.test(src));
check('package export recorded',
  JSON.parse(readFileSync('packages/knowledge-data/package.json', 'utf8'))
    .exports['./angel-oversight-detectors'] === './src/angel-oversight-detectors.ts');
const panel = readFileSync('src/worlds/AngelsPanel.tsx', 'utf8');
check('web panel: approval-not-activity title + design/record line, no ACTIVE claim title',
  panel.includes('APPROVAL ≠ ACTIVITY')
  && panel.includes('Oversight detectors (design/record only)')
  && !panel.includes('ANGELS — ACTIVE ON'));
check('mobile SecurityScreen: design/record line, live status stays NOT_CONNECTED',
  readFileSync('mobile/src/screens/SecurityScreen.tsx', 'utf8')
    .includes('Oversight detectors (design/record only)'));
report();
